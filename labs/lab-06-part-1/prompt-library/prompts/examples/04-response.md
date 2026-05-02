# Відповідь 04

AI повернув keyframes з opacity + transform і окремий media query:

```css
@media (prefers-reduced-motion: reduce) {
  .modal { animation: none; }
}
```

Результат придатний для production після дрібного тюнінгу тривалості (220ms).
