import { auth, db, onAuthStateChanged, collection, getDocs } from "../firebase-config.js";

const facultyCountEl = document.getElementById("stat-faculty-count");
const leaveRequestsEl = document.getElementById("stat-leave-requests");
const pendingReviewsEl = document.getElementById("stat-pending-reviews");

async function loadStats() {
  try {
    // 1. Get all users and filter by role === "staff"
    const usersCol = collection(db, "users");
    const usersSnap = await getDocs(usersCol);
    const facultyCount = usersSnap.docs
      .map(doc => doc.data())
      .filter(u => u.role === "staff").length;
    
    if (facultyCountEl) {
      facultyCountEl.textContent = String(facultyCount).padStart(2, '0');
    }

    // 2. Get all leave requests
    const leavesCol = collection(db, "leaves");
    const leavesSnap = await getDocs(leavesCol);
    const leaves = leavesSnap.docs.map(doc => doc.data());
    
    const totalRequests = leaves.length;
    const pendingReviews = leaves.filter(l => l.status === "Pending").length;

    if (leaveRequestsEl) {
      leaveRequestsEl.textContent = String(totalRequests).padStart(2, '0');
    }
    if (pendingReviewsEl) {
      pendingReviewsEl.textContent = String(pendingReviews).padStart(2, '0');
    }

  } catch (error) {
    console.error("Error loading stats:", error);
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    loadStats();
  }
});
