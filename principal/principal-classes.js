import { auth, db, onAuthStateChanged } from "../firebase-config.js";

// Mock Database of Classes with Grades and Toppers
const classesData = {
  "I-CSE": {
    name: "I Year CSE",
    avgGpa: "4.10",
    passRate: "92%",
    totalStudents: 60,
    topper: {
      name: "Alice Green",
      roll: "CSE-26-004",
      gpa: "4.92",
      initials: "AG"
    },
    gradeDistribution: [12, 28, 15, 3, 2], // A+, A, B+, B, C/Fail
    subjects: [
      { name: "Programming in C", faculty: "Prof. Alan Turing", avg: "A", pass: "95%" },
      { name: "Mathematics I", faculty: "Dr. Euler", avg: "B+", pass: "88%" },
      { name: "Digital Logic", faculty: "Dr. Shannon", avg: "A", pass: "93%" }
    ]
  },
  "II-CSE": {
    name: "II Year CSE",
    avgGpa: "4.30",
    passRate: "94%",
    totalStudents: 58,
    topper: {
      name: "Bob Smith",
      roll: "CSE-25-012",
      gpa: "4.95",
      initials: "BS"
    },
    gradeDistribution: [15, 25, 12, 4, 2],
    subjects: [
      { name: "Data Structures", faculty: "Prof. Smith", avg: "A", pass: "96%" },
      { name: "Discrete Math", faculty: "Dr. Lovelace", avg: "A", pass: "91%" },
      { name: "Computer Architecture", faculty: "Prof. Von Neumann", avg: "B+", pass: "95%" }
    ]
  },
  "III-CSE": {
    name: "III Year CSE",
    avgGpa: "4.60",
    passRate: "98%",
    totalStudents: 64,
    topper: {
      name: "Charlie Brown",
      roll: "CSE-24-001",
      gpa: "4.98",
      initials: "CB"
    },
    gradeDistribution: [22, 30, 10, 2, 0],
    subjects: [
      { name: "Database Systems", faculty: "Dr. Jones", avg: "A+", pass: "100%" },
      { name: "Operating Systems", faculty: "Prof. Ritchie", avg: "A", pass: "97%" },
      { name: "Theory of Computation", faculty: "Dr. Chomsky", avg: "A", pass: "96%" }
    ]
  },
  "IV-CSE": {
    name: "IV Year CSE",
    avgGpa: "4.80",
    passRate: "99%",
    totalStudents: 55,
    topper: {
      name: "Diana Prince",
      roll: "CSE-23-018",
      gpa: "5.00",
      initials: "DP"
    },
    gradeDistribution: [28, 22, 4, 1, 0],
    subjects: [
      { name: "Artificial Intelligence", faculty: "Prof. McCarthy", avg: "A+", pass: "100%" },
      { name: "Compiler Design", faculty: "Dr. Aho", avg: "A", pass: "98%" },
      { name: "Distributed Systems", faculty: "Prof. Lamport", avg: "A+", pass: "100%" }
    ]
  },
  "I-ECE": {
    name: "I Year ECE",
    avgGpa: "4.00",
    passRate: "91%",
    totalStudents: 62,
    topper: {
      name: "Ethan Hunt",
      roll: "ECE-26-022",
      gpa: "4.88",
      initials: "EH"
    },
    gradeDistribution: [10, 26, 18, 5, 3],
    subjects: [
      { name: "Network Analysis", faculty: "Prof. Kirchhoff", avg: "B+", pass: "89%" },
      { name: "Electronic Devices", faculty: "Dr. Shockley", avg: "A", pass: "92%" },
      { name: "Mathematics I", faculty: "Dr. Euler", avg: "A", pass: "92%" }
    ]
  },
  "II-ECE": {
    name: "II Year ECE",
    avgGpa: "4.20",
    passRate: "93%",
    totalStudents: 60,
    topper: {
      name: "Fiona Gallagher",
      roll: "ECE-25-007",
      gpa: "4.91",
      initials: "FG"
    },
    gradeDistribution: [14, 26, 14, 4, 2],
    subjects: [
      { name: "Signals & Systems", faculty: "Dr. Fourier", avg: "A", pass: "95%" },
      { name: "Analog Circuits", faculty: "Dr. Widlar", avg: "B+", pass: "90%" },
      { name: "Electromagnetics", faculty: "Prof. Maxwell", avg: "A", pass: "94%" }
    ]
  },
  "III-ECE": {
    name: "III Year ECE",
    avgGpa: "4.40",
    passRate: "95%",
    totalStudents: 56,
    topper: {
      name: "George Cooper",
      roll: "ECE-24-031",
      gpa: "4.94",
      initials: "GC"
    },
    gradeDistribution: [18, 24, 11, 2, 1],
    subjects: [
      { name: "Microprocessors", faculty: "Dr. Faggin", avg: "A", pass: "96%" },
      { name: "Control Systems", faculty: "Dr. Nyquist", avg: "A+", pass: "98%" },
      { name: "Digital Signal Processing", faculty: "Prof. Oppenheim", avg: "A", pass: "92%" }
    ]
  },
  "IV-ECE": {
    name: "IV Year ECE",
    avgGpa: "4.70",
    passRate: "97%",
    totalStudents: 52,
    topper: {
      name: "Hannah Abbott",
      roll: "ECE-23-009",
      gpa: "4.97",
      initials: "HA"
    },
    gradeDistribution: [23, 21, 6, 2, 0],
    subjects: [
      { name: "Wireless Comm", faculty: "Prof. Marconi", avg: "A+", pass: "100%" },
      { name: "VLSI Design", faculty: "Dr. Mead", avg: "A", pass: "96%" },
      { name: "Satellite Comm", faculty: "Prof. Clarke", avg: "A+", pass: "96%" }
    ]
  },
  "I-MECH": {
    name: "I Year MECH",
    avgGpa: "3.70",
    passRate: "86%",
    totalStudents: 50,
    topper: {
      name: "Ian Malcolm",
      roll: "MCH-26-015",
      gpa: "4.76",
      initials: "IM"
    },
    gradeDistribution: [6, 20, 16, 5, 3],
    subjects: [
      { name: "Engineering Mechanics", faculty: "Prof. Newton", avg: "B", pass: "84%" },
      { name: "Thermodynamics", faculty: "Dr. Joule", avg: "B+", pass: "86%" },
      { name: "Graphics Lab", faculty: "Prof. Da Vinci", avg: "A", pass: "88%" }
    ]
  },
  "II-MECH": {
    name: "II Year MECH",
    avgGpa: "3.80",
    passRate: "88%",
    totalStudents: 48,
    topper: {
      name: "Julia Roberts",
      roll: "MCH-25-003",
      gpa: "4.79",
      initials: "JR"
    },
    gradeDistribution: [8, 18, 14, 6, 2],
    subjects: [
      { name: "Fluid Mechanics", faculty: "Dr. Bernoulli", avg: "B+", pass: "90%" },
      { name: "Kinematics", faculty: "Prof. Watt", avg: "B", pass: "85%" },
      { name: "Material Science", faculty: "Dr. Gibbs", avg: "A", pass: "89%" }
    ]
  },
  "III-MECH": {
    name: "III Year MECH",
    avgGpa: "4.00",
    passRate: "90%",
    totalStudents: 45,
    topper: {
      name: "Kevin Hart",
      roll: "MCH-24-022",
      gpa: "4.85",
      initials: "KH"
    },
    gradeDistribution: [10, 20, 10, 4, 1],
    subjects: [
      { name: "Heat Transfer", faculty: "Prof. Fourier", avg: "A", pass: "93%" },
      { name: "Machine Design", faculty: "Dr. Diesel", avg: "B+", pass: "88%" },
      { name: "Manufacturing Technology", faculty: "Prof. Taylor", avg: "A", pass: "90%" }
    ]
  },
  "IV-MECH": {
    name: "IV Year MECH",
    avgGpa: "4.30",
    passRate: "93%",
    totalStudents: 42,
    topper: {
      name: "Laura Croft",
      roll: "MCH-23-010",
      gpa: "4.90",
      initials: "LC"
    },
    gradeDistribution: [12, 20, 8, 2, 0],
    subjects: [
      { name: "CAD/CAM", faculty: "Prof. Sutherland", avg: "A", pass: "95%" },
      { name: "Robotics", faculty: "Dr. Asimov", avg: "A", pass: "95%" },
      { name: "Power Plant Eng", faculty: "Dr. Rankine", avg: "B+", pass: "90%" }
    ]
  }
};

let gradeChartInstance = null;

// UI Elements
const listContainer = document.getElementById("classes-list-container");
const noClassSelectedView = document.getElementById("no-class-selected");
const classAnalyticsView = document.getElementById("class-analytics-content");

// Details Elements
const averageGpaEl = document.getElementById("detail-average-gpa");
const passPercentageEl = document.getElementById("detail-pass-percentage");
const totalStudentsEl = document.getElementById("detail-total-students");
const topperAvatarEl = document.getElementById("detail-topper-avatar");
const topperNameEl = document.getElementById("detail-topper-name");
const topperRollEl = document.getElementById("detail-topper-roll");
const topperGpaEl = document.getElementById("detail-topper-gpa");
const subjectTbody = document.getElementById("subject-grades-tbody");

function initClassesPage() {
  if (!listContainer) return;

  // Render class buttons list
  listContainer.innerHTML = Object.entries(classesData).map(([key, data]) => {
    return `
      <button class="class-btn" data-class-key="${key}">
        <span>${data.name}</span>
        <span class="class-btn-grade status-pill status-approved" style="background: rgba(59, 110, 245, 0.15); color: #3b6ef5; border: 1px solid rgba(59, 110, 245, 0.3);">
          GPA ${data.avgGpa}
        </span>
      </button>
    `;
  }).join("");

  // Add click listener
  const buttons = listContainer.querySelectorAll(".class-btn");
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active class from all
      buttons.forEach(b => b.classList.remove("active"));
      // Add active class to clicked
      btn.classList.add("active");
      // Load details
      loadClassDetails(btn.dataset.classKey);
    });
  });
}

function loadClassDetails(key) {
  const classObj = classesData[key];
  if (!classObj) return;

  // Toggle views
  if (noClassSelectedView) noClassSelectedView.classList.add("hidden");
  if (classAnalyticsView) classAnalyticsView.classList.remove("hidden");

  // Load general stats
  if (averageGpaEl) averageGpaEl.textContent = classObj.avgGpa;
  if (passPercentageEl) passPercentageEl.textContent = classObj.passRate;
  if (totalStudentsEl) totalStudentsEl.textContent = classObj.totalStudents;

  // Load topper details
  if (topperAvatarEl) topperAvatarEl.textContent = classObj.topper.initials;
  if (topperNameEl) topperNameEl.textContent = classObj.topper.name;
  if (topperRollEl) topperRollEl.textContent = `Roll No: ${classObj.topper.roll}`;
  if (topperGpaEl) topperGpaEl.textContent = `GPA: ${classObj.topper.gpa} / 5.00`;

  // Load Grade Distribution Chart
  const chartCanvas = document.getElementById("gradeDistributionChart");
  if (chartCanvas) {
    const ctx = chartCanvas.getContext("2d");
    
    if (gradeChartInstance) {
      gradeChartInstance.destroy();
    }
    
    gradeChartInstance = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["A+", "A", "B+", "B", "C/Below"],
        datasets: [{
          data: classObj.gradeDistribution,
          backgroundColor: [
            "#10b981", // A+
            "#3b6ef5", // A
            "#f59e0b", // B+
            "#a78bfa", // B
            "#ef4444"  // C/Below
          ],
          borderColor: "#131b2e",
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "right",
            labels: {
              color: "#c3c9d6",
              boxWidth: 12,
              font: {
                family: "'Segoe UI', sans-serif",
                size: 11
              }
            }
          },
          tooltip: {
            backgroundColor: "#131b2e",
            titleColor: "#ffffff",
            bodyColor: "#c3c9d6",
            borderColor: "#1f2a44",
            borderWidth: 1,
            padding: 8,
            displayColors: true
          }
        },
        cutout: "65%"
      }
    });
  }

  // Load Subject Grades Table
  if (subjectTbody) {
    subjectTbody.innerHTML = classObj.subjects.map(sub => {
      let badgeStyle = "status-approved";
      if (sub.avg.startsWith("B")) {
        badgeStyle = "status-pending";
      } else if (sub.avg.startsWith("C")) {
        badgeStyle = "status-rejected";
      }

      return `
        <tr>
          <td><strong>${sub.name}</strong></td>
          <td>${sub.faculty}</td>
          <td><span class="status-pill ${badgeStyle}">${sub.avg}</span></td>
          <td>${sub.pass}</td>
        </tr>
      `;
    }).join("");
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    initClassesPage();
  }
});
