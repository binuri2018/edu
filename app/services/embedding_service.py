from sentence_transformers import SentenceTransformer
from app.core.config import settings

class EmbeddingService:
    def __init__(self):
        # Load the pre-trained model once
        self.model = SentenceTransformer(settings.EMBEDDING_MODEL)
    
    def generate_embeddings(self, texts: list[str]) -> list[list[float]]:
        """Generate embeddings for a list of strings."""
        if not texts:
            return []
        embeddings = self.model.encode(texts, show_progress_bar=False)
        return embeddings.tolist()
        
    def generate_embedding(self, text: str) -> list[float]:
        """Generate embedding for a single string."""
        return self.generate_embeddings([text])[0]

# Singleton instance
embedding_service = EmbeddingService()
