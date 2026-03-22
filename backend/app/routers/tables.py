from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.table import (
    TableCreate,
    TableLayoutUpdate,
    TableResponse,
    TableStatusUpdate,
    TableUpdate,
)
from app.services import tables as svc

router = APIRouter(prefix="/api/v1/tables", tags=["tables"])


@router.get("", response_model=list[TableResponse])
async def list_tables(
    zone: str | None = Query(None), db: AsyncSession = Depends(get_db)
):
    return await svc.list_tables(db, zone=zone)


@router.post("", response_model=TableResponse, status_code=201)
async def create_table(data: TableCreate, db: AsyncSession = Depends(get_db)):
    return await svc.create_table(db, data)


@router.patch("/{table_id}", response_model=TableResponse)
async def update_table(
    table_id: int, data: TableUpdate, db: AsyncSession = Depends(get_db)
):
    return await svc.update_table(db, table_id, data)


@router.delete("/{table_id}", status_code=204)
async def delete_table(table_id: int, db: AsyncSession = Depends(get_db)):
    await svc.delete_table(db, table_id)


@router.put("/layout", response_model=list[TableResponse])
async def update_layout(data: TableLayoutUpdate, db: AsyncSession = Depends(get_db)):
    return await svc.update_layout(db, data)


@router.patch("/{table_id}/status", response_model=TableResponse)
async def update_status(
    table_id: int, data: TableStatusUpdate, db: AsyncSession = Depends(get_db)
):
    return await svc.update_status(db, table_id, data)
