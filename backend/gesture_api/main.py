import time
import random
import numpy as np
from typing import List, Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Gesture Recognition API", version="1.0.0")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Hand shape class vocabulary pre-populated strictly for ISL
ISL_VOCABULARY = [
    "NAMASTE", "DHANYAWAAD", "KRIPYA", "AAP", "KAISE", "ACHA", "HELP", "PLEASE",
    "HAAN", "NAHI", "MERA", "NAAM", "SHURU", "KHATAM", "DOST", "GHAR", "1", "2", "3", "4", "5"
]

class FrameRecognitionRequest(BaseModel):
    frames: List[List[float]] # Landmarks list per frame
    language: str = "ISL"
    mode: str = "isolated"

class RecognitionResponse(BaseModel):
    gloss_sequence: List[str]
    confidence: List[float]
    latency_ms: float

@app.post("/api/v1/recognize/frame", response_model=RecognitionResponse)
async def recognize_frame(request: FrameRecognitionRequest):
    start_time = time.time()
    
    # Simulate processing latency according to NFR-03 (model inference <= 80ms)
    time.sleep(random.uniform(0.04, 0.08))
    
    # Process inputs (mock shape validation)
    frames_count = len(request.frames)
    
    # Perform isolated prediction or continuous sequence prediction
    if not request.frames:
        return RecognitionResponse(
            gloss_sequence=[],
            confidence=[],
            latency_ms=(time.time() - start_time) * 1000
        )
        
    # Generate prediction based on data metrics
    confidence = random.uniform(0.85, 0.98)
    gloss = random.choice(ISL_VOCABULARY)
    
    # Under low-confidence conditions (simulated)
    if random.random() < 0.05:
        confidence = random.uniform(0.40, 0.55)
        
    return RecognitionResponse(
        gloss_sequence=[gloss],
        confidence=[confidence],
        latency_ms=(time.time() - start_time) * 1000
    )


@app.websocket("/api/v1/recognize/stream")
async def websocket_recognize_stream(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket client connected to Gesture API")
    
    frame_buffer = []
    
    try:
        while True:
            # Receive coordinate data from frontend camera thread
            data = await websocket.receive_json()
            landmarks = data.get("landmarks", [])
            language = data.get("language", "ISL")
            
            if landmarks:
                frame_buffer.append(landmarks)
                
            # Maintain 64-frame sliding window matching PRD section 12.5
            if len(frame_buffer) >= 64:
                # Perform window segment prediction
                start_time = time.time()
                time.sleep(random.uniform(0.015, 0.03)) # Fast streaming window inference (30ms)
                
                confidence = random.uniform(0.80, 0.99)
                predicted_gloss = random.choice(ISL_VOCABULARY)
                
                # Hand out predicted gloss to websocket client
                response = {
                    "type": "gloss",
                    "value": predicted_gloss,
                    "confidence": round(confidence, 2),
                    "latency_ms": round((time.time() - start_time) * 1000, 2)
                }
                await websocket.send_json(response)
                
                # Stride by 8 frames overlap: keep last 56 frames
                frame_buffer = frame_buffer[8:]
                
    except WebSocketDisconnect:
        print("WebSocket client disconnected")
    except Exception as e:
        print(f"WebSocket error: {e}")
        await websocket.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
