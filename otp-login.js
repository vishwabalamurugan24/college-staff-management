// ============================================
// OTP LOGIN SYSTEM CONTROLLER
// ============================================

// EmailJS Credentials Configuration
// Setup your account at https://www.emailjs.com/ and configure below.
// If placeholders are kept, the system automatically falls back to Mock Mode.
const EMAILJS_CONFIG = {
  SERVICE_ID: "YOUR_SERVICE_ID",       // e.g. "service_abcdef"
  TEMPLATE_ID: "YOUR_TEMPLATE_ID",     // e.g. "template_123456"
  PUBLIC_KEY: "YOUR_PUBLIC_KEY"        // e.g. "user_xyz789..."
};

// DOM Elements
const messageBox = document.getElementById("message-box");
const infoBox = document.getElementById("info-box");
const subtitle = document.getElementById("form-subtitle");

const step1Form = document.getElementById("otp-form-step-1");
const step2Form = document.getElementById("otp-form-step-2");

const emailInput = document.getElementById("email-input");
const sendOtpBtn = document.getElementById("send-otp-btn");

const otpInputs = document.querySelectorAll(".otp-digit");
const verifyOtpBtn = document.getElementById("verify-otp-btn");
const resendOtpBtn = document.getElementById("resend-otp-btn");
const countdownTimer = document.getElementById("countdown-timer");
const maskedEmailSpan = document.getElementById("masked-email");

// OTP State variables
let generatedOtp = null;
let targetEmail = "";
let targetUserName = "";
let targetUserRole = "";
let targetUserUid = "";
let expiryTimestamp = null;
let failedAttempts = 0;
const MAX_FAILED_ATTEMPTS = 5;
let timerInterval = null;
let cooldownInterval = null;
let cooldownTime = 60; // 60 seconds resend cooldown

// Helper: Show alert/error message
function showMessage(msg, isError = true) {
  messageBox.textContent = msg;
  messageBox.className = isError ? "error-box" : "info-box";
  messageBox.classList.remove("hidden");
}

function hideMessage() {
  messageBox.classList.add("hidden");
}

// Helper: Show mock toast hint when running without EmailJS credentials
function showOtpMockHint(otpCode, email) {
  infoBox.innerHTML = `
    <strong>🔑 Secure Verification Code Dispatched</strong><br>
    We sent an OTP to: <strong>${email}</strong>.<br>
    <span style="font-size: 14px; margin-top: 4px; display: block; color: #10b981;">
      Mock Verification Code: <strong>${otpCode}</strong>
    </span>
  `;
  infoBox.classList.remove("hidden");
}

function hideOtpMockHint() {
  infoBox.classList.add("hidden");
}

// Helper: Mask email for privacy (e.g. s***h@college.edu)
function maskEmail(email) {
  const parts = email.split("@");
  if (parts.length !== 2) return email;
  const local = parts[0];
  const domain = parts[1];
  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }
  return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

// Helper: Validate email domain auto-detect / format
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

// Helper: Generate secure 6-digit OTP
function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Security: Enforce Rate Limiting (Max 3 OTP requests per 5 minutes per email)
function checkRateLimit(email) {
  const now = Date.now();
  const limitKey = `otp_limit_${email.toLowerCase()}`;
  let requests = JSON.parse(sessionStorage.getItem(limitKey) || "[]");
  
  // Filter requests that occurred in the last 5 minutes
  requests = requests.filter(timestamp => now - timestamp < 5 * 60 * 1000);
  
  if (requests.length >= 3) {
    const oldestRequest = requests[0];
    const timeRemaining = Math.ceil((5 * 60 * 1000 - (now - oldestRequest)) / 1000);
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    throw new Error(`Rate limit exceeded. Please wait ${minutes}m ${seconds}s before requesting a new OTP.`);
  }
  
  // Add current request timestamp
  requests.push(now);
  sessionStorage.setItem(limitKey, JSON.stringify(requests));
}

// --- Keypad Navigation & Auto-Focus Shifting ---
otpInputs.forEach((input, index) => {
  // Capture digit inputs and shift focus forward
  input.addEventListener("input", (e) => {
    const val = e.target.value;
    // Replace non-digits
    e.target.value = val.replace(/\D/g, "");
    
    if (e.target.value.length === 1) {
      if (index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }
    }
  });

  // Handle backspace, left/right arrow keys
  input.addEventListener("keydown", (e) => {
    if (e.key === "Backspace") {
      if (!input.value && index > 0) {
        otpInputs[index - 1].value = "";
        otpInputs[index - 1].focus();
      } else {
        input.value = "";
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpInputs[index - 1].focus();
    } else if (e.key === "ArrowRight" && index < otpInputs.length - 1) {
      otpInputs[index + 1].focus();
    }
  });

  // Support pasting full 6-digit OTP code directly in the first field
  if (index === 0) {
    input.addEventListener("paste", (e) => {
      const pastedData = e.clipboardData.getData("text").trim();
      if (pastedData.length === 6 && /^\d+$/.test(pastedData)) {
        otpInputs.forEach((inp, idx) => {
          inp.value = pastedData[idx];
        });
        otpInputs[5].focus();
        e.preventDefault();
      }
    });
  }
});

// Timer: 5-minute OTP validity countdown
function startOtpExpiryTimer() {
  clearInterval(timerInterval);
  const duration = 5 * 60; // 5 minutes in seconds
  let timeRemaining = duration;

  function updateDisplay() {
    const minutes = String(Math.floor(timeRemaining / 60)).padStart(2, "0");
    const seconds = String(timeRemaining % 60).padStart(2, "0");
    countdownTimer.textContent = `${minutes}:${seconds}`;
  }

  updateDisplay();

  timerInterval = setInterval(() => {
    timeRemaining--;
    updateDisplay();

    if (timeRemaining <= 0) {
      clearInterval(timerInterval);
      handleOtpExpiry();
    }
  }, 1000);
}

function handleOtpExpiry() {
  generatedOtp = null; // Invalidate current OTP
  verifyOtpBtn.disabled = true;
  showMessage("Verification code has expired. Please click 'Resend OTP' to get a new code.", true);
  hideOtpMockHint();
}

// Timer: 60-second Resend Cooldown
function startResendCooldown() {
  clearInterval(cooldownInterval);
  resendOtpBtn.disabled = true;
  let remaining = cooldownTime;

  function updateCooldownDisplay() {
    resendOtpBtn.textContent = `Resend OTP (${remaining}s)`;
  }

  updateCooldownDisplay();

  cooldownInterval = setInterval(() => {
    remaining--;
    updateCooldownDisplay();

    if (remaining <= 0) {
      clearInterval(cooldownInterval);
      resendOtpBtn.disabled = false;
      resendOtpBtn.textContent = "Resend OTP";
    }
  }, 1000);
}

// API Call: Send Email via EmailJS REST API
async function sendOTPEmail(email, name, otp) {
  const isMock = !EMAILJS_CONFIG.SERVICE_ID || 
                 EMAILJS_CONFIG.SERVICE_ID.includes("YOUR_") || 
                 !EMAILJS_CONFIG.PUBLIC_KEY || 
                 EMAILJS_CONFIG.PUBLIC_KEY.includes("YOUR_");

  if (isMock) {
    // Falls back to Mock mode on screen
    showOtpMockHint(otp, email);
    return { mock: true };
  }

  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        service_id: EMAILJS_CONFIG.SERVICE_ID,
        template_id: EMAILJS_CONFIG.TEMPLATE_ID,
        user_id: EMAILJS_CONFIG.PUBLIC_KEY,
        template_params: {
          to_name: name,
          to_email: email,
          otp_code: otp,
          expiry_time: "5 minutes",
          from_name: "Staff Management System"
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || "Network error while sending email.");
    }
    return { mock: false };
  } catch (error) {
    console.error("EmailJS Error:", error);
    throw new Error("Unable to send email via service. Check network or EmailJS configuration.");
  }
}

// CORE PROCESS: Request OTP Generation and Dispatch
async function triggerOtpDispatch(email) {
  // Validate format
  if (!validateEmail(email)) {
    throw new Error("Please enter a valid academic email address.");
  }

  // Rate Limiting check
  checkRateLimit(email);

  // Retrieve Mock Database to find the user
  const users = JSON.parse(localStorage.getItem("mock_firestore_users") || "{}");
  const userRecord = Object.entries(users).find(([uid, udata]) => udata.email.toLowerCase() === email.toLowerCase());

  if (!userRecord) {
    throw new Error("No registered staff account found with this academic email.");
  }

  const [uid, userData] = userRecord;
  targetEmail = email;
  targetUserName = userData.name;
  targetUserRole = userData.role;
  targetUserUid = uid;
  failedAttempts = 0; // reset brute force tracker

  // Generate 6 digit numeric code
  generatedOtp = generateOTP();
  expiryTimestamp = Date.now() + 5 * 60 * 1000;

  // Send Email
  const status = await sendOTPEmail(targetEmail, targetUserName, generatedOtp);

  // Transition UI
  step1Form.classList.add("hidden");
  step2Form.classList.remove("hidden");
  subtitle.textContent = "Verify your account security code";
  maskedEmailSpan.textContent = maskEmail(targetEmail);
  verifyOtpBtn.disabled = false;

  // Timers
  startOtpExpiryTimer();
  startResendCooldown();

  if (status.mock) {
    showMessage("OTP generated in Mock Mode (see the blue box below).", false);
  } else {
    showMessage("Verification code sent successfully to your email inbox.", false);
  }
}

// STEP 1 Form Submission (Request OTP)
step1Form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();
  hideOtpMockHint();

  const email = emailInput.value.trim();
  sendOtpBtn.disabled = true;
  sendOtpBtn.textContent = "Generating code...";

  try {
    // Simulate slight delay for professional response feel
    await new Promise(resolve => setTimeout(resolve, 800));
    await triggerOtpDispatch(email);
  } catch (error) {
    showMessage(error.message, true);
    sendOtpBtn.disabled = false;
    sendOtpBtn.textContent = "Send Verification OTP →";
  }
});

// STEP 2 Form Submission (Verify OTP & Login)
step2Form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  // Combine the 6 digits
  let enteredOtp = "";
  otpInputs.forEach(input => {
    enteredOtp += input.value;
  });

  if (enteredOtp.length !== 6) {
    showMessage("Please enter the complete 6-digit verification code.", true);
    return;
  }

  verifyOtpBtn.disabled = true;
  verifyOtpBtn.textContent = "Verifying code...";

  // Network simulation delay
  await new Promise(resolve => setTimeout(resolve, 600));

  // Security Check: Expiry
  if (Date.now() > expiryTimestamp || !generatedOtp) {
    showMessage("Your OTP has expired. Please request a new one.", true);
    verifyOtpBtn.disabled = false;
    verifyOtpBtn.textContent = "Verify & Login →";
    return;
  }

  // Security Check: OTP Match
  if (enteredOtp !== generatedOtp) {
    failedAttempts++;
    
    // Brute Force Lockout check
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      clearInterval(timerInterval);
      generatedOtp = null;
      verifyOtpBtn.disabled = true;
      hideOtpMockHint();
      showMessage("Too many failed attempts. This OTP session has been locked for security. Please request a new verification code.", true);
    } else {
      const attemptsLeft = MAX_FAILED_ATTEMPTS - failedAttempts;
      showMessage(`Incorrect verification code. Please try again (${attemptsLeft} attempts remaining).`, true);
      verifyOtpBtn.disabled = false;
      verifyOtpBtn.textContent = "Verify & Login →";
      
      // Focus first field and clear inputs for retry
      otpInputs.forEach((input, idx) => {
        input.value = "";
        if (idx === 0) input.focus();
      });
    }
    return;
  }

  // OTP Matches! Authenticate User & Redirect
  try {
    hideOtpMockHint();
    
    // Mock Firebase auth: write current user to LocalStorage
    const authUser = {
      uid: targetUserUid,
      email: targetEmail.toLowerCase()
    };
    localStorage.setItem("mock_auth_current_user", JSON.stringify(authUser));

    // Display Success State
    step2Form.classList.add("hidden");
    subtitle.textContent = "Login Successful!";
    showMessage(`Welcome back, ${targetUserName}! Redirecting to dashboard...`, false);

    // Redirect based on database role mapping
    setTimeout(() => {
      if (targetUserRole === "staff") {
        window.location.href = "staff/dashboard.html";
      } else if (targetUserRole === "hod") {
        window.location.href = "hod/dashboard.html";
      } else if (targetUserRole === "principal") {
        window.location.href = "principal/dashboard.html";
      } else {
        showMessage("Account role type is invalid. Contact system administrator.", true);
      }
    }, 1500);

  } catch (error) {
    showMessage("An error occurred during authentication. Please retry.", true);
    verifyOtpBtn.disabled = false;
    verifyOtpBtn.textContent = "Verify & Login →";
  }
});

// RESEND OTP Trigger
resendOtpBtn.addEventListener("click", async () => {
  hideMessage();
  hideOtpMockHint();
  
  // Clear input fields
  otpInputs.forEach(input => {
    input.value = "";
  });
  otpInputs[0].focus();

  try {
    await triggerOtpDispatch(targetEmail);
  } catch (error) {
    showMessage(error.message, true);
  }
});
