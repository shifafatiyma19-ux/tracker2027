javascript
// 1. Display Current Date
document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-PK', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});

// 2. GPA Projection Calculator
const calcBtn = document.getElementById('calcBtn');
const simGpaInput = document.getElementById('simGpaInput');

function calculateCgpa() {
  const sim = parseFloat(simGpaInput.value);
  if (isNaN(sim) || sim < 0 || sim > 4) return;
  const pastPoints = 2.31 * 34;
  const newCgpa = ((pastPoints + sim * 17) / 51).toFixed(2);
  document.getElementById('targetGpa').textContent = sim.toFixed(2);
  document.getElementById('projectedCgpa').textContent = newCgpa;
}

calcBtn.addEventListener('click', calculateCgpa);

// 3. Habit Persistence via localStorage
let savedHabits = JSON.parse(localStorage.getItem('bscs_habits')) || [false, false, false, false];
const habitItems = document.querySelectorAll('.habit-item');

function renderHabits() {
  let completed = 0;
  savedHabits.forEach((checked, i) => {
    const cb = document.getElementById('h' + i);
    cb.checked = checked;
    habitItems[i].classList.toggle('done', checked);
    if (checked) completed++;
  });
  const pct = Math.round((completed / savedHabits.length) * 100);
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressText').textContent = pct + '% completed today';
}

habitItems.forEach((item) => {
  item.addEventListener('click', () => {
    const index = parseInt(item.getAttribute('data-index'), 10);
    savedHabits[index] = !savedHabits[index];
    localStorage.setItem('bscs_habits', JSON.stringify(savedHabits));
    renderHabits();
  });
});

document.getElementById('resetBtn').addEventListener('click', () => {
  savedHabits = [false, false, false, false];
  localStorage.setItem('bscs_habits', JSON.stringify(savedHabits));
  renderHabits();
});

// 4. Subject & Assignment List Persistence
let tasks = JSON.parse(localStorage.getItem('bscs_tasks')) || [
  { text: 'Object-Oriented Programming (4 Cr) — Review classes & inheritance daily', done: false },
  { text: 'Database Systems / SQL (4 Cr) — Practice SELECT, JOIN, and normalization', done: false }
];

const taskList = document.getElementById('taskList');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach((t, idx) => {
    const row = document.createElement('div');
    row.className = 'course-row';

    const label = document.createElement('label');
    label.className = 'course-label' + (t.done ? ' done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = t.done;
    checkbox.addEventListener('change', () => {
      tasks[idx].done = !tasks[idx].done;
      renderTasks();
    });

    const span = document.createElement('span');
    span.textContent = t.text;

    label.appendChild(checkbox);
    label.appendChild(span);

    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.textContent = 'Remove';
    delBtn.addEventListener('click', () => {
      tasks.splice(idx, 1);
      renderTasks();
    });

    row.appendChild(label);
    row.appendChild(delBtn);
    taskList.appendChild(row);
  });
  localStorage.setItem('bscs_tasks', JSON.stringify(tasks));
}

function addTask() {
  const val = taskInput.value.trim();
  if (!val) return;
  tasks.push({ text: val, done: false });
  taskInput.value = '';
  renderTasks();
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

// Initialize on load
renderHabits();
renderTasks();
Use code with caution.
