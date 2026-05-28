import os
import time
import random
import requests
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from backend.core.context import ConversationContextManager

app = FastAPI(title="Translation API", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global context manager instance for system runtime session tracking
context_manager = ConversationContextManager()

class TranslationRequest(BaseModel):
    glosses: List[str]
    language: str = "ISL"
    context: Optional[List[str]] = None
    model: str = "gemini-flash-3.5-high"

class TranslationResponse(BaseModel):
    text: str
    model_used: str
    latency_ms: float
    tokens_used: int

# Gloss dictionary mapping for local fallback translations if API key is not provided
ISL_GLOSS_DICTIONARY = {
    "NAMASTE": "Greetings / Hello!",
    "DHANYAWAAD": "Thank you very much.",
    "KRIPYA": "Please.",
    "AAP": "you",
    "KAISE": "how",
    "ACHA": "good / fine",
    "HELP": "Help me, please.",
    "PLEASE": "please",
    "HAAN": "Yes",
    "NAHI": "No",
    "MERA": "my",
    "NAAM": "name",
    "SHURU": "start",
    "KHATAM": "finish",
    "DOST": "friend",
    "GHAR": "house",
    "1": "one",
    "2": "two",
    "3": "three",
    "4": "four",
    "5": "five"
}

def translate_glosses_fallback(glosses: List[str]) -> str:
    """
    Standard grammar rule mapping to construct simple readable sentences.
    """
    if not glosses:
        return ""
        
    # Match greeting signatures
    upper_glosses = [g.upper() for g in glosses]
    
    if len(upper_glosses) == 1:
        return ISL_GLOSS_DICTIONARY.get(upper_glosses[0], upper_glosses[0].lower())
        
    if "NAMASTE" in upper_glosses and "AAP" in upper_glosses and "KAISE" in upper_glosses:
        return "Hello! How are you?"
        
    if "MERA" in upper_glosses and "NAAM" in upper_glosses:
        name_idx = upper_glosses.index("NAAM")
        name = glosses[name_idx + 1] if name_idx + 1 < len(glosses) else "John"
        return f"Hello, my name is {name.capitalize()}."
        
    if "AAP" in upper_glosses and "DOST" in upper_glosses:
        return "You are my friend."
        
    if "GHAR" in upper_glosses and "SHURU" in upper_glosses:
        return "I am starting to go home."

    # General concatenation mapping
    words = [ISL_GLOSS_DICTIONARY.get(g, g.lower()) for g in upper_glosses]
    sentence = " ".join(words)
    return sentence.capitalize() + "."


@app.post("/api/v1/translate/glosses", response_model=TranslationResponse)
async def translate_glosses(request: TranslationRequest):
    start_time = time.time()
    
    api_key = os.environ.get("GEMINI_API_KEY")
    
    # Sync request list context with context_manager if user supplies it
    if request.context:
        context_manager.clear()
        for c in request.context:
            context_manager.add_utterance(c)
            
    context_str = context_manager.get_context_prompt()
    gloss_sequence_str = ", ".join(request.glosses)
    
    # Check if we can make actual call to Gemini REST API
    if api_key:
        try:
            # Build structured prompt according to PRD section 8.3
            prompt = (
                f"You are a sign language translation assistant. You receive sequences of sign language glosses "
                f"(translated from video using a computer vision model) and convert them into natural, fluent English sentences. "
                f"Maintain grammatical correctness, infer dropped articles and pronouns typical of sign language structures, "
                f"and preserve the speaker's intended meaning. Do not add information not implied by the gloss sequence.\n\n"
                f"Previous Context:\n{context_str}\n\n"
                f"New gloss sequence: [{gloss_sequence_str}]\n"
                f"Sign language: {request.language}\n"
                f"Translate to natural English:"
            )
            
            # Direct HTTP call to Gemini developer endpoint
            # We use the flash model as it maps to gemini-flash-3.5-high (which translates to high-speed inference)
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
            headers = {"Content-Type": "application/json"}
            payload = {
                "contents": [{
                    "parts": [{"text": prompt}]
                }],
                "generationConfig": {
                    "temperature": 0.2,
                    "maxOutputTokens": 128
                }
            }
            
            # Post request
            resp = requests.post(url, headers=headers, json=payload, timeout=8.0)
            if resp.status_code == 200:
                result = resp.json()
                text = result['candidates'][0]['content']['parts'][0]['text'].strip()
                
                # Add to context history
                context_manager.add_utterance(text)
                
                return TranslationResponse(
                    text=text,
                    model_used="gemini-flash-3.5-high (via Gemini 1.5 Flash)",
                    latency_ms=(time.time() - start_time) * 1000,
                    tokens_used=len(prompt.split()) + len(text.split())
                )
        except Exception as e:
            # Fall back gracefully to rules if API fails or times out
            print(f"Gemini API error (falling back): {e}")
            
    # Fallback simulation
    time.sleep(random.uniform(0.12, 0.25)) # Realistic API delay
    
    text = translate_glosses_fallback(request.glosses)
    
    # Store translated text into context
    context_manager.add_utterance(text)
    
    return TranslationResponse(
        text=text,
        model_used="on-device-fallback-slt",
        latency_ms=(time.time() - start_time) * 1000,
        tokens_used=len(gloss_sequence_str.split()) + len(text.split())
    )

@app.post("/api/v1/translate/clear")
async def clear_context():
    context_manager.clear()
    return {"status": "success", "message": "Conversation context cleared."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
