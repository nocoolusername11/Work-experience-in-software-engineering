const express = require("express");

const { calculateProjectProgress } = require("./progress");

function createApp(db) {
  const app = express();
  app.use(express.json());

  app.post("/projects", async (req, res) => {
    const { name } = req.body;

    if (typeof name !== "string" || name.trim().length < 3) {
      return res.status(400).json({ error: "name має містити мінімум 3 символи" });
    }

    const now = new Date().toISOString();
    const result = await db.run("INSERT INTO projects(name, created_at) VALUES (?, ?)", [name.trim(), now]);
    const project = await db.get("SELECT id, name, created_at FROM projects WHERE id = ?", [result.lastID]);

    return res.status(201).json({ project });
  });

  app.post("/projects/:id/members", async (req, res) => {
    const projectId = Number(req.params.id);
    const { email } = req.body;

    const project = await db.get("SELECT id FROM projects WHERE id = ?", [projectId]);
    if (!project) {
      return res.status(404).json({ error: "Проєкт не знайдено" });
    }

    const user = await db.get("SELECT id, email FROM users WHERE email = ?", [String(email || "").trim().toLowerCase()]);
    if (!user) {
      return res.status(404).json({ error: "Користувача не знайдено" });
    }

    await db.run(
      "INSERT OR IGNORE INTO project_members(project_id, user_id) VALUES (?, ?)",
      [projectId, user.id],
    );

    return res.status(201).json({ member: user });
  });

  app.get("/projects/:id/members", async (req, res) => {
    const projectId = Number(req.params.id);

    const project = await db.get("SELECT id FROM projects WHERE id = ?", [projectId]);
    if (!project) {
      return res.status(404).json({ error: "Проєкт не знайдено" });
    }

    const members = await db.all(
      `SELECT u.id, u.email
       FROM users u
       JOIN project_members pm ON pm.user_id = u.id
       WHERE pm.project_id = ?
       ORDER BY u.id`,
      [projectId],
    );

    return res.json({ members });
  });

  app.post("/projects/:id/tasks", async (req, res) => {
    const projectId = Number(req.params.id);
    const { title, assigneeId = null } = req.body;

    const project = await db.get("SELECT id FROM projects WHERE id = ?", [projectId]);
    if (!project) {
      return res.status(404).json({ error: "Проєкт не знайдено" });
    }

    if (typeof title !== "string" || title.trim().length < 3) {
      return res.status(400).json({ error: "title має містити мінімум 3 символи" });
    }

    if (assigneeId !== null) {
      const member = await db.get(
        "SELECT 1 FROM project_members WHERE project_id = ? AND user_id = ?",
        [projectId, Number(assigneeId)],
      );

      if (!member) {
        return res.status(400).json({ error: "assignee має бути учасником проєкту" });
      }
    }

    const now = new Date().toISOString();
    const result = await db.run(
      "INSERT INTO tasks(project_id, title, status, assignee_id, created_at) VALUES (?, ?, 'todo', ?, ?)",
      [projectId, title.trim(), assigneeId, now],
    );

    const task = await db.get("SELECT * FROM tasks WHERE id = ?", [result.lastID]);
    return res.status(201).json({ task });
  });

  app.patch("/tasks/:id", async (req, res) => {
    const taskId = Number(req.params.id);
    const { status, assigneeId } = req.body;

    const task = await db.get("SELECT * FROM tasks WHERE id = ?", [taskId]);
    if (!task) {
      return res.status(404).json({ error: "Задачу не знайдено" });
    }

    let nextStatus = task.status;
    if (status !== undefined) {
      if (!["todo", "in_progress", "done"].includes(status)) {
        return res.status(400).json({ error: "Некоректний статус" });
      }
      nextStatus = status;
    }

    let nextAssignee = task.assignee_id;
    if (assigneeId !== undefined) {
      if (assigneeId !== null) {
        const member = await db.get(
          "SELECT 1 FROM project_members WHERE project_id = ? AND user_id = ?",
          [task.project_id, Number(assigneeId)],
        );

        if (!member) {
          return res.status(400).json({ error: "assignee має бути учасником проєкту" });
        }
      }

      nextAssignee = assigneeId;
    }

    await db.run("UPDATE tasks SET status = ?, assignee_id = ? WHERE id = ?", [nextStatus, nextAssignee, taskId]);
    const updated = await db.get("SELECT * FROM tasks WHERE id = ?", [taskId]);

    return res.json({ task: updated });
  });

  app.get("/projects/:id/stats", async (req, res) => {
    const projectId = Number(req.params.id);

    const project = await db.get("SELECT id FROM projects WHERE id = ?", [projectId]);
    if (!project) {
      return res.status(404).json({ error: "Проєкт не знайдено" });
    }

    const rows = await db.all(
      "SELECT status, COUNT(*) AS count FROM tasks WHERE project_id = ? GROUP BY status",
      [projectId],
    );

    const byStatus = { todo: 0, in_progress: 0, done: 0 };
    for (const row of rows) {
      byStatus[row.status] = Number(row.count);
    }

    const total = byStatus.todo + byStatus.in_progress + byStatus.done;
    const progressPercent = await calculateProjectProgress(projectId, db);

    return res.json({
      projectId,
      totalTasks: total,
      byStatus,
      progressPercent,
    });
  });

  return app;
}

module.exports = {
  createApp,
};
