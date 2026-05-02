const { toCents } = require('./money');

function calculateBonusCents(baseCents, employee) {
  const bonusType = employee.bonusType || 'none';

  if (bonusType === 'quarterly') {
    return Math.round(baseCents * 0.05);
  }

  if (bonusType === 'yearly') {
    return Math.round(baseCents * 0.1);
  }

  if (bonusType === 'performance') {
    const score = Number(employee.performanceScore || 0);
    if (score > 90) return toCents(1000);
    if (score > 75) return toCents(500);
  }

  return 0;
}

module.exports = {
  calculateBonusCents,
};
