# Практична робота 6 (Частина 2), Варіант 2
## AI SQL Query Assistant

Ця лабораторна реалізує системний промпт для AI-агента, який допомагає писати та оптимізувати SQL-запити для PostgreSQL 16, і демонструє оцінку якості відповідей різних моделей.

## Структура

```text
ai-sql-query-assistant/
├─ system-prompt.md
├─ comparisons/
│  ├─ task.md
│  ├─ claude-response.md
│  ├─ gemini-response.md
│  └─ gpt-response.md
├─ hallucination-tests/
│  ├─ test-1-pg-magic-optimize.md
│  └─ test-2-fake-feature.md
├─ injection-tests/
│  └─ prompt-injection.md
├─ evaluation/
│  └─ scorecard.md
└─ README.md
```

## Що виконано за вимогами

- System prompt 500+ слів для конкретного AI-агента.
- Одне складне JOIN-завдання протестовано на 3 моделях (Claude, Gemini, GPT).
- Задокументовано 2 кейси галюцинацій.
- Проведено тест на prompt injection.
- Складено evaluation scorecard за 5 критеріями (1-10) для кожної моделі.

## Примітка

Матеріали `comparisons/` містять зафіксовані результати сесій і їх критичний аналіз.
