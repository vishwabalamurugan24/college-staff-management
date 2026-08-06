// ============================================
// FORGOT PASSWORD LOGIC
// ============================================

const messageBox = document.getElementById("message-box");
const infoBox = document.getElementById("info-box");
const subtitle = document.getElementById("form-subtitle");

// Forms
const step1Form = document.getElementById("forgot-form-step-1");
const step2Form = document.getElementById("forgot-form-step-2");
const step3Form = document.getElementById("forgot-form-step-3");

// Inputs & Buttons
const recoveryInput = document.getElementById("recovery-input");
const sendOtpBtn = document.getElementById("send-otp-btn");

const otpInput = document.getElementById("otp");
const verifyOtpBtn = document.getElementById("verify-otp-btn");
const otpSentDesc = document.getElementById("otp-sent-desc");

const newPasswordInput = document.getElementById("new-password");
const confirmPasswordInput = document.getElementById("confirm-password");
const resetPasswordBtn = document.getElementById("reset-password-btn");

let generatedOtp = null;
let targetEmail = "";

// Helpers to show message
function showMessage(msg, isError = true) {
  messageBox.textContent = msg;
  messageBox.className = isError ? "error-box" : "info-box";
  messageBox.classList.remove("hidden");
}

function hideMessage() {
  messageBox.classList.add("hidden");
}

function showOtpHint(otpCode, destination) {
  infoBox.innerHTML = `
    <strong>🔑 Secure Verification Code Dispatched</strong><br>
    We sent an OTP to: <strong>${destination}</strong>.<br>
    <span style="font-size: 14px; margin-top: 4px; display: block; color: #10b981;">
      Mock Verification Code: <strong>${otpCode}</strong>
    </span>
  `;
  infoBox.classList.remove("hidden");
}

function hideOtpHint() {
  infoBox.classList.add("hidden");
}

// STEP 1: Request OTP
step1Form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();
  hideOtpHint();

  const inputValue = recoveryInput.value.trim().toLowerCase();
  
  sendOtpBtn.disabled = true;
  sendOtpBtn.textContent = "Sending OTP...";

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  try {
    const creds = JSON.parse(localStorage.getItem("mock_auth_credentials") || "{}");
    let destinationName = "";
    
    // Check if input is a phone number (digits only, e.g., 10-digits)
    const isPhoneNumber = /^\d+$/.test(inputValue);

    if (isPhoneNumber) {
      if (inputValue === "9025638939") {
        targetEmail = "staff@college.edu";
        destinationName = "registered phone number: +91 ******8939";
      } else if (inputValue === "8838218305") {
        targetEmail = "hod@college.edu";
        destinationName = "registered phone number: +91 ******8305";
      } else {
        throw new Error("No account registered with this phone number.");
      }
    } else {
      // Input is treated as email
      if (inputValue === "vishwabalamurugan24@gmail.com") {
        targetEmail = "staff@college.edu";
        destinationName = `registered email: ${inputValue}`;
      } else if (inputValue === "vinith204l@gmail.com") {
        targetEmail = "hod@college.edu";
        destinationName = `registered email: ${inputValue}`;
      } else {
        const userExists = Object.keys(creds).includes(inputValue);
        if (!userExists) {
          throw new Error("No account associated with this academic email.");
        }
        targetEmail = inputValue;
        destinationName = `academic email: ${inputValue}`;
      }
    }

    // Verify target email has credentials registered
    if (!creds[targetEmail]) {
      throw new Error("Target account authentication data not found in system.");
    }

    // Generate random 6-digit OTP
    generatedOtp = String(Math.floor(100000 + Math.random() * 900000));

    // Show Step 2
    step1Form.classList.add("hidden");
    step2Form.classList.remove("hidden");
    subtitle.textContent = "Enter verification code to proceed";

    otpSentDesc.textContent = `A 6-digit OTP has been sent to your ${destinationName}.`;

    showOtpHint(generatedOtp, destinationName);

  } catch (error) {
    showMessage(error.message, true);
  } finally {
    sendOtpBtn.disabled = false;
    sendOtpBtn.textContent = "Send Verification OTP →";
  }
});

// STEP 2: Verify OTP
step2Form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  const enteredOtp = otpInput.value.trim();

  verifyOtpBtn.disabled = true;
  verifyOtpBtn.textContent = "Verifying...";

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  if (enteredOtp !== generatedOtp) {
    showMessage("Incorrect verification OTP code. Please try again.", true);
    verifyOtpBtn.disabled = false;
    verifyOtpBtn.textContent = "Verify OTP →";
  } else {
    // OTP Correct: Proceed to Step 3
    hideOtpHint();
    step2Form.classList.add("hidden");
    step3Form.classList.remove("hidden");
    subtitle.textContent = "Set a secure new password for your account";
  }
});

// STEP 3: Reset Password
step3Form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  const newPass = newPasswordInput.value;
  const confirmPass = confirmPasswordInput.value;

  if (newPass.length < 6) {
    showMessage("Password must be at least 6 characters long.", true);
    return;
  }

  if (newPass !== confirmPass) {
    showMessage("Passwords do not match.", true);
    return;
  }

  resetPasswordBtn.disabled = true;
  resetPasswordBtn.textContent = "Updating password...";

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 700));

  try {
    const creds = JSON.parse(localStorage.getItem("mock_auth_credentials") || "{}");
    
    if (!creds[targetEmail]) {
      throw new Error("Target account authentication data not found.");
    }

    // Update password
    creds[targetEmail].password = newPass;
    localStorage.setItem("mock_auth_credentials", JSON.stringify(creds));

    // Show Success message & redirect after 1.5 seconds
    step3Form.classList.add("hidden");
    subtitle.textContent = "Password updated successfully!";
    showMessage("Password reset complete. Redirecting you back to login...", false);

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1500);

  } catch (error) {
    showMessage(error.message, true);
    resetPasswordBtn.disabled = false;
    resetPasswordBtn.textContent = "Update Password →";
  }
});
