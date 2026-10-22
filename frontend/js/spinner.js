// Global loading spinner (সব fetch-এ কাজ করবে)
(function () {
  const style = document.createElement("style");
  style.textContent = `
    #global-spinner {
      position: fixed; inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: none; align-items: center;
      justify-content: center; z-index: 99998;
    }
    #global-spinner.active { display: flex; }
    #global-spinner .ring {
      width: 50px; height: 50px;
      border: 5px solid rgba(255, 255, 255, 0.25);
      border-top-color: #4da3ff;
      border-radius: 50%;
      animation: cosmox-spin 0.8s linear infinite;
    }
    @keyframes cosmox-spin { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "global-spinner";
  overlay.innerHTML = '<div class="ring"></div>';
  document.addEventListener("DOMContentLoaded", () => {
    document.body.appendChild(overlay);
  });
  if (document.body) document.body.appendChild(overlay);

  let pending = 0;
  let timer = null;

  function start() {
    pending++;
    // ০.৩ সেকেন্ডের বেশি লাগলেই spinner দেখাবে (দ্রুত হলে ঝলক দেবে না)
    if (!timer) {
      timer = setTimeout(() => overlay.classList.add("active"), 300);
    }
  }

  function stop() {
    pending = Math.max(0, pending - 1);
    if (pending === 0) {
      clearTimeout(timer);
      timer = null;
      overlay.classList.remove("active");
    }
  }

  const originalFetch = window.fetch;
  window.fetch = function () {
    start();
    return originalFetch.apply(this, arguments).finally(stop);
  };
})();