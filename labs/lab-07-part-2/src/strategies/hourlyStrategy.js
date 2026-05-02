const { toCents } = require('../money');

class HourlyStrategy {
  supports(type) {
    return type === 'hourly';
  }

  calculateBaseCents(employee) {
    const hours = Number(employee.hours || 0);
    const weekendHours = Number(employee.weekendHours || 0);
    const rate = Number(employee.hourlyRate || 0);

    const regularHours = Math.min(hours, 160);
    const overtimeHours = Math.max(hours - 160, 0);

    const regularPay = toCents(regularHours * rate);
    const overtimePay = toCents(overtimeHours * rate * 1.5);
    const weekendPay = toCents(weekendHours * rate * 2);

    return regularPay + overtimePay + weekendPay;
  }
}

module.exports = { HourlyStrategy };
