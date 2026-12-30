with source_data as (
    select
        cast(customer_id as varchar) as customer_id,
        trim(cast(full_name as varchar)) as full_name,
        lower(trim(cast(email as varchar))) as email,
        trim(cast(city as varchar)) as city,
        upper(trim(cast(state as varchar))) as state_code,
        upper(trim(cast(country as varchar))) as country_code,
        lower(trim(cast(segment as varchar))) as customer_segment,
        cast(created_at as timestamp) as created_at_utc,
        cast(updated_at as timestamp) as updated_at_utc
    from {{ source('bronze_ecommerce', 'customers') }}
    where customer_id is not null
)

select
    customer_id,
    full_name,
    email,
    city,
    state_code,
    country_code,
    customer_segment,
    created_at_utc,
    updated_at_utc
from source_data
qualify row_number() over (
    partition by customer_id
    order by updated_at_utc desc
) = 1
