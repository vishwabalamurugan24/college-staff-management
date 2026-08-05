import { auth, db, onAuthStateChanged, collection, getDocs, addDoc } from "../firebase-config.js";

const leavesHistoryTbody = document.getElementById("leaves-history-tbody");
const leaveRequestForm = document.getElementById("leave-request-form");
const leaveTypeSelect = document.getElementById("leave-type");
const leaveDurationInput = document.getElementById("leave-duration");
const leaveReasonInput = document.getElementById("leave-reason");
const submitLeaveBtn = document.getElementById("submit-leave-btn");

let currentUser = null;

async function loadLeaveHistory(userId) {
  if (!leavesHistoryTbody) return;

  try {
    const leavesCol = collection(db, "leaves");
    const snapshot = await getDocs(leavesCol);
    
    // Filter leaves for this specific user
    const userLeaves = snapshot.docs
      .map(doc => doc.data())
      .filter(leave => leave.userId === userId)
      // Sort by date descending
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (userLeaves.length === 0) {
      leavesHistoryTbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: #8b93a7;">No leave applications found.</td>
        </tr>
      `;
      return;
    }

    leavesHistoryTbody.innerHTML = userLeaves.map(leave => {
      let statusClass = "status-pending";
      if (leave.status === "Approved") statusClass = "status-approved";
      if (leave.status === "Rejected") statusClass = "status-rejected";

      return `
        <tr>
          <td>${leave.date}</td>
          <td>${leave.type}</td>
          <td>${leave.duration}</td>
          <td>${leave.reason}</td>
          <td><span class="status-pill ${statusClass}">${leave.status}</span></td>
        </tr>
      `;
    }).join("");
  } catch (error) {
    console.error("Error loading leave history:", error);
    leavesHistoryTbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: #ef4444;">Failed to load leave history.</td>
      </tr>
    `;
  }
}

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    loadLeaveHistory(user.uid);
  }
});

if (leaveRequestForm) {
  leaveRequestForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    submitLeaveBtn.disabled = true;
    submitLeaveBtn.textContent = "Submitting...";

    const type = leaveTypeSelect.value;
    const duration = leaveDurationInput.value.trim();
    const reason = leaveReasonInput.value.trim();
    const today = new Date().toISOString().split("T")[0];

    try {
      const leavesCol = collection(db, "leaves");
      await addDoc(leavesCol, {
        userId: currentUser.uid,
        userName: currentUser.email === "staff@college.edu" ? "Professor Smith" : currentUser.email,
        type,
        duration,
        reason,
        status: "Pending",
        date: today
      });

      // Clear form
      leaveDurationInput.value = "";
      leaveReasonInput.value = "";

      // Reload list
      await loadLeaveHistory(currentUser.uid);
    } catch (error) {
      console.error("Error submitting leave request:", error);
      alert("Failed to submit leave request. Please try again.");
    } finally {
      submitLeaveBtn.disabled = false;
      submitLeaveBtn.textContent = "Submit Request";
    }
  });
}
