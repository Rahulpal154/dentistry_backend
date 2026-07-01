const admin = require('firebase-admin');
const path = require('path');

let firebaseApp;

const getFirebaseApp = () => {
    if (!firebaseApp) {
        const { FIREBASE_KEY_FILE, FIREBASE_PROJECT_ID } = process.env;
        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(path.resolve(FIREBASE_KEY_FILE)),
            projectId: FIREBASE_PROJECT_ID
        });
    }
    return firebaseApp;
};

module.exports = { admin, getFirebaseApp };
