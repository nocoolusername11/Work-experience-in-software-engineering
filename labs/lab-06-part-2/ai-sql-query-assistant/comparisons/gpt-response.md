# Відповідь моделі: GPT

## SQL

```sql
WITH recent_paid AS (
  SELECT id, customer_id, total_amount
  FROM orders
  WHERE status = 'paid'
    AND created_at >= NOW() - INTERVAL '90 days'
),
category_totals AS (
  SELECT
    rp.customer_id,
    cat.name,
    SUM(oi.qty * oi.unit_price) AS revenue,
    DENSE_RANK() OVER (
      PARTITION BY rp.customer_id
      ORDER BY SUM(oi.qty * oi.unit_price) DESC
    ) AS rnk
  FROM recent_paid rp
  JOIN order_items oi ON oi.order_id = rp.id
  JOIN products p ON p.id = oi.product_id
  JOIN categories cat ON cat.id = p.category_id
  GROUP BY rp.customer_id, cat.name
)
SELECT
  c.id AS customer_id,
  c.email,
  SUM(rp.total_amount) AS total_revenue,
  COUNT(rp.id) AS orders_count,
  AVG(rp.total_amount) AS avg_order_value,
  MAX(ct.name) FILTER (WHERE ct.rnk = 1) AS top_category_name
FROM customers c
JOIN recent_paid rp ON rp.customer_id = c.id
LEFT JOIN category_totals ct ON ct.customer_id = c.id
GROUP BY c.id, c.email
ORDER BY total_revenue DESC
LIMIT 20;
```

## Пояснення

- Спочатку відсіюються релевантні замовлення (`recent_paid`), що зменшує обсяг JOIN.
- Категорійний виторг обраховується окремо в `category_totals` з ranking.
- У фінальному SELECT метрики клієнтів і top category збираються разом.
- Очікуваний plan: bitmap/index scan по `orders`, hash join з `order_items`, window + aggregate.

Ризик N+1: якщо цю логіку розбити на 2+ запити в API (список + категорія на кожного), буде N+1. Рекомендовано залишати один агрегаційний SQL або батч-запит.

## Індекси

1. `CREATE INDEX idx_orders_paid_90d ON orders (created_at, customer_id) WHERE status = 'paid';`
2. `CREATE INDEX idx_order_items_order_id ON order_items (order_id);`
3. `CREATE INDEX idx_products_category_id ON products (category_id);`

Перевірка:

```sql
EXPLAIN (ANALYZE, BUFFERS, VERBOSE)
WITH recent_paid AS (...) SELECT ...;
```
