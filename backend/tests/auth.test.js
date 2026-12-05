import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';

const newUser = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  password: 'secret123',
};

const register = (payload = newUser) => request(app).post('/api/auth/register').send(payload);

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('creates an account and returns a token without the password', async () => {
      const res = await register();

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.email).toBe('jane@example.com');
      expect(res.body.data.user.name).toBe('Jane Doe');
      expect(res.body.data.user.password).toBeUndefined();
      expect(res.body.data.user._id).toBeDefined();

      const stored = await User.findOne({ email: 'jane@example.com' }).select('+password');
      expect(stored.password).not.toBe('secret123');
    });

    it('rejects a duplicate email', async () => {
      await register();
      const res = await register();

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('normalizes the email to lowercase', async () => {
      const res = await register({ ...newUser, email: 'JANE@EXAMPLE.COM' });

      expect(res.status).toBe(201);
      expect(res.body.data.user.email).toBe('jane@example.com');
    });

    it('rejects an invalid email', async () => {
      const res = await register({ ...newUser, email: 'not-an-email' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects a short password', async () => {
      const res = await register({ ...newUser, password: '123' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects a missing name', async () => {
      const res = await register({ ...newUser, name: '' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await register();
    });

    it('logs in with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'jane@example.com', password: 'secret123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.email).toBe('jane@example.com');
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('rejects a wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'jane@example.com', password: 'wrong-password' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects an unknown email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'secret123' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('requires both email and password', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'jane@example.com' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/forgot-password', () => {
    it('creates a reset token and returns the link when email is not configured', async () => {
      await register();

      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'jane@example.com' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.resetToken).toEqual(expect.any(String));
      expect(res.body.data.resetUrl).toContain('/reset-password/');

      const stored = await User.findOne({ email: 'jane@example.com' }).select(
        '+resetPasswordToken +resetPasswordExpire'
      );
      expect(stored.resetPasswordToken).toBe(User.hashResetToken(res.body.data.resetToken));
      expect(stored.resetPasswordExpire.getTime()).toBeGreaterThan(Date.now());
    });

    it('does not reveal whether an account exists', async () => {
      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'missing@example.com' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeUndefined();
    });

    it('rejects a missing email', async () => {
      const res = await request(app).post('/api/auth/forgot-password').send({});
      expect(res.status).toBe(400);
    });

    it('rejects an invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'not-an-email' });
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/auth/reset-password/:token', () => {
    let resetToken;

    beforeEach(async () => {
      await register();
      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'jane@example.com' });
      resetToken = res.body.data.resetToken;
    });

    it('resets the password, logs the user in, and invalidates the token', async () => {
      const res = await request(app)
        .put(`/api/auth/reset-password/${resetToken}`)
        .send({ password: 'newSecret123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.password).toBeUndefined();

      const oldLogin = await request(app)
        .post('/api/auth/login')
        .send({ email: 'jane@example.com', password: 'secret123' });
      expect(oldLogin.status).toBe(401);

      const newLogin = await request(app)
        .post('/api/auth/login')
        .send({ email: 'jane@example.com', password: 'newSecret123' });
      expect(newLogin.status).toBe(200);

      const reuse = await request(app)
        .put(`/api/auth/reset-password/${resetToken}`)
        .send({ password: 'anotherSecret123' });
      expect(reuse.status).toBe(400);
    });

    it('rejects an invalid token', async () => {
      const res = await request(app)
        .put('/api/auth/reset-password/not-a-real-token')
        .send({ password: 'newSecret123' });

      expect(res.status).toBe(400);
    });

    it('rejects an expired token', async () => {
      await User.updateOne(
        { email: 'jane@example.com' },
        { resetPasswordExpire: new Date(Date.now() - 60 * 1000) }
      );

      const res = await request(app)
        .put(`/api/auth/reset-password/${resetToken}`)
        .send({ password: 'newSecret123' });

      expect(res.status).toBe(400);
    });

    it('rejects a short password', async () => {
      const res = await request(app)
        .put(`/api/auth/reset-password/${resetToken}`)
        .send({ password: '123' });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns the logged in user', async () => {
      const registered = await register();

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${registered.body.data.token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe('jane@example.com');
    });

    it('rejects a request without a token', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects an invalid token', async () => {
      const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
