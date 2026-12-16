const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore();

async function callerProfile(request) {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Please sign in.');
  const snap = await db.collection('users').doc(request.auth.uid).get();
  if (!snap.exists || snap.data().active !== true) throw new HttpsError('permission-denied', 'Active user profile required.');
  return { uid: request.auth.uid, ...snap.data() };
}

exports.listManagedAccounts = onCall(async (request) => {
  const caller = await callerProfile(request);
  if (!['master', 'admin', 'staff'].includes(caller.role)) throw new HttpsError('permission-denied', 'Not permitted.');
  if (caller.role === 'staff') {
    const authUser = await getAuth().getUser(caller.uid);
    return { accounts: [{ uid: caller.uid, role: 'staff', name: caller.name || '', email: authUser.email || '' }] };
  }
  const snap = await db.collection('users').get();
  const accounts = [];
  for (const d of snap.docs) {
    const data = d.data();
    if (data.active !== true) continue;
    if (caller.role === 'admin' && data.role !== 'staff' && d.id !== caller.uid) continue;
    try {
      const au = await getAuth().getUser(d.id);
      accounts.push({ uid: d.id, role: data.role || 'staff', name: data.name || '', email: au.email || '' });
    } catch (_) {}
  }
  return { accounts };
});

exports.setAccountPassword = onCall(async (request) => {
  const caller = await callerProfile(request);
  const targetUid = String(request.data?.targetUid || '');
  const password = String(request.data?.password || '');
  if (!targetUid) throw new HttpsError('invalid-argument', 'Select an account.');
  if (password.length < 8 || password.length > 128) throw new HttpsError('invalid-argument', 'Password must be 8 to 128 characters.');
  const self = targetUid === caller.uid;
  if (!self && !['master', 'admin'].includes(caller.role)) throw new HttpsError('permission-denied', 'Staff can change only their own password.');
  const targetSnap = await db.collection('users').doc(targetUid).get();
  if (!targetSnap.exists || targetSnap.data().active !== true) throw new HttpsError('not-found', 'Active target account not found.');
  const targetRole = targetSnap.data().role || 'staff';
  if (!self && caller.role === 'admin' && targetRole !== 'staff') throw new HttpsError('permission-denied', 'Admin can change Staff passwords only.');
  if (!self && caller.role === 'master' && !['admin', 'staff'].includes(targetRole)) throw new HttpsError('permission-denied', 'Master Admin can manage Admin and Staff accounts only.');
  if (!self && !['master', 'admin'].includes(caller.role)) throw new HttpsError('permission-denied', 'Not permitted.');
  await getAuth().updateUser(targetUid, { password });
  await db.collection('passwordAudit').add({ changedBy: caller.uid, targetUid, targetRole, changedAt: new Date().toISOString() });
  return { success: true };
});
