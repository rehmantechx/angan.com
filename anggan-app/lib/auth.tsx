// Auth: Firebase Google sign-in when connected, plus MySQL
// session auth for the office login (migration Phase 4). This file
// is only loaded on /admin and /create-listing (see Providers). It
// must NOT be imported by the header or any public page: the
// Firebase SDK imports below are dynamic, and the context lives in
// lib/auth-context.tsx, so public pages never download the Firebase
// SDK. Public Google sign-in and the demo account are untouched:
// they still go through Firebase. Only the office email/password
// login changed, from Firebase Auth to the MySQL session routes
// (/api/auth/login, /api/auth/me, /api/auth/logout).
"use client";
import { useEffect, useState, ReactNode } from "react";
import { AuthContext, Role, SessionUser, useAuth } from "./auth-context";
import { getFirebaseAuth, getDb, isFirebaseConfigured } from "./firebase";

export type { Role, SessionUser };
export { useAuth };
export const Ctx = AuthContext;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const firebaseOn = isFirebaseConfigured();

  useEffect(() => {
    // LOCAL TEST ONLY, development builds only: /admin?localtest=1
    // signs in a stub Full-access ceo@anngan.com user with no Firebase
    // and no password, so the dashboard can be tested locally in
    // Playwright against `next dev` with Firebase env vars cleared.
    // Never active in production (NODE_ENV is production there), and
    // it never touches a real account. The stub user is Full access,
    // so the whole dashboard is editable in the test, and saves go
    // to localStorage, the same local test mode as when Firebase is
    // not configured.
    if (
      process.env.NODE_ENV === "development" &&
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("localtest") === "1"
    ) {
      setUser({ uid: "localtest-ceo", email: "ceo@anngan.com", name: "Office (local test)", role: "Full access", demo: false });
      setLoading(false);
      return;
    }
    let cancelled = false;
    let unsub: (() => void) | undefined;
    (async () => {
      // Office session first (MySQL, Phase 4): the anngan_session
      // cookie survives a page reload, so the office stays signed
      // in without Firebase. When it answers, the office session
      // takes precedence over any Firebase user. When MySQL is not
      // configured the route answers 503 and the code falls through
      // to the Firebase flow below, exactly as before Phase 4.
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.ok) {
          const data = (await res.json()) as { id?: string; email?: string; name?: string; role?: Role };
          if (!cancelled && data && typeof data.email === "string" && data.email) {
            setUser({
              uid: String(data.id || data.email),
              email: data.email,
              name: data.name || data.email,
              role: data.role || "View only",
              demo: false,
            });
            setLoading(false);
            return;
          }
        }
      } catch {
        // No session or no route: fall through to Firebase below.
      }
      if (cancelled) return;
      // PUBLIC_TEST_MODE is false (reverted 2026-11-24): Google sign-in
      // only, as before the short public test. The flag is kept so the
      // revert is visible in one place; the branches that skipped
      // Firebase Auth while it was true are removed.
      if (!firebaseOn) {
        setLoading(false);
        return;
      }
      const auth = await getFirebaseAuth();
      const db = await getDb();
      if (cancelled) return;
      if (!auth) {
        setLoading(false);
        return;
      }
      const { onAuthStateChanged } = await import("firebase/auth");
      const { doc, getDoc, setDoc } = await import("firebase/firestore");
      if (cancelled) return;
      unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
          setUser(null);
          setLoading(false);
          return;
        }
        let role: Role = "View only";
        if (db) {
          try {
            const ref = doc(db, "users", fbUser.uid);
            const snap = await getDoc(ref);
            if (snap.exists()) {
              const data = snap.data() as { role?: Role };
              if (data.role) role = data.role;
            } else {
              // First sign-in: create the user's own document as View only.
              // The rules only allow a user to create their own document with
              // role View only. The owner then raises the role to Full access
              // or Staff in the Firebase console. If this write fails (for
              // example the updated rules are not published yet), the session
              // stays View only and the owner adds the document by hand.
              try {
                await setDoc(ref, {
                  email: fbUser.email || "",
                  name: fbUser.displayName || fbUser.email || "Office user",
                  role: "View only",
                });
              } catch {
                // role stays View only until the owner adds the user document
              }
            }
          } catch {
            // role stays View only until the owner adds the user document
          }
        }
        setUser({
          uid: fbUser.uid,
          email: fbUser.email || "",
          name: fbUser.displayName || fbUser.email || "Office user",
          role,
          demo: false,
        });
        setLoading(false);
      });
    })();
    return () => {
      cancelled = true;
      if (unsub) unsub();
    };
  }, [firebaseOn]);

  async function signInGoogle(): Promise<string | null> {
    const auth = await getFirebaseAuth();
    if (!auth) return "Not connected. Please tell the office.";
    try {
      const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
      await signInWithPopup(auth, new GoogleAuthProvider());
      return null;
    } catch (e) {
      const err = e as { message?: string };
      return err.message || "Google sign-in failed.";
    }
  }

  // Office login only (user order 2026-11-25): email and password,
  // no Google. Since Phase 4 the check is MySQL, not Firebase Auth:
  // POST /api/auth/login looks the email up in the users table and
  // compares the password against password_hash with bcrypt. Only
  // the two fixed office accounts in OFFICE_EMAILS can sign in; the
  // route answers the same plain error for any other email, so no
  // password is stored anywhere in the code. When MySQL is not
  // configured the route answers 503 and the login falls back to
  // Firebase Auth, exactly as before Phase 4, so the office login
  // keeps working on the live Vercel + Firebase site. On MySQL
  // success the session user (uid is the users.id value, role from
  // MySQL) is set in context. On Firebase success the auth-state
  // listener above sets the user and role from Firestore.
  async function signInEmailFirebase(email: string, password: string): Promise<string | null> {
    const auth = await getFirebaseAuth();
    if (!auth) return "Not connected. Please tell the office.";
    try {
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return null;
    } catch (e) {
      const code = (e as { code?: string }).code || "";
      if (
        code === "auth/wrong-password" ||
        code === "auth/user-not-found" ||
        code === "auth/invalid-credential" ||
        code === "auth/invalid-email"
      ) {
        return "Wrong email or password.";
      }
      if (code === "auth/too-many-requests") {
        return "Too many tries. Wait a bit and try again.";
      }
      if (code === "auth/network-request-failed") {
        return "Not connected. Please tell the office.";
      }
      return "Sign-in failed.";
    }
  }

  async function signInEmail(email: string, password: string): Promise<string | null> {
    let res: Response;
    try {
      res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim(), password }),
      });
    } catch {
      return signInEmailFirebase(email, password);
    }
    let data: { id?: string; email?: string; name?: string; role?: Role; error?: string } = {};
    try {
      data = (await res.json()) as typeof data;
    } catch {
      data = {};
    }
    if (!res.ok) {
      if (res.status === 503) return signInEmailFirebase(email, password);
      if (res.status === 429) return "Too many tries. Wait a bit and try again.";
      if (res.status === 401) return "Wrong email or password.";
      return typeof data.error === "string" && data.error ? data.error : "Sign-in failed.";
    }
    setUser({
      uid: String(data.id || email.trim()),
      email: data.email || email.trim(),
      name: data.name || email.trim(),
      role: data.role || "View only",
      demo: false,
    });
    return null;
  }

  // Sign out of both: the MySQL office session (clears the
  // anngan_session cookie) and Firebase when a Firebase user is
  // present (public Google sign-in, demo account). Either side
  // failing must not stop the other.
  async function signOut() {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // ignore: the Firebase sign-out below still runs
    }
    const auth = await getFirebaseAuth();
    if (auth) {
      try {
        const { signOut: fbSignOut } = await import("firebase/auth");
        await fbSignOut(auth);
      } catch {
        // ignore
      }
    }
    setUser(null);
  }

  return (
    <Ctx.Provider value={{ user, loading, firebaseOn, signInGoogle, signInEmail, signOut }}>
      {children}
    </Ctx.Provider>
  );
}
