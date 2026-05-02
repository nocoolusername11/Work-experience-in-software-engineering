const { calculatePayroll, getStrategy } = require('../../src/payrollCalculator');

describe('Refactored PayrollCalculator unit tests', () => {
  test('не мутує вхідний обєкт', () => {
    const employee = {
      id: 1,
      name: 'Anna',
      type: 'salary',
      region: 'ua',
      monthlySalary: 1000,
    };

    const snapshot = { ...employee };
    const result = calculatePayroll(employee);

    expect(employee).toEqual(snapshot);
    expect(result).not.toBe(employee);
  });

  test('hourly strategy: overtime + weekend обчислюються коректно', () => {
    const result = calculatePayroll({
      name: 'Ivan',
      type: 'hourly',
      region: 'ua',
      hours: 170,
      weekendHours: 5,
      hourlyRate: 20,
    });

    expect(result.grossPay).toBe(3700);
    expect(result.taxAmount).toBe(666);
    expect(result.netPay).toBe(3034);
  });

  test('salary strategy: unpaid days + quarterly bonus', () => {
    const result = calculatePayroll({
      name: 'Olena',
      type: 'salary',
      region: 'eu',
      monthlySalary: 5000,
      unpaidDays: 2,
      workingDaysInMonth: 20,
      bonusType: 'quarterly',
    });

    expect(result.details.basePay).toBe(4500);
    expect(result.details.bonus).toBe(225);
    expect(result.grossPay).toBe(4725);
  });

  test('contract strategy: фіксований податок 5%', () => {
    const result = calculatePayroll({
      name: 'Max',
      type: 'contract',
      region: 'us',
      contractAmount: 1000,
      completedTasks: 3,
      bonusType: 'yearly',
    });

    expect(result.grossPay).toBe(3300);
    expect(result.taxAmount).toBe(165);
    expect(result.netPay).toBe(3135);
  });

  test('performance bonus: 1000 для score > 90', () => {
    const result = calculatePayroll({
      name: 'Nadia',
      type: 'salary',
      region: 'ua',
      monthlySalary: 8000,
      bonusType: 'performance',
      performanceScore: 95,
    });

    expect(result.details.bonus).toBe(1000);
    expect(result.grossPay).toBe(9000);
  });

  test('float арифметика стабілізована через cents', () => {
    const result = calculatePayroll({
      name: 'Float',
      type: 'hourly',
      region: 'ua',
      hours: 3,
      hourlyRate: 0.1,
      weekendHours: 0,
    });

    expect(result.details.basePay).toBe(0.3);
    expect(result.grossPay).toBe(0.3);
  });

  test('кидає помилку для невідомого типу працівника', () => {
    expect(() =>
      calculatePayroll({
        name: 'Ghost',
        type: 'intern',
      })
    ).toThrow('Unsupported employee type: intern');
  });

  test('генерує звіт через окремий модуль report generator', () => {
    const result = calculatePayroll({
      name: 'Report User',
      type: 'salary',
      region: 'ua',
      monthlySalary: 1000,
    });

    expect(result.report).toContain('Payroll report for Report User');
    expect(result.report).toContain('Gross: 1000.00');
  });

  test('strategy registry повертає стратегію для hourly/salary/contract', () => {
    expect(getStrategy('hourly')).toBeTruthy();
    expect(getStrategy('salary')).toBeTruthy();
    expect(getStrategy('contract')).toBeTruthy();
  });
});
