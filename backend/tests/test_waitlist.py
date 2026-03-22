import pytest
from httpx import AsyncClient


@pytest.fixture
async def table(client: AsyncClient) -> dict:
    resp = await client.post(
        "/api/v1/tables",
        json={"name": "W1", "capacity": 4, "zone": "indoor", "x_pos": 0, "y_pos": 0},
    )
    return resp.json()


@pytest.fixture
async def entry(client: AsyncClient) -> dict:
    resp = await client.post(
        "/api/v1/waitlist",
        json={"customer_name": "Frank", "phone": "3333333333", "party_size": 2},
    )
    assert resp.status_code == 201
    return resp.json()


async def test_add_to_waitlist(client: AsyncClient):
    resp = await client.post(
        "/api/v1/waitlist",
        json={"customer_name": "Grace", "phone": "4444444444", "party_size": 3},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "waiting"
    assert data["customer_name"] == "Grace"


async def test_list_waitlist(client: AsyncClient, entry: dict):
    resp = await client.get("/api/v1/waitlist")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


async def test_get_position(client: AsyncClient, entry: dict):
    resp = await client.get(f"/api/v1/waitlist/{entry['id']}/position")
    assert resp.status_code == 200
    data = resp.json()
    assert data["position"] == 1
    assert data["estimated_wait_min"] == 20


async def test_seat_entry(client: AsyncClient, table: dict, entry: dict):
    resp = await client.post(f"/api/v1/waitlist/{entry['id']}/seat")
    assert resp.status_code == 200
    assert resp.json()["status"] == "seated"
    assert resp.json()["seated_at"] is not None


async def test_seat_no_table(client: AsyncClient, entry: dict):
    # No tables created, should fail
    resp = await client.post(f"/api/v1/waitlist/{entry['id']}/seat")
    assert resp.status_code == 409


async def test_remove_entry(client: AsyncClient, entry: dict):
    resp = await client.post(f"/api/v1/waitlist/{entry['id']}/remove")
    assert resp.status_code == 200
    assert resp.json()["status"] == "cancelled"


async def test_remove_already_removed(client: AsyncClient, entry: dict):
    await client.post(f"/api/v1/waitlist/{entry['id']}/remove")
    resp = await client.post(f"/api/v1/waitlist/{entry['id']}/remove")
    assert resp.status_code == 400


async def test_leave_entry(client: AsyncClient, entry: dict):
    resp = await client.post(f"/api/v1/waitlist/{entry['id']}/leave")
    assert resp.status_code == 200
    assert resp.json()["status"] == "left"


async def test_seat_with_table_id(client: AsyncClient, table: dict, entry: dict):
    resp = await client.post(
        f"/api/v1/waitlist/{entry['id']}/seat",
        json={"table_id": table["id"]},
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "seated"


async def test_position_multiple_entries(client: AsyncClient):
    await client.post(
        "/api/v1/waitlist",
        json={"customer_name": "A", "phone": "111", "party_size": 2},
    )
    resp2 = await client.post(
        "/api/v1/waitlist",
        json={"customer_name": "B", "phone": "222", "party_size": 2},
    )
    entry2 = resp2.json()
    resp = await client.get(f"/api/v1/waitlist/{entry2['id']}/position")
    assert resp.status_code == 200
    assert resp.json()["position"] == 2


async def test_get_nonexistent_entry(client: AsyncClient):
    resp = await client.get("/api/v1/waitlist/99999/position")
    assert resp.status_code == 404
