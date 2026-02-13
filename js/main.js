class AlarmClockApp {
    constructor() {
        this.initializedTabs = new Set();
        this.init();
    }

    init() {
        this.initClock();
        this.initNavigation();
        this.initTab('alarm');
    }

    initClock() {
        function updateClock() {
            const now = new Date();
            document.getElementById("digitalClock").textContent = now.toLocaleTimeString("ru-RU", {
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });
            document.getElementById("dateDisplay").textContent = now.toLocaleDateString("ru-RU", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });
        }
        updateClock();
        setInterval(updateClock, 1000);
    }

    initNavigation() {
        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const targetTab = btn.dataset.tab;
                
                document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                
                document.querySelectorAll(".tab-content").forEach(t => t.classList.remove("active"));
                document.getElementById(targetTab).classList.add("active");
                
                this.initTab(targetTab);
            });
        });
    }

    initTab(tabId) {
        if (this.initializedTabs.has(tabId)) return;
        
        console.log(`🔥 Инициализация: ${tabId}`);
        switch(tabId) {
            case 'alarm': this.initAlarm(); break;
            case 'timer': this.initTimer(); break;
            case 'stopwatch': this.initStopwatch(); break;
            case 'settings': this.initSettings(); break;
        }
        this.initializedTabs.add(tabId);
    }

    // БУДИЛЬНИК
    initAlarm() {
        let alarms = JSON.parse(localStorage.getItem("alarms")) || [];
        const alarmAudio = document.getElementById("alarmAudio");

        // Заполняем селекты
        const hoursSelect = document.getElementById("alarmHours");
        const minutesSelect = document.getElementById("alarmMinutes");
        hoursSelect.innerHTML = "";
        for(let i = 0; i < 24; i++) {
            hoursSelect.innerHTML += `<option value="${i.toString().padStart(2,'0')}">${i.toString().padStart(2,'0')}</option>`;
        }
        minutesSelect.innerHTML = "";
        for(let i = 0; i < 60; i += 5) {
            minutesSelect.innerHTML += `<option value="${i.toString().padStart(2,'0')}">${i.toString().padStart(2,'0')}</option>`;
        }

        function renderAlarms() {
            const list = document.getElementById("alarmsList");
            list.innerHTML = alarms.length ? "" : 
                '<div style="text-align:center;padding:40px;color:#666"><div style="font-size:1.2rem;margin-bottom:10px">📱 Нет будильников</div><small>Добавьте первый будильник</small></div>';
            
            alarms.forEach(alarm => {
                const div = document.createElement("div");
                div.className = `alarm-item ${alarm.active ? 'active' : 'inactive'}`;
                div.innerHTML = `
                    <div class="alarm-info">
                        <div class="alarm-time">${alarm.time}</div>
                        <div class="alarm-status">${alarm.active ? "✅ Активен" : "⏸️ Выкл"}</div>
                    </div>
                    <div class="alarm-actions">
                        <button class="btn-toggle" onclick="alarmClockApp.toggleAlarm(${alarm.id})" title="${alarm.active?'Выключить':'Включить'}">
                            ${alarm.active ? "❌" : "✅"}
                        </button>
                        <button class="btn-delete" onclick="alarmClockApp.deleteAlarm(${alarm.id})" title="Удалить">🗑️</button>
                    </div>`;
                list.appendChild(div);
            });
        }

        document.getElementById("addAlarm").onclick = () => {
            const hours = hoursSelect.value;
            const minutes = minutesSelect.value;
            if(hours && minutes) {
                alarms.unshift({id: Date.now(), time: `${hours}:${minutes}`, active: true});
                localStorage.setItem("alarms", JSON.stringify(alarms));
                renderAlarms();
                hoursSelect.selectedIndex = 0;
                minutesSelect.selectedIndex = 0;
            } else {
                alert("⚠️ Выберите время будильника!");
            }
        };

        document.getElementById("stopAlarm").onclick = () => {
            document.getElementById("activeAlarm").classList.remove("show");
            alarmAudio.pause();
            alarmAudio.currentTime = 0;
        };

        window.alarmClockApp = {
            toggleAlarm: (id) => {
                const alarm = alarms.find(a => a.id == id);
                if(alarm) {
                    alarm.active = !alarm.active;
                    localStorage.setItem("alarms", JSON.stringify(alarms));
                    renderAlarms();
                }
            },
            deleteAlarm: (id) => {
                if(confirm("Удалить будильник?")) {
                    alarms = alarms.filter(a => a.id != id);
                    localStorage.setItem("alarms", JSON.stringify(alarms));
                    renderAlarms();
                }
            }
        };

        renderAlarms();
        setInterval(() => {
            const now = new Date();
            const currentTime = now.toTimeString().slice(0, 5);
            const alarm = alarms.find(a => a.active && a.time === currentTime);
            if(alarm) {
                document.getElementById("activeAlarm").classList.add("show");
                document.querySelector(".alarm-message").textContent = `Будильник "${alarm.time}" сработал!`;
                alarmAudio.play().catch(e => console.log("Звук заблокирован"));
            }
        }, 1000);
    }

    // ТАЙМЕР
    initTimer() {
        let timerInterval, timerTime = 60, timerPaused = false;

        function updateDisplay() {
            const h = Math.floor(timerTime / 3600);
            const m = Math.floor((timerTime % 3600) / 60);
            const s = timerTime % 60;
            document.getElementById("timerDisplay").textContent = 
                `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
        }

        document.querySelectorAll("#timerHours, #timerMinutes, #timerSeconds").forEach(el => {
            el.oninput = () => {
                const h = +document.getElementById("timerHours").value || 0;
                const m = +document.getElementById("timerMinutes").value || 0;
                const s = +document.getElementById("timerSeconds").value || 0;
                timerTime = h*3600 + m*60 + s;
                document.getElementById("timerSlider").value = Math.max(1, timerTime);
                updateDisplay();
            };
        });

        document.getElementById("timerSlider").oninput = (e) => {
            timerTime = +e.target.value;
            const h = Math.floor(timerTime / 3600);
            const m = Math.floor((timerTime % 3600) / 60);
            document.getElementById("timerHours").value = h;
            document.getElementById("timerMinutes").value = m;
            document.getElementById("timerSeconds").value = timerTime % 60;
            document.getElementById("timerValue").textContent = 
                `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}`;
            updateDisplay();
        };

        document.getElementById("startTimer").onclick = () => {
            document.getElementById("startTimer").disabled = true;
            document.getElementById("pauseTimer").disabled = false;
            document.getElementById("pauseTimer").textContent = "Пауза";
            timerPaused = false;
            
            timerInterval = setInterval(() => {
                if(!timerPaused && timerTime > 0) {
                    timerTime--;
                    updateDisplay();
                    if(timerTime <= 0) {
                        clearInterval(timerInterval);
                        alert("⏰ Таймер завершён!");
                        document.getElementById("startTimer").disabled = false;
                    }
                }
            }, 1000);
        };

        document.getElementById("pauseTimer").onclick = () => {
            timerPaused = !timerPaused;
            document.getElementById("pauseTimer").textContent = timerPaused ? "Продолжить" : "Пауза";
        };

        document.getElementById("resetTimer").onclick = () => {
            clearInterval(timerInterval);
            timerTime = 60;
            document.getElementById("timerDisplay").textContent = "00:01:00";
            document.getElementById("timerHours").value = 0;
            document.getElementById("timerMinutes").value = 1;
            document.getElementById("timerSeconds").value = 0;
            document.getElementById("timerSlider").value = 60;
            document.getElementById("timerValue").textContent = "00:01";
            document.getElementById("startTimer").disabled = false;
            document.getElementById("pauseTimer").disabled = true;
            timerPaused = false;
        };
    }

    // СЕКУНДОМЕР
    initStopwatch() {
        let swTime = 0, swRunning = false, swInterval;

        document.getElementById("startStopwatch").onclick = () => {
            const btn = document.getElementById("startStopwatch");
            const lapBtn = document.getElementById("lapStopwatch");
            
            if(swRunning) {
                clearInterval(swInterval);
                btn.textContent = "Старт";
                btn.className = "btn-primary";
                lapBtn.disabled = true;
                swRunning = false;
            } else {
                swInterval = setInterval(() => {
                    swTime += 0.01;
                    const m = Math.floor(swTime / 60);
                    const s = Math.floor(swTime % 60);
                    const c = Math.floor((swTime % 1) * 100);
                    document.getElementById("stopwatchDisplay").textContent = 
                        `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}:${c.toString().padStart(2,'0')}`;
                }, 10);
                btn.textContent = "Стоп";
                btn.className = "btn-danger";
                lapBtn.disabled = false;
                swRunning = true;
            }
        };

        document.getElementById("resetStopwatch").onclick = () => {
            clearInterval(swInterval);
            swTime = 0;
            swRunning = false;
            document.getElementById("stopwatchDisplay").textContent = "00:00:00";
            document.getElementById("startStopwatch").textContent = "Старт";
            document.getElementById("startStopwatch").className = "btn-primary";
            document.getElementById("lapStopwatch").disabled = true;
            document.getElementById("lapsList").innerHTML = "";
        };
    }

    // НАСТРОЙКИ
    initSettings() {
        const showSeconds = document.getElementById("showSeconds");
        if(showSeconds) {
            showSeconds.checked = JSON.parse(localStorage.getItem("showSeconds") || "false");
            showSeconds.onchange = () => {
                localStorage.setItem("showSeconds", JSON.stringify(showSeconds.checked));
            };
        }
    }
}

// ✅ ЗАПУСК
document.addEventListener("DOMContentLoaded", () => {
    console.log("🚀 Alarm Clock Pro запущен!");
    window.alarmClockApp = new AlarmClockApp();
});
