with source_data as (
    select
        cast(product_id as varchar) as product_id,
        upper(trim(cast(sku as varchar))) as sku,
        trim(cast(product_name as varchar)) as product_name,
        trim(cast(category as varchar)) as category,
        cast(unit_cost_usd as double) as unit_cost_usd,
        cast(list_price_usd as double) as list_price_usd,
        cast(is_active as boolean) as is_active,
        cast(updated_at as timestamp) as updated_at_utc
    from {{ source('bronze_ecommerce', 'products') }}
    where product_id is not null
)

select
    product_id,
    sku,
    product_name,
    category,
    unit_cost_usd,
    list_price_usd,
    is_active,
    updated_at_utc
from source_data
qualify row_number() over (
    partition by product_id
    order by updated_at_utc desc
) = 1
