import React, { useState, useEffect, useContext, createContext } from 'react';
import { db, isFirebaseConfigured } from '../firebase';
import { doc, setDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { AuthContext } from './AuthContext';

export const UserDataContext = createContext(null);

export const UserDataProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [data, setData] = useState({ bookmarks: [], status: {} });

    // Load data when user changes
    useEffect(() => {
        if (!user) {
            setData({ bookmarks: [], status: {} });
            return;
        }

        if (user.provider === 'firebase' && isFirebaseConfigured()) {
            // --- FIRESTORE SYNC ---
            const userRef = doc(db, "users", user.uid);

            const unsubscribe = onSnapshot(userRef, (docSnap) => {
                if (docSnap.exists()) {
                    const remoteData = docSnap.data();
                    // Merge remote data with defaults
                    setData({
                        bookmarks: remoteData.bookmarks || [],
                        status: remoteData.status || {}
                    });
                } else {
                    // Create new document if it doesn't exist
                    setDoc(userRef, {
                        email: user.email,
                        name: user.name,
                        bookmarks: [],
                        status: {},
                        lastLogin: new Date().toISOString()
                    }, { merge: true });
                }
            }, (error) => {
                console.error("Firestore Sync Error:", error);
                if (error.code === 'permission-denied') {
                    alert("Database Error: Permission Denied. Please check your Firestore Security Rules.");
                }
            });

            return () => unsubscribe();
        } else {
            // --- LOCAL STORAGE SYNC ---
            const key = `amc8_data_${user.email}`;
            const saved = localStorage.getItem(key);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (!parsed.status) parsed.status = {};
                setData(parsed);
            } else {
                setData({ bookmarks: [], status: {} });
            }
        }
    }, [user]);

    // Save data helper
    const saveData = async (newData) => {
        setData(newData); // Optimistic update

        if (user?.provider === 'firebase' && isFirebaseConfigured()) {
            try {
                const userRef = doc(db, "users", user.uid);
                await updateDoc(userRef, {
                    bookmarks: newData.bookmarks,
                    status: newData.status,
                    lastUpdate: new Date().toISOString()
                });
            } catch (err) {
                console.error("Failed to save to Firestore:", err);
            }
        } else if (user?.email) {
            const key = `amc8_data_${user.email}`;
            localStorage.setItem(key, JSON.stringify(newData));
        }
    };

    const toggleBookmark = (questionId) => {
        const newData = {
            ...data,
            bookmarks: data.bookmarks.includes(questionId)
                ? data.bookmarks.filter(id => id !== questionId)
                : [...data.bookmarks, questionId]
        };
        saveData(newData);
    };

    const updateStatus = (questionId, newStatus) => {
        const newData = {
            ...data,
            status: {
                ...data.status,
                [questionId]: newStatus
            }
        };
        saveData(newData);
    };

    const bulkUpdateStatus = (questionIds, newStatus) => {
        const newStatusMap = { ...data.status };
        questionIds.forEach(id => {
            newStatusMap[id] = newStatus;
        });
        const newData = {
            ...data,
            status: newStatusMap
        };
        saveData(newData);
    };

    const exportData = () => {
        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `amc8_progress_${user?.name || 'guest'}_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const importData = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                if (imported.status || imported.bookmarks) {
                    const mergedData = { ...data, ...imported };
                    saveData(mergedData); // Use saveData to persist
                    alert("Progress imported successfully!");
                } else {
                    alert("Invalid progress file.");
                }
            } catch (err) {
                console.error("Import failed:", err);
                alert("Failed to parse progress file.");
            }
        };
        reader.readAsText(file);
    };

    return (
        <UserDataContext.Provider value={{ data, toggleBookmark, updateStatus, bulkUpdateStatus, exportData, importData }}>
            {children}
        </UserDataContext.Provider>
    );
};
