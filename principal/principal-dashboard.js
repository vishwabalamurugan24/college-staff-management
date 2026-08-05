import { auth, db, onAuthStateChanged, collection, getDocs } from "../firebase-config.js";

const facultyStrengthEl = document.getElementById("stat-faculty-strength");
const approvedLeavesEl = document.getElementById("stat-approved-leaves");

async function loadPrincipalStats() {
  try {
    // 1. Get all staff/HOD users to compute faculty strength
    const usersCol = collection(db, "users");
    const usersSnap = await getDocs(usersCol);
    const users = usersSnap.docs.map(doc => doc.data());
    
    const facultyCount = users.filter(u => u.role === "staff" || u.role === "hod").length;
    if (facultyStrengthEl) {
      facultyStrengthEl.textContent = String(facultyCount).padStart(2, '0');
    }

    // 2. Count approved leaves
    const leavesCol = collection(db, "leaves");
    const leavesSnap = await getDocs(leavesCol);
    const approvedLeaves = leavesSnap.docs
      .map(doc => doc.data())
      .filter(l => l.status === "Approved").length;

    if (approvedLeavesEl) {
      approvedLeavesEl.textContent = String(approvedLeaves).padStart(2, '0');
    }
  } catch (error) {
    console.error("Error loading Principal stats:", error);
  }
}

let deptChartInstance = null;
let classChartInstance = null;

function initCharts() {
  const deptCanvas = document.getElementById("deptPerformanceChart");
  const classCanvas = document.getElementById("classPerformanceChart");

  if (!deptCanvas || !classCanvas) return;

  const ctx1 = deptCanvas.getContext("2d");
  const ctx2 = classCanvas.getContext("2d");

  // Create gradients
  const blueGradient = ctx1.createLinearGradient(0, 0, 0, 250);
  blueGradient.addColorStop(0, "rgba(59, 110, 245, 0.7)");
  blueGradient.addColorStop(1, "rgba(59, 110, 245, 0.05)");

  const greenGradient = ctx2.createLinearGradient(0, 0, 0, 250);
  greenGradient.addColorStop(0, "rgba(16, 185, 129, 0.4)");
  greenGradient.addColorStop(1, "rgba(16, 185, 129, 0.0)");

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: "#131b2e",
        titleColor: "#ffffff",
        bodyColor: "#c3c9d6",
        borderColor: "#1f2a44",
        borderWidth: 1,
        padding: 10,
        displayColors: false
      }
    },
    scales: {
      x: {
        grid: {
          color: "#1f2a44"
        },
        ticks: {
          color: "#8b93a7",
          font: {
            family: "'Segoe UI', sans-serif",
            size: 11
          }
        }
      },
      y: {
        min: 0,
        max: 5,
        grid: {
          color: "#1f2a44"
        },
        ticks: {
          color: "#8b93a7",
          stepSize: 1,
          font: {
            family: "'Segoe UI', sans-serif",
            size: 11
          }
        }
      }
    }
  };

  // 1. Department Chart
  if (deptChartInstance) {
    deptChartInstance.destroy();
  }
  deptChartInstance = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: ['Comp Sci', 'ECE', 'EEE', 'Mechanical', 'Civil'],
      datasets: [{
        label: 'Academic/Operational Rating',
        data: [4.8, 4.5, 4.4, 4.0, 3.8],
        backgroundColor: blueGradient,
        borderColor: '#3b6ef5',
        borderWidth: 2,
        borderRadius: 6,
        hoverBackgroundColor: 'rgba(59, 110, 245, 0.95)',
      }]
    },
    options: chartOptions
  });

  // 2. Class Chart
  if (classChartInstance) {
    classChartInstance.destroy();
  }
  classChartInstance = new Chart(ctx2, {
    type: 'line',
    data: {
      labels: ['I Year', 'II Year', 'III Year', 'IV Year'],
      datasets: [{
        label: 'Class Grade Point Average',
        data: [4.1, 4.3, 4.6, 4.8],
        fill: true,
        backgroundColor: greenGradient,
        borderColor: '#10b981',
        borderWidth: 3,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4
      }]
    },
    options: chartOptions
  });
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    loadPrincipalStats();
    initCharts();
  }
});

