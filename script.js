(() => {
  "use strict";

  // This is intentionally a DEMO. It does not collect or transmit device/iPad passwords.
  // Only the locally entered demo value is stored in localStorage as TEST DATA.

  const STORAGE_KEY = "robloxPasscodeDemo.testAttempts.v1";
  const MAX_LENGTH = 6;

  const dots = [...document.querySelectorAll(".dot")];
  const keys = [...document.querySelectorAll(".key")];
  const cancel = document.getElementById("cancel");
  const status = document.getElementById("status");
  const historyList = document.getElementById("historyList");
  const clearHistory = document.getElementById("clearHistory");

  let entered = "";

  function getHistory() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      const parsed = value ? JSON.parse(value) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTestAttempt(value) {
    const history = getHistory();

    // Store only demo/test data locally in this browser.
    history.unshift({
      value,
      timestamp: new Date().toISOString(),
      type: "DEMO TEST DATA"
    });

    // Keep the browser storage small.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 20)));
    renderHistory();
  }

  function renderHistory() {
    const history = getHistory();

    if (!history.length) {
      historyList.innerHTML = '<div class="history-item">No demo attempts saved.</div>';
      return;
    }

    historyList.innerHTML = history.map((item, index) => {
      const time = new Date(item.timestamp).toLocaleString();
      const masked = "•".repeat(String(item.value).length);
      return `<div class="history-item">Test ${index + 1}: ${masked} — ${time}</div>`;
    }).join("");
  }

  function showStatus(text) {
    status.textContent = text;
    status.classList.add("show");
    clearTimeout(showStatus.timer);
    showStatus.timer = setTimeout(() => status.classList.remove("show"), 1100);
  }

  function render() {
    dots.forEach((dot, i) => {
      dot.classList.toggle("filled", i < entered.length);
    });
  }

  function pressDigit(digit) {
    if (entered.length >= MAX_LENGTH) return;

    entered += digit;
    render();

    if (entered.length === MAX_LENGTH) {
      // This is deliberately a demo/test action.
      saveTestAttempt(entered);
      showStatus("Demo attempt saved locally");
    }
  }

  function reset() {
    entered = "";
    render();
  }

  // Pointer events work reliably for mouse, touch, and stylus.
  keys.forEach(key => {
    key.addEventListener("pointerdown", event => {
      event.preventDefault();
      key.classList.add("pressed");
      pressDigit(key.dataset.key);
      setTimeout(() => key.classList.remove("pressed"), 100);
    });
  });

  cancel.addEventListener("pointerdown", event => {
    event.preventDefault();
    reset();
  });

  // Keyboard support for desktop testing.
  document.addEventListener("keydown", event => {
    if (/^[0-9]$/.test(event.key)) {
      const key = document.querySelector(`[data-key="${event.key}"]`);
      if (key) key.classList.add("pressed");
      pressDigit(event.key);
      setTimeout(() => key?.classList.remove("pressed"), 100);
    }

    if (event.key === "Backspace" || event.key === "Escape") {
      reset();
    }
  });

  clearHistory.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    renderHistory();
    showStatus("Demo history cleared");
  });

  render();
  renderHistory();
})();
