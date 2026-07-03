const DURATIONS = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const RING_CIRCUMFERENCE = 2 * Math.PI * 90;

const state = {
  mode: "focus",
  secondsLeft: DURATIONS.focus,
  isRunning: false,
  intervalId: null,
  pomodoroCount: 0,
};

const timeDisplay = document.getElementById("timeDisplay");
const ringProgress = document.querySelector(".ring-progress");
const startPauseBtn = document.getElementById("startPauseBtn");
const resetBtn = document.getElementById("resetBtn");
const pomodoroCountEl = document.getElementById("pomodoroCount");
const modeButtons = document.querySelectorAll(".mode-btn");
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(state.secondsLeft);
  const total = DURATIONS[state.mode];
  const fraction = state.secondsLeft / total;
  ringProgress.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - fraction)}`;
}

function playAlarm() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.type = "sine";
  oscillator.frequency.value = 880;
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.8);
}

function switchMode(mode, { autoStart = false } = {}) {
  state.mode = mode;
  state.secondsLeft = DURATIONS[mode];
  state.isRunning = false;
  clearInterval(state.intervalId);
  startPauseBtn.textContent = "開始";

  modeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });

  document.body.classList.remove("mode-focus", "mode-short", "mode-long");
  document.body.classList.add(`mode-${mode}`);

  updateDisplay();

  if (autoStart) {
    startTimer();
  }
}

function tick() {
  if (state.secondsLeft <= 0) {
    clearInterval(state.intervalId);
    state.isRunning = false;
    startPauseBtn.textContent = "開始";
    playAlarm();

    if (state.mode === "focus") {
      state.pomodoroCount += 1;
      pomodoroCountEl.textContent = state.pomodoroCount;
      const nextMode = state.pomodoroCount % 4 === 0 ? "long" : "short";
      switchMode(nextMode);
    } else {
      switchMode("focus");
    }
    return;
  }

  state.secondsLeft -= 1;
  updateDisplay();
}

function startTimer() {
  state.isRunning = true;
  startPauseBtn.textContent = "一時停止";
  state.intervalId = setInterval(tick, 1000);
}

function pauseTimer() {
  state.isRunning = false;
  startPauseBtn.textContent = "開始";
  clearInterval(state.intervalId);
}

startPauseBtn.addEventListener("click", () => {
  if (state.isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener("click", () => {
  switchMode(state.mode);
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchMode(btn.dataset.mode));
});

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  const li = document.createElement("li");

  const label = document.createElement("span");
  label.textContent = text;
  label.style.cursor = "pointer";
  label.addEventListener("click", () => li.classList.toggle("done"));

  const removeBtn = document.createElement("button");
  removeBtn.textContent = "×";
  removeBtn.className = "remove-btn";
  removeBtn.addEventListener("click", () => li.remove());

  li.appendChild(label);
  li.appendChild(removeBtn);
  taskList.appendChild(li);

  taskInput.value = "";
  taskInput.focus();
}

addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

document.body.classList.add("mode-focus");
updateDisplay();
