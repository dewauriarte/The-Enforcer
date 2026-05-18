import { initializeApp, getApps, applicationDefault, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function loadServiceAccount(): Record<string, unknown> | null {
    const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON;
    if (json) return JSON.parse(json);
    const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
    if (b64) return JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
    return null;
}

export function getAdminApp() {
    if (getApps().length) return getApps()[0]!;
    const storageBucket = process.env.FIREBASE_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
    const sa = loadServiceAccount();
    if (sa) {
        return initializeApp({
            credential: cert(sa as any),
            ...(storageBucket ? { storageBucket } : {}),
        });
    }
    return initializeApp({
        credential: applicationDefault(),
        ...(storageBucket ? { storageBucket } : {}),
    });
}

export function adminAuth() {
    return getAuth(getAdminApp());
}

export function adminDb() {
    return getFirestore(getAdminApp());
}
