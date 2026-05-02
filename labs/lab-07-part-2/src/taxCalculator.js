function resolveTaxRate(employee, grossCents) {
  if (employee.type === 'contract') {
    return 0.05;
  }

  const region = (employee.region || 'ua').toLowerCase();
  let rate = 0.18;
  if (region === 'eu') rate = 0.2;
  if (region === 'us') rate = 0.22;

  if (grossCents > 1000000) {
    rate += 0.02;
  }

  return rate;
}

function calculateTaxCents(grossCents, employee) {
  const rate = resolveTaxRate(employee, grossCents);
  return Math.round(grossCents * rate);
}

module.exports = {
  resolveTaxRate,
  calculateTaxCents,
};
