'use client';

import type { UniqueIdentifier } from '@dnd-kit/core';

export function stripDndPrefixes(id: UniqueIdentifier, prefixes: string[]) {
    let value = String(id);
    let changed = true;
    while (changed) {
        changed = false;
        for (const prefix of prefixes) {
            if (value.startsWith(prefix)) {
                value = value.slice(prefix.length);
                changed = true;
            }
        }
    }
    return value;
}

