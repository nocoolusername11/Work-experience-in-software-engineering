# Відповідь 05

AI визначив дві причини зайвих рендерів:
1. Новий об'єкт `filters` на кожному render.
2. Inline callback для кожного рядка таблиці.

Запропоновано:
- `const memoFilters = useMemo(...)`
- `const handleRowClick = useCallback(...)`

Після ручної перевірки підтверджено зменшення render count.
