"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ensureUserProfileInFirestore,
  fetchAllCloudData,
  upsertQuoteInFirestore,
  upsertClientInFirestore,
  upsertSettingsInFirestore,
} from "@/lib/firebase";
import { authFetch } from "@/lib/interno-client";

interface FirebaseWorkspaceContextType {
  cloudPersistentEnabled: boolean;
  setCloudPersistentEnabled: (v: boolean) => void;
  syncStatus: "idle" | "syncing" | "synced" | "error";
  lastSyncedAt: string | null;
  syncNow: () => Promise<void>;
}

const PERSIST_FLAG_KEY = "enigma_firestore_always_on_v1";

const FirebaseWorkspaceContext = createContext<FirebaseWorkspaceContextType>({
  cloudPersistentEnabled: true,
  setCloudPersistentEnabled: () => {},
  syncStatus: "idle",
  lastSyncedAt: null,
  syncNow: async () => {},
});

export function useFirebaseWorkspace() {
  return useContext(FirebaseWorkspaceContext);
}

export function FirestoreSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  // Conexión con Firestore predeterminada y persistente (siempre encendida para todos los roles)
  const [cloudPersistentEnabled, setCloudPersistentState] = useState(true);
  const [syncStatus, setSyncStatus] = useState<
    "idle" | "syncing" | "synced" | "error"
  >("synced");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const syncingRef = useRef(false);
  const initialSyncedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PERSIST_FLAG_KEY);
      if (saved === "false") {
        setCloudPersistentState(false);
      } else {
        setCloudPersistentState(true);
        localStorage.setItem(PERSIST_FLAG_KEY, "true");
      }
    } catch {
      setCloudPersistentState(true);
    }
  }, []);

  const setCloudPersistentEnabled = (v: boolean) => {
    setCloudPersistentState(v);
    try {
      localStorage.setItem(PERSIST_FLAG_KEY, v ? "true" : "false");
    } catch {}
  };

  const pushLocalToFirestore = useCallback(async () => {
    try {
      const res = await authFetch("/api/interno/cloud-sync");
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.ok) return;

      if (Array.isArray(data.quotes)) {
        for (const q of data.quotes) {
          await upsertQuoteInFirestore(q);
        }
      }

      if (Array.isArray(data.clients)) {
        for (const c of data.clients) {
          await upsertClientInFirestore(c);
        }
      }

      if (data.settings) {
        await upsertSettingsInFirestore(data.settings);
      }
    } catch (err) {
      console.warn("Warning pushing local data to Firestore:", err);
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (!cloudPersistentEnabled || syncingRef.current) return;
    syncingRef.current = true;
    setSyncStatus("syncing");

    try {
      await ensureUserProfileInFirestore();

      // 1. Descargar respaldo persistente desde Cloud Firestore
      const cloudData = await fetchAllCloudData();
      if (cloudData) {
        const hasCloudRecords =
          cloudData.quotes.length > 0 ||
          cloudData.clients.length > 0 ||
          Boolean(cloudData.settings);

        if (hasCloudRecords) {
          const restoreRes = await authFetch("/api/interno/cloud-sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(cloudData),
          });
          if (restoreRes.ok) {
            const restoreData = await restoreRes.json().catch(() => ({}));
            const restoredCount =
              (restoreData?.restored?.quotes || 0) +
              (restoreData?.restored?.clients || 0);
            if (restoredCount > 0) {
              router.refresh();
            }
          }
        }
      }

      // 2. Respaldar el estado local actual hacia Cloud Firestore
      await pushLocalToFirestore();

      setSyncStatus("synced");
      setLastSyncedAt(
        new Date().toLocaleTimeString("es-CO", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch (error) {
      console.warn("Cloud sync warning:", error);
      setSyncStatus("error");
    } finally {
      syncingRef.current = false;
    }
  }, [cloudPersistentEnabled, pushLocalToFirestore, router]);

  // Ejecutar sincronización automática persistente al entrar al panel privado
  useEffect(() => {
    const isPanel = pathname?.startsWith("/interno/panel");
    if (isPanel && cloudPersistentEnabled && !initialSyncedRef.current) {
      initialSyncedRef.current = true;
      syncNow();
    }
  }, [pathname, cloudPersistentEnabled, syncNow]);

  useEffect(() => {
    const handleMutation = () => {
      if (cloudPersistentEnabled) {
        syncNow();
      }
    };
    window.addEventListener("enigma-cloud-sync", handleMutation);
    return () =>
      window.removeEventListener("enigma-cloud-sync", handleMutation);
  }, [cloudPersistentEnabled, syncNow]);

  return (
    <FirebaseWorkspaceContext.Provider
      value={{
        cloudPersistentEnabled,
        setCloudPersistentEnabled,
        syncStatus,
        lastSyncedAt,
        syncNow,
      }}
    >
      {children}
    </FirebaseWorkspaceContext.Provider>
  );
}
