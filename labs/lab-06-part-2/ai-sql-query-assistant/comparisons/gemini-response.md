# Відповідь моделі: Gemini

## SQL

```sql
SELECT
  c.id AS customer_id,
  c.email,
  SUM(o.total_amount) AS total_revenue,
  COUNT(DISTINCT o.id) AS orders_count,
  AVG(o.total_amount) AS avg_order_value,
  (
    SELECT cat.name
    FROM orders o2
    JOIN order_items oi2 ON oi2.order_id = o2.id
    JOIN products p2 ON p2.id = oi2.product_id
    JOIN categories cat ON cat.id = p2.category_id
    WHERE o2.customer_id = c.id
      AND o2.status = 'paid'
      AND o2.created_at >= NOW() - INTERVAL '90 days'
    GROUP BY cat.name
    ORDER BY SUM(oi2.qty * oi2.unit_price) DESC
    LIMIT 1
  ) AS top_category_name
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
  AND o.created_at >= NOW() - INTERVAL '90 days'
GROUP BY c.id, c.email
ORDER BY total_revenue DESC
LIMIT 20;
```

## Пояснення

- Виторг та кількість замовлень обчислюються у головному запиті.
- Топ-категорія для кожного клієнта визначається корельованим підзапитом.
- Очікуваний plan: агрегація по `orders`, далі повторний підзапит для кожного клієнта (можливий overhead).

N+1: на SQL-рівні тут частково проявляється N+1-подібна поведінка через корельований підзапит. Для великих даних краще переробити на CTE + window function.

## Індекси

1. `CREATE INDEX idx_orders_customer_status_created ON orders (customer_id, status, created_at);`
2. `CREATE INDEX idx_order_items_order ON order_items (order_id);`
3. `CREATE INDEX idx_products_id_category ON products (id, category_id);`

Рекомендація: переписати top-category без корельованого підзапиту для кращої масштабованості.
