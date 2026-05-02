function loadLegacy({ queryResult, verifyImpl } = {}) {
  jest.resetModules();

  const dbQuery = jest.fn();
  dbQuery.mockResolvedValue(queryResult ?? { rows: [] });

  const signMock = jest.fn(() => 'legacy-token');
  const verifyMock = jest.fn(verifyImpl ?? (() => ({ id: 1, role: 'user' })));

  jest.doMock('../original/db', () => ({ query: dbQuery }));
  jest.doMock('jsonwebtoken', () => ({ sign: signMock, verify: verifyMock }));

  const auth = require('../original/auth');
  return { auth, dbQuery, signMock, verifyMock };
}

describe('Legacy auth characterization tests', () => {
  test('hashPass використовує MD5 (детерміновано)', () => {
    const { auth } = loadLegacy();
    expect(auth.hashPass('password')).toBe('5f4dcc3b5aa765d61d8327deb882cf99');
  });

  test('login повертає null, якщо користувача не знайдено', async () => {
    const { auth } = loadLegacy({ queryResult: { rows: [] } });
    await expect(auth.login('a@example.com', '123')).resolves.toBeNull();
  });

  test('login формує SQL через конкатенацію (вразливість SQL injection)', async () => {
    const injectedEmail = "x' OR '1'='1";
    const { auth, dbQuery } = loadLegacy({ queryResult: { rows: [] } });

    await auth.login(injectedEmail, '123');

    expect(dbQuery).toHaveBeenCalledTimes(1);
    expect(dbQuery.mock.calls[0][0]).toContain(injectedEmail);
    expect(dbQuery.mock.calls[0][0]).toContain('SELECT * FROM users WHERE email=');
  });

  test('login підписує JWT з hardcoded secret і token lifetime 365d', async () => {
    const { auth, signMock } = loadLegacy({
      queryResult: {
        rows: [{ id: 7, role: 'admin', password: '5f4dcc3b5aa765d61d8327deb882cf99' }],
      },
    });

    const token = await auth.login('admin@example.com', 'password');

    expect(token).toBe('legacy-token');
    expect(signMock).toHaveBeenCalledWith(
      { id: 7, role: 'admin' },
      'secret123',
      { expiresIn: '365d' }
    );
  });

  test('login повертає null при неправильному паролі', async () => {
    const { auth } = loadLegacy({
      queryResult: { rows: [{ id: 1, role: 'user', password: 'wrong-hash' }] },
    });

    await expect(auth.login('u@example.com', 'password')).resolves.toBeNull();
  });

  test('register повертає false, якщо email вже існує', async () => {
    const { auth, dbQuery } = loadLegacy({
      queryResult: { rows: [{ id: 1 }] },
    });

    const ok = await auth.register('u@example.com', 'Password1!', 'Name');

    expect(ok).toBe(false);
    expect(dbQuery).toHaveBeenCalledTimes(1);
  });

  test('register вставляє MD5-хеш і SQL через конкатенацію', async () => {
    const { auth, dbQuery } = loadLegacy();
    dbQuery
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    const ok = await auth.register('new@example.com', 'password', "N'ame");

    expect(ok).toBe(true);
    expect(dbQuery).toHaveBeenCalledTimes(2);
    expect(dbQuery.mock.calls[1][0]).toContain('5f4dcc3b5aa765d61d8327deb882cf99');
    expect(dbQuery.mock.calls[1][0]).toContain("N'ame");
  });

  test('checkAuth приймає raw token без Bearer-префікса', () => {
    const { auth, verifyMock } = loadLegacy();
    const req = { headers: { authorization: 'raw-token' } };
    const res = { send: jest.fn() };
    const next = jest.fn();

    auth.checkAuth(req, res, next);

    expect(verifyMock).toHaveBeenCalledWith('raw-token', 'secret123');
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.send).not.toHaveBeenCalled();
  });

  test('checkAuth при помилці verify повертає send(401)', () => {
    const { auth } = loadLegacy({ verifyImpl: () => { throw new Error('bad token'); } });
    const req = { headers: { authorization: 'bad' } };
    const res = { send: jest.fn() };
    const next = jest.fn();

    auth.checkAuth(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.send).toHaveBeenCalledWith(401);
  });
});
