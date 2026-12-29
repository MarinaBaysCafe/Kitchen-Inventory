// Google sign-in and Firestore sync. Data lives in kitchenInventory/{uid}, apart from the other apps.
const V = "https://www.gstatic.com/firebasejs/13.4.0/firebase-";
const config = {
  apiKey: "AIzaSyAZLxSYJ89m4K3nK4hAvP1uOxq7BeOPZWY",
  authDomain: "mbc-data-e96f2.firebaseapp.com",
  projectId: "mbc-data-e96f2",
  storageBucket: "mbc-data-e96f2.firebasestorage.app",
  messagingSenderId: "525687738079",
  appId: "1:525687738079:web:6f1f6fa73f58aa85dd236a",
  measurementId: "G-GBPC9T7MSB"
};
const status = t => $("status").textContent = t;

try {
  const [{ initializeApp }, A, F] = await Promise.all([import(V + "app.js"), import(V + "auth.js"), import(V + "firestore.js")]);
  const app = initializeApp(config), auth = A.getAuth(app), fs = F.getFirestore(app);
  import(V + "analytics.js").then(m => m.getAnalytics(app)).catch(() => {});

  let uid, stops = [], timer, redraw = false;
  const meta = () => F.doc(fs, "kitchenInventory", uid);
  const dayRef = d => F.doc(fs, "kitchenInventory", uid, "days", d);
  const fail = e => status(e.code === "permission-denied" ? "Sync blocked: check Firestore rules" : "Sync problem. Saved on this device");

  // Do not redraw while someone is typing.
  const refresh = () => {
    if (document.activeElement?.matches("#list input, #list select, #who, #branch")) redraw = true;
    else { redraw = false; render(); }
  };
  document.addEventListener("focusout", () => setTimeout(() => redraw && refresh()));

  async function push() {
    const mine = db, key = KEY;
    for (const id of Object.keys(mine.dirty)) {
      if (KEY !== key) return;
      const isMeta = id === "_meta", t = isMeta ? mine.metaT : mine.days[id]?.t;
      const data = isMeta
        ? { catalog: mine.catalog, branch: mine.branch || "", branches: mine.branches || [], units: mine.units || null, t }
        : { who: mine.days[id].who || "", items: mine.days[id].items, t };
      try {
        await F.setDoc(isMeta ? meta() : dayRef(id), { ...JSON.parse(JSON.stringify(data)), s: F.serverTimestamp() });
      } catch (e) { return fail(e); }
      if (KEY === key && t === (isMeta ? db.metaT : db.days[id]?.t)) { delete db.dirty[id]; persist(); }
    }
    if (!Object.keys(db.dirty).length) status("Synced");
  }
  // Waits for a pause in typing to save on writes (the free quota is shared with other apps).
  window.onsaved = () => {
    if (!uid) return;
    status("Saving...");
    clearTimeout(timer); timer = setTimeout(push, 1500);
  };
  addEventListener("online", () => window.onsaved());

  function listen() {
    let gotMeta, gotDays, empty = true, started = false;
    const start = () => {
      if (started || !gotMeta || !gotDays) return;
      started = true;
      if (empty && !Object.keys(db.days).length) offerGuest();
      window.onsaved();
    };
    stops = [F.onSnapshot(meta(), snap => {
      const d = snap.data();
      if (d && d.t > (db.metaT || 0) && valid({ days: {}, catalog: d.catalog })) {
        db.catalog = merge(d.catalog); db.branch = d.branch; db.branches = d.branches || db.branches; db.units = d.units || db.units; db.metaT = d.t; delete db.dirty._meta; persist(); refresh();
      }
      if (!snap.metadata.fromCache) { gotMeta = true; if (d) empty = false; start(); }
    }, fail),
    // Only days changed since the last visit are read.
    F.onSnapshot(F.query(F.collection(fs, "kitchenInventory", uid, "days"), F.where("s", ">", F.Timestamp.fromMillis(db.since || 0))), { includeMetadataChanges: true }, snap => {
      let changed = false;
      snap.forEach(doc => {
        const { s, ...d } = doc.data();
        if (!doc.metadata.hasPendingWrites && s) db.since = Math.max(db.since || 0, s.toMillis() - 1);
        if (d.items && d.t > (db.days[doc.id]?.t || 0)) { db.days[doc.id] = d; delete db.dirty[doc.id]; changed = true; }
      });
      persist(); if (changed) refresh();
      if (!snap.metadata.fromCache) { gotDays = true; if (!snap.empty) empty = false; start(); }
    }, fail)];
  }

  function offerGuest() {
    let guest;
    try { guest = JSON.parse(localStorage.getItem(BASE)); } catch { return; }
    if (!guest || !valid(guest) || !Object.keys(guest.days).length) return;
    if (!confirm("Add the records already on this device to your account?")) return;
    db.days = guest.days; db.catalog = merge(guest.catalog || defaults()); db.branch = guest.branch || ""; db.branches = guest.branches || []; db.units = guest.units;
    saveAll(); render();
  }

  A.onAuthStateChanged(auth, user => {
    stops.forEach(stop => stop()); stops = []; clearTimeout(timer);
    uid = user?.uid;
    load(uid ? BASE + ":" + uid : BASE); render();
    $("auth").textContent = user ? "Sign out" : "Sign in with Google";
    $("auth").disabled = false;
    status(user ? "Connecting... " + user.email : "Saved on this device only");
    if (user) listen();
  });
  $("auth").onclick = () => uid
    ? A.signOut(auth)
    : A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(e => alert("Sign in failed: " + e.code));
} catch {
  status("Offline. Saved on this device only");
}
