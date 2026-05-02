const { createDb } = require("../src/db");
const { calculateProjectProgress } = require("../src/progress");

describe("TDD: calculateProjectProgress", () => {
  let db;

  beforeEach(async () => {
    db = await createDb(":memory:");
    await db.run("INSERT INTO projects(name, created_at) VALUES (?, ?)", ["TDD", new Date().toISOString()]);
  });

  afterEach(async () => {
    await db.close();
  });

  test("повертає 0, якщо задач немає", async () => {
    await expect(calculateProjectProgress(1, db)).resolves.toBe(0);
  });

  test("повертає 50 при 1 done з 2 задач", async () => {
    const now = new Date().toISOString();
    await db.run("INSERT INTO tasks(project_id, title, status, created_at) VALUES (1, 'A', 'done', ?)", [now]);
    await db.run("INSERT INTO tasks(project_id, title, status, created_at) VALUES (1, 'B', 'todo', ?)", [now]);

    await expect(calculateProjectProgress(1, db)).resolves.toBe(50);
  });

  test("повертає 100, якщо всі задачі done", async () => {
    const now = new Date().toISOString();
    await db.run("INSERT INTO tasks(project_id, title, status, created_at) VALUES (1, 'A', 'done', ?)", [now]);
    await db.run("INSERT INTO tasks(project_id, title, status, created_at) VALUES (1, 'B', 'done', ?)", [now]);

    await expect(calculateProjectProgress(1, db)).resolves.toBe(100);
  });
});
