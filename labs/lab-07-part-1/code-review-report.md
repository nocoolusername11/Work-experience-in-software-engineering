## [CRITICAL] Issue [1]: Небезпечне хешування паролів через MD5

**Location**: `original/auth.js`, функція `hashPass`
**Description**: MD5 не призначений для хешування паролів, легко піддається brute-force та rainbow tables.
**AI Comment**: "MD5 для паролів є критично небезпечним. Використайте bcrypt/argon2 з salt і достатньою вартістю." 
**My Assessment**: Погоджуюсь. Це критична проблема безпеки.
**Fix Applied**: так

**Code Before:**
```js
function hashPass(p) {
  return crypto.createHash('md5').update(p).digest('hex');
}
```

**Code After:**
```js
const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
const passwordMatch = await bcrypt.compare(password, user.password);
```

## [CRITICAL] Issue [2]: SQL injection у `login`

**Location**: `original/auth.js`, `login(email, password)`
**Description**: Email підставляється в SQL через конкатенацію рядка.
**AI Comment**: "Рядкове складання SQL дозволяє ін'єкцію через email-параметр." 
**My Assessment**: Погоджуюсь. Потрібна параметризація.
**Fix Applied**: так

**Code Before:**
```js
await db.query("SELECT * FROM users WHERE email='" + email + "'");
```

**Code After:**
```js
await db.query('SELECT id, email, password, role FROM users WHERE email = $1', [email.toLowerCase()]);
```

## [CRITICAL] Issue [3]: SQL injection у `register`

**Location**: `original/auth.js`, `register(email, password, name)`
**Description**: `email`, `password hash` та `name` підставляються в INSERT без параметрів.
**AI Comment**: "INSERT через конкатенацію рядка дає прямий шлях до SQL injection." 
**My Assessment**: Погоджуюсь.
**Fix Applied**: так

**Code Before:**
```js
await db.query("INSERT INTO users(email,password,name) VALUES('" + email + "','" + pass + "','" + name + "')");
```

**Code After:**
```js
await db.query('INSERT INTO users(email, password, name) VALUES($1, $2, $3)', [normalizedEmail, passwordHash, name.trim()]);
```

## [HIGH] Issue [4]: Hardcoded JWT secret

**Location**: `original/auth.js`, `login`, `checkAuth`
**Description**: Секрет `secret123` жорстко закодований в коді.
**AI Comment**: "Hardcoded secrets призводять до компрометації токенів при витоку коду." 
**My Assessment**: Погоджуюсь.
**Fix Applied**: так

**Code Before:**
```js
jwt.sign(payload, 'secret123', { expiresIn: '365d' });
jwt.verify(token, 'secret123');
```

**Code After:**
```js
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
jwt.verify(token, JWT_SECRET);
```

## [HIGH] Issue [5]: Надмірний строк життя токена (`365d`)

**Location**: `original/auth.js`, `login`
**Description**: Дуже довгий access-token збільшує ризик захоплення сесії.
**AI Comment**: "Access token на 365 днів не відповідає базовим практикам безпеки." 
**My Assessment**: Погоджуюсь.
**Fix Applied**: так

**Code Before:**
```js
{ expiresIn: '365d' }
```

**Code After:**
```js
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
```

## [HIGH] Issue [6]: Некоректна обробка Authorization header

**Location**: `original/auth.js`, `checkAuth`
**Description**: Приймається raw token без `Bearer`, повертається `res.send(401)` без JSON-повідомлення.
**AI Comment**: "Middleware має перевіряти формат Bearer token і повертати консистентну 401 JSON-відповідь." 
**My Assessment**: Погоджуюсь.
**Fix Applied**: так

**Code Before:**
```js
var token = req.headers['authorization'];
var decoded = jwt.verify(token, 'secret123');
res.send(401);
```

**Code After:**
```js
if (!authHeader || !authHeader.startsWith('Bearer ')) {
  return res.status(401).json({ error: 'Unauthorized' });
}
```

## [MEDIUM] Issue [7]: Відсутність rate limiting для входу

**Location**: `original/auth.js`, `login`
**Description**: Модуль дозволяє необмежені спроби входу (ризик brute-force).
**AI Comment**: "Потрібно додати обмеження спроб логіну по email/IP у часовому вікні." 
**My Assessment**: Погоджуюсь.
**Fix Applied**: так

**Code Before:**
```js
async function login(email, password) {
  // без ліміту спроб
}
```

**Code After:**
```js
if (isRateLimited(limiterKey)) {
  return null;
}
markFailedAttempt(limiterKey);
```

## [MEDIUM] Issue [8]: Немає валідації email/password/name

**Location**: `original/auth.js`, `login`, `register`
**Description**: Відсутні перевірки формату email і складності пароля.
**AI Comment**: "Input validation потрібна для мінімізації edge-case багів і зменшення поверхні атак." 
**My Assessment**: Погоджуюсь.
**Fix Applied**: так

**Code Before:**
```js
async function register(email, password, name) {
  // будь-які значення приймаються
}
```

**Code After:**
```js
if (!isValidEmail(email) || !isStrongPassword(password) || typeof name !== 'string' || name.trim().length < 2) {
  return false;
}
```
