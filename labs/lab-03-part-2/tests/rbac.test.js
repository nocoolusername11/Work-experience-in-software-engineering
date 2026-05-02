const request = require("supertest");

const { app } = require("../src/app");
const { clearAuditLog, getAuditLog } = require("../src/audit");
const { resetStore, listUsers, findTicketById } = require("../src/store");
const { createAccessToken } = require("../src/tokens");

function tokenByRole(role) {
  const user = listUsers().find((item) => item.role === role);
  return createAccessToken(user);
}

function tokenByEmail(email) {
  const user = listUsers().find((item) => item.email === email);
  return createAccessToken(user);
}

describe("RBAC middleware and security", () => {
  beforeEach(() => {
    resetStore();
    clearAuditLog();
  });

  test("без Bearer токена повертає 401", async () => {
    const response = await request(app).get("/tickets");
    expect(response.status).toBe(401);
  });

  test("customer може створити тікет", async () => {
    const token = tokenByEmail("customer1@help.local");

    const response = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Need help", description: "Cannot login" });

    expect(response.status).toBe(201);
    expect(response.body.ticket.ownerId).toBe(4);
  });

  test("customer не бачить чужий тікет (IDOR захист)", async () => {
    const c1 = tokenByEmail("customer1@help.local");
    const c2 = tokenByEmail("customer2@help.local");

    const created = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${c1}`)
      .send({ title: "Ticket A", description: "A" });

    const response = await request(app)
      .get(`/tickets/${created.body.ticket.id}`)
      .set("Authorization", `Bearer ${c2}`);

    expect(response.status).toBe(403);
    expect(getAuditLog().length).toBeGreaterThan(0);
  });

  test("agent бачить всі тікети", async () => {
    const customer = tokenByEmail("customer1@help.local");
    const agent = tokenByRole("agent");

    await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "Ticket 1", description: "desc" });

    const response = await request(app).get("/tickets").set("Authorization", `Bearer ${agent}`);

    expect(response.status).toBe(200);
    expect(response.body.tickets).toHaveLength(1);
  });

  test("supervisor може призначити агента", async () => {
    const customer = tokenByEmail("customer1@help.local");
    const supervisor = tokenByRole("supervisor");

    const created = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "Assign me", description: "desc" });

    const response = await request(app)
      .patch(`/tickets/${created.body.ticket.id}/assign`)
      .set("Authorization", `Bearer ${supervisor}`)
      .send({ agentId: 2 });

    expect(response.status).toBe(200);
    expect(response.body.ticket.assignedAgentId).toBe(2);
  });

  test("customer не може призначати агента", async () => {
    const customer = tokenByEmail("customer1@help.local");

    const created = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "No assign", description: "desc" });

    const response = await request(app)
      .patch(`/tickets/${created.body.ticket.id}/assign`)
      .set("Authorization", `Bearer ${customer}`)
      .send({ agentId: 2 });

    expect(response.status).toBe(403);
  });

  test("agent може закрити лише призначений тікет", async () => {
    const customer = tokenByEmail("customer1@help.local");
    const admin = tokenByRole("admin");
    const agent = tokenByRole("agent");

    const created = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "Need agent", description: "desc" });

    await request(app)
      .patch(`/tickets/${created.body.ticket.id}/assign`)
      .set("Authorization", `Bearer ${admin}`)
      .send({ agentId: 2 });

    const response = await request(app)
      .patch(`/tickets/${created.body.ticket.id}/close`)
      .set("Authorization", `Bearer ${agent}`);

    expect(response.status).toBe(200);
    expect(response.body.ticket.status).toBe("closed");
  });

  test("agent не може закрити непризначений тікет", async () => {
    const customer = tokenByEmail("customer1@help.local");
    const agent = tokenByRole("agent");

    const created = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "No assignment", description: "desc" });

    const response = await request(app)
      .patch(`/tickets/${created.body.ticket.id}/close`)
      .set("Authorization", `Bearer ${agent}`);

    expect(response.status).toBe(403);
  });

  test("customer може закрити свій тікет", async () => {
    const customer = tokenByEmail("customer1@help.local");

    const created = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "Own ticket", description: "desc" });

    const response = await request(app)
      .patch(`/tickets/${created.body.ticket.id}/close`)
      .set("Authorization", `Bearer ${customer}`);

    expect(response.status).toBe(200);
    expect(response.body.ticket.status).toBe("closed");
  });

  test("тільки admin може видалити тікет", async () => {
    const customer = tokenByEmail("customer1@help.local");
    const admin = tokenByRole("admin");
    const supervisor = tokenByRole("supervisor");

    const created = await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "Delete me", description: "desc" });

    const denied = await request(app)
      .delete(`/tickets/${created.body.ticket.id}`)
      .set("Authorization", `Bearer ${supervisor}`);

    expect(denied.status).toBe(403);

    const success = await request(app)
      .delete(`/tickets/${created.body.ticket.id}`)
      .set("Authorization", `Bearer ${admin}`);

    expect(success.status).toBe(204);
    expect(findTicketById(created.body.ticket.id)).toBeUndefined();
  });

  test("stats доступний supervisor, але не customer", async () => {
    const customer = tokenByEmail("customer1@help.local");
    const supervisor = tokenByRole("supervisor");

    await request(app)
      .post("/tickets")
      .set("Authorization", `Bearer ${customer}`)
      .send({ title: "Stats ticket", description: "desc" });

    const allowed = await request(app).get("/stats").set("Authorization", `Bearer ${supervisor}`);
    expect(allowed.status).toBe(200);

    const denied = await request(app).get("/stats").set("Authorization", `Bearer ${customer}`);
    expect(denied.status).toBe(403);
  });

  test("аудит фіксує несанкціонований доступ", async () => {
    const customer = tokenByEmail("customer2@help.local");
    const admin = tokenByRole("admin");

    await request(app).get("/stats").set("Authorization", `Bearer ${customer}`);

    const response = await request(app).get("/audit").set("Authorization", `Bearer ${admin}`);

    expect(response.status).toBe(200);
    expect(response.body.audit.length).toBeGreaterThan(0);
    expect(response.body.audit[0]).toMatchObject({
      role: "customer",
    });
  });
});
