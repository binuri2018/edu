import openai
from app.core.config import settings

class LLMService:
    def __init__(self):
        openai.api_key = settings.OPENAI_API_KEY
        
    def generate_answer(self, query: str, context_chunks: list[str], user_profile: dict = None, action: str = None) -> str:
        """Generate an answer using the provided context chunks."""
        if not context_chunks:
            return "I cannot find this information in the uploaded document. Please ask a question related to the uploaded text."
            
        context_text = "\n\n---\n\n".join([f"Document Snippet {i+1}:\n{chunk}" for i, chunk in enumerate(context_chunks)])
        
        system_prompt = (
            "You are a strict, academically robust Document-Aware AI Tutor. "
            "Your ONLY source of knowledge is the provided Context chunks extracted from the user's uploaded document.\n\n"
            "CRITICAL RULES FOR PREVENTING HALLUCINATION:\n"
            "1. You MUST formulate your answer using strictly the facts present in the Context.\n"
            "2. Do NOT use any outside or pre-training knowledge to answer the question.\n"
            "3. If the Context does not provide sufficient information to fully answer the question, explicitly state: "
            "'I cannot find this information in the uploaded document.'\n"
            "4. Do NOT guess, infer broadly, or make up facts. Stick exclusively to what is written in the Context."
        )
        
        if user_profile:
            score = user_profile.get("average_quiz_score", 50)
            confidence = user_profile.get("confidence_level", 3)
            style = user_profile.get("learning_style", "textual")
            
            if score < 50 or confidence < 3:
                system_prompt += "\n\nAdaptation: Explain in very simple terms. Provide a step-by-step explanation. Use an encouraging tone."
            elif score > 75:
                system_prompt += "\n\nAdaptation: Provide an advanced explanation. Include deeper technical insight."
                
            if style == "visual":
                system_prompt += "\n\nAdaptation: Use bullet points and structured formatting."
                
        if action == "Explain Simpler":
            system_prompt += "\n\nAction: The user requested a simpler explanation. Break it down to basics."
        elif action == "Give Example":
            system_prompt += "\n\nAction: The user requested an example. Provide a concrete, relatable example."
        elif action == "Summarize Topic":
            system_prompt += "\n\nAction: The user requested a summary. Provide a concise, high-level summary."
        
        user_prompt = f"Context:\n{context_text}\n\nQuestion:\n{query}"
        
        try:
            response = openai.chat.completions.create(
                model=settings.LLM_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.0
            )
            return response.choices[0].message.content
        except Exception as e:
            # Optionally log the error properly
            return f"Error communicating with LLM: {str(e)}"

# Singleton instance
llm_service = LLMService()
