/**
 * U3 Smart — Architectural Interactive Effects Engine
 * 3D perspective card tilt, radial warm-gold spotlight hover, magnetic buttons,
 * scroll progress indicator, warm amber particle constellation, and showroom scene switcher.
 */
if (!window.__u3WowModuleLoaded) {
  window.__u3WowModuleLoaded = true;

  // ---------- Top Scroll Progress Indicator ----------
  function initScrollProgress() {
    if (document.querySelector(".scroll-progress-bar")) return;
    const bar = document.createElement("div");
    bar.className = "scroll-progress-bar";
    document.body.prepend(bar);

    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      bar.style.width = pct + "%";
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // ---------- Warm Amber / Champagne Gold Particle Constellation ----------
  function initParticleCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || canvas.dataset.wowInitialized) return;
    canvas.dataset.wowInitialized = "true";

    const ctx = canvas.getContext("2d");
    let width, height;
    let particles = [];
    const particleCount = 92;
    const mouse = { x: null, y: null };
    const radius = 210;

    function resize() {
      const parent = canvas.parentElement;
      width = canvas.width = (parent && parent.clientWidth) || canvas.offsetWidth || window.innerWidth;
      height = canvas.height = (parent && parent.clientHeight) || canvas.offsetHeight || window.innerHeight;
      initParticles();
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        // Apple Home / Control4 Minimalist: Electric Blue & Titanium Silver mesh nodes
        const pick = Math.random();
        const tone = pick > 0.45 ? "37, 99, 235" : (pick > 0.18 ? "59, 130, 246" : "148, 163, 184");
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.48,
          vy: (Math.random() - 0.5) * 0.48,
          size: Math.random() * 4.2 + 2.0,
          opacity: Math.random() * 0.48 + 0.25,
          rgb: tone,
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (mouse.x != null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < radius && dist > 0) {
            const force = (radius - dist) / radius;
            p.x -= (dx / dist) * force * 2.0;
            p.y -= (dy / dist) * force * 2.0;
          }
        }

        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 175) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(59, 130, 246, ${(1 - dist / 175) * 0.24})`;
            ctx.lineWidth = 1.05;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        // Soft luminous outer halo + crisp node core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${p.opacity * 0.20})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${p.opacity})`;
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    window.addEventListener("mouseout", () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener("resize", resize);
    resize();
    draw();
  }

  // ---------- 3D-Tilt & Radial Spotlight Hover ----------
  const TILT_SELECTOR = ".feature-card, .product-card, .case-card, .pricing-card, .stat-card";

  function bindTiltAndSpotlight(root = document) {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    root.querySelectorAll(TILT_SELECTOR).forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "true";

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const maxTilt = 5.5;
        const rotateX = ((y - centerY) / centerY) * -maxTilt;
        const rotateY = ((x - centerX) / centerX) * maxTilt;

        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // ---------- Magnetic CTA Buttons ----------
  const MAGNETIC_SELECTOR = ".btn-primary:not([data-no-magnetic]):not(#plannerQuoteBtn), .btn-outline:not([data-no-magnetic]):not(#plannerBookBtn), .nav-btn:not(#darkModeToggle):not(#langToggle)";

  function bindMagneticButtons(root = document) {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    root.querySelectorAll(MAGNETIC_SELECTOR).forEach((btn) => {
      if (btn.dataset.magneticBound) return;
      btn.dataset.magneticBound = "true";

      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        const dx = Math.max(-6, Math.min(6, relX * 0.08));
        const dy = Math.max(-4, Math.min(4, relY * 0.12 - 1.5));
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });

      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // Automatically attach 3D-tilt & magnetic effects to dynamically rendered API cards
  let mutationObserverStarted = false;
  function observeDynamicElements() {
    if (mutationObserverStarted || !document.body) return;
    mutationObserverStarted = true;

    const mo = new MutationObserver(() => {
      bindTiltAndSpotlight(document);
      bindMagneticButtons(document);
      initScrollReveal();
    });

    mo.observe(document.body, { childList: true, subtree: true });
  }

  // ---------- Scroll Reveal ----------
  function initScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".reveal:not(.revealed)").forEach((el) => {
      observer.observe(el);
    });
  }

  // ---------- Interactive Luxury Showroom Visualizer ----------
  function initSmartHomeVisualizer() {
    const visualizer = document.querySelector(".smart-home-visualizer");
    if (!visualizer || visualizer.dataset.wowInitialized) return;
    visualizer.dataset.wowInitialized = "true";

    const rooms = visualizer.querySelectorAll("[data-room]");
    const devices = visualizer.querySelectorAll("[data-device]");
    const scenePills = visualizer.querySelectorAll("[data-scene]");
    const deviceStates = {};

    devices.forEach((dev) => {
      const id = dev.dataset.device;
      deviceStates[id] = dev.classList.contains("device-online") || dev.dataset.status === "online";
    });

    function updateDeviceVisual(deviceId, isOnline) {
      const dev = visualizer.querySelector(`[data-device="${deviceId}"]`);
      if (!dev) return;
      const indicator = dev.querySelector(".device-status");

      dev.classList.toggle("device-online", isOnline);
      dev.classList.toggle("device-offline", !isOnline);
      if (indicator) {
        indicator.textContent = isOnline ? "Active" : "Standby";
        indicator.className = `device-status status-${isOnline ? "online" : "offline"}`;
      }
    }

    // Scene presets (Morning Sunlight, Evening Lounge, Cinema Mode, Away Guard)
    const scenes = {
      evening: {
        glow: "rgba(245, 158, 11, 0.28)",
        label: "Evening Lounge Scene",
        states: { "smart-bulb": true, "smart-thermostat": true, "smart-lock": true, "smart-camera": true, "smart-plug": false, "smart-speaker": true },
      },
      morning: {
        glow: "rgba(253, 230, 138, 0.26)",
        label: "Morning Daylight Scene",
        states: { "smart-bulb": true, "smart-thermostat": true, "smart-lock": false, "smart-camera": true, "smart-plug": true, "smart-speaker": true },
      },
      cinema: {
        glow: "rgba(180, 83, 9, 0.28)",
        label: "Private Cinema Scene",
        states: { "smart-bulb": false, "smart-thermostat": true, "smart-lock": true, "smart-camera": true, "smart-plug": false, "smart-speaker": true },
      },
      away: {
        glow: "rgba(16, 185, 129, 0.2)",
        label: "Away Eco-Guard Scene",
        states: { "smart-bulb": false, "smart-thermostat": false, "smart-lock": true, "smart-camera": true, "smart-plug": false, "smart-speaker": false },
      },
    };

    scenePills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const key = pill.dataset.scene;
        const preset = scenes[key];
        if (!preset) return;

        scenePills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        visualizer.style.setProperty("--scene-glow", preset.glow);

        Object.entries(preset.states).forEach(([id, state]) => {
          deviceStates[id] = state;
          updateDeviceVisual(id, state);
        });

        if (typeof window.showToast === "function") {
          window.showToast(`${preset.label} activated`, "info", "U3 Scene Engine");
        }
      });
    });

    rooms.forEach((room) => {
      room.addEventListener("click", () => {
        rooms.forEach((r) => r.classList.remove("room-active"));
        room.classList.add("room-active");

        const roomId = room.dataset.room;
        const roomLabel = room.querySelector(".room-label")?.textContent || roomId;

        devices.forEach((dev) => {
          const devRoom = dev.dataset.roomTarget;
          if (!devRoom || roomId === "all") {
            dev.style.display = "";
          } else {
            dev.style.display = devRoom === roomId ? "" : "none";
          }
        });

        if (typeof window.showToast === "function") {
          window.showToast(`Viewing ${roomLabel}`, "info");
        }
      });
    });

    devices.forEach((dev) => {
      dev.addEventListener("click", () => {
        const id = dev.dataset.device;
        const name = dev.querySelector(".device-name")?.textContent || "Device";
        const newState = !deviceStates[id];
        deviceStates[id] = newState;

        updateDeviceVisual(id, newState);

        if (typeof window.showToast === "function") {
          window.showToast(`${name} ${newState ? "activated" : "set to standby"}`, "success");
        }
      });
    });

    Object.keys(deviceStates).forEach((id) => {
      updateDeviceVisual(id, deviceStates[id]);
    });
  }

  // ---------- Animated Counter ----------
  function initCounters() {
    const counters = document.querySelectorAll("[data-count]:not([data-counted])");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const counter = entry.target;
            counter.dataset.counted = "true";
            const target = parseInt(counter.dataset.count, 10);
            const suffix = counter.dataset.suffix || "";
            const duration = 1800;
            const increment = target / (duration / 16);
            let current = 0;

            const timer = setInterval(() => {
              current += increment;
              if (current >= target) {
                counter.textContent = target.toLocaleString() + suffix;
                clearInterval(timer);
              } else {
                counter.textContent = Math.floor(current).toLocaleString() + suffix;
              }
            }, 16);

            observer.unobserve(counter);
          }
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((c) => observer.observe(c));
  }

  // ---------- Initialize All ----------
  function initWowEffects() {
    initScrollProgress();
    initParticleCanvas("hero-particles");
    initScrollReveal();
    bindTiltAndSpotlight(document);
    bindMagneticButtons(document);
    initSmartHomeVisualizer();
    initCounters();
    observeDynamicElements();
  }

  window.initWowEffects = initWowEffects;
  window.initParticleCanvas = initParticleCanvas;
  window.bindTiltAndSpotlight = bindTiltAndSpotlight;
  window.bindMagneticButtons = bindMagneticButtons;
}
