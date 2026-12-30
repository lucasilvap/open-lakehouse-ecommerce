select
    cast(product_id as varchar) as product_id,
    cast(sku as varchar) as sku,
    cast(product_name as varchar) as product_name,
    cast(category as varchar) as category,
    cast(round(unit_cost_usd, 2) as double) as unit_cost_usd,
    cast(round(list_price_usd, 2) as double) as list_price_usd,
    cast(round(list_price_usd - unit_cost_usd, 2) as double) as unit_margin_usd,
    cast(
        case
            when list_price_usd > 0 then round(((list_price_usd - unit_cost_usd) / list_price_usd) * 100.0, 2)
            else 0.0
        end as double
    ) as margin_pct,
    cast(is_active as boolean) as is_active
from {{ ref('stg_products') }}
