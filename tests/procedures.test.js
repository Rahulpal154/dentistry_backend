const request = require('supertest');
const app = require('../app');
const {
  Procedure,
  Clinic,
  staff: Staff,
  staff_clinic_map: StaffClinicMap,
  sequelize
} = require('../models');
const jwt = require('jsonwebtoken');

describe('Procedure APIs', () => {
  let authToken;
  let testProcedure;
  let testClinic;
  let testStaff;

  // Setup: Create test token, clinic, and staff
  beforeAll(async () => {
    const { config } = require("../config/nodeConfig");

    // Create test clinic
    testClinic = await Clinic.create({
      name: 'Test Clinic for Procedures',
      default_appointment_duration: 30,
      created_on: Date.now(),
      updated_on: Date.now()
    }).catch(() => null);

    // Create test staff
    testStaff = await Staff.create({
      staff_id: 888,
      name: 'Test Staff for Procedures',
      email: 'testproc@example.com',
      phone_number: '9876543210',
      address: 'Test Proc Address',
      role_id: 1,
      is_active: true,
      created_on: Date.now(),
      updated_on: Date.now()
    }).catch(() => null);

    // Create staff-clinic mapping - IMPORTANT for clinic-wise access
    if (testStaff && testClinic) {
      await StaffClinicMap.create({
        staff_id: 888,
        clinic_id: testClinic.clinic_id,
        assigned_on: Date.now(),
        removed_on: null
      }).catch(() => null);
    }

    // Create auth token with staff_id (not id)
    authToken = jwt.sign(
      {
        staff_id: 888,
        email: "testproc@example.com"
      },
      config().JWT_KEY,
      {
        expiresIn: "24h"
      }
    );
  });

  // Cleanup: Clear procedures table after each test
  afterEach(async () => {
    await Procedure.destroy({ where: {} });
  });

  // Close database connection
  afterAll(async () => {
    await Clinic.destroy({ where: {} });
    await StaffClinicMap.destroy({ where: {} });
    await Staff.destroy({ where: {} });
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
      expect(res.body.data).toHaveProperty('clinic_id');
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
      // Validation errors don't have success field, check error/message instead
      expect(res.body.error || res.body.message).toBeDefined();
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
      expect(res.body.error || res.body.message).toBeDefined();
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
      expect(res.body.error || res.body.message).toBeDefined();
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

    it('should fail if duplicate procedure name in same clinic', async () => {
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
      // Create test procedures via API (so clinic_id is set automatically)
      await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Procedure 1',
          procedure_time: 30
        });

      await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Procedure 2',
          procedure_time: 45
        });
    });

    it('should get all procedures for clinic', async () => {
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
      expect(res.body.data.data).toHaveLength(1);
      expect(res.body.data.pagination.page).toBe(1);
      expect(res.body.data.pagination.limit).toBe(1);
    });

    it('should search procedures by name', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures?search=Procedure%201')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should fail without authorization', async () => {
      const res = await request(app)
        .get('/backend/api/v1/procedures');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /procedures/:procedure_id - Get Procedure Details', () => {
    beforeEach(async () => {
      // Create procedure via API
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Procedure',
          procedure_time: 30
        });
      
      testProcedure = res.body.data;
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
      expect(res.body.error || res.body.message).toBeDefined();
    });
  });

  describe('PUT /procedures/:procedure_id - Update Procedure', () => {
    beforeEach(async () => {
      // Create procedure via API
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Original Name',
          procedure_time: 30
        });
      
      testProcedure = res.body.data;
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
      expect(res.body.error || res.body.message).toBeDefined();
    });
  });

  describe('DELETE /procedures/:procedure_id - Delete Procedure', () => {
    beforeEach(async () => {
      // Create procedure via API
      const res = await request(app)
        .post('/backend/api/v1/procedures')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Procedure to Delete',
          procedure_time: 30
        });
      
      testProcedure = res.body.data;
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
      expect(res.body.error || res.body.message).toBeDefined();
    });

    it('should fail without authorization', async () => {
      const res = await request(app)
        .delete(`/backend/api/v1/procedures/${testProcedure.procedure_id}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});