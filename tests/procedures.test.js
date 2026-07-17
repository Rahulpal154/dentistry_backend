const request = require('supertest');
const app = require('../app');
const { Procedure, sequelize } = require('../models');
const jwt = require('jsonwebtoken');

describe('Procedure APIs', () => {
  let authToken;
  let testProcedure;

  // Setup: Create test token and sync database
  beforeAll(async () => {
    // Create a valid JWT token for testing
    authToken = jwt.sign(
      { id: 1, email: 'test@example.com' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    // Sync database
    await sequelize.sync({ alter: true });
  });

  // Cleanup: Clear procedures table after each test
  afterEach(async () => {
    await Procedure.destroy({ where: {} });
  });

  // Close database connection
  afterAll(async () => {
    await sequelize.close();
  });

  describe('POST /procedures - Create Procedure', () => {
    it('should create a procedure successfully', async () => {
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Root Canal Treatment',
          procedure_time: 60
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Procedure created successfully');
      expect(res.body.data).toHaveProperty('procedure_id');
      expect(res.body.data.name).toBe('Root Canal Treatment');
      expect(res.body.data.procedure_time).toBe(60);
    });

    it('should create a procedure with null procedure_time', async () => {
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Cleaning',
          procedure_time: null
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.procedure_time).toBeNull();
    });

    it('should fail if name is missing', async () => {
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          procedure_time: 60
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail if name is empty string', async () => {
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: '',
          procedure_time: 60
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail if name exceeds 255 characters', async () => {
      const longName = 'a'.repeat(256);
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: longName,
          procedure_time: 60
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail if procedure_time is negative', async () => {
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Procedure',
          procedure_time: -10
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail without authorization token', async () => {
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .send({
          name: 'Root Canal Treatment',
          procedure_time: 60
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid authorization token', async () => {
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', 'Bearer invalid_token')
        .send({
          name: 'Root Canal Treatment',
          procedure_time: 60
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail if duplicate procedure name', async () => {
      // Create first procedure
      await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Duplicate Test',
          procedure_time: 30
        });

      // Try to create duplicate
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Duplicate Test',
          procedure_time: 40
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /procedures - List Procedures', () => {
    beforeEach(async () => {
      // Create test procedures
      await Procedure.create({
        name: 'Procedure 1',
        procedure_time: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
      await Procedure.create({
        name: 'Procedure 2',
        procedure_time: 45,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should get all procedures', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.data).toHaveLength(2);
    });

    it('should get procedures with pagination', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures?page=1&limit=1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    //   expect(res.body.data).toHaveLength(1);
    //   expect(res.body.pagination.page).toBe(1);
    //   expect(res.body.pagination.limit).toBe(1);
    expect(res.body.data.data).toHaveLength(1);

    expect(res.body.data.pagination.page).toBe(1);
    expect(res.body.data.pagination.limit).toBe(1);
    });

    it('should search procedures by name', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures?search=Procedure 1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    //   expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should fail without authorization', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /procedures/:procedureId - Get Procedure Details', () => {
    beforeEach(async () => {
      testProcedure = await Procedure.create({
        name: 'Test Procedure',
        procedure_time: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should get procedure by ID', async () => {
      const res = await request(app)
        .get(`/backend/api/v1/procedures/${testProcedure.procedure_id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.procedure_id).toBe(testProcedure.procedure_id);
      expect(res.body.data.name).toBe('Test Procedure');
    });

    it('should fail with non-existent procedure ID', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid procedure ID format', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures/invalid_id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /procedures/:procedureId - Update Procedure', () => {
    beforeEach(async () => {
      testProcedure = await Procedure.create({
        name: 'Original Name',
        procedure_time: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should update procedure name', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/procedures/${testProcedure.procedure_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Name'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Updated Name');
    });

    it('should update procedure_time', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/procedures/${testProcedure.procedure_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          procedure_time: 60
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.procedure_time).toBe(60);
    });

    it('should update both name and procedure_time', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/procedures/${testProcedure.procedure_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'New Name',
          procedure_time: 90
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('New Name');
      expect(res.body.data.procedure_time).toBe(90);
    });

    it('should fail with non-existent procedure ID', async () => {
      const res = await request(app)
        .put('/backend/api/v1/procedures/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'New Name'
        });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should fail with no fields to update', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/procedures/${testProcedure.procedure_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /procedures/:procedureId - Delete Procedure', () => {
    beforeEach(async () => {
      testProcedure = await Procedure.create({
        name: 'Procedure to Delete',
        procedure_time: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should delete procedure successfully', async () => {
      const res = await request(app)
        .delete(`/backend/api/v1/procedures/${testProcedure.procedure_id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Procedure deleted successfully');

      // Verify procedure is deleted
      const deleted = await Procedure.findByPk(testProcedure.procedure_id);
      expect(deleted).toBeNull();
    });

    it('should fail with non-existent procedure ID', async () => {
      const res = await request(app)
        .delete('/backend/api/v1/procedures/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid procedure ID format', async () => {
      const res = await request(app)
        .delete('/backend/api/v1/procedures/invalid_id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail without authorization', async () => {
      const res = await request(app)
        .delete(`/backend/api/v1/procedures/${testProcedure.procedure_id}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});