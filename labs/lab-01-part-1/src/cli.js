const path = require("path");
const {
  readMarkdownFile,
  writeFile,
  getStats,
  generateToc,
  markdownToHtml,
  findAndReplace,
  checkLinks,
} = require("./markdownProcessor");

function resolveFile(input) {
  return path.isAbsolute(input) ? input : path.resolve(process.cwd(), input);
}

function getOption(argv, key, defaultValue = null) {
  const index = argv.indexOf(key);
  if (index === -1 || index + 1 >= argv.length) {
    return defaultValue;
  }
  return argv[index + 1];
}

function printHelp() {
  console.log(`\nMarkdown-процесор\n\nКоманди:\n  stats <file.md>\n  check-links <file.md> [--retries 2] [--timeout 5000]\n  toc <file.md>\n  to-html <file.md> [--out output.html]\n  replace <file.md> <pattern> <replacement> [--flags gi] [--out output.md]\n`);
}

async function main() {
  const [, , command, ...args] = process.argv;

  if (!command || command === "help" || command === "--help") {
    printHelp();
    return;
  }

  if (command === "stats") {
    const file = args[0];
    if (!file) {
      throw new Error("Не вказано шлях до файлу.");
    }

    const content = await readMarkdownFile(resolveFile(file));
    const stats = getStats(content);
    console.log(JSON.stringify(stats, null, 2));
    return;
  }

  if (command === "check-links") {
    const file = args[0];
    if (!file) {
      throw new Error("Не вказано шлях до файлу.");
    }

    const retries = Number(getOption(args, "--retries", "2"));
    const timeoutMs = Number(getOption(args, "--timeout", "5000"));

    const content = await readMarkdownFile(resolveFile(file));
    const links = await checkLinks(content, { retries, timeoutMs });
    console.table(links);
    return;
  }

  if (command === "toc") {
    const file = args[0];
    if (!file) {
      throw new Error("Не вказано шлях до файлу.");
    }

    const content = await readMarkdownFile(resolveFile(file));
    console.log(generateToc(content));
    return;
  }

  if (command === "to-html") {
    const file = args[0];
    if (!file) {
      throw new Error("Не вказано шлях до файлу.");
    }

    const outPath = getOption(args, "--out", "output.html");
    const content = await readMarkdownFile(resolveFile(file));
    const html = markdownToHtml(content);

    await writeFile(resolveFile(outPath), html);
    console.log(`HTML збережено в: ${resolveFile(outPath)}`);
    return;
  }

  if (command === "replace") {
    const [file, pattern, replacement] = args;
    if (!file || !pattern || typeof replacement === "undefined") {
      throw new Error("Формат: replace <file> <pattern> <replacement> [--flags gi] [--out output.md]");
    }

    const flags = getOption(args, "--flags", "g");
    const outPath = getOption(args, "--out", file);

    const content = await readMarkdownFile(resolveFile(file));
    const updated = findAndReplace(content, pattern, replacement, flags);

    await writeFile(resolveFile(outPath), updated);
    console.log(`Оновлений файл збережено в: ${resolveFile(outPath)}`);
    return;
  }

  throw new Error(`Невідома команда: ${command}`);
}

main().catch((error) => {
  console.error("Помилка:", error.message);
  process.exit(1);
});
