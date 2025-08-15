// Floating animation for container (improved)
const container = document.querySelector('.container');
let floatingActive = false;
let angle = Math.random() * 2 * Math.PI;
let radius = 9; // px, max distance from center (50% reduced)
let speed = 0.35; // base speed (50% reduced)
let pos = { x: 0, y: 0 };
let lastTimestamp = null;

function randomizeAngle() {
  // Pick a new random direction
  angle = Math.random() * 2 * Math.PI;
}

function animateFloating(ts) {
  if (!floatingActive) return;
  if (!lastTimestamp) lastTimestamp = ts;
  const dt = Math.min((ts - lastTimestamp) / 16, 2); // normalize frame time
  lastTimestamp = ts;

  // Calculate next position
  let nextX = pos.x + Math.cos(angle) * speed * dt;
  let nextY = pos.y + Math.sin(angle) * speed * dt;
  let dist = Math.sqrt(nextX * nextX + nextY * nextY);

  // If about to hit radius, slow down and change direction
  if (dist > radius - 2) {
    speed = Math.max(0.15, speed * 0.7);
    randomizeAngle();
  } else if (speed < 0.7) {
    speed += 0.01 * dt; // gently accelerate
  }

  pos.x += Math.cos(angle) * speed * dt;
  pos.y += Math.sin(angle) * speed * dt;
  // Clamp to radius
  let clampDist = Math.sqrt(pos.x * pos.x + pos.y * pos.y);
  if (clampDist > radius) {
    pos.x = (pos.x / clampDist) * radius;
    pos.y = (pos.y / clampDist) * radius;
    randomizeAngle();
    speed = 0.15;
  }
  container.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
  requestAnimationFrame(animateFloating);
}

container.addEventListener('mouseenter', () => {
  container.classList.add('floating');
  floatingActive = true;
  lastTimestamp = null;
  requestAnimationFrame(animateFloating);
});

container.addEventListener('mouseleave', () => {
  container.classList.remove('floating');
  floatingActive = false;
  pos = { x: 0, y: 0 };
  container.style.transform = 'translate(0, 0)';
  speed = 0.7;
  angle = Math.random() * 2 * Math.PI;
  lastTimestamp = null;
});
const taskInput = document.querySelector("input");
const taskAddButton = document.querySelector(".add-button");
const taskListHtml = document.querySelector(".todos");
const noTaskImage = document.querySelector(".empty-image");
let taskListJson = JSON.parse(localStorage.getItem("todos")) || [];
const removeAllButton = document.querySelector(".delete-all");
const taskFilters = document.querySelectorAll(".filter");
let currentFilter = '';

displayTasks();

function generateTaskHtml(task, index) {
  if (currentFilter && currentFilter != task.status) {
    return '';
  }
  let isChecked = task.status == "completed" ? "checked" : "";
  return /* html */ `
    <li class="todo">
      <label for="${index}">
        <input id="${index}" onclick="toggleStatus(this)" type="checkbox" ${isChecked}>
        <span class="${isChecked}">${task.name}</span>
      </label>
      <button class="delete-btn" data-index="${index}" onclick="deleteTask(this)"><i class="fa fa-times"></i></button>
    </li>
  `; 
}

function displayTasks() {
  if (taskListJson.length == 0) {
    taskListHtml.innerHTML = '';
    noTaskImage.style.display = 'block';
  } else {
    taskListHtml.innerHTML = taskListJson.map(generateTaskHtml).join('');
    noTaskImage.style.display = 'none';
  }
}

function addTask(task)  {
  taskInput.value = "";
  taskListJson.unshift({ name: task, status: "pending" });
  localStorage.setItem("todos", JSON.stringify(taskListJson));
  displayTasks();
}

taskInput.addEventListener("keyup", e => {
  let task = taskInput.value.trim();
  if (!task || e.key != "Enter") {
    return;
  }
  addTask(task);
});

taskAddButton.addEventListener("click", () => {
  let task = taskInput.value.trim();
  if (!task) {
    return;
  }
  addTask(task);
});

function toggleStatus(task) {
  let taskName = task.parentElement.lastElementChild;
  if (task.checked) {
    taskName.classList.add("checked");
    taskListJson[task.id].status = "completed";
  } else {
    taskName.classList.remove("checked");
    taskListJson[task.id].status = "pending";
  }
  localStorage.setItem("todos", JSON.stringify(taskListJson));
}

function deleteTask(task) {
  const index = task.dataset.index;
  taskListJson.splice(index, 1);
  displayTasks();
  localStorage.setItem("todos", JSON.stringify(taskListJson));
}

taskFilters.forEach(function (el) {
  el.addEventListener("click", (e) => {
    if (el.classList.contains('active')) {
      el.classList.remove('active');
      currentFilter = '';
    } else {
      taskFilters.forEach(tag => tag.classList.remove('active'));
      el.classList.add('active');
      currentFilter = e.target.dataset.filter;
    }
    displayTasks();
  });
});

removeAllButton.addEventListener("click", () => {
  taskListJson = [];
  localStorage.setItem("todos", JSON.stringify(taskListJson));
  displayTasks();
});
