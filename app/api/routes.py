from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel
from app.services.pdf_service import PDFService
from app.services.embedding_service import embedding_service
from app.services.faiss_service import faiss_service
from app.services.llm_service import llm_service
from app.core.config import settings

from typing import Optional

router = APIRouter()

class UserProfile(BaseModel):
    learning_style: str = "textual"
    difficulty_preference: str = "moderate"
    confidence_level: int = 3
    average_quiz_score: int = 50

class QueryRequest(BaseModel):
    question: str
    user_profile: Optional[UserProfile] = None
    action: Optional[str] = None

class QueryResponse(BaseModel):
    answer: str

@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    """Extract text from PDF, chunk it, embed it, and store in FAISS."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    try:
        file_bytes = await file.read()
        text = PDFService.extract_text(file_bytes)
        
        if not text.strip():
            return {"message": "No text could be extracted from the uploaded PDF."}
            
        chunks = PDFService.chunk_text(text)
        
        embeddings = embedding_service.generate_embeddings(chunks)
        faiss_service.add_embeddings(embeddings, chunks)
        
        return {
            "message": "File processed successfully.",
            "chunks_processed": len(chunks)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/ask", response_model=QueryResponse)
async def ask_question(request: QueryRequest):
    """Retrieve relevant context and generate answer."""
    query = request.question
    if not query.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
        
    try:
        # Convert question to embedding
        query_embedding = embedding_service.generate_embedding(query)
        
        # Retrieve top 3 relevant chunks
        relevant_chunks = faiss_service.search(
            query_embedding=query_embedding,
            top_k=3,
            threshold=settings.SIMILARITY_THRESHOLD
        )
        
        # Generate answer strictly based on context
        profile_dict = request.user_profile.dict() if request.user_profile else None
        answer = llm_service.generate_answer(
            query=query, 
            context_chunks=relevant_chunks,
            user_profile=profile_dict,
            action=request.action
        )
        
        return QueryResponse(answer=answer)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
