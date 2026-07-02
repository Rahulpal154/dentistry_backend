'use strict';

// Whitelist of master/seeder tables exposed via the generic master-data API.
// Add an entry here whenever a new master table should be fetchable by the frontend.
const MASTER_CONFIG = {
    role: { model: 'role_master', order: 'role_id' },
    relationship: { model: 'relationship_master', order: 'relationship_id' },
    appointmentStatus: { model: 'appointment_status_master', order: 'status_id' }
};

module.exports = MASTER_CONFIG;
