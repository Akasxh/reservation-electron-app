import pytest
from httpx import AsyncClient


@pytest.fixture
async def table(client: AsyncClient) -> dict:
    resp = await client.post(
        "/api/v1/tables",
        json={"name": "R1", "capacity": 4, "zone": "indoor", "x_pos": 0, "y_pos": 0},
    )
    return resp.json()


@pytest.fixture
async def reservation(client: AsyncClient, table: dict) -> dict:
    resp = await client.post(
        "/api/v1/reservations",
        json={
            "table_id": table["id"],
            "customer_name": "Alice",
            "phone": "1234567890",
            "party_size": 2,
            "datetime": "2026-03-22T19:00:00",
            "duration_min": 90,
        },
    )
    assert resp.status_code == 201
    return resp.json()


async def test_create_reservation(client: AsyncClient, table: dict):
    resp = await client.post(
        "/api/v1/reservations",
        json={
            "table_id": table["id"],
            "customer_name": "Bob",
            "phone": "9876543210",
            "party_size": 2,
            "datetime": "2026-03-22T19:00:00",
        },
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["customer_name"] == "Bob"
    assert data["status"] == "confirmed"


async def test_double_booking_prevented(client: AsyncClient, table: dict, reservation: dict):
    resp = await client.post(
        "/api/v1/reservations",
        json={
            "table_id": table["id"],
            "customer_name": "Charlie",
            "phone": "5555555555",
            "party_size": 2,
            "datetime": "2026-03-22T19:30:00",
            "duration_min": 90,
        },
    )
    assert resp.status_code == 409


async def test_no_overlap_different_times(client: AsyncClient, table: dict, reservation: dict):
    resp = await client.post(
        "/api/v1/reservations",
        json={
            "table_id": table["id"],
            "customer_name": "Dave",
            "phone": "1111111111",
            "party_size": 2,
            "datetime": "2026-03-22T21:00:00",
            "duration_min": 90,
        },
    )
    assert resp.status_code == 201


async def test_list_reservations(client: AsyncClient, reservation: dict):
    resp = await client.get("/api/v1/reservations")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


async def test_get_reservation(client: AsyncClient, reservation: dict):
    resp = await client.get(f"/api/v1/reservations/{reservation['id']}")
    assert resp.status_code == 200
    assert resp.json()["id"] == reservation["id"]


async def test_cancel_reservation(client: AsyncClient, reservation: dict):
    resp = await client.post(f"/api/v1/reservations/{reservation['id']}/cancel")
    assert resp.status_code == 200
    assert resp.json()["status"] == "cancelled"


async def test_cancel_already_cancelled(client: AsyncClient, reservation: dict):
    await client.post(f"/api/v1/reservations/{reservation['id']}/cancel")
    resp = await client.post(f"/api/v1/reservations/{reservation['id']}/cancel")
    assert resp.status_code == 400


async def test_seat_reservation(client: AsyncClient, reservation: dict):
    resp = await client.post(f"/api/v1/reservations/{reservation['id']}/seat")
    assert resp.status_code == 200
    assert resp.json()["status"] == "seated"


async def test_available_slots(client: AsyncClient, table: dict):
    resp = await client.get(
        "/api/v1/reservations/available-slots?date=2026-03-22&party_size=2"
    )
    assert resp.status_code == 200
    assert "slots" in resp.json()
    assert len(resp.json()["slots"]) > 0


async def test_auto_assign_table(client: AsyncClient, table: dict):
    resp = await client.post(
        "/api/v1/reservations",
        json={
            "customer_name": "Eve",
            "phone": "2222222222",
            "party_size": 2,
            "datetime": "2026-03-22T18:00:00",
        },
    )
    assert resp.status_code == 201
    assert resp.json()["table_id"] == table["id"]


async def test_complete_reservation(client: AsyncClient, reservation: dict):
    # Seat first
    await client.post(f"/api/v1/reservations/{reservation['id']}/seat")
    # Complete
    resp = await client.post(f"/api/v1/reservations/{reservation['id']}/complete")
    assert resp.status_code == 200
    assert resp.json()["status"] == "completed"


async def test_complete_non_seated(client: AsyncClient, reservation: dict):
    resp = await client.post(f"/api/v1/reservations/{reservation['id']}/complete")
    assert resp.status_code == 400


async def test_update_reservation(client: AsyncClient, reservation: dict):
    resp = await client.patch(
        f"/api/v1/reservations/{reservation['id']}",
        json={"customer_name": "Alice Updated"},
    )
    assert resp.status_code == 200
    assert resp.json()["customer_name"] == "Alice Updated"


async def test_get_nonexistent_reservation(client: AsyncClient):
    resp = await client.get("/api/v1/reservations/99999")
    assert resp.status_code == 404
