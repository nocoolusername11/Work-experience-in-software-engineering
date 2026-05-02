const { calculatePayroll } = require('../../original/payrollCalculator');

describe('Characterization tests for legacy PayrollCalculator', () => {
  test('hourly: overtime + weekend розраховується за legacy-формулою', () => {
    const employee = {
      name: 'Ivan',
      type: 'hourly',
      region: 'ua',
      hours: 170,
      weekendHours: 5,
      hourlyRate: 20,
    };

    const result = calculatePayroll(employee);

    expect(result.grossPay).toBe(3700);
    expect(result.taxAmount).toBe(666);
    expect(result.netPay).toBe(3034);
  });

  test('salary: unpaid days впливають на gross, далі quarterly bonus', () => {
    const employee = {
      name: 'Olena',
      type: 'salary',
      region: 'eu',
      monthlySalary: 5000,
      unpaidDays: 2,
      workingDaysInMonth: 20,
      bonusType: 'quarterly',
    };

    const result = calculatePayroll(employee);

    expect(result.grossPay).toBe(4725);
    expect(result.taxAmount).toBe(945);
    expect(result.netPay).toBe(3780);
  });

  test('contract: податок завжди 5% незалежно від регіону', () => {
    const employee = {
      name: 'Max',
      type: 'contract',
      region: 'us',
      contractAmount: 1000,
      completedTasks: 3,
      bonusType: 'yearly',
    };

    const result = calculatePayroll(employee);

    expect(result.grossPay).toBe(3300);
    expect(result.taxAmount).toBe(165);
    expect(result.netPay).toBe(3135);
  });

  test('performance bonus > 90 додає 1000', () => {
    const employee = {
      name: 'Nadia',
      type: 'salary',
      region: 'ua',
      monthlySalary: 8000,
      bonusType: 'performance',
      performanceScore: 95,
    };

    const result = calculatePayroll(employee);

    expect(result.grossPay).toBe(9000);
  });

  test('performance bonus > 75 додає 500', () => {
    const employee = {
      name: 'Taras',
      type: 'salary',
      region: 'ua',
      monthlySalary: 8000,
      bonusType: 'performance',
      performanceScore: 80,
    };

    const result = calculatePayroll(employee);

    expect(result.grossPay).toBe(8500);
  });

  test('legacy код мутує вхідний обєкт', () => {
    const employee = {
      name: 'Mutant',
      type: 'salary',
      monthlySalary: 1000,
      region: 'ua',
    };

    const sameRef = calculatePayroll(employee);

    expect(sameRef).toBe(employee);
    expect(employee).toHaveProperty('grossPay');
    expect(employee).toHaveProperty('report');
  });

  test('legacy код підставляє bonusType=none за замовчуванням', () => {
    const employee = {
      name: 'Default Bonus',
      type: 'salary',
      monthlySalary: 1000,
      region: 'ua',
    };

    const result = calculatePayroll(employee);

    expect(result.bonusType).toBe('none');
  });

  test('legacy report формується всередині калькулятора', () => {
    const employee = {
      name: 'Report User',
      type: 'salary',
      monthlySalary: 1000,
      region: 'ua',
    };

    const result = calculatePayroll(employee);

    expect(result.report).toContain('Payroll report for Report User');
    expect(result.report).toContain('gross=1000');
  });

  test('legacy має float артефакт для дрібних значень', () => {
    const employee = {
      name: 'Float',
      type: 'hourly',
      region: 'ua',
      hours: 3,
      hourlyRate: 0.1,
      weekendHours: 0,
    };

    const result = calculatePayroll(employee);

    expect(result.grossPay).not.toBe(0.3);
    expect(result.grossPay).toBeCloseTo(0.3, 10);
  });
});
