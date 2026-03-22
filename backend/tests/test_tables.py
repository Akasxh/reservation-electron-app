import pytest
from httpx import AsyncClient


@pytest.fixture
async def table(client: AsyncClient) -> dict:
    resp = await client.post(
        "/api/v1/tables",
        json={"name": "T1", "capacity": 4, "zone": "indoor", "x_pos": 10, "y_pos": 20},
    )
    assert resp.status_code == 201
    return resp.json()


async def test_create_table(client: AsyncClient):
    resp = await client.post(
        "/api/v1/tables",
        json={"name": "T1", "capacity": 4, "zone": "indoor", "x_pos": 0, "y_pos": 0},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "T1"
    assert data["capacity"] == 4
    assert data["status"] == "available"


async def test_list_tables(client: AsyncClient, table: dict):
    resp = await client.get("/api/v1/tables")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


async def test_list_tables_zone_filter(client: AsyncClient, table: dict):
    resp = await client.get("/api/v1/tables?zone=indoor")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1

    resp2 = await client.get("/api/v1/tables?zone=outdoor")
    assert resp2.status_code == 200
    assert len(resp2.json()) == 0


async def test_update_table(client: AsyncClient, table: dict):
    resp = await client.patch(
        f"/api/v1/tables/{table['id']}", json={"name": "T1-updated"}
    )
    assert resp.status_code == 200
    assert resp.json()["name"] == "T1-updated"


async def test_delete_table(client: AsyncClient, table: dict):
    resp = await client.delete(f"/api/v1/tables/{table['id']}")
    assert resp.status_code == 204


async def test_delete_non_available_table(client: AsyncClient, table: dict):
    # Transition to reserved first
    await client.patch(
        f"/api/v1/tables/{table['id']}/status", json={"status": "reserved"}
    )
    resp = await client.delete(f"/api/v1/tables/{table['id']}")
    assert resp.status_code == 400


async def test_valid_status_transition(client: AsyncClient, table: dict):
    resp = await client.patch(
        f"/api/v1/tables/{table['id']}/status", json={"status": "reserved"}
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "reserved"


async def test_invalid_status_transition(client: AsyncClient, table: dict):
    resp = await client.patch(
        f"/api/v1/tables/{table['id']}/status", json={"status": "billing"}
    )
    assert resp.status_code == 400


async def test_full_status_lifecycle(client: AsyncClient, table: dict):
    transitions = ["seated", "occupied", "billing", "cleanup", "available"]
    tid = table["id"]
    for status in transitions:
        resp = await client.patch(
            f"/api/v1/tables/{tid}/status", json={"status": status}
        )
        assert resp.status_code == 200
        assert resp.json()["status"] == status


async def test_layout_update(client: AsyncClient, table: dict):
    resp = await client.put(
        "/api/v1/tables/layout",
        json={"tables": [{"id": table["id"], "x_pos": 100, "y_pos": 200}]},
    )
    assert resp.status_code == 200
    assert resp.json()[0]["x_pos"] == 100
    assert resp.json()[0]["y_pos"] == 200


async def test_get_nonexistent_table(client: AsyncClient):
    resp = await client.patch("/api/v1/tables/99999/status", json={"status": "reserved"})
    assert resp.status_code == 404


async def test_update_nonexistent_table(client: AsyncClient):
    resp = await client.patch("/api/v1/tables/99999", json={"name": "ghost"})
    assert resp.status_code == 404
