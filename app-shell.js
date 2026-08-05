import { auth, db, onAuthStateChanged, signOut, doc, getDoc } from "./firebase-config.js";

const roleHomes = {
  staff: "../staff/dashboard.html",
  hod: "../hod/dashboard.html",
  principal: "../principal/dashboard.html"
};

const expectedRole = document.body.dataset.role;
const activePage = document.body.dataset.page;
const statusMessage = document.getElementById("status-message");
const emailText = document.getElementById("current-user-email");
const roleText = document.getElementById("current-user-role");

function setStatus(message, isError = false) {
  if (!statusMessage) {
    return;
  }

  statusMessage.textContent = message;
  statusMessage.className = isError ? "error-box status-message" : "hidden";
}

function setActiveNav() {
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    if (link.dataset.page === activePage) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

async function handleLogout() {
  await signOut(auth);
  window.location.href = "../index.html";
}

const logoutButtons = document.querySelectorAll(".logout-btn");
logoutButtons.forEach((button) => {
  button.addEventListener("click", handleLogout);
});

setActiveNav();

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "../index.html";
    return;
  }

  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    if (!snap.exists()) {
      setStatus("Your account does not have role data. Contact administrator.", true);
      return;
    }

    const data = snap.data();
    const actualRole = data.role;

    if (!roleHomes[actualRole]) {
      setStatus("Unknown account role. Contact administrator.", true);
      return;
    }

    if (actualRole !== expectedRole) {
      window.location.href = roleHomes[actualRole];
      return;
    }

    if (emailText) {
      emailText.textContent = user.email || "Unknown user";
    }

    if (roleText) {
      roleText.textContent = actualRole.toUpperCase();
    }
  } catch (error) {
    setStatus("Could not load your account details. Please refresh.", true);
    console.error(error);
  }
});
