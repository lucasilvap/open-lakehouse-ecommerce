-- Teste singular: nenhum pedido concluído deve apresentar receita líquida negativa
select
    order_id,
    net_revenue_usd
from {{ ref('fct_orders') }}
where order_status = 'completed'
  and net_revenue_usd < 0
