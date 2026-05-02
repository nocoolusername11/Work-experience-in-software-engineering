const path = require("path");

const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

const { authenticateRequired, organizerOnly } = require("./auth");
const {
  createEvent,
  getEventById,
  updateEvent,
  deleteEvent,
  listEvents,
  createTicket,
  listTicketsByEvent,
  listTicketsByUser,
} = require("./store");
const { validateEvent, formatValidationErrors } = require("./validation");

function listResponse(items, total, page, limit) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    data: items,
    meta: { total, page, limit, totalPages },
  };
}

function itemResponse(item) {
  return { data: item };
}

function errorResponse(code, message) {
  return { error: { code, message } };
}

function createApp() {
  const app = express();
  app.use(express.json());

  const openApiPath = path.resolve(__dirname, "..", "openapi", "openapi.yaml");
  const openApiSpec = YAML.load(openApiPath);
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.get("/events", (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
    const date = typeof req.query.date === "string" ? req.query.date : undefined;
    const category = typeof req.query.category === "string" ? req.query.category : undefined;

    const all = listEvents({ date, category });
    const total = all.length;
    const start = (page - 1) * limit;
    const paged = all.slice(start, start + limit);

    return res.json(listResponse(paged, total, page, limit));
  });

  app.post("/events", authenticateRequired, organizerOnly, (req, res) => {
    if (!validateEvent(req.body)) {
      return res.status(400).json(errorResponse("VALIDATION_ERROR", formatValidationErrors(validateEvent.errors)));
    }

    const event = createEvent(req.body, req.user.id);
    return res.status(201).json(itemResponse(event));
  });

  app.get("/events/:id", (req, res) => {
    const event = getEventById(req.params.id);
    if (!event) {
      return res.status(404).json(errorResponse("NOT_FOUND", "Event not found"));
    }

    return res.json(itemResponse(event));
  });

  app.put("/events/:id", authenticateRequired, organizerOnly, (req, res) => {
    if (!validateEvent(req.body)) {
      return res.status(400).json(errorResponse("VALIDATION_ERROR", formatValidationErrors(validateEvent.errors)));
    }

    const event = getEventById(req.params.id);
    if (!event) {
      return res.status(404).json(errorResponse("NOT_FOUND", "Event not found"));
    }

    if (event.organizerId !== req.user.id) {
      return res.status(403).json(errorResponse("FORBIDDEN", "Не можна редагувати чужу подію"));
    }

    const updated = updateEvent(req.params.id, req.body);
    return res.json(itemResponse(updated));
  });

  app.delete("/events/:id", authenticateRequired, organizerOnly, (req, res) => {
    const event = getEventById(req.params.id);
    if (!event) {
      return res.status(404).json(errorResponse("NOT_FOUND", "Event not found"));
    }

    if (event.organizerId !== req.user.id) {
      return res.status(403).json(errorResponse("FORBIDDEN", "Не можна видаляти чужу подію"));
    }

    deleteEvent(req.params.id);
    return res.status(204).send();
  });

  app.post("/events/:id/tickets", authenticateRequired, (req, res) => {
    const created = createTicket(req.params.id, req.user.id);

    if (created.error === "NOT_FOUND") {
      return res.status(404).json(errorResponse("NOT_FOUND", "Event not found"));
    }

    if (created.error === "SOLD_OUT") {
      return res.status(409).json(errorResponse("SOLD_OUT", "Tickets are sold out"));
    }

    return res.status(201).json(itemResponse(created.ticket));
  });

  app.get("/events/:id/tickets", authenticateRequired, organizerOnly, (req, res) => {
    const event = getEventById(req.params.id);
    if (!event) {
      return res.status(404).json(errorResponse("NOT_FOUND", "Event not found"));
    }

    if (event.organizerId !== req.user.id) {
      return res.status(403).json(errorResponse("FORBIDDEN", "Немає доступу до квитків чужої події"));
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));

    const all = listTicketsByEvent(req.params.id);
    const total = all.length;
    const start = (page - 1) * limit;
    const paged = all.slice(start, start + limit);

    return res.json(listResponse(paged, total, page, limit));
  });

  app.get("/users/me/tickets", authenticateRequired, (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));

    const all = listTicketsByUser(req.user.id);
    const total = all.length;
    const start = (page - 1) * limit;
    const paged = all.slice(start, start + limit);

    return res.json(listResponse(paged, total, page, limit));
  });

  app.use((_req, res) => {
    return res.status(404).json(errorResponse("NOT_FOUND", "Resource not found"));
  });

  return app;
}

module.exports = { createApp };
