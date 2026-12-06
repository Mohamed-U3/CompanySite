/**
 * IoT Smart Home Co. - "Wow" Effects Module
 * Particle background, scroll animations, custom cursor, and interactive device controls.
 * No external dependencies - pure vanilla JS + Canvas.
 */

// ---------- Particle Background ----------
function initParticleCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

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

      // Bounce off edges
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      // Mouse interaction
      if (mouse.x != null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < radius) {
          const forceDirectionX = dx / dist;
          const forceDirectionY = dy / dist;
          const force = (radius - dist) / radius;
          const directionX = forceDirectionX * force * 2;
          const directionY = forceDirectionY * force * 2;
          p.x -= directionX;
          p.y -= directionY;
        }
      }

      // Draw connections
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

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34, 211, 238, ${p.opacity})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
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

  document.querySelectorAll(".reveal").forEach((el) => {
    observer.observe(el);
  });
}

// ---------- Custom Cursor ----------
function initCustomCursor() {
  const cursor = document.createElement("div");
  cursor.className = "custom-cursor";
  document.body.appendChild(cursor);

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

  // Cursor hover effects on interactive elements
  document.querySelectorAll("a, button, .feature-card, .product-card, .btn-primary, .btn-outline").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("cursor-hover"));
  });
}

// ---------- Interactive Smart Home Visualizer ----------
function initSmartHomeVisualizer() {
  const rooms = document.querySelectorAll("[data-room]");
  const devices = document.querySelectorAll("[data-device]");
  const statusIndicators = document.querySelectorAll("[data-status]");

  // Device states
  const deviceStates = {};

  devices.forEach((dev) => {
    const id = dev.dataset.device;
    deviceStates[id] = dev.dataset.status === "online";
  });

  function updateDeviceVisual(deviceId, isOnline) {
    const dev = document.querySelector(`[data-device="${deviceId}"]`);
    const indicator = document.querySelector(`[data-status="${deviceId}"]`);
    const icon = dev ? dev.querySelector(".device-icon") : null;

    if (!dev) return;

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

  // Room click handler - highlight room and show devices
  rooms.forEach((room) => {
    room.addEventListener("click", () => {
      // Remove active from all rooms
      rooms.forEach((r) => r.classList.remove("room-active"));
      // Add active to clicked room
      room.classList.add("room-active");

      const roomId = room.dataset.room;
      showToast(`Room: ${roomId}`, "info");

      // Pulse effect
      room.style.transform = "scale(0.95)";
      setTimeout(() => {
        room.style.transform = "scale(1)";
      }, 150);
    });
  });

  // Device toggle handler
  devices.forEach((dev) => {
    dev.addEventListener("click", () => {
      const id = dev.dataset.device;
      const newState = !deviceStates[id];
      deviceStates[id] = newState;

      updateDeviceVisual(id, newState);

      // Add click ripple
      dev.style.transform = "scale(0.9)";
      setTimeout(() => {
        dev.style.transform = "scale(1)";
      }, 150);

      showToast(newState ? "Device turned ON" : "Device turned OFF", "success");
    });
  });

  // Initialize visual states
  Object.keys(deviceStates).forEach((id) => {
    updateDeviceVisual(id, deviceStates[id]);
  });
}

// ---------- Animated Counter ----------
function initCounters() {
  const counters = document.querySelectorAll("[data-count]");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const counter = entry.target;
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
  const texts = document.querySelectorAll(".gradient-text");
  texts.forEach((text) => {
    text.style.background = "linear-gradient(90deg, #0f172a, #22d3ee, #0f172a)";
    text.style.backgroundSize = "200% auto";
    text.style.color = "transparent";
    text.style.backgroundClip = "text";
    text.style.webkitBackgroundClip = "text";
    let position = 0;
    setInterval(() => {
      position += 1;
      text.style.backgroundPosition = position + "% center";
    }, 50);
  });
}

// ---------- Initialize All ----------
function initWowEffects() {
  initParticleCanvas("hero-particles");
  initScrollReveal();
  initCustomCursor();
  initSmartHomeVisualizer();
  initCounters();
  initGradientText();

  // Re-init cursor hover for dynamically added elements
  const origShowToast = window.showToast;
  window.showToast = function (message, type, title) {
    origShowToast(message, type, title);
    // Re-attach cursor hover to any new buttons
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

// Expose globally
window.initWowEffects = initWowEffects;
window.initParticleCanvas = initParticleCanvas;
