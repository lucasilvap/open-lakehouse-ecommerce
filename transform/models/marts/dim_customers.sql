with customer_orders as (
    select
        customer_id,
        count(order_id) as total_orders,
        min(ordered_at_utc) as first_order_at_utc,
        max(ordered_at_utc) as last_order_at_utc,
        round(sum(case when order_status not in ('cancelled', 'refunded') then net_revenue_usd else 0.0 end), 2) as lifetime_net_revenue_usd,
        round(sum(case when order_status not in ('cancelled', 'refunded') then net_revenue_brl else 0.0 end), 2) as lifetime_net_revenue_brl
    from {{ ref('fct_orders') }}
    group by customer_id
)

select
    cast(c.customer_id as varchar) as customer_id,
    cast(c.full_name as varchar) as full_name,
    cast(c.email as varchar) as email,
    cast(c.city as varchar) as city,
    cast(c.state_code as varchar) as state_code,
    cast(c.country_code as varchar) as country_code,
    cast(c.customer_segment as varchar) as customer_segment,
    cast(c.created_at_utc as timestamp) as created_at_utc,
    cast(co.first_order_at_utc as timestamp) as first_order_at_utc,
    cast(co.last_order_at_utc as timestamp) as last_order_at_utc,
    cast(coalesce(co.total_orders, 0) as bigint) as total_orders,
    cast(coalesce(co.lifetime_net_revenue_usd, 0.0) as double) as lifetime_net_revenue_usd,
    cast(coalesce(co.lifetime_net_revenue_brl, 0.0) as double) as lifetime_net_revenue_brl
from {{ ref('stg_customers') }} as c
left join customer_orders as co
    on c.customer_id = co.customer_id
