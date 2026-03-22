from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.waitlist import (
    WaitlistAdd,
    WaitlistPositionResponse,
    WaitlistResponse,
    WaitlistSeatRequest,
)
from app.services import waitlist as svc

router = APIRouter(prefix="/api/v1/waitlist", tags=["waitlist"])


@router.get("", response_model=list[WaitlistResponse])
async def list_waitlist(db: AsyncSession = Depends(get_db)):
    return await svc.list_active(db)


@router.post("", response_model=WaitlistResponse, status_code=201)
async def add_to_waitlist(data: WaitlistAdd, db: AsyncSession = Depends(get_db)):
    return await svc.add_to_waitlist(db, data)


@router.post("/{entry_id}/seat", response_model=WaitlistResponse)
async def seat_entry(
    entry_id: int,
    data: WaitlistSeatRequest | None = None,
    db: AsyncSession = Depends(get_db),
):
    table_id = data.table_id if data else None
    return await svc.seat_entry(db, entry_id, table_id=table_id)


@router.post("/{entry_id}/remove", response_model=WaitlistResponse)
async def remove_entry(entry_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.remove_entry(db, entry_id)


@router.post("/{entry_id}/leave", response_model=WaitlistResponse)
async def leave_entry(entry_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.leave_entry(db, entry_id)


@router.get("/{entry_id}/position", response_model=WaitlistPositionResponse)
async def get_position(entry_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.get_position(db, entry_id)
