import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "firebase/auth";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, onSnapshot, setDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebaseApp";
import type { UserProfile } from "./types";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  updateSemester: (semester: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function fallbackProfile(user: User): UserProfile {
  return {
    name: user.displayName || "Student",
    email: user.email || "",
    semester: 1,
    created_at: new Date(),
    updated_at: new Date(),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (nextUser) => {
      unsubscribeProfile?.();
      setUser(nextUser);

      if (!nextUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const profileRef = doc(db, "users", nextUser.uid);
      const existingProfile = await getDoc(profileRef);
      if (!existingProfile.exists()) {
        await setDoc(profileRef, {
          ...fallbackProfile(nextUser),
          created_at: serverTimestamp(),
          updated_at: serverTimestamp(),
        });
      }

      unsubscribeProfile = onSnapshot(profileRef, (snapshot) => {
        const data = snapshot.data();
        setProfile(data ? (data as UserProfile) : fallbackProfile(nextUser));
        setLoading(false);
      });
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      updateSemester: async (semester: number) => {
        if (!user) throw new Error("User must be signed in.");
        await updateDoc(doc(db, "users", user.uid), {
          semester,
          updated_at: serverTimestamp(),
        });
      },
    }),
    [loading, profile, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
