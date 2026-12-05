import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { fetchUserProfile, isSuspended, registerUser } from "../services/auth";

const AuthContext = createContext(null);

const SIGNED_OUT = { user: null, profile: null, profileError: null, loading: false, suspended: false };

/**
 * Single source of truth for the signed-in user and their Firestore profile.
 * `loading` is true until Firebase has restored the session on page load.
 * Pages should react to `user` changing (e.g. redirect after login) rather than
 * navigating straight after a sign-in call, so guards never see a stale state.
 */
export function AuthProvider({ children }) {
  const [state, setState] = useState({ ...SIGNED_OUT, loading: true });
  const registering = useRef(false);

  const applyUser = useCallback(async (user) => {
    if (!user) {
      setState(s => ({ ...SIGNED_OUT, suspended: s.suspended }));
      return;
    }
    let profile = null;
    let profileError = null;
    try {
      profile = await fetchUserProfile(user);
    } catch (err) {
      console.error("Could not load user profile:", err);
      profileError = err;
    }
    if (isSuspended(profile)) {
      await signOut(auth);
      setState({ ...SIGNED_OUT, suspended: true });
      return;
    }
    setState({ user, profile, profileError, loading: false, suspended: false });
  }, []);

  /** Retry loading the profile after a failure. */
  const reloadProfile = useCallback(() => applyUser(auth.currentUser), [applyUser]);

  useEffect(() => onAuthStateChanged(auth, (user) => {
    // During sign-up the profile document does not exist yet; register() sets state itself.
    // Without this guard the listener would race it and write a default profile first.
    if (registering.current) return;
    applyUser(user);
  }), [applyUser]);

  const register = useCallback(async (email, password, displayName) => {
    registering.current = true;
    try {
      const { user, profile } = await registerUser(email, password, displayName);
      setState({ user, profile, profileError: null, loading: false, suspended: false });
    } catch (err) {
      // If the Auth account was created but the profile write failed, recover normally
      if (auth.currentUser) await applyUser(auth.currentUser);
      throw err;
    } finally {
      registering.current = false;
    }
  }, [applyUser]);

  /** Merge local changes (e.g. a new display name) without refetching. */
  const updateLocalProfile = useCallback((patch) => {
    setState(s => (s.profile ? { ...s, profile: { ...s.profile, ...patch } } : s));
  }, []);

  const value = useMemo(
    () => ({ ...state, register, updateLocalProfile, reloadProfile }),
    [state, register, updateLocalProfile, reloadProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
