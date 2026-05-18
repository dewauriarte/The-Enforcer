'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
    User,
    onAuthStateChanged,
    signInWithPopup,
    signOut as firebaseSignOut
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './config';
import type { User as AppUser, UserRole } from '@/types';
import { getDefaultScreenPolicies } from '@/lib/ai/client-context';

interface AuthContextType {
    user: User | null;
    appUser: AppUser | null;
    loading: boolean;
    signingIn: boolean;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [appUser, setAppUser] = useState<AppUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [signingIn, setSigningIn] = useState(false);

    useEffect(() => {
        console.log('Setting up auth listener...');
        
        // Fallback timeout in case Firebase doesn't initialize
        const timeout = setTimeout(() => {
            console.warn('Auth initialization timeout - forcing loading to false');
            setLoading(false);
        }, 10000); // 10 second timeout

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            clearTimeout(timeout);
            console.log('Auth state changed:', firebaseUser ? 'User logged in' : 'No user');
            try {
                setUser(firebaseUser);

                if (firebaseUser) {
                    console.log('Fetching user data from Firestore...');
                    try {
                        const userRef = doc(db, 'users', firebaseUser.uid);
                        
                        // Add timeout to Firestore call
                        const firestorePromise = getDoc(userRef);
                        const timeoutPromise = new Promise((_, reject) => 
                            setTimeout(() => reject(new Error('Firestore timeout')), 5000)
                        );
                        
                        const userSnap = await Promise.race([firestorePromise, timeoutPromise]) as any;

                        if (userSnap.exists()) {
                            console.log('User data found');
                            setAppUser(userSnap.data() as AppUser);
                        } else {
                            console.log('Creating new user...');
                            const newUser: AppUser = {
                                id: firebaseUser.uid,
                                email: firebaseUser.email || '',
                                displayName: firebaseUser.displayName || 'Recruit',
                                role: 'RECRUIT' as UserRole,
                                nativeLanguage: 'es',
                                screenLanguagePolicies: getDefaultScreenPolicies(),
                                currentVolume: 1,
                                currentChapter: 1,
                                totalInputHours: 0,
                                totalSpeakingHours: 0,
                                createdAt: new Date(),
                                updatedAt: new Date(),
                            };
                            await setDoc(userRef, newUser);
                            setAppUser(newUser);
                        }
                    } catch (firestoreError) {
                        console.error('Firestore error:', firestoreError);
                        // Create a minimal user object without Firestore
                        setAppUser({
                            id: firebaseUser.uid,
                            email: firebaseUser.email || '',
                            displayName: firebaseUser.displayName || 'Recruit',
                            role: 'RECRUIT' as UserRole,
                            nativeLanguage: 'es',
                            screenLanguagePolicies: getDefaultScreenPolicies(),
                            currentVolume: 1,
                            currentChapter: 1,
                            totalInputHours: 0,
                            totalSpeakingHours: 0,
                            createdAt: new Date(),
                            updatedAt: new Date(),
                        });
                    }
                } else {
                    setAppUser(null);
                }
            } catch (error) {
                console.error('Error in auth state change:', error);
            } finally {
                console.log('Setting loading to false');
                setLoading(false);
            }
        }, (error) => {
            clearTimeout(timeout);
            console.error('Auth state change error:', error);
            setLoading(false);
        });

        return () => {
            clearTimeout(timeout);
            unsubscribe();
        };
    }, []);

    const signInWithGoogle = async () => {
        // Prevent multiple popup requests
        if (signingIn) {
            console.log('Sign-in already in progress, ignoring...');
            return;
        }
        
        setSigningIn(true);
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error: any) {
            // Ignore cancelled popup errors (user closed popup or multiple requests)
            if (error?.code === 'auth/cancelled-popup-request' || 
                error?.code === 'auth/popup-closed-by-user') {
                console.log('Popup was cancelled or closed');
                return;
            }
            console.error('Error signing in with Google:', error);
            throw error;
        } finally {
            setSigningIn(false);
        }
    };

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, appUser, loading, signingIn, signInWithGoogle, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
