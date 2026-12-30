{{ config(
    materialized='incremental',
    incremental_strategy='delete+insert',
    unique_key='order_date_utc',
    on_schema_change='fail'
) }}

with orders_scope as (
    select
        order_id,
        order_date_utc,
        payment_method,
        order_status,
        total_units,
        gross_amount_usd,
        discount_amount_usd,
        net_revenue_usd,
        net_revenue_brl,
        gross_margin_usd,
        updated_at_utc
    from {{ ref('fct_orders') }}
    {% if is_incremental() %}
    where order_date_utc in (
        select distinct order_date_utc
        from {{ ref('fct_orders') }}
        where updated_at_utc >= (
            select coalesce(max(last_updated_at_utc), timestamp '1970-01-01 00:00:00')
            from {{ this }}
        )
    )
    {% endif %}
),

daily as (
    select
        order_date_utc,
        payment_method,
        order_status,
        count(order_id) as total_orders,
        sum(total_units) as total_units,
        round(sum(gross_amount_usd), 2) as gross_revenue_usd,
        round(sum(discount_amount_usd), 2) as total_discount_usd,
        round(sum(net_revenue_usd), 2) as net_revenue_usd,
        round(sum(net_revenue_brl), 2) as net_revenue_brl,
        round(sum(gross_margin_usd), 2) as gross_margin_usd,
        max(updated_at_utc) as last_updated_at_utc
    from orders_scope
    group by
        order_date_utc,
        payment_method,
        order_status
)

select
    cast(order_date_utc as date) as order_date_utc,
    cast(payment_method as varchar) as payment_method,
    cast(order_status as varchar) as order_status,
    cast(total_orders as bigint) as total_orders,
    cast(total_units as bigint) as total_units,
    cast(gross_revenue_usd as double) as gross_revenue_usd,
    cast(total_discount_usd as double) as total_discount_usd,
    cast(net_revenue_usd as double) as net_revenue_usd,
    cast(net_revenue_brl as double) as net_revenue_brl,
    cast(gross_margin_usd as double) as gross_margin_usd,
    cast(
        case
            when total_orders > 0 then round(net_revenue_usd / total_orders, 2)
            else 0.0
        end as double
    ) as avg_order_value_usd,
    cast(last_updated_at_utc as timestamp) as last_updated_at_utc
from daily
