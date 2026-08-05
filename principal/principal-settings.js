import { auth, db, onAuthStateChanged, doc, getDoc, updateDoc } from "../firebase-config.js";

const settingsForm = document.getElementById("settings-form");
const calendarLockSelect = document.getElementById("calendar-lock");
const visibilityPolicySelect = document.getElementById("visibility-policy");
const backupScheduleInput = document.getElementById("backup-schedule");
const saveSettingsBtn = document.getElementById("save-settings-btn");

async function loadSettings() {
  try {
    const settingsRef = doc(db, "settings", "global");
    const snap = await getDoc(settingsRef);
    if (snap.exists()) {
      const data = snap.data();
      if (calendarLockSelect) {
        calendarLockSelect.value = String(data.calendarLock);
      }
      if (visibilityPolicySelect) {
        visibilityPolicySelect.value = data.visibility || "all";
      }
      if (backupScheduleInput) {
        backupScheduleInput.value = data.backupSchedule || "11:45 PM";
      }
    }
  } catch (error) {
    console.error("Error loading settings:", error);
  }
}

if (settingsForm) {
  settingsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    saveSettingsBtn.disabled = true;
    saveSettingsBtn.textContent = "Saving...";

    const calendarLock = calendarLockSelect.value === "true";
    const visibility = visibilityPolicySelect.value;
    const backupSchedule = backupScheduleInput.value.trim();

    try {
      const settingsRef = doc(db, "settings", "global");
      await updateDoc(settingsRef, {
        calendarLock,
        visibility,
        backupSchedule
      });
      alert("Settings saved successfully!");
    } catch (error) {
      console.error("Error updating settings:", error);
      alert("Failed to save settings. Please try again.");
    } finally {
      saveSettingsBtn.disabled = false;
      saveSettingsBtn.textContent = "Save Settings";
    }
  });
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    loadSettings();
  }
});
