import datetime
import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Depends, Security
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from backend.core.auth import create_access_token, verify_token

app = FastAPI(title="User API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock relational database utilizing a stateful dictionary list
USERS_DB = {
    "atharv@gmail.com": {
        "id": 1,
        "name": "Atharv Patil",
        "email": "atharv@gmail.com",
        "password_hash": "hashed_password_123" # Simulating hash comparison
    }
}

SESSIONS_DB = [
    {
        "id": "session_101",
        "user_id": 1,
        "date": "2026-05-28",
        "duration_seconds": 480,
        "transcript": "Hello! How are you doing? I am happy to meet you.",
        "language": "ISL"
    },
    {
        "id": "session_102",
        "user_id": 1,
        "date": "2026-05-27",
        "duration_seconds": 620,
        "transcript": "Please help me get a water bottle from the house.",
        "language": "ISL"
    }
]

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_name: str

class SessionItem(BaseModel):
    id: str
    date: str
    duration_seconds: int
    transcript: str
    language: str

class SessionCreate(BaseModel):
    duration_seconds: int
    transcript: str
    language: str = "ISL"

@app.post("/api/v1/auth/register")
async def register(user: UserRegister):
    if user.email in USERS_DB:
        raise HTTPException(status_code=400, detail="Email is already registered.")
        
    user_id = len(USERS_DB) + 1
    USERS_DB[user.email] = {
        "id": user_id,
        "name": user.name,
        "email": user.email,
        "password_hash": user.password + "_hashed"
    }
    
    token = create_access_token(user_id, user.email)
    return TokenResponse(access_token=token, user_name=user.name)


@app.post("/api/v1/auth/login")
async def login(user: UserLogin):
    user_record = USERS_DB.get(user.email)
    if not user_record:
        raise HTTPException(status_code=400, detail="Invalid email or password.")
        
    token = create_access_token(user_record["id"], user_record["email"])
    return TokenResponse(access_token=token, user_name=user_record["name"])


@app.get("/api/v1/sessions", response_model=List[SessionItem])
async def list_sessions(payload: dict = Depends(verify_token)):
    user_id = payload.get("sub")
    # Filter sessions matching user_id
    user_sessions = [s for s in SESSIONS_DB if s["user_id"] == user_id]
    return user_sessions


@app.post("/api/v1/sessions", response_model=SessionItem)
async def create_session(session: SessionCreate, payload: dict = Depends(verify_token)):
    user_id = payload.get("sub")
    session_id = f"session_{len(SESSIONS_DB) + 101}"
    
    new_item = {
        "id": session_id,
        "user_id": user_id,
        "date": datetime.date.today().strftime("%Y-%m-%d"),
        "duration_seconds": session.duration_seconds,
        "transcript": session.transcript,
        "language": session.language
    }
    
    SESSIONS_DB.append(new_item)
    return new_item


@app.delete("/api/v1/sessions/{session_id}")
async def delete_session(session_id: str, payload: dict = Depends(verify_token)):
    user_id = payload.get("sub")
    global SESSIONS_DB
    
    # Check if session exists and belongs to user
    found = False
    for s in SESSIONS_DB:
        if s["id"] == session_id and s["user_id"] == user_id:
            found = True
            break
            
    if not found:
        raise HTTPException(status_code=404, detail="Session not found or unauthorized.")
        
    SESSIONS_DB = [s for s in SESSIONS_DB if s["id"] != session_id]
    return {"status": "success", "message": f"Session {session_id} deleted."}


@app.get("/api/v1/sessions/{session_id}/transcript")
async def get_session_transcript_export(session_id: str, format: str = "txt", payload: dict = Depends(verify_token)):
    user_id = payload.get("sub")
    session = next((s for s in SESSIONS_DB if s["id"] == session_id and s["user_id"] == user_id), None)
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or unauthorized.")
        
    content = (
        f"==================================================\n"
        f"SIGN LANGUAGE TRANSLATION SESSION TRANSCRIPT\n"
        f"==================================================\n"
        f"Session ID: {session['id']}\n"
        f"Date:       {session['date']}\n"
        f"Language:   {session['language']}\n"
        f"Duration:   {session['duration_seconds'] // 60} minutes, {session['duration_seconds'] % 60} seconds\n"
        f"==================================================\n\n"
        f"TRANSCRIPT TEXT:\n"
        f"\"{session['transcript']}\"\n\n"
        f"==================================================\n"
        f"Generated by AI Real-Time Sign Language Translator\n"
    )
    
    return {
        "filename": f"transcript_{session_id}.{format}",
        "content": content
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)
