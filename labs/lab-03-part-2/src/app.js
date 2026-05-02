const express = require("express");

const { getAuditLog } = require("./audit");
const { authenticate } = require("./middleware/authenticate");
const { authorize, authorizeTicketRead, authorizeTicketClose } = require("./middleware/authorize");
const { createTicket, listTickets, findTicketById, deleteTicket, listUsers } = require("./store");
const { createAccessToken } = require("./tokens");

const app = express();
app.use(express.json());

app.get("/auth/demo-tokens", (_req, res) => {
  const tokens = listUsers().map((user) => ({
    id: user.id,
    role: user.role,
    email: user.email,
    accessToken: createAccessToken(user),
  }));

  return res.json({ users: tokens });
});

app.post("/tickets", authenticate, authorize("ticket:create"), (req, res) => {
  const { title, description } = req.body;

  if (typeof title !== "string" || title.trim().length < 3) {
    return res.status(400).json({ error: "title має містити мінімум 3 символи" });
  }

  const ticket = createTicket({
    title: title.trim(),
    description: typeof description === "string" ? description.trim() : "",
    ownerId: req.user.id,
  });

  return res.status(201).json({ ticket });
});

app.get("/tickets", authenticate, (req, res) => {
  const all = listTickets();

  if (req.user.role === "customer") {
    return res.json({ tickets: all.filter((ticket) => ticket.ownerId === req.user.id) });
  }

  return res.json({ tickets: all });
});

app.get("/tickets/:id", authenticate, authorizeTicketRead(), (req, res) => {
  return res.json({ ticket: req.ticket });
});

app.patch("/tickets/:id/assign", authenticate, authorize("ticket:assign"), (req, res) => {
  const ticket = findTicketById(Number(req.params.id));

  if (!ticket) {
    return res.status(404).json({ error: "Тікет не знайдено" });
  }

  const { agentId } = req.body;
  const agentIdNum = Number(agentId);

  const agent = listUsers().find((user) => user.id === agentIdNum && user.role === "agent");
  if (!agent) {
    return res.status(400).json({ error: "Потрібно вказати існуючого agent" });
  }

  ticket.assignedAgentId = agent.id;
  ticket.status = "assigned";

  return res.json({ ticket });
});

app.patch("/tickets/:id/close", authenticate, authorizeTicketClose(), (req, res) => {
  req.ticket.status = "closed";
  req.ticket.closedAt = new Date().toISOString();

  return res.json({ ticket: req.ticket });
});

app.delete("/tickets/:id", authenticate, authorize("ticket:delete"), (req, res) => {
  const deleted = deleteTicket(Number(req.params.id));

  if (!deleted) {
    return res.status(404).json({ error: "Тікет не знайдено" });
  }

  return res.status(204).send();
});

app.get("/stats", authenticate, authorize("stats:read"), (_req, res) => {
  const tickets = listTickets();
  const open = tickets.filter((ticket) => ticket.status !== "closed").length;
  const closed = tickets.filter((ticket) => ticket.status === "closed").length;

  return res.json({
    total: tickets.length,
    open,
    closed,
  });
});

app.get("/audit", authenticate, authorize("ticket:read:any"), (_req, res) => {
  return res.json({ audit: getAuditLog() });
});

module.exports = { app };
