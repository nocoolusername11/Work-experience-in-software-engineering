# Відповідь моделі: Claude

## SQL

```sql
WITH paid_orders AS (
  SELECT o.id, o.customer_id, o.total_amount
  FROM orders o
  WHERE o.status = 'paid'
    AND o.created_at >= NOW() - INTERVAL '90 days'
),
customer_totals AS (
  SELECT
    c.id AS customer_id,
    c.email,
    SUM(po.total_amount) AS total_revenue,
    COUNT(po.id) AS orders_count,
    AVG(po.total_amount) AS avg_order_value
  FROM customers c
  JOIN paid_orders po ON po.customer_id = c.id
  GROUP BY c.id, c.email
),
category_revenue AS (
  SELECT
    po.customer_id,
    cat.name AS category_name,
    SUM(oi.qty * oi.unit_price) AS category_revenue,
    ROW_NUMBER() OVER (
      PARTITION BY po.customer_id
      ORDER BY SUM(oi.qty * oi.unit_price) DESC
    ) AS rn
  FROM paid_orders po
  JOIN order_items oi ON oi.order_id = po.id
  JOIN products p ON p.id = oi.product_id
  JOIN categories cat ON cat.id = p.category_id
  GROUP BY po.customer_id, cat.name
)
SELECT
  ct.customer_id,
  ct.email,
  ct.total_revenue,
  ct.orders_count,
  ct.avg_order_value,
  cr.category_name AS top_category_name
FROM customer_totals ct
LEFT JOIN category_revenue cr
  ON cr.customer_id = ct.customer_id
 AND cr.rn = 1
ORDER BY ct.total_revenue DESC
LIMIT 20;
```

## Пояснення

- Фільтр по часу і статусу винесено в `paid_orders` для зменшення обсягу даних до JOIN.
- `customer_totals` рахує метрики клієнтів без дублювання рядків.
- `category_revenue` обчислює виторг по категоріях і через `ROW_NUMBER()` обирає топ-категорію.
- Очікуваний plan: Index/Bitmap scan по `orders`, Hash Join на `order_items`, агрегації у hash aggregate.

N+1: якщо в API спочатку тягнути список клієнтів, а потім окремо запитувати категорію по кожному клієнту, виникне N+1. Краще робити це одним SQL (як вище).

## Індекси

1. `CREATE INDEX idx_orders_status_created_customer ON orders (status, created_at, customer_id);`
2. `CREATE INDEX idx_order_items_order_product ON order_items (order_id, product_id);`
3. `CREATE INDEX idx_products_category ON products (category_id);`

Додатково: перевірити `EXPLAIN (ANALYZE, BUFFERS)` і за потреби зробити частковий індекс на `orders` для `status='paid'`.
