# Спільне тестове завдання для всіх моделей

## Контекст
PostgreSQL 16, e-commerce БД.

Таблиці:
- `customers(id, email, segment, created_at)`
- `orders(id, customer_id, status, created_at, total_amount)`
- `order_items(id, order_id, product_id, qty, unit_price)`
- `products(id, category_id, title, is_active)`
- `categories(id, name)`

## Запит до моделей

Напиши SQL-запит, який повертає ТОП-20 клієнтів за виторгом за останні 90 днів лише для `status = 'paid'`.

Виведи:
- customer_id
- email
- total_revenue
- orders_count
- avg_order_value
- top_category_name (категорія з найбільшим виторгом для цього клієнта)

Вимоги:
1. Мінімум 4 JOIN.
2. Поясни execution plan на концептуальному рівні.
3. Запропонуй індекси.
4. Попередь про N+1 ризики в API-шарі.
5. Формат відповіді: SQL + explanation + index suggestion.
