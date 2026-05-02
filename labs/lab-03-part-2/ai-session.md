# AI Session Log

## Інструменти

1. ChatGPT
2. Claude

## Сесія 1 (ChatGPT): RBAC матриця для Help Desk

**Промпт:**

```text
Склади мінімальну RBAC матрицю для help desk ролей:
admin, agent, supervisor, customer.
Окремо врахуй own-resource правила.
```

**Що прийнято:**

- окремі permission ключі для `ticket:read:any`, `ticket:read:own`, `ticket:close:assigned`, `ticket:close:own`;
- суворий `ticket:delete` лише для admin.

**Що відхилено:**

- надмірно дрібна декомпозиція permissions на десятки операцій.

## Сесія 2 (Claude): IDOR + audit

**Промпт:**

```text
Як правильно додати захист від IDOR у маршрути /tickets/:id
та логування відхилених запитів?
```

**Що прийнято:**

- перевірка власника ресурсу в middleware;
- окремий audit log із причиною відмови;
- 403 + лог події при спробі чужого доступу.

**Що відхилено:**

- винесення audit у зовнішню чергу/сховище (зайво для лабораторної).

## Критичний аналіз

AI корисно підсвітив edge-cases RBAC та IDOR, але фінальну модель доступів довелось вручну звіряти з таблицею варіанту, щоб не дати зайвих прав `agent/customer`.
