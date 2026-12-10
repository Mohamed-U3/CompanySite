/**
 * U3 Smart — Structured 3D Configurator Plan Attachment Renderer
 * Displays the client's selected rooms, outdoor zones, and smart systems as a clean visual card
 * on contact.html & appointments.html while keeping the Message / Notes textarea free for client comments.
 */
(function () {
  "use strict";

  const PROP_LABELS = {
    apartment: { en: "Apartment", ar: "شقة سكنية" },
    villa: { en: "Villa / Luxury", ar: "فيلا / فاخرة" },
    office: { en: "Office / Commercial", ar: "مكتب / تجاري" },
    hotel: { en: "Hotel Suite", ar: "جناح فندقي" },
  };

  const ARCH_LABELS = {
    hybrid: { en: "Hybrid Architecture", ar: "بنية هجينة" },
    wireless: { en: "Wireless Mesh", ar: "لاسلكي (Wi-Fi/Zigbee)" },
    wired: { en: "Wired KNX / DALI", ar: "سلكي (KNX / DALI)" },
  };

  let activePlan = null;
  let activeBoxId = null;
  let activeOptionalTextarea = null;

  function loadPlanFromContext() {
    const params = new URLSearchParams(window.location.search);
    const fromPlanner = params.get("from") === "planner";
    const urlPlan = params.get("plan");

    if (fromPlanner || !urlPlan) {
      try {
        const raw = sessionStorage.getItem("u3_planner_plan") || localStorage.getItem("u3_planner_plan");
        if (raw) {
          const parsed = JSON.parse(raw);
          // Show automatically when coming from planner, or if saved within last 20 minutes
          if (parsed && (fromPlanner || (Date.now() - (parsed.ts || 0) < 20 * 60 * 1000))) {
            return parsed;
          }
        }
      } catch (_) {}
    }

    if (urlPlan) {
      return { plan: urlPlan, rooms: [], outdoor: [], modules: [] };
    }
    return null;
  }

  function renderCard() {
    if (!activeBoxId) return;
    const box = document.getElementById(activeBoxId);
    if (!box) return;

    if (!activePlan) {
      box.classList.add("hidden");
      box.innerHTML = "";
      if (activeOptionalTextarea) {
        activeOptionalTextarea.setAttribute("required", "required");
      }
      return;
    }

    const ar = typeof window.getLanguage === "function"
      ? window.getLanguage() === "ar"
      : localStorage.getItem("u3_lang") === "ar";
    const esc = window.esc || ((s) => String(s ?? ""));

    const propObj = PROP_LABELS[activePlan.propertyType] || { en: activePlan.propertyType || "Residence", ar: "عقار" };
    const archObj = ARCH_LABELS[activePlan.architecture] || { en: activePlan.architecture || "Hybrid", ar: "هجين" };

    const roomsHtml = (activePlan.rooms || []).map((r) => `
      <span class="attached-plan-chip room">${esc(ar ? r.nameAr : r.nameEn)} (${esc(r.relays)})</span>
    `).join("");

    const outdoorHtml = (activePlan.outdoor || []).map((o) => `
      <span class="attached-plan-chip outdoor">${esc(ar ? o.nameAr : o.nameEn)}</span>
    `).join("");

    const modulesHtml = (activePlan.modules || []).map((m) => `
      <span class="attached-plan-chip">${esc(ar ? m.nameAr : m.nameEn)}</span>
    `).join("");

    const switchesLabel = ar ? `${activePlan.switchesCount || 0} مفتاح إضاءة` : `${activePlan.switchesCount || 0} Lighting Relays`;
    const camsLabel = ar ? `${activePlan.camerasCount || 0} كاميرا مراقبة` : `${activePlan.camerasCount || 0} CCTV Cameras`;
    const floorsArr = Array.isArray(activePlan.floors) && activePlan.floors.length ? activePlan.floors : [];
    const floorsLabel = floorsArr.length
      ? (ar ? `${floorsArr.length} أدوار: ${floorsArr.join(" • ")}` : `${floorsArr.length} Floor${floorsArr.length > 1 ? "s" : ""}: ${floorsArr.join(" • ")}`)
      : "";

    box.innerHTML = `
      <div class="attached-plan-head">
        <div class="attached-plan-title">
          <span>&#127968;</span>
          <span>${ar ? "ملخص تصميمك الذكي المرفق (3D)" : "Your Attached 3D Smart Home Setup"}</span>
        </div>
        <div class="attached-plan-actions">
          <a href="./services.html#planner-3d" class="attached-plan-link">${ar ? "تعديل التصميم 3D" : "Edit 3D Plan"}</a>
          <button type="button" class="attached-plan-remove" id="removeAttachedPlanBtn">${ar ? "إزالة &#10006;" : "Remove &#10006;"}</button>
        </div>
      </div>

      ${activePlan.propertyType ? `
        <div class="attached-plan-chips">
          <span class="attached-plan-chip">${esc(ar ? propObj.ar : propObj.en)}</span>
          <span class="attached-plan-chip">${esc(ar ? archObj.ar : archObj.en)}</span>
          ${floorsLabel ? `<span class="attached-plan-chip room">${esc(floorsLabel)}</span>` : ""}
          <span class="attached-plan-chip">${esc(switchesLabel)}</span>
          <span class="attached-plan-chip">${esc(camsLabel)}</span>
        </div>
      ` : ""}

      ${roomsHtml ? `
        <div class="attached-plan-section">
          <div class="attached-plan-label">${ar ? "الغرف الداخلية المختارة" : "Selected Indoor Rooms"}</div>
          <div class="attached-plan-chips">${roomsHtml}</div>
        </div>
      ` : ""}

      ${outdoorHtml ? `
        <div class="attached-plan-section">
          <div class="attached-plan-label">${ar ? "المناطق الخارجية المختارة" : "Selected Outdoor Zones"}</div>
          <div class="attached-plan-chips">${outdoorHtml}</div>
        </div>
      ` : ""}

      ${modulesHtml ? `
        <div class="attached-plan-section">
          <div class="attached-plan-label">${ar ? "الأنظمة والمواصفات المطلوبة" : "Requested Smart Systems"}</div>
          <div class="attached-plan-chips">${modulesHtml}</div>
        </div>
      ` : ""}

      ${!roomsHtml && !modulesHtml && activePlan.plan ? `
        <div class="attached-plan-section" style="font-size: 0.82rem; color: var(--text-muted); white-space: pre-line;">${esc(activePlan.plan)}</div>
      ` : ""}
    `;

    box.classList.remove("hidden");
    box.setAttribute("data-no-i18n", "true");

    if (activeOptionalTextarea) {
      activeOptionalTextarea.removeAttribute("required");
      activeOptionalTextarea.placeholder = ar
        ? "أضف أي ملاحظات إضافية أو طلبات خاصة (اختياري — مواصفات تصميمك مرفقة أعلاه)..."
        : "Add any personal comments, floor-plan notes, or special requests (optional — your 3D setup is attached above)...";
    }

    const remBtn = document.getElementById("removeAttachedPlanBtn");
    if (remBtn) {
      remBtn.onclick = () => {
        window.clearAttachedPlan();
      };
    }
  }

  window.initAttachedPlanCard = function initAttachedPlanCard(options) {
    const { boxId, serviceSelect, optionalTextarea, scrollTarget } = options || {};
    activeBoxId = boxId;
    activeOptionalTextarea = optionalTextarea || null;

    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    if (service && serviceSelect) {
      const hasOpt = Array.from(serviceSelect.options).some((o) => o.value === service);
      if (hasOpt) serviceSelect.value = service;
    }

    activePlan = loadPlanFromContext();
    renderCard();

    if (activePlan && scrollTarget && params.get("from") === "planner") {
      setTimeout(() => {
        scrollTarget.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }

    window.addEventListener("u3-lang-changed", () => renderCard());
  };

  window.getAttachedPlanSummary = function getAttachedPlanSummary() {
    return activePlan && activePlan.plan ? activePlan.plan : "";
  };

  window.clearAttachedPlan = function clearAttachedPlan() {
    activePlan = null;
    try {
      sessionStorage.removeItem("u3_planner_plan");
      localStorage.removeItem("u3_planner_plan");
    } catch (_) {}
    renderCard();
  };
})();
