import faiss
import numpy as np
import logging

class FAISSService:
    def __init__(self):
        # We don't know the exact dimension until the first embedding, but all-MiniLM-L6-v2 is 384
        self.dimension = 384
        # IndexFlatIP uses inner product. Since sentence-transformers outputs are optionally normalized, or 
        # cosine similarity can be computed via inner product of normalized vectors, this is standard.
        # Alternatively, we can use IndexFlatL2 or normalize vectors first.
        self.index = faiss.IndexFlatIP(self.dimension)
        self.chunks: list[str] = []
        logging.info(f"Initialized FAISS index with dimension {self.dimension}")

    def _normalize(self, vectors: np.ndarray) -> np.ndarray:
        norms = np.linalg.norm(vectors, axis=1, keepdims=True)
        # Avoid division by zero
        norms[norms == 0] = 1e-10
        return vectors / norms

    def add_embeddings(self, embeddings: list[list[float]], texts: list[str]):
        """Add embeddings and corresponding text chunks to the database."""
        if not embeddings:
            return
            
        vectors = np.array(embeddings).astype('float32')
        vectors = self._normalize(vectors) # Normalize for cosine similarity
        
        self.index.add(vectors)
        self.chunks.extend(texts)
        logging.info(f"Added {len(embeddings)} chunks to FAISS. Total chunks: {len(self.chunks)}")

    def search(self, query_embedding: list[float], top_k: int = 3, threshold: float = 0.6) -> list[str]:
        """Search the FAISS index for the top_k most similar chunks meeting the threshold."""
        logging.info("--- FAISS RETRIEVAL INITIATED ---")
        if self.index.ntotal == 0:
            logging.warning("FAISS index is empty.")
            return []
            
        vector = np.array([query_embedding]).astype('float32')
        vector = self._normalize(vector)
        
        # faiss.IndexFlatIP gives dot product. For normalized vectors, dot product == cosine similarity
        distances, indices = self.index.search(vector, top_k)
        
        results = []
        for i, (dist, idx) in enumerate(zip(distances[0], indices[0])):
            if idx != -1:
                chunk = self.chunks[idx]
                if dist >= threshold:
                    logging.info(f"MATCH [{i + 1}/{top_k}] Score: {dist:.4f} - Kept")
                    logging.debug(f"Context snippet: {chunk[:100]}...")
                    results.append(chunk)
                else:
                    logging.info(f"MATCH [{i + 1}/{top_k}] Score: {dist:.4f} - Rejected (Below {threshold} threshold)")
                    
        logging.info(f"--- FAISS RETRIEVAL COMPLETE (Found {len(results)} chunks) ---")
        return results

# Singleton instance
faiss_service = FAISSService()
