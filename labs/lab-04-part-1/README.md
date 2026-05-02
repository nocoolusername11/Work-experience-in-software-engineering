# Практична робота 4 (Частина 1), Варіант 2: Unit тести для DiscountCalculator

## Що реалізовано

- Клас `DiscountCalculator` з методами:
  1. `calculateDiscount(cart, userId)`
  2. `applyPromoCode(cart, code)`
  3. `calculateLoyaltyDiscount(userId)`
  4. `getApplicableDiscounts(cart, userId)`
  5. `combineDiscounts(discounts)`
- Ізольовані залежності через моки:
  - `UserRepository`
  - `PromoCodeRepository`
  - `OrderHistoryRepository`
- Закрито edge-cases: прострочений/відсутній промокод, порожній кошик, max-discount без stacking.

## Структура

```text
lab-04-part-1/
├── src/
│   └── discountCalculator.ts
├── tests/
│   └── discountCalculator.test.ts
├── ai-session.md
├── jest.config.cjs
├── package.json
├── tsconfig.json
└── README.md
```

## Запуск

```bash
cd labs/lab-04-part-1
npm install
npm test
```

## Результат

- Кількість тестів: 20+
- Стиль: AAA (Arrange / Act / Assert)
- Групування: `describe` блоки
- Coverage: 80%+ (фактичне значення вище порогу)
