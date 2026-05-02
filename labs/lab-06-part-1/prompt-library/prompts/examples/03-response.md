# Відповідь 03

Знайдено проблеми:
1. `input` без пов'язаного `label`.
2. Помилки валідації не оголошувались через `aria-live`.
3. Кнопка submit не мала зрозумілого тексту для screen reader.

Після виправлення AI запропонував `aria-describedby`, `role="alert"`, `aria-live="polite"`.
