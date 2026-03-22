from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.menu import (
    CategoryCreate,
    CategoryResponse,
    CategoryUpdate,
    FullMenuCategory,
    MenuItemCreate,
    MenuItemResponse,
    MenuItemUpdate,
)
from app.services import menu as svc

router = APIRouter(prefix="/api/v1/menu", tags=["menu"])


@router.get("", response_model=list[FullMenuCategory])
async def get_full_menu(db: AsyncSession = Depends(get_db)):
    return await svc.get_full_menu(db)


@router.get("/categories", response_model=list[CategoryResponse])
async def list_categories(db: AsyncSession = Depends(get_db)):
    return await svc.list_categories(db)


@router.post("/categories", response_model=CategoryResponse, status_code=201)
async def create_category(data: CategoryCreate, db: AsyncSession = Depends(get_db)):
    return await svc.create_category(db, data)


@router.patch("/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: int, data: CategoryUpdate, db: AsyncSession = Depends(get_db)
):
    return await svc.update_category(db, category_id, data)


@router.delete("/categories/{category_id}", status_code=204)
async def delete_category(category_id: int, db: AsyncSession = Depends(get_db)):
    await svc.delete_category(db, category_id)


@router.get("/items", response_model=list[MenuItemResponse])
async def list_items(
    category_id: int | None = Query(None),
    available: bool | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await svc.list_items(db, category_id=category_id, available=available)


@router.get("/items/{item_id}", response_model=MenuItemResponse)
async def get_item(item_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.get_item(db, item_id)


@router.post("/items", response_model=MenuItemResponse, status_code=201)
async def create_item(data: MenuItemCreate, db: AsyncSession = Depends(get_db)):
    return await svc.create_item(db, data)


@router.patch("/items/{item_id}", response_model=MenuItemResponse)
async def update_item(
    item_id: int, data: MenuItemUpdate, db: AsyncSession = Depends(get_db)
):
    return await svc.update_item(db, item_id, data)


@router.delete("/items/{item_id}", response_model=MenuItemResponse)
async def delete_item(item_id: int, db: AsyncSession = Depends(get_db)):
    return await svc.delete_item(db, item_id)
