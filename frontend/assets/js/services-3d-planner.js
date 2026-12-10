/**
 * U3 Smart — Interactive 3D Smart Home Requirements Configurator
 * Pure WebGL1 + 2D Canvas HUD (zero external 3D dependencies), inspired by Smart-Home-3d-demo.
 * Dynamically constructs 1-8 rooms, 4-48 lighting relays/fixtures, per-room ESP32-C3+SSR nodes,
 * 2-Way Defiter clickable 3D wall switches, Alexa, Smart TV, Wall Tablet, 0-4 CCTV Cameras,
 * Smart AC units, and Biometric Smart Door Lock in real time from client requirements.
 */
(function () {
  "use strict";

  const glCanvas = document.getElementById("plannerGlCanvas");
  const hudCanvas = document.getElementById("plannerHudCanvas");
  if (!glCanvas || !hudCanvas) return;

  const gl = glCanvas.getContext("webgl", { antialias: true, alpha: false });
  const hudCtx = hudCanvas.getContext("2d");
  if (!gl || !hudCtx) return;

  const tr = (key, fallback) => (typeof window.t === "function" ? window.t(key, fallback) : fallback);
  const isAr = () => (typeof window.getLanguage === "function" ? window.getLanguage() === "ar" : false);

  /* ==========================================================================
     1. ROOM CATALOG (UP TO 8 ARCHITECTURAL ROOMS) & USER CONFIG STATE
     ========================================================================== */
  const ALL_ROOM_DEFS = [
    {
      id: "living", nameEn: "Living Room", nameAr: "المعيشة",
      bounds: { x1: -7.8, z1: 0.4, x2: -1.4, z2: 5.4 },
      floorColor: [0.64, 0.50, 0.36], floorMat: 1,
      lightPos: [-4.6, 2.38, 2.9], espPos: [-1.62, 1.95, 0.62], wallSwPos: [-1.52, 1.32, 3.65], swIsX: true,
      weight: 0.25,
    },
    {
      id: "dining", nameEn: "Dining Room", nameAr: "السفرة",
      bounds: { x1: -1.4, z1: 0.4, x2: 4.1, z2: 5.4 },
      floorColor: [0.66, 0.52, 0.38], floorMat: 1,
      lightPos: [1.35, 2.38, 2.9], espPos: [3.85, 1.95, 0.62], wallSwPos: [-1.28, 1.32, 1.55], swIsX: true,
      weight: 0.15,
    },
    {
      id: "kitchen", nameEn: "Kitchen", nameAr: "المطبخ",
      bounds: { x1: 4.1, z1: 0.4, x2: 7.8, z2: 5.4 },
      floorColor: [0.80, 0.81, 0.83], floorMat: 2,
      lightPos: [5.95, 2.38, 2.9], espPos: [4.32, 1.95, 0.62], wallSwPos: [4.22, 1.32, 3.55], swIsX: true,
      weight: 0.13,
    },
    {
      id: "corridor", nameEn: "Corridor & Foyer", nameAr: "الممر والمدخل",
      bounds: { x1: -7.8, z1: -1.3, x2: 7.8, z2: 0.4 },
      floorColor: [0.78, 0.77, 0.74], floorMat: 2,
      lightPos: [0.0, 2.38, -0.45], espPos: [0.9, 1.95, -1.12], wallSwPos: [-0.8, 1.32, -1.18], swIsX: false,
      weight: 0.08,
    },
    {
      id: "bedroom1", nameEn: "Master Bedroom", nameAr: "النوم الرئيسية",
      bounds: { x1: -7.8, z1: -5.4, x2: -2.9, z2: -1.3 },
      floorColor: [0.61, 0.47, 0.34], floorMat: 1,
      lightPos: [-5.35, 2.38, -3.35], espPos: [-3.15, 1.95, -1.52], wallSwPos: [-3.65, 1.32, -1.42], swIsX: false,
      weight: 0.16,
    },
    {
      id: "bedroom2", nameEn: "Second Bedroom", nameAr: "غرفة النوم 2",
      bounds: { x1: -2.9, z1: -5.4, x2: 2.1, z2: -1.3 },
      floorColor: [0.62, 0.48, 0.35], floorMat: 1,
      lightPos: [-0.4, 2.38, -3.35], espPos: [1.88, 1.95, -1.52], wallSwPos: [-0.4, 1.32, -1.42], swIsX: false,
      weight: 0.10,
    },
    {
      id: "bathroom", nameEn: "Bathroom", nameAr: "الحمام",
      bounds: { x1: 2.1, z1: -5.4, x2: 5.5, z2: -1.3 },
      floorColor: [0.76, 0.80, 0.84], floorMat: 2,
      lightPos: [3.8, 2.38, -3.35], espPos: [2.32, 1.95, -1.52], wallSwPos: [3.65, 1.32, -1.42], swIsX: false,
      weight: 0.09,
    },
    {
      id: "toilet", nameEn: "Guest Toilet", nameAr: "حمام الضيوف",
      bounds: { x1: 5.5, z1: -5.4, x2: 7.8, z2: -1.3 },
      floorColor: [0.78, 0.81, 0.84], floorMat: 2,
      lightPos: [6.65, 2.38, -3.35], espPos: [5.72, 1.95, -1.52], wallSwPos: [6.45, 1.32, -1.42], swIsX: false,
      weight: 0.04,
    },
  ];

  const CAMERA_SPOTS = [
    { id: "CAM01", pos: [-7.62, 2.34, 0.72], roomId: "living" },
    { id: "CAM02", pos: [-1.62, 2.34, 5.15], roomId: "living" },
    { id: "CAM03", pos: [7.55, 2.34, 0.75], roomId: "kitchen" },
    { id: "CAM04", pos: [0.15, 2.34, -1.15], roomId: "corridor" },
  ];

  const NODES = {
    server: [0.0, 1.75, -0.35],
    tv: [-7.62, 1.48, 2.9],
    alexa: [-7.18, 0.66, 1.55],
    tablet: [-1.52, 1.46, 1.95],
    lock: [7.68, 1.15, -0.45],
  };

  const state = {
    roomsCount: 5,
    switchesCount: 20,
    camerasCount: 2,
    defiterEnabled: true,
    alexaEnabled: true,
    smartTvEnabled: true,
    wallTabletEnabled: true,
    acEnabled: true,
    smartLockEnabled: true,
    serverOnline: true,
    isDayMode: false,
    autoOrbit: true,
    lockSecured: true,
  };

  let activeRooms = [];
  let roomLightsOn = {};
  const smoothRoomGlow = new Float32Array(8);
  const pulses = [];
  const hitZones = [];
  let alexaSpeakingUntil = 0;

  /* ==========================================================================
     2. WEBGL1 ARCHITECTURAL SHADERS & MESH BUILDERS
     ========================================================================== */
  const VS_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUV;
    uniform mat4 uMVP;
    uniform mat4 uModel;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUV;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(mat3(uModel) * aNorm);
      vUV = aUV;
      gl_Position = uMVP * wp;
    }
  `;

  const FS_SRC = `
    precision mediump float;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUV;

    uniform vec3 uColor;
    uniform vec3 uEmissive;
    uniform float uShininess;
    uniform float uMatType;
    uniform float uUseTex;
    uniform sampler2D uTex;
    uniform vec3 uCamPos;
    uniform vec3 uAmbient;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform vec3 uLightPos[8];
    uniform vec3 uLightCol[8];
    uniform vec4 uLightBox[8];

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 baseCol = uColor;
      vec3 emis = uEmissive;
      float specStrength = 0.25;

      if (uUseTex > 0.5) {
        gl_FragColor = vec4(texture2D(uTex, vUV).rgb, 1.0);
        return;
      }

      if (uMatType > 0.5 && uMatType < 1.5) {
        vec2 uv = vec2(vWorldPos.x * 1.05, vWorldPos.z * 4.2);
        float row = floor(uv.y);
        float shift = mod(row, 2.0) * 0.5;
        float colIdx = floor(uv.x + shift);
        float pv = hash21(vec2(colIdx, row));
        float grain = sin(vWorldPos.x * 24.0 + pv * 9.0 + sin(vWorldPos.z * 8.0) * 0.6) * 0.045;
        float seamY = smoothstep(0.465, 0.5, abs(fract(uv.y) - 0.5));
        float seamX = smoothstep(0.482, 0.5, abs(fract(uv.x + shift) - 0.5));
        baseCol *= (0.84 + pv * 0.26 + grain);
        baseCol *= (1.0 - max(seamY, seamX) * 0.30);
        specStrength = 0.42;
      } else if (uMatType >= 1.5 && uMatType < 2.5) {
        vec2 uv = vWorldPos.xz * 1.15;
        float tv = hash21(floor(uv));
        float gx = abs(fract(uv.x) - 0.5);
        float gz = abs(fract(uv.y) - 0.5);
        float grout = smoothstep(0.47, 0.5, max(gx, gz));
        baseCol *= (0.93 + tv * 0.10);
        baseCol = mix(baseCol, baseCol * 0.58, grout * 0.85);
        specStrength = 0.62;
      } else if (uMatType >= 2.5 && uMatType < 3.5) {
        float v1 = sin(vWorldPos.x * 6.5 + sin(vWorldPos.z * 4.2) * 2.2) * 0.5 + 0.5;
        float vein = smoothstep(0.76, 0.98, v1);
        baseCol = mix(baseCol, baseCol * 0.78, vein * 0.52);
        specStrength = 0.72;
      } else if (uMatType >= 3.5 && uMatType < 4.5) {
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);
        baseCol = mix(baseCol, vec3(0.48, 0.66, 0.88), fresnel * 0.72);
        specStrength = 1.05;
      } else if (uMatType >= 4.5 && uMatType < 5.5) {
        float weave = sin(vWorldPos.x * 65.0) * sin(vWorldPos.z * 65.0) * 0.035;
        baseCol *= (0.96 + weave);
        specStrength = 0.06;
      } else if (uMatType >= 5.5) {
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.0);
        baseCol += vec3(0.24, 0.22, 0.18) * fresnel;
        specStrength = 1.15;
      } else {
        float floorAO = smoothstep(0.0, 0.48, vWorldPos.y);
        baseCol *= mix(0.82, 1.04, floorAO);
      }

      float hemi = N.y * 0.5 + 0.5;
      vec3 amb = mix(uAmbient * 0.65, uAmbient * 1.15, hemi);
      vec3 col = baseCol * amb + baseCol * uSunColor * max(dot(N, normalize(uSunDir)), 0.0);

      for (int i = 0; i < 8; i++) {
        vec4 b = uLightBox[i];
        float dx = max(max(b.x - vWorldPos.x, 0.0), vWorldPos.x - b.z);
        float dz = max(max(b.y - vWorldPos.z, 0.0), vWorldPos.z - b.w);
        float outDist = length(vec2(dx, dz));
        float wallMask = 1.0 - smoothstep(0.05, 1.25, outDist);
        if (wallMask > 0.01) {
          vec3 Lvec = uLightPos[i] - vWorldPos;
          float dist = length(Lvec);
          vec3 L = Lvec / max(dist, 0.001);
          float atten = 1.0 / (1.0 + 0.13 * dist + 0.058 * dist * dist);
          float diff = max(dot(N, L), 0.0) * 0.85 + 0.18;
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), uShininess) * specStrength;
          col += (baseCol * diff + vec3(spec)) * uLightCol[i] * atten * wallMask;
        }
      }

      col += emis;
      float camDist = length(uCamPos - vWorldPos);
      float fog = clamp((camDist - 30.0) / 42.0, 0.0, 0.55);
      vec3 fogCol = mix(vec3(0.02, 0.032, 0.068), vec3(0.11, 0.16, 0.25), clamp(uAmbient.r * 1.4, 0.0, 1.0));
      col = mix(col, fogCol, fog);
      col = (col * (2.35 * col + 0.05)) / (col * (2.25 * col + 0.72) + 0.07);
      col = pow(clamp(col, 0.0, 1.0), vec3(0.93));
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VS_SRC));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FS_SRC));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const loc = {
    aPos: gl.getAttribLocation(prog, "aPos"),
    aNorm: gl.getAttribLocation(prog, "aNorm"),
    aUV: gl.getAttribLocation(prog, "aUV"),
    uMVP: gl.getUniformLocation(prog, "uMVP"),
    uModel: gl.getUniformLocation(prog, "uModel"),
    uColor: gl.getUniformLocation(prog, "uColor"),
    uEmissive: gl.getUniformLocation(prog, "uEmissive"),
    uShininess: gl.getUniformLocation(prog, "uShininess"),
    uMatType: gl.getUniformLocation(prog, "uMatType"),
    uUseTex: gl.getUniformLocation(prog, "uUseTex"),
    uTex: gl.getUniformLocation(prog, "uTex"),
    uCamPos: gl.getUniformLocation(prog, "uCamPos"),
    uAmbient: gl.getUniformLocation(prog, "uAmbient"),
    uSunDir: gl.getUniformLocation(prog, "uSunDir"),
    uSunColor: gl.getUniformLocation(prog, "uSunColor"),
    uLightPos: gl.getUniformLocation(prog, "uLightPos"),
    uLightCol: gl.getUniformLocation(prog, "uLightCol"),
    uLightBox: gl.getUniformLocation(prog, "uLightBox"),
  };

  function makeMesh(verts) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    return { buf, count: verts.length / 8 };
  }

  function buildCubeMesh() {
    const f = [
      [-0.5,-0.5, 0.5, 0,0,1, 0,1], [ 0.5,-0.5, 0.5, 0,0,1, 1,1], [ 0.5, 0.5, 0.5, 0,0,1, 1,0],
      [-0.5,-0.5, 0.5, 0,0,1, 0,1], [ 0.5, 0.5, 0.5, 0,0,1, 1,0], [-0.5, 0.5, 0.5, 0,0,1, 0,0],
      [ 0.5,-0.5,-0.5, 0,0,-1, 0,1], [-0.5,-0.5,-0.5, 0,0,-1, 1,1], [-0.5, 0.5,-0.5, 0,0,-1, 1,0],
      [ 0.5,-0.5,-0.5, 0,0,-1, 0,1], [-0.5, 0.5,-0.5, 0,0,-1, 1,0], [ 0.5, 0.5,-0.5, 0,0,-1, 0,0],
      [ 0.5,-0.5, 0.5, 1,0,0, 0,1], [ 0.5,-0.5,-0.5, 1,0,0, 1,1], [ 0.5, 0.5,-0.5, 1,0,0, 1,0],
      [ 0.5,-0.5, 0.5, 1,0,0, 0,1], [ 0.5, 0.5,-0.5, 1,0,0, 1,0], [ 0.5, 0.5, 0.5, 1,0,0, 0,0],
      [-0.5,-0.5,-0.5,-1,0,0, 0,1], [-0.5,-0.5, 0.5,-1,0,0, 1,1], [-0.5, 0.5, 0.5,-1,0,0, 1,0],
      [-0.5,-0.5,-0.5,-1,0,0, 0,1], [-0.5, 0.5, 0.5,-1,0,0, 1,0], [-0.5, 0.5,-0.5,-1,0,0, 0,0],
      [-0.5, 0.5, 0.5, 0,1,0, 0,1], [ 0.5, 0.5, 0.5, 0,1,0, 1,1], [ 0.5, 0.5,-0.5, 0,1,0, 1,0],
      [-0.5, 0.5, 0.5, 0,1,0, 0,1], [ 0.5, 0.5,-0.5, 0,1,0, 1,0], [-0.5, 0.5,-0.5, 0,1,0, 0,0],
      [-0.5,-0.5,-0.5, 0,-1,0, 0,1], [ 0.5,-0.5,-0.5, 0,-1,0, 1,1], [ 0.5,-0.5, 0.5, 0,-1,0, 1,0],
      [-0.5,-0.5,-0.5, 0,-1,0, 0,1], [ 0.5,-0.5, 0.5, 0,-1,0, 1,0], [-0.5,-0.5, 0.5, 0,-1,0, 0,0],
    ];
    return makeMesh(f.flat());
  }

  function buildCylinderMesh(segs = 18) {
    const v = [];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      v.push(
        c0*0.5,-0.5,s0*0.5, c0,0,s0, 0,0, c1*0.5,-0.5,s1*0.5, c1,0,s1, 1,0, c1*0.5, 0.5,s1*0.5, c1,0,s1, 1,1,
        c0*0.5,-0.5,s0*0.5, c0,0,s0, 0,0, c1*0.5, 0.5,s1*0.5, c1,0,s1, 1,1, c0*0.5, 0.5,s0*0.5, c0,0,s0, 0,1,
        0,0.5,0, 0,1,0, 0.5,0.5, c1*0.5,0.5,s1*0.5, 0,1,0, 1,1, c0*0.5,0.5,s0*0.5, 0,1,0, 0,1,
        0,-0.5,0, 0,-1,0, 0.5,0.5, c0*0.5,-0.5,s0*0.5, 0,-1,0, 0,0, c1*0.5,-0.5,s1*0.5, 0,-1,0, 1,0
      );
    }
    return makeMesh(v);
  }

  function buildSphereMesh(lat = 9, lon = 12) {
    const v = [];
    for (let y = 0; y < lat; y++) {
      const t0 = (y / lat) * Math.PI, t1 = ((y + 1) / lat) * Math.PI;
      for (let x = 0; x < lon; x++) {
        const p0 = (x / lon) * Math.PI * 2, p1 = ((x + 1) / lon) * Math.PI * 2;
        const pt = (t, p) => [Math.sin(t)*Math.cos(p), Math.cos(t), Math.sin(t)*Math.sin(p)];
        const a = pt(t0, p0), b = pt(t1, p0), c = pt(t1, p1), d = pt(t0, p1);
        const push = (q) => v.push(q[0]*0.5, q[1]*0.5, q[2]*0.5, q[0], q[1], q[2], 0, 0);
        push(a); push(b); push(c); push(a); push(c); push(d);
      }
    }
    return makeMesh(v);
  }

  const MESH = { box: buildCubeMesh(), cyl: buildCylinderMesh(18), sph: buildSphereMesh(9, 12) };

  // Dynamic WebGL canvas textures for Smart TV & Wall Tablet
  function createDynTex(w, h) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { cv, ctx, tex };
  }

  const tvTex = createDynTex(256, 144);
  const tabletTex = createDynTex(192, 128);

  function updateScreenTextures() {
    if (state.smartTvEnabled) {
      const c = tvTex.ctx;
      c.fillStyle = "#08101e";
      c.fillRect(0, 0, 256, 144);
      c.fillStyle = "#d97706";
      c.fillRect(0, 0, 256, 20);
      c.fillStyle = "#0c0a09";
      c.font = "bold 10px sans-serif";
      c.fillText("U3 SMART • HOME ASSISTANT TV", 8, 13);

      const camSlots = Math.min(2, state.camerasCount);
      if (camSlots > 0) {
        for (let i = 0; i < camSlots; i++) {
          const x = camSlots === 1 ? 48 : 8 + i * 124;
          const w = camSlots === 1 ? 160 : 116;
          c.fillStyle = roomLightsOn.living ? "#23324c" : "#10192b";
          c.fillRect(x, 28, w, 62);
          c.strokeStyle = "#38bdf8";
          c.strokeRect(x, 28, w, 62);
          c.fillStyle = "#fff";
          c.font = "bold 9px monospace";
          c.fillText(`CAM0${i + 1} ● LIVE`, x + 6, 40);
          c.fillStyle = roomLightsOn.living ? "#fbbf24" : "#38bdf8";
          c.beginPath();
          c.arc(x + w / 2, 62, 13, 0, Math.PI * 2);
          c.fill();
        }
      } else {
        c.fillStyle = "#162033";
        c.fillRect(10, 28, 236, 62);
        c.fillStyle = "#fde68a";
        c.font = "bold 11px sans-serif";
        c.fillText(`${activeRooms.length} Smart Zones • ${state.switchesCount} Relays`, 22, 62);
      }

      activeRooms.slice(0, 4).forEach((r, i) => {
        const lit = !!roomLightsOn[r.id];
        c.fillStyle = lit ? "rgba(245,158,11,0.42)" : "#1e293b";
        c.fillRect(8 + i * 62, 98, 56, 36);
        c.fillStyle = lit ? "#fde68a" : "#94a3b8";
        c.font = "bold 8.5px sans-serif";
        c.fillText(r.nameEn.split(" ")[0], 12 + i * 62, 114);
        c.fillText(`${r.relayCount} SW`, 12 + i * 62, 127);
      });

      gl.bindTexture(gl.TEXTURE_2D, tvTex.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tvTex.cv);
    }

    if (state.wallTabletEnabled) {
      const c = tabletTex.ctx;
      c.fillStyle = "#090f1d";
      c.fillRect(0, 0, 192, 128);
      c.fillStyle = "#f59e0b";
      c.fillRect(0, 0, 192, 18);
      c.fillStyle = "#0c0a09";
      c.font = "bold 9px sans-serif";
      c.fillText("U3 WALL CONTROL PANEL", 8, 12);

      activeRooms.forEach((r, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const lit = !!roomLightsOn[r.id];
        const x = 6 + col * 46, y = 24 + row * 48;
        c.fillStyle = lit ? "#d97706" : "#1e293b";
        c.fillRect(x, y, 42, 42);
        c.fillStyle = "#fff";
        c.font = "bold 7.5px sans-serif";
        c.fillText(r.nameEn.split(" ")[0].slice(0, 6), x + 4, y + 17);
        c.fillStyle = lit ? "#fef08a" : "#94a3b8";
        c.fillText(`${r.relayCount} ch`, x + 4, y + 32);
      });

      gl.bindTexture(gl.TEXTURE_2D, tabletTex.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tabletTex.cv);
    }
  }

  // Matrix math
  function mat4Perspective(fov, aspect, near, far) {
    const f = 1.0 / Math.tan(fov / 2), nf = 1 / (near - far);
    return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
  }
  function mat4LookAt(eye, target, up) {
    let zx = eye[0]-target[0], zy = eye[1]-target[1], zz = eye[2]-target[2];
    let len = Math.hypot(zx, zy, zz) || 1; zx /= len; zy /= len; zz /= len;
    let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
    len = Math.hypot(xx, xy, xz) || 1; xx /= len; xy /= len; xz /= len;
    const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
    return new Float32Array([
      xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
      -(xx*eye[0]+xy*eye[1]+xz*eye[2]), -(yx*eye[0]+yy*eye[1]+yz*eye[2]), -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1
    ]);
  }
  function mat4Mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      }
    }
    return o;
  }
  function mat4TS(tx, ty, tz, sx, sy, sz) {
    return new Float32Array([sx,0,0,0, 0,sy,0,0, 0,0,sz,0, tx,ty,tz,1]);
  }

  /* ==========================================================================
     3. PARAMETRIC 3D SCENE BUILDER (REBUILDS LIVE FROM REQUIREMENTS!)
     ========================================================================== */
  let staticObjs = [];
  let dynamicFixtures = [];
  let wallSwitchLEDs = [];

  function addObj(mesh, x, y, z, w, h, d, color, emissive = [0,0,0], shininess = 32, matType = 0, tex = null) {
    staticObjs.push({ mesh, x, y, z, w, h, d, color, emissive, shininess, matType, tex });
  }
  const addBox = (x,y,z,w,h,d,c,e=[0,0,0],sh=28,m=0,tex=null) => addObj("box",x,y,z,w,h,d,c,e,sh,m,tex);
  const addCyl = (x,y,z,r,h,c,e=[0,0,0],sh=36,m=0) => addObj("cyl",x,y,z,r*2,h,r*2,c,e,sh,m);
  const addSph = (x,y,z,rx,ry,rz,c,e=[0,0,0],sh=36,m=0) => addObj("sph",x,y,z,rx*2,ry*2,rz*2,c,e,sh,m);

  function addWall(x1, z1, x2, z2, h = 2.45, thick = 0.15, color = [0.86, 0.84, 0.80]) {
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const dx = Math.abs(x2 - x1), dz = Math.abs(z2 - z1);
    const w = dx >= dz ? Math.max(dx, thick) : thick;
    const d = dz > dx ? Math.max(dz, thick) : thick;
    addBox(cx, h / 2, cz, w, h, d, color, [0,0,0], 14, 0);
    addBox(cx, 0.055, cz, w + 0.02, 0.11, d + 0.02, [0.34, 0.25, 0.18], [0,0,0], 26, 1);
  }

  function addPlant(x, z) {
    addCyl(x, 0.20, z, 0.19, 0.40, [0.68, 0.56, 0.46], [0,0,0], 28, 3);
    addSph(x, 0.62, z, 0.23, 0.27, 0.23, [0.16, 0.44, 0.22], [0,0,0], 10, 5);
    addSph(x + 0.11, 0.78, z - 0.07, 0.17, 0.21, 0.17, [0.22, 0.54, 0.28], [0,0,0], 10, 5);
  }

  function addFixture(mesh, roomId, x, y, z, w, h, d, onColor) {
    dynamicFixtures.push({ mesh, roomId, x, y, z, w, h, d, onColor });
  }

  function addChandelier(roomId, x, y, z, radius) {
    addCyl(x, y + 0.18, z, 0.022, 0.34, [0.82, 0.68, 0.36], [0,0,0], 85, 6);
    addCyl(x, y, z, radius * 0.52, 0.032, [0.82, 0.68, 0.36], [0,0,0], 90, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addFixture("sph", roomId, x + Math.cos(a)*radius, y - 0.04, z + Math.sin(a)*radius, 0.17, 0.17, 0.17, [1.65, 1.26, 0.62]);
    }
  }

  function addACUnit(x, y, z, rotateZ = false) {
    const w = rotateZ ? 0.26 : 1.15;
    const d = rotateZ ? 1.15 : 0.26;
    addBox(x, y, z, w, 0.32, d, [0.92, 0.94, 0.96], [0,0,0], 65, 0);
    addBox(x, y - 0.10, z + (rotateZ ? 0 : 0.135), rotateZ ? 0.27 : 0.95, 0.04, rotateZ ? 0.95 : 0.03,
      [0.2, 0.85, 1.0], [0.08, 0.55, 0.92], 90, 0);
  }

  function distributeSwitches(rooms, totalSwitches) {
    const totalW = rooms.reduce((s, r) => s + r.weight, 0);
    let remaining = totalSwitches;
    rooms.forEach((r, idx) => {
      if (idx === rooms.length - 1) {
        r.relayCount = Math.max(1, remaining);
      } else {
        const share = Math.max(1, Math.round((r.weight / totalW) * totalSwitches));
        r.relayCount = Math.min(share, Math.max(1, remaining - (rooms.length - 1 - idx)));
        remaining -= r.relayCount;
      }
    });
  }

  function rebuildScene() {
    staticObjs = [];
    dynamicFixtures = [];
    wallSwitchLEDs = [];

    activeRooms = ALL_ROOM_DEFS.slice(0, state.roomsCount).map((r) => ({ ...r }));
    distributeSwitches(activeRooms, state.switchesCount);

    activeRooms.forEach((r) => {
      if (typeof roomLightsOn[r.id] === "undefined") {
        roomLightsOn[r.id] = r.id === "living" || r.id === "dining" || r.id === "kitchen" || r.id === "bedroom1";
      }
    });

    // Compute dynamic plinth bounding active rooms cleanly
    let minX = 99, maxX = -99, minZ = 99, maxZ = -99;
    activeRooms.forEach((r) => {
      minX = Math.min(minX, r.bounds.x1);
      maxX = Math.max(maxX, r.bounds.x2);
      minZ = Math.min(minZ, r.bounds.z1);
      maxZ = Math.max(maxZ, r.bounds.z2);
    });
    const pad = 0.7;
    const px = (minX + maxX) / 2, pz = (minZ + maxZ) / 2;
    const pw = (maxX - minX) + pad * 2, pd = (maxZ - minZ) + pad * 2;

    // Architectural dark stone base slab
    addBox(px, -0.24, pz, pw, 0.38, pd, [0.09, 0.11, 0.16], [0,0,0], 18, 0);

    // Recenter camera target neatly on the active floorplan
    camTarget.tx = px;
    camTarget.tz = pz;

    const hasRoom = (id) => activeRooms.some((r) => r.id === id);

    // Build each active room's floor, perimeter walls, ESP32-C3 + SSR box, switches & fixtures!
    activeRooms.forEach((r) => {
      const b = r.bounds;
      const cx = (b.x1 + b.x2) / 2, cz = (b.z1 + b.z2) / 2;
      const rw = b.x2 - b.x1, rd = b.z2 - b.z1;

      // Room floor
      addBox(cx, 0.0, cz, rw - 0.04, 0.08, rd - 0.04, r.floorColor, [0,0,0], 44, r.floorMat);

      // Room perimeter walls (front south edge uses low glass sill so camera sees inside clearly!)
      addWall(b.x1, b.z1, b.x2, b.z1, 2.45, 0.14); // North wall
      addWall(b.x1, b.z1, b.x1, b.z2, 2.45, 0.14); // West wall
      addWall(b.x2, b.z1, b.x2, b.z2, 2.45, 0.14); // East wall
      addWall(b.x1, b.z2, b.x2, b.z2, 0.36, 0.12, [0.68, 0.72, 0.78]); // Low cutaway front wall

      // Per-Room ESP32-C3 Mini + Solid-State Relay (SSR) Controller Box
      const [ex, ey, ez] = r.espPos;
      addBox(ex, ey, ez, 0.32, 0.24, 0.14, [0.10, 0.14, 0.22], [0,0,0], 70, 6);
      addBox(ex, ey + 0.04, ez + 0.075, 0.16, 0.05, 0.02,
        state.serverOnline ? [0.98, 0.55, 0.12] : [0.85, 0.18, 0.18],
        state.serverOnline ? [1.2, 0.55, 0.08] : [0.9, 0.12, 0.12], 90, 0);

      // Optional 2-Way Defiter Physical Wall Switch Panel
      if (state.defiterEnabled) {
        const [sx, sy, sz] = r.wallSwPos;
        addBox(sx, sy, sz, r.swIsX ? 0.06 : 0.24, 0.26, r.swIsX ? 0.24 : 0.06, [0.92, 0.91, 0.88], [0,0,0], 85, 4);
        wallSwitchLEDs.push({ roomId: r.id, x: sx, y: sy, z: sz, isX: r.swIsX });
      }

      // Dynamic Lighting Fixtures scaled to r.relayCount!
      const isCool = r.id === "kitchen" || r.id === "bathroom" || r.id === "toilet";
      const glowCol = isCool ? [1.18, 1.32, 1.50] : [1.45, 1.12, 0.58];

      // Primary centerpiece fixture (Chandelier for Living/Dining/Bedrooms, flush luminaire for Bath/Kitchen/Corridor)
      if (r.id === "living" || r.id === "dining" || r.id === "bedroom1" || r.id === "bedroom2") {
        addChandelier(r.id, cx, 2.18, cz, Math.min(rw, rd) * 0.12);
      } else {
        addFixture("cyl", r.id, cx, 2.40, cz, 0.44, 0.06, 0.44, glowCol);
      }

      // Additional spotlights & LED cove profiles based on switchesCount!
      const extras = Math.min(8, Math.max(0, r.relayCount - 1));
      if (extras >= 1) {
        // Warm architectural LED cove profile along north wall
        addFixture("box", r.id, cx, 2.38, b.z1 + 0.16, rw * 0.74, 0.05, 0.08, glowCol);
      }
      const spots = Math.max(0, extras - 1);
      for (let s = 0; s < spots; s++) {
        const angle = (s / Math.max(1, spots)) * Math.PI * 2 + 0.5;
        const sx = cx + Math.cos(angle) * (rw * 0.28);
        const sz = cz + Math.sin(angle) * (rd * 0.28);
        addFixture("cyl", r.id, sx, 2.42, sz, 0.22, 0.05, 0.22, glowCol);
      }

      // Room-specific architectural furniture
      if (r.id === "living") {
        addBox(-4.6, 0.05, 3.0, 3.8, 0.03, 2.9, [0.54, 0.50, 0.46], [0,0,0], 6, 5); // Rug
        addBox(-3.1, 0.26, 3.05, 1.04, 0.42, 3.1, [0.30, 0.34, 0.42], [0,0,0], 8, 5); // Sofa L
        addBox(-2.65, 0.62, 3.05, 0.22, 0.50, 3.1, [0.24, 0.28, 0.36], [0,0,0], 8, 5);
        addBox(-4.55, 0.26, 4.2, 2.2, 0.42, 0.96, [0.30, 0.34, 0.42], [0,0,0], 8, 5);
        addBox(-4.55, 0.62, 4.62, 2.2, 0.50, 0.22, [0.24, 0.28, 0.36], [0,0,0], 8, 5);
        addCyl(-4.9, 0.33, 2.9, 0.62, 0.06, [0.90, 0.89, 0.87], [0,0,0], 78, 3); // Marble table
        addCyl(-4.9, 0.16, 2.9, 0.36, 0.28, [0.80, 0.66, 0.34], [0,0,0], 85, 6);
        addBox(-7.68, 1.38, 2.9, 0.06, 2.1, 3.6, [0.36, 0.26, 0.18], [0,0,0], 28, 1); // Wood-slat wall
        addBox(-7.26, 0.30, 2.9, 0.68, 0.44, 3.3, [0.22, 0.19, 0.17], [0,0,0], 45, 3); // Console
        addPlant(-7.12, 4.82);

        if (state.smartTvEnabled) {
          addBox(-7.62, 1.48, 2.9, 0.08, 1.18, 2.12, [0.05, 0.06, 0.08], [0,0,0], 85, 6);
          addBox(-7.56, 1.48, 2.9, 0.02, 1.06, 1.98, [1,1,1], [0,0,0], 90, 0, tvTex);
          addFixture("box", "living", -7.64, 1.48, 2.9, 0.04, 1.28, 2.24, [0.32, 0.82, 1.55]);
        } else {
          // Framed architectural art when TV is off
          addBox(-7.62, 1.50, 2.9, 0.05, 0.92, 1.45, [0.76, 0.62, 0.42], [0,0,0], 25, 3);
        }

        if (state.alexaEnabled) {
          addCyl(NODES.alexa[0], NODES.alexa[1] - 0.04, NODES.alexa[2], 0.14, 0.12, [0.16, 0.18, 0.22], [0,0,0], 45, 5);
        }

        if (state.wallTabletEnabled) {
          addBox(NODES.tablet[0], NODES.tablet[1], NODES.tablet[2], 0.06, 0.42, 0.64, [0.08, 0.09, 0.12], [0,0,0], 85, 6);
          addBox(NODES.tablet[0] - 0.035, NODES.tablet[1], NODES.tablet[2], 0.02, 0.36, 0.56, [1,1,1], [0,0,0], 90, 0, tabletTex);
        }

        if (state.acEnabled) {
          addACUnit(-4.6, 2.12, 0.58, false);
        }
      } else if (r.id === "kitchen") {
        addBox(6.0, 0.44, 0.92, 3.2, 0.88, 0.68, [0.22, 0.24, 0.28], [0,0,0], 42, 0);
        addBox(6.0, 0.90, 0.92, 3.24, 0.06, 0.72, [0.92, 0.91, 0.89], [0,0,0], 78, 3); // Marble counter
        addBox(5.9, 0.44, 3.15, 2.0, 0.88, 0.95, [0.24, 0.26, 0.30], [0,0,0], 42, 0); // Kitchen island
        addBox(5.9, 0.90, 3.15, 2.06, 0.06, 1.02, [0.92, 0.91, 0.89], [0,0,0], 78, 3);
        [5.25, 5.9, 6.55].forEach((bx) => addCyl(bx, 0.32, 3.95, 0.17, 0.62, [0.76, 0.60, 0.36], [0,0,0], 55, 6));
      } else if (r.id === "bedroom1" || r.id === "bedroom2") {
        addBox(cx, 0.30, cz - 0.45, 2.15, 0.44, 2.25, [0.88, 0.86, 0.82], [0,0,0], 8, 5); // Bed
        addBox(cx, 0.72, cz - 1.52, 2.35, 1.15, 0.14, [0.34, 0.28, 0.24], [0,0,0], 14, 5); // Headboard
        addBox(cx - 0.48, 0.56, cz - 1.18, 0.68, 0.14, 0.38, [0.96, 0.94, 0.90], [0,0,0], 6, 5);
        addBox(cx + 0.48, 0.56, cz - 1.18, 0.68, 0.14, 0.38, [0.96, 0.94, 0.90], [0,0,0], 6, 5);
        if (state.acEnabled) addACUnit(cx, 2.12, b.z1 + 0.18, false);
      } else if (r.id === "dining") {
        addBox(cx, 0.74, cz, 2.4, 0.08, 1.25, [0.90, 0.89, 0.87], [0,0,0], 75, 3); // Dining table
        addCyl(cx - 0.85, 0.36, cz, 0.08, 0.72, [0.78, 0.64, 0.34], [0,0,0], 85, 6);
        addCyl(cx + 0.85, 0.36, cz, 0.08, 0.72, [0.78, 0.64, 0.34], [0,0,0], 85, 6);
        [-0.75, 0, 0.75].forEach((dx) => {
          addBox(cx + dx, 0.42, cz - 0.86, 0.42, 0.44, 0.42, [0.36, 0.33, 0.35], [0,0,0], 10, 5);
          addBox(cx + dx, 0.42, cz + 0.86, 0.42, 0.44, 0.42, [0.36, 0.33, 0.35], [0,0,0], 10, 5);
        });
      } else if (r.id === "bathroom" || r.id === "toilet") {
        addBox(cx, 0.42, b.z1 + 0.42, Math.min(rw - 0.6, 1.6), 0.76, 0.56, [0.88, 0.89, 0.91], [0,0,0], 65, 3);
        addBox(cx, 1.48, b.z1 + 0.14, Math.min(rw - 0.8, 1.2), 0.88, 0.04, [0.45, 0.62, 0.82], [0.05, 0.08, 0.12], 95, 4);
      }
    });

    // Central Local Home Assistant Server Node
    const srvPos = hasRoom("corridor") ? NODES.server : [activeRooms[0].bounds.x2 - 0.45, 1.55, activeRooms[0].bounds.z1 + 0.25];
    NODES.serverActive = srvPos;
    addBox(srvPos[0], srvPos[1], srvPos[2], 0.44, 0.34, 0.22, [0.09, 0.13, 0.20], [0,0,0], 80, 6);
    addBox(srvPos[0], srvPos[1] + 0.05, srvPos[2] + 0.12, 0.26, 0.06, 0.02,
      state.serverOnline ? [0.12, 0.88, 0.55] : [0.95, 0.22, 0.22],
      state.serverOnline ? [0.15, 1.1, 0.65] : [1.0, 0.15, 0.15], 95, 0);

    // Optional Biometric Smart Door Lock at entrance
    const lockBase = hasRoom("corridor")
      ? NODES.lock
      : [activeRooms[0].bounds.x1 + 0.22, 1.15, activeRooms[0].bounds.z2 - 0.15];
    NODES.lockActive = lockBase;
    if (state.smartLockEnabled) {
      addBox(lockBase[0], 1.05, lockBase[2], 0.14, 2.08, 0.92, [0.28, 0.21, 0.15], [0,0,0], 35, 1); // Entrance door
      addBox(lockBase[0] - 0.09, 1.15, lockBase[2] + 0.24, 0.07, 0.34, 0.11, [0.08, 0.09, 0.11], [0,0,0], 90, 6); // Smart mortise
      addBox(lockBase[0] - 0.13, 1.22, lockBase[2] + 0.24, 0.02, 0.12, 0.07,
        state.lockSecured ? [0.16, 0.92, 0.52] : [0.98, 0.72, 0.18],
        state.lockSecured ? [0.18, 1.15, 0.6] : [1.2, 0.8, 0.18], 95, 0);
    }

    // Optional CCTV Security Cameras (0 - 4)
    for (let i = 0; i < state.camerasCount; i++) {
      const spot = CAMERA_SPOTS[i];
      if (!spot) break;
      // Place on active room if that room exists, otherwise place on living room corners
      const p = hasRoom(spot.roomId) ? spot.pos : [
        activeRooms[0].bounds.x1 + 0.25 + (i % 2) * (activeRooms[0].bounds.x2 - activeRooms[0].bounds.x1 - 0.5),
        2.32,
        activeRooms[0].bounds.z1 + 0.25 + Math.floor(i / 2) * (activeRooms[0].bounds.z2 - activeRooms[0].bounds.z1 - 0.5),
      ];
      spot.activePos = p;
      addSph(p[0], p[1], p[2], 0.12, 0.10, 0.12, [0.92, 0.94, 0.96], [0.04, 0.10, 0.16], 85, 6);
      addSph(p[0], p[1] - 0.06, p[2], 0.05, 0.04, 0.05, [0.12, 0.78, 1.0], [0.18, 0.95, 1.4], 95, 0);
    }

    updateScreenTextures();
    renderBOM();
  }

  /* ==========================================================================
     4. CAMERA, ORBIT, PINCH-TO-ZOOM & CLICKABLE 3D SWITCHES
     ========================================================================== */
  const cam = { yaw: 0.42, pitch: 0.76, dist: 19.5, tx: -1.5, ty: 0.6, tz: 0.8 };
  const camTarget = { yaw: 0.42, pitch: 0.76, dist: 19.5, tx: -1.5, ty: 0.6, tz: 0.8 };
  let lastVP = new Float32Array(16);

  function projectToScreen(x, y, z) {
    const m = lastVP;
    const cx = m[0]*x + m[4]*y + m[8]*z + m[12];
    const cy = m[1]*x + m[5]*y + m[9]*z + m[13];
    const cw = m[3]*x + m[7]*y + m[11]*z + m[15];
    if (cw <= 0.1) return null;
    return {
      x: (cx / cw * 0.5 + 0.5) * hudCanvas.width,
      y: (1 - (cy / cw * 0.5 + 0.5)) * hudCanvas.height,
      w: cw,
    };
  }

  function spawnPulse(from, to, color) {
    pulses.push({ from, to, color, t: 0, speed: 1.8 });
  }

  function toggleRoomLights(roomId, viaDefiter = false) {
    const room = activeRooms.find((r) => r.id === roomId);
    if (!room) return;
    if (!state.serverOnline && !viaDefiter) {
      if (typeof window.showToast === "function") {
        window.showToast(tr("hudSmartOffWarn", "Server is OFF — enable 2-Way Defiter switches!"), "warning");
      }
      return;
    }
    roomLightsOn[roomId] = !roomLightsOn[roomId];
    if (viaDefiter) {
      spawnPulse(room.wallSwPos, room.lightPos, "#22c55e");
      if (!state.serverOnline && typeof window.showToast === "function") {
        window.showToast(tr("hudDefiterProof", "Fail-Safe Proven! Manual 2-Way Defiter wall switch worked even with Server OFF."), "success");
      }
    } else {
      spawnPulse(NODES.serverActive, room.espPos, "#f59e0b");
    }
    updateScreenTextures();
  }

  // Pointer / Touch Orbit + Pinch-to-Zoom + Click Hit Testing
  let dragging = false, moved = 0, lastX = 0, lastY = 0;
  let pinchDist = 0;

  glCanvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    state.autoOrbit = false;
    syncToolbarState();
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.hypot(dx, dy);
    camTarget.yaw -= dx * 0.007;
    camTarget.pitch = Math.max(0.24, Math.min(1.38, camTarget.pitch + dy * 0.006));
  });

  window.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    if (moved < 8) handleCanvasClick(e.clientX, e.clientY);
  });

  glCanvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    camTarget.dist = Math.max(9.5, Math.min(30, camTarget.dist + e.deltaY * 0.014));
  }, { passive: false });

  glCanvas.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      dragging = false;
      pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: true });

  glCanvas.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      camTarget.dist = Math.max(9.5, Math.min(30, camTarget.dist - (d - pinchDist) * 0.04));
      pinchDist = d;
    }
  }, { passive: true });

  function handleCanvasClick(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = (clientX - rect.left) * dpr;
    const py = (clientY - rect.top) * dpr;

    // Iterate backwards so topmost badges (Alexa, Lock, SW switches) win over room labels
    for (let i = hitZones.length - 1; i >= 0; i--) {
      const hz = hitZones[i];
      if (Math.hypot(px - hz.x, py - hz.y) <= hz.r) {
        if (hz.type === "sw") {
          toggleRoomLights(hz.roomId, true);
        } else if (hz.type === "room") {
          toggleRoomLights(hz.roomId, false);
        } else if (hz.type === "alexa") {
          if (!state.serverOnline) {
            if (typeof window.showToast === "function") {
              window.showToast(
                isAr()
                  ? "السيرفر متوقف — أليكسا غير متصلة. اضغط على أزرار SW لتجربة الديفيتير اليدوي!"
                  : "Server is OFF — Alexa cannot reach relays. Click glowing SW wall switches to test Defiter fail-safe!",
                "warning",
                "Amazon Alexa"
              );
            }
            return;
          }
          alexaSpeakingUntil = performance.now() + 2600;
          activeRooms.forEach((r) => {
            roomLightsOn[r.id] = true;
            spawnPulse(NODES.alexa, r.espPos, "#38bdf8");
          });
          updateScreenTextures();
          if (typeof window.showToast === "function") {
            window.showToast(isAr() ? "أليكسا: تم تشغيل إضاءة المنزل!" : "Alexa: Evening Welcome scene activated!", "info", "Amazon Alexa");
          }
        } else if (hz.type === "lock") {
          state.lockSecured = !state.lockSecured;
          rebuildScene();
          if (typeof window.showToast === "function") {
            window.showToast(
              state.lockSecured
                ? (isAr() ? "تم تأمين القفل الذكي" : "Biometric Smart Lock secured")
                : (isAr() ? "تم فتح القفل الذكي" : "Biometric Smart Lock unlocked"),
              "success"
            );
          }
        }
        return;
      }
    }
  }

  /* ==========================================================================
     5. RENDER LOOP & 2D ARCHITECTURAL HUD
     ========================================================================== */
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(glCanvas.clientWidth * dpr);
    const h = Math.floor(glCanvas.clientHeight * dpr);
    if (glCanvas.width !== w || glCanvas.height !== h) {
      glCanvas.width = hudCanvas.width = w;
      glCanvas.height = hudCanvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function drawShape(mesh, x, y, z, w, h, d, color, emissive, shininess, matType, vp, tex) {
    gl.bindBuffer(gl.ARRAY_BUFFER, MESH[mesh].buf);
    gl.enableVertexAttribArray(loc.aPos);
    gl.enableVertexAttribArray(loc.aNorm);
    gl.enableVertexAttribArray(loc.aUV);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 32, 24);
    gl.uniformMatrix4fv(loc.uModel, false, mat4TS(x, y, z, w, h, d));
    gl.uniformMatrix4fv(loc.uMVP, false, vp);
    gl.uniform3fv(loc.uColor, color);
    gl.uniform3fv(loc.uEmissive, emissive);
    gl.uniform1f(loc.uShininess, shininess);
    gl.uniform1f(loc.uMatType, matType);
    if (tex) {
      gl.uniform1f(loc.uUseTex, 1.0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex.tex);
      gl.uniform1i(loc.uTex, 0);
    } else {
      gl.uniform1f(loc.uUseTex, 0.0);
    }
    gl.drawArrays(gl.TRIANGLES, 0, MESH[mesh].count);
  }

  const lightPosFlat = new Float32Array(24);
  const lightColFlat = new Float32Array(24);
  const lightBoxFlat = new Float32Array(32);

  let prevTime = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;
    resize();

    if (state.autoOrbit) camTarget.yaw += dt * 0.16;
    const ease = 1 - Math.exp(-dt * 5.5);
    cam.yaw += (camTarget.yaw - cam.yaw) * ease;
    cam.pitch += (camTarget.pitch - cam.pitch) * ease;
    cam.dist += (camTarget.dist - cam.dist) * ease;
    cam.tx += (camTarget.tx - cam.tx) * ease;
    cam.ty += (camTarget.ty - cam.ty) * ease;
    cam.tz += (camTarget.tz - cam.tz) * ease;

    const eye = [
      cam.tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      cam.ty + Math.sin(cam.pitch) * cam.dist,
      cam.tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
    ];

    const vp = mat4Mul(
      mat4Perspective((43 * Math.PI) / 180, glCanvas.width / Math.max(1, glCanvas.height), 0.2, 100),
      mat4LookAt(eye, [cam.tx, cam.ty, cam.tz], [0, 1, 0])
    );
    lastVP = vp;

    if (state.isDayMode) {
      gl.clearColor(0.11, 0.16, 0.25, 1.0);
      gl.uniform3fv(loc.uAmbient, [0.48, 0.51, 0.58]);
      gl.uniform3fv(loc.uSunColor, [0.56, 0.52, 0.48]);
    } else {
      gl.clearColor(0.02, 0.032, 0.068, 1.0);
      gl.uniform3fv(loc.uAmbient, [0.14, 0.16, 0.22]);
      gl.uniform3fv(loc.uSunColor, [0.16, 0.20, 0.32]);
    }
    gl.uniform3fv(loc.uSunDir, [0.48, 0.86, 0.36]);
    gl.uniform3fv(loc.uCamPos, eye);

    // Update 8 room-bounded point lights
    for (let i = 0; i < 8; i++) {
      const r = activeRooms[i];
      if (r) {
        const targetGlow = roomLightsOn[r.id] ? 1.0 : 0.0;
        smoothRoomGlow[i] += (targetGlow - smoothRoomGlow[i]) * Math.min(1, dt * 8);
        const g = smoothRoomGlow[i];
        lightPosFlat[i*3] = r.lightPos[0];
        lightPosFlat[i*3+1] = r.lightPos[1];
        lightPosFlat[i*3+2] = r.lightPos[2];
        const cool = r.id === "kitchen" || r.id === "bathroom" || r.id === "toilet";
        const intensity = g * (state.isDayMode ? 1.35 : 2.55);
        lightColFlat[i*3] = (cool ? 0.96 : 1.18) * intensity;
        lightColFlat[i*3+1] = (cool ? 1.02 : 0.90) * intensity;
        lightColFlat[i*3+2] = (cool ? 1.12 : 0.52) * intensity;
        lightBoxFlat[i*4] = r.bounds.x1;
        lightBoxFlat[i*4+1] = r.bounds.z1;
        lightBoxFlat[i*4+2] = r.bounds.x2;
        lightBoxFlat[i*4+3] = r.bounds.z2;
      } else {
        lightColFlat[i*3] = lightColFlat[i*3+1] = lightColFlat[i*3+2] = 0;
        lightBoxFlat[i*4] = lightBoxFlat[i*4+1] = lightBoxFlat[i*4+2] = lightBoxFlat[i*4+3] = 999;
      }
    }
    gl.uniform3fv(loc.uLightPos, lightPosFlat);
    gl.uniform3fv(loc.uLightCol, lightColFlat);
    gl.uniform4fv(loc.uLightBox, lightBoxFlat);

    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    for (let i = 0; i < staticObjs.length; i++) {
      const o = staticObjs[i];
      drawShape(o.mesh, o.x, o.y, o.z, o.w, o.h, o.d, o.color, o.emissive, o.shininess, o.matType, vp, o.tex);
    }

    // Animated Alexa Cyan Ring
    if (state.alexaEnabled) {
      const speaking = now < alexaSpeakingUntil;
      const pw = 0.5 + 0.5 * Math.sin(now * 0.012);
      const aEm = speaking
        ? [0.1, 1.0 + 0.5 * pw, 1.6]
        : (state.serverOnline ? [0.04, 0.52, 0.85] : [0.65, 0.12, 0.12]);
      drawShape("cyl", NODES.alexa[0], NODES.alexa[1] + 0.02, NODES.alexa[2], 0.29, 0.03, 0.29, [0.1, 0.3, 0.4], aEm, 90, 0, vp, null);
    }

    // Backlit 2-Way Defiter Wall Switch LEDs
    for (let i = 0; i < wallSwitchLEDs.length; i++) {
      const sw = wallSwitchLEDs[i];
      const on = !!roomLightsOn[sw.roomId];
      drawShape(
        "box", sw.x, sw.y - 0.05, sw.z, sw.isX ? 0.08 : 0.13, 0.025, sw.isX ? 0.13 : 0.08,
        on ? [1.0, 0.85, 0.35] : [0.25, 0.45, 0.72],
        on ? [1.25, 0.92, 0.25] : [0.12, 0.30, 0.60], 80, 0, vp, null
      );
    }

    // Dynamic Light Fixtures
    for (let i = 0; i < dynamicFixtures.length; i++) {
      const f = dynamicFixtures[i];
      const on = !!roomLightsOn[f.roomId];
      drawShape(
        f.mesh, f.x, f.y, f.z, f.w, f.h, f.d,
        on ? [1.0, 0.98, 0.90] : [0.40, 0.42, 0.48],
        on ? f.onColor : [0, 0, 0], 55, 0, vp, null
      );
    }

    renderHUD(dt, now);
    requestAnimationFrame(frame);
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, w, h, r);
    } else {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  }

  function renderHUD(dt, now) {
    const ctx = hudCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    if ("direction" in ctx) ctx.direction = "ltr";
    hitZones.length = 0;

    // 1. Volumetric Warm/Cool Glow Halos
    activeRooms.forEach((r, idx) => {
      const g = smoothRoomGlow[idx];
      if (g < 0.05) return;
      const sp = projectToScreen(r.lightPos[0], r.lightPos[1] - 0.4, r.lightPos[2]);
      if (!sp) return;
      const rad = Math.max(26, (720 / sp.w)) * dpr * (0.65 + 0.45 * g);
      const cool = r.id === "kitchen" || r.id === "bathroom" || r.id === "toilet";
      const grad = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, rad);
      grad.addColorStop(0, cool ? `rgba(215, 240, 255, ${0.24 * g})` : `rgba(255, 206, 110, ${0.30 * g})`);
      grad.addColorStop(1, "rgba(255, 206, 110, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. Star-Topology Wi-Fi Links (Local Home Server <-> Per-Room ESP32-C3 Nodes + Optional Devices)
    const srvP = projectToScreen(...NODES.serverActive);
    if (srvP) {
      ctx.save();
      ctx.setLineDash([4 * dpr, 4 * dpr]);
      activeRooms.forEach((r) => {
        const ep = projectToScreen(...r.espPos);
        if (!ep) return;
        ctx.strokeStyle = state.serverOnline ? "rgba(251, 146, 60, 0.62)" : "rgba(239, 68, 68, 0.35)";
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.moveTo(srvP.x, srvP.y);
        ctx.lineTo(ep.x, ep.y);
        ctx.stroke();
      });

      const extras = [];
      if (state.smartTvEnabled) extras.push({ pos: NODES.tv, col: "rgba(56, 189, 248, 0.62)" });
      if (state.alexaEnabled) extras.push({ pos: NODES.alexa, col: "rgba(0, 210, 255, 0.72)" });
      if (state.wallTabletEnabled) extras.push({ pos: NODES.tablet, col: "rgba(192, 132, 252, 0.65)" });
      if (state.smartLockEnabled) extras.push({ pos: NODES.lockActive, col: "rgba(52, 211, 153, 0.68)" });

      extras.forEach((item) => {
        const p2 = projectToScreen(...item.pos);
        if (!p2) return;
        ctx.strokeStyle = state.serverOnline ? item.col : "rgba(239, 68, 68, 0.3)";
        ctx.lineWidth = 1.4 * dpr;
        ctx.beginPath();
        ctx.moveTo(srvP.x, srvP.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 3. Animated Signal Pulses
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += dt * p.speed;
      if (p.t >= 1) { pulses.splice(i, 1); continue; }
      const x = p.from[0] + (p.to[0] - p.from[0]) * p.t;
      const y = p.from[1] + (p.to[1] - p.from[1]) * p.t + Math.sin(p.t * Math.PI) * 0.65;
      const z = p.from[2] + (p.to[2] - p.from[2]) * p.t;
      const sp = projectToScreen(x, y, z);
      if (sp) {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14 * dpr;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 4.5 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Room Labels + Switch Counts
    ctx.font = `700 ${Math.round(10.5 * dpr)}px 'Cairo', 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    activeRooms.forEach((r) => {
      const p = projectToScreen((r.bounds.x1 + r.bounds.x2) / 2, 0.25, (r.bounds.z1 + r.bounds.z2) / 2);
      if (!p) return;
      const label = `${isAr() ? r.nameAr : r.nameEn} (${r.relayCount})`;
      const tw = ctx.measureText(label).width + 14 * dpr;
      const th = 20 * dpr;
      ctx.fillStyle = roomLightsOn[r.id] ? "rgba(28, 22, 12, 0.85)" : "rgba(10, 15, 28, 0.82)";
      ctx.strokeStyle = roomLightsOn[r.id] ? "rgba(251, 191, 36, 0.72)" : "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath();
      drawRoundRect(ctx, p.x - tw / 2, p.y - th / 2, tw, th, 6 * dpr);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = roomLightsOn[r.id] ? "#fde68a" : "#cbd5e1";
      ctx.fillText(label, p.x, p.y);
      hitZones.push({ type: "room", roomId: r.id, x: p.x, y: p.y, r: Math.max(tw * 0.48, 18 * dpr) });
    });

    // 5. Clickable 3D 2-Way Defiter Wall Switches ('SW')
    if (state.defiterEnabled) {
      activeRooms.forEach((r) => {
        const sp = projectToScreen(...r.wallSwPos);
        if (!sp) return;
        const on = !!roomLightsOn[r.id];
        const rad = 11.5 * dpr;
        ctx.save();
        ctx.fillStyle = on ? "#f59e0b" : "#1e293b";
        ctx.strokeStyle = !state.serverOnline ? "#22c55e" : (on ? "#fef08a" : "#38bdf8");
        ctx.lineWidth = 2 * dpr;
        ctx.shadowColor = on ? "#f59e0b" : "#38bdf8";
        ctx.shadowBlur = 10 * dpr;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = on ? "#0c0a09" : "#f8fafc";
        ctx.font = `800 ${Math.round(8.5 * dpr)}px sans-serif`;
        ctx.fillText("SW", sp.x, sp.y + 0.5 * dpr);
        ctx.restore();
        hitZones.push({ type: "sw", roomId: r.id, x: sp.x, y: sp.y, r: rad + 6 * dpr });
      });
    }

    // 6. Clickable Interactive Badges (Alexa, Smart Lock, Cameras, Server)
    function drawBadge(pos, text, bg, border, type = null) {
      const p = projectToScreen(...pos);
      if (!p) return;
      ctx.font = `800 ${Math.round(9 * dpr)}px sans-serif`;
      const tw = ctx.measureText(text).width + 12 * dpr;
      const th = 18 * dpr;
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.4 * dpr;
      ctx.beginPath();
      drawRoundRect(ctx, p.x - tw / 2, p.y - th / 2, tw, th, 9 * dpr);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, p.x, p.y);
      if (type) hitZones.push({ type, x: p.x, y: p.y, r: Math.max(tw / 2, 16 * dpr) });
    }

    drawBadge([NODES.serverActive[0], NODES.serverActive[1] + 0.42, NODES.serverActive[2]],
      state.serverOnline ? "HA SERVER ●" : "SERVER OFF",
      state.serverOnline ? "rgba(16, 185, 129, 0.85)" : "rgba(239, 68, 68, 0.88)", "#fff");

    if (state.alexaEnabled) {
      drawBadge([NODES.alexa[0], NODES.alexa[1] + 0.36, NODES.alexa[2]],
        "ALEXA 🎙️", "rgba(6, 182, 212, 0.88)", "#a5f3fc", "alexa");
    }
    if (state.smartLockEnabled) {
      drawBadge([NODES.lockActive[0], 2.28, NODES.lockActive[2]],
        state.lockSecured ? "LOCKED 🔒" : "OPEN 🔓",
        state.lockSecured ? "rgba(16, 185, 129, 0.88)" : "rgba(245, 158, 11, 0.9)", "#fff", "lock");
    }
    for (let i = 0; i < state.camerasCount; i++) {
      const spot = CAMERA_SPOTS[i];
      if (spot && spot.activePos) {
        drawBadge([spot.activePos[0], spot.activePos[1] + 0.28, spot.activePos[2]],
          `CAM0${i + 1}`, "rgba(14, 165, 233, 0.85)", "#bae6fd");
      }
    }

    // 7. Top Status Banner Overlay on Canvas
    const banner = state.serverOnline
      ? tr("hudServerOn", "HOME SERVER: ONLINE • 12ms LOCAL LAN")
      : tr("hudServerOff", "HOME SERVER: OFF • DEFITER MANUAL FAIL-SAFE ACTIVE");
    ctx.font = `700 ${Math.round(10 * dpr)}px 'Cairo', 'Plus Jakarta Sans', sans-serif`;
    const bw = ctx.measureText(banner).width + 24 * dpr;
    ctx.fillStyle = state.serverOnline ? "rgba(12, 10, 9, 0.78)" : "rgba(127, 29, 29, 0.88)";
    ctx.strokeStyle = state.serverOnline ? "rgba(251, 191, 36, 0.45)" : "rgba(248, 113, 113, 0.8)";
    ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath();
    drawRoundRect(ctx, 12 * dpr, 12 * dpr, bw, 24 * dpr, 12 * dpr);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = state.serverOnline ? "#fde68a" : "#fecaca";
    ctx.textAlign = "left";
    ctx.fillText(banner, 24 * dpr, 24 * dpr);
  }

  /* ==========================================================================
     6. HARDWARE SUMMARY (BOM) & QUOTE PRE-FILL INTEGRATION
     ========================================================================== */
  function buildSummaryText() {
    const parts = [
      `Rooms/Zones: ${state.roomsCount}`,
      `Lighting Switches/Relays: ${state.switchesCount}`,
      `2-Way Defiter Fail-Safe Wall Switches: ${state.defiterEnabled ? "Yes" : "No"}`,
      `Amazon Alexa Voice: ${state.alexaEnabled ? "Yes" : "No"}`,
      `Smart TV Dashboard Integration: ${state.smartTvEnabled ? "Yes" : "No"}`,
      `Wall-Mounted Control Tablet: ${state.wallTabletEnabled ? "Yes" : "No"}`,
      `CCTV Security Cameras: ${state.camerasCount}`,
      `Smart AC / Climate Control: ${state.acEnabled ? "Yes" : "No"}`,
      `Biometric Smart Door Lock: ${state.smartLockEnabled ? "Yes" : "No"}`,
    ];
    return `Custom U3 Smart 3D Configurator Setup:\n- ${parts.join("\n- ")}`;
  }

  function renderBOM() {
    const grid = document.getElementById("plannerBomGrid");
    if (!grid) return;

    const acCount = state.acEnabled ? Math.max(1, Math.min(3, Math.ceil(state.roomsCount / 2))) : 0;
    const estDays = Math.max(1, Math.ceil((state.roomsCount * 0.45) + (state.switchesCount * 0.04) + (state.camerasCount * 0.25)));

    const items = [
      { qty: "1×", label: tr("bomServer", "Local Home Assistant Server (100% Cloud-Free)") },
      { qty: `${state.roomsCount}×`, label: tr("bomEspNodes", "ESP32-C3 Mini + Solid-State Relay (SSR) Room Boxes") },
      { qty: `${state.switchesCount}`, label: tr("bomChannels", "Independent 220V Smart Lighting Channels") },
      {
        qty: state.defiterEnabled ? `${state.roomsCount}×` : "—",
        label: state.defiterEnabled
          ? tr("bomDefiter", "2-Way Defiter (SPDT) Fail-Safe Physical Wall Switches")
          : tr("bomSmartOnly", "Smart Relay Control (App / Panel / Voice)"),
      },
    ];

    if (state.smartTvEnabled) items.push({ qty: "1×", label: tr("bomTv", "Smart TV Dashboard & Live Camera Bridge") });
    if (state.wallTabletEnabled) items.push({ qty: "1×", label: tr("bomTablet", "Flush Wall-Mounted Home Control Tablet") });
    if (state.alexaEnabled) items.push({ qty: "1×", label: tr("bomAlexa", "Amazon Alexa Voice Control Hub") });
    if (state.camerasCount > 0) items.push({ qty: `${state.camerasCount}×`, label: tr("bomCameras", "HD Local Security Cameras (NVR + TV Live View)") });
    if (state.acEnabled) items.push({ qty: `${acCount}×`, label: tr("bomAc", "Smart IR/HVAC Climate Controller Modules") });
    if (state.smartLockEnabled) items.push({ qty: "1×", label: tr("bomLock", "Biometric Encrypted Smart Door Mortise Lock") });

    items.push({
      qty: `${estDays}d`,
      label: `${tr("bomInstall", "Estimated Installation Window")}: ${estDays} ${estDays === 1 ? tr("bomDay", "Day") : tr("bomDays", "Days")}`,
    });

    const esc = window.esc || ((s) => String(s ?? ""));
    grid.innerHTML = items.map((it) => `
      <div class="bom-item">
        <div class="bom-qty">${esc(it.qty)}</div>
        <div class="bom-label">${esc(it.label)}</div>
      </div>
    `).join("");

    // Update Quote & Booking links with pre-filled plan query string
    const encodedPlan = encodeURIComponent(buildSummaryText());
    const quoteBtn = document.getElementById("plannerQuoteBtn");
    const bookBtn = document.getElementById("plannerBookBtn");
    if (quoteBtn) quoteBtn.href = `./contact.html?service=smart-home-implementation&plan=${encodedPlan}`;
    if (bookBtn) bookBtn.href = `./appointments.html?service=Smart%20Home%20Implementation&plan=${encodedPlan}`;
  }

  /* ==========================================================================
     7. BIND FORM INPUTS & TOOLBAR CONTROLS
     ========================================================================== */
  function bindControls() {
    const roomsInput = document.getElementById("cfgRooms");
    const switchesInput = document.getElementById("cfgSwitches");
    const camerasInput = document.getElementById("cfgCameras");

    const roomsVal = document.getElementById("cfgRoomsVal");
    const switchesVal = document.getElementById("cfgSwitchesVal");
    const camerasVal = document.getElementById("cfgCamerasVal");

    if (roomsInput) {
      roomsInput.addEventListener("input", () => {
        state.roomsCount = parseInt(roomsInput.value, 10) || 1;
        if (roomsVal) roomsVal.textContent = state.roomsCount;
        // Adjust ideal orbit distance for smaller/larger residences
        camTarget.dist = state.roomsCount <= 1 ? 13.5 : state.roomsCount <= 2 ? 16.5 : 19.5;
        // Keep switches >= roomsCount
        if (state.switchesCount < state.roomsCount) {
          state.switchesCount = state.roomsCount;
          if (switchesInput) switchesInput.value = state.switchesCount;
          if (switchesVal) switchesVal.textContent = state.switchesCount;
        }
        rebuildScene();
      });
    }

    if (switchesInput) {
      switchesInput.addEventListener("input", () => {
        state.switchesCount = Math.max(state.roomsCount, parseInt(switchesInput.value, 10) || 4);
        if (switchesVal) switchesVal.textContent = state.switchesCount;
        rebuildScene();
      });
    }

    if (camerasInput) {
      camerasInput.addEventListener("input", () => {
        state.camerasCount = parseInt(camerasInput.value, 10) || 0;
        if (camerasVal) camerasVal.textContent = state.camerasCount;
        rebuildScene();
      });
    }

    const toggles = [
      ["cfgDefiter", "defiterEnabled"],
      ["cfgAlexa", "alexaEnabled"],
      ["cfgTv", "smartTvEnabled"],
      ["cfgTablet", "wallTabletEnabled"],
      ["cfgAc", "acEnabled"],
      ["cfgLock", "smartLockEnabled"],
    ];

    toggles.forEach(([id, prop]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const syncCard = () => el.closest(".planner-toggle-card")?.classList.toggle("active", el.checked);
      syncCard();
      el.addEventListener("change", () => {
        state[prop] = el.checked;
        syncCard();
        rebuildScene();
      });
    });

    // Toolbar buttons
    document.getElementById("plannerServerBtn")?.addEventListener("click", () => {
      state.serverOnline = !state.serverOnline;
      rebuildScene();
      syncToolbarState();
    });

    document.getElementById("plannerLightsBtn")?.addEventListener("click", () => {
      const anyOff = activeRooms.some((r) => !roomLightsOn[r.id]);
      if (!state.serverOnline) {
        if (typeof window.showToast === "function") {
          window.showToast(tr("hudSmartOffWarn", "Server is OFF — click the glowing SW switches on the 3D walls!"), "warning");
        }
        return;
      }
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = anyOff;
        spawnPulse(NODES.serverActive, r.espPos, "#fbbf24");
      });
      updateScreenTextures();
    });

    document.getElementById("plannerOrbitBtn")?.addEventListener("click", () => {
      state.autoOrbit = !state.autoOrbit;
      syncToolbarState();
    });

    document.getElementById("plannerDayBtn")?.addEventListener("click", () => {
      state.isDayMode = !state.isDayMode;
      syncToolbarState();
    });

    document.getElementById("plannerResetBtn")?.addEventListener("click", () => {
      camTarget.yaw = 0.42;
      camTarget.pitch = 0.76;
      camTarget.dist = 19.5;
    });

    window.addEventListener("u3-lang-changed", () => {
      renderBOM();
      syncToolbarState();
    });
  }

  function syncToolbarState() {
    const srvBtn = document.getElementById("plannerServerBtn");
    if (srvBtn) {
      srvBtn.textContent = state.serverOnline
        ? tr("plannerServerOn", "Home Server: ON (~12ms LAN)")
        : tr("plannerServerOff", "Server OFF (Fail-Safe Test)");
      srvBtn.classList.toggle("danger", !state.serverOnline);
    }
    const orbitBtn = document.getElementById("plannerOrbitBtn");
    if (orbitBtn) orbitBtn.classList.toggle("active", state.autoOrbit);

    const dayBtn = document.getElementById("plannerDayBtn");
    if (dayBtn) dayBtn.classList.toggle("active", state.isDayMode);
  }

  bindControls();
  rebuildScene();
  syncToolbarState();
  requestAnimationFrame(frame);
})();
