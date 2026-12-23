
/* =========================================
   PERSONAL COMMAND CENTER | 2027
   Main JavaScript
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    const $ = (id) => document.getElementById(id);

    // ---------- DATA STORAGE ----------
    const STORAGE_KEY = "personalCommandCenter2027";

    let data = {
        tasks: [],
        skills: [],
        projects: [],
        goals: [],
        money: [],
        ideas: [],
        journal: [],
        gratitude: [],
        habits: {},
        challenges: {}
    };

    function loadData() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                data = { ...data, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.error("Could not load saved data:", error);
        }
    }

    function saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        updateDashboard();
    }

    loadData();

    // ---------- DATE AND GREETING ----------
    function updateDate() {
        const now = new Date();

        if ($("todayDate")) {
            $("todayDate").textContent = now.toLocaleDateString("en-PK", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });
        }

        if ($("deenDate")) {
            $("deenDate").textContent = now.toLocaleDateString("en-PK", {
                day: "numeric",
                month: "long",
                year: "numeric"
            });
        }

        if ($("greeting")) {
            const hour = now.getHours();
            let greeting = "Good evening";

            if (hour < 12) greeting = "Good morning";
            else if (hour < 17) greeting = "Good afternoon";

            $("greeting").textContent = greeting + "!";
        }

        if ($("todayChip")) {
            $("todayChip").textContent = now.toLocaleDateString("en-PK", {
                weekday: "short",
                day: "numeric",
                month: "short"
            });
        }
    }

    updateDate();

    // ---------- DAILY QUOTE ----------
    const quotes = [
        "Small progress is still progress.",
        "Build discipline, not excuses.",
        "Your future is created by what you do today.",
        "Consistency beats temporary motivation.",
        "You do not need to be perfect. You need to keep going.",
        "One focused hour can change your direction.",
        "Start small. Stay consistent. Finish strong."
    ];

    if ($("dailyQuote")) {
        const dayNumber = Math.floor(
            new Date().getTime() / (1000 * 60 * 60 * 24)
        );

        $("dailyQuote").textContent =
            quotes[dayNumber % quotes.length];
    }

    // ---------- NAVIGATION ----------
    const navButtons = document.querySelectorAll("[data-page]");
    const pages = document.querySelectorAll(".page");

    function showPage(pageName) {
        pages.forEach(page => {
            page.classList.toggle(
                "active",
                page.id === "page-" + pageName
            );
        });

        navButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === pageName
            );
        });

        const sidebar = document.querySelector(".sidebar");
        if (sidebar) sidebar.classList.remove("open");
    }

    navButtons.forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    // ---------- MOBILE MENU ----------
    if ($("menuBtn")) {
        $("menuBtn").addEventListener("click", () => {
            const sidebar = document.querySelector(".sidebar");
            if (sidebar) sidebar.classList.toggle("open");
        });
    }

    // ---------- TOAST MESSAGE ----------
    let toastTimer;

    function showToast(message) {
        const toast = $("toast");
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
    }

    // ---------- GENERAL LIST HELPER ----------
    function createListItem(container, text, onDelete) {
        if (!container) return;

        const li = document.createElement("li");
        li.className = "list-item";

        const span = document.createElement("span");
        span.textContent = text;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", onDelete);

        li.appendChild(span);
        li.appendChild(deleteButton);
        container.appendChild(li);
    }

    // =========================================
    // UNIVERSITY: GPA CALCULATOR
    // =========================================

    if ($("calculateGpa")) {
        $("calculateGpa").addEventListener("click", () => {
            const currentCgpa = Number($("currentCgpa").value);
            const previousCredits = Number($("previousCredits").value);
            const semesterGpa = Number($("semesterGpa").value);
            const semesterCredits = Number($("semesterCredits").value);

            const valid =
                currentCgpa >= 0 && currentCgpa <= 4 &&
                semesterGpa >= 0 && semesterGpa <= 4 &&
                previousCredits > 0 &&
                semesterCredits > 0;

            if (!valid) {
                showToast("Please enter valid GPA and credit hours.");
                return;
            }

            const totalCredits = previousCredits + semesterCredits;

            const projected =
                (
                    currentCgpa * previousCredits +
                    semesterGpa * semesterCredits
                ) / totalCredits;

            if ($("projectedCgpa")) {
                $("projectedCgpa").textContent = projected.toFixed(2);
            }

            if ($("gpaMessage")) {
                $("gpaMessage").textContent =
                    "Your estimated CGPA after this semester is " +
                    projected.toFixed(2) + ".";
            }
        });
    }

    // =========================================
    // UNIVERSITY: ATTENDANCE CALCULATOR
    // =========================================

    if ($("calculateAttendance")) {
        $("calculateAttendance").addEventListener("click", () => {
            const attended = Number($("classesAttended").value);
            const held = Number($("classesHeld").value);
            const required = Number($("requiredAttendance").value);

            if (
                held <= 0 ||
                attended < 0 ||
                attended > held ||
                required < 0 ||
                required > 100
            ) {
                showToast("Please enter valid attendance details.");
                return;
            }

            const percentage = (attended / held) * 100;

            if ($("attendanceResult")) {
                $("attendanceResult").textContent =
                    percentage.toFixed(1) + "%";
            }

            if ($("attendanceMessage")) {
                if (percentage >= required) {
                    $("attendanceMessage").textContent =
                        "You are meeting the required attendance.";
                } else {
                    const needed = Math.ceil(
                        (required * held - 100 * attended) /
                        (100 - required)
                    );

                    $("attendanceMessage").textContent =
                        "You need approximately " + needed +
                        " consecutive classes to reach " +
                        required + "%, assuming you attend all of them.";
                }
            }
        });
    }

    // =========================================
    // UNIVERSITY: TASK MANAGER
    // =========================================

    function renderTasks() {
        const list = $("taskList");
        if (!list) return;

        list.innerHTML = "";

        data.tasks.forEach((task, index) => {
            const li = document.createElement("li");
            li.className = "list-item";

            const label = document.createElement("label");
            label.className = "task-label";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            checkbox.addEventListener("change", () => {
                data.tasks[index].completed = checkbox.checked;
                saveData();
                renderTasks();
            });

            const span = document.createElement("span");
            span.textContent =
                task.text + " (" + task.category + ")";

            if (task.completed) {
                span.style.textDecoration = "line-through";
                span.style.opacity = "0.6";
            }

            label.appendChild(checkbox);
            label.appendChild(span);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                data.tasks.splice(index, 1);
                saveData();
                renderTasks();
            });

            li.appendChild(label);
            li.appendChild(deleteButton);
            list.appendChild(li);
        });
    }

    if ($("taskForm")) {
        $("taskForm").addEventListener("submit", event => {
            event.preventDefault();

            const text = $("taskInput").value.trim();
            const category = $("taskCategory").value;

            if (!text) {
                showToast("Please enter a task.");
                return;
            }

            data.tasks.push({
                text,
                category,
                completed: false
            });

            $("taskForm").reset();
            saveData();
            renderTasks();
            showToast("Task added successfully.");
        });
    }

    // =========================================
    // DEEN: DAILY HABITS
    // =========================================

    function setupHabits() {
        const container = $("deenHabits");
        if (!container) return;

        const checkboxes = container.querySelectorAll(
            'input[type="checkbox"]'
        );

        const today = new Date().toISOString().slice(0, 10);

        checkboxes.forEach((checkbox, index) => {
            const key = today + "_habit_" + index;

            checkbox.checked = Boolean(data.habits[key]);

            checkbox.addEventListener("change", () => {
                data.habits[key] = checkbox.checked;
                saveData();
                updateHabitProgress();
            });
        });

        updateHabitProgress();
    }

    function updateHabitProgress() {
        const container = $("deenHabits");
        if (!container) return;

        const checkboxes = container.querySelectorAll(
            'input[type="checkbox"]'
        );

        const total = checkboxes.length;
        const completed = [...checkboxes].filter(
            checkbox => checkbox.checked
        ).length;

        const percentage = total
            ? Math.round((completed / total) * 100)
            : 0;

        if ($("deenProgressFill")) {
            $("deenProgressFill").style.width = percentage + "%";
        }

        if ($("deenProgressText")) {
            $("deenProgressText").textContent =
                completed + " of " + total + " completed (" +
                percentage + "%)";
        }

        if ($("dashHabits")) {
            $("dashHabits").textContent =
                completed + "/" + total;
        }

        if ($("dashboardHabits")) {
            $("dashboardHabits").innerHTML =
                completed + " of " + total + " daily habits completed";
        }

        if ($("dashProgressFill")) {
            $("dashProgressFill").style.width = percentage + "%";
        }

        if ($("dashProgressText")) {
            $("dashProgressText").textContent =
                percentage + "% completed";
        }
    }

    if ($("resetDeen")) {
        $("resetDeen").addEventListener("click", () => {
            const container = $("deenHabits");
            if (!container) return;

            container.querySelectorAll(
                'input[type="checkbox"]'
            ).forEach(checkbox => {
                checkbox.checked = false;
            });

            const today = new Date().toISOString().slice(0, 10);

            Object.keys(data.habits).forEach(key => {
                if (key.startsWith(today)) {
                    delete data.habits[key];
                }
            });

            saveData();
            updateHabitProgress();
            showToast("Today's habit checks have been reset.");
        });
    }

    // =========================================
    // DEEN: GRATITUDE
    // =========================================

    if ($("saveGratitude")) {
        $("saveGratitude").addEventListener("click", () => {
            const text = $("gratitudeInput").value.trim();

            if (!text) {
                showToast("Write something you are grateful for.");
                return;
            }

            data.gratitude.push({
                text,
                date: new Date().toLocaleDateString()
            });

            $("gratitudeInput").value = "";
            saveData();

            if ($("gratitudeStatus")) {
                $("gratitudeStatus").textContent =
                    "Your gratitude note has been saved.";
            }

            showToast("Gratitude note saved.");
        });
    }

    // =========================================
    // MINDSET: DAILY JOURNAL
    // =========================================

    if ($("saveJournal")) {
        $("saveJournal").addEventListener("click", () => {
            const win = $("journalWin").value.trim();
            const learn = $("journalLearn").value.trim();
            const next = $("journalNext").value.trim();

            if (!win && !learn && !next) {
                showToast("Write at least one journal entry.");
                return;
            }

            data.journal.push({
                date: new Date().toLocaleDateString(),
                win,
                learn,
                next
            });

            $("journalWin").value = "";
            $("journalLearn").value = "";
            $("journalNext").value = "";

            saveData();

            if ($("journalStatus")) {
                $("journalStatus").textContent =
                    "Your journal entry has been saved.";
            }

            showToast("Journal entry saved.");
        });
    }

    // =========================================
    // MINDSET: CHALLENGES
    // =========================================

    function setupChallenges() {
        const container = $("mindsetChallenges");
        if (!container) return;

        const checkboxes = container.querySelectorAll(
            'input[type="checkbox"]'
        );

        checkboxes.forEach((checkbox, index) => {
            const key = "challenge_" + index;
            checkbox.checked = Boolean(data.challenges[key]);

            checkbox.addEventListener("change", () => {
                data.challenges[key] = checkbox.checked;
                saveData();
            });
        });
    }

    // =========================================
    // SKILLS: LEARNING TRACKER
    // =========================================

    function renderSkills() {
        const list = $("skillHistory");
        if (!list) return;

        list.innerHTML = "";

        data.skills.forEach((skill, index) => {
            const text =
                skill.name + " — " + skill.minutes +
                " minutes" +
                (skill.note ? " | " + skill.note : "") +
                " | " + skill.date;

            createListItem(list, text, () => {
                data.skills.splice(index, 1);
                saveData();
                renderSkills();
            });
        });

        const totalMinutes = data.skills.reduce(
            (sum, skill) => sum + skill.minutes,
            0
        );

        if ($("totalSkillMinutes")) {
            $("totalSkillMinutes").textContent = totalMinutes;
        }

        if ($("totalSkillHours")) {
            $("totalSkillHours").textContent =
                (totalMinutes / 60).toFixed(1);
        }
    }

    if ($("skillForm")) {
        $("skillForm").addEventListener("submit", event => {
            event.preventDefault();

            const name = $("skillName").value.trim();
            const minutes = Number($("skillMinutes").value);
            const note = $("skillNote").value.trim();

            if (!name || minutes <= 0 || !Number.isFinite(minutes)) {
                showToast("Enter a skill and valid learning time.");
                return;
            }

            data.skills.push({
                name,
                minutes,
                note,
                date: new Date().toLocaleDateString()
            });

            $("skillForm").reset();
            saveData();
            renderSkills();
            showToast("Learning session added.");
        });
    }

    // =========================================
    // SKILLS: PROJECT TRACKER
    // =========================================

    function renderProjects() {
        const list = $("projectList");
        if (!list) return;

        list.innerHTML = "";

        data.projects.forEach((project, index) => {
            createListItem(list, project, () => {
                data.projects.splice(index, 1);
                saveData();
                renderProjects();
            });
        });
    }

    if ($("projectForm")) {
        $("projectForm").addEventListener("submit", event => {
            event.preventDefault();

            const project = $("projectInput").value.trim();

            if (!project) {
                showToast("Enter a project name.");
                return;
            }

            data.projects.push(project);
            $("projectForm").reset();

            saveData();
            renderProjects();
            showToast("Project added.");
        });
    }

    // =========================================
    // INDEPENDENCE: GOALS
    // =========================================

    function renderGoals() {
        const list = $("goalList");
        if (!list) return;

        list.innerHTML = "";

        data.goals.forEach((goal, index) => {
            const li = document.createElement("li");
            li.className = "list-item";

            const content = document.createElement("div");

            const title = document.createElement("strong");
            title.textContent = goal.title;

            const step = document.createElement("p");
            step.textContent = "Next step: " + goal.step;

            content.appendChild(title);
            content.appendChild(step);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                data.goals.splice(index, 1);
                saveData();
                renderGoals();
            });

            li.appendChild(content);
            li.appendChild(deleteButton);
            list.appendChild(li);
        });
    }

    if ($("goalForm")) {
        $("goalForm").addEventListener("submit", event => {
            event.preventDefault();

            const title = $("goalInput").value.trim();
            const step = $("goalStep").value.trim();

            if (!title || !step) {
                showToast("Enter your goal and its next step.");
                return;
            }

            data.goals.push({ title, step });

            $("goalForm").reset();
            saveData();
            renderGoals();
            showToast("Goal added.");
        });
    }

    // =========================================
    // INDEPENDENCE: MONEY TRACKER
    // =========================================

    function renderMoney() {
        const list = $("moneyHistory");
        if (!list) return;

        list.innerHTML = "";

        data.money.forEach((item, index) => {
            const sign = item.type === "saved" ? "+" : "-";

            const text =
                item.description + " — " + sign +
                item.amount.toLocaleString() +
                " | " + item.date;

            createListItem(list, text, () => {
                data.money.splice(index, 1);
                saveData();
                renderMoney();
            });
        });

        const saved = data.money
            .filter(item => item.type === "saved")
            .reduce((sum, item) => sum + item.amount, 0);

        const spent = data.money
            .filter(item => item.type === "spent")
            .reduce((sum, item) => sum + item.amount, 0);

        if ($("totalSaved")) {
            $("totalSaved").textContent = saved.toLocaleString();
        }

        if ($("totalSpent")) {
            $("totalSpent").textContent = spent.toLocaleString();
        }
    }

    if ($("moneyForm")) {
        $("moneyForm").addEventListener("submit", event => {
            event.preventDefault();

            const description = $("moneyDescription").value.trim();
            const amount = Number($("moneyAmount").value);
            const type = $("moneyType").value;

            if (!description || amount <= 0 || !Number.isFinite(amount)) {
                showToast("Enter a description and valid amount.");
                return;
            }

            data.money.push({
                description,
                amount,
                type,
                date: new Date().toLocaleDateString()
            });

            $("moneyForm").reset();
            saveData();
            renderMoney();
            showToast("Money record added.");
        });
    }

    // =========================================
    // INDEPENDENCE: IDEAS
    // =========================================

    function renderIdeas() {
        const list = $("ideaList");
        if (!list) return;

        list.innerHTML = "";

        data.ideas.forEach((idea, index) => {
            createListItem(list, idea, () => {
                data.ideas.splice(index, 1);
                saveData();
                renderIdeas();
            });
        });
    }

    if ($("ideaForm")) {
        $("ideaForm").addEventListener("submit", event => {
            event.preventDefault();

            const idea = $("ideaInput").value.trim();

            if (!idea) {
                showToast("Write your idea first.");
                return;
            }

            data.ideas.push(idea);
            $("ideaForm").reset();

            saveData();
            renderIdeas();
            showToast("Idea saved.");
        });
    }

    // =========================================
    // DASHBOARD SUMMARY
    // =========================================

    function updateDashboard() {
        const completedTasks = data.tasks.filter(
            task => task.completed
        ).length;

        if ($("dashTasks")) {
            $("dashTasks").textContent =
                completedTasks + "/" + data.tasks.length;
        }

        if ($("dashGoals")) {
            $("dashGoals").textContent = data.goals.length;
        }

        if ($("dashCgpa")) {
            $("dashCgpa").textContent =
                $("currentCgpa")?.value || "2.31";
        }

        updateHabitProgress();

        const dashboardTasks = $("dashboardTasks");

        if (dashboardTasks) {
            dashboardTasks.innerHTML = "";

            const pendingTasks = data.tasks.filter(
                task => !task.completed
            ).slice(0, 5);

            if (pendingTasks.length === 0) {
                dashboardTasks.textContent =
                    "No pending tasks. Add a task in University.";
            } else {
                pendingTasks.forEach(task => {
                    const item = document.createElement("p");
                    item.textContent = "• " + task.text;
                    dashboardTasks.appendChild(item);
                });
            }
        }
    }

    // =========================================
    // EXPORT DATA
    // =========================================

    if ($("exportBtn")) {
        $("exportBtn").addEventListener("click", () => {
            const file = new Blob(
                [JSON.stringify(data, null, 2)],
                { type: "application/json" }
            );

            const url = URL.createObjectURL(file);
            const link = document.createElement("a");

            link.href = url;
            link.download = "command-center-backup.json";
            link.click();

            URL.revokeObjectURL(url);
            showToast("Your backup file has been downloaded.");
        });
    }

    // =========================================
    // RESET ALL DATA
    // =========================================

    if ($("resetAllBtn")) {
        $("resetAllBtn").addEventListener("click", () => {
            const confirmed = confirm(
                "Are you sure? This will permanently clear all saved dashboard data from this browser."
            );

            if (!confirmed) return;

            localStorage.removeItem(STORAGE_KEY);

            data = {
                tasks: [],
                skills: [],
                projects: [],
                goals: [],
                money: [],
                ideas: [],
                journal: [],
                gratitude: [],
                habits: {},
                challenges: {}
            };

            location.reload();
        });
    }

    // =========================================
    // INITIAL RENDER
    // =========================================

    renderTasks();
    setupHabits();
    setupChallenges();
    renderSkills();
    renderProjects();
    renderGoals();
    renderMoney();
    renderIdeas();
    updateDashboard();

});
