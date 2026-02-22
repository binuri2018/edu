from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Document-Aware AI Tutor"
    API_V1_STR: str = "/api/v1"
    
    # RAG Settings
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    SIMILARITY_THRESHOLD: float = 0.6
    CHUNK_SIZE: int = 500
    CHUNK_OVERLAP: int = 100
    
    # LLM Settings
    OPENAI_API_KEY: str = "" # Set via environment variable
    LLM_MODEL: str = "gpt-4o-mini"
    
    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
