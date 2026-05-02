const { toCents } = require('../money');

class SalaryStrategy {
  supports(type) {
    return type === 'salary';
  }

  calculateBaseCents(employee) {
    let salary = Number(employee.monthlySalary || 0);

    if (employee.unpaidDays && employee.workingDaysInMonth) {
      const penalty = salary / Number(employee.workingDaysInMonth) * Number(employee.unpaidDays);
      salary -= penalty;
    }

    return toCents(salary);
  }
}

module.exports = { SalaryStrategy };
