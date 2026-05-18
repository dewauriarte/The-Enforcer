import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './config';

export type UploadCategory = 'drills' | 'quizzes' | 'lessons' | 'media' | 'resources' | 'avatars' | 'content';

export interface UploadProgress {
    progress: number;
    bytesTransferred: number;
    totalBytes: number;
}

export interface UploadResult {
    url: string;
    path: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
}

/**
 * Upload a file to Firebase Storage
 * @param file - The file to upload
 * @param category - The category/folder for the file
 * @param customPath - Optional custom path within the category
 * @param onProgress - Optional callback for upload progress
 * @returns Promise with the download URL and file info
 */
export async function uploadFile(
    file: File,
    category: UploadCategory,
    customPath?: string,
    onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${sanitizedFileName}`;
    
    // Build storage path - prefix with 'media/' to match Firebase rules
    const basePath = `media/${category}`;
    const path = customPath 
        ? `${basePath}/${customPath}/${fileName}`
        : `${basePath}/${fileName}`;
    
    const storageRef = ref(storage, path);
    
    // Create upload task
    const uploadTask = uploadBytesResumable(storageRef, file, {
        contentType: file.type,
    });
    
    return new Promise((resolve, reject) => {
        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                onProgress?.({
                    progress,
                    bytesTransferred: snapshot.bytesTransferred,
                    totalBytes: snapshot.totalBytes,
                });
            },
            (error) => {
                console.error('Upload error:', error);
                reject(error);
            },
            async () => {
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    resolve({
                        url: downloadURL,
                        path,
                        fileName: file.name,
                        fileSize: file.size,
                        mimeType: file.type,
                    });
                } catch (error) {
                    reject(error);
                }
            }
        );
    });
}

/**
 * Delete a file from Firebase Storage
 * @param path - The storage path of the file to delete
 */
export async function deleteFile(path: string): Promise<void> {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
}

/**
 * Get file type category from MIME type
 */
export function getFileTypeFromMime(mimeType: string): 'video' | 'audio' | 'image' | 'document' {
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.startsWith('image/')) return 'image';
    return 'document';
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Validate file before upload
 */
export function validateFile(
    file: File,
    options: {
        maxSizeBytes?: number;
        allowedTypes?: string[];
    } = {}
): { valid: boolean; error?: string } {
    const { maxSizeBytes = 50 * 1024 * 1024, allowedTypes } = options; // Default 50MB
    
    if (file.size > maxSizeBytes) {
        return { 
            valid: false, 
            error: `File size exceeds ${formatFileSize(maxSizeBytes)} limit` 
        };
    }
    
    if (allowedTypes && allowedTypes.length > 0) {
        const isAllowed = allowedTypes.some(type => {
            if (type.endsWith('/*')) {
                return file.type.startsWith(type.replace('/*', '/'));
            }
            return file.type === type;
        });
        
        if (!isAllowed) {
            return { 
                valid: false, 
                error: `File type ${file.type} is not allowed` 
            };
        }
    }
    
    return { valid: true };
}
