export function initSettings() {
  setupSettingsEvents();
  loadSettings();
}

function setupSettingsEvents() {
  const showSeconds = document.getElementById("showSeconds");
  if (showSeconds) {
    showSeconds.addEventListener("change", () => {
      saveSetting("showSeconds", showSeconds.checked);
    });
  }
}

function loadSettings() {
  const showSeconds = localStorage.getItem("showSeconds");
  const checkbox = document.getElementById("showSeconds");
  if (showSeconds !== null && checkbox) {
    checkbox.checked = JSON.parse(showSeconds);
  }
}

function saveSetting(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
