const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

exports.registerUser = async (overrides = {}) => {
  const body = { name: 'Test User', email: `u${Date.now()}${Math.random()}@test.com`, password: 'Passw0rd1', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  return { token: res.body.token, user: res.body.user, body };
};

exports.makeAdmin = async () => {
  const { token, user } = await exports.registerUser({ name: 'Admin' });
  await User.findByIdAndUpdate(user.id, { role: 'admin' });
  return { token, user };
};

exports.validIssue = (overrides = {}) => ({
  title: 'Flooded street near market',
  description: 'Water is knee deep and blocking traffic.',
  category: 'flood',
  severity: 'high',
  location: { address: 'Market Road', city: 'Chennai', lat: 13.08, lng: 80.27 },
  ...overrides,
});
