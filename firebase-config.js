// ============================================
// MOCK FIREBASE CONFIGURATION (LOCAL STORAGE)
// ============================================
// This file replaces the live Firebase connection with a local mock database.
// This allows the app to run without any external Firebase setup.

// --- Seeding Mock Database ---
const defaultUsers = {
  "uid-staff": {
    email: "staff@college.edu", 
    role: "staff", 
    name: "Professor Smith",
    designation: "Assistant Professor",
    department: "Computer Science",
    employeeId: "STF-1024"
  },
  "uid-hod": { 
    email: "hod@college.edu", 
    role: "hod", 
    name: "Dr. Jones",
    designation: "Professor & HOD",
    department: "Computer Science",
    employeeId: "HOD-2048"
  },
  "uid-principal": { 
    email: "principal@college.edu", 
    role: "principal", 
    name: "Dr. Williams",
    designation: "Principal",
    department: "Administration",
    employeeId: "PRN-4096"
  },
  "uid-vishwa": { 
    email: "vishwabalamurugan24@gmail.com", 
    phone: "9025638939",
    role: "staff", 
    name: "Professor Vishwa",
    designation: "Assistant Professor",
    department: "Computer Science",
    employeeId: "STF-1025"
  },
  "uid-vinith": { 
    email: "vinith204l@gmail.com", 
    phone: "8838218305",
    role: "hod", 
    name: "Dr. Vinith",
    designation: "Professor & HOD",
    department: "Electronics & Communication",
    employeeId: "HOD-2049"
  }
};
const credentials = {
  "staff@college.edu": { uid: "uid-staff", password: "password123" },
  "hod@college.edu": { uid: "uid-hod", password: "password123" },
  "principal@college.edu": { uid: "uid-principal", password: "password123" },
  "vishwabalamurugan24@gmail.com": { uid: "uid-vishwa", password: "password123" },
  "vinith204l@gmail.com": { uid: "uid-vinith", password: "password123" }
};

const defaultLeaves = [
  { id: "leave-1", userId: "uid-staff", userName: "Professor Smith", type: "Casual Leave", duration: "2 days", reason: "Family function", status: "Pending", date: "2026-08-03" },
  { id: "leave-2", userId: "uid-staff", userName: "Professor Smith", type: "Duty Leave", duration: "1 day", reason: "Workshop attendance", status: "Approved", date: "2026-07-28" }
];

const defaultSettings = {
  calendarLock: true,
  visibility: "all",
  backupSchedule: "11:45 PM"
};

const existingUsers = localStorage.getItem("mock_firestore_users");
if (!existingUsers) {
  localStorage.setItem("mock_firestore_users", JSON.stringify(defaultUsers));
} else {
  const parsed = JSON.parse(existingUsers);
  let updated = false;
  for (const [uid, udata] of Object.entries(defaultUsers)) {
    if (!parsed[uid]) {
      parsed[uid] = udata;
      updated = true;
    }
  }
  if (updated) {
    localStorage.setItem("mock_firestore_users", JSON.stringify(parsed));
  }
}

const existingCreds = localStorage.getItem("mock_auth_credentials");
if (existingCreds) {
  const parsedCreds = JSON.parse(existingCreds);
  let updatedCreds = false;
  for (const [email, cdata] of Object.entries(credentials)) {
    if (!parsedCreds[email] || parsedCreds[email].password !== cdata.password) {
      parsedCreds[email] = cdata;
      updatedCreds = true;
    }
  }
  if (updatedCreds) {
    localStorage.setItem("mock_auth_credentials", JSON.stringify(parsedCreds));
  }
} else {
  localStorage.setItem("mock_auth_credentials", JSON.stringify(credentials));
}

if (!localStorage.getItem("mock_firestore_leaves")) {
  localStorage.setItem("mock_firestore_leaves", JSON.stringify(defaultLeaves));
}
if (!localStorage.getItem("mock_firestore_settings")) {
  localStorage.setItem("mock_firestore_settings", JSON.stringify(defaultSettings));
}

// --- Mock Firebase Core objects ---
export const auth = {
  currentUser: null
};

export const db = {};

// --- Mock Authentication API ---
export async function signInWithEmailAndPassword(authObj, email, password) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const creds = JSON.parse(localStorage.getItem("mock_auth_credentials") || "{}");
  const userCred = creds[email.toLowerCase()];

  if (!userCred || userCred.password !== password) {
    const error = new Error("Incorrect email or password.");
    error.code = "auth/invalid-credential";
    throw error;
  }

  const user = {
    uid: userCred.uid,
    email: email.toLowerCase()
  };

  auth.currentUser = user;
  localStorage.setItem("mock_auth_current_user", JSON.stringify(user));
  return { user };
}

export async function signOut(authObj) {
  auth.currentUser = null;
  localStorage.removeItem("mock_auth_current_user");
}

export function onAuthStateChanged(authObj, callback) {
  const savedUser = localStorage.getItem("mock_auth_current_user");
  const user = savedUser ? JSON.parse(savedUser) : null;
  auth.currentUser = user;

  // Run the callback asynchronously to match Firebase behavior
  setTimeout(() => {
    callback(user);
  }, 10);

  // Return unsubscribe function
  return () => {};
}

// --- Mock Firestore API ---
export function doc(dbObj, collection, docId) {
  return { collection, docId };
}

export async function getDoc(docRef) {
  await new Promise(resolve => setTimeout(resolve, 150));

  if (docRef.collection === "users") {
    const users = JSON.parse(localStorage.getItem("mock_firestore_users") || "{}");
    const userData = users[docRef.docId];
    return {
      exists: () => !!userData,
      data: () => userData
    };
  }

  if (docRef.collection === "settings") {
    const settings = JSON.parse(localStorage.getItem("mock_firestore_settings") || "{}");
    return {
      exists: () => Object.keys(settings).length > 0,
      data: () => settings
    };
  }

  return {
    exists: () => false,
    data: () => null
  };
}

export function collection(dbObj, collectionName) {
  return { collectionName };
}

export async function getDocs(collectionRef) {
  await new Promise(resolve => setTimeout(resolve, 150));
  const name = collectionRef.collectionName;
  const list = JSON.parse(localStorage.getItem(`mock_firestore_${name}`) || "[]");
  return {
    docs: list.map(item => ({
      id: item.id,
      data: () => item
    }))
  };
}

export async function addDoc(collectionRef, data) {
  await new Promise(resolve => setTimeout(resolve, 150));
  const name = collectionRef.collectionName;
  const list = JSON.parse(localStorage.getItem(`mock_firestore_${name}`) || "[]");
  const newDoc = { id: `id-${Date.now()}`, ...data };
  list.push(newDoc);
  localStorage.setItem(`mock_firestore_${name}`, JSON.stringify(list));
  return { id: newDoc.id };
}

export async function updateDoc(docRef, data) {
  await new Promise(resolve => setTimeout(resolve, 150));
  const name = docRef.collection;
  if (name === "leaves") {
    const list = JSON.parse(localStorage.getItem(`mock_firestore_leaves`) || "[]");
    const index = list.findIndex(item => item.id === docRef.docId);
    if (index !== -1) {
      list[index] = { ...list[index], ...data };
      localStorage.setItem(`mock_firestore_leaves`, JSON.stringify(list));
    }
  } else if (name === "users") {
    const users = JSON.parse(localStorage.getItem("mock_firestore_users") || "{}");
    if (users[docRef.docId]) {
      users[docRef.docId] = { ...users[docRef.docId], ...data };
      localStorage.setItem("mock_firestore_users", JSON.stringify(users));
    }
  } else if (name === "settings") {
    const settings = JSON.parse(localStorage.getItem("mock_firestore_settings") || "{}");
    const updated = { ...settings, ...data };
    localStorage.setItem("mock_firestore_settings", JSON.stringify(updated));
  }
}
