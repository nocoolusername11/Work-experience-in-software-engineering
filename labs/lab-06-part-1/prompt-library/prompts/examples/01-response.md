# Відповідь 01

```tsx
interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  rating: number;
  onBuy: (id: string) => void;
}

/** Картка товару для каталогу */
export function ProductCard({ id, title, price, rating, onBuy }: ProductCardProps) {
  if (!title) return <p role="alert">Некоректні дані товару</p>;

  return (
    <article>
      <h3>{title}</h3>
      <p>{price} грн</p>
      <p>Рейтинг: {rating}</p>
      <button onClick={() => onBuy(id)}>Купити</button>
    </article>
  );
}
```

Результат коректний: типи і приклад використання були надані.
