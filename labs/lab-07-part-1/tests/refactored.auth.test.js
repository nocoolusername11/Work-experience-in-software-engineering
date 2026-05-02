function loadRefactored({ dbQueryImpl, jwtVerifyImpl, bcryptCompareImpl, bcryptHashImpl } = {}) {
  jest.resetModules();

  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_EXPIRES_IN = '15m';
  process.env.MAX_LOGIN_ATTEMPTS = '3';
  process.env.LOGIN_WINDOW_MS = '900000';
  process.env.BCRYPT_ROUNDS = '10';

  const dbQuery = jest.fn(dbQueryImpl ?? (async () => ({ rows: [] })));
  const signMock = jest.fn(() => 'secure-token');
  const verifyMock = jest.fn(jwtVerifyImpl ?? (() => ({ id: 2, role: 'user' })));
  const compareMock = jest.fn(bcryptCompareImpl ?? (async () => false));
  const hashMock = jest.fn(bcryptHashImpl ?? (async () => 'hashed-value'));

  jest.doMock('../refactored/db', () => ({ query: dbQuery }));
  jest.doMock('jsonwebtoken', () => ({ sign: signMock, verify: verifyMock }));
  jest.doMock('bcryptjs', () => ({ compare: compareMock, hash: hashMock }));

  const auth = require('../refactored/auth');
  return { auth, dbQuery, signMock, verifyMock, compareMock, hashMock };
}

describe('Refactored auth tests', () => {
  test('login відхиляє невалідний email до звернення в БД', async () => {
    const { auth, dbQuery } = loadRefactored();

    const token = await auth.login('invalid-email', 'Passw0rd!');

    expect(token).toBeNull();
    expect(dbQuery).not.toHaveBeenCalled();
  });

  test('login використовує параметризований SQL', async () => {
    const email = 'safe.user@example.com';
    const { auth, dbQuery, compareMock } = loadRefactored({
      dbQueryImpl: async () => ({
        rows: [{ id: 1, email: 'x@example.com', role: 'user', password: 'hash' }],
      }),
      bcryptCompareImpl: async () => true,
    });
    compareMock.mockResolvedValue(true);

    await auth.login(email, 'Passw0rd!');

    expect(dbQuery).toHaveBeenCalledWith(
      'SELECT id, email, password, role FROM users WHERE email = $1',
      [email]
    );
  });

  test('login повертає null при неправильному паролі і рахує спроби', async () => {
    const { auth, compareMock } = loadRefactored({
      dbQueryImpl: async () => ({
        rows: [{ id: 3, email: 'u@example.com', role: 'user', password: 'hash' }],
      }),
      bcryptCompareImpl: async () => false,
    });

    const first = await auth.login('u@example.com', 'Wrong1!', { ip: '1.1.1.1' });
    const second = await auth.login('u@example.com', 'Wrong1!', { ip: '1.1.1.1' });

    expect(first).toBeNull();
    expect(second).toBeNull();
    expect(compareMock).toHaveBeenCalledTimes(2);
  });

  test('login блокується rate limiting після 3 невдалих спроб', async () => {
    const { auth, dbQuery } = loadRefactored({
      dbQueryImpl: async () => ({ rows: [] }),
      bcryptCompareImpl: async () => false,
    });

    await auth.login('rate@example.com', 'Wrong1!', { ip: '2.2.2.2' });
    await auth.login('rate@example.com', 'Wrong1!', { ip: '2.2.2.2' });
    await auth.login('rate@example.com', 'Wrong1!', { ip: '2.2.2.2' });
    const blocked = await auth.login('rate@example.com', 'Wrong1!', { ip: '2.2.2.2' });

    expect(blocked).toBeNull();
    expect(dbQuery).toHaveBeenCalledTimes(3);
  });

  test('login на успіху повертає короткоживучий JWT із секретом з env', async () => {
    const { auth, signMock } = loadRefactored({
      dbQueryImpl: async () => ({
        rows: [{ id: 8, email: 'good@example.com', role: 'admin', password: 'hash' }],
      }),
      bcryptCompareImpl: async () => true,
    });

    const token = await auth.login('good@example.com', 'Passw0rd!', { ip: '3.3.3.3' });

    expect(token).toBe('secure-token');
    expect(signMock).toHaveBeenCalledWith(
      { id: 8, role: 'admin', email: 'good@example.com' },
      'test-secret',
      { expiresIn: '15m' }
    );
  });

  test('register відхиляє слабкий пароль', async () => {
    const { auth, dbQuery } = loadRefactored();

    const ok = await auth.register('user@example.com', 'weak', 'User');

    expect(ok).toBe(false);
    expect(dbQuery).not.toHaveBeenCalled();
  });

  test('register використовує параметризований INSERT та bcrypt', async () => {
    const { auth, dbQuery, hashMock } = loadRefactored({
      dbQueryImpl: async (sql) => (sql.startsWith('SELECT') ? { rows: [] } : { rows: [] }),
      bcryptHashImpl: async () => 'bcrypt-hash',
    });

    const ok = await auth.register('new@example.com', 'Strong1!', 'New User');

    expect(ok).toBe(true);
    expect(hashMock).toHaveBeenCalledWith('Strong1!', 10);
    expect(dbQuery).toHaveBeenNthCalledWith(2,
      'INSERT INTO users(email, password, name) VALUES($1, $2, $3)',
      ['new@example.com', 'bcrypt-hash', 'New User']
    );
  });

  test('checkAuth вимагає Bearer префікс', () => {
    const { auth } = loadRefactored();
    const req = { headers: { authorization: 'raw-token' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    auth.checkAuth(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('checkAuth при невалідному токені повертає 401 JSON', () => {
    const { auth } = loadRefactored({ jwtVerifyImpl: () => { throw new Error('bad'); } });
    const req = { headers: { authorization: 'Bearer bad-token' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    auth.checkAuth(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
  });

  test('checkAuth з валідним токеном додає req.user і викликає next', () => {
    const { auth } = loadRefactored({ jwtVerifyImpl: () => ({ id: 11, role: 'member' }) });
    const req = { headers: { authorization: 'Bearer good-token' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    auth.checkAuth(req, res, next);

    expect(req.user).toEqual({ id: 11, role: 'member' });
    expect(next).toHaveBeenCalledTimes(1);
  });
});
