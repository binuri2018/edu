# Document-Aware AI Tutor Backend

This project implements a Retrieval-Augmented Generation (RAG) backend using FastAPI. 
It ingests PDF files, chunks the text, creates embeddings using `SentenceTransformers`, and stores them in a FAISS vector database. It then answers user questions based strongly on the ingested context via OpenAI's GPT models.

## Features
- **PDF Extraction**: Extracts text using `PyPDF2`.
- **Text Chunking**: Splits text into chunks of 500 words with 100-word overlap.
- **Embeddings**: Uses `all-MiniLM-L6-v2` via `sentence-transformers`.
- **Vector Database**: Uses `faiss-cpu` (IndexFlatIP for cosine similarity) to store embeddings.
- **LLM Contextualization**: Uses OpenAI's API to construct a response strictly based on context. Fallback response for out-of-document queries (similarity < 0.6).

## Prerequisites
- Python 3.10+
- OpenAI API Key

## Setup & Running

1. **Clone/Navigate** to the repository folder:
   ```cmd
   cd "d:\AI training\edu\rag_tutor"
   ```

2. **Set up Environment**: 
   Copy the example environment variables and edit `.env` to include your OpenAI API key:
   ```cmd
   copy .env.example .env
   ```

3. **Run the Server**:
   Execute the `run.bat` file. This will automatically:
   - Create a virtual environment (`.venv`)
   - Install dependencies from `requirements.txt`
   - Start the FastAPI server on `http://127.0.0.1:8000`
   
   ```cmd
   run.bat
   ```

## Usage
Once the server is running, navigate to the Swagger UI to test the endpoints:
- **Interactive Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 1. Upload a Document
- **Endpoint**: `POST /api/v1/upload`
- **Body**: multipart/form-data (File: your PDF document)
- **Response**: Confirmation of successful processing and number of chunks embedded.

### 2. Ask a Question
- **Endpoint**: `POST /api/v1/ask`
- **Body**: JSON `{"question": "Your question here"}`
- **Response**: The AI-generated answer based *strictly* on the context chunks. If no relevant chunks are found (similarity >= 0.6), it will respond: "I cannot find this information in the uploaded document."
