import React, { createContext, useContext, useState, useEffect } from "react";
import { db, auth, collection, doc, addDoc, deleteDoc, updateDoc } from "./firebase";
import { serverTimestamp } from "firebase/firestore";
import { useToast } from "../context/ToastContext";

export interface SyncOperation {
  id: string;
  collectionName: string;
  action: "add" | "update" | "delete";
  data?: any;
  docId?: string;
  timestamp: string;
}

interface OfflineSyncContextType {
  isOnline: boolean;
  queue: SyncOperation[];
  addDocWithSync: (collectionName: string, data: any) => Promise<{ id: string; synced: boolean }>;
  deleteDocWithSync: (collectionName: string, docId: string) => Promise<{ synced: boolean }>;
  updateDocWithSync: (collectionName: string, docId: string, data: any) => Promise<{ synced: boolean }>;
  syncQueueNow: () => Promise<void>;
}

const OfflineSyncContext = createContext<OfflineSyncContextType | undefined>(undefined);

export const useOfflineSync = () => {
  const context = useContext(OfflineSyncContext);
  if (!context) {
    throw new Error("useOfflineSync must be used within an OfflineSyncProvider");
  }
  return context;
};

interface OfflineSyncProviderProps {
  children: React.ReactNode;
}

export const OfflineSyncProvider: React.FC<OfflineSyncProviderProps> = ({
  children
}) => {
  const { triggerToast } = useToast();
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [queue, setQueue] = useState<SyncOperation[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Load initial queue from localStorage
  useEffect(() => {
    const storedQueue = localStorage.getItem("aegis_pending_sync_queue");
    if (storedQueue) {
      try {
        setQueue(JSON.parse(storedQueue));
      } catch (err) {
        console.error("Failed to parse stored sync queue:", err);
      }
    }
  }, []);

  // Monitor connection changes
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerToast(
        "Network Restored",
        "Connection online. Synchronizing pending health telemetry and medical updates...",
        "info"
      );
      // Automatically attempt sync on reconnection
      setTimeout(() => {
        syncQueueNow();
      }, 1500);
    };

    const handleOffline = () => {
      setIsOnline(false);
      triggerToast(
        "Connection Offline",
        "Clinical workspace entered local-only mode. All appointments and telemetry updates will be securely queued.",
        "warning"
      );
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [queue]);

  // Persist queue to localStorage whenever it changes
  const saveQueue = (updatedQueue: SyncOperation[]) => {
    setQueue(updatedQueue);
    localStorage.setItem("aegis_pending_sync_queue", JSON.stringify(updatedQueue));
  };

  // Sync the queue to Firestore
  const syncQueueNow = async () => {
    const storedQueue = localStorage.getItem("aegis_pending_sync_queue");
    if (!storedQueue) return;
    
    let currentQueue: SyncOperation[] = [];
    try {
      currentQueue = JSON.parse(storedQueue);
    } catch (err) {
      return;
    }

    if (currentQueue.length === 0 || isSyncing) return;

    setIsSyncing(true);
    const remainingOps: SyncOperation[] = [...currentQueue];
    let successfulSyncsCount = 0;

    console.log(`[AEGIS Sync] Initiating synchronization of ${currentQueue.length} operations.`);

    for (const op of currentQueue) {
      try {
        if (!auth.currentUser) {
          // Can't sync to firestore if not logged in
          console.warn("[AEGIS Sync] Cannot sync, no authorized session available.");
          break;
        }

        if (op.action === "add") {
          const cleanData = { ...op.data };
          // Remove local or temporary ID flags before writing to firestore
          delete cleanData.id;
          
          // Substitute with server side timestamp if it's a message or appointment
          if (cleanData.timestamp && op.collectionName === "messages") {
            cleanData.timestamp = serverTimestamp();
          }

          await addDoc(collection(db, op.collectionName), cleanData);
          console.log(`[AEGIS Sync] Successfully added doc to ${op.collectionName}`);
        } else if (op.action === "update" && op.docId) {
          await updateDoc(doc(db, op.collectionName, op.docId), op.data);
          console.log(`[AEGIS Sync] Successfully updated doc ${op.docId} in ${op.collectionName}`);
        } else if (op.action === "delete" && op.docId) {
          await deleteDoc(doc(db, op.collectionName, op.docId));
          console.log(`[AEGIS Sync] Successfully deleted doc ${op.docId} in ${op.collectionName}`);
        }

        // Remove from the remaining operations list
        const idx = remainingOps.findIndex(o => o.id === op.id);
        if (idx > -1) {
          remainingOps.splice(idx, 1);
        }
        successfulSyncsCount++;
      } catch (err) {
        console.error(`[AEGIS Sync] Error syncing operation ${op.id}:`, err);
        // If it's a authorization error or server failure, we break and retry later
        break;
      }
    }

    saveQueue(remainingOps);
    setIsSyncing(false);

    if (successfulSyncsCount > 0) {
      triggerToast(
        "Synchronization Complete",
        `Successfully integrated ${successfulSyncsCount} pending clinical appointment/telemetry records into the database.`,
        "reminder"
      );
    }
  };

  const addDocWithSync = async (collectionName: string, data: any) => {
    const tempId = `local-${Date.now()}`;
    
    if (isOnline && auth.currentUser) {
      try {
        const docRef = await addDoc(collection(db, collectionName), data);
        return { id: docRef.id, synced: true };
      } catch (err) {
        console.warn("[AEGIS Sync] Failed direct write, queuing instead:", err);
      }
    }

    // Queue operation if offline or direct write failed
    const op: SyncOperation = {
      id: `op-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      collectionName,
      action: "add",
      data,
      timestamp: new Date().toISOString()
    };

    saveQueue([...queue, op]);
    return { id: tempId, synced: false };
  };

  const deleteDocWithSync = async (collectionName: string, docId: string) => {
    if (isOnline && auth.currentUser && !docId.startsWith("local-")) {
      try {
        await deleteDoc(doc(db, collectionName, docId));
        return { synced: true };
      } catch (err) {
        console.warn("[AEGIS Sync] Failed direct delete, queuing instead:", err);
      }
    }

    // Queue operation if offline, direct delete failed, or it's a local unsynced item
    if (docId.startsWith("local-")) {
      // If it hasn't been synced to firestore yet, remove it from the add queue
      const updatedQueue = queue.filter(op => !(op.action === "add" && op.data && op.data.id === docId));
      saveQueue(updatedQueue);
      return { synced: false };
    }

    const op: SyncOperation = {
      id: `op-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      collectionName,
      action: "delete",
      docId,
      timestamp: new Date().toISOString()
    };

    saveQueue([...queue, op]);
    return { synced: false };
  };

  const updateDocWithSync = async (collectionName: string, docId: string, data: any) => {
    if (isOnline && auth.currentUser && !docId.startsWith("local-")) {
      try {
        await updateDoc(doc(db, collectionName, docId), data);
        return { synced: true };
      } catch (err) {
        console.warn("[AEGIS Sync] Failed direct update, queuing instead:", err);
      }
    }

    if (docId.startsWith("local-")) {
      // Update local item in the add queue directly
      const updatedQueue = queue.map(op => {
        if (op.action === "add" && op.data && op.data.id === docId) {
          return { ...op, data: { ...op.data, ...data } };
        }
        return op;
      });
      saveQueue(updatedQueue);
      return { synced: false };
    }

    const op: SyncOperation = {
      id: `op-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      collectionName,
      action: "update",
      docId,
      data,
      timestamp: new Date().toISOString()
    };

    saveQueue([...queue, op]);
    return { synced: false };
  };

  return (
    <OfflineSyncContext.Provider
      value={{
        isOnline,
        queue,
        addDocWithSync,
        deleteDocWithSync,
        updateDocWithSync,
        syncQueueNow
      }}
    >
      {children}
    </OfflineSyncContext.Provider>
  );
};
