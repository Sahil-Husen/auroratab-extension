export function initTimer() {
  const display = document.getElementById("timer-display");
  const toggleBtn = document.getElementById("timer-toggle");
  const resetBtn = document.getElementById("timer-reset");
  const statusBadge = document.getElementById("timer-status");
  if (!display || !toggleBtn || !resetBtn || !statusBadge) return;

  const DEFAULT_SECONDS = 25 * 60;
  let remaining = DEFAULT_SECONDS;
  let intervalId = null;
  let endAt = null;

  const render = () => {
    const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
    const secs = String(remaining % 60).padStart(2, "0");
    display.textContent = `${mins}:${secs}`;
  };
  const stop = () => {
    if (intervalId !== null) clearInterval(intervalId);
    intervalId = null;
    endAt = null;
  };

  toggleBtn.addEventListener("click", () => {
    if (intervalId !== null) {
      remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      stop();
      toggleBtn.textContent = "Resume";
      statusBadge.textContent = "Paused";
      render();
      return;
    }
    if (remaining <= 0) return;
    endAt = Date.now() + remaining * 1000;
    toggleBtn.textContent = "Pause";
    statusBadge.textContent = "Focusing";
    intervalId = setInterval(() => {
      remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      render();
      if (remaining === 0) {
        stop();
        toggleBtn.textContent = "Start focus";
        statusBadge.textContent = "Completed!";
      }
    }, 250);
  });

  resetBtn.addEventListener("click", () => {
    stop();
    remaining = DEFAULT_SECONDS;
    toggleBtn.textContent = "Start focus";
    statusBadge.textContent = "25 min";
    render();
  });
  render();
}
