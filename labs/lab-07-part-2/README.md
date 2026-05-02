# Практична робота 7 (Частина 2), Варіант 2
## Рефакторинг legacy-проєкту: Employee Payroll Calculator

## Структура

```text
lab-07-part-2/
├─ src/
│  ├─ payrollCalculator.js
│  ├─ bonusCalculator.js
│  ├─ taxCalculator.js
│  ├─ payrollReportGenerator.js
│  ├─ money.js
│  └─ strategies/
│     ├─ hourlyStrategy.js
│     ├─ salaryStrategy.js
│     └─ contractStrategy.js
├─ original/
│  └─ payrollCalculator.js
├─ tests/
│  ├─ characterization/
│  │  └─ payroll.characterization.test.js
│  └─ unit/
│     └─ payroll.refactored.test.js
├─ refactoring-journal.md
├─ package.json
├─ jest.config.cjs
└─ README.md
```

## Що зроблено

1. Перед змінами написано characterization tests для legacy-модуля.
2. Проведено поетапний рефакторинг із розділенням відповідальностей.
3. Для типів працівників застосовано Strategy Pattern.
4. Податки, бонуси та генерацію звіту винесено в окремі модулі.
5. Прибрано мутації вхідного об'єкта.
6. Виправлено округлення float через integer cents.
7. Додано unit-тести для оновленої поведінки.

## Запуск

```bash
npm install
npm test
```

## Примітка

Коміти не створювалися, оскільки за умовою цього потоку робота виконується тільки локально.
