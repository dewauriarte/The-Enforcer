import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { collection, getDocs } from 'firebase/firestore';
import { requireCommander } from '@/lib/api/require-commander';

// Diagnostic endpoint to see volumes

export async function GET(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const volumesRef = collection(db, 'volumes');
        const snapshot = await getDocs(volumesRef);
        
        const volumes = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return NextResponse.json({
            success: true,
            count: volumes.length,
            volumes: volumes,
        });
    } catch (error) {
        console.error('Error getting volumes:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to get volumes' },
            { status: 500 }
        );
    }
}
