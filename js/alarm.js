// Модуль будильника
let alarms = JSON.parse(localStorage.getItem("alarms")) || [];
let currentAlarm = null;
let alarmAudio = null;
let checkInterval = null;

export function initAlarm() {
  console.log("🔥 Инициализация будильника...");
  
  populateTimeInputs();
  renderAlarms();
  setupAlarmEvents();
  
  // Запускаем проверку будильников
  if (checkInterval) clearInterval(checkInterval);
  checkInterval = setInterval(checkAlarms, 60000); // Каждую минуту
  checkAlarms(); // Проверяем сразу
}

function populateTimeInputs() {
  const hoursSelect = document.getElementById("alarmHours");
  const minutesSelect = document.getElementById("alarmMinutes");
  
  if (!hoursSelect || !minutesSelect) {
    console.error("❌ Элементы времени не найдены!");
    return;
  }

  // Очищаем предыдущие значения
  hoursSelect.innerHTML = "";
  minutesSelect.innerHTML = "";

  // Часы 00-23
  for (let i = 0; i < 24; i++) {
    const option = document.createElement("option");
    option.value = i.toString().padStart(2, "0");
    option.textContent = i.toString().padStart(2, "0");
    hoursSelect.appendChild(option);
  }

  // Минуты каждые 5 минут
  for (let i = 0; i < 60; i += 5) {
    const option = document.createElement("option");
    option.value = i.toString().padStart(2, "0");
    option.textContent = i.toString().padStart(2, "0");
    minutesSelect.appendChild(option);
  }
  
  console.log("✅ Время заполнено");
}

function setupAlarmEvents() {
  const addBtn = document.getElementById("addAlarm");
  const stopBtn = document.getElementById("stopAlarm");
  alarmAudio = document.getElementById("alarmAudio");

  if (addBtn) {
    addBtn.onclick = addAlarm; // Простой onclick вместо addEventListener
    console.log("✅ Кнопка Добавить работает");
  } else {
    console.error("❌ #addAlarm не найден");
  }
  
  if (stopBtn) {
    stopBtn.onclick = stopAlarm;
  }
}

function addAlarm() {
  console.log("➕ Добавляем будильник");
  
  const hours = document.getElementById("alarmHours")?.value;
  const minutes = document.getElementById("alarmMinutes")?.value;

  if (!hours || !minutes) {
    alert("⚠️ Выберите время будильника!");
    return;
  }

  const alarm = {
    id: Date.now(),
    time: `${hours}:${minutes}`,
    active: true,
  };

  alarms.unshift(alarm); // Добавляем в начало
  saveAlarms();
  renderAlarms();
  
  // Сбрасываем выбор
  document.getElementById("alarmHours").selectedIndex = 0;
  document.getElementById("alarmMinutes").selectedIndex = 0;
  
  console.log("✅ Будильник добавлен:", alarm);
}

function renderAlarms() {
  const container = document.getElementById("alarmsList");
  if (!container) {
    console.error("❌ #alarmsList не найден");
    return;
  }

  container.innerHTML = "";

  if (alarms.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px; color: #666;">
        <div style="font-size: 1.2rem; margin-bottom: 10px;">📱 Нет будильников</div>
        <small>Нажмите "Добавить будильник" чтобы создать первый</small>
      </div>
    `;
    return;
  }

  alarms.forEach((alarm) => {
    const alarmEl = document.createElement("div");
    alarmEl.className = `alarm-item ${alarm.active ? "active" : "inactive"}`;
    alarmEl.dataset.id = alarm.id;

    alarmEl.innerHTML = `
      <div class="alarm-info">
        <div class="alarm-time">${alarm.time}</div>
        <div class="alarm-status">${alarm.active ? "✅ Активен" : "⏸️ Выкл"}</div>
      </div>
      <div class="alarm-actions">
        <button class="btn-toggle" title="${alarm.active ? 'Выключить' : 'Включить'}">
          ${alarm.active ? "❌" : "✅"}
        </button>
        <button class="btn-delete" title="Удалить">🗑️</button>
      </div>
    `;

    // Обработчики кнопок
    alarmEl.querySelector(".btn-toggle").onclick = () => toggleAlarm(alarm.id);
    alarmEl.querySelector(".btn-delete").onclick = () => deleteAlarm(alarm.id);

    container.appendChild(alarmEl);
  });
}

function toggleAlarm(id) {
  const alarm = alarms.find(a => a.id == id);
  if (alarm) {
    alarm.active = !alarm.active;
    saveAlarms();
    renderAlarms();
  }
}

function deleteAlarm(id) {
  if (confirm("Удалить будильник?")) {
    alarms = alarms.filter(a => a.id != id);
    saveAlarms();
    renderAlarms();
  }
}

function saveAlarms() {
  localStorage.setItem("alarms", JSON.stringify(alarms));
}

function checkAlarms() {
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);

  alarms.forEach((alarm) => {
    if (alarm.active && alarm.time === currentTime) {
      triggerAlarm(alarm);
    }
  });
}

function triggerAlarm(alarm) {
  currentAlarm = alarm;
  const activeAlarmEl = document.getElementById("activeAlarm");
  if (activeAlarmEl) {
    activeAlarmEl.classList.add("show");
    activeAlarmEl.querySelector(".alarm-message").textContent = 
      `Будильник "${alarm.time}" сработал!`;
  }
  if (alarmAudio) {
    alarmAudio.play().catch(e => console.log("Звук заблокирован"));
  }
}

function stopAlarm() {
  const activeAlarmEl = document.getElementById("activeAlarm");
  if (activeAlarmEl) activeAlarmEl.classList.remove("show");
  if (alarmAudio) {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
  }
  currentAlarm = null;
}
