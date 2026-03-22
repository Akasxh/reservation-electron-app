import asyncio
import logging
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import async_session_factory, engine
from app.models import Base
from app.routers import dashboard, menu, orders, reservations, tables, waitlist
from app.services import reservations as reservations_svc
from app.ws.manager import sio

# Register WS event handlers (side-effect import)
import app.ws.handlers  # noqa: F401

logger = logging.getLogger(__name__)


async def _no_show_checker() -> None:
    """Run check_no_shows every 60 seconds."""
    while True:
        await asyncio.sleep(60)
        async with async_session_factory() as db:
            try:
                await reservations_svc.check_no_shows(db)
            except Exception:
                logger.exception("No-show check failed")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    task = asyncio.create_task(_no_show_checker())
    yield
    task.cancel()
    await engine.dispose()


app = FastAPI(title="Restaurant API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(tables.router)
app.include_router(reservations.router)
app.include_router(waitlist.router)
app.include_router(menu.router)
app.include_router(orders.router)
app.include_router(dashboard.router)

# Mount Socket.IO — path "socket.io" inside the /ws mount makes effective path /ws/socket.io
socket_app = socketio.ASGIApp(sio, socketio_path="socket.io")
app.mount("/ws", socket_app)
