## Крок [1]: Винесення стратегій розрахунку за типом працівника

**Тип**: Replace Conditional (switch -> Strategy Pattern)
**Причина**: Великий `switch` у legacy-коді важко підтримувати і розширювати.
**AI допоміг**: так — запропонував базову структуру `HourlyStrategy/SalaryStrategy/ContractStrategy`.
**Моє рішення**: прийняв патерн Strategy, але переробив API стратегій на `calculateBaseCents`.
**Тести**: `tests/unit/payroll.refactored.test.js` (`hourly`, `salary`, `contract`, `strategy registry`)
**Commit**: N/A (локально без комітів за вимогою)

## Крок [2]: Винесення податків у окремий модуль

**Тип**: Extract Method + Move Method
**Причина**: Податкова логіка була змішана з обчисленням зарплати.
**AI допоміг**: так — надав ідею окремої функції `resolveTaxRate`.
**Моє рішення**: реалізував `taxCalculator.js` з `resolveTaxRate` і `calculateTaxCents`.
**Тести**: `tests/unit/payroll.refactored.test.js` (`contract tax 5%`, `hourly/salary cases`)
**Commit**: N/A (локально без комітів за вимогою)

## Крок [3]: Винесення бонусів у `bonusCalculator`

**Тип**: Extract Class
**Причина**: Бонуси мали окремі правила (quarterly/yearly/performance) і засмічували основний метод.
**AI допоміг**: так — запропонував таблицю бонусних правил.
**Моє рішення**: залишив явні умовні гілки (прозоріше для навчальної лабораторної).
**Тести**: `tests/characterization/payroll.characterization.test.js`, `tests/unit/payroll.refactored.test.js`
**Commit**: N/A (локально без комітів за вимогою)

## Крок [4]: Усунення мутацій вхідного об'єкта

**Тип**: Introduce Immutable Data Flow
**Причина**: Legacy-функція змінювала `employee` in-place, що робить код крихким.
**AI допоміг**: так — підсвітив ризик side-effects.
**Моє рішення**: копія `const input = { ...employee }`, повернення нового об'єкта результату.
**Тести**: `tests/unit/payroll.refactored.test.js` (`не мутує вхідний обєкт`)
**Commit**: N/A (локально без комітів за вимогою)

## Крок [5]: Винесення генерації звіту

**Тип**: Extract Module
**Причина**: Формування рядка звіту не має бути частиною бізнес-розрахунку.
**AI допоміг**: ні — зроблено вручну.
**Моє рішення**: створив `payrollReportGenerator.js`.
**Тести**: `tests/unit/payroll.refactored.test.js` (`генерує звіт`)
**Commit**: N/A (локально без комітів за вимогою)

## Крок [6]: Усунення помилок округлення float

**Тип**: Introduce Money Value Helpers
**Причина**: Похибки типу `0.1 + 0.2` призводять до некоректних фінансових значень.
**AI допоміг**: так — порадив перехід на integer cents.
**Моє рішення**: модуль `money.js` (`toCents`, `fromCents`) і розрахунки лише в центах.
**Тести**: `tests/characterization/payroll.characterization.test.js` + `tests/unit/payroll.refactored.test.js` (`float арифметика стабілізована`)
**Commit**: N/A (локально без комітів за вимогою)
