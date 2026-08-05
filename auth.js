// ============================================
// LOGIN LOGIC
// ============================================
// This file handles: submitting the login form,
// checking the password with Firebase Auth,
// looking up the user's ROLE in Firestore,
// then redirecting to the correct dashboard.

import { auth, db, signInWithEmailAndPassword, doc, getDoc } from "./firebase-config.js";

// Grab the HTML elements we need
const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("login-btn");
const errorBox = document.getElementById("error-box");

// Small helper to show an error message on screen
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// Small helper to hide the error message
function hideError() {
  errorBox.classList.add("hidden");
}

// Listen for the form being submitted (user clicks "Login")
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from refreshing (default browser behavior)
  hideError();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  // Disable the button while we check credentials (prevents double-clicks)
  loginBtn.disabled = true;
  loginBtn.textContent = "Logging in...";

  try {
    // STEP 1: Check email + password against Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // STEP 2: Look up this user's ROLE in Firestore
    // We expect a "users" collection where each document ID = the user's UID
    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      showError("No role assigned to this account. Contact your administrator.");
      loginBtn.disabled = false;
      loginBtn.textContent = "Login →";
      return;
    }

    const userData = userDocSnap.data();
    const role = userData.role; // expected: "staff" | "hod" | "principal"

    // STEP 3: Redirect based on role
    if (role === "staff") {
      window.location.href = "staff/dashboard.html";
    } else if (role === "hod") {
      window.location.href = "hod/dashboard.html";
    } else if (role === "principal") {
      window.location.href = "principal/dashboard.html";
    } else {
      showError("Unknown role. Contact your administrator.");
    }

  } catch (error) {
    // Firebase gives specific error codes — we translate them to simple English
    if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password") {
      showError("Incorrect email or password.");
    } else if (error.code === "auth/user-not-found") {
      showError("No account found with this email.");
    } else if (error.code === "auth/invalid-email") {
      showError("Please enter a valid email address.");
    } else {
      showError("Something went wrong. Please try again.");
      console.error(error); // full error visible in browser console for debugging
    }
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Login →";
  }
});
