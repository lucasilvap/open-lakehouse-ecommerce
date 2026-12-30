with source_data as (
    select
        cast(order_item_id as varchar) as order_item_id,
        cast(order_id as varchar) as order_id,
        cast(product_id as varchar) as product_id,
        cast(quantity as bigint) as quantity,
        cast(unit_price as double) as unit_price_local,
        cast(updated_at as timestamp) as updated_at_utc
    from {{ source('bronze_ecommerce', 'order_items') }}
    where order_item_id is not null
)

select
    order_item_id,
    order_id,
    product_id,
    quantity,
    unit_price_local,
    updated_at_utc
from source_data
qualify row_number() over (
    partition by order_item_id
    order by updated_at_utc desc
) = 1
