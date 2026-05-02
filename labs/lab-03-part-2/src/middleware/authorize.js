const { hasPermission } = require("../rbac");
const { findTicketById } = require("../store");
const { logDenied } = require("../audit");

function deny(req, res, permission, reason) {
  logDenied({
    userId: req.user?.id || null,
    role: req.user?.role || null,
    permission,
    path: req.path,
    reason,
  });

  return res.status(403).json({ error: "Доступ заборонено" });
}

function authorize(permission) {
  return (req, res, next) => {
    if (hasPermission(req.user.role, permission)) {
      return next();
    }

    return deny(req, res, permission, "permission_missing");
  };
}

function authorizeTicketRead() {
  return (req, res, next) => {
    const ticket = findTicketById(Number(req.params.id));

    if (!ticket) {
      return res.status(404).json({ error: "Тікет не знайдено" });
    }

    req.ticket = ticket;

    if (hasPermission(req.user.role, "ticket:read:any")) {
      return next();
    }

    if (hasPermission(req.user.role, "ticket:read:own") && ticket.ownerId === req.user.id) {
      return next();
    }

    return deny(req, res, "ticket:read", "idor_prevented");
  };
}

function authorizeTicketClose() {
  return (req, res, next) => {
    const ticket = findTicketById(Number(req.params.id));

    if (!ticket) {
      return res.status(404).json({ error: "Тікет не знайдено" });
    }

    req.ticket = ticket;

    if (hasPermission(req.user.role, "ticket:close:any")) {
      return next();
    }

    if (hasPermission(req.user.role, "ticket:close:assigned") && ticket.assignedAgentId === req.user.id) {
      return next();
    }

    if (hasPermission(req.user.role, "ticket:close:own") && ticket.ownerId === req.user.id) {
      return next();
    }

    return deny(req, res, "ticket:close", "close_forbidden");
  };
}

module.exports = {
  authorize,
  authorizeTicketRead,
  authorizeTicketClose,
};
