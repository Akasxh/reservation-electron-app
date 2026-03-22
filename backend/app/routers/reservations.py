from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.reservation import ReservationCreate, ReservationResponse, ReservationUpdate
from app.services import reservations as svc

router = APIRouter(prefix="/api/v1/reservations", tags=["reservations"])


@router.get("", response_model=list[ReservationResponse])
async def list_reservations(
    date: str | None = Query(None),
    status: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await svc.list_reservations(db, date=date, status=status)


@router.get("/available-slots")
async def available_slots(
    date: str = Query(...),
    party_size: int = Query(...),
    db: AsyncSession = Depends(get_db),
):
    slots = await svc.get_available_slots(db, date, party_size)
    return {"slots": slots}


@router.get("/{reservation_id}", response_model=ReservationResponse)
async def get_reservation(reservation_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.get_reservation(db, reservation_id)


@router.post("", response_model=ReservationResponse, status_code=201)
async def create_reservation(
    data: ReservationCreate, db: AsyncSession = Depends(get_db)
):
    return await svc.create_reservation(db, data)


@router.patch("/{reservation_id}", response_model=ReservationResponse)
async def update_reservation(
    reservation_id: int,
    data: ReservationUpdate,
    db: AsyncSession = Depends(get_db),
):
    return await svc.update_reservation(db, reservation_id, data)


@router.post("/{reservation_id}/cancel", response_model=ReservationResponse)
async def cancel_reservation(
    reservation_id: int, db: AsyncSession = Depends(get_db)
):
    return await svc.cancel_reservation(db, reservation_id)


@router.post("/{reservation_id}/seat", response_model=ReservationResponse)
async def seat_reservation(
    reservation_id: int, db: AsyncSession = Depends(get_db)
):
    return await svc.seat_reservation(db, reservation_id)


@router.post("/{reservation_id}/complete", response_model=ReservationResponse)
async def complete_reservation(
    reservation_id: int, db: AsyncSession = Depends(get_db)
):
    return await svc.complete_reservation(db, reservation_id)
