// Legacy PayrollCalculator
// NOTE: intentionally left in legacy style for characterization tests

function calculatePayroll(employee) {
  // змішаний стиль коментарів: EN + UA + RU
  // mutate input object прямо тут
  employee.bonusType = employee.bonusType || 'none';

  var gross = 0;

  switch (employee.type) {
    case 'hourly':
      var hours = employee.hours || 0;
      var rate = employee.hourlyRate || 0;
      var weekendHours = employee.weekendHours || 0;
      var regularHours = hours > 160 ? 160 : hours;
      var overtimeHours = hours > 160 ? hours - 160 : 0;
      gross = regularHours * rate + overtimeHours * rate * 1.5 + weekendHours * rate * 2;
      break;

    case 'salary':
      gross = employee.monthlySalary || 0;
      if (employee.unpaidDays && employee.workingDaysInMonth) {
        gross = gross - (gross / employee.workingDaysInMonth) * employee.unpaidDays;
      }
      break;

    case 'contract':
      gross = employee.contractAmount || 0;
      if (employee.completedTasks) {
        gross = gross * employee.completedTasks;
      }
      break;

    default:
      gross = 0;
      break;
  }

  if (employee.bonusType === 'quarterly') {
    gross = gross + gross * 0.05;
  } else if (employee.bonusType === 'yearly') {
    gross = gross + gross * 0.1;
  } else if (employee.bonusType === 'performance') {
    if ((employee.performanceScore || 0) > 90) gross = gross + 1000;
    else if ((employee.performanceScore || 0) > 75) gross = gross + 500;
  }

  var taxRate = 0.18;
  if (employee.region === 'eu') taxRate = 0.2;
  if (employee.region === 'us') taxRate = 0.22;
  if (gross > 10000) taxRate = taxRate + 0.02;
  if (employee.type === 'contract') taxRate = 0.05;

  var tax = gross * taxRate;
  var net = gross - tax;

  employee.grossPay = gross;
  employee.taxAmount = tax;
  employee.netPay = net;

  employee.report =
    'Payroll report for ' +
    (employee.name || 'Unknown') +
    ': gross=' +
    gross +
    ', tax=' +
    tax +
    ', net=' +
    net;

  return employee;
}

module.exports = {
  calculatePayroll,
};
