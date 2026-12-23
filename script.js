
/* =====================================
   PERSONAL COMMAND CENTER
   JavaScript Functionality
===================================== */

// 1. DISPLAY CURRENT DATE

function displayDate() {

    const today = new Date();

    const formattedDate = today.toLocaleDateString('en-PK', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    document.getElementById('todayDate').textContent = formattedDate;
}


// 2. DASHBOARD WELCOME MESSAGE

function welcomeMessage() {

    const hour = new Date().getHours();

    let message;

    if (hour < 12) {
        message = "Good Morning! Start your day with purpose.";
    }
    else if (hour < 17) {
        message = "Good Afternoon! Keep making progress.";
    }
    else {
        message = "Good Evening! Reflect and prepare for tomorrow.";
    }

    document.querySelector('.welcome p').textContent = message;
}


// 3. DAILY HABIT TRACKER

let habits = JSON.parse(
    localStorage.getItem('command_habits')
) || [false, false, false, false, false];

const habitNames = [
    "University Study",
    "Deen & Worship",
    "Mindset Development",
    "Programming Practice",
    "Personal Independence"
];

function saveHabits() {

    localStorage.setItem(
        'command_habits',
        JSON.stringify(habits)
    );
}


// 4. DISPLAY DAILY PROGRESS

function showProgress() {

    let completed = 0;

    habits.forEach(function(status) {
        if (status === true) {
            completed++;
        }
    });

    const percentage = Math.round(
        (completed / habits.length) * 100
    );

    console.log("Daily Progress: " + percentage + "%");
}


// 5. DAILY HABIT RESET

function resetHabits() {

    habits = [false, false, false, false, false];

    saveHabits();
    showProgress();

    alert("Your daily tracker has been reset!");
}


// 6. PERSONAL GOAL TRACKER

let goals = JSON.parse(
    localStorage.getItem('command_goals')
) || [];

function addGoal(goalText) {

    if (goalText.trim() === "") {
        alert("Please enter a goal first.");
        return;
    }

    goals.push({
        title: goalText.trim(),
        completed: false
    });

    localStorage.setItem(
        'command_goals',
        JSON.stringify(goals)
    );

    console.log("New Goal Added:", goalText);
}


// 7. INITIALIZE DASHBOARD

displayDate();
welcomeMessage();
showProgress();

console.log("Personal Command Center Loaded Successfully!");
