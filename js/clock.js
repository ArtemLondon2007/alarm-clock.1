export function initClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  
  const digitalClock = document.getElementById("digitalClock");
  if (digitalClock) {
    digitalClock.textContent = now.toLocaleTimeString("ru-RU", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  const dateDisplay = document.getElementById("dateDisplay");
  if (dateDisplay) {
    dateDisplay.textContent = now.toLocaleDateString("ru-RU", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
}
