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

joined as (
    select
        oi.order_item_id,
        oi.order_id,
        oi.product_id,
        o.customer_id,
        o.currency_code,
        o.order_status,
        o.ordered_at_utc,
        p.category as product_category,
        oi.quantity,
        oi.unit_price_local,
        p.unit_cost_usd,
        coalesce(fx_ord.rate_per_usd, 1.0) as order_currency_per_usd,
        brl.brl_per_usd,
        round(oi.quantity * oi.unit_price_local, 2) as gross_amount_local
    from {{ ref('stg_order_items') }} as oi
    inner join {{ ref('stg_orders') }} as o
        on oi.order_id = o.order_id
    inner join {{ ref('stg_products') }} as p
        on oi.product_id = p.product_id
    left join fx_latest as fx_ord
        on o.currency_code = fx_ord.target_currency
    cross join brl_rate as brl
)

select
    order_item_id,
    order_id,
    product_id,
    customer_id,
    currency_code,
    order_status,
    ordered_at_utc,
    product_category,
    quantity,
    unit_price_local,
    gross_amount_local,
    round(gross_amount_local / order_currency_per_usd, 2) as gross_amount_usd,
    round((gross_amount_local / order_currency_per_usd) * brl_per_usd, 2) as gross_amount_brl,
    round(quantity * unit_cost_usd, 2) as total_cost_usd,
    round((gross_amount_local / order_currency_per_usd) - (quantity * unit_cost_usd), 2) as gross_margin_usd
from joined
