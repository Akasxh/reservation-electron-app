import pytest
from httpx import AsyncClient


@pytest.fixture
async def table(client: AsyncClient) -> dict:
    resp = await client.post(
        "/api/v1/tables",
        json={"name": "O1", "capacity": 4, "zone": "indoor", "x_pos": 0, "y_pos": 0},
    )
    return resp.json()


@pytest.fixture
async def category(client: AsyncClient) -> dict:
    resp = await client.post(
        "/api/v1/menu/categories",
        json={"name": "OrderTestCat", "sort_order": 1},
    )
    return resp.json()


@pytest.fixture
async def menu_item(client: AsyncClient, category: dict) -> dict:
    resp = await client.post(
        "/api/v1/menu/items",
        json={
            "category_id": category["id"],
            "name": "Burger",
            "price": 50000,
            "variants": [{"name": "Cheese", "price_delta": 2000}],
        },
    )
    return resp.json()


@pytest.fixture
async def order(client: AsyncClient, table: dict, menu_item: dict) -> dict:
    resp = await client.post(
        "/api/v1/orders",
        json={
            "type": "dine_in",
            "table_id": table["id"],
            "customer_name": "Hank",
            "phone": "6666666666",
            "items": [
                {"menu_item_id": menu_item["id"], "qty": 2},
            ],
        },
    )
    assert resp.status_code == 201
    return resp.json()


async def test_create_order(client: AsyncClient, table: dict, menu_item: dict):
    resp = await client.post(
        "/api/v1/orders",
        json={
            "type": "dine_in",
            "table_id": table["id"],
            "customer_name": "Ivy",
            "phone": "7777777777",
            "items": [
                {"menu_item_id": menu_item["id"], "qty": 1},
            ],
        },
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["total"] == 50000
    assert data["status"] == "placed"
    assert len(data["items"]) == 1


async def test_order_with_variant(client: AsyncClient, table: dict, menu_item: dict):
    resp = await client.post(
        "/api/v1/orders",
        json={
            "type": "dine_in",
            "table_id": table["id"],
            "customer_name": "Jack",
            "phone": "8888888888",
            "items": [
                {"menu_item_id": menu_item["id"], "variant_selected": "Cheese", "qty": 1},
            ],
        },
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["total"] == 52000  # 50000 + 2000
    assert data["items"][0]["unit_price"] == 52000


async def test_order_total_calculation(client: AsyncClient, order: dict):
    # 2 x 50000 = 100000
    assert order["total"] == 100000


async def test_order_invalid_item(client: AsyncClient):
    resp = await client.post(
        "/api/v1/orders",
        json={
            "type": "takeaway",
            "customer_name": "Nobody",
            "phone": "0000000000",
            "items": [
                {"menu_item_id": 99999, "qty": 1},
            ],
        },
    )
    assert resp.status_code == 400


async def test_order_status_transitions(client: AsyncClient, order: dict):
    oid = order["id"]

    resp = await client.patch(
        f"/api/v1/orders/{oid}/status", json={"status": "accepted"}
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "accepted"

    resp = await client.patch(
        f"/api/v1/orders/{oid}/status", json={"status": "preparing"}
    )
    assert resp.status_code == 200

    resp = await client.patch(
        f"/api/v1/orders/{oid}/status", json={"status": "ready"}
    )
    assert resp.status_code == 200

    resp = await client.patch(
        f"/api/v1/orders/{oid}/status", json={"status": "served"}
    )
    assert resp.status_code == 200


async def test_invalid_order_transition(client: AsyncClient, order: dict):
    resp = await client.patch(
        f"/api/v1/orders/{order['id']}/status", json={"status": "ready"}
    )
    assert resp.status_code == 400


async def test_cancel_order(client: AsyncClient, order: dict):
    resp = await client.post(f"/api/v1/orders/{order['id']}/cancel")
    assert resp.status_code == 200
    assert resp.json()["status"] == "cancelled"


async def test_cancel_preparing_order(client: AsyncClient, order: dict):
    oid = order["id"]
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "accepted"})
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "preparing"})
    resp = await client.post(f"/api/v1/orders/{oid}/cancel")
    assert resp.status_code == 400


async def test_list_orders(client: AsyncClient, order: dict):
    resp = await client.get("/api/v1/orders")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


async def test_get_order(client: AsyncClient, order: dict):
    resp = await client.get(f"/api/v1/orders/{order['id']}")
    assert resp.status_code == 200
    assert resp.json()["id"] == order["id"]


async def test_reject_order(client: AsyncClient, order: dict):
    resp = await client.patch(
        f"/api/v1/orders/{order['id']}/status", json={"status": "rejected"}
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "rejected"


async def test_picked_up_transition(client: AsyncClient, order: dict):
    oid = order["id"]
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "accepted"})
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "preparing"})
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "ready"})
    resp = await client.patch(
        f"/api/v1/orders/{oid}/status", json={"status": "picked_up"}
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "picked_up"


async def test_delivered_transition(client: AsyncClient, order: dict):
    oid = order["id"]
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "accepted"})
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "preparing"})
    await client.patch(f"/api/v1/orders/{oid}/status", json={"status": "ready"})
    resp = await client.patch(
        f"/api/v1/orders/{oid}/status", json={"status": "delivered"}
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "delivered"


async def test_get_nonexistent_order(client: AsyncClient):
    resp = await client.get("/api/v1/orders/99999")
    assert resp.status_code == 404
