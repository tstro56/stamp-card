// Sign-in and saved data. Who may read or write is decided by the Firestore rules, not here.
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, collection, query, where, getDoc, getDocs, setDoc, deleteDoc, onSnapshot, terminate, clearIndexedDbPersistence } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyBNPADSrrGo11uUd7iJaK66tRwK1voUkeg',
  authDomain: 'stamp-card-4666b.firebaseapp.com',
  projectId: 'stamp-card-4666b',
  storageBucket: 'stamp-card-4666b.firebasestorage.app',
  messagingSenderId: '558349054056',
  appId: '1:558349054056:web:03f52d7a24aa526da90bdd',
});
const auth = getAuth(app);
const fs = initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
const $ = (i) => document.getElementById(i);
const gate = (msg, denied) => { $('gate').hidden = false; $('gate-m').textContent = msg; $('gate-out').hidden = !denied; $('gate-in').hidden = !!denied; };

// A write lands on this device at once and is sent when there is signal, so callers don't wait for the server.
const send = (p) => { p.catch((e) => denied(e) || dispatchEvent(new CustomEvent('savefail'))); return Promise.resolve(); };
const denied = (e) => { if (e?.code !== 'permission-denied') return false; gate(`${auth.currentUser?.email || 'This account'} doesn't have access to this stamp card.`, true); return true; };
const ref = (path) => {
  const r = doc(fs, path);
  return {
    get: async () => { const s = await getDoc(r); return { id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata }; },
    set: (d) => send(setDoc(r, d)),
    update: (d) => send(setDoc(r, d, { merge: true })),
    delete: () => send(deleteDoc(r)),
  };
};
const coll = (q) => ({
  where: (f, op, v) => coll(query(q, where(f, op, v))),
  get: () => getDocs(q),
  onSnapshot: (next, err) => onSnapshot(q, { includeMetadataChanges: true }, next, (e) => { denied(e); err?.(e); }),
});
const db = { doc: ref, collection: (c) => coll(collection(fs, c)) };

let ready;
const signedIn = new Promise((r) => { ready = r; });
window.claude = { use: async (n) => (n === 'db' ? signedIn : null) };
window.leave = async () => {
  try { await signOut(auth); localStorage.clear(); await terminate(fs); await clearIndexedDbPersistence(fs); } catch {}
  location.reload();
};

onAuthStateChanged(auth, (u) => {
  if (!u) { try { localStorage.removeItem('in'); } catch {} gate('Sign in with the Google account you share this card with.'); return; }
  try {
    localStorage.setItem('in', '1');
    if (!localStorage.getItem('who') && /^kat/i.test(u.displayName || '')) document.getElementById('who-katie').click();
  } catch {}
  $('gate').hidden = true;
  ready(db);
});
$('gate-in').addEventListener('click', async () => {
  $('gate-e').hidden = true;
  const g = new GoogleAuthProvider();
  g.setCustomParameters({ prompt: 'select_account' });
  try { await signInWithPopup(auth, g); } catch (e) {
    if (/popup-closed|cancelled-popup/.test(e?.code)) return;
    $('gate-e').textContent = e?.code === 'auth/popup-blocked' ? 'Your browser blocked the sign-in window. Allow pop-ups for this page and try again.' : `Sign-in didn't work (${e?.code || 'unknown'}). Try again.`;
    $('gate-e').hidden = false;
  }
});
$('gate-out').addEventListener('click', () => window.leave());
