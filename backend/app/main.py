from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine
from app.models import Base
from app.routers import menu, orders, reservations, tables, waitlist
from app.ws.manager import sio

# Register WS event handlers (side-effect import)
import app.ws.handlers  # noqa: F401


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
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

# Mount Socket.IO
socket_app = socketio.ASGIApp(sio, socketio_path="/ws")
app.mount("/ws", socket_app)
