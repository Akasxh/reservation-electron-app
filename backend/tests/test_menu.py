import pytest
from httpx import AsyncClient


@pytest.fixture
async def category(client: AsyncClient) -> dict:
    resp = await client.post(
        "/api/v1/menu/categories",
        json={"name": "Appetizers", "sort_order": 1},
    )
    assert resp.status_code == 201
    return resp.json()


@pytest.fixture
async def menu_item(client: AsyncClient, category: dict) -> dict:
    resp = await client.post(
        "/api/v1/menu/items",
        json={
            "category_id": category["id"],
            "name": "Spring Rolls",
            "description": "Crispy veggie rolls",
            "price": 25000,
            "variants": [{"name": "Large", "price_delta": 5000}],
        },
    )
    assert resp.status_code == 201
    return resp.json()


async def test_create_category(client: AsyncClient):
    resp = await client.post(
        "/api/v1/menu/categories",
        json={"name": "Mains", "sort_order": 2},
    )
    assert resp.status_code == 201
    assert resp.json()["name"] == "Mains"


async def test_list_categories(client: AsyncClient, category: dict):
    resp = await client.get("/api/v1/menu/categories")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


async def test_update_category(client: AsyncClient, category: dict):
    resp = await client.patch(
        f"/api/v1/menu/categories/{category['id']}",
        json={"name": "Starters"},
    )
    assert resp.status_code == 200
    assert resp.json()["name"] == "Starters"


async def test_delete_empty_category(client: AsyncClient):
    resp = await client.post(
        "/api/v1/menu/categories",
        json={"name": "ToDelete", "sort_order": 99},
    )
    cat_id = resp.json()["id"]
    resp = await client.delete(f"/api/v1/menu/categories/{cat_id}")
    assert resp.status_code == 204


async def test_delete_category_with_items(client: AsyncClient, category: dict, menu_item: dict):
    resp = await client.delete(f"/api/v1/menu/categories/{category['id']}")
    assert resp.status_code == 400


async def test_create_item(client: AsyncClient, category: dict):
    resp = await client.post(
        "/api/v1/menu/items",
        json={
            "category_id": category["id"],
            "name": "Soup",
            "price": 15000,
        },
    )
    assert resp.status_code == 201
    assert resp.json()["price"] == 15000


async def test_item_with_variants(client: AsyncClient, menu_item: dict):
    assert len(menu_item["variants"]) == 1
    assert menu_item["variants"][0]["name"] == "Large"
    assert menu_item["variants"][0]["price_delta"] == 5000


async def test_update_item(client: AsyncClient, menu_item: dict):
    resp = await client.patch(
        f"/api/v1/menu/items/{menu_item['id']}",
        json={"price": 30000},
    )
    assert resp.status_code == 200
    assert resp.json()["price"] == 30000


async def test_soft_delete_item(client: AsyncClient, menu_item: dict):
    resp = await client.delete(f"/api/v1/menu/items/{menu_item['id']}")
    assert resp.status_code == 200
    assert resp.json()["is_available"] is False


async def test_full_menu(client: AsyncClient, category: dict, menu_item: dict):
    resp = await client.get("/api/v1/menu")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert len(data[0]["items"]) >= 1
