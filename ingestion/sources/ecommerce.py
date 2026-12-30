"""Fonte dlt determinística com suporte a backfill inicial e lotes incrementais + CDC."""

from __future__ import annotations

import json
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import dlt
from faker import Faker

PRODUCT_CATALOG: list[dict[str, Any]] = [
    {"sku": "ELEC-001", "product_name": "Notebook Pro 14", "category": "Eletrônicos", "unit_cost_usd": 820.00, "list_price_usd": 1299.90},
    {"sku": "ELEC-002", "product_name": "Monitor Ultrawide 34", "category": "Eletrônicos", "unit_cost_usd": 310.00, "list_price_usd": 549.00},
    {"sku": "ELEC-003", "product_name": "Headset ANC Studio", "category": "Eletrônicos", "unit_cost_usd": 95.00, "list_price_usd": 229.90},
    {"sku": "ELEC-004", "product_name": "Teclado Mecânico Low-Profile", "category": "Eletrônicos", "unit_cost_usd": 58.00, "list_price_usd": 139.00},
    {"sku": "ELEC-005", "product_name": "Webcam 4K USB-C", "category": "Eletrônicos", "unit_cost_usd": 45.00, "list_price_usd": 119.00},
    {"sku": "HOME-001", "product_name": "Cadeira Ergonômica Mesh", "category": "Escritório", "unit_cost_usd": 165.00, "list_price_usd": 349.00},
    {"sku": "HOME-002", "product_name": "Mesa Regulável Elétrica", "category": "Escritório", "unit_cost_usd": 240.00, "list_price_usd": 499.00},
    {"sku": "HOME-003", "product_name": "Luminária LED Minimalista", "category": "Escritório", "unit_cost_usd": 22.00, "list_price_usd": 59.90},
    {"sku": "HOME-004", "product_name": "Suporte Articulado Duplo", "category": "Escritório", "unit_cost_usd": 30.00, "list_price_usd": 79.90},
    {"sku": "ACC-001", "product_name": "Hub Thunderbolt 4", "category": "Acessórios", "unit_cost_usd": 70.00, "list_price_usd": 169.00},
    {"sku": "ACC-002", "product_name": "Mochila Tech Impermeável", "category": "Acessórios", "unit_cost_usd": 34.00, "list_price_usd": 89.90},
    {"sku": "ACC-003", "product_name": "SSD NVMe Externo 2TB", "category": "Acessórios", "unit_cost_usd": 88.00, "list_price_usd": 189.00},
    {"sku": "BOOK-001", "product_name": "Engenharia de Dados na Prática", "category": "Livros", "unit_cost_usd": 12.00, "list_price_usd": 39.90},
    {"sku": "BOOK-002", "product_name": "Arquitetura Lakehouse com Iceberg", "category": "Livros", "unit_cost_usd": 14.00, "list_price_usd": 44.90},
    {"sku": "BOOK-003", "product_name": "Modelagem Dimensional Moderna", "category": "Livros", "unit_cost_usd": 13.00, "list_price_usd": 42.00},
]

BRAZIL_CITIES: list[tuple[str, str]] = [
    ("São Paulo", "SP"),
    ("Rio de Janeiro", "RJ"),
    ("Belo Horizonte", "MG"),
    ("Curitiba", "PR"),
    ("Porto Alegre", "RS"),
    ("Florianópolis", "SC"),
    ("Brasília", "DF"),
    ("Recife", "PE"),
    ("Salvador", "BA"),
    ("Campinas", "SP"),
]

ORDER_STATUSES = ["completed", "completed", "completed", "shipped", "processing", "cancelled", "refunded"]
PAYMENT_METHODS = ["pix", "credit_card", "credit_card", "debit_card", "boleto"]
CURRENCIES = ["BRL", "BRL", "BRL", "USD", "EUR"]
SEGMENTS = ["consumer", "consumer", "consumer", "corporate", "vip"]
APPROX_CHECKOUT_FX = {"USD": 1.0, "BRL": 5.45, "EUR": 0.92}


def _build_products(updated_at_iso: str) -> list[dict[str, Any]]:
    return [
        {
            "product_id": f"PROD-{idx:04d}",
            "sku": item["sku"],
            "product_name": item["product_name"],
            "category": item["category"],
            "unit_cost_usd": float(item["unit_cost_usd"]),
            "list_price_usd": float(item["list_price_usd"]),
            "is_active": True,
            "updated_at": updated_at_iso,
        }
        for idx, item in enumerate(PRODUCT_CATALOG, start=1)
    ]


def _generate_ecommerce_dataset(seed: int, num_orders: int) -> dict[str, list[dict[str, Any]]]:
    """Gera o lote inicial determinístico (backfill de 90 dias até D-1 UTC)."""
    rng = random.Random(seed)
    fake = Faker("pt_BR")
    fake.seed_instance(seed)

    base_now = (datetime.now(timezone.utc) - timedelta(days=1)).replace(
        minute=0, second=0, microsecond=0
    )
    start_date = base_now - timedelta(days=90)
    num_customers = max(80, num_orders // 4)

    customers: list[dict[str, Any]] = []
    for idx in range(1, num_customers + 1):
        city, state = rng.choice(BRAZIL_CITIES)
        created_at = start_date - timedelta(days=rng.randint(1, 180))
        updated_at = min(created_at + timedelta(days=rng.randint(0, 60)), base_now)
        customers.append(
            {
                "customer_id": f"CUST-{idx:05d}",
                "full_name": fake.name(),
                "email": f"cliente{idx}@example-commerce.com",
                "city": city,
                "state": state,
                "country": "BR",
                "segment": rng.choice(SEGMENTS),
                "created_at": created_at.isoformat(),
                "updated_at": updated_at.isoformat(),
            }
        )

    products = _build_products(start_date.isoformat())
    orders: list[dict[str, Any]] = []
    order_items: list[dict[str, Any]] = []
    item_seq = 1

    for idx in range(1, num_orders + 1):
        customer = rng.choice(customers)
        currency = rng.choice(CURRENCIES)
        fx_factor = APPROX_CHECKOUT_FX[currency]
        ordered_at = start_date + timedelta(
            days=rng.randint(0, 89),
            hours=rng.randint(0, 23),
            minutes=rng.randint(0, 59),
        )
        updated_at = min(ordered_at + timedelta(hours=rng.randint(1, 72)), base_now)

        selected_products = rng.sample(products, k=rng.randint(1, 3))
        subtotal_local = 0.0
        for product in selected_products:
            qty = rng.randint(1, 3)
            unit_price_local = round(product["list_price_usd"] * fx_factor, 2)
            subtotal_local += unit_price_local * qty
            order_items.append(
                {
                    "order_item_id": f"ITEM-{item_seq:06d}",
                    "order_id": f"ORD-{idx:06d}",
                    "product_id": product["product_id"],
                    "quantity": qty,
                    "unit_price": unit_price_local,
                    "updated_at": updated_at.isoformat(),
                }
            )
            item_seq += 1

        discount_pct = rng.choice([0.0, 0.0, 0.05, 0.10, 0.15])
        discount_amount = round(subtotal_local * discount_pct, 2)
        shipping_amount = round(rng.uniform(4.0, 22.0) * fx_factor, 2)

        orders.append(
            {
                "order_id": f"ORD-{idx:06d}",
                "customer_id": customer["customer_id"],
                "order_status": rng.choice(ORDER_STATUSES),
                "payment_method": rng.choice(PAYMENT_METHODS),
                "currency": currency,
                "shipping_amount": shipping_amount,
                "discount_amount": discount_amount,
                "ordered_at": ordered_at.isoformat(),
                "updated_at": updated_at.isoformat(),
            }
        )

    return {
        "customers": customers,
        "products": products,
        "orders": orders,
        "order_items": order_items,
    }


def _generate_incremental_delta(
    seed: int,
    state: dict[str, Any],
    num_new_orders: int,
    num_new_customers: int = 10,
    num_cdc_updates: int = 10,
) -> tuple[dict[str, list[dict[str, Any]]], dict[str, Any]]:
    """Gera um lote incremental com novos clientes, novos pedidos e eventos CDC de atualização."""
    next_batch = int(state["batch_number"]) + 1
    rng = random.Random(seed + next_batch * 1009)
    fake = Faker("pt_BR")
    fake.seed_instance(seed + next_batch * 1009)

    batch_ts = datetime.now(timezone.utc).replace(microsecond=0)
    last_customer_num = int(state["last_customer_num"])
    last_order_num = int(state["last_order_num"])
    last_item_num = int(state["last_item_num"])
    products = _build_products(batch_ts.isoformat())

    new_customers: list[dict[str, Any]] = []
    for offset in range(1, num_new_customers + 1):
        c_num = last_customer_num + offset
        city, state_code = rng.choice(BRAZIL_CITIES)
        created_at = batch_ts - timedelta(minutes=rng.randint(10, 360))
        new_customers.append(
            {
                "customer_id": f"CUST-{c_num:05d}",
                "full_name": fake.name(),
                "email": f"cliente{c_num}@example-commerce.com",
                "city": city,
                "state": state_code,
                "country": "BR",
                "segment": rng.choice(SEGMENTS),
                "created_at": created_at.isoformat(),
                "updated_at": batch_ts.isoformat(),
            }
        )

    total_customers = last_customer_num + num_new_customers
    all_customer_ids = [f"CUST-{idx:05d}" for idx in range(1, total_customers + 1)]

    delta_orders: list[dict[str, Any]] = []
    delta_items: list[dict[str, Any]] = []
    open_orders: list[dict[str, Any]] = list(state.get("open_orders", []))

    # 1. Eventos CDC: promove pedidos em processamento/enviados para concluídos
    cdc_candidates = open_orders[:num_cdc_updates]
    remaining_open = open_orders[num_cdc_updates:]
    cdc_updated_count = 0
    for old_order in cdc_candidates:
        promoted = dict(old_order)
        promoted["order_status"] = "completed"
        promoted["updated_at"] = batch_ts.isoformat()
        delta_orders.append(promoted)
        cdc_updated_count += 1

    # 2. Novos pedidos do lote incremental
    item_seq = last_item_num
    for offset in range(1, num_new_orders + 1):
        o_num = last_order_num + offset
        order_id = f"ORD-{o_num:06d}"
        customer_id = rng.choice(all_customer_ids)
        currency = rng.choice(CURRENCIES)
        fx_factor = APPROX_CHECKOUT_FX[currency]
        ordered_at = batch_ts - timedelta(minutes=rng.randint(5, 720))

        selected_products = rng.sample(products, k=rng.randint(1, 3))
        subtotal_local = 0.0
        for product in selected_products:
            item_seq += 1
            qty = rng.randint(1, 3)
            unit_price_local = round(product["list_price_usd"] * fx_factor, 2)
            subtotal_local += unit_price_local * qty
            delta_items.append(
                {
                    "order_item_id": f"ITEM-{item_seq:06d}",
                    "order_id": order_id,
                    "product_id": product["product_id"],
                    "quantity": qty,
                    "unit_price": unit_price_local,
                    "updated_at": batch_ts.isoformat(),
                }
            )

        discount_pct = rng.choice([0.0, 0.0, 0.05, 0.10, 0.15])
        discount_amount = round(subtotal_local * discount_pct, 2)
        shipping_amount = round(rng.uniform(4.0, 22.0) * fx_factor, 2)
        status = rng.choice(ORDER_STATUSES)

        order_row = {
            "order_id": order_id,
            "customer_id": customer_id,
            "order_status": status,
            "payment_method": rng.choice(PAYMENT_METHODS),
            "currency": currency,
            "shipping_amount": shipping_amount,
            "discount_amount": discount_amount,
            "ordered_at": ordered_at.isoformat(),
            "updated_at": batch_ts.isoformat(),
        }
        delta_orders.append(order_row)
        if status in ("processing", "shipped"):
            remaining_open.append(order_row)

    new_state = {
        "batch_number": next_batch,
        "last_customer_num": total_customers,
        "last_order_num": last_order_num + num_new_orders,
        "last_item_num": item_seq,
        "last_run_at_utc": batch_ts.isoformat(),
        "open_orders": remaining_open[:200],
        "last_batch_summary": {
            "mode": "incremental_cdc",
            "new_customers": len(new_customers),
            "new_orders": num_new_orders,
            "cdc_status_updates": cdc_updated_count,
            "new_order_items": len(delta_items),
        },
    }

    return (
        {
            "customers": new_customers,
            "products": products,
            "orders": delta_orders,
            "order_items": delta_items,
        },
        new_state,
    )


def load_cursor_state(state_file: Path) -> dict[str, Any] | None:
    if not state_file.exists():
        return None
    return json.loads(state_file.read_text(encoding="utf-8"))


def save_cursor_state(state_file: Path, state: dict[str, Any]) -> None:
    state_file.parent.mkdir(parents=True, exist_ok=True)
    state_file.write_text(json.dumps(state, indent=2), encoding="utf-8")


def prepare_ecommerce_batch(
    seed: int,
    initial_orders: int,
    incremental_orders: int,
    state_file: Path,
) -> tuple[dict[str, list[dict[str, Any]]], dict[str, Any], bool]:
    """Retorna (dataset, next_state, is_initial_backfill) pronto para o pipeline dlt."""
    current_state = load_cursor_state(state_file)
    if current_state is None:
        dataset = _generate_ecommerce_dataset(seed=seed, num_orders=initial_orders)
        open_orders = [
            o for o in dataset["orders"] if o["order_status"] in ("processing", "shipped")
        ]
        next_state = {
            "batch_number": 1,
            "last_customer_num": len(dataset["customers"]),
            "last_order_num": len(dataset["orders"]),
            "last_item_num": len(dataset["order_items"]),
            "last_run_at_utc": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
            "open_orders": open_orders[:200],
            "last_batch_summary": {
                "mode": "initial_backfill",
                "new_customers": len(dataset["customers"]),
                "new_orders": len(dataset["orders"]),
                "cdc_status_updates": 0,
                "new_order_items": len(dataset["order_items"]),
            },
        }
        return dataset, next_state, True

    dataset, next_state = _generate_incremental_delta(
        seed=seed,
        state=current_state,
        num_new_orders=incremental_orders,
    )
    return dataset, next_state, False


@dlt.source(name="ecommerce")
def ecommerce_source(
    dataset: dict[str, list[dict[str, Any]]] | None = None,
    is_initial_backfill: bool = True,
    seed: int = 42,
    num_orders: int = 500,
):
    """Retorna os 4 recursos de e-commerce com disposição replace (backfill) ou append (incremental)."""
    rows_by_table = dataset or _generate_ecommerce_dataset(seed=seed, num_orders=num_orders)
    transactional_disposition = "replace" if is_initial_backfill else "append"

    @dlt.resource(
        name="customers",
        write_disposition=transactional_disposition,
        primary_key="customer_id",
    )
    def customers() -> Iterator[dict[str, Any]]:
        yield from rows_by_table["customers"]

    @dlt.resource(
        name="products",
        write_disposition="replace",
        primary_key="product_id",
    )
    def products() -> Iterator[dict[str, Any]]:
        yield from rows_by_table["products"]

    @dlt.resource(
        name="orders",
        write_disposition=transactional_disposition,
        primary_key="order_id",
    )
    def orders() -> Iterator[dict[str, Any]]:
        yield from rows_by_table["orders"]

    @dlt.resource(
        name="order_items",
        write_disposition=transactional_disposition,
        primary_key="order_item_id",
    )
    def order_items() -> Iterator[dict[str, Any]]:
        yield from rows_by_table["order_items"]

    return [customers, products, orders, order_items]
