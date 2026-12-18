import { initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCustomToken,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import type { VideoEntry } from '../types/video';
import { validateAndNormalizeVideoImport } from '../utils/validation';

const appId =
  typeof __app_id !== 'undefined' && __app_id
    ? __app_id
    : import.meta.env.VITE_APP_ID || 'yt-ai-summary-dashboard';

let auth: Auth | null = null;
let db: Firestore | null = null;
let currentUser: User | null = null;

try {
  const rawFirebaseConfig =
    typeof __firebase_config !== 'undefined' && __firebase_config
      ? __firebase_config
      : import.meta.env.VITE_FIREBASE_CONFIG;

  if (rawFirebaseConfig) {
    const firebaseConfig = JSON.parse(rawFirebaseConfig) as FirebaseOptions;
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn(
    'Firebase configuration not available, running in localStorage + JSON mode:',
    err
  );
}

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingVideos = new Map<string, VideoEntry>();

export function isCloudSyncConfigured(): boolean {
  return Boolean(auth && db);
}

function getUserVideosCollection(uid: string) {
  if (!db) return null;
  return collection(db, 'artifacts', appId, 'users', uid, 'videos');
}

function getUserVideoDoc(uid: string, videoId: string) {
  if (!db) return null;
  return doc(db, 'artifacts', appId, 'users', uid, 'videos', videoId);
}

async function writeVideoDocNow(video: VideoEntry): Promise<void> {
  if (!currentUser || !db) return;
  const docRef = getUserVideoDoc(currentUser.uid, video.id);
  if (!docRef) return;
  try {
    await setDoc(docRef, video);
  } catch (err) {
    console.warn('Could not sync video update to cloud:', err);
  }
}

export interface CloudSubscriptionCallbacks {
  seedVideos: VideoEntry[];
  onVideos: (videos: VideoEntry[]) => void;
  onStatusChange?: (connected: boolean) => void;
  onError?: (err: unknown) => void;
}

export function subscribeToCloudLibrary({
  seedVideos,
  onVideos,
  onStatusChange,
  onError,
}: CloudSubscriptionCallbacks): () => void {
  if (!auth || !db) {
    onStatusChange?.(false);
    return () => {};
  }

  let unsubscribeSnapshot: (() => void) | null = null;
  let disposed = false;

  const initAuth = async () => {
    if (!auth) return;
    try {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    } catch (err) {
      console.warn('Auth fallback to local session:', err);
      onStatusChange?.(false);
      onError?.(err);
    }
  };

  void initAuth();

  const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
    if (disposed) return;
    currentUser = user;

    if (unsubscribeSnapshot) {
      unsubscribeSnapshot();
      unsubscribeSnapshot = null;
    }

    if (!user) {
      onStatusChange?.(false);
      return;
    }

    const colRef = getUserVideosCollection(user.uid);
    if (!colRef) return;

    unsubscribeSnapshot = onSnapshot(
      colRef,
      (snapshot) => {
        if (disposed) return;
        if (snapshot.empty) {
          seedVideos.forEach((v) => {
            const docRef = getUserVideoDoc(user.uid, v.id);
            if (docRef) {
              setDoc(docRef, v).catch(() => {});
            }
          });
          onStatusChange?.(true);
          return;
        }

        const rawDocs: unknown[] = [];
        snapshot.forEach((d) => rawDocs.push(d.data()));
        const normalized = validateAndNormalizeVideoImport(rawDocs);
        if (normalized.ok) {
          const sorted = [...normalized.videos].sort(
            (a, b) =>
              new Date(b.addedAt || 0).getTime() -
              new Date(a.addedAt || 0).getTime()
          );
          onVideos(sorted);
        }
        onStatusChange?.(true);
      },
      (err) => {
        console.warn('Firestore snapshot fallback:', err);
        onStatusChange?.(false);
        onError?.(err);
      }
    );
  });

  return () => {
    disposed = true;
    unsubscribeAuth();
    if (unsubscribeSnapshot) {
      unsubscribeSnapshot();
    }
  };
}

export async function syncVideoToCloud(
  video: VideoEntry,
  options: { debounceMs?: number } = {}
): Promise<void> {
  if (!currentUser || !db) return;
  const debounceMs = options.debounceMs ?? 0;

  const existingTimer = pendingTimers.get(video.id);
  if (existingTimer) {
    clearTimeout(existingTimer);
    pendingTimers.delete(video.id);
  }

  if (debounceMs > 0) {
    pendingVideos.set(video.id, video);
    const timer = setTimeout(() => {
      pendingTimers.delete(video.id);
      const latest = pendingVideos.get(video.id);
      pendingVideos.delete(video.id);
      if (latest) {
        void writeVideoDocNow(latest);
      }
    }, debounceMs);
    pendingTimers.set(video.id, timer);
    return;
  }

  pendingVideos.delete(video.id);
  await writeVideoDocNow(video);
}

export async function deleteVideoFromCloud(videoId: string): Promise<void> {
  const existingTimer = pendingTimers.get(videoId);
  if (existingTimer) {
    clearTimeout(existingTimer);
    pendingTimers.delete(videoId);
  }
  pendingVideos.delete(videoId);

  if (!currentUser || !db) return;
  const docRef = getUserVideoDoc(currentUser.uid, videoId);
  if (!docRef) return;
  try {
    await deleteDoc(docRef);
  } catch (err) {
    console.warn('Could not delete video from cloud:', err);
  }
}

export async function syncAllVideosToCloud(videos: VideoEntry[]): Promise<void> {
  if (!currentUser || !db) return;
  for (const video of videos) {
    await syncVideoToCloud(video);
  }
}

export async function flushPendingCloudWrites(): Promise<void> {
  for (const [id, timer] of pendingTimers.entries()) {
    clearTimeout(timer);
    pendingTimers.delete(id);
  }
  const queued = Array.from(pendingVideos.values());
  pendingVideos.clear();
  for (const video of queued) {
    await writeVideoDocNow(video);
  }
}
