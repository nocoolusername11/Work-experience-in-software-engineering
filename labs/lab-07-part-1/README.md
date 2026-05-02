# Практична робота 7 (Частина 1), Варіант 2
## AI-асистований code review legacy auth-модуля

## Структура

```text
lab-07-part-1/
├─ original/
│  ├─ auth.js
│  └─ db.js
├─ refactored/
│  ├─ auth.js
│  └─ db.js
├─ tests/
│  ├─ legacy.characterization.test.js
│  └─ refactored.auth.test.js
├─ code-review-report.md
├─ package.json
├─ jest.config.cjs
└─ README.md
```

## Що виконано

- Виконано AI code review legacy-коду.
- Звіт містить 8 знайдених проблем у стандартному форматі.
- Внесено 8 виправлень (за вимогою потрібно мінімум 5).
- Додано characterization-тести для legacy-поведінки (9 кейсів).
- Додано тести після рефакторингу (10 кейсів).

## Як запустити

```bash
npm install
npm test
```

## Ключові покращення після рефакторингу

1. Заміна MD5 на bcrypt.
2. Заміна SQL-конкатенації на параметризовані запити.
3. JWT secret винесено в env.
4. Час життя токена зменшено до 15 хвилин.
5. Додано rate limiting для входу.
6. Додано валідацію email/пароля/імені.
7. Покращено middleware `checkAuth` (Bearer + JSON 401).
