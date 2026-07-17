const request = require('supertest');
const app = require('../app');
const { Clinic, sequelize } = require('../models');
const jwt = require('jsonwebtoken');

describe('Clinic APIs', () => {
  let authToken;
  let testClinic;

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

    it('should fail if name is empty string', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: '',
          default_appointment_duration: 30
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail if name exceeds 255 characters', async () => {
      const longName = 'a'.repeat(256);
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: longName,
          default_appointment_duration: 30
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail if default_appointment_duration is negative', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Clinic',
          default_appointment_duration: -10
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail if map_url is invalid', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Clinic',
          map_url: 'not a valid url',
          default_appointment_duration: 30
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail without authorization token', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .send({
          name: 'Downtown Dental Clinic',
          default_appointment_duration: 30
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid authorization token', async () => {
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', 'Bearer invalid_token')
        .send({
          name: 'Downtown Dental Clinic',
          default_appointment_duration: 30
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail if duplicate clinic name', async () => {
      // Create first clinic
      await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Duplicate Clinic',
          default_appointment_duration: 30
        });

      // Try to create duplicate
      const res = await request(app)
        .post('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Duplicate Clinic',
          default_appointment_duration: 45
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /clinics - List Clinics', () => {
    beforeEach(async () => {
      // Create test clinics
      await Clinic.create({
        name: 'Clinic 1',
        map_url: 'https://maps.google.com/1',
        default_appointment_duration: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
      await Clinic.create({
        name: 'Clinic 2',
        map_url: 'https://maps.google.com/2',
        default_appointment_duration: 45,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should get all clinics', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.data).toHaveLength(2);
    });

    it('should get clinics with pagination', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics?page=1&limit=1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.data).toHaveLength(1);
      expect(res.body.data.pagination.page).toBe(1);
      expect(res.body.data.pagination.limit).toBe(1);
    });

    it('should search clinics by name', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics?search=Clinic 1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should fail without authorization', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /clinics/:clinicId - Get Clinic Details', () => {
    beforeEach(async () => {
      testClinic = await Clinic.create({
        name: 'Test Clinic',
        map_url: 'https://maps.google.com/test',
        default_appointment_duration: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should get clinic by ID', async () => {
      const res = await request(app)
        .get(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.clinic_id).toBe(testClinic.clinic_id);
      expect(res.body.data.name).toBe('Test Clinic');
    });

    it('should fail with non-existent clinic ID', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid clinic ID format', async () => {
      const res = await request(app)
        .get('/backend/api/v1/clinics/invalid_id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /clinics/:clinicId - Update Clinic', () => {
    beforeEach(async () => {
      testClinic = await Clinic.create({
        name: 'Original Clinic',
        map_url: 'https://maps.google.com/original',
        default_appointment_duration: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should update clinic name', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Clinic'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Updated Clinic');
    });

    it('should update clinic map_url', async () => {
      const newUrl = 'https://maps.google.com/updated';
      const res = await request(app)
        .put(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          map_url: newUrl
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.map_url).toBe(newUrl);
    });

    it('should update clinic default_appointment_duration', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          default_appointment_duration: 60
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.default_appointment_duration).toBe(60);
    });

    it('should update all fields', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'New Clinic',
          map_url: 'https://maps.google.com/new',
          default_appointment_duration: 45
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('New Clinic');
      expect(res.body.data.map_url).toBe('https://maps.google.com/new');
      expect(res.body.data.default_appointment_duration).toBe(45);
    });

    it('should fail with non-existent clinic ID', async () => {
      const res = await request(app)
        .put('/backend/api/v1/clinics/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'New Name'
        });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should fail with no fields to update', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid map_url', async () => {
      const res = await request(app)
        .put(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          map_url: 'not a valid url'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /clinics/:clinicId - Delete Clinic', () => {
    beforeEach(async () => {
      testClinic = await Clinic.create({
        name: 'Clinic to Delete',
        map_url: 'https://maps.google.com/delete',
        default_appointment_duration: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      });
    });

    it('should delete clinic successfully', async () => {
      const res = await request(app)
        .delete(`/backend/api/v1/clinics/${testClinic.clinic_id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Clinic deleted successfully');

      // Verify clinic is deleted
      const deleted = await Clinic.findByPk(testClinic.clinic_id);
      expect(deleted).toBeNull();
    });

    it('should fail with non-existent clinic ID', async () => {
      const res = await request(app)
        .delete('/backend/api/v1/clinics/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid clinic ID format', async () => {
      const res = await request(app)
        .delete('/backend/api/v1/clinics/invalid_id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail without authorization', async () => {
      const res = await request(app)
        .delete(`/backend/api/v1/clinics/${testClinic.clinic_id}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});