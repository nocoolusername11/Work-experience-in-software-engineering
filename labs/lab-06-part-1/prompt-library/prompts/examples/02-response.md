# Відповідь 02

AI надав `useProducts` з `loading/error/data`, `AbortController`, `try/catch` та cleanup у `useEffect`.

Ключовий фрагмент:

```tsx
const controller = new AbortController();
const res = await fetch('/api/products', { signal: controller.signal });
```

Після ревізії додано перевірку `res.ok` і тип `Product[]`.
