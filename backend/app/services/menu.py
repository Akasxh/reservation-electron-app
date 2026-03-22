from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.menu import MenuCategory, MenuItem
from app.schemas.menu import (
    CategoryCreate,
    CategoryUpdate,
    FullMenuCategory,
    MenuItemCreate,
    MenuItemResponse,
    MenuItemUpdate,
)


async def list_categories(db: AsyncSession) -> list[MenuCategory]:
    stmt = select(MenuCategory).order_by(MenuCategory.sort_order)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def create_category(db: AsyncSession, data: CategoryCreate) -> MenuCategory:
    cat = MenuCategory(**data.model_dump())
    db.add(cat)
    await db.commit()
    await db.refresh(cat)
    return cat


async def get_category(db: AsyncSession, category_id: int) -> MenuCategory:
    cat = await db.get(MenuCategory, category_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    return cat


async def update_category(
    db: AsyncSession, category_id: int, data: CategoryUpdate
) -> MenuCategory:
    cat = await get_category(db, category_id)
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(cat, key, val)
    await db.commit()
    await db.refresh(cat)
    return cat


async def delete_category(db: AsyncSession, category_id: int) -> None:
    cat = await get_category(db, category_id)
    stmt = select(MenuItem).where(MenuItem.category_id == category_id).limit(1)
    result = await db.execute(stmt)
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Cannot delete category with items")
    await db.delete(cat)
    await db.commit()


async def list_items(
    db: AsyncSession, category_id: int | None = None, available: bool | None = None
) -> list[MenuItem]:
    stmt = select(MenuItem)
    if category_id is not None:
        stmt = stmt.where(MenuItem.category_id == category_id)
    if available is not None:
        stmt = stmt.where(MenuItem.is_available == available)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_item(db: AsyncSession, item_id: int) -> MenuItem:
    item = await db.get(MenuItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item


async def create_item(db: AsyncSession, data: MenuItemCreate) -> MenuItem:
    await get_category(db, data.category_id)
    item = MenuItem(**data.model_dump())
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


async def update_item(db: AsyncSession, item_id: int, data: MenuItemUpdate) -> MenuItem:
    item = await get_item(db, item_id)
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(item, key, val)
    await db.commit()
    await db.refresh(item)
    return item


async def delete_item(db: AsyncSession, item_id: int) -> MenuItem:
    item = await get_item(db, item_id)
    item.is_available = False
    await db.commit()
    await db.refresh(item)
    return item


async def get_full_menu(db: AsyncSession) -> list[FullMenuCategory]:
    # 2 queries instead of N+1
    cat_stmt = (
        select(MenuCategory)
        .where(MenuCategory.is_active.is_(True))
        .order_by(MenuCategory.sort_order)
    )
    cats = (await db.execute(cat_stmt)).scalars().all()

    item_stmt = select(MenuItem).where(MenuItem.is_available.is_(True))
    items = (await db.execute(item_stmt)).scalars().all()

    items_by_cat: dict[int, list[MenuItemResponse]] = {}
    for item in items:
        items_by_cat.setdefault(item.category_id, []).append(
            MenuItemResponse.model_validate(item)
        )

    return [
        FullMenuCategory(
            id=cat.id,
            name=cat.name,
            sort_order=cat.sort_order,
            is_active=cat.is_active,
            items=items_by_cat.get(cat.id, []),
        )
        for cat in cats
    ]
