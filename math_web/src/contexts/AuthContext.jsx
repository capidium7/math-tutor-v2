import React, { useState, useEffect } from 'react';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";

export const AuthContext = React.createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isFirebaseConfigured()) {
            // Firebase Auth Listener
            const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
                if (firebaseUser) {
                    setUser({
                        uid: firebaseUser.uid,
                        name: firebaseUser.displayName,
                        email: firebaseUser.email,
                        picture: firebaseUser.photoURL,
                        provider: 'firebase'
                    });
                } else {
                    setUser(null);
                }
                setLoading(false);
            });
            return () => unsubscribe();
        } else {
            // Local Storage Fallback
            const storedUser = localStorage.getItem('amc8_user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
            setLoading(false);
        }
    }, []);

    const login = async (userData) => {
        if (userData === 'firebase') {
            try {
                await signInWithPopup(auth, googleProvider);
            } catch (error) {
                console.error("Firebase Login Error:", error);
                alert("Login failed: " + error.message);
            }
        } else {
            // Local/Demo Login
            setUser(userData);
            localStorage.setItem('amc8_user', JSON.stringify(userData));
        }
    };

    const logout = async () => {
        if (user?.provider === 'firebase') {
            await signOut(auth);
        } else {
            setUser(null);
            localStorage.removeItem('amc8_user');
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
