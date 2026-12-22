export function initTimer() {
  const display = document.getElementById("timer-display");
  const toggleBtn = document.getElementById("timer-toggle");
  const resetBtn = document.getElementById("timer-reset");
  const statusBadge = document.getElementById("timer-status");

  const DEFAULT_SECONDS = 25 * 60;
  let remaining = DEFAULT_SECONDS;
  let intervalId = null;

  const render = () => {
    const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
    const secs = String(remaining % 60).padStart(2, "0");
    display.textContent = `${mins}:${secs}`;
  };

  toggleBtn.addEventListener("click", () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
      toggleBtn.textContent = "Resume";
      statusBadge.textContent = "Paused";
    } else {
      toggleBtn.textContent = "Pause";
      statusBadge.textContent = "Focusing";
      intervalId = setInterval(() => {
        if (remaining > 0) {
          remaining--;
          render();
        } else {
          clearInterval(intervalId);
          intervalId = null;
          toggleBtn.textContent = "Start";
          statusBadge.textContent = "Completed!";
        }
      }, 1000);
    }
  });

  resetBtn.addEventListener("click", () => {
    clearInterval(intervalId);
    intervalId = null;
    remaining = DEFAULT_SECONDS;
    toggleBtn.textContent = "Start";
    statusBadge.textContent = "25m";
    render();
  });

  render();
}
