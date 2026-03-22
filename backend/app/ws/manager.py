import socketio

from app.config import settings

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins=settings.cors_origins)


async def broadcast_to_room(room: str, event: str, data: dict) -> None:
    await sio.emit(event, data, room=room)


@sio.event
async def connect(sid: str, environ: dict) -> None:
    pass


@sio.event
async def disconnect(sid: str) -> None:
    pass


@sio.event
async def join(sid: str, data: dict) -> None:
    room = data.get("room", "")
    if room:
        await sio.enter_room(sid, room)


@sio.event
async def leave(sid: str, data: dict) -> None:
    room = data.get("room", "")
    if room:
        await sio.leave_room(sid, room)
