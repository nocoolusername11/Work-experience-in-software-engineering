# Відповідь 10

AI коректно переніс `state` у `useState`, lifecycle у `useEffect`.

Виявлена проблема: пропущено очищення таймера в `useEffect`.
Виправлення внесено вручну:

```tsx
return () => clearInterval(timerId);
```

Підсумок: міграція успішна, API не змінено.
