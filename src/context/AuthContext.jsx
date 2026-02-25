import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          setCurrentUser(user);

          const userRef = doc(db, "users", user.uid);
          const snap = await getDoc(userRef);

          // If user doc doesn't exist, create a baseline profile.
          if (!snap.exists()) {
            const newUser = {
              uid: user.uid,
              displayName: user.displayName || "Player",
              email: user.email,
              xp: 0,
              wins: 0,
              totalDuels: 0,
              createdAt: new Date(),
            };

            await setDoc(userRef, newUser);
            setUserData(newUser);
          } else {
            setUserData(snap.data());
          }
        } else {
          setCurrentUser(null);
          setUserData(null);
        }
      } catch (error) {
        console.error("Auth initialization failed:", error);
        setCurrentUser(user || null);
        setUserData(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  const value = {
    currentUser,
    userData,
    loading,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
