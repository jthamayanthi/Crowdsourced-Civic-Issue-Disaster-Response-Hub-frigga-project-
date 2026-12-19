const request = require('supertest');
const app = require('../app');
const db = require('./setup');
const { registerUser } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe('Auth API', () => {
  it('registers a user and returns a token without exposing the password', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Asha', email: 'asha@test.com', password: 'Passw0rd1' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.role).toBe('user');
  });

  it('ignores a client-supplied role (no privilege escalation)', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Eve', email: 'eve@test.com', password: 'Passw0rd1', role: 'admin' });
    expect(res.body.user.role).toBe('user');
  });

  it('rejects weak passwords and bad emails with field details', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects duplicate emails with 409', async () => {
    const { body } = await registerUser({ email: 'dup@test.com' });
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(409);
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    const { body } = await registerUser({ email: 'login@test.com' });
    const ok = await request(app).post('/api/auth/login').send({ email: body.email, password: body.password });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login').send({ email: body.email, password: 'wrongpass1' });
    expect(bad.status).toBe(401);
  });

  it('protects /me', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const { token } = await registerUser();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
