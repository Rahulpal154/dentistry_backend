-- Dentistry Management System Database Dump
-- Generated for production deployment
-- Compatible with MySQL 5.7+ and MySQL 8.0+
-- Character Set: utf8mb4
-- Collation: utf8mb4_unicode_ci

-- Drop existing database if it exists
DROP DATABASE IF EXISTS dentistry;

-- Create new database
CREATE DATABASE dentistry 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE dentistry;

-- Disable foreign key checks during table creation
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================================
-- MASTER TABLES
-- ============================================================================

-- Appointment Status Master Table
CREATE TABLE appointment_status_master (
  status_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  created_on BIGINT NOT NULL,
  KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Relationship Master Table (for emergency contacts)
CREATE TABLE relationship_master (
  relationship_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  created_on BIGINT NOT NULL,
  KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Role Master Table (for staff roles)
CREATE TABLE role_master (
  role_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  created_on BIGINT NOT NULL,
  KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Procedures Table (Dental procedures/treatments)
CREATE TABLE procedures (
  procedure_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  procedure_time INT COMMENT 'Duration in minutes — NULL means use clinic default from clinic_settings',
  created_on BIGINT NOT NULL,
  updated_on BIGINT NOT NULL,
  KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Clinics Table
CREATE TABLE clinics (
  clinic_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  map_url VARCHAR(255),
  default_appointment_duration INT NOT NULL DEFAULT 30 COMMENT 'Default appointment duration in minutes',
  created_on BIGINT NOT NULL,
  updated_on BIGINT NOT NULL,
  KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff Table
CREATE TABLE staff (
  staff_id INT PRIMARY KEY AUTO_INCREMENT,
  role_id INT NOT NULL,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255),
  gender ENUM('male', 'female', 'prefer_not_to_say'),
  phone_number VARCHAR(255) NOT NULL,
  created_on BIGINT NOT NULL,
  updated_on BIGINT NOT NULL,
  KEY idx_role_id (role_id),
  KEY idx_phone (phone_number),
  CONSTRAINT fk_staff_role_id FOREIGN KEY (role_id) REFERENCES role_master(role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff Credentials Table
CREATE TABLE staff_credentials (
  auth_id INT PRIMARY KEY AUTO_INCREMENT,
  staff_id INT NOT NULL,
  firebase_uid VARCHAR(255) UNIQUE,
  is_verified BOOLEAN NOT NULL DEFAULT 0 COMMENT 'For future signup/login feature',
  created_on BIGINT NOT NULL,
  updated_on BIGINT NOT NULL,
  KEY idx_staff_id (staff_id),
  KEY idx_firebase_uid (firebase_uid),
  CONSTRAINT fk_staff_credentials_staff_id FOREIGN KEY (staff_id) REFERENCES staff(staff_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff Clinic Mapping
CREATE TABLE staff_clinic_map (
  id INT PRIMARY KEY AUTO_INCREMENT,
  staff_id INT NOT NULL,
  clinic_id INT NOT NULL,
  assigned_on BIGINT NOT NULL,
  removed_on BIGINT COMMENT 'NULL means currently active',
  KEY idx_staff_id (staff_id),
  KEY idx_clinic_id (clinic_id),
  CONSTRAINT fk_staff_clinic_map_staff_id FOREIGN KEY (staff_id) REFERENCES staff(staff_id) ON DELETE CASCADE,
  CONSTRAINT fk_staff_clinic_map_clinic_id FOREIGN KEY (clinic_id) REFERENCES clinics(clinic_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Patients Table
CREATE TABLE patients (
  patient_id INT PRIMARY KEY AUTO_INCREMENT,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255),
  gender ENUM('male', 'female', 'prefer_not_to_say'),
  phone_number VARCHAR(255) COMMENT 'NULL for patients under 18',
  dob BIGINT COMMENT 'Date of birth as Unix epoch',
  emergency_contact_name VARCHAR(255),
  emergency_contact_relation_id INT,
  emergency_contact_phone_number VARCHAR(255),
  created_on BIGINT NOT NULL,
  updated_on BIGINT NOT NULL,
  created_by INT NOT NULL,
  updated_by INT NOT NULL,
  KEY idx_first_name (first_name),
  KEY idx_phone (phone_number),
  KEY idx_created_by (created_by),
  KEY idx_updated_by (updated_by),
  KEY idx_emergency_contact_relation_id (emergency_contact_relation_id),
  CONSTRAINT fk_patients_emergency_contact_relation_id FOREIGN KEY (emergency_contact_relation_id) REFERENCES relationship_master(relationship_id),
  CONSTRAINT fk_patients_created_by FOREIGN KEY (created_by) REFERENCES staff(staff_id),
  CONSTRAINT fk_patients_updated_by FOREIGN KEY (updated_by) REFERENCES staff(staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Appointments Table
CREATE TABLE appointments (
  appointment_id INT PRIMARY KEY AUTO_INCREMENT,
  doctor_id INT NOT NULL,
  patient_id INT NOT NULL,
  procedure_id INT NOT NULL,
  clinic_id INT NOT NULL,
  status_id INT NOT NULL,
  scheduled_start BIGINT NOT NULL,
  scheduled_end BIGINT NOT NULL,
  notif_24h_sent BOOLEAN NOT NULL DEFAULT 0 COMMENT 'True once the 24-hour WhatsApp reminder has been sent',
  notif_2h_sent BOOLEAN NOT NULL DEFAULT 0 COMMENT 'True once the 2-hour WhatsApp reminder has been sent',
  created_on BIGINT NOT NULL,
  updated_on BIGINT NOT NULL,
  created_by INT NOT NULL,
  updated_by INT NOT NULL,
  KEY idx_doctor_id (doctor_id),
  KEY idx_patient_id (patient_id),
  KEY idx_procedure_id (procedure_id),
  KEY idx_clinic_id (clinic_id),
  KEY idx_status_id (status_id),
  KEY idx_scheduled_start (scheduled_start),
  KEY idx_created_by (created_by),
  KEY idx_updated_by (updated_by),
  CONSTRAINT fk_appointments_doctor_id FOREIGN KEY (doctor_id) REFERENCES staff(staff_id),
  CONSTRAINT fk_appointments_patient_id FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
  CONSTRAINT fk_appointments_procedure_id FOREIGN KEY (procedure_id) REFERENCES procedures(procedure_id),
  CONSTRAINT fk_appointments_clinic_id FOREIGN KEY (clinic_id) REFERENCES clinics(clinic_id),
  CONSTRAINT fk_appointments_status_id FOREIGN KEY (status_id) REFERENCES appointment_status_master(status_id),
  CONSTRAINT fk_appointments_created_by FOREIGN KEY (created_by) REFERENCES staff(staff_id),
  CONSTRAINT fk_appointments_updated_by FOREIGN KEY (updated_by) REFERENCES staff(staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Appointment Status Log
CREATE TABLE appointment_status_log (
  log_id INT PRIMARY KEY AUTO_INCREMENT,
  appointment_id INT NOT NULL,
  status_id INT NOT NULL,
  updated_by INT NOT NULL,
  updated_on BIGINT NOT NULL,
  KEY idx_appointment_id (appointment_id),
  KEY idx_status_id (status_id),
  KEY idx_updated_by (updated_by),
  CONSTRAINT fk_appointment_status_log_appointment_id FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE,
  CONSTRAINT fk_appointment_status_log_status_id FOREIGN KEY (status_id) REFERENCES appointment_status_master(status_id),
  CONSTRAINT fk_appointment_status_log_updated_by FOREIGN KEY (updated_by) REFERENCES staff(staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff Notes
CREATE TABLE staff_notes (
  note_id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT COMMENT 'References patients.patient_id — NULL if note is about staff themselves',
  source ENUM('staff', 'system') NOT NULL COMMENT 'staff = manually written, system = auto-generated',
  note_type ENUM('text', 'image', 'voice') NOT NULL COMMENT 'Type of note',
  description TEXT COMMENT 'Populated when note_type = text',
  image_url VARCHAR(255) COMMENT 'Populated when note_type = image',
  voice_note_url VARCHAR(255) COMMENT 'Populated when note_type = voice',
  is_deleted BOOLEAN NOT NULL COMMENT 'True if deleted by staff',
  created_by INT COMMENT 'References staff.staff_id — NULL if source = system',
  created_on BIGINT NOT NULL,
  updated_by INT COMMENT 'References staff.staff_id — NULL if source = system',
  updated_on BIGINT NOT NULL,
  KEY idx_patient_id (patient_id),
  KEY idx_source (source),
  KEY idx_note_type (note_type),
  KEY idx_created_by (created_by),
  KEY idx_updated_by (updated_by),
  CONSTRAINT fk_staff_notes_patient_id FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
  CONSTRAINT fk_staff_notes_created_by FOREIGN KEY (created_by) REFERENCES staff(staff_id),
  CONSTRAINT fk_staff_notes_updated_by FOREIGN KEY (updated_by) REFERENCES staff(staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notification Logs
CREATE TABLE notification_logs (
  log_id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT NOT NULL,
  appointment_id INT COMMENT 'References appointments.appointment_id — NULL for non-appointment notifications',
  channel ENUM('whatsapp', 'sms', 'email') NOT NULL COMMENT 'Delivery channel used',
  recipient VARCHAR(255) NOT NULL COMMENT 'Phone number or email the notification was sent to',
  message TEXT NOT NULL COMMENT 'Notification message content',
  status ENUM('pending', 'sent', 'delivered', 'failed') NOT NULL DEFAULT 'pending' COMMENT 'Delivery status',
  created_on BIGINT NOT NULL,
  KEY idx_patient_id (patient_id),
  KEY idx_appointment_id (appointment_id),
  KEY idx_channel (channel),
  KEY idx_status (status),
  KEY idx_created_on (created_on),
  CONSTRAINT fk_notification_logs_patient_id FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
  CONSTRAINT fk_notification_logs_appointment_id FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- INSERT STARTER DATA
-- ============================================================================

-- Insert appointment statuses
INSERT INTO appointment_status_master (name, created_on) VALUES
('scheduled', UNIX_TIMESTAMP() * 1000),
('confirmed', UNIX_TIMESTAMP() * 1000),
('in-progress', UNIX_TIMESTAMP() * 1000),
('completed', UNIX_TIMESTAMP() * 1000),
('cancelled', UNIX_TIMESTAMP() * 1000),
('no-show', UNIX_TIMESTAMP() * 1000);

-- Insert relationship types for emergency contacts
INSERT INTO relationship_master (name, created_on) VALUES
('parent', UNIX_TIMESTAMP() * 1000),
('sibling', UNIX_TIMESTAMP() * 1000),
('spouse', UNIX_TIMESTAMP() * 1000),
('child', UNIX_TIMESTAMP() * 1000),
('friend', UNIX_TIMESTAMP() * 1000),
('other', UNIX_TIMESTAMP() * 1000);

-- Insert staff roles
INSERT INTO role_master (name, created_on) VALUES
('admin', UNIX_TIMESTAMP() * 1000),
('dentist', UNIX_TIMESTAMP() * 1000),
('dental-hygienist', UNIX_TIMESTAMP() * 1000),
('receptionist', UNIX_TIMESTAMP() * 1000),
('assistant', UNIX_TIMESTAMP() * 1000);

-- ============================================================================
-- RE-ENABLE FOREIGN KEY CHECKS
-- ============================================================================

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- COMPLETION MARKER
-- ============================================================================

-- Database setup complete. All tables created successfully with:
-- - InnoDB engine for transaction support
-- - utf8mb4 character set for international text support
-- - Proper foreign key constraints
-- - Strategic indexing for performance
-- - Master data inserted for appointment statuses, relationships, and roles
-- - Unix epoch millisecond timestamps for all temporal data