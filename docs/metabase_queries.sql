-- =============================================================================
-- Queries prontas com Field Filters do Metabase (banco: analytics, schema: gold)
-- Variáveis Field Filter:
--   {{periodo}}          -> gold.fct_orders.order_date_utc
--   {{status_pedido}}    -> gold.fct_orders.order_status
--   {{segmento_cliente}} -> gold.dim_customers.customer_segment
-- =============================================================================

-- 1. KPIs Executivos Gerais
SELECT
    COUNT(gold.fct_orders.order_id) AS total_pedidos,
    ROUND(SUM(gold.fct_orders.net_revenue_brl)::numeric, 2) AS receita_liquida_brl,
    ROUND(SUM(gold.fct_orders.net_revenue_usd)::numeric, 2) AS receita_liquida_usd,
    ROUND(SUM(gold.fct_orders.gross_margin_usd)::numeric, 2) AS margem_bruta_usd,
    ROUND(AVG(gold.fct_orders.net_revenue_usd)::numeric, 2) AS ticket_medio_usd
FROM gold.fct_orders
INNER JOIN gold.dim_customers
    ON gold.fct_orders.customer_id = gold.dim_customers.customer_id
WHERE 1 = 1
    [[ AND {{periodo}} ]]
    [[ AND {{status_pedido}} ]]
    [[ AND {{segmento_cliente}} ]];

-- 2. Receita Diária Líquida (BRL)
SELECT
    gold.fct_orders.order_date_utc,
    COUNT(gold.fct_orders.order_id) AS pedidos,
    ROUND(SUM(gold.fct_orders.net_revenue_brl)::numeric, 2) AS receita_brl,
    ROUND(SUM(gold.fct_orders.net_revenue_usd)::numeric, 2) AS receita_usd
FROM gold.fct_orders
INNER JOIN gold.dim_customers
    ON gold.fct_orders.customer_id = gold.dim_customers.customer_id
WHERE 1 = 1
    [[ AND {{periodo}} ]]
    [[ AND {{status_pedido}} ]]
    [[ AND {{segmento_cliente}} ]]
GROUP BY gold.fct_orders.order_date_utc
ORDER BY gold.fct_orders.order_date_utc;

-- 3. Receita por Método de Pagamento
SELECT
    gold.fct_orders.payment_method,
    COUNT(gold.fct_orders.order_id) AS total_pedidos,
    ROUND(SUM(gold.fct_orders.net_revenue_brl)::numeric, 2) AS receita_brl,
    ROUND(AVG(gold.fct_orders.net_revenue_usd)::numeric, 2) AS ticket_medio_usd
FROM gold.fct_orders
INNER JOIN gold.dim_customers
    ON gold.fct_orders.customer_id = gold.dim_customers.customer_id
WHERE 1 = 1
    [[ AND {{periodo}} ]]
    [[ AND {{status_pedido}} ]]
    [[ AND {{segmento_cliente}} ]]
GROUP BY gold.fct_orders.payment_method
ORDER BY receita_brl DESC;

-- 4. LTV e Receita por Segmento de Cliente
SELECT
    gold.dim_customers.customer_segment,
    COUNT(DISTINCT gold.dim_customers.customer_id) AS total_clientes,
    COUNT(gold.fct_orders.order_id) AS pedidos_acumulados,
    ROUND((SUM(gold.fct_orders.net_revenue_brl) / NULLIF(COUNT(DISTINCT gold.dim_customers.customer_id), 0))::numeric, 2) AS ltv_medio_brl,
    ROUND(SUM(gold.fct_orders.net_revenue_brl)::numeric, 2) AS receita_total_brl
FROM gold.fct_orders
INNER JOIN gold.dim_customers
    ON gold.fct_orders.customer_id = gold.dim_customers.customer_id
WHERE 1 = 1
    [[ AND {{periodo}} ]]
    [[ AND {{status_pedido}} ]]
    [[ AND {{segmento_cliente}} ]]
GROUP BY gold.dim_customers.customer_segment
ORDER BY receita_total_brl DESC;

-- 5. Catálogo de Produtos por Margem (%)
SELECT
    category,
    product_name,
    unit_cost_usd,
    list_price_usd,
    unit_margin_usd,
    margin_pct
FROM gold.dim_products
WHERE is_active = TRUE
ORDER BY margin_pct DESC;
