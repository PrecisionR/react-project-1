// src/services/authService.ts

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  getIdToken,
  type User,
  type UserCredential,
} from "firebase/auth";

import { auth } from "../firebase/firebaseConfig";

// Shapes returned by your service
export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface AuthService {
  login: (email: string, password: string) => Promise<UserCredential>;
  logout: () => Promise<void>;
  isAuthenticated: () => boolean;
  getCurrentUser: () => User | null;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  onAuthStateChanged: (callback: (user: AuthUser | null) => void) => () => void;
}

const authService: AuthService = {
  // --------------------------
  // LOGIN
  // --------------------------
  login: async (email: string, password: string): Promise<UserCredential> => {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      return credential;
    } catch (err) {
      console.error("Login error:", err);
      throw err;
    }
  },

  // --------------------------
  // LOGOUT
  // --------------------------
  logout: async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
      throw err;
    }
  },

  // --------------------------
  // AUTH CHECK
  // --------------------------
  isAuthenticated: (): boolean => {
    return !!auth.currentUser;
  },

  // --------------------------
  // CURRENT USER
  // --------------------------
  getCurrentUser: (): User | null => {
    return auth.currentUser;
  },

  // --------------------------
  // GET ID TOKEN
  // --------------------------
  getIdToken: async (forceRefresh = false): Promise<string | null> => {
    const user = auth.currentUser;
    if (!user) return null;

    try {
      const token = await getIdToken(user, forceRefresh);
      return token;
    } catch (err) {
      console.error("Failed to get ID token:", err);
      return null;
    }
  },

  // --------------------------
  // AUTH STATE LISTENER
  // --------------------------
  onAuthStateChanged: (callback: (user: AuthUser | null) => void) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        callback(null);
      } else {
        callback({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || null,
        });
      }
    });

    return unsubscribe;
  },
};

export default authService;
