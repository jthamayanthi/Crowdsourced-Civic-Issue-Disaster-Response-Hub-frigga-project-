const request = require('supertest');
const app = require('../app');
const db = require('./setup');
const { registerUser, makeAdmin, validIssue } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('Issues API', () => {
  it('requires login to create an issue', async () => {
    const res = await request(app).post('/api/issues').send(validIssue());
    expect(res.status).toBe(401);
  });

  it('creates an issue (Create)', async () => {
    const { token } = await registerUser();
    const res = await request(app).post('/api/issues').set(auth(token)).send(validIssue());
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('open');
    expect(res.body.data.reporter.name).toBe('Test User');
  });

  it('validates input (title, category, coordinates)', async () => {
    const { token } = await registerUser();
    const res = await request(app).post('/api/issues').set(auth(token)).send(validIssue({ title: 'abc', category: 'zombies', location: { address: 'x', city: 'C', lat: 999 } }));
    expect(res.status).toBe(400);
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'category', 'location.lat']));
  });

  it('reads one and lists many with filtering, search and pagination (Read)', async () => {
    const { token } = await registerUser();
    await request(app).post('/api/issues').set(auth(token)).send(validIssue());
    await request(app).post('/api/issues').set(auth(token)).send(validIssue({ title: 'Big pothole on avenue', category: 'pothole', severity: 'low' }));
    await request(app).post('/api/issues').set(auth(token)).send(validIssue({ title: 'Fallen tree on lane', category: 'fallen_tree', severity: 'medium' }));

    const all = await request(app).get('/api/issues');
    expect(all.body.pagination.total).toBe(3);

    const floods = await request(app).get('/api/issues?category=flood');
    expect(floods.body.data).toHaveLength(1);

    const sev = await request(app).get('/api/issues?severity=low');
    expect(sev.body.data[0].category).toBe('pothole');

    const search = await request(app).get('/api/issues?q=tree');
    expect(search.body.data).toHaveLength(1);

    const page = await request(app).get('/api/issues?limit=2&page=2');
    expect(page.body.data).toHaveLength(1);
    expect(page.body.pagination.pages).toBe(2);

    const one = await request(app).get(`/api/issues/${all.body.data[0]._id}`);
    expect(one.status).toBe(200);
  });

  it('returns 400 for a malformed id and 404 for a missing one', async () => {
    expect((await request(app).get('/api/issues/not-an-id')).status).toBe(400);
    expect((await request(app).get('/api/issues/64b7f0f0f0f0f0f0f0f0f0f0')).status).toBe(404);
  });

  it('lets the owner update but blocks others and blocks status changes by citizens (Update)', async () => {
    const owner = await registerUser();
    const other = await registerUser();
    const created = await request(app).post('/api/issues').set(auth(owner.token)).send(validIssue());
    const id = created.body.data._id;

    const edit = await request(app).put(`/api/issues/${id}`).set(auth(owner.token)).send({ title: 'Updated flood title' });
    expect(edit.status).toBe(200);
    expect(edit.body.data.title).toBe('Updated flood title');

    expect((await request(app).put(`/api/issues/${id}`).set(auth(other.token)).send({ title: 'Hacked title!' })).status).toBe(403);
    expect((await request(app).put(`/api/issues/${id}`).set(auth(owner.token)).send({ status: 'resolved' })).status).toBe(403);
  });

  it('lets an admin change status', async () => {
    const owner = await registerUser();
    const admin = await makeAdmin();
    const created = await request(app).post('/api/issues').set(auth(owner.token)).send(validIssue());
    const res = await request(app).put(`/api/issues/${created.body.data._id}`).set(auth(admin.token)).send({ status: 'resolved' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('resolved');
  });

  it('toggles an upvote', async () => {
    const owner = await registerUser();
    const voter = await registerUser();
    const created = await request(app).post('/api/issues').set(auth(owner.token)).send(validIssue());
    const id = created.body.data._id;
    const on = await request(app).post(`/api/issues/${id}/upvote`).set(auth(voter.token));
    expect(on.body.data.upvoteCount).toBe(1);
    expect(on.body.data.hasUpvoted).toBe(true);
    const off = await request(app).post(`/api/issues/${id}/upvote`).set(auth(voter.token));
    expect(off.body.data.upvoteCount).toBe(0);
  });

  it('deletes only as owner/admin (Delete)', async () => {
    const owner = await registerUser();
    const other = await registerUser();
    const created = await request(app).post('/api/issues').set(auth(owner.token)).send(validIssue());
    const id = created.body.data._id;
    expect((await request(app).delete(`/api/issues/${id}`).set(auth(other.token))).status).toBe(403);
    expect((await request(app).delete(`/api/issues/${id}`).set(auth(owner.token))).status).toBe(200);
    expect((await request(app).get(`/api/issues/${id}`)).status).toBe(404);
  });
});

describe('Alerts API', () => {
  it('lets only admins create alerts, and anyone read them', async () => {
    const user = await registerUser();
    const admin = await makeAdmin();
    const payload = { title: 'Heavy rain', message: 'Heavy rainfall expected for 24 hours', region: 'Tamil Nadu', severity: 'critical' };

    expect((await request(app).post('/api/alerts').set(auth(user.token)).send(payload)).status).toBe(403);
    const created = await request(app).post('/api/alerts').set(auth(admin.token)).send(payload);
    expect(created.status).toBe(201);

    const list = await request(app).get('/api/alerts');
    expect(list.body.data).toHaveLength(1);

    await request(app).put(`/api/alerts/${created.body.data._id}`).set(auth(admin.token)).send({ active: false });
    expect((await request(app).get('/api/alerts')).body.data).toHaveLength(0);
  });
});
