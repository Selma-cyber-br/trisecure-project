// ============================================================
//  plan.js — TriSecure premium/free plan manager
//  Drop this file in your /js/ folder and include it in every
//  HTML page:  <script src="../js/plan.js"></script>
// ============================================================

const TriSecurePlan = (() => {

  // ── Constants ──────────────────────────────────────────────
  const KEY_PLAN = "ts_plan";       // "free" | "premium"
  const KEY_USER = "ts_user";       // { name, email }

  // Simulations available on FREE plan (the original 3)
  const FREE_SIMULATIONS  = ["phishing", "social", "xss"];

  // Simulations that require PREMIUM (add new ones here later)
  const PREMIUM_SIMULATIONS = ["ransomware"
    // "ransomware", "mitm", "sqli"   ← add future ones here
  ];

  // ── Getters ────────────────────────────────────────────────
  function getPlan()    { return localStorage.getItem(KEY_PLAN) || "free"; }
  function isPremium()  { return getPlan() === "premium"; }
  function isFree()     { return getPlan() === "free"; }
  function getUser()    { return JSON.parse(localStorage.getItem(KEY_USER) || "null"); }

  // ── Setters (called from auth.js) ──────────────────────────
  function setFree(userData) {
    localStorage.setItem(KEY_PLAN, "free");
    if (userData) localStorage.setItem(KEY_USER, JSON.stringify(userData));
  }

  function setPremium(userData) {
    localStorage.setItem(KEY_PLAN, "premium");
    if (userData) localStorage.setItem(KEY_USER, JSON.stringify(userData));
  }

  function logout() {
    localStorage.removeItem(KEY_PLAN);
    localStorage.removeItem(KEY_USER);
    window.location.href = "../public/index.html";
  }

  // ── Access check ───────────────────────────────────────────
  // Call this at the top of any simulation/formation/quiz page
  // simulationKey = "phishing" | "social" | "xss" | future keys
  function requireAccess(simulationKey) {
    const locked = PREMIUM_SIMULATIONS.includes(simulationKey);
    if (locked && isFree()) {
      showUpgradeModal(simulationKey);
      return false;
    }
    return true;
  }

  // ── Upgrade modal (injected into any page that calls it) ───
  function showUpgradeModal(simulationKey) {
    // Remove existing modal if any
    const existing = document.getElementById("ts-upgrade-modal");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "ts-upgrade-modal";
    modal.innerHTML = `
      <div class="ts-modal-overlay">
        <div class="ts-modal-box">
          <div class="ts-modal-icon">🔒</div>
          <h2 class="ts-modal-title">Premium Content</h2>
          <p class="ts-modal-desc">
            <strong>${capitalize(simulationKey)}</strong> simulation is available
            for <span class="ts-premium-badge">Premium</span> members only.
          </p>
          <ul class="ts-modal-perks">
            <li>✓ Unlock all future simulations</li>
            <li>✓ New attack types every month</li>
            <li>✓ Advanced dashboard stats</li>
            <li>✓ Completion certificates</li>
          </ul>
          <div class="ts-modal-price">
            <span class="ts-price">$9</span>
            <span class="ts-period">/month</span>
          </div>
          <button class="ts-btn-upgrade" onclick="TriSecurePlan.activatePremium()">
            Upgrade to Premium
          </button>
          <button class="ts-btn-back" onclick="history.back()">
            ← Go back
          </button>
        </div>
      </div>
    `;

    // Inject styles if not already present
    if (!document.getElementById("ts-plan-styles")) {
      const style = document.createElement("style");
      style.id = "ts-plan-styles";
      style.textContent = `
        .ts-modal-overlay {
          position: fixed; inset: 0; z-index: 9999;
          background: rgba(0,0,0,0.85);
          display: flex; align-items: center; justify-content: center;
          backdrop-filter: blur(6px);
        }
        .ts-modal-box {
          background: #0d1117;
          border: 1px solid #30363d;
          border-radius: 16px;
          padding: 40px 36px;
          max-width: 420px; width: 90%;
          text-align: center;
          box-shadow: 0 0 60px rgba(0,200,255,0.08);
        }
        .ts-modal-icon { font-size: 48px; margin-bottom: 12px; }
        .ts-modal-title {
          font-size: 24px; font-weight: 700;
          color: #f0f6fc; margin: 0 0 12px;
          font-family: inherit;
        }
        .ts-modal-desc {
          color: #8b949e; font-size: 14px;
          margin-bottom: 20px; line-height: 1.6;
        }
        .ts-premium-badge {
          background: linear-gradient(90deg, #00c8ff, #c850c0);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          font-weight: 700;
        }
        .ts-modal-perks {
          list-style: none; padding: 0; margin: 0 0 24px;
          text-align: left;
        }
        .ts-modal-perks li {
          color: #5eead4; font-size: 13px;
          padding: 5px 0; border-bottom: 1px solid #21262d;
        }
        .ts-modal-price {
          margin-bottom: 20px;
        }
        .ts-price {
          font-size: 42px; font-weight: 800; color: #f0f6fc;
        }
        .ts-period {
          font-size: 16px; color: #8b949e;
        }
        .ts-btn-upgrade {
          width: 100%;
          padding: 14px;
          background: linear-gradient(90deg, #00c8ff, #c850c0);
          border: none; border-radius: 8px;
          color: #fff; font-size: 15px; font-weight: 700;
          cursor: pointer; margin-bottom: 12px;
          letter-spacing: 0.05em;
          transition: opacity 0.2s;
        }
        .ts-btn-upgrade:hover { opacity: 0.85; }
        .ts-btn-back {
          background: none; border: 1px solid #30363d;
          color: #8b949e; font-size: 13px;
          padding: 10px 20px; border-radius: 8px;
          cursor: pointer; width: 100%;
          transition: border-color 0.2s;
        }
        .ts-btn-back:hover { border-color: #8b949e; }

        /* Plan badge shown in navbar */
        .ts-plan-badge {
          display: inline-block;
          padding: 2px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .ts-plan-badge.free {
          background: #21262d;
          color: #8b949e;
          border: 1px solid #30363d;
        }
        .ts-plan-badge.premium {
          background: linear-gradient(90deg, #00c8ff22, #c850c022);
          color: #00c8ff;
          border: 1px solid #00c8ff55;
        }

        /* Lock overlay on attack cards */
        .ts-card-locked {
          position: relative;
          overflow: hidden;
        }
        .ts-card-locked::after {
          content: "🔒 PREMIUM";
          position: absolute;
          top: 12px; right: 12px;
          background: linear-gradient(90deg, #00c8ff, #c850c0);
          color: #fff;
          font-size: 10px; font-weight: 700;
          padding: 3px 10px;
          border-radius: 20px;
          letter-spacing: 0.08em;
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(modal);
  }

  // ── Fake upgrade (replace with real payment later) ─────────
  function activatePremium() {
    const user = getUser();
    setPremium(user);
    const modal = document.getElementById("ts-upgrade-modal");
    if (modal) {
      modal.querySelector(".ts-modal-box").innerHTML = `
        <div class="ts-modal-icon">🎉</div>
        <h2 class="ts-modal-title">Welcome to Premium!</h2>
        <p class="ts-modal-desc">You now have access to all simulations.<br>Reloading...</p>
      `;
      setTimeout(() => { modal.remove(); location.reload(); }, 1800);
    }
  }

  // ── Navbar badge helper ────────────────────────────────────
  // Call after DOM loaded to inject plan badge next to profile
  function renderNavBadge(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const existing = container.querySelector(".ts-plan-badge");
    if (existing) existing.remove();
    const badge = document.createElement("span");
    badge.className = `ts-plan-badge ${getPlan()}`;
    badge.textContent = isPremium() ? "Premium" : "Free";
    container.appendChild(badge);
  }

  // ── Lock attack cards on attacks.html ─────────────────────
  // cards must have data-simulation="ransomware" etc.
  function lockPremiumCards() {
    if (isPremium()) return; // nothing to lock
    document.querySelectorAll("[data-simulation]").forEach(card => {
      const key = card.getAttribute("data-simulation");
      if (PREMIUM_SIMULATIONS.includes(key)) {
        card.classList.add("ts-card-locked");
        card.style.cursor = "pointer";
        card.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          showUpgradeModal(key);
        }, true);
      }
    });
  }

  // ── Utility ────────────────────────────────────────────────
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Public API
  return {
    getPlan,
    isPremium,
    isFree,
    getUser,
    setFree,
    setPremium,
    logout,
    requireAccess,
    showUpgradeModal,
    activatePremium,
    renderNavBadge,
    lockPremiumCards,
  };

})();