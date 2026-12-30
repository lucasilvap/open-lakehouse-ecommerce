{{ config(
    materialized='incremental',
    incremental_strategy='delete+insert',
    unique_key='order_id',
    on_schema_change='fail'
) }}

with fx_latest as (
    select
        target_currency,
        rate_per_usd
    from {{ ref('stg_fx_rates') }}
    qualify row_number() over (
        partition by target_currency
        order by rate_date desc, ingested_at_utc desc
    ) = 1
),

brl_rate as (
    select
        coalesce(max(rate_per_usd), 5.50) as brl_per_usd
    from fx_latest
    where target_currency = 'BRL'
),

orders_filtered as (
    select
        order_id,
        customer_id,
        order_status,
        payment_method,
        currency_code,
        shipping_amount_local,
        discount_amount_local,
        ordered_at_utc,
        updated_at_utc
    from {{ ref('stg_orders') }}
    {% if is_incremental() %}
    where updated_at_utc >= (
        select coalesce(max(updated_at_utc), timestamp '1970-01-01 00:00:00')
        from {{ this }}
    )
    {% endif %}
),

items_by_order as (
    select
        order_id,
        count(order_item_id) as item_count,
        sum(quantity) as total_units,
        round(sum(gross_amount_usd), 2) as gross_amount_usd,
        round(sum(total_cost_usd), 2) as total_cost_usd
    from {{ ref('int_order_items_enriched') }}
    where order_id in (select order_id from orders_filtered)
    group by order_id
),

enriched_orders as (
    select
        o.order_id,
        o.customer_id,
        o.order_status,
        o.payment_method,
        o.currency_code,
        cast(o.ordered_at_utc as date) as order_date_utc,
        o.ordered_at_utc,
        o.updated_at_utc,
        coalesce(i.item_count, 0) as item_count,
        coalesce(i.total_units, 0) as total_units,
        coalesce(i.gross_amount_usd, 0.0) as gross_amount_usd,
        round(o.discount_amount_local / coalesce(fx_ord.rate_per_usd, 1.0), 2) as discount_amount_usd,
        round(o.shipping_amount_local / coalesce(fx_ord.rate_per_usd, 1.0), 2) as shipping_amount_usd,
        coalesce(i.total_cost_usd, 0.0) as total_cost_usd,
        brl.brl_per_usd
    from orders_filtered as o
    left join items_by_order as i
        on o.order_id = i.order_id
    left join fx_latest as fx_ord
        on o.currency_code = fx_ord.target_currency
    cross join brl_rate as brl
)

select
    cast(order_id as varchar) as order_id,
    cast(customer_id as varchar) as customer_id,
    cast(order_status as varchar) as order_status,
    cast(payment_method as varchar) as payment_method,
    cast(currency_code as varchar) as currency_code,
    cast(order_date_utc as date) as order_date_utc,
    cast(ordered_at_utc as timestamp) as ordered_at_utc,
    cast(updated_at_utc as timestamp) as updated_at_utc,
    cast(item_count as bigint) as item_count,
    cast(total_units as bigint) as total_units,
    cast(round(gross_amount_usd, 2) as double) as gross_amount_usd,
    cast(round(discount_amount_usd, 2) as double) as discount_amount_usd,
    cast(round(shipping_amount_usd, 2) as double) as shipping_amount_usd,
    cast(round(greatest(gross_amount_usd - discount_amount_usd, 0.0), 2) as double) as net_revenue_usd,
    cast(round(greatest(gross_amount_usd - discount_amount_usd, 0.0) * brl_per_usd, 2) as double) as net_revenue_brl,
    cast(round(greatest(gross_amount_usd - discount_amount_usd, 0.0) - total_cost_usd, 2) as double) as gross_margin_usd
from enriched_orders
