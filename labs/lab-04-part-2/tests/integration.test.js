const request = require("supertest");

const { createApp } = require("../src/app");
const { createDb } = require("../src/db");

describe("Project Management API integration", () => {
  let db;
  let app;

  beforeEach(async () => {
    db = await createDb(":memory:");
    app = createApp(db);
  });

  afterEach(async () => {
    await db.close();
  });

  async function createProject(name = "Alpha Project") {
    const response = await request(app).post("/projects").send({ name });
    return response.body.project;
  }

  test("POST /projects створює проєкт", async () => {
    const response = await request(app).post("/projects").send({ name: "My Project" });
    expect(response.status).toBe(201);
    expect(response.body.project.name).toBe("My Project");
  });

  test("POST /projects валідовує назву", async () => {
    const response = await request(app).post("/projects").send({ name: "ab" });
    expect(response.status).toBe(400);
  });

  test("POST /projects/:id/members додає учасника за email", async () => {
    const project = await createProject();
    const response = await request(app)
      .post(`/projects/${project.id}/members`)
      .send({ email: "dev1@example.com" });

    expect(response.status).toBe(201);
    expect(response.body.member.email).toBe("dev1@example.com");
  });

  test("POST /projects/:id/members повертає 404 для неіснуючого user", async () => {
    const project = await createProject();
    const response = await request(app)
      .post(`/projects/${project.id}/members`)
      .send({ email: "unknown@example.com" });

    expect(response.status).toBe(404);
  });

  test("GET /projects/:id/members повертає список учасників", async () => {
    const project = await createProject();
    await request(app).post(`/projects/${project.id}/members`).send({ email: "dev1@example.com" });
    await request(app).post(`/projects/${project.id}/members`).send({ email: "dev2@example.com" });

    const response = await request(app).get(`/projects/${project.id}/members`);

    expect(response.status).toBe(200);
    expect(response.body.members).toHaveLength(2);
  });

  test("POST /projects/:id/tasks створює задачу", async () => {
    const project = await createProject();
    await request(app).post(`/projects/${project.id}/members`).send({ email: "dev1@example.com" });

    const response = await request(app)
      .post(`/projects/${project.id}/tasks`)
      .send({ title: "Create API", assigneeId: 2 });

    expect(response.status).toBe(201);
    expect(response.body.task.status).toBe("todo");
  });

  test("POST /projects/:id/tasks не дозволяє assignee поза членами проєкту", async () => {
    const project = await createProject();

    const response = await request(app)
      .post(`/projects/${project.id}/tasks`)
      .send({ title: "Task", assigneeId: 2 });

    expect(response.status).toBe(400);
  });

  test("POST /projects/:id/tasks валідовує title", async () => {
    const project = await createProject();
    const response = await request(app).post(`/projects/${project.id}/tasks`).send({ title: "x" });
    expect(response.status).toBe(400);
  });

  test("PATCH /tasks/:id оновлює статус", async () => {
    const project = await createProject();
    const task = (
      await request(app).post(`/projects/${project.id}/tasks`).send({ title: "Task A" })
    ).body.task;

    const response = await request(app).patch(`/tasks/${task.id}`).send({ status: "in_progress" });

    expect(response.status).toBe(200);
    expect(response.body.task.status).toBe("in_progress");
  });

  test("PATCH /tasks/:id валідовує статус", async () => {
    const project = await createProject();
    const task = (
      await request(app).post(`/projects/${project.id}/tasks`).send({ title: "Task A" })
    ).body.task;

    const response = await request(app).patch(`/tasks/${task.id}`).send({ status: "invalid" });

    expect(response.status).toBe(400);
  });

  test("PATCH /tasks/:id оновлює assignee, якщо він учасник", async () => {
    const project = await createProject();
    await request(app).post(`/projects/${project.id}/members`).send({ email: "dev2@example.com" });
    const task = (
      await request(app).post(`/projects/${project.id}/tasks`).send({ title: "Task A" })
    ).body.task;

    const response = await request(app).patch(`/tasks/${task.id}`).send({ assigneeId: 3 });

    expect(response.status).toBe(200);
    expect(response.body.task.assignee_id).toBe(3);
  });

  test("PATCH /tasks/:id не дозволяє assignee поза членами", async () => {
    const project = await createProject();
    const task = (
      await request(app).post(`/projects/${project.id}/tasks`).send({ title: "Task A" })
    ).body.task;

    const response = await request(app).patch(`/tasks/${task.id}`).send({ assigneeId: 3 });

    expect(response.status).toBe(400);
  });

  test("GET /projects/:id/stats повертає 0% для проєкту без задач", async () => {
    const project = await createProject();

    const response = await request(app).get(`/projects/${project.id}/stats`);

    expect(response.status).toBe(200);
    expect(response.body.progressPercent).toBe(0);
    expect(response.body.totalTasks).toBe(0);
  });

  test("GET /projects/:id/stats рахує статуси та прогрес", async () => {
    const project = await createProject();

    const t1 = (await request(app).post(`/projects/${project.id}/tasks`).send({ title: "Task 1" })).body.task;
    const t2 = (await request(app).post(`/projects/${project.id}/tasks`).send({ title: "Task 2" })).body.task;
    const _t3 = (await request(app).post(`/projects/${project.id}/tasks`).send({ title: "Task 3" })).body.task;

    await request(app).patch(`/tasks/${t1.id}`).send({ status: "done" });
    await request(app).patch(`/tasks/${t2.id}`).send({ status: "in_progress" });

    const response = await request(app).get(`/projects/${project.id}/stats`);

    expect(response.status).toBe(200);
    expect(response.body.totalTasks).toBe(3);
    expect(response.body.byStatus.done).toBe(1);
    expect(response.body.byStatus.in_progress).toBe(1);
    expect(response.body.byStatus.todo).toBe(1);
    expect(response.body.progressPercent).toBe(33);
  });

  test("GET /projects/:id/stats повертає 404 для неіснуючого проєкту", async () => {
    const response = await request(app).get("/projects/999/stats");
    expect(response.status).toBe(404);
  });

  test("GET /projects/:id/members повертає 404 для неіснуючого проєкту", async () => {
    const response = await request(app).get("/projects/999/members");
    expect(response.status).toBe(404);
  });
});
