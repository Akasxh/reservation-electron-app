from httpx import AsyncClient


async def test_dashboard_stats_empty(client: AsyncClient):
    resp = await client.get("/api/v1/dashboard/stats")
    assert resp.status_code == 200
    data = resp.json()
    assert data["reservations_today"] == 0
    assert data["waitlist_length"] == 0
    assert data["active_orders"] == 0
    assert data["revenue_today"] == 0
    assert data["conversion_rate"] == 0.0
    assert data["avg_wait_min"] == 0.0


async def test_dashboard_stats_with_data(client: AsyncClient):
    # Create a table
    await client.post(
        "/api/v1/tables",
        json={"name": "D1", "capacity": 4, "zone": "indoor"},
    )

    # Add waitlist entry
    await client.post(
        "/api/v1/waitlist",
        json={"customer_name": "Test", "phone": "123", "party_size": 2},
    )

    resp = await client.get("/api/v1/dashboard/stats")
    assert resp.status_code == 200
    data = resp.json()
    assert data["waitlist_length"] == 1
