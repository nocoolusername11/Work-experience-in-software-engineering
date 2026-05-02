module.exports = {
  async query() {
    throw new Error('Database is not configured in this lab. Use mocks in tests.');
  },
};
