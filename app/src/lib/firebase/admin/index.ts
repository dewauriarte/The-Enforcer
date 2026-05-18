/**
 * Firebase Admin — Barrel re-export
 * All domain modules are re-exported here for backward compatibility.
 */

// Shared utilities (only export what consumers actually use)
export { convertTimestamps, removeUndefined, prepareForFirestore } from './_utils';

// Domain modules
export * from './volumes';
export * from './chapters';
export * from './lessons';
export * from './drills';
export * from './quizzes';
export * from './media';
export * from './resources';
export * from './perform-tasks';
export * from './minigames';
export * from './srs-cards';
export * from './users';
export * from './gates';
export * from './activity-log';
export * from './notifications';
export * from './settings';
