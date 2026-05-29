import json
import os
import uuid
from datetime import datetime
from typing import Optional

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/sessions", tags=["sessions"])

SESSIONS_FILE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "../data/sessions.json"
)


def _load_sessions() -> list:
    if not os.path.exists(SESSIONS_FILE):
        return []
    with open(SESSIONS_FILE, "r") as f:
        try:
            return json.load(f)
        except Exception:
            return []


def _save_sessions(sessions: list):
    os.makedirs(os.path.dirname(SESSIONS_FILE), exist_ok=True)
    with open(SESSIONS_FILE, "w") as f:
        json.dump(sessions, f, indent=2)


class SessionCreate(BaseModel):
    title: Optional[str] = "New Session"
    user_id: Optional[str] = "admin"


class SessionUpdate(BaseModel):
    title: str


@router.get("/")
def list_sessions(user_id: str = "admin"):
    sessions = _load_sessions()
    return [s for s in sessions if s.get("user_id") == user_id]


@router.post("/")
def create_session(data: SessionCreate):
    sessions = _load_sessions()
    session = {
        "id": str(uuid.uuid4()),
        "title": data.title,
        "user_id": data.user_id,
        "created_at": datetime.now().isoformat(),
    }
    sessions.append(session)
    _save_sessions(sessions)
    return session


@router.delete("/{session_id}")
def delete_session(session_id: str):
    sessions = _load_sessions()
    sessions = [s for s in sessions if s["id"] != session_id]
    _save_sessions(sessions)
    return {"message": "Deleted"}


@router.patch("/{session_id}")
def update_session(session_id: str, data: SessionUpdate):
    sessions = _load_sessions()
    for session in sessions:
        if session["id"] == session_id:
            session["title"] = data.title
            break
    _save_sessions(sessions)
    return {"message": "Updated"}
