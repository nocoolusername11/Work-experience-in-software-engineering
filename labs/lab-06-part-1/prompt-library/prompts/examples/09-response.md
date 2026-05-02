# Відповідь 09

AI виявив:
1. Важкі обчислення в render (P1).
2. Відсутність lazy loading зображень (P2).
3. Надлишкові повторні запити без кешу (P1).

Quick wins: memoized selectors, `loading="lazy"`, debounce пошуку.
