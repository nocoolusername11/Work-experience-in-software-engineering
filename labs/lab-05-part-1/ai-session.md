# AI Session Log

## Інструменти

1. ChatGPT
2. Claude

## Сесія 1 (ChatGPT): каркас OpenAPI для Event Booking

**Промпт:**

```text
Згенеруй OpenAPI 3.0 специфікацію для Event Booking API
з ресурсами events/tickets і bearer auth.
```

**Що прийнято:**

- структура paths для всіх обов'язкових endpoint'ів;
- секція `securitySchemes` для bearer токена.

**Що відхилено:**

- занадто деталізовані схеми, які не впливали на вимоги лабораторної.

## Сесія 2 (Claude): стандартизація response format

**Промпт:**

```text
Запропонуй єдиний формат відповідей API для list/item/error.
```

**Що прийнято:**

- `list`: `{ data: [...], meta: { total, page, limit, totalPages } }`
- `item`: `{ data: { ... } }`
- `error`: `{ error: { code, message } }`

**Що відхилено:**

- вкладений об'єкт `links` у `meta` (не обов'язково для цього завдання).

## Критичний аналіз

AI допоміг швидко з початковою OpenAPI-структурою, але валідацію та бізнес-правила доступу (organizer/customer) довелось ретельно вирівнювати вручну з вимогами варіанту.
