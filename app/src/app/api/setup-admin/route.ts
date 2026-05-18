import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin-server';
import { FieldValue } from 'firebase-admin/firestore';
import { requireAuth } from '@/lib/api/require-auth';

/**
 * API route to promote a user to COMMANDER (admin) role.
 * Security: Only works if there are no existing COMMANDER users,
 * or if the request includes a valid admin secret key.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { userId, secretKey } = body;
        const db = adminDb();

        if (!userId) {
            return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
        }

        // Check if any COMMANDER exists
        const commandersSnap = await db
            .collection('users')
            .where('role', '==', 'COMMANDER')
            .limit(1)
            .get();

        // Admin secret key from environment (required for initial bootstrap)
        const adminSecret = process.env.ADMIN_SECRET_KEY;
        if (!adminSecret) {
            return NextResponse.json(
                { error: 'Server misconfigured: ADMIN_SECRET_KEY is required' },
                { status: 500 }
            );
        }

        if (commandersSnap.empty) {
            // First admin bootstrap requires the configured setup secret.
            if (secretKey !== adminSecret) {
                return NextResponse.json(
                    { error: 'Initial admin setup requires a valid secret key' },
                    { status: 403 }
                );
            }
        } else {
            // After bootstrap, only authenticated COMMANDER users can promote others.
            const auth = await requireAuth(request);
            if (!auth.ok) return auth.response;

            const requesterSnap = await db.collection('users').doc(auth.uid).get();
            const requesterRole = requesterSnap.exists ? requesterSnap.data()?.role : null;
            if (requesterRole !== 'COMMANDER') {
                return NextResponse.json(
                    { error: 'Forbidden: COMMANDER role required' },
                    { status: 403 }
                );
            }
        }

        // Get user document
        const userRef = db.collection('users').doc(userId);
        const userSnap = await userRef.get();

        if (!userSnap.exists) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Update user role to COMMANDER
        await userRef.update({
            role: 'COMMANDER',
            updatedAt: FieldValue.serverTimestamp(),
        });

        return NextResponse.json({
            success: true,
            message: 'User promoted to COMMANDER successfully',
        });
    } catch (error) {
        console.error('Error promoting user:', error);
        return NextResponse.json(
            { error: 'Failed to promote user' },
            { status: 500 }
        );
    }
}
