import src.core.nodes
import src.core.assignments

from src.app import app
from src.routers.sessions import router as sessions_router

app.include_router(sessions_router)