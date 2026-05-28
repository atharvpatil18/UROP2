import time
import base64
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="TTS API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TTSRequest(BaseModel):
    text: str
    voice_id: str = "V1"
    rate: float = 1.0
    pitch: float = 1.0

class TTSResponse(BaseModel):
    audio_base64: str
    content_type: str
    latency_ms: float

VOICES = {
    "V1": {"name": "Aria", "gender": "Female", "style": "Neutral"},
    "V2": {"name": "Marcus", "gender": "Male", "style": "Confident"},
    "V3": {"name": "Priya", "gender": "Female", "style": "Warm"},
    "V4": {"name": "James", "gender": "Male", "style": "Professional"},
    "V5": {"name": "Nova", "gender": "Neutral", "style": "Offline"}
}

@app.post("/api/v1/tts/synthesize", response_model=TTSResponse)
async def synthesize_text(request: TTSRequest):
    start_time = time.time()
    
    if request.voice_id not in VOICES:
        raise HTTPException(status_code=400, detail="Invalid voice_id selected.")
        
    # Simulate low-latency TTS compilation (NFR-07 <= 300ms)
    time.sleep(0.15)
    
    # We will generate a base64 representation of a standard silence clip or small click sound
    # To let the frontend handle the high-fidelity synthesis locally via Web Speech API
    # as specified in our plan for maximum compatibility, while still returning a valid base64 audio block
    # from this API.
    # Small 1-second silent WAV base64 placeholder:
    silent_wav_b64 = (
        "UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAAA"
    )
    
    return TTSResponse(
        audio_base64=silent_wav_b64,
        content_type="audio/wav",
        latency_ms=(time.time() - start_time) * 1000
    )

@app.get("/api/v1/tts/voices")
async def list_voices():
    return {"voices": [{"id": k, **v} for k, v in VOICES.items()]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)
