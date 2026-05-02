const { toCents } = require('../money');

class ContractStrategy {
  supports(type) {
    return type === 'contract';
  }

  calculateBaseCents(employee) {
    const amount = Number(employee.contractAmount || 0);
    const tasks = Number(employee.completedTasks || 1);
    return toCents(amount * tasks);
  }
}

module.exports = { ContractStrategy };
