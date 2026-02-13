let stopwatchInterval;
let stopwatchTime = 0;
let isRunning = false;
let laps = [];
let lapCount = 0;
let stopwatchDisplay;

export function initStopwatch() {
  setupStopwatchEvents();
  stopwatchDisplay = document.getElementById("stopwatchDisplay");
  if (stopwatchDisplay) updateDisplay();
}

function setupStopwatchEvents() {
  const startBtn = document.getElementById("startStopwatch");
  const lapBtn = document.getElementById("lapStopwatch");
  const resetBtn = document.getElementById("resetStopwatch");

  if (startBtn) startBtn.addEventListener("click", toggleStopwatch);
  if (lapBtn) lapBtn.addEventListener("click", addLap);
  if (resetBtn) resetBtn.addEventListener("click", resetStopwatch);
}

function toggleStopwatch() {
  const startBtn = document.getElementById("startStopwatch");
  const lapBtn = document.getElementById("lapStopwatch");

  if (isRunning) {
    clearInterval(stopwatchInterval);
    if (startBtn) {
      startBtn.textContent = "Старт";
      startBtn.className = "btn-primary";
    }
    if (lapBtn) lapBtn.disabled = true;
    isRunning = false;
    if (stopwatchDisplay) stopwatchDisplay.classList.remove("running");
  } else {
    stopwatchInterval = setInterval(tick, 10);
    if (startBtn) {
      startBtn.textContent = "Стоп";
      startBtn.className = "btn-danger";
    }
    if (lapBtn) lapBtn.disabled = false;
    isRunning = true;
    if (stopwatchDisplay) stopwatchDisplay.classList.add("running");
  }
}

function tick() {
  stopwatchTime += 0.01;
  updateDisplay();
}

function updateDisplay() {
  if (!stopwatchDisplay) return;
  const mins = Math.floor(stopwatchTime / 6000);
  const secs = Math.floor((stopwatchTime % 6000) / 100);
  const cents = Math.floor(stopwatchTime % 100);

  stopwatchDisplay.textContent = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}:${cents.toString().padStart(2, "0")}`;
}

function addLap() {
  lapCount++;
  laps.unshift({
    number: lapCount,
    lapTime: formatLapTime(stopwatchTime - (laps[0]?.totalTime || 0)),
    totalTime: formatLapTime(stopwatchTime),
  });
  renderLaps();
}

function formatLapTime(time) {
  const mins = Math.floor(time / 6000);
  const secs = Math.floor((time % 6000) / 100);
  const cents = Math.floor(time % 100);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}:${cents.toString().padStart(2, "0")}`;
}

function renderLaps() {
  const container = document.getElementById("lapsList");
  if (!container) return;
  container.innerHTML = "";
  laps.forEach((lap) => {
    const lapEl = document.createElement("div");
    lapEl.className = "lap-item";
    lapEl.innerHTML = `
      <span class="lap-number">#${lap.number}</span>
      <span class="lap-time">${lap.lapTime}</span>
      <span class="lap-total">${lap.totalTime}</span>
    `;
    container.appendChild(lapEl);
  });
}

function resetStopwatch() {
  if (stopwatchInterval) clearInterval(stopwatchInterval);
  stopwatchTime = 0;
  isRunning = false;
  lapCount = 0;
  laps = [];
  
  const startBtn = document.getElementById("startStopwatch");
  const lapBtn = document.getElementById("lapStopwatch");
  if (startBtn) {
    startBtn.textContent = "Старт";
    startBtn.className = "btn-primary";
  }
  if (lapBtn) lapBtn.disabled = true;
  if (stopwatchDisplay) {
    stopwatchDisplay.classList.remove("running");
    stopwatchDisplay.textContent = "00:00:00";
  }
  renderLaps();
}
