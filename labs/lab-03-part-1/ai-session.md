# AI Session Log

## Інструменти

1. ChatGPT
2. Claude

## Сесія 1 (ChatGPT): структура JWT auth флоу

**Промпт:**

```text
Побудуй безпечний auth flow для task-трекера:
register/login/refresh/logout/me + verify email + forgot/reset password.
```

**Що прийнято:**

- розділення токенів: access/refresh/verify/reset;
- інвалідація refresh токенів після reset пароля;
- pending -> active через verify endpoint.

**Що відхилено:**

- складна схема з БД для цієї лабораторної (залишено in-memory підхід).

## Сесія 2 (Claude): безпека та валідація

**Промпт:**

```text
Який мінімальний набір безпекових перевірок для auth API?
```

**Що прийнято:**

- password policy (8+, uppercase/lowercase/digit);
- login rate limit 5/15m;
- bearer middleware для захищених маршрутів.

**Що відхилено:**

- вимога на MFA та device fingerprinting (поза межами завдання).

## Критичний аналіз

AI допоміг швидко покрити повний auth флоу, але частину рекомендацій довелося спростити під рамки лабораторної (без повноцінної БД та email-сервісу).
