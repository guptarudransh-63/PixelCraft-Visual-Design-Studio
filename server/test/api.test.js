import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Project } from '../src/models/Project.js';
import { Template } from '../src/models/Template.js';
import { seedTemplates } from '../src/seeds/templates.js';

describe('PixelCraft Backend API Test Suite', () => {
  let authCookie;
  let testUserId;
  let createdProjectId;
  let testTemplateId;

  beforeAll(async () => {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pixelcraft_test';
    await mongoose.connect(mongoUri);

    // Clean test db
    await User.deleteMany({ email: 'testdesigner@pixelcraft.dev' });
    await Project.deleteMany({});
    await Template.deleteMany({});
    const inserted = await Template.insertMany(seedTemplates);
    testTemplateId = inserted[0]._id.toString();
  });

  afterAll(async () => {
    await User.deleteMany({ email: 'testdesigner@pixelcraft.dev' });
    await Project.deleteMany({});
    await Template.deleteMany({});
    await mongoose.disconnect();
  });

  it('GET /api/v1/health should return ok status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('PixelCraft API');
  });

  it('POST /api/v1/auth/register should register a user and set cookie', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Test Designer',
      email: 'testdesigner@pixelcraft.dev',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('testdesigner@pixelcraft.dev');
    expect(res.headers['set-cookie']).toBeDefined();

    authCookie = res.headers['set-cookie'][0];
    testUserId = res.body.user.id;
  });

  it('GET /api/v1/auth/me should return current user profile with cookie', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', authCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.name).toBe('Test Designer');
  });

  it('GET /api/v1/templates should list available design templates', async () => {
    const res = await request(app).get('/api/v1/templates');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.templates.length).toBeGreaterThan(0);
  });

  it('POST /api/v1/projects should create a new design project', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Cookie', authCookie)
      .send({
        title: 'My First Campaign',
        width: 1080,
        height: 1080,
        category: 'instagram-post',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.project.title).toBe('My First Campaign');
    expect(res.body.project.pages.length).toBe(1);

    createdProjectId = res.body.project._id;
  });

  it('PUT /api/v1/projects/:id should update project canvas and increment version', async () => {
    const res = await request(app)
      .put(`/api/v1/projects/${createdProjectId}`)
      .set('Cookie', authCookie)
      .send({
        title: 'Updated Campaign 2026',
        pages: [
          {
            id: 'page-1',
            name: 'Main Page',
            background: { type: 'color', value: '#101010', opacity: 1 },
            canvasJSON: {
              version: '5.3.0',
              objects: [
                { type: 'rect', width: 200, height: 200, fill: '#ff0000' }
              ],
            },
            order: 0,
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.project.title).toBe('Updated Campaign 2026');
    expect(res.body.project.version).toBe(2);
    expect(res.body.project.pages[0].background.value).toBe('#101010');
  });

  it('POST /api/v1/projects/:id/duplicate should duplicate project with (Copy)', async () => {
    const res = await request(app)
      .post(`/api/v1/projects/${createdProjectId}/duplicate`)
      .set('Cookie', authCookie);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.project.title).toContain('(Copy)');
    expect(res.body.project._id).not.toBe(createdProjectId);
  });

  it('POST /api/v1/templates/:id/use should instantiate an editable project from template', async () => {
    const res = await request(app)
      .post(`/api/v1/templates/${testTemplateId}/use`)
      .set('Cookie', authCookie);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.project.pages.length).toBeGreaterThan(0);
    expect(res.body.project.owner).toBe(testUserId);
  });

  it('DELETE /api/v1/projects/:id should delete project', async () => {
    const res = await request(app)
      .delete(`/api/v1/projects/${createdProjectId}`)
      .set('Cookie', authCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
