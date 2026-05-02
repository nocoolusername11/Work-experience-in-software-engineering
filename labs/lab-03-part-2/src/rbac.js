const permissions = {
  admin: new Set([
    "ticket:create",
    "ticket:read:any",
    "ticket:read:own",
    "ticket:assign",
    "ticket:close:any",
    "stats:read",
    "ticket:delete",
  ]),
  agent: new Set([
    "ticket:create",
    "ticket:read:any",
    "ticket:read:own",
    "ticket:close:assigned",
  ]),
  supervisor: new Set([
    "ticket:create",
    "ticket:read:any",
    "ticket:read:own",
    "ticket:assign",
    "ticket:close:any",
    "stats:read",
  ]),
  customer: new Set([
    "ticket:create",
    "ticket:read:own",
    "ticket:close:own",
  ]),
};

function hasPermission(role, permission) {
  return Boolean(permissions[role] && permissions[role].has(permission));
}

module.exports = {
  hasPermission,
};
