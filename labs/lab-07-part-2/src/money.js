function toCents(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100);
}

function fromCents(cents) {
  return Number((cents / 100).toFixed(2));
}

module.exports = {
  toCents,
  fromCents,
};
