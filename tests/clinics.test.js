const request = require('supertest');
const app = require('../app');
const {
  Clinic,
  staff: Staff,
  staff_clinic_map: StaffClinicMap,
  sequelize
} = require('../models');
const jwt = require('jsonwebtoken');

describe('Clinic APIs', () => {
  let authToken;
  let testClinic;
  let testStaff;

  // Setup: Create test token and test data
  beforeAll(async () => {
    const { config } = require("../config/nodeConfig");

    // Create test staff
    testStaff = await Staff.create({
      staff_id: 999,
      name: 'Test Staff',
      email: 'test@example.com',
      phone_number: '1234567890',
      address: 'Test Address',
      role_id: 1,
      is_active: true,
      created_on: Date.now(),
      updated_on: Date.now()
    }).catch(() => null); // In case it already exists

    // Create auth token with staff_id
    authToken = jwt.sign(
      {
        staff_id: 999,
        email: "test@example.com"
      },
      config().JWT_KEY,
      {
        expiresIn: "24h"
      }
    );
  });

  // Cleanup: Clear clinics table after each test
  afterEach(async () => {
    await Clinic.destroy({ where: {} });
  });

  // Close database connection
  afterAll(async () => {
    await sequelize.close();
  });

  describe('POST /clinics - Create Clinic', () => {
    it('should create a clinic successfully', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Downtown Dental Clinic',
          map_url: 'https://maps.google.com/place',
          default_appointment_duration: 30
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Clinic created successfully');
      expect(res.body.data).toHaveProperty('clinic_id');
      expect(res.body.data.name).toBe('Downtown Dental Clinic');
      expect(res.body.data.default_appointment_duration).toBe(30);
    });

    it('should create a clinic with default appointment duration', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Simple Clinic'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.default_appointment_duration).toBe(30);
    });

    it('should fail if name is missing', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          default_appointment_duration: 30
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail if duplicate clinic name', async () => {
      // First create a clinic
      await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Duplicate Test Clinic'
        });

      // Try to create with same name
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Duplicate Test Clinic'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /clinics/:clinic_id - Get Clinic by ID', () => {
    let createdClinic;

    beforeEach(async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Clinic for GET'
        });
      createdClinic = res.body.data;
    });

    it('should get clinic by ID', async () => {
      const res = await request(app)
        .get(`/backend/api/v1/clinics/${createdClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.clinic_id).toBe(createdClinic.clinic_id);
      expect(res.body.data.name).toBe('Test Clinic for GET');
    });

    it('should return 404 for non-existent clinic', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /clinics - Get All Clinics', () => {
    beforeEach(async () => {
      // Create multiple test clinics
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/backend/api/v1/clinics')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            name: `Clinic ${i + 1}`
          });
      }
    });

    it('should get all clinics with pagination', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics?page=1&limit=10')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.data)).toBe(true);
      expect(res.body.data.pagination).toHaveProperty('total');
    });

    it('should search clinics by name', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics?search=Clinic%201')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('PUT /clinics/:clinic_id - Update Clinic', () => {
    let createdClinic;

    beforeEach(async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Clinic for Update'
        });
      createdClinic = res.body.data;
    });

    it('should update clinic name', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/clinics/${createdClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Clinic Name'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Updated Clinic Name');
    });

    it('should return 404 for non-existent clinic', async () => {
      const res = await request(app)
        .put('/backend/api/v1/clinics/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Name'
        });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /clinics/:clinic_id - Delete Clinic', () => {
    let createdClinic;

    beforeEach(async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Clinic for Delete'
        });
      createdClinic = res.body.data;
    });

    it('should delete clinic', async () => {
      const res = await request(app)
        .delete(`/backend/api/v1/clinics/${createdClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 404 for non-existent clinic', async () => {
      const res = await request(app)
        .delete('/backend/api/v1/clinics/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
