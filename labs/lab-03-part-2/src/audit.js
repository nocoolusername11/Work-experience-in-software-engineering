const auditLog = [];

function logDenied(event) {
  auditLog.push({
    ...event,
    timestamp: new Date().toISOString(),
  });
}

function getAuditLog() {
  return auditLog;
}

function clearAuditLog() {
  auditLog.length = 0;
}

module.exports = {
  logDenied,
  getAuditLog,
  clearAuditLog,
};
