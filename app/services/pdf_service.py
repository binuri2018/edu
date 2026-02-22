import io
from PyPDF2 import PdfReader
from app.core.config import settings

class PDFService:
    @staticmethod
    def extract_text(file_bytes: bytes) -> str:
        """Extract text from PDF file bytes."""
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
        return text

    @staticmethod
    def chunk_text(text: str) -> list[str]:
        """Split text into chunks of specified word count with overlap."""
        words = text.split()
        chunks = []
        chunk_size = settings.CHUNK_SIZE
        overlap = settings.CHUNK_OVERLAP
        
        i = 0
        while i < len(words):
            chunk = " ".join(words[i:i + chunk_size])
            chunks.append(chunk)
            # Advance by chunk_size - overlap
            i += (chunk_size - overlap)
        return chunks
