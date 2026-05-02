const { fromCents } = require('./money');
const { calculateBonusCents } = require('./bonusCalculator');
const { calculateTaxCents } = require('./taxCalculator');
const { generatePayrollReport } = require('./payrollReportGenerator');
const { HourlyStrategy } = require('./strategies/hourlyStrategy');
const { SalaryStrategy } = require('./strategies/salaryStrategy');
const { ContractStrategy } = require('./strategies/contractStrategy');

const strategies = [new HourlyStrategy(), new SalaryStrategy(), new ContractStrategy()];

function getStrategy(type) {
  return strategies.find((strategy) => strategy.supports(type));
}

function assertValidEmployee(employee) {
  if (!employee || typeof employee !== 'object') {
    throw new Error('Employee must be an object');
  }

  if (!employee.type) {
    throw new Error('Employee type is required');
  }

  if (!getStrategy(employee.type)) {
    throw new Error(`Unsupported employee type: ${employee.type}`);
  }
}

function calculatePayroll(employee) {
  assertValidEmployee(employee);

  const input = { ...employee };
  const strategy = getStrategy(input.type);

  const baseCents = strategy.calculateBaseCents(input);
  const bonusCents = calculateBonusCents(baseCents, input);
  const grossCents = baseCents + bonusCents;
  const taxCents = calculateTaxCents(grossCents, input);
  const netCents = grossCents - taxCents;

  const result = {
    id: input.id,
    name: input.name || 'Unknown',
    type: input.type,
    region: input.region || 'ua',
    grossPay: fromCents(grossCents),
    taxAmount: fromCents(taxCents),
    netPay: fromCents(netCents),
    details: {
      basePay: fromCents(baseCents),
      bonus: fromCents(bonusCents),
    },
  };

  return {
    ...result,
    report: generatePayrollReport(result),
  };
}

module.exports = {
  calculatePayroll,
  getStrategy,
};
