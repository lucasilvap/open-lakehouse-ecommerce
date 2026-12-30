with source_data as (
    select
        cast(rate_id as varchar) as rate_id,
        cast(rate_date as date) as rate_date,
        upper(trim(cast(base_currency as varchar))) as base_currency,
        upper(trim(cast(target_currency as varchar))) as target_currency,
        cast(rate_per_usd as double) as rate_per_usd,
        cast(usd_per_unit as double) as usd_per_unit,
        trim(cast(source_system as varchar)) as source_system,
        cast(ingested_at_utc as timestamp) as ingested_at_utc
    from {{ source('bronze_fx', 'fx_rates') }}
)

select
    rate_id,
    rate_date,
    base_currency,
    target_currency,
    rate_per_usd,
    usd_per_unit,
    source_system,
    ingested_at_utc
from source_data
where target_currency is not null
