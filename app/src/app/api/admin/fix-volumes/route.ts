import { NextRequest, NextResponse } from 'next/server';
import { updateVolume, getVolumes } from '@/lib/firebase/admin';
import { requireCommander } from '@/lib/api/require-commander';

// Fix volumes that are missing volumeNumber field

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const volumes = await getVolumes();
        
        let fixedCount = 0;

        for (const volume of volumes) {
            // If volumeNumber is missing, use order or set to 1
            if (volume.volumeNumber === undefined || volume.volumeNumber === null) {
                const volumeNumber = volume.order ?? 1;
                await updateVolume(volume.id, { volumeNumber }, 'system-fix');
                fixedCount++;
            }
        }

        return NextResponse.json({
            success: true,
            message: `Fixed ${fixedCount} volumes`,
            fixedCount,
        });
    } catch (error) {
        console.error('Error fixing volumes:', error);
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}
