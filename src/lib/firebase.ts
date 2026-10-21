"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Validate connection to Firestore on boot (Mandatory per Firebase skill)
let connectionTested = false;
async function testConnection() {
  if (typeof window === "undefined" || connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): void {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || "enigma_workspace",
      email: auth.currentUser?.email || "enigma@enigmaproducciones.com",
      emailVerified: auth.currentUser?.emailVerified ?? true,
      isAnonymous: auth.currentUser?.isAnonymous ?? false,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn("Firestore Sync Warning:", JSON.stringify(errInfo));
}

function sanitizeId(raw: string): string {
  const cleaned = String(raw || "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 128);
  return cleaned || "doc_default";
}

function truncateStr(val: unknown, max: number, fallback = ""): string {
  const s = typeof val === "string" ? val : val == null ? fallback : String(val);
  return s.slice(0, max);
}

function resolveOwnerId(): string {
  return auth.currentUser?.uid || "enigma_workspace";
}

export async function ensureUserProfileInFirestore(profile?: {
  username?: string;
  displayName?: string;
  email?: string;
  roleId?: string;
}) {
  const uid = sanitizeId(
    auth.currentUser?.uid || profile?.username || "enigma"
  );
  const path = `users/${uid}`;
  try {
    const ref = doc(db, "users", uid);
    const displayName = truncateStr(
      profile?.displayName ||
        auth.currentUser?.displayName ||
        "Carlos Antonio Puello Castellón",
      120,
      "Superadministrador"
    );
    const email = truncateStr(
      profile?.email ||
        auth.currentUser?.email ||
        "Enigmaproduccionescartagena@hotmail.com",
      254,
      "enigma@enigmaproducciones.com"
    );
    const role = truncateStr(
      profile?.roleId === "SUPERADMIN" ? "admin" : "staff",
      32,
      "admin"
    );

    await setDoc(ref, {
      uid,
      email,
      displayName,
      photoURL: "",
      role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertQuoteInFirestore(q: any) {
  if (!q?.id) return;

  const docId = sanitizeId(q.id);
  const path = `quotes/${docId}`;
  const validStatuses = [
    "borrador",
    "enviada",
    "aprobada",
    "cerrada",
    "rechazada",
  ];
  const status = validStatuses.includes(q.status) ? q.status : "borrador";

  try {
    const ref = doc(db, "quotes", docId);
    const payload = truncateStr(JSON.stringify(q), 200000, "{}");

    await setDoc(ref, {
      id: docId,
      number: typeof q.number === "number" && q.number >= 1 ? q.number : 1586,
      token: truncateStr(q.shareToken || q.token || docId, 128, docId),
      clientCode: truncateStr(q.clientCode || "", 64, ""),
      clientName: truncateStr(q.clientName || "Cliente", 240, "Cliente"),
      clientPhone: truncateStr(q.clientPhone || "", 64, ""),
      eventType: truncateStr(q.eventType || "", 120, ""),
      eventDate: truncateStr(q.eventDate || "", 120, ""),
      venue: truncateStr(q.venue || "", 240, ""),
      status,
      payload,
      ownerId: resolveOwnerId(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeQuoteFromFirestore(quoteId: string) {
  if (!quoteId) return;
  const docId = sanitizeId(quoteId);
  const path = `quotes/${docId}`;
  try {
    await deleteDoc(doc(db, "quotes", docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertClientInFirestore(c: any) {
  if (!c?.id) return;

  const docId = sanitizeId(c.id);
  const path = `clients/${docId}`;
  try {
    const ref = doc(db, "clients", docId);
    await setDoc(ref, {
      id: docId,
      code: truncateStr(c.code || "CL-0001", 64, "CL-0001"),
      name: truncateStr(c.name || "Cliente", 240, "Cliente"),
      phone: truncateStr(c.phone || "", 64, ""),
      email: truncateStr(c.email || "", 254, ""),
      notes: truncateStr(c.notes || "", 5000, ""),
      ownerId: resolveOwnerId(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeClientFromFirestore(clientId: string) {
  if (!clientId) return;
  const docId = sanitizeId(clientId);
  const path = `clients/${docId}`;
  try {
    await deleteDoc(doc(db, "clients", docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertInventoryItemInFirestore(item: any) {
  if (!item?.id) return;

  const docId = sanitizeId(item.id);
  const path = `inventory/${docId}`;
  try {
    const ref = doc(db, "inventory", docId);
    await setDoc(ref, {
      id: docId,
      category: truncateStr(item.category || "sonido", 120, "sonido"),
      name: truncateStr(item.name || "Equipo", 240, "Equipo"),
      description: "",
      unitPrice:
        typeof item.unitPrice === "number" && item.unitPrice >= 0
          ? item.unitPrice
          : 0,
      stock: typeof item.stock === "number" && item.stock >= 0 ? item.stock : 0,
      payload: truncateStr(JSON.stringify(item), 20000, "{}"),
      ownerId: resolveOwnerId(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertSettingsInFirestore(settingsObj: any) {
  if (!settingsObj) return;

  const docId = "default";
  const path = `settings/${docId}`;
  try {
    const ref = doc(db, "settings", docId);
    await setDoc(ref, {
      id: docId,
      payload: truncateStr(JSON.stringify(settingsObj), 480000, "{}"),
      ownerId: resolveOwnerId(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllCloudData() {
  try {
    const [quotesSnap, clientsSnap, settingsSnap] = await Promise.all([
      getDocs(collection(db, "quotes")).catch(() => null),
      getDocs(collection(db, "clients")).catch(() => null),
      getDoc(doc(db, "settings", "default")).catch(() => null),
    ]);

    const quotes = quotesSnap
      ? quotesSnap.docs
          .map((d) => {
            try {
              return JSON.parse(d.data().payload);
            } catch {
              return null;
            }
          })
          .filter(Boolean)
      : [];

    const clients = clientsSnap
      ? clientsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id,
            code: data.code,
            name: data.name,
            phone: data.phone || "",
            email: data.email || "",
            notes: data.notes || "",
          };
        })
      : [];

    let settings = null;
    if (settingsSnap && settingsSnap.exists()) {
      try {
        settings = JSON.parse(settingsSnap.data().payload);
      } catch {
        settings = null;
      }
    }

    return { quotes, clients, inventory: [], settings };
  } catch (error) {
    console.warn("Warning fetching cloud data:", error);
    return null;
  }
}

export function triggerCloudSync() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("enigma-cloud-sync"));
  }
}
