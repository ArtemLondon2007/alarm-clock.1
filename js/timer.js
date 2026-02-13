let timerInterval;
let timerPaused = false;
let timerTime = 0;
let timerDisplay;

export function initTimer() {
  setupTimerEvents();
  updateTimerDisplayFromInputs();
  timerDisplay = document.getElementById("timerDisplay");
}

function setupTimerEvents() {
  // Поля ввода
  const hoursInput = document.getElementById("timerHours");
  const minsInput = document.getElementById("timerMinutes");
  const secsInput = document.getElementById("timerSeconds");

  // Слайдер
  const slider = document.getElementById("timerSlider");
  const value = document.getElementById("timerValue");

  // Кнопки
  const startBtn = document.getElementById("startTimer");
  const pauseBtn = document.getElementById("pauseTimer");
  const resetBtn = document.getElementById("resetTimer");

  // Слушатели полей ввода
  if (hoursInput) hoursInput.addEventListener("input", updateTimerDisplayFromInputs);
  if (minsInput) minsInput.addEventListener("input", updateTimerDisplayFromInputs);
  if (secsInput) secsInput.addEventListener("input", updateTimerDisplayFromInputs);

  if (slider && value) {
    slider.addEventListener("input", () => {
      updateSliderDisplay();
      syncInputsFromSlider();
    });
  }

  if (startBtn) startBtn.addEventListener("click", startTimer);
  if (pauseBtn) pauseBtn.addEventListener("click", pauseTimer);
  if (resetBtn) resetBtn.addEventListener("click", resetTimer);
}

function updateTimerDisplayFromInputs() {
  const hours = parseInt(document.getElementById("timerHours")?.value) || 0;
  const mins = parseInt(document.getElementById("timerMinutes")?.value) || 0;
  const secs = parseInt(document.getElementById("timerSeconds")?.value) || 0;

  const totalSeconds = hours * 3600 + mins * 60 + secs;
  if (timerDisplay) timerDisplay.textContent = formatTime(totalSeconds);

  const slider = document.getElementById("timerSlider");
  if (slider) {
    slider.value = Math.max(1, totalSeconds);
    updateSliderDisplay();
  }
}

function syncInputsFromSlider() {
  const slider = document.getElementById("timerSlider");
  if (!slider) return;
  
  const totalSeconds = parseInt(slider.value);
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  document.getElementById("timerHours").value = hours;
  document.getElementById("timerMinutes").value = mins;
  document.getElementById("timerSeconds").value = secs;
}

function updateSliderDisplay() {
  const slider = document.getElementById("timerSlider");
  const value = document.getElementById("timerValue");
  if (!slider || !value) return;
  
  const totalSeconds = parseInt(slider.value);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  value.textContent = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  // ТОЛЬКО часы:минуты:секунды БЕЗ миллисекунд
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function startTimer() {
  const hours = parseInt(document.getElementById("timerHours")?.value) || 0;
  const mins = parseInt(document.getElementById("timerMinutes")?.value) || 0;
  const secs = parseInt(document.getElementById("timerSeconds")?.value) || 0;

  timerTime = hours * 3600 + mins * 60 + secs;

  if (timerInterval) clearInterval(timerInterval);

  const startBtn = document.getElementById("startTimer");
  const pauseBtn = document.getElementById("pauseTimer");
  if (startBtn) startBtn.disabled = true;
  if (pauseBtn) {
    pauseBtn.disabled = false;
    pauseBtn.textContent = "Пауза";
  }
  timerPaused = false;
  if (timerDisplay) {
    timerDisplay.classList.add("running");
    timerDisplay.textContent = formatTime(timerTime);
  }

  // ✅ ИЗМЕНЕНО: каждую СЕКУНДУ вместо 0.1с, минус 1 секунда
  timerInterval = setInterval(() => {
    if (!timerPaused && timerTime > 0) {
      timerTime -= 1;  // Минус 1 секунда
      if (timerDisplay) timerDisplay.textContent = formatTime(timerTime);

      if (timerTime <= 0) {
        stopTimer();
      }
    }
  }, 1000);  // 1000мс = 1 секунда
}

function pauseTimer() {
  timerPaused = !timerPaused;
  const pauseBtn = document.getElementById("pauseTimer");
  if (pauseBtn) {
    pauseBtn.textContent = timerPaused ? "Продолжить" : "Пауза";
  }

  if (timerDisplay) {
    if (timerPaused) {
      timerDisplay.classList.remove("running");
    } else {
      timerDisplay.classList.add("running");
    }
  }
}

function resetTimer() {
  stopTimer();
  timerTime = 0;
  if (timerDisplay) timerDisplay.textContent = "00:01:00";  // ✅ БЕЗ миллисекунд
  document.getElementById("timerHours").value = 0;
  document.getElementById("timerMinutes").value = 1;
  document.getElementById("timerSeconds").value = 0;
  document.getElementById("timerSlider").value = 60;  // 1 минута
  updateSliderDisplay();
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (timerDisplay) timerDisplay.classList.remove("running");
  
  const startBtn = document.getElementById("startTimer");
  const pauseBtn = document.getElementById("pauseTimer");
  if (startBtn) startBtn.disabled = false;
  if (pauseBtn) {
    pauseBtn.disabled = true;
    pauseBtn.textContent = "Пауза";
  }
  if (timerDisplay) timerDisplay.textContent = formatTime(timerTime);  // Текущее время

  try {
    const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSc");
    audio.play();
  } catch (e) {}
}

export function initClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  document.getElementById("digitalClock").textContent = now.toLocaleTimeString("ru-RU", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });

  document.getElementById("dateDisplay").textContent = now.toLocaleDateString("ru-RU", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
