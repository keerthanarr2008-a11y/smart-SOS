
/* ==========================================
   ASTRA — PERSONAL SAFETY NETWORK
   Frontend interaction and demo logic
   ========================================== */
   console.log("ASTRA SCRIPT LOADED!");
   "use strict";

/* ---------- APP STATE ---------- */

const state = {
  emergencyActive: false,
  recognition: null,
  listening: false,
  voiceCountdown: null,
  voiceCountdownValue: 10,
  journeyTimer: null,
  journeyRemaining: 0,
  journeyActive: false,
  battery: 92,
  location: null,
  contacts: [
    { name: "Parent / Guardian", phone: "", role: "Primary" },
    { name: "Close Friend", phone: "", role: "Backup" }
  ]
};


/* ---------- HELPER FUNCTIONS ---------- */

function getElement(id) {
  return document.getElementById(id);
}

function showNotice(id, message, type = "") {
  const element = getElement(id);

  if (!element) return;

  element.textContent = message;
  element.className = "notice";

  if (type) {
    element.classList.add(type);
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(remainingSeconds).padStart(2, "0")
  );
}


/* ---------- SCREEN NAVIGATION ---------- */

const pageTitles = {
  home: "Welcome to ASTRA",
  voice: "Voice Assist",
  community: "Community Network",
  journey: "Safe Journey",
  wearable: "Smart Wearable",
  contacts: "Trusted Contacts",
  history: "Emergency Alert History"
};

function openScreen(pageName) {
  const selectedScreen = getElement("screen-" + pageName);

  if (!selectedScreen) return;

  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  selectedScreen.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
    );
  });

  getElement("screen-title").textContent =
    pageTitles[pageName] || "ASTRA";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    openScreen(button.dataset.page);
  });
});

document.querySelectorAll("[data-open-screen]").forEach(button => {
  button.addEventListener("click", () => {
    openScreen(button.dataset.openScreen);
  });
});

document.querySelectorAll("[data-page-link]").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    openScreen(link.dataset.pageLink);
  });
});


/* ---------- LOCATION ---------- */

function getLocation() {
  if (!navigator.geolocation) {
    getElement("location-status").textContent = "Unavailable";

    getElement("location-detail").textContent =
      "Your browser does not support location.";

    return;
  }

  getElement("location-status").textContent = "Requesting...";

  getElement("location-detail").textContent =
    "Please allow location permission.";

  navigator.geolocation.getCurrentPosition(
    position => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      state.location = {
        latitude,
        longitude
      };

      getElement("location-status").textContent = "Available";

      const updatedTime = new Date().toLocaleTimeString();

const updatedAt = new Date().toLocaleTimeString();

getElement("location-detail").textContent =
    latitude.toFixed(4) + ", " + longitude.toFixed(4) +
    " | Updated at " + updatedAt;

      showNotice(
        "sos-status",
        "Device location is available in this browser demo.",
        "success"
      );

      const mapURL =
        "https://www.openstreetmap.org/?mlat=" +
        latitude +
        "&mlon=" +
        longitude +
        "#map=16/" +
        latitude +
        "/" +
        longitude;

      let link = getElement("location-map-link");

      if (!link) {
        link = document.createElement("a");
        link.id = "location-map-link";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "text-button";
        link.textContent = "Open my location on map →";

        getElement("location-detail").insertAdjacentElement(
          "afterend",
          link
        );
      }

      link.href = mapURL;
    },

    error => {
      getElement("location-status").textContent = "Not available";

      const messages = {
        1: "Location permission was denied.",
        2: "Device location is unavailable.",
        3: "Location request timed out."
      };

      getElement("location-detail").textContent =
        messages[error.code] || "Unable to get location.";
    },

    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 0
    }
  );
}

getElement("get-location").addEventListener("click", getLocation);


/* ---------- EMERGENCY SOS ---------- */
async function activateEmergency(source = "Manual SOS") {
  if (state.emergencyActive) {
    showNotice(
      "sos-status",
      "The demo emergency is already active.",
      "warning"
    );
    return;
  }

  state.emergencyActive = true;
  getElement("emergency-contact-notice").textContent =
    "Demo SOS activated. Your trusted contacts would be notified in a real deployment.";

  getElement("sos-button").textContent = "ACTIVE";
  getElement("sos-button").classList.add("emergency-active");
  getElement("close-emergency").hidden = false;

  showNotice(
    "sos-status",
    "DEMO EMERGENCY ACTIVATED by " + source,
    "danger"
  );

  showNotice(
    "community-notice",
    "Demo emergency active. Simulating volunteer response.",
    "warning"
  );

  showNotice(
    "wearable-notice",
    "Emergency demo activated.",
    "danger"
  );

  // Save demo SOS alert to Firebase
  try {
    const user = window.auth.currentUser;

    if (!user) {
      showNotice("sos-status", "Please log in first.", "warning");
      return;
    }

    await window.db.collection("sos_alerts").add({
      userId: user.uid,
      userName: user.displayName || user.email.split("@")[0],
      email: user.email,
      message: "ASTRA Emergency SOS activated",
      source: source,

    location: state.location ? {
    latitude: state.location.latitude,
    longitude: state.location.longitude
} : null,

locationMapURL: state.location
    ? "https://www.openstreetmap.org/?mlat=" +
      state.location.latitude +
      "&mlon=" +
      state.location.longitude
    : null,

status: "demo",

createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    console.log("ASTRA SOS saved to Firebase!");

  } catch (error) {
    console.error("ASTRA SOS Firebase error:", error);
    showNotice(
      "sos-status",
      "Demo activated, but Firebase saving failed: " + error.message,
      "warning"
    );
  }
}
function deactivateEmergency() {
  state.emergencyActive = false;

  getElement("sos-button").textContent = "✦ SOS";

  getElement("sos-button").classList.remove("emergency-active");

  getElement("close-emergency").hidden = true;

  showNotice(
    "sos-status",
    "Demo emergency closed. You are back in normal mode.",
    "success"
  );

  showNotice(
    "community-notice",
    "No active response request.",
    ""
  );

  showNotice(
    "wearable-notice",
    "Virtual device is ready.",
    ""
  );
}

getElement("sos-button").addEventListener("click", () => {
  activateEmergency("Manual SOS button");
});

getElement("close-emergency").addEventListener(
  "click",
  deactivateEmergency
);


/* ---------- VOICE ASSIST ---------- */

function stopVoiceRecognition() {
  if (state.recognition) {
    try {
      state.recognition.stop();
    } catch (error) {
      // Recognition may already have stopped.
    }
  }

  state.listening = false;

  getElement("sound-bars").classList.remove("listening");

  getElement("voice-status").textContent = "Inactive";
}

function startVoiceRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showNotice(
      "voice-notice",
      "Voice recognition is not supported in this browser. Try a compatible Chrome browser.",
      "warning"
    );

    return;
  }

  if (state.listening) {
    showNotice(
      "voice-notice",
      "Voice listening is already active.",
      "warning"
    );

    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-IN";
  recognition.continuous = true;
  recognition.interimResults = false;

  state.recognition = recognition;
  state.listening = true;

  getElement("voice-status").textContent = "Listening";

  getElement("voice-heading").textContent = "ASTRA is listening";

  getElement("voice-description").textContent =
    'Say "Astra, help me" to test the trigger.';

  getElement("sound-bars").classList.add("listening");

  showNotice(
    "voice-notice",
    "Microphone is active. Say: Astra, help me.",
    "success"
  );

  recognition.onresult = event => {
    const result =
      event.results[event.results.length - 1][0].transcript;

    const phrase = result.toLowerCase();

    showNotice(
      "voice-notice",
      "Recognized: " + result,
      "success"
    );

    if (
      phrase.includes("astra") &&
      (
        phrase.includes("help") ||
        phrase.includes("emergency") ||
        phrase.includes("danger")
      )
    ) {
      stopVoiceRecognition();
      beginVoiceConfirmation();
    }
  };

  recognition.onerror = event => {
    stopVoiceRecognition();

    showNotice(
      "voice-notice",
      "Voice recognition error: " + event.error,
      "warning"
    );
  };

  recognition.onend = () => {
    state.listening = false;

    getElement("sound-bars").classList.remove("listening");

    getElement("voice-status").textContent = "Inactive";
  };

  try {
    recognition.start();
  } catch (error) {
    stopVoiceRecognition();

    showNotice(
      "voice-notice",
      "Could not start microphone. Please try again.",
      "warning"
    );
  }
}

function beginVoiceConfirmation() {
  if (state.voiceCountdown) {
    clearInterval(state.voiceCountdown);
  }

  state.voiceCountdownValue = 10;

  getElement("voice-heading").textContent =
    "Possible distress detected";

  getElement("voice-description").textContent =
    "Review this alert. Cancel if it was accidental.";

  showNotice(
    "voice-notice",
    "Voice trigger detected. Demo emergency in 10 seconds unless cancelled.",
    "warning"
  );

  let remaining = 10;

  getElement("voice-notice").textContent =
    "Voice trigger detected. Activating in " + remaining + " seconds.";

  state.voiceCountdown = setInterval(() => {
    remaining--;

    if (remaining > 0) {
      getElement("voice-notice").textContent =
        "Voice trigger detected. Activating in " +
        remaining +
        " seconds. Press Stop / cancel to cancel.";
    } else {
      clearInterval(state.voiceCountdown);
      state.voiceCountdown = null;

      activateEmergency("Voice trigger");

      showNotice(
        "voice-notice",
        "Demo emergency activated after the confirmation countdown.",
        "danger"
      );
    }
  }, 1000);
}

function cancelVoiceAlert() {
  if (state.voiceCountdown) {
    clearInterval(state.voiceCountdown);
    state.voiceCountdown = null;

    showNotice(
      "voice-notice",
      "False alarm cancelled. No demo emergency was activated.",
      "success"
    );

    getElement("voice-heading").textContent =
      "Alert cancelled safely";

    getElement("voice-description").textContent =
      "You can start listening again whenever you want.";

    return;
  }

  stopVoiceRecognition();

  showNotice(
    "voice-notice",
    "Voice listening stopped.",
    ""
  );
}

getElement("start-voice").addEventListener(
  "click",
  startVoiceRecognition
);

getElement("stop-voice").addEventListener(
  "click",
  cancelVoiceAlert
);
/* ---------- COMMUNITY RESPONSE SIMULATION ---------- */

getElement("simulate-response").addEventListener("click", () => {

  console.log("ASTRA volunteer button clicked!");

  if (!state.emergencyActive) {
    showNotice(
      "community-notice",
      "Activate the SOS demo first.",
      "warning"
    );
    return;
  }

  const button = getElement("simulate-response");

  showNotice(
    "community-notice",
    "Alex Morgan accepted your SOS request! (DEMO ONLY)",
    "success"
  );

  button.textContent = "✓ Volunteer accepted";
  button.disabled = true;

  const availability = document.querySelectorAll(".availability");

  if (availability.length > 0) {
    availability[0].textContent = "Responding";
    availability[0].classList.add("responding");
  }

  setTimeout(() => {
    showNotice(
      "community-notice",
      "Your demo responder is nearby. (SIMULATED)",
      "success"
    );
  }, 4000);

});

/* ---------- SAFE JOURNEY ---------- */

function stopJourneyTimer() {
  if (state.journeyTimer) {
    clearInterval(state.journeyTimer);
    state.journeyTimer = null;
  }
}

function updateJourneyDisplay() {
  getElement("journey-countdown").textContent =
    formatTime(state.journeyRemaining);
}

function startJourneyTimer() {
  stopJourneyTimer();

  state.journeyTimer = setInterval(() => {
    if (!state.journeyActive) return;

    state.journeyRemaining--;

    if (state.journeyRemaining <= 0) {
      state.journeyRemaining = 0;
      updateJourneyDisplay();

      showNotice(
        "journey-notice",
        "Your demo check-in reminder is due. Please check in.",
        "warning"
      );

      stopJourneyTimer();

      return;
    }

    updateJourneyDisplay();
  }, 1000);
}

getElement("start-journey").addEventListener("click", () => {
  const destination =
    getElement("destination").value.trim();

  const interval =
    Number(getElement("checkin-interval").value);

  if (!destination) {
    showNotice(
      "journey-notice",
      "Please enter a destination first.",
      "warning"
    );

    return;
  }

  state.journeyActive = true;
  state.journeyRemaining = interval * 60;

  getElement("journey-state").textContent = "Journey active";

  getElement("journey-destination").textContent =
    "Destination: " + destination;

  updateJourneyDisplay();

  startJourneyTimer();

  showNotice(
    "journey-notice",
    "Safe Journey demo started. Your next check-in reminder is scheduled.",
    "success"
  );
});

getElement("safe-checkin").addEventListener("click", () => {
  if (!state.journeyActive) {
    showNotice(
      "journey-notice",
      "Start a journey before checking in.",
      "warning"
    );

    return;
  }

  const interval =
    Number(getElement("checkin-interval").value);

  state.journeyRemaining = interval * 60;

  updateJourneyDisplay();

  startJourneyTimer();

  showNotice(
    "journey-notice",
    "Check-in recorded in this demo. Your next reminder has been reset.",
    "success"
  );
});

getElement("end-journey").addEventListener("click", () => {
  state.journeyActive = false;
  state.journeyRemaining = 0;

  stopJourneyTimer();

  getElement("journey-state").textContent =
    "No active journey";

  getElement("journey-destination").textContent =
    "Your destination will appear here.";

  getElement("journey-countdown").textContent = "--:--";

  showNotice(
    "journey-notice",
    "Journey ended.",
    "success"
  );
});


/* ---------- VIRTUAL WEARABLE ---------- */

getElement("wearable-sos").addEventListener("click", () => {
  activateEmergency("Virtual wearable SOS");

  showNotice(
    "wearable-notice",
    "Virtual pendant SOS pressed. Demo emergency activated.",
    "danger"
  );
});

getElement("battery-use").addEventListener("click", () => {
  state.battery = Math.max(0, state.battery - 5);

  getElement("battery-value").textContent =
    state.battery + "%";

  getElement("battery-fill").style.width =
    state.battery + "%";

  if (state.battery <= 20) {
    showNotice(
      "wearable-notice",
      "Virtual wearable battery is low.",
      "warning"
    );
  } else {
    showNotice(
      "wearable-notice",
      "Battery simulation updated.",
      "success"
    );
  }
});

/* ---------- TRUSTED CONTACTS ---------- */

function addContactToPage(contact) {
    updateDashboardStats();
    const contactList = getElement("contact-list");

    const contactElement = document.createElement("div");
    contactElement.className = "contact";

    const avatar = document.createElement("span");
    avatar.className = "contact-avatar";
    avatar.textContent = contact.name.charAt(0).toUpperCase();

    const info = document.createElement("span");
    info.className = "contact-info";

    const name = document.createElement("b");
    name.textContent = contact.name;

    const detail = document.createElement("small");
    detail.textContent = contact.phone;

    info.append(name, detail);

    const label = document.createElement("span");
    label.className = "contact-label";
    label.textContent = "Added";

    // REMOVE BUTTON
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Remove";
    deleteButton.className = "remove-contact";

    deleteButton.addEventListener("click", async () => {
        const user = window.auth.currentUser;

        if (!user || !contact.id) {
            showNotice(
                "contact-notice",
                "Contact ID is missing. Please refresh and try again.",
                "warning"
            );
            return;
        }

        try {
            await window.db
                .collection("user_profiles")
                .doc(user.uid)
                .collection("trusted_contacts")
                .doc(contact.id)
                .delete();

            contactElement.remove();
            updateDashboardStats();

            state.contacts = state.contacts.filter(
                item => item.id !== contact.id
            );

            showNotice(
                "contact-notice",
                contact.name + " removed successfully!",
                "success"
            );

        } catch (error) {
            console.error("Delete contact error:", error);
            showNotice(
                "contact-notice",
                "Could not remove contact: " + error.message,
                "warning"
            );
        }
    });

    contactElement.append(avatar, info, label, deleteButton);
    contactList.appendChild(contactElement);
}

// LOAD SAVED CONTACTS FROM FIREBASE
async function loadTrustedContacts(user) {
    const contactList = getElement("contact-list");
    contactList.innerHTML = "";

    try {
        const snapshot = await window.db
            .collection("user_profiles")
            .doc(user.uid)
            .collection("trusted_contacts")
            .get();

        snapshot.forEach(doc => {
            const contact = {
                id: doc.id,
                ...doc.data()
            };

            state.contacts.push(contact);
            addContactToPage(contact);
        });

        console.log("ASTRA contacts loaded successfully!");
        updateDashboardStats();

    } catch (error) {
        console.error("Contact loading error:", error);
    }
}

// ADD CONTACT TO FIREBASE
getElement("add-contact").addEventListener("click", async () => {
    const name = getElement("contact-name").value.trim();
    const phone = getElement("contact-phone").value.trim();
    const user = window.auth.currentUser;

    if (!user) {
        showNotice("contact-notice", "Please log in first.", "warning");
        return;
    }

    if (!name || !phone) {
        showNotice(
            "contact-notice",
            "Please enter both name and phone number.",
            "warning"
        );
        return;
    }

    const contact = {
        name: name,
        phone: phone,
        role: "Trusted Contact",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    try {
        const docRef = await window.db
    .collection("user_profiles")
    .doc(user.uid)
    .collection("trusted_contacts")
    .add(contact);

contact.id = docRef.id;

state.contacts.push(contact);
addContactToPage(contact);
        getElement("contact-name").value = "";
        getElement("contact-phone").value = "";

        showNotice(
            "contact-notice",
            name + " saved successfully!",
            "success"
        );

    } catch (error) {
        console.error("Contact save error:", error);

        showNotice(
            "contact-notice",
            "Firebase error: " + error.message,
            "warning"
        );
    }
});

// SAVE CONTACT TO FIREBASE
/* ---------- EMERGENCY ALERT HISTORY ---------- */

async function loadAlertHistory() {
    const user = window.auth.currentUser;
    const historyList = getElement("alert-history-list");

    if (!user) {
        showNotice("history-notice", "Please log in first.", "warning");
        return;
    }

    historyList.innerHTML = "";

    showNotice("history-notice", "Loading your emergency records...", "");

    try {
        const snapshot = await window.db
            .collection("sos_alerts")
            .where("userId", "==", user.uid)
            .get();

        if (snapshot.empty) {
            showNotice(
                "history-notice",
                "No emergency alerts found yet.",
                "warning"
            );
            return;
        }

       const alerts = [];

snapshot.forEach(doc => {
    alerts.push({
        id: doc.id,
        ...doc.data()
    });
});

        alerts.sort((a, b) => {
            const timeA = a.createdAt ? a.createdAt.toMillis() : 0;
            const timeB = b.createdAt ? b.createdAt.toMillis() : 0;
            return timeB - timeA;
        });

        alerts.forEach(alert => {
            const card = document.createElement("div");
            card.className = "contact";

            const info = document.createElement("span");
            info.className = "contact-info";

            const title = document.createElement("b");
            title.textContent = "✦ ASTRA Emergency SOS";

            const source = document.createElement("small");
            source.textContent = "Source: " + (alert.source || "Unknown");

            const status = document.createElement("small");
            status.textContent = "Status: " + (alert.status || "Unknown");
            const message = document.createElement("small");
message.textContent = "Message: " + (alert.message || "No message available");

            const date = document.createElement("small");
            date.textContent = alert.createdAt
                ? alert.createdAt.toDate().toLocaleString()
                : "Date unavailable";

            info.append(title, source, status, message, date);

            card.appendChild(info);
            const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.textContent = "Delete";
deleteButton.className = "remove-contact";

deleteButton.addEventListener("click", async () => {
    const confirmDelete = confirm(
        "Are you sure you want to delete this SOS record?"
    );

    if (!confirmDelete) return;

    try {
        await window.db
            .collection("sos_alerts")
            .doc(alert.id)
            .delete();

        card.remove();

        showNotice(
            "history-notice",
            "SOS record deleted successfully.",
            "success"
        );

    } catch (error) {
        console.error("Delete alert error:", error);

        showNotice(
            "history-notice",
            "Could not delete record: " + error.message,
            "warning"
        );
    }
});

card.appendChild(deleteButton);

            if (alert.locationMapURL) {
                const mapLink = document.createElement("a");
                mapLink.href = alert.locationMapURL;
                mapLink.target = "_blank";
                mapLink.rel = "noopener noreferrer";
                mapLink.textContent = "View location →";
                card.appendChild(mapLink);
            }

            historyList.appendChild(card);
        });

        showNotice(
            "history-notice",
            alerts.length + " emergency record(s) loaded successfully.",
            "success"
        );

    } catch (error) {
        console.error("Alert history error:", error);

        showNotice(
            "history-notice",
            "Could not load history: " + error.message,
            "warning"
        );
    }
}

getElement("load-alert-history").addEventListener(
    "click",
    loadAlertHistory
);
/* ---------- OVERVIEW DASHBOARD STATISTICS ---------- */

async function updateDashboardStats() {
    const user = window.auth.currentUser;

    if (!user) return;

    try {
        // Count this user's SOS alerts
        const sosSnapshot = await window.db
            .collection("sos_alerts")
            .where("userId", "==", user.uid)
            .get();

        getElement("total-sos-count").textContent =
            sosSnapshot.size;

        // Count this user's trusted contacts
        const contactsSnapshot = await window.db
            .collection("user_profiles")
            .doc(user.uid)
            .collection("trusted_contacts")
            .get();

        getElement("total-contacts-count").textContent =
            contactsSnapshot.size;
            getElement("sos-contact-count").textContent =
    contactsSnapshot.size;

    } catch (error) {
        console.error("Dashboard statistics error:", error);
    }
}
/* ---------- INITIALIZATION ---------- */

function initializeASTRA() {
  console.log("ASTRA frontend initialized successfully.");

  openScreen("home");

  getElement("battery-fill").style.width =
    state.battery + "%";
}

document.addEventListener(
  "DOMContentLoaded",
  initializeASTRA
);
// ===================================
// ASTRA FIREBASE AUTHENTICATION
// ===================================

/* =================================
   ASTRA AUTHENTICATION
================================= */

// CREATE ACCOUNT
async function astraSignup(name, email, password) {
    const result = await window.auth.createUserWithEmailAndPassword(
        email,
        password
    );

    await result.user.updateProfile({
        displayName: name
    });

    await window.db.collection("user_profiles")
        .doc(result.user.uid)
        .set({
            name: name,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

    return result.user;
}

// SIGNUP BUTTON
async function handleSignup() {
    const name = getElement("signupName").value.trim();
    const email = getElement("authEmail").value.trim();
    const password = getElement("authPassword").value;
    const message = getElement("authMessage");

    if (!name || !email || !password) {
        message.textContent = "Please fill in all fields.";
        return;
    }

    if (password.length < 6) {
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    try {
        message.textContent = "Creating account...";

        await astraSignup(name, email, password);

        message.textContent = "Account created successfully!";
    } catch (error) {
        console.error("Signup error:", error);
        message.textContent = "Signup failed: " + error.message;
    }
}

// LOGIN BUTTON
async function handleLogin() {
    const email = getElement("authEmail").value.trim();
    const password = getElement("authPassword").value;
    const message = getElement("authMessage");

    if (!email || !password) {
        message.textContent = "Please enter email and password.";
        return;
    }

    try {
        message.textContent = "Logging in...";

        await window.auth.signInWithEmailAndPassword(email, password);

        message.textContent = "Login successful!";
    } catch (error) {
        console.error("Login error:", error);
        message.textContent = "Login failed: " + error.message;
    }
}

// LOGOUT BUTTON
async function astraLogout() {
    try {
        await window.auth.signOut();
    } catch (error) {
        console.error("Logout error:", error);
        alert("Logout failed: " + error.message);
    }
}

// AUTOMATIC LOGIN / LOGOUT SCREEN
window.auth.onAuthStateChanged((user) => {
    const authScreen = getElement("authScreen");
    const appContainer = document.querySelector(".app-container");

    if (!authScreen || !appContainer) {
        console.error("ASTRA login or application container is missing.");
        return;
    }

    if (user) {
    authScreen.style.display = "none";
    appContainer.style.display = "flex";

    console.log("ASTRA user logged in:", user.email);

    loadTrustedContacts(user);

    updateDashboardStats();
} else {
        authScreen.style.display = "flex";
        appContainer.style.display = "none";

        console.log("ASTRA user logged out.");
    }
});