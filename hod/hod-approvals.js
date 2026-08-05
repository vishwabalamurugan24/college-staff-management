import { auth, db, onAuthStateChanged, collection, getDocs, doc, updateDoc } from "../firebase-config.js";

const approvalsTbody = document.getElementById("approvals-tbody");

async function loadApprovalsQueue() {
  if (!approvalsTbody) return;

  try {
    const leavesCol = collection(db, "leaves");
    const snapshot = await getDocs(leavesCol);
    const leaves = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      // Sort by date descending
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (leaves.length === 0) {
      approvalsTbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: #8b93a7;">No requests in the approvals queue.</td>
        </tr>
      `;
      return;
    }

    approvalsTbody.innerHTML = leaves.map(leave => {
      let actionsHtml = "";
      if (leave.status === "Pending") {
        actionsHtml = `
          <button type="button" class="btn-approve" data-id="${leave.id}">Approve</button>
          <button type="button" class="btn-reject" data-id="${leave.id}">Reject</button>
        `;
      } else {
        let statusClass = "status-pending";
        if (leave.status === "Approved") statusClass = "status-approved";
        if (leave.status === "Rejected") statusClass = "status-rejected";
        actionsHtml = `<span class="status-pill ${statusClass}">${leave.status}</span>`;
      }

      return `
        <tr>
          <td><strong>${leave.userName || "Staff Member"}</strong></td>
          <td>${leave.type}</td>
          <td>${leave.duration}</td>
          <td>${leave.reason}</td>
          <td>${leave.date}</td>
          <td>${actionsHtml}</td>
        </tr>
      `;
    }).join("");

    // Attach button event handlers
    const approveBtns = approvalsTbody.querySelectorAll(".btn-approve");
    const rejectBtns = approvalsTbody.querySelectorAll(".btn-reject");

    approveBtns.forEach(btn => {
      btn.addEventListener("click", async (e) => {
        const leaveId = e.target.dataset.id;
        await handleAction(leaveId, "Approved");
      });
    });

    rejectBtns.forEach(btn => {
      btn.addEventListener("click", async (e) => {
        const leaveId = e.target.dataset.id;
        await handleAction(leaveId, "Rejected");
      });
    });

  } catch (error) {
    console.error("Error loading approvals queue:", error);
    approvalsTbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: #ef4444;">Failed to load approvals queue.</td>
      </tr>
    `;
  }
}

async function handleAction(leaveId, status) {
  try {
    const leaveRef = doc(db, "leaves", leaveId);
    await updateDoc(leaveRef, { status });
    // Reload lists
    await loadApprovalsQueue();
  } catch (error) {
    console.error(`Failed to update leave ${leaveId} to ${status}:`, error);
    alert("Could not update request status. Please try again.");
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    loadApprovalsQueue();
  }
});
