"""Seed the restaurant database with realistic sample data via REST API."""

from __future__ import annotations

import sys

import httpx

BASE = "http://localhost:8000/api/v1"
client = httpx.Client(base_url=BASE, timeout=30)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def post(path: str, json: dict) -> dict:
    r = client.post(path, json=json)
    if r.status_code == 201:
        return r.json()
    print(f"  WARN POST {path} -> {r.status_code}: {r.text[:200]}")
    return {}


def patch(path: str, json: dict) -> dict:
    r = client.patch(path, json=json)
    if r.status_code == 200:
        return r.json()
    print(f"  WARN PATCH {path} -> {r.status_code}: {r.text[:200]}")
    return {}


# ---------------------------------------------------------------------------
# 1. Tables
# ---------------------------------------------------------------------------

tables_data = [
    {"name": "T1", "capacity": 2, "zone": "indoor", "x_pos": 100, "y_pos": 100},
    {"name": "T2", "capacity": 2, "zone": "indoor", "x_pos": 250, "y_pos": 100},
    {"name": "T3", "capacity": 4, "zone": "indoor", "x_pos": 100, "y_pos": 250},
    {"name": "T4", "capacity": 4, "zone": "indoor", "x_pos": 250, "y_pos": 250},
    {"name": "T5", "capacity": 6, "zone": "indoor", "x_pos": 100, "y_pos": 400},
    {"name": "T6", "capacity": 8, "zone": "indoor", "x_pos": 250, "y_pos": 400},
    {"name": "P1", "capacity": 2, "zone": "patio", "x_pos": 450, "y_pos": 100},
    {"name": "P2", "capacity": 4, "zone": "patio", "x_pos": 450, "y_pos": 250},
    {"name": "P3", "capacity": 6, "zone": "patio", "x_pos": 450, "y_pos": 400},
    {"name": "B1", "capacity": 2, "zone": "bar", "x_pos": 600, "y_pos": 100},
    {"name": "B2", "capacity": 2, "zone": "bar", "x_pos": 600, "y_pos": 250},
    {"name": "VIP", "capacity": 10, "zone": "private", "x_pos": 600, "y_pos": 400},
]


def seed_tables() -> dict[str, int]:
    """Create tables, return name->id mapping."""
    print("--- Tables ---")
    table_ids: dict[str, int] = {}
    for t in tables_data:
        resp = post("/tables", t)
        if resp:
            table_ids[t["name"]] = resp["id"]
            print(f"  Created table {t['name']} (id={resp['id']})")
    print(f"  Total: {len(table_ids)} tables\n")
    return table_ids


# ---------------------------------------------------------------------------
# 2. Menu categories + items
# ---------------------------------------------------------------------------

categories_data = [
    {"name": "Starters", "sort_order": 1},
    {"name": "Mains", "sort_order": 2},
    {"name": "Pizza & Pasta", "sort_order": 3},
    {"name": "Desserts", "sort_order": 4},
    {"name": "Beverages", "sort_order": 5},
    {"name": "Chef's Specials", "sort_order": 6},
]

items_data: dict[str, list[dict]] = {
    "Starters": [
        {"name": "Truffle Mushroom Soup", "description": "Wild mushroom veloute with truffle oil and croutons", "price": 35000, "variants": [{"name": "Regular", "price_delta": 0}, {"name": "Large", "price_delta": 10000}]},
        {"name": "Bruschetta Trio", "description": "Grilled sourdough with tomato basil, ricotta honey, and olive tapenade", "price": 42000, "variants": []},
        {"name": "Caesar Salad", "description": "Crisp romaine, parmesan shavings, anchovy dressing, garlic croutons", "price": 38000, "variants": [{"name": "Add Chicken", "price_delta": 12000}]},
        {"name": "Paneer Tikka", "description": "Tandoori-spiced cottage cheese with mint chutney", "price": 32000, "variants": []},
        {"name": "Prawn Tempura", "description": "Crispy battered prawns with wasabi mayo and pickled ginger", "price": 48000, "variants": []},
    ],
    "Mains": [
        {"name": "Grilled Ribeye Steak", "description": "200g ribeye with rosemary butter, roasted vegetables, and truffle mash", "price": 125000, "variants": [{"name": "Medium Rare", "price_delta": 0}, {"name": "Medium", "price_delta": 0}, {"name": "Well Done", "price_delta": 0}]},
        {"name": "Pan-Seared Salmon", "description": "Atlantic salmon with lemon dill sauce, asparagus, and quinoa", "price": 95000, "variants": []},
        {"name": "Butter Chicken", "description": "Tender chicken in rich tomato-cream sauce with naan bread", "price": 55000, "variants": [{"name": "Mild", "price_delta": 0}, {"name": "Spicy", "price_delta": 0}]},
        {"name": "Lamb Rogan Josh", "description": "Slow-cooked lamb in Kashmiri spices with saffron rice", "price": 72000, "variants": []},
        {"name": "Mushroom Risotto", "description": "Arborio rice with porcini, parmesan, and white truffle oil", "price": 65000, "variants": [{"name": "Add Prawns", "price_delta": 20000}]},
    ],
    "Pizza & Pasta": [
        {"name": "Margherita Pizza", "description": "San Marzano tomatoes, fresh mozzarella, basil on wood-fired crust", "price": 45000, "variants": [{"name": "Regular 10\"", "price_delta": 0}, {"name": "Large 14\"", "price_delta": 15000}]},
        {"name": "Quattro Formaggi", "description": "Four cheese pizza with gorgonzola, fontina, mozzarella, and parmesan", "price": 55000, "variants": []},
        {"name": "Penne Arrabbiata", "description": "Penne in spicy tomato sauce with garlic and red chili flakes", "price": 42000, "variants": []},
        {"name": "Fettuccine Alfredo", "description": "Fresh fettuccine in creamy parmesan sauce with grilled chicken", "price": 52000, "variants": []},
    ],
    "Desserts": [
        {"name": "Tiramisu", "description": "Classic Italian dessert with mascarpone, espresso-soaked ladyfingers", "price": 35000, "variants": []},
        {"name": "Chocolate Lava Cake", "description": "Warm molten chocolate cake with vanilla bean ice cream", "price": 38000, "variants": []},
        {"name": "Gulab Jamun", "description": "Golden fried milk dumplings in rose cardamom syrup", "price": 25000, "variants": [{"name": "2 Pcs", "price_delta": 0}, {"name": "4 Pcs", "price_delta": 15000}]},
        {"name": "Creme Brulee", "description": "Vanilla custard with caramelized sugar crust", "price": 32000, "variants": []},
    ],
    "Beverages": [
        {"name": "Fresh Lime Soda", "description": "Freshly squeezed lime with soda, mint, and your choice of sweet or salt", "price": 15000, "variants": [{"name": "Sweet", "price_delta": 0}, {"name": "Salt", "price_delta": 0}]},
        {"name": "Mango Lassi", "description": "Thick yogurt shake with Alphonso mango pulp and cardamom", "price": 18000, "variants": []},
        {"name": "Espresso", "description": "Double-shot Italian espresso from freshly ground beans", "price": 12000, "variants": [{"name": "Single", "price_delta": -4000}, {"name": "Double", "price_delta": 0}]},
        {"name": "Masala Chai", "description": "Traditional spiced tea with ginger, cardamom, and cinnamon", "price": 10000, "variants": []},
        {"name": "Sparkling Water", "description": "Imported sparkling mineral water", "price": 20000, "variants": [{"name": "500ml", "price_delta": 0}, {"name": "1L", "price_delta": 10000}]},
    ],
    "Chef's Specials": [
        {"name": "Lobster Thermidor", "description": "Whole lobster in brandy cream sauce, gratineed with gruyere", "price": 185000, "variants": []},
        {"name": "Duck Confit", "description": "Slow-cooked duck leg with cherry reduction, pommes sarladaises", "price": 145000, "variants": []},
        {"name": "Wagyu Burger", "description": "A5 Wagyu patty, foie gras, truffle aioli on brioche bun with hand-cut fries", "price": 165000, "variants": []},
    ],
}


def seed_menu() -> dict[str, int]:
    """Create categories and items. Return item name->id mapping."""
    print("--- Menu Categories ---")
    cat_ids: dict[str, int] = {}
    for c in categories_data:
        resp = post("/menu/categories", c)
        if resp:
            cat_ids[c["name"]] = resp["id"]
            print(f"  Created category '{c['name']}' (id={resp['id']})")

    print(f"  Total: {len(cat_ids)} categories\n")

    print("--- Menu Items ---")
    item_ids: dict[str, int] = {}
    count = 0
    for cat_name, items in items_data.items():
        cid = cat_ids.get(cat_name)
        if not cid:
            print(f"  SKIP items for '{cat_name}' - category not created")
            continue
        for item in items:
            payload = {**item, "category_id": cid}
            resp = post("/menu/items", payload)
            if resp:
                item_ids[item["name"]] = resp["id"]
                count += 1
                print(f"  [{cat_name}] {item['name']} (id={resp['id']})")

    print(f"  Total: {count} items\n")
    return item_ids


# ---------------------------------------------------------------------------
# 3. Orders
# ---------------------------------------------------------------------------

def transition_order(order_id: int, steps: list[str]) -> None:
    """Walk an order through status transitions."""
    for status in steps:
        patch(f"/orders/{order_id}/status", {"status": status})


def seed_orders(table_ids: dict[str, int], item_ids: dict[str, int]) -> list[int]:
    print("--- Orders ---")
    all_items = list(item_ids.values())

    orders_spec = [
        {
            "desc": "Dine-in T3, preparing, 2 items",
            "payload": {
                "type": "dine_in",
                "table_id": table_ids.get("T3"),
                "customer_name": "Ananya Gupta",
                "phone": "+91-9001122334",
                "items": [
                    {"menu_item_id": item_ids.get("Truffle Mushroom Soup", all_items[0]), "variant_selected": "Regular", "qty": 2},
                    {"menu_item_id": item_ids.get("Butter Chicken", all_items[1]), "variant_selected": "Spicy", "qty": 1},
                ],
            },
            "transitions": ["accepted", "preparing"],
        },
        {
            "desc": "Takeaway, placed, 3 items",
            "payload": {
                "type": "takeaway",
                "customer_name": "Vikram Singh",
                "phone": "+91-9887766554",
                "items": [
                    {"menu_item_id": item_ids.get("Margherita Pizza", all_items[0]), "variant_selected": "Large 14\"", "qty": 1},
                    {"menu_item_id": item_ids.get("Caesar Salad", all_items[1]), "qty": 1},
                    {"menu_item_id": item_ids.get("Mango Lassi", all_items[2]), "qty": 2},
                ],
            },
            "transitions": [],
        },
        {
            "desc": "Delivery, ready, 1 item",
            "payload": {
                "type": "delivery",
                "customer_name": "Meera Patel",
                "phone": "+91-9556677889",
                "address": "42 MG Road, Koramangala, Bangalore 560034",
                "items": [
                    {"menu_item_id": item_ids.get("Lobster Thermidor", all_items[0]), "qty": 1},
                ],
            },
            "transitions": ["accepted", "preparing", "ready"],
        },
        {
            "desc": "Dine-in T5, accepted, 2 items",
            "payload": {
                "type": "dine_in",
                "table_id": table_ids.get("T5"),
                "customer_name": "Rohan Mehta",
                "phone": "+91-9334455667",
                "items": [
                    {"menu_item_id": item_ids.get("Grilled Ribeye Steak", all_items[0]), "variant_selected": "Medium Rare", "qty": 2},
                    {"menu_item_id": item_ids.get("Mushroom Risotto", all_items[1]), "qty": 1},
                ],
            },
            "transitions": ["accepted"],
        },
        {
            "desc": "Dine-in B1, placed, 4 items (large)",
            "payload": {
                "type": "dine_in",
                "table_id": table_ids.get("B1"),
                "customer_name": "Deepika & Friends",
                "phone": "+91-9112233445",
                "items": [
                    {"menu_item_id": item_ids.get("Prawn Tempura", all_items[0]), "qty": 2},
                    {"menu_item_id": item_ids.get("Pan-Seared Salmon", all_items[1]), "qty": 1},
                    {"menu_item_id": item_ids.get("Tiramisu", all_items[2]), "qty": 2},
                    {"menu_item_id": item_ids.get("Espresso", all_items[3]), "variant_selected": "Double", "qty": 2},
                ],
            },
            "transitions": [],
        },
    ]

    order_ids: list[int] = []
    for spec in orders_spec:
        resp = post("/orders", spec["payload"])
        if not resp:
            continue
        oid = resp["id"]
        order_ids.append(oid)
        print(f"  Created order #{oid}: {spec['desc']} (status=placed)")
        if spec["transitions"]:
            transition_order(oid, spec["transitions"])
            print(f"    -> transitioned to '{spec['transitions'][-1]}'")

    print(f"  Total: {len(order_ids)} orders\n")
    return order_ids


# ---------------------------------------------------------------------------
# 4. Waitlist
# ---------------------------------------------------------------------------

waitlist_data = [
    {"customer_name": "Sharma Family", "phone": "+91-9876543210", "party_size": 5},
    {"customer_name": "Raj & Priya", "phone": "+91-9123456789", "party_size": 2},
    {"customer_name": "Corporate Group", "phone": "+91-8765432190", "party_size": 8},
]


def seed_waitlist() -> list[int]:
    print("--- Waitlist ---")
    ids: list[int] = []
    for w in waitlist_data:
        resp = post("/waitlist", w)
        if resp:
            ids.append(resp["id"])
            print(f"  Added '{w['customer_name']}' party of {w['party_size']} (id={resp['id']})")
    print(f"  Total: {len(ids)} entries\n")
    return ids


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    print("=" * 50)
    print("  Restaurant DB Seed Script")
    print("=" * 50 + "\n")

    # Verify server is reachable
    try:
        r = client.get("/tables")
        r.raise_for_status()
    except httpx.HTTPError as e:
        print(f"ERROR: Cannot reach backend at {BASE}: {e}")
        sys.exit(1)

    table_ids = seed_tables()
    item_ids = seed_menu()
    order_ids = seed_orders(table_ids, item_ids)
    waitlist_ids = seed_waitlist()

    print("=" * 50)
    print("  SEED COMPLETE")
    print("=" * 50)
    print(f"  Tables:     {len(table_ids)}")
    print(f"  Menu items: {len(item_ids)}")
    print(f"  Orders:     {len(order_ids)}")
    print(f"  Waitlist:   {len(waitlist_ids)}")
    print()


if __name__ == "__main__":
    main()
