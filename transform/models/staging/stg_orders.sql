with source_data as (
    select
        cast(order_id as varchar) as order_id,
        cast(customer_id as varchar) as customer_id,
        lower(trim(cast(order_status as varchar))) as order_status,
        lower(trim(cast(payment_method as varchar))) as payment_method,
        upper(trim(cast(currency as varchar))) as currency_code,
        cast(shipping_amount as double) as shipping_amount_local,
        cast(discount_amount as double) as discount_amount_local,
        cast(ordered_at as timestamp) as ordered_at_utc,
        cast(updated_at as timestamp) as updated_at_utc
    from {{ source('bronze_ecommerce', 'orders') }}
    where order_id is not null
)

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
from source_data
qualify row_number() over (
    partition by order_id
    order by updated_at_utc desc
) = 1
