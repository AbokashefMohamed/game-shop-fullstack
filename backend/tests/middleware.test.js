const express = require('express');
const request = require('supertest');
const { notFound, errorHandler } = require('../middlewares/error');
const { admin } = require('../middlewares/auth');
const generateToken = require('../utils/generateToken');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret';

// Small Express app with the real middlewares, so no database is needed
const buildApp = () => {
  const app = express();
  app.use((req, res, next) => {
    req.user = req.headers['x-role'] ? { role: req.headers['x-role'] } : undefined;
    next();
  });
  app.get('/admin-only', admin, (req, res) => res.json({ ok: true }));
  app.use(notFound);
  app.use(errorHandler);
  return app;
};

describe('error middleware', () => {
  test('unknown route returns a 404 JSON error', async () => {
    const res = await request(buildApp()).get('/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.message).toContain('Not Found - /does-not-exist');
  });

  test('stack trace is hidden in production', async () => {
    process.env.NODE_ENV = 'production';
    const res = await request(buildApp()).get('/nope');
    process.env.NODE_ENV = 'test';
    expect(res.body.stack).toBeNull();
  });
});

describe('admin middleware', () => {
  test('rejects a non-admin user with 403', async () => {
    const res = await request(buildApp()).get('/admin-only').set('x-role', 'user');
    expect(res.status).toBe(403);
  });

  test('lets an admin through', async () => {
    const res = await request(buildApp()).get('/admin-only').set('x-role', 'admin');
    expect(res.status).toBe(200);
  });
});

describe('generateToken', () => {
  test('creates a JWT containing id and role', () => {
    const decoded = jwt.verify(generateToken('abc123', 'admin'), process.env.JWT_SECRET);
    expect(decoded).toMatchObject({ id: 'abc123', role: 'admin' });
  });
});
