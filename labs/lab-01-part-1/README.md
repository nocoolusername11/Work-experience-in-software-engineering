# Практична робота 1 (Частина 1), Варіант 2: Markdown-процесор

## Структура

```text
lab-01-part-1/
├── src/
│   ├── cli.js
│   └── markdownProcessor.js
├── sample.md
├── ai-session.md
├── REFLECTION.md
├── README.md
└── package.json
```

## Реалізовані можливості

1. Зчитування Markdown-файлу та обчислення статистики:
   - кількість слів,
   - кількість заголовків,
   - кількість посилань.
2. Виявлення "битих" посилань (HTTP GET) з логікою повторних спроб.
3. Побудова TOC на основі заголовків документа.
4. Базове перетворення Markdown -> HTML:
   - заголовки,
   - жирний/курсив,
   - списки,
   - посилання.
5. Пошук і заміна тексту за допомогою регулярних виразів.

## Запуск

```bash
cd labs/lab-01-part-1
node src/cli.js --help
```

## Приклади команд

### 1) Статистика

```bash
node src/cli.js stats sample.md
```

### 2) Перевірка посилань

```bash
node src/cli.js check-links sample.md --retries 2 --timeout 5000
```

### 3) Генерація TOC

```bash
node src/cli.js toc sample.md
```

### 4) Конвертація в HTML

```bash
node src/cli.js to-html sample.md --out output.html
```

### 5) Regex replace

```bash
node src/cli.js replace sample.md TODO DONE --flags g --out sample-updated.md
```

## Нотатка

Інструмент реалізовано на базовому рівні відповідно до вимог завдання. Для production-сценаріїв варто додати повноцінний Markdown parser, логування та паралельну перевірку лінків із контролем concurrency.
