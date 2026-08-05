import { auth, db, onAuthStateChanged, doc, getDoc } from "../firebase-config.js";

const profileName = document.getElementById("profile-name");
const profileDesignation = document.getElementById("profile-designation");
const profileDepartment = document.getElementById("profile-department");
const profileEmpid = document.getElementById("profile-empid");

onAuthStateChanged(auth, async (user) => {
  if (user) {
    try {
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const data = userSnap.data();
        if (profileName) profileName.textContent = data.name || "N/A";
        if (profileDesignation) profileDesignation.textContent = data.designation || "N/A";
        if (profileDepartment) profileDepartment.textContent = data.department || "N/A";
        if (profileEmpid) profileEmpid.textContent = data.employeeId || "N/A";
      } else {
        console.warn("User document not found in Firestore.");
      }
    } catch (error) {
      console.error("Error loading user profile details:", error);
    }
  }
});
