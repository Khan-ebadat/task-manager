import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

const validTask = (overrides = {}) => ({
  title: 'Test Task',
  description: 'A task for testing',
  status: 'Pending',
  priority: 'Medium',
  dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  ...overrides,
});

let currentUser;
let auth;

beforeEach(async () => {
  currentUser = await User.create({
    name: 'Task Owner',
    email: 'owner@example.com',
    password: 'password123',
  });

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'owner@example.com', password: 'password123' });

  auth = { Authorization: `Bearer ${loginRes.body.data.token}` };
});

describe('Task API', () => {
  it('requires authentication for task routes', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  describe('POST /api/tasks', () => {
    it('creates a task with valid data', async () => {
      const res = await request(app).post('/api/tasks').set(auth).send(validTask());
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Test Task');
      expect(res.body.data.status).toBe('Pending');
      expect(res.body.data.priority).toBe('Medium');
      expect(res.body.data._id).toBeDefined();
      expect(res.body.data.user).toBe(currentUser._id.toString());
    });

    it('rejects missing title', async () => {
      const res = await request(app).post('/api/tasks').set(auth).send(validTask({ title: '' }));
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid status', async () => {
      const res = await request(app).post('/api/tasks').set(auth).send(validTask({ status: 'Done' }));
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid priority', async () => {
      const res = await request(app).post('/api/tasks').set(auth).send(validTask({ priority: 'Urgent' }));
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid due date', async () => {
      const res = await request(app).post('/api/tasks').set(auth).send(validTask({ dueDate: 'not-a-date' }));
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects missing due date', async () => {
      const payload = validTask();
      delete payload.dueDate;
      const res = await request(app).post('/api/tasks').set(auth).send(payload);
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      await Task.insertMany([
        validTask({ user: currentUser._id, title: 'Write docs', status: 'Pending', priority: 'Low', dueDate: new Date('2026-04-10') }),
        validTask({ user: currentUser._id, title: 'Fix bug', status: 'In Progress', priority: 'High', dueDate: new Date('2026-04-05') }),
        validTask({ user: currentUser._id, title: 'Deploy app', status: 'Completed', priority: 'High', dueDate: new Date('2026-04-01') }),
      ]);
    });

    it('returns all tasks for the current user', async () => {
      const res = await request(app).get('/api/tasks').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.total).toBe(3);
      expect(res.body.data).toHaveLength(3);
    });

    it('does not return tasks that belong to another user', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123',
      });
      await Task.create(validTask({ user: otherUser._id, title: 'Someone else task' }));

      const res = await request(app).get('/api/tasks').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(3);
      expect(res.body.data.some((t) => t.title === 'Someone else task')).toBe(false);
    });

    it('filters by status', async () => {
      const res = await request(app).get('/api/tasks?status=Pending').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.data[0].status).toBe('Pending');
    });

    it('filters by priority', async () => {
      const res = await request(app).get('/api/tasks?priority=High').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(2);
    });

    it('searches by title', async () => {
      const res = await request(app).get('/api/tasks?search=bug').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.data[0].title).toBe('Fix bug');
    });

    it('sorts by dueDate ascending by default', async () => {
      const res = await request(app).get('/api/tasks').set(auth);
      expect(res.status).toBe(200);
      const titles = res.body.data.map((t) => t.title);
      expect(titles[0]).toBe('Deploy app');
    });

    it('sorts by dueDate descending', async () => {
      const res = await request(app).get('/api/tasks?sortOrder=desc').set(auth);
      expect(res.status).toBe(200);
      const titles = res.body.data.map((t) => t.title);
      expect(titles[0]).toBe('Write docs');
    });

    it('rejects invalid status filter', async () => {
      const res = await request(app).get('/api/tasks?status=Bad').set(auth);
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('returns a task by id', async () => {
      const created = await Task.create(validTask({ user: currentUser._id, title: 'Single Task' }));
      const res = await request(app).get(`/api/tasks/${created._id}`).set(auth);
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Single Task');
    });

    it('returns 404 for non-existing task', async () => {
      const id = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/tasks/${id}`).set(auth);
      expect(res.status).toBe(404);
    });

    it('returns 404 for another user task', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other2@example.com',
        password: 'password123',
      });
      const created = await Task.create(validTask({ user: otherUser._id, title: 'Private task' }));

      const res = await request(app).get(`/api/tasks/${created._id}`).set(auth);
      expect(res.status).toBe(404);
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).get('/api/tasks/not-an-id').set(auth);
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('updates a task', async () => {
      const created = await Task.create(validTask({ user: currentUser._id, title: 'Old title' }));
      const res = await request(app)
        .put(`/api/tasks/${created._id}`)
        .set(auth)
        .send({ title: 'New title', status: 'In Progress' });
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('New title');
      expect(res.body.data.status).toBe('In Progress');
    });

    it('returns 404 when updating non-existing task', async () => {
      const id = new mongoose.Types.ObjectId();
      const res = await request(app).put(`/api/tasks/${id}`).set(auth).send({ title: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('cannot update another user task', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other3@example.com',
        password: 'password123',
      });
      const created = await Task.create(validTask({ user: otherUser._id, title: 'Keep me' }));

      const res = await request(app)
        .put(`/api/tasks/${created._id}`)
        .set(auth)
        .send({ title: 'Hijacked' });
      expect(res.status).toBe(404);

      const untouched = await Task.findById(created._id);
      expect(untouched.title).toBe('Keep me');
    });

    it('rejects invalid update data', async () => {
      const created = await Task.create(validTask({ user: currentUser._id }));
      const res = await request(app)
        .put(`/api/tasks/${created._id}`)
        .set(auth)
        .send({ status: 'Nope' });
      expect(res.status).toBe(400);
    });

    it('rejects invalid id', async () => {
      const res = await request(app).put('/api/tasks/bad-id').set(auth).send({ title: 'x' });
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes a task', async () => {
      const created = await Task.create(validTask({ user: currentUser._id }));
      const res = await request(app).delete(`/api/tasks/${created._id}`).set(auth);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      const found = await Task.findById(created._id);
      expect(found).toBeNull();
    });

    it('returns 404 for non-existing task', async () => {
      const id = new mongoose.Types.ObjectId();
      const res = await request(app).delete(`/api/tasks/${id}`).set(auth);
      expect(res.status).toBe(404);
    });

    it('cannot delete another user task', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other4@example.com',
        password: 'password123',
      });
      const created = await Task.create(validTask({ user: otherUser._id }));

      const res = await request(app).delete(`/api/tasks/${created._id}`).set(auth);
      expect(res.status).toBe(404);
      expect(await Task.findById(created._id)).not.toBeNull();
    });

    it('returns 400 for invalid id', async () => {
      const res = await request(app).delete('/api/tasks/bad-id').set(auth);
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/tasks/stats/summary', () => {
    it('returns task stats', async () => {
      await Task.insertMany([
        validTask({ user: currentUser._id, status: 'Pending' }),
        validTask({ user: currentUser._id, status: 'In Progress' }),
        validTask({ user: currentUser._id, status: 'Completed' }),
      ]);
      const res = await request(app).get('/api/tasks/stats/summary').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.data.total).toBe(3);
      expect(res.body.data.pending).toBe(1);
      expect(res.body.data.inProgress).toBe(1);
      expect(res.body.data.completed).toBe(1);
    });

    it('only counts the current user tasks', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other5@example.com',
        password: 'password123',
      });
      await Task.create(validTask({ user: otherUser._id, status: 'Pending' }));

      const res = await request(app).get('/api/tasks/stats/summary').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.data.total).toBe(0);
    });
  });

  describe('GET /api/health', () => {
    it('returns health status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });
});
