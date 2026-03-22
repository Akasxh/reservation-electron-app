from pydantic import BaseModel, ConfigDict, Field


class MenuItemVariant(BaseModel):
    name: str
    price_delta: int


class CategoryCreate(BaseModel):
    name: str
    sort_order: int = 0
    is_active: bool = True


class CategoryUpdate(BaseModel):
    name: str | None = None
    sort_order: int | None = None
    is_active: bool | None = None


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sort_order: int
    is_active: bool


class MenuItemCreate(BaseModel):
    category_id: int
    name: str
    description: str | None = None
    price: int = Field(ge=0)
    image_url: str | None = None
    is_available: bool = True
    variants: list[MenuItemVariant] = []


class MenuItemUpdate(BaseModel):
    category_id: int | None = None
    name: str | None = None
    description: str | None = None
    price: int | None = Field(None, ge=0)
    image_url: str | None = None
    is_available: bool | None = None
    variants: list[MenuItemVariant] | None = None


class MenuItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    name: str
    description: str | None
    price: int
    image_url: str | None
    is_available: bool
    variants: list[MenuItemVariant]


class FullMenuCategory(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sort_order: int
    is_active: bool
    items: list[MenuItemResponse]
