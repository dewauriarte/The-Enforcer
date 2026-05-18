/**
 * Firebase Admin Service Layer
 * 
 * This file is a backward-compatible barrel that re-exports all domain modules
 * from the admin/ directory. All consumers can continue importing from this path.
 * 
 * For new code, prefer importing directly from the domain module:
 *   import { getVolumes } from '@/lib/firebase/admin/volumes';
 */

export * from './admin/index';
