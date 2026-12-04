// ==========================================
// CODIFY - DAY 6
// Enrollment + Progress + Saved + Profile
// ==========================================

const courses = [
    {
        id: 1,
        title: "C Programming",
        icon: "💻",
        category: "Programming",
        level: "Beginner",
        duration: "4 Weeks",
        description: "Learn programming fundamentals, variables, loops, functions, arrays and pointers."
    },
    {
        id: 2,
        title: "C++ Programming",
        icon: "⚙️",
        category: "Programming",
        level: "Beginner",
        duration: "5 Weeks",
        description: "Master C++ basics, object-oriented programming, classes and data structures."
    },
    {
        id: 3,
        title: "Python",
        icon: "🐍",
        category: "Programming",
        level: "Beginner",
        duration: "4 Weeks",
        description: "Start Python programming with practical examples and real-world projects."
    },
    {
        id: 4,
        title: "HTML & CSS",
        icon: "🎨",
        category: "Web Development",
        level: "Beginner",
        duration: "3 Weeks",
        description: "Build beautiful websites using HTML structure and modern CSS styling."
    },
    {
        id: 5,
        title: "JavaScript",
        icon: "⚡",
        category: "Web Development",
        level: "Intermediate",
        duration: "5 Weeks",
        description: "Learn JavaScript fundamentals, DOM manipulation and interactive websites."
    },
    {
        id: 6,
        title: "Web Development",
        icon: "🌐",
        category: "Web Development",
        level: "Intermediate",
        duration: "8 Weeks",
        description: "Learn frontend development and build responsive websites from scratch."
    }
];

// ==========================================
// LOCAL STORAGE
// ==========================================

function getUsers() {
    return JSON.parse(localStorage.getItem("codifyUsers")) || [];
}

function saveUsers(users) {
    localStorage.setItem("codifyUsers", JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("codifyCurrentUser"));
}

function setCurrentUser(user) {
    localStorage.setItem("codifyCurrentUser", JSON.stringify(user));
}

function getUserData() {
    const user = getCurrentUser();

    if (!user) return null;

    return JSON.parse(localStorage.getItem("codifyData_" + user.email)) || {
        enrolled: [],
        saved: []
    };
}

function saveUserData(data) {
    const user = getCurrentUser();

    if (!user) return;

    localStorage.setItem("codifyData_" + user.email, JSON.stringify(data));
}

// ==========================================
// DOM ELEMENTS
// ==========================================

const authModal = document.getElementById("authModal");
const profileModal = document.getElementById("profileModal");
const courseModal = document.getElementById("courseModal");

const authForm = document.getElementById("authForm");
const profileForm = document.getElementById("profileForm");

let authMode = "signup";
let selectedCourseId = null;
let showingSavedOnly = false;

// ==========================================
// AUTHENTICATION
// ==========================================

function openAuth(mode) {
    authMode = mode;

    authModal.classList.remove("hidden");

    document.getElementById("authTitle").textContent =
        mode === "signup" ? "Create Account" : "Welcome Back";

    document.getElementById("authSubtitle").textContent =
        mode === "signup"
            ? "Start your coding journey today."
            : "Login to continue learning.";

    document.getElementById("authName").classList.toggle(
        "hidden",
        mode === "login"
    );

    document.getElementById("authName").required = mode === "signup";

    document.getElementById("authSubmit").textContent =
        mode === "signup" ? "Create Account" : "Login";

    document.getElementById("switchText").textContent =
        mode === "signup"
            ? "Already have an account?"
            : "Don't have an account?";

    document.getElementById("switchAuthBtn").textContent =
        mode === "signup" ? "Login" : "Sign Up";

    document.getElementById("authMessage").textContent = "";
}

document.getElementById("loginBtn").addEventListener("click", () => {
    openAuth("login");
});

document.getElementById("signupBtn").addEventListener("click", () => {
    openAuth("signup");
});

document.getElementById("dashboardLoginBtn").addEventListener("click", () => {
    openAuth("login");
});

document.getElementById("closeAuth").addEventListener("click", () => {
    authModal.classList.add("hidden");
});

document.getElementById("switchAuthBtn").addEventListener("click", () => {
    openAuth(authMode === "signup" ? "login" : "signup");
});

authForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("authName").value.trim();
    const email = document.getElementById("authEmail").value.trim().toLowerCase();
    const password = document.getElementById("authPassword").value;
    const message = document.getElementById("authMessage");

    const users = getUsers();

    if (authMode === "signup") {
        if (name.length < 2) {
            message.textContent = "Please enter a valid name.";
            return;
        }

        if (password.length < 6) {
            message.textContent = "Password must be at least 6 characters.";
            return;
        }

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            message.textContent = "This email is already registered.";
            return;
        }

        const newUser = {
            name,
            email,
            password
        };

        users.push(newUser);
        saveUsers(users);

        setCurrentUser({
            name: newUser.name,
            email: newUser.email
        });

        if (!localStorage.getItem("codifyData_" + email)) {
            localStorage.setItem(
                "codifyData_" + email,
                JSON.stringify({ enrolled: [], saved: [] })
            );
        }

        authModal.classList.add("hidden");
        authForm.reset();

        updateApp();

        alert("Account created successfully!");

    } else {
        const user = users.find(
            user => user.email === email && user.password === password
        );

        if (!user) {
            message.textContent = "Incorrect email or password.";
            return;
        }

        setCurrentUser({
            name: user.name,
            email: user.email
        });

        authModal.classList.add("hidden");
        authForm.reset();

        updateApp();

        alert("Login successful!");
    }
});

// ==========================================
// LOGOUT
// ==========================================

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("codifyCurrentUser");
    updateApp();
    alert("You have been logged out.");
});

// ==========================================
// UPDATE APP
// ==========================================

function updateApp() {
    const user = getCurrentUser();

    const loginBtn = document.getElementById("loginBtn");
    const signupBtn = document.getElementById("signupBtn");
    const navUser = document.getElementById("navUser");

    if (user) {
        loginBtn.classList.add("hidden");
        signupBtn.classList.add("hidden");
        navUser.classList.remove("hidden");

        document.getElementById("navUserName").textContent = user.name;

        document.getElementById("dashboardLogin").classList.add("hidden");
        document.getElementById("dashboardContent").classList.remove("hidden");

        document.getElementById("dashboardName").textContent = user.name;

        renderDashboard();

    } else {
        loginBtn.classList.remove("hidden");
        signupBtn.classList.remove("hidden");
        navUser.classList.add("hidden");

        document.getElementById("dashboardLogin").classList.remove("hidden");
        document.getElementById("dashboardContent").classList.add("hidden");
    }

    renderCourses();
}

// ==========================================
// COURSE DISPLAY
// ==========================================

function renderCourses() {
    const grid = document.getElementById("courseGrid");
    const search = document.getElementById("searchInput").value.toLowerCase();
    const category = document.getElementById("categoryFilter").value;

    const data = getUserData();
    const saved = data ? data.saved : [];

    let filtered = courses.filter(course => {
        const matchesSearch =
            course.title.toLowerCase().includes(search) ||
            course.description.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || course.category === category;

        const matchesSaved =
            !showingSavedOnly || saved.includes(course.id);

        return matchesSearch && matchesCategory && matchesSaved;
    });

    grid.innerHTML = "";

    document.getElementById("emptyCourses").classList.toggle(
        "hidden",
        filtered.length !== 0
    );

    filtered.forEach(course => {
        const isSaved = saved.includes(course.id);

        const card = document.createElement("div");
        card.className = "course-card";

        card.innerHTML = `
            <div class="course-icon">${course.icon}</div>
            <h3>${course.title}</h3>
            <p>${course.description}</p>

            <div class="course-meta">
                <span>${course.level}</span>
                <span>${course.duration}</span>
            </div>

            <div class="course-actions">
                <button class="btn btn-primary view-course"
                    data-id="${course.id}">View Course</button>

                <button class="save-btn ${isSaved ? "saved" : ""}"
                    data-id="${course.id}">
                    ${isSaved ? "♥ Saved" : "♡ Save"}
                </button>
            </div>
        `;

        grid.appendChild(card);
    });

    document.querySelectorAll(".view-course").forEach(button => {
        button.addEventListener("click", () => {
            openCourse(Number(button.dataset.id));
        });
    });

    document.querySelectorAll(".save-btn").forEach(button => {
        button.addEventListener("click", () => {
            toggleSave(Number(button.dataset.id));
        });
    });
}

document.getElementById("searchInput").addEventListener("input", renderCourses);
document.getElementById("categoryFilter").addEventListener("change", renderCourses);

document.getElementById("showSavedBtn").addEventListener("click", function() {
    showingSavedOnly = !showingSavedOnly;

    this.textContent = showingSavedOnly
        ? "Show All Courses"
        : "♡ Saved Courses";

    document.getElementById("courses").scrollIntoView({
        behavior: "smooth"
    });

    renderCourses();
});

// ==========================================
// SAVE / UNSAVE COURSES
// ==========================================

function toggleSave(courseId) {
    if (!getCurrentUser()) {
        alert("Please login to save courses.");
        openAuth("login");
        return;
    }

    const data = getUserData();

    if (data.saved.includes(courseId)) {
        data.saved = data.saved.filter(id => id !== courseId);
    } else {
        data.saved.push(courseId);
    }

    saveUserData(data);

    renderCourses();
    renderDashboard();
}

// ==========================================
// COURSE DETAILS + ENROLLMENT
// ==========================================

function openCourse(courseId) {
    const course = courses.find(c => c.id === courseId);

    if (!course) return;

    selectedCourseId = courseId;

    document.getElementById("courseModalTitle").textContent = course.title;
    document.getElementById("courseModalDescription").textContent =
        course.description;

    document.getElementById("courseModalLevel").textContent =
        course.level + " • " + course.duration;

    const user = getCurrentUser();
    const data = getUserData();

    const enrolled = user && data.enrolled.some(
        item => item.id === courseId
    );

    document.getElementById("courseEnrollBtn").textContent =
        enrolled ? "Already Enrolled" : "Enroll Now";

    courseModal.classList.remove("hidden");
}

document.getElementById("closeCourse").addEventListener("click", () => {
    courseModal.classList.add("hidden");
});

document.getElementById("courseEnrollBtn").addEventListener("click", () => {
    if (!getCurrentUser()) {
        courseModal.classList.add("hidden");
        openAuth("login");
        return;
    }

    const data = getUserData();

    const alreadyEnrolled = data.enrolled.some(
        item => item.id === selectedCourseId
    );

    if (alreadyEnrolled) {
        alert("You are already enrolled in this course!");
        return;
    }

    data.enrolled.push({
        id: selectedCourseId,
        progress: 0
    });

    saveUserData(data);

    courseModal.classList.add("hidden");

    renderDashboard();

    alert("Successfully enrolled! Start your learning journey.");
});

// ==========================================
// DASHBOARD
// ==========================================

function renderDashboard() {
    const data = getUserData();

    if (!data) return;

    const enrolled = data.enrolled;
    const saved = data.saved;

    const completed = enrolled.filter(
        item => item.progress === 100
    ).length;

    const totalProgress = enrolled.length
        ? Math.round(
            enrolled.reduce((sum, item) => sum + item.progress, 0) /
            enrolled.length
        )
        : 0;

    document.getElementById("enrolledCount").textContent = enrolled.length;
    document.getElementById("completedCount").textContent = completed;
    document.getElementById("savedCount").textContent = saved.length;
    document.getElementById("overallProgress").textContent =
        totalProgress + "%";

    // ENROLLED COURSES

    const enrolledList = document.getElementById("enrolledCoursesList");

    enrolledList.innerHTML = "";

    if (enrolled.length === 0) {
        enrolledList.innerHTML =
            `<p class="empty-message">You haven't enrolled in any course yet.</p>`;
    }

    enrolled.forEach(item => {
        const course = courses.find(c => c.id === item.id);

        if (!course) return;

        const element = document.createElement("div");
        element.className = "enrolled-item";

        element.innerHTML = `
            <div>
                <h4>${course.icon} ${course.title}</h4>
                <p>${course.level} • ${course.duration}</p>
            </div>

            <div class="progress-area">
                <div class="progress-info">
                    <span>Learning Progress</span>
                    <span>${item.progress}%</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill"
                        style="width: ${item.progress}%"></div>
                </div>
            </div>

            <div class="progress-controls">
                <button class="progress-minus" data-id="${item.id}">−5%</button>
                <button class="progress-plus" data-id="${item.id}">+5%</button>
                <button class="progress-complete" data-id="${item.id}">Complete</button>
            </div>
        `;

        enrolledList.appendChild(element);
    });

    // SAVED COURSES

    const savedList = document.getElementById("savedCoursesList");

    savedList.innerHTML = "";

    if (saved.length === 0) {
        savedList.innerHTML =
            `<p class="empty-message">No saved courses yet.</p>`;
    }

    saved.forEach(id => {
        const course = courses.find(c => c.id === id);

        if (!course) return;

        const element = document.createElement("div");
        element.className = "saved-item";

        element.innerHTML = `
            <div>
                <h4>${course.icon} ${course.title}</h4>
                <p>${course.category} • ${course.level}</p>
            </div>
            <button class="remove-saved" data-id="${course.id}">
                Remove
            </button>
        `;

        savedList.appendChild(element);
    });

    // PROGRESS BUTTON EVENTS

    document.querySelectorAll(".progress-plus").forEach(button => {
        button.addEventListener("click", () => {
            changeProgress(Number(button.dataset.id), 5);
        });
    });

    document.querySelectorAll(".progress-minus").forEach(button => {
        button.addEventListener("click", () => {
            changeProgress(Number(button.dataset.id), -5);
        });
    });

    document.querySelectorAll(".progress-complete").forEach(button => {
        button.addEventListener("click", () => {
            setProgress(Number(button.dataset.id), 100);
        });
    });

    document.querySelectorAll(".remove-saved").forEach(button => {
        button.addEventListener("click", () => {
            toggleSave(Number(button.dataset.id));
        });
    });
}

// ==========================================
// PROGRESS TRACKING
// ==========================================

function changeProgress(courseId, amount) {
    const data = getUserData();

    const course = data.enrolled.find(item => item.id === courseId);

    if (!course) return;

    course.progress = Math.max(
        0,
        Math.min(100, course.progress + amount)
    );

    saveUserData(data);
    renderDashboard();
}

function setProgress(courseId, amount) {
    const data = getUserData();

    const course = data.enrolled.find(item => item.id === courseId);

    if (!course) return;

    course.progress = amount;

    saveUserData(data);
    renderDashboard();

    alert("Congratulations! Course completed 🎉");
}

// ==========================================
// EDIT PROFILE
// ==========================================

document.getElementById("editProfileBtn").addEventListener("click", () => {
    const user = getCurrentUser();

    if (!user) return;

    document.getElementById("profileName").value = user.name;
    document.getElementById("profileEmail").value = user.email;

    document.getElementById("profileMessage").textContent = "";

    profileModal.classList.remove("hidden");
});

document.getElementById("closeProfile").addEventListener("click", () => {
    profileModal.classList.add("hidden");
});

profileForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const currentUser = getCurrentUser();

    if (!currentUser) return;

    const newName = document.getElementById("profileName").value.trim();
    const newEmail = document.getElementById("profileEmail").value.trim().toLowerCase();

    if (newName.length < 2) {
        document.getElementById("profileMessage").textContent =
            "Please enter a valid name.";
        return;
    }

    const users = getUsers();

    const emailAlreadyUsed = users.some(
        user => user.email === newEmail && user.email !== currentUser.email
    );

    if (emailAlreadyUsed) {
        document.getElementById("profileMessage").textContent =
            "This email is already used by another account.";
        return;
    }

    const oldEmail = currentUser.email;

    const userIndex = users.findIndex(
        user => user.email === oldEmail
    );

    if (userIndex === -1) return;

    users[userIndex].name = newName;
    users[userIndex].email = newEmail;

    saveUsers(users);

    // Keep existing learning data when email changes.
    if (oldEmail !== newEmail) {
        const oldData = localStorage.getItem("codifyData_" + oldEmail);

        if (oldData) {
            localStorage.setItem("codifyData_" + newEmail, oldData);
            localStorage.removeItem("codifyData_" + oldEmail);
        }
    }

    setCurrentUser({
        name: newName,
        email: newEmail
    });

    profileModal.classList.add("hidden");

    updateApp();

    alert("Profile updated successfully!");
});

// ==========================================
// PLAYGROUND
// ==========================================

const defaultHTML = `<h1>Hello CODIFY!</h1>
<p>Start building something amazing.</p>
<button onclick="alert('Welcome to CODIFY!')">Click Me</button>`;

const defaultCSS = `body {
    font-family: Arial;
    text-align: center;
    padding: 40px;
    background: #101827;
    color: white;
}

h1 {
    color: #8b7cff;
}

button {
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    background: #7965ff;
    color: white;
    cursor: pointer;
}`;

const defaultJS = `console.log("Welcome to CODIFY!");`;

function runCode() {
    const html = document.getElementById("htmlCode").value;
    const css = document.getElementById("cssCode").value;
    const js = document.getElementById("jsCode").value;

    const preview = document.getElementById("preview");

    preview.srcdoc = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>${css}</style>
        </head>
        <body>
            ${html}
            <script>${js}<\/script>
        </body>
        </html>
    `;
}

document.getElementById("runCode").addEventListener("click", runCode);

document.getElementById("resetCode").addEventListener("click", () => {
    document.getElementById("htmlCode").value = defaultHTML;
    document.getElementById("cssCode").value = defaultCSS;
    document.getElementById("jsCode").value = defaultJS;

    runCode();
});

document.getElementById("copyCode").addEventListener("click", async () => {
    const html = document.getElementById("htmlCode").value;

    try {
        await navigator.clipboard.writeText(html);
        alert("HTML copied successfully!");
    } catch (error) {
        alert("Copy failed. Please copy the code manually.");
    }
});

// ==========================================
// MOBILE MENU
// ==========================================

document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("active");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        document.getElementById("navLinks").classList.remove("active");
    });
});

// ==========================================
// INITIALIZE
// ==========================================

updateApp();
runCode();