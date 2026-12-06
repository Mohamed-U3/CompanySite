/**
 * IoT Smart Home Co. - "Wow" Effects Module
 * Particle background, scroll animations, custom cursor, and interactive device controls.
 * No external dependencies - pure vanilla JS + Canvas.
 */
if (!window.__iotWowModuleLoaded) {
  window.__iotWowModuleLoaded = true;

  // ---------- Particle Background ----------
  function initParticleCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || canvas.dataset.wowInitialized) return;
    canvas.dataset.wowInitialized = "true";

    const ctx = canvas.getContext("2d");
    let width, height;
    let particles = [];
    const particleCount = 60;
    const mouse = { x: null, y: null };
    const radius = 150;

    function resize() {
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
      initParticles();
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 2 + 1,
          opacity: Math.random() * 0.5 + 0.1,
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
            p.x -= (dx / dist) * force * 2;
            p.y -= (dy / dist) * force * 2;
          }
        }

        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(34, 211, 238, ${0.1 - dist / 1200})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 211, 238, ${p.opacity})`;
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

  // ---------- Scroll Reveal ----------
  function initScrollReveal() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    document.querySelectorAll(".reveal:not(.revealed)").forEach((el) => {
      observer.observe(el);
    });
  }

  // ---------- Custom Cursor ----------
  function initCustomCursor() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (document.querySelector(".custom-cursor")) return;

    const cursor = document.createElement("div");
    cursor.className = "custom-cursor";
    document.body.appendChild(cursor);
    document.documentElement.classList.add("has-custom-cursor");

    document.addEventListener("mousemove", (e) => {
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    });

    document.addEventListener("mousedown", () => {
      cursor.classList.add("cursor-click");
    });

    document.addEventListener("mouseup", () => {
      cursor.classList.remove("cursor-click");
    });

    document.querySelectorAll("a, button, .feature-card, .product-card, .btn-primary, .btn-outline").forEach((el) => {
      el.dataset.cursorBound = "true";
      el.addEventListener("mouseenter", () => cursor.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("cursor-hover"));
    });
  }

  // ---------- Interactive Smart Home Visualizer ----------
  function initSmartHomeVisualizer() {
    const visualizer = document.querySelector(".smart-home-visualizer");
    if (!visualizer || visualizer.dataset.wowInitialized) return;
    visualizer.dataset.wowInitialized = "true";

    const rooms = visualizer.querySelectorAll("[data-room]");
    const devices = visualizer.querySelectorAll("[data-device]");
    const deviceStates = {};

    devices.forEach((dev) => {
      const id = dev.dataset.device;
      deviceStates[id] = dev.classList.contains("device-online") || dev.dataset.status === "online";
    });

    function updateDeviceVisual(deviceId, isOnline) {
      const dev = visualizer.querySelector(`[data-device="${deviceId}"]`);
      if (!dev) return;
      const indicator = dev.querySelector(".device-status") || visualizer.querySelector(`[data-status="${deviceId}"]`);
      const icon = dev.querySelector(".device-icon");

      if (isOnline) {
        dev.classList.add("device-online");
        dev.classList.remove("device-offline");
        if (indicator) {
          indicator.textContent = "Online";
          indicator.className = "device-status status-online";
        }
        if (icon) icon.style.color = "#22c55e";
      } else {
        dev.classList.add("device-offline");
        dev.classList.remove("device-online");
        if (indicator) {
          indicator.textContent = "Offline";
          indicator.className = "device-status status-offline";
        }
        if (icon) icon.style.color = "#94a3b8";
      }
    }

    rooms.forEach((room) => {
      room.addEventListener("click", () => {
        rooms.forEach((r) => r.classList.remove("room-active"));
        room.classList.add("room-active");

        const roomId = room.dataset.room;
        const roomLabel = room.querySelector(".room-label")?.textContent || roomId;
        if (typeof window.showToast === "function") {
          window.showToast(`Selected ${roomLabel}`, "info");
        }

        room.style.transform = "scale(0.95)";
        setTimeout(() => {
          room.style.transform = "scale(1)";
        }, 150);
      });
    });

    devices.forEach((dev) => {
      dev.addEventListener("click", () => {
        const id = dev.dataset.device;
        const name = dev.querySelector(".device-name")?.textContent || "Device";
        const newState = !deviceStates[id];
        deviceStates[id] = newState;

        updateDeviceVisual(id, newState);

        dev.style.transform = "scale(0.97)";
        setTimeout(() => {
          dev.style.transform = "scale(1)";
        }, 150);

        if (typeof window.showToast === "function") {
          window.showToast(`${name} turned ${newState ? "ON" : "OFF"}`, "success");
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
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;

            const timer = setInterval(() => {
              current += increment;
              if (current >= target) {
                counter.textContent = target.toLocaleString();
                clearInterval(timer);
              } else {
                counter.textContent = Math.floor(current).toLocaleString();
              }
            }, 16);

            observer.unobserve(counter);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((c) => observer.observe(c));
  }

  // ---------- Gradient Text Animation ----------
  function initGradientText() {
    const texts = document.querySelectorAll(".gradient-text:not([data-gradient-init])");
    texts.forEach((text) => {
      text.dataset.gradientInit = "true";
      text.style.background = "linear-gradient(90deg, #ffffff, #22d3ee, #38bdf8, #ffffff)";
      text.style.backgroundSize = "200% auto";
      text.style.color = "transparent";
      text.style.backgroundClip = "text";
      text.style.webkitBackgroundClip = "text";
    });
  }

  // ---------- Initialize All ----------
  let wowInitialized = false;
  function initWowEffects() {
    initParticleCanvas("hero-particles");
    initScrollReveal();
    initCustomCursor();
    initSmartHomeVisualizer();
    initCounters();
    initGradientText();

    if (!wowInitialized && typeof window.showToast === "function") {
      wowInitialized = true;
      const origShowToast = window.showToast;
      window.showToast = function (message, type, title) {
        origShowToast(message, type, title);
        document.querySelectorAll("a, button").forEach((el) => {
          if (!el.dataset.cursorBound) {
            el.dataset.cursorBound = "true";
            el.addEventListener("mouseenter", () => {
              const cursor = document.querySelector(".custom-cursor");
              if (cursor) cursor.classList.add("cursor-hover");
            });
            el.addEventListener("mouseleave", () => {
              const cursor = document.querySelector(".custom-cursor");
              if (cursor) cursor.classList.remove("cursor-hover");
            });
          }
        });
      };
    }
  }

  window.initWowEffects = initWowEffects;
  window.initParticleCanvas = initParticleCanvas;
}
