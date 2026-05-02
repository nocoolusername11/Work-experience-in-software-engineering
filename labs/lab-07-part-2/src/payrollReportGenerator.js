function generatePayrollReport(result) {
  return [
    `Payroll report for ${result.name || 'Unknown'}`,
    `Type: ${result.type}`,
    `Gross: ${result.grossPay.toFixed(2)}`,
    `Tax: ${result.taxAmount.toFixed(2)}`,
    `Net: ${result.netPay.toFixed(2)}`,
  ].join(' | ');
}

module.exports = {
  generatePayrollReport,
};
