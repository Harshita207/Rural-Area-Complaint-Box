
const $ = (selector) => document.querySelector(selector);

const getUsers = () =>
    JSON.parse(localStorage.getItem("racb_users") || "[]");

const getComplaints = () =>
    JSON.parse(localStorage.getItem("racb_complaints") || "[]");

const saveComplaints = (items) =>
    localStorage.setItem("racb_complaints", JSON.stringify(items));

const currentUser = () =>
    JSON.parse(localStorage.getItem("racb_current_user") || "null");

function showMessage(text, error = false) {
    const box = $("#message");
    if (!box) {
        alert(text);
        return;
    }
    box.hidden = false;
    box.textContent = text;
    box.className = error ? "message error" : "message";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}

// Language selector: translates labels marked with data attributes.
function changeLanguage(language) {
    localStorage.setItem("racb_language", language);

    document.querySelectorAll("[data-en]").forEach(element => {
        const translation = element.getAttribute("data-" + language);
        if (translation) element.textContent = translation;
    });
}

const languageMenu = $("#language");
if (languageMenu) {
    languageMenu.value = localStorage.getItem("racb_language") || "en";
    changeLanguage(languageMenu.value);
}

// User registration
const registerForm = $("#register-form");

if (registerForm) {
    registerForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("#reg-name").value.trim();
        const email = $("#reg-email").value.trim().toLowerCase();
        const password = $("#reg-password").value;

        const users = getUsers();

        if (users.some(user => user.email === email)) {
            showMessage("This email is already registered.", true);
            return;
        }

        // DEMO ONLY: never store real passwords this way in production.
        users.push({ name, email, password, role: "user" });

        localStorage.setItem("racb_users", JSON.stringify(users));
        localStorage.setItem(
            "racb_current_user",
            JSON.stringify({ name, email, role: "user" })
        );

        location.href = "user-dashboard.html";
    });
}

// User login
const userLogin = $("#user-login-form");

if (userLogin) {
    userLogin.addEventListener("submit", event => {
        event.preventDefault();

        const email = $("#login-email").value.trim().toLowerCase();
        const password = $("#login-password").value;

        const account = getUsers().find(user =>
            user.email === email &&
            user.password === password &&
            user.role === "user"
        );

        if (!account) {
            showMessage("Incorrect email or password. Please register first.", true);
            return;
        }

        localStorage.setItem("racb_current_user", JSON.stringify({
            name: account.name,
            email: account.email,
            role: "user"
        }));

        location.href = "user-dashboard.html";
    });
}

const adminLogin = $("#admin-login-form");

if (adminLogin) {
    adminLogin.addEventListener("submit", event => {
        event.preventDefault();
        location.href = "http://localhost:5000/admin";
    });
}

// Create a complaint ID.
function makeComplaintId() {
    return "RACB-" + Date.now().toString().slice(-8);
}

// Submit a complaint
const complaintForm = $("#complaint-form");

if (complaintForm) {
    complaintForm.addEventListener("submit", event => {
        event.preventDefault();

        const user = currentUser();

        if (!user || user.role !== "user") {
            alert("Please log in as a user before submitting a complaint.");
            location.href = "user-login.html";
            return;
        }

        const complaints = getComplaints();

        const complaint = {
            id: makeComplaintId(),
            userEmail: user.email,
            name: user.name,
            category: $("#category").value,
            village: $("#village").value.trim(),
            location: $("#location").value.trim(),
            description: $("#description").value.trim(),
            status: "Submitted",
            progress: "Your complaint has been received.",
            createdAt: new Date().toLocaleString()
        };

        complaints.push(complaint);
        saveComplaints(complaints);

        showMessage("Complaint submitted! Your ID is " + complaint.id);
        complaintForm.reset();
    });
}

// Microphone / speech-to-text
const micButton = $("#mic-button");

if (micButton) {
    micButton.addEventListener("click", () => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            showMessage(
                "Voice typing is not supported here. Try Chrome and allow microphone access.",
                true
            );
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = $("#voice-language").value;
        recognition.continuous = false;
        recognition.interimResults = false;

        micButton.textContent = "🎙️ Listening...";

        recognition.onresult = event => {
            const spokenText = event.results[0][0].transcript;
            const description = $("#description");

            description.value +=
                (description.value ? " " : "") + spokenText;
        };

        recognition.onerror = () => {
            showMessage("Microphone error. Check your browser permissions.", true);
        };

        recognition.onend = () => {
            micButton.textContent = "🎙️ Speak";
        };

        recognition.start();
    });
}

// Complaint tracking
const trackForm = $("#track-form");

if (trackForm) {
    trackForm.addEventListener("submit", event => {
        event.preventDefault();

        const user = currentUser();
        const id = $("#complaint-id").value.trim();

        if (!user || user.role !== "user") {
            showMessage("Please log in using your user account.", true);
            return;
        }

        const complaint = getComplaints().find(item =>
            item.id.toLowerCase() === id.toLowerCase() &&
            item.userEmail === user.email
        );

        const result = $("#track-result");

        if (!complaint) {
            result.innerHTML = "";
            showMessage("Complaint not found in your account.", true);
            return;
        }

        result.innerHTML = `
            <div class="progress-card">
                <span class="status">${escapeHTML(complaint.status)}</span>
                <h2 style="margin-top:12px">${escapeHTML(complaint.id)}</h2>
                <p><b>Category:</b> ${escapeHTML(complaint.category)}</p>
                <p><b>Village:</b> ${escapeHTML(complaint.village)}</p>
                <p><b>Description:</b> ${escapeHTML(complaint.description)}</p>
                <p><b>Latest update:</b> ${escapeHTML(complaint.progress)}</p>
                <p><b>Submitted:</b> ${escapeHTML(complaint.createdAt)}</p>
            </div>
        `;
    });
}

// User dashboard
const myComplaints = $("#my-complaints");

if (myComplaints) {
    const user = currentUser();

    if (!user || user.role !== "user") {
        myComplaints.innerHTML = "<p>Please log in to view your complaints.</p>";
    } else {
        const items = getComplaints().filter(
            item => item.userEmail === user.email
        );

        myComplaints.innerHTML = items.length
            ? items.map(item => `
                <article class="card">
                    <span class="status">${escapeHTML(item.status)}</span>
                    <h3>${escapeHTML(item.id)}</h3>
                    <p>${escapeHTML(item.category)} · ${escapeHTML(item.village)}</p>
                    <p>${escapeHTML(item.progress)}</p>
                    <p class="muted">${escapeHTML(item.createdAt)}</p>
                </article>
            `).join("")
            : "<article class='card'>No complaints submitted yet.</article>";
    }
}

// Admin dashboard
function renderAdmin() {
    const rows = $("#admin-rows");
    if (!rows) return;

    const user = currentUser();

    if (!user || user.role !== "admin") {
        rows.innerHTML = "<tr><td colspan='6'>Please log in as admin.</td></tr>";
        return;
    }

    const all = getComplaints();

    ["Water", "Roads", "Electricity"].forEach(category => {
        const counter = $("#count-" + category);
        if (counter) {
            const count = all.filter(c => c.category === category).length;
            counter.textContent = count + " complaints";
        }
    });

    const category = $("#filter-category").value;
    const status = $("#filter-status").value;

    const filtered = all.filter(item =>
        (!category || item.category === category) &&
        (!status || item.status === status)
    );

    if (!filtered.length) {
        rows.innerHTML = "<tr><td colspan='6'>No complaints found.</td></tr>";
        return;
    }

    rows.innerHTML = filtered.map(item => `
        <tr>
            <td>${escapeHTML(item.id)}<br>${escapeHTML(item.name)}</td>
            <td>${escapeHTML(item.category)}<br>${escapeHTML(item.village)}</td>
            <td>${escapeHTML(item.description)}</td>
            <td>
                <select id="status-${item.id}">
                    ${["Submitted", "In Progress", "Resolved", "Rejected"]
                        .map(value => `<option ${item.status === value ? "selected" : ""}>${value}</option>`)
                        .join("")}
                </select>
            </td>
            <td>
                <textarea id="progress-${item.id}" rows="3">${escapeHTML(item.progress)}</textarea>
            </td>
            <td>
                <button class="btn" data-save="${item.id}">Save</button>
            </td>
        </tr>
    `).join("");

    rows.querySelectorAll("[data-save]").forEach(button => {
        button.addEventListener("click", () => {
            const id = button.dataset.save;
            const complaints = getComplaints();
            const item = complaints.find(c => c.id === id);

            if (!item) return;

            item.status = $("#status-" + id).value;
            item.progress = $("#progress-" + id).value.trim();

            if (!item.progress) {
                showMessage("Please enter a progress update.", true);
                return;
            }

            saveComplaints(complaints);
            showMessage("Complaint progress updated.");
            renderAdmin();
        });
    });
}

if ($("#admin-rows")) {
    renderAdmin();
    $("#filter-category").addEventListener("change", renderAdmin);
    $("#filter-status").addEventListener("change", renderAdmin);
}

// Helpline: this demo page cannot check a real server.
const healthCheck = $("#health-check");

if (healthCheck) {
    healthCheck.addEventListener("click", () => {
        showMessage(
            "This is a front-end demo. Connect a backend health-check API to verify server status."
        );
    });
}

function logout() {
    localStorage.removeItem("racb_current_user");
    location.href = "index.html";
}