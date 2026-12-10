/**
 * U3 Smart — Interactive 3D Smart Home Solutions Configurator
 * Pure WebGL1 + 2D Architectural HUD (zero external 3D dependencies), inspired by Smart-Home-3d-demo.
 * Supports Property Types (Apartment, Villa, Office, Hotel), Quick Package Presets, Architecture Mode,
 * 20+ smart-home solution modules (Lighting, RGB/Circadian, Motorized Curtains, HVAC/IAQ, Security/CCTV,
 * Biometric Lock/Doorbell, Gate/Garage, Fire/Gas & Water-Leak Safety Valves, Energy Meter, Solar/Battery,
 * EV Charger, Garden Irrigation, Pool Automation, Multi-Room Audio, Smart TV/Appliances, Smart Bathroom,
 * Elderly Care, Wall Tablet & AI Voice), plus 6 Live Animated Home Scenes & Fail-Safe Server OFF Test.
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
     1. ROOM CATALOG (CONTIGUOUS 1-8 ZONES) & FULL CONFIGURATOR STATE
     ========================================================================== */
  const ALL_ROOM_DEFS = [
    {
      id: "living", nameEn: "Living Room", nameAr: "المعيشة",
      officeEn: "Main Conference", officeAr: "قاعة الاجتماعات",
      hotelEn: "Suite Lounge", hotelAr: "صالة الجناح",
      bounds: { x1: -7.8, z1: 0.4, x2: -1.4, z2: 5.4 },
      floorColor: [0.64, 0.50, 0.36], floorMat: 1,
      lightPos: [-4.6, 2.38, 2.9], espPos: [-1.62, 1.95, 0.62], wallSwPos: [-1.52, 1.32, 3.65], swIsX: true,
      weight: 0.25,
    },
    {
      id: "dining", nameEn: "Dining Room", nameAr: "السفرة",
      officeEn: "Workstations", officeAr: "مكاتب العمل",
      hotelEn: "Suite Dining", hotelAr: "منطقة الطعام",
      bounds: { x1: -1.4, z1: 0.4, x2: 4.1, z2: 5.4 },
      floorColor: [0.66, 0.52, 0.38], floorMat: 1,
      lightPos: [1.35, 2.38, 2.9], espPos: [3.85, 1.95, 0.62], wallSwPos: [-1.28, 1.32, 1.55], swIsX: true,
      weight: 0.15,
    },
    {
      id: "kitchen", nameEn: "Kitchen", nameAr: "المطبخ",
      officeEn: "Pantry & Coffee", officeAr: "ركن الضيافة",
      hotelEn: "Kitchenette", hotelAr: "مطبخ الجناح",
      bounds: { x1: 4.1, z1: 0.4, x2: 7.8, z2: 5.4 },
      floorColor: [0.80, 0.81, 0.83], floorMat: 2,
      lightPos: [5.95, 2.38, 2.9], espPos: [4.32, 1.95, 0.62], wallSwPos: [4.22, 1.32, 3.55], swIsX: true,
      weight: 0.13,
    },
    {
      id: "corridor", nameEn: "Corridor & Foyer", nameAr: "الممر والمدخل",
      officeEn: "Reception Hall", officeAr: "الاستقبال والممر",
      hotelEn: "Suite Entry", hotelAr: "مدخل الجناح",
      bounds: { x1: -7.8, z1: -1.3, x2: 7.8, z2: 0.4 },
      floorColor: [0.78, 0.77, 0.74], floorMat: 2,
      lightPos: [0.0, 2.38, -0.45], espPos: [0.9, 1.95, -1.12], wallSwPos: [-0.8, 1.32, -1.18], swIsX: false,
      weight: 0.08,
    },
    {
      id: "bedroom1", nameEn: "Master Bedroom", nameAr: "النوم الرئيسية",
      officeEn: "Executive Office", officeAr: "مكتب المدير",
      hotelEn: "Master Suite", hotelAr: "غرفة النوم الملكية",
      bounds: { x1: -7.8, z1: -5.4, x2: -2.9, z2: -1.3 },
      floorColor: [0.61, 0.47, 0.34], floorMat: 1,
      lightPos: [-5.35, 2.38, -3.35], espPos: [-3.15, 1.95, -1.52], wallSwPos: [-3.65, 1.32, -1.42], swIsX: false,
      weight: 0.16,
    },
    {
      id: "bedroom2", nameEn: "Second Bedroom", nameAr: "غرفة النوم 2",
      officeEn: "Focus Room", officeAr: "غرفة الاجتماعات 2",
      hotelEn: "Guest Suite", hotelAr: "غرفة الضيوف",
      bounds: { x1: -2.9, z1: -5.4, x2: 2.1, z2: -1.3 },
      floorColor: [0.62, 0.48, 0.35], floorMat: 1,
      lightPos: [-0.4, 2.38, -3.35], espPos: [1.88, 1.95, -1.52], wallSwPos: [-0.4, 1.32, -1.42], swIsX: false,
      weight: 0.10,
    },
    {
      id: "bathroom", nameEn: "Bathroom", nameAr: "الحمام",
      officeEn: "Restroom", officeAr: "دورة المياه",
      hotelEn: "Spa Bathroom", hotelAr: "الحمام الذكي",
      bounds: { x1: 2.1, z1: -5.4, x2: 5.5, z2: -1.3 },
      floorColor: [0.76, 0.80, 0.84], floorMat: 2,
      lightPos: [3.8, 2.38, -3.35], espPos: [2.32, 1.95, -1.52], wallSwPos: [3.65, 1.32, -1.42], swIsX: false,
      weight: 0.09,
    },
    {
      id: "toilet", nameEn: "Guest Toilet", nameAr: "حمام الضيوف",
      officeEn: "Server & Utility", officeAr: "غرفة الشبكة",
      hotelEn: "Powder Room", hotelAr: "حمام الضيوف",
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
    gasSensor: [5.95, 2.22, 0.68],
    waterValve: [7.52, 0.85, 1.55],
    energyPanel: [-7.58, 1.55, -0.45],
    curtainCenter: [-4.6, 1.75, 5.34],
    gateCenter: [-4.5, 1.05, 10.35],
    solarCenter: [5.8, 1.2, 8.6],
    evCharger: [-7.4, 1.2, 8.5],
    poolCenter: [1.3, 0.35, 8.2],
    gardenCenter: [5.9, 0.55, 7.6],
    sosButton: [-6.45, 0.78, -4.65],
  };

  const state = {
    // Property & setup
    propertyType: "apartment", // apartment | villa | office | hotel
    preset: "custom",          // custom | starter | comfort | security | energy | premium
    architecture: "hybrid",    // hybrid | wireless | wired
    selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1"],
    roomsCount: 5,
    switchesCount: 20,
    camerasCount: 2,

    // Smart Living
    defiterEnabled: true,
    rgbLightingEnabled: true,
    motionSensorsEnabled: true,
    curtainsEnabled: true,
    acEnabled: true,
    audioEnabled: false,
    smartTvEnabled: true,
    smartBathroomEnabled: false,

    // Smart Protection
    smartLockEnabled: true,
    contactSensorsEnabled: false,
    gateGarageEnabled: false,
    fireGasSafetyEnabled: true,
    waterLeakEnabled: true,
    elderlyCareEnabled: false,

    // Smart Energy & Outdoor
    energyMeterEnabled: false,
    solarBatteryEnabled: false,
    evChargerEnabled: false,
    gardenIrrigationEnabled: false,
    poolAutomationEnabled: false,

    // Smart Intelligence & Control
    wallTabletEnabled: true,
    alexaEnabled: true,

    // Live simulation runtime state
    activeScene: "welcome", // welcome | movie | goodnight | party | away | safety
    serverOnline: true,
    isDayMode: false,
    autoOrbit: true,
    lockSecured: true,
    curtainOpenTarget: 0.9,
    curtainOpenCur: 0.9,
    gateOpenTarget: 0.0,
    gateOpenCur: 0.0,
    securityArmed: false,
    safetyAlertActive: false,
  };

  const PRESETS = {
    starter: {
      propertyType: "apartment",
      selectedRooms: ["living", "kitchen", "corridor", "bedroom1"],
      switchesCount: 14, camerasCount: 0,
      defiterEnabled: true, rgbLightingEnabled: false, motionSensorsEnabled: false, curtainsEnabled: false,
      acEnabled: true, audioEnabled: false, smartTvEnabled: false, smartBathroomEnabled: false,
      smartLockEnabled: false, contactSensorsEnabled: false, gateGarageEnabled: false,
      fireGasSafetyEnabled: false, waterLeakEnabled: false, elderlyCareEnabled: false,
      energyMeterEnabled: false, solarBatteryEnabled: false, evChargerEnabled: false,
      gardenIrrigationEnabled: false, poolAutomationEnabled: false,
      wallTabletEnabled: false, alexaEnabled: false,
    },
    comfort: {
      propertyType: "apartment",
      selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1", "bathroom"],
      switchesCount: 24, camerasCount: 1,
      defiterEnabled: true, rgbLightingEnabled: true, motionSensorsEnabled: true, curtainsEnabled: true,
      acEnabled: true, audioEnabled: true, smartTvEnabled: true, smartBathroomEnabled: true,
      smartLockEnabled: true, contactSensorsEnabled: false, gateGarageEnabled: false,
      fireGasSafetyEnabled: false, waterLeakEnabled: false, elderlyCareEnabled: false,
      energyMeterEnabled: false, solarBatteryEnabled: false, evChargerEnabled: false,
      gardenIrrigationEnabled: false, poolAutomationEnabled: false,
      wallTabletEnabled: true, alexaEnabled: true,
    },
    security: {
      propertyType: "apartment",
      selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1", "bedroom2"],
      switchesCount: 18, camerasCount: 4,
      defiterEnabled: true, rgbLightingEnabled: false, motionSensorsEnabled: true, curtainsEnabled: false,
      acEnabled: false, audioEnabled: false, smartTvEnabled: true, smartBathroomEnabled: false,
      smartLockEnabled: true, contactSensorsEnabled: true, gateGarageEnabled: true,
      fireGasSafetyEnabled: true, waterLeakEnabled: true, elderlyCareEnabled: true,
      energyMeterEnabled: false, solarBatteryEnabled: false, evChargerEnabled: false,
      gardenIrrigationEnabled: false, poolAutomationEnabled: false,
      wallTabletEnabled: true, alexaEnabled: false,
    },
    energy: {
      propertyType: "villa",
      selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1", "bathroom"],
      switchesCount: 22, camerasCount: 2,
      defiterEnabled: true, rgbLightingEnabled: false, motionSensorsEnabled: true, curtainsEnabled: true,
      acEnabled: true, audioEnabled: false, smartTvEnabled: false, smartBathroomEnabled: false,
      smartLockEnabled: true, contactSensorsEnabled: true, gateGarageEnabled: false,
      fireGasSafetyEnabled: false, waterLeakEnabled: true, elderlyCareEnabled: false,
      energyMeterEnabled: true, solarBatteryEnabled: true, evChargerEnabled: true,
      gardenIrrigationEnabled: true, poolAutomationEnabled: false,
      wallTabletEnabled: true, alexaEnabled: false,
    },
    premium: {
      propertyType: "villa",
      selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1", "bedroom2", "bathroom", "toilet"],
      switchesCount: 41, camerasCount: 4,
      defiterEnabled: true, rgbLightingEnabled: true, motionSensorsEnabled: true, curtainsEnabled: true,
      acEnabled: true, audioEnabled: true, smartTvEnabled: true, smartBathroomEnabled: true,
      smartLockEnabled: true, contactSensorsEnabled: true, gateGarageEnabled: true,
      fireGasSafetyEnabled: true, waterLeakEnabled: true, elderlyCareEnabled: true,
      energyMeterEnabled: true, solarBatteryEnabled: true, evChargerEnabled: true,
      gardenIrrigationEnabled: true, poolAutomationEnabled: true,
      wallTabletEnabled: true, alexaEnabled: true,
    },
  };

  const TOGGLE_MAP = [
    ["cfgDefiter", "defiterEnabled"],
    ["cfgRgb", "rgbLightingEnabled"],
    ["cfgMotion", "motionSensorsEnabled"],
    ["cfgCurtains", "curtainsEnabled"],
    ["cfgAc", "acEnabled"],
    ["cfgAudio", "audioEnabled"],
    ["cfgTv", "smartTvEnabled"],
    ["cfgBathroom", "smartBathroomEnabled"],
    ["cfgLock", "smartLockEnabled"],
    ["cfgContacts", "contactSensorsEnabled"],
    ["cfgGate", "gateGarageEnabled"],
    ["cfgFireGas", "fireGasSafetyEnabled"],
    ["cfgWaterLeak", "waterLeakEnabled"],
    ["cfgElderly", "elderlyCareEnabled"],
    ["cfgEnergy", "energyMeterEnabled"],
    ["cfgSolar", "solarBatteryEnabled"],
    ["cfgEv", "evChargerEnabled"],
    ["cfgGarden", "gardenIrrigationEnabled"],
    ["cfgPool", "poolAutomationEnabled"],
    ["cfgTablet", "wallTabletEnabled"],
    ["cfgAlexa", "alexaEnabled"],
  ];

  let activeRooms = [];
  let roomLightsOn = {};
  const smoothRoomGlow = new Float32Array(8);
  const pulses = [];
  const hitZones = [];
  let alexaSpeakingUntil = 0;

  const OUTDOOR_PROPS = [
    "gardenIrrigationEnabled",
    "poolAutomationEnabled",
    "gateGarageEnabled",
    "solarBatteryEnabled",
    "evChargerEnabled",
  ];

  function hasOutdoorYard() {
    return OUTDOOR_PROPS.some((prop) => !!state[prop]);
  }

  function getRoomLabel(r) {
    if (state.propertyType === "office") return isAr() ? r.officeAr : r.officeEn;
    if (state.propertyType === "hotel") return isAr() ? r.hotelAr : r.hotelEn;
    return isAr() ? r.nameAr : r.nameEn;
  }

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
        // Warm wood planks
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
        // Stone / tile grid
        vec2 uv = vWorldPos.xz * 1.15;
        float tv = hash21(floor(uv));
        float gx = abs(fract(uv.x) - 0.5);
        float gz = abs(fract(uv.y) - 0.5);
        float grout = smoothstep(0.47, 0.5, max(gx, gz));
        baseCol *= (0.93 + tv * 0.10);
        baseCol = mix(baseCol, baseCol * 0.58, grout * 0.85);
        specStrength = 0.62;
      } else if (uMatType >= 2.5 && uMatType < 3.5) {
        // Marble veining
        float v1 = sin(vWorldPos.x * 6.5 + sin(vWorldPos.z * 4.2) * 2.2) * 0.5 + 0.5;
        float vein = smoothstep(0.76, 0.98, v1);
        baseCol = mix(baseCol, baseCol * 0.78, vein * 0.52);
        specStrength = 0.72;
      } else if (uMatType >= 3.5 && uMatType < 4.5) {
        // Glass / water / solar mirror reflection
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);
        baseCol = mix(baseCol, vec3(0.48, 0.74, 0.95), fresnel * 0.72);
        specStrength = 1.15;
      } else if (uMatType >= 4.5 && uMatType < 5.5) {
        // Fabric / lawn weave
        float weave = sin(vWorldPos.x * 48.0) * sin(vWorldPos.z * 48.0) * 0.04;
        baseCol *= (0.96 + weave);
        specStrength = 0.06;
      } else if (uMatType >= 5.5) {
        // Brushed metal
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
      float fog = clamp((camDist - 36.0) / 48.0, 0.0, 0.5);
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
      c.fillStyle = state.activeScene === "movie" ? "#050712" : "#08101e";
      c.fillRect(0, 0, 256, 144);
      c.fillStyle = state.safetyAlertActive ? "#dc2626" : (state.activeScene === "movie" ? "#6366f1" : "#d97706");
      c.fillRect(0, 0, 256, 20);
      c.fillStyle = "#ffffff";
      c.font = "bold 9.5px sans-serif";
      const header = state.safetyAlertActive
        ? "ALERT: KITCHEN SAFETY VALVE SHUT"
        : state.activeScene === "movie"
          ? "U3 CINEMA MODE • DOLBY AUDIO"
          : "U3 SMART • HOME ASSISTANT TV";
      c.fillText(header, 8, 13);

      const camSlots = Math.min(2, state.camerasCount);
      if (state.activeScene === "movie") {
        c.fillStyle = "#111827";
        c.fillRect(14, 28, 228, 66);
        c.fillStyle = "#c084fc";
        c.font = "bold 12px sans-serif";
        c.fillText("CINEMA SCENE ACTIVE", 52, 56);
        c.fillStyle = "#94a3b8";
        c.font = "9px sans-serif";
        c.fillText("Curtains Closed • Lights Dimmed", 52, 74);
      } else if (camSlots > 0) {
        for (let i = 0; i < camSlots; i++) {
          const x = camSlots === 1 ? 48 : 8 + i * 124;
          const w = camSlots === 1 ? 160 : 116;
          c.fillStyle = roomLightsOn.living ? "#23324c" : "#10192b";
          c.fillRect(x, 28, w, 62);
          c.strokeStyle = state.securityArmed ? "#f87171" : "#38bdf8";
          c.strokeRect(x, 28, w, 62);
          c.fillStyle = "#fff";
          c.font = "bold 9px monospace";
          c.fillText(`CAM0${i + 1} ${state.securityArmed ? "ARMED" : "LIVE"}`, x + 6, 40);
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
        c.font = "bold 8px sans-serif";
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
      c.fillStyle = state.safetyAlertActive ? "#ef4444" : "#f59e0b";
      c.fillRect(0, 0, 192, 18);
      c.fillStyle = "#0c0a09";
      c.font = "bold 8.5px sans-serif";
      c.fillText(`U3 TWIN • ${state.activeScene.toUpperCase()}`, 8, 12);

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
     3. PARAMETRIC 3D SCENE BUILDER (ALL SOLUTION CATEGORIES)
     ========================================================================== */
  let staticObjs = [];
  let dynamicFixtures = [];
  let rgbStrips = [];
  let wallSwitchLEDs = [];
  let ceilingSpeakers = [];
  let motionNodes = [];
  let curtainAnchors = [];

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

  function addPlant(x, z, scale = 1.0) {
    addCyl(x, 0.20 * scale, z, 0.19 * scale, 0.40 * scale, [0.68, 0.56, 0.46], [0,0,0], 28, 3);
    addSph(x, 0.62 * scale, z, 0.23 * scale, 0.27 * scale, 0.23 * scale, [0.16, 0.44, 0.22], [0,0,0], 10, 5);
    addSph(x + 0.11 * scale, 0.78 * scale, z - 0.07 * scale, 0.17 * scale, 0.21 * scale, 0.17 * scale, [0.22, 0.54, 0.28], [0,0,0], 10, 5);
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
    // Companion Temp / Humidity / CO2 IAQ Sensor box
    addBox(x + 0.72, y - 0.65, z, 0.14, 0.14, 0.05, [0.94, 0.95, 0.97], [0.04, 0.25, 0.35], 70, 0);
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
    rgbStrips = [];
    wallSwitchLEDs = [];
    ceilingSpeakers = [];
    motionNodes = [];
    curtainAnchors = [];

    if (!state.selectedRooms || state.selectedRooms.length === 0) {
      state.selectedRooms = ["living"];
    }
    state.roomsCount = state.selectedRooms.length;
    if (state.switchesCount < state.roomsCount) {
      state.switchesCount = state.roomsCount;
    }

    activeRooms = ALL_ROOM_DEFS.filter((r) => state.selectedRooms.includes(r.id)).map((r) => ({ ...r }));
    distributeSwitches(activeRooms, state.switchesCount);

    activeRooms.forEach((r) => {
      if (typeof roomLightsOn[r.id] === "undefined") {
        roomLightsOn[r.id] = r.id === "living" || r.id === "dining" || r.id === "kitchen" || r.id === "bedroom1";
      }
    });

    const outdoor = hasOutdoorYard();
    let minX = 99, maxX = -99, minZ = 99, maxZ = -99;
    activeRooms.forEach((r) => {
      minX = Math.min(minX, r.bounds.x1);
      maxX = Math.max(maxX, r.bounds.x2);
      minZ = Math.min(minZ, r.bounds.z1);
      maxZ = Math.max(maxZ, r.bounds.z2);
    });
    if (outdoor) {
      minX = Math.min(minX, -7.8);
      maxX = Math.max(maxX, 7.8);
      maxZ = Math.max(maxZ, 10.5);
    }

    const pad = 0.7;
    const px = (minX + maxX) / 2, pz = (minZ + maxZ) / 2;
    const pw = (maxX - minX) + pad * 2, pd = (maxZ - minZ) + pad * 2;

    // Architectural base stone plinth
    addBox(px, -0.24, pz, pw, 0.38, pd, [0.09, 0.11, 0.16], [0,0,0], 18, 0);

    camTarget.tx = px;
    camTarget.tz = pz;

    const hasRoom = (id) => activeRooms.some((r) => r.id === id);

    // 1. Build Interior Rooms
    activeRooms.forEach((r) => {
      const b = r.bounds;
      const cx = (b.x1 + b.x2) / 2, cz = (b.z1 + b.z2) / 2;
      const rw = b.x2 - b.x1, rd = b.z2 - b.z1;

      // Room floor
      addBox(cx, 0.0, cz, rw - 0.04, 0.08, rd - 0.04, r.floorColor, [0,0,0], 44, r.floorMat);

      // Perimeter walls
      addWall(b.x1, b.z1, b.x2, b.z1, 2.45, 0.14);
      addWall(b.x1, b.z1, b.x1, b.z2, 2.45, 0.14);
      addWall(b.x2, b.z1, b.x2, b.z2, 2.45, 0.14);
      addWall(b.x1, b.z2, b.x2, b.z2, 0.36, 0.12, [0.68, 0.72, 0.78]);

      // Per-room controller box (ESP32-C3 / KNX Actuator depending on architecture)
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

      // Optional Door/Window Contact Sensors on south sill
      if (state.contactSensorsEnabled && (r.id === "living" || r.id === "dining" || r.id === "bedroom1")) {
        const cEm = state.securityArmed ? [1.1, 0.18, 0.18] : [0.12, 0.95, 0.55];
        addBox(cx, 0.42, b.z2, 0.46, 0.06, 0.08, [0.9, 0.92, 0.95], cEm, 90, 0);
      }

      // Optional Motion & Presence Sensors
      if (state.motionSensorsEnabled) {
        addSph(b.x1 + 0.36, 2.34, b.z1 + 0.36, 0.09, 0.05, 0.09, [0.92, 0.94, 0.96], [0.12, 0.72, 1.0], 80, 0);
        motionNodes.push({ roomId: r.id, pos: [b.x1 + 0.36, 2.34, b.z1 + 0.36] });
        if (r.id === "corridor") {
          // Glowing Night-Path step markers along corridor baseboard
          for (let sx = -6.2; sx <= 6.2; sx += 2.4) {
            addFixture("box", "corridor", sx, 0.16, -1.20, 0.26, 0.06, 0.05, [1.1, 0.78, 0.28]);
          }
        }
      }

      // Optional Multi-Room Ceiling Audio Speakers
      if (state.audioEnabled && (r.id === "living" || r.id === "dining" || r.id === "bedroom1" || r.id === "kitchen")) {
        const spkPos = [cx + rw * 0.24, 2.42, cz - rd * 0.22];
        addCyl(spkPos[0], spkPos[1], spkPos[2], 0.18, 0.04, [0.16, 0.18, 0.22], [0,0,0], 65, 6);
        ceilingSpeakers.push({ roomId: r.id, pos: spkPos });
      }

      // Dynamic Lighting Fixtures scaled to r.relayCount
      const isCool = r.id === "kitchen" || r.id === "bathroom" || r.id === "toilet";
      const glowCol = isCool ? [1.18, 1.32, 1.50] : [1.45, 1.12, 0.58];

      if (r.id === "living" || r.id === "dining" || r.id === "bedroom1" || r.id === "bedroom2") {
        addChandelier(r.id, cx, 2.18, cz, Math.min(rw, rd) * 0.12);
      } else {
        addFixture("cyl", r.id, cx, 2.40, cz, 0.44, 0.06, 0.44, glowCol);
      }

      // Optional RGB / Circadian Architectural Cove Lighting Strips
      if (state.rgbLightingEnabled && (r.id === "living" || r.id === "dining" || r.id === "bedroom1" || r.id === "bedroom2")) {
        rgbStrips.push({ roomId: r.id, x: cx, y: 2.38, z: b.z1 + 0.14, w: rw * 0.80, h: 0.06, d: 0.09 });
      } else if (r.relayCount >= 2) {
        addFixture("box", r.id, cx, 2.38, b.z1 + 0.16, rw * 0.74, 0.05, 0.08, glowCol);
      }

      const spots = Math.min(6, Math.max(0, r.relayCount - 2));
      for (let s = 0; s < spots; s++) {
        const angle = (s / Math.max(1, spots)) * Math.PI * 2 + 0.5;
        const sx = cx + Math.cos(angle) * (rw * 0.28);
        const sz = cz + Math.sin(angle) * (rd * 0.28);
        addFixture("cyl", r.id, sx, 2.42, sz, 0.22, 0.05, 0.22, glowCol);
      }

      // Optional Motorized Smart Curtains along facade windows
      if (state.curtainsEnabled && (r.id === "living" || r.id === "dining" || r.id === "bedroom1" || r.id === "bedroom2")) {
        const trackZ = (r.id === "bedroom1" || r.id === "bedroom2") ? b.z1 + 0.16 : b.z2 - 0.14;
        addBox(cx, 2.32, trackZ, rw - 0.5, 0.06, 0.08, [0.82, 0.70, 0.38], [0,0,0], 90, 6);
        curtainAnchors.push({ x1: b.x1 + 0.28, x2: b.x2 - 0.28, z: trackZ, h: 2.02 });
      }

      // Room-specific architectural furniture & devices
      if (r.id === "living") {
        if (state.propertyType === "office") {
          // Executive Conference Table + Chairs
          addBox(-4.6, 0.74, 2.9, 3.6, 0.08, 1.55, [0.28, 0.22, 0.18], [0,0,0], 68, 1);
          addBox(-4.6, 0.36, 2.9, 2.4, 0.70, 0.55, [0.16, 0.18, 0.22], [0,0,0], 60, 6);
          [-5.8, -4.6, -3.4].forEach((dx) => {
            addBox(dx, 0.44, 1.85, 0.44, 0.46, 0.44, [0.26, 0.30, 0.38], [0,0,0], 10, 5);
            addBox(dx, 0.44, 3.95, 0.44, 0.46, 0.44, [0.26, 0.30, 0.38], [0,0,0], 10, 5);
          });
        } else {
          addBox(-4.6, 0.05, 3.0, 3.8, 0.03, 2.9, [0.54, 0.50, 0.46], [0,0,0], 6, 5);
          addBox(-3.1, 0.26, 3.05, 1.04, 0.42, 3.1, [0.30, 0.34, 0.42], [0,0,0], 8, 5);
          addBox(-2.65, 0.62, 3.05, 0.22, 0.50, 3.1, [0.24, 0.28, 0.36], [0,0,0], 8, 5);
          addBox(-4.55, 0.26, 4.2, 2.2, 0.42, 0.96, [0.30, 0.34, 0.42], [0,0,0], 8, 5);
          addBox(-4.55, 0.62, 4.62, 2.2, 0.50, 0.22, [0.24, 0.28, 0.36], [0,0,0], 8, 5);
          addCyl(-4.9, 0.33, 2.9, 0.62, 0.06, [0.90, 0.89, 0.87], [0,0,0], 78, 3);
          addCyl(-4.9, 0.16, 2.9, 0.36, 0.28, [0.80, 0.66, 0.34], [0,0,0], 85, 6);
        }
        addBox(-7.68, 1.38, 2.9, 0.06, 2.1, 3.6, [0.36, 0.26, 0.18], [0,0,0], 28, 1);
        addBox(-7.26, 0.30, 2.9, 0.68, 0.44, 3.3, [0.22, 0.19, 0.17], [0,0,0], 45, 3);
        addPlant(-7.12, 4.82);

        if (state.smartTvEnabled) {
          addBox(-7.62, 1.48, 2.9, 0.08, 1.18, 2.12, [0.05, 0.06, 0.08], [0,0,0], 85, 6);
          addBox(-7.56, 1.48, 2.9, 0.02, 1.06, 1.98, [1,1,1], [0,0,0], 90, 0, tvTex);
          addFixture("box", "living", -7.64, 1.48, 2.9, 0.04, 1.28, 2.24, [0.32, 0.82, 1.55]);
        } else {
          addBox(-7.62, 1.50, 2.9, 0.05, 0.92, 1.45, [0.76, 0.62, 0.42], [0,0,0], 25, 3);
        }

        if (state.alexaEnabled) {
          addCyl(NODES.alexa[0], NODES.alexa[1] - 0.04, NODES.alexa[2], 0.14, 0.12, [0.16, 0.18, 0.22], [0,0,0], 45, 5);
        }

        if (state.wallTabletEnabled) {
          addBox(NODES.tablet[0], NODES.tablet[1], NODES.tablet[2], 0.06, 0.42, 0.64, [0.08, 0.09, 0.12], [0,0,0], 85, 6);
          addBox(NODES.tablet[0] - 0.035, NODES.tablet[1], NODES.tablet[2], 0.02, 0.36, 0.56, [1,1,1], [0,0,0], 90, 0, tabletTex);
        }

        if (state.acEnabled) addACUnit(-4.6, 2.12, 0.58, false);
      } else if (r.id === "kitchen") {
        addBox(6.0, 0.44, 0.92, 3.2, 0.88, 0.68, [0.22, 0.24, 0.28], [0,0,0], 42, 0);
        addBox(6.0, 0.90, 0.92, 3.24, 0.06, 0.72, [0.92, 0.91, 0.89], [0,0,0], 78, 3);
        addBox(5.9, 0.44, 3.15, 2.0, 0.88, 0.95, [0.24, 0.26, 0.30], [0,0,0], 42, 0);
        addBox(5.9, 0.90, 3.15, 2.06, 0.06, 1.02, [0.92, 0.91, 0.89], [0,0,0], 78, 3);
        [5.25, 5.9, 6.55].forEach((bx) => addCyl(bx, 0.32, 3.95, 0.17, 0.62, [0.76, 0.60, 0.36], [0,0,0], 55, 6));

        // Smart Appliances (Coffee machine + Smart Water Heater indicator) when Smart TV/Appliances enabled
        if (state.smartTvEnabled) {
          addBox(4.85, 1.12, 0.92, 0.34, 0.38, 0.28, [0.14, 0.15, 0.18], [0.12, 0.08, 0.03], 75, 6);
          addCyl(7.25, 1.68, 0.78, 0.20, 0.62, [0.90, 0.92, 0.95], [0.05, 0.18, 0.25], 65, 6); // Smart water heater
        }

        // Fire, Smoke & Gas Leak Safety + Certified Motorized Gas Valve
        if (state.fireGasSafetyEnabled) {
          addCyl(NODES.gasSensor[0], NODES.gasSensor[1], NODES.gasSensor[2], 0.15, 0.07, [0.94, 0.94, 0.96],
            state.safetyAlertActive ? [1.6, 0.15, 0.15] : [0.15, 0.9, 0.45], 80, 0);
          // Gas shutoff valve actuator on pipe
          addBox(6.8, 1.25, 0.68, 0.22, 0.22, 0.18, [0.78, 0.16, 0.16],
            state.safetyAlertActive ? [1.3, 0.18, 0.12] : [0.22, 0.05, 0.05], 70, 6);
        }

        // Water-Leak Sensor Puck & Automatic Main Water Shutoff Valve
        if (state.waterLeakEnabled) {
          addCyl(5.6, 0.07, 1.48, 0.12, 0.05, [0.15, 0.65, 0.95],
            state.safetyAlertActive ? [1.4, 0.3, 0.2] : [0.08, 0.55, 1.0], 85, 0);
          addBox(NODES.waterValve[0], NODES.waterValve[1], NODES.waterValve[2], 0.18, 0.24, 0.24, [0.12, 0.48, 0.85],
            state.safetyAlertActive ? [1.1, 0.2, 0.2] : [0.06, 0.35, 0.85], 75, 6);
        }
      } else if (r.id === "bedroom1" || r.id === "bedroom2") {
        addBox(cx, 0.30, cz - 0.45, 2.15, 0.44, 2.25, [0.88, 0.86, 0.82], [0,0,0], 8, 5);
        addBox(cx, 0.72, cz - 1.52, 2.35, 1.15, 0.14, [0.34, 0.28, 0.24], [0,0,0], 14, 5);
        addBox(cx - 0.48, 0.56, cz - 1.18, 0.68, 0.14, 0.38, [0.96, 0.94, 0.90], [0,0,0], 6, 5);
        addBox(cx + 0.48, 0.56, cz - 1.18, 0.68, 0.14, 0.38, [0.96, 0.94, 0.90], [0,0,0], 6, 5);
        if (state.acEnabled) addACUnit(cx, 2.12, b.z1 + 0.18, false);

        // Elderly Care Bedside SOS Call Button + Floor Glow Strip
        if (state.elderlyCareEnabled && r.id === "bedroom1") {
          addBox(NODES.sosButton[0], 0.42, NODES.sosButton[2], 0.48, 0.52, 0.46, [0.32, 0.25, 0.19], [0,0,0], 30, 1);
          addCyl(NODES.sosButton[0], 0.71, NODES.sosButton[2], 0.10, 0.05, [0.95, 0.2, 0.2], [1.1, 0.15, 0.15], 90, 0);
          addFixture("box", "bedroom1", cx, 0.07, cz + 0.82, 2.2, 0.04, 0.07, [1.2, 0.85, 0.32]);
        }
      } else if (r.id === "dining") {
        addBox(cx, 0.74, cz, 2.4, 0.08, 1.25, [0.90, 0.89, 0.87], [0,0,0], 75, 3);
        addCyl(cx - 0.85, 0.36, cz, 0.08, 0.72, [0.78, 0.64, 0.34], [0,0,0], 85, 6);
        addCyl(cx + 0.85, 0.36, cz, 0.08, 0.72, [0.78, 0.64, 0.34], [0,0,0], 85, 6);
        [-0.75, 0, 0.75].forEach((dx) => {
          addBox(cx + dx, 0.42, cz - 0.86, 0.42, 0.44, 0.42, [0.36, 0.33, 0.35], [0,0,0], 10, 5);
          addBox(cx + dx, 0.42, cz + 0.86, 0.42, 0.44, 0.42, [0.36, 0.33, 0.35], [0,0,0], 10, 5);
        });
      } else if (r.id === "bathroom" || r.id === "toilet") {
        addBox(cx, 0.42, b.z1 + 0.42, Math.min(rw - 0.6, 1.6), 0.76, 0.56, [0.88, 0.89, 0.91], [0,0,0], 65, 3);
        const mirrorGlow = state.smartBathroomEnabled ? [0.45, 0.88, 1.25] : [0.05, 0.08, 0.12];
        addBox(cx, 1.48, b.z1 + 0.14, Math.min(rw - 0.8, 1.25), 0.92, 0.05, [0.55, 0.76, 0.92], mirrorGlow, 95, 4);
        if (state.smartBathroomEnabled && r.id === "bathroom") {
          // Smart Humidity Exhaust Fan + Heated Floor subtle glow
          addBox(cx + 0.9, 2.28, b.z1 + 0.16, 0.34, 0.34, 0.08, [0.85, 0.88, 0.92], [0.1, 0.45, 0.65], 70, 6);
          addBox(cx, 0.05, cz + 0.45, rw * 0.55, 0.02, rd * 0.38, [0.88, 0.55, 0.32], [0.24, 0.10, 0.03], 40, 2);
        }
        if (state.waterLeakEnabled && r.id === "bathroom") {
          addCyl(cx - 0.7, 0.07, b.z1 + 0.85, 0.11, 0.05, [0.15, 0.65, 0.95], [0.08, 0.55, 1.0], 85, 0);
        }
      }
    });

    // Fallback placement for Smart TV, Alexa, Wall Tablet & Curtains when Living Room is unchecked
    const primaryRoom = activeRooms[0];
    const pb = primaryRoom.bounds;
    const pCx = (pb.x1 + pb.x2) / 2;

    if (hasRoom("living")) {
      NODES.tvActive = NODES.tv;
      NODES.alexaActive = NODES.alexa;
      NODES.tabletActive = NODES.tablet;
    } else {
      NODES.tvActive = [pb.x1 + 0.16, 1.48, (pb.z1 + pb.z2) / 2];
      NODES.alexaActive = [pb.x1 + 0.55, 0.66, pb.z1 + 0.65];
      NODES.tabletActive = [pb.x2 - 0.14, 1.46, (pb.z1 + pb.z2) / 2];

      if (state.smartTvEnabled) {
        addBox(NODES.tvActive[0], NODES.tvActive[1], NODES.tvActive[2], 0.08, 1.05, 1.65, [0.05, 0.06, 0.08], [0,0,0], 85, 6);
        addBox(NODES.tvActive[0] + 0.06, NODES.tvActive[1], NODES.tvActive[2], 0.02, 0.94, 1.54, [1,1,1], [0,0,0], 90, 0, tvTex);
      }
      if (state.alexaEnabled) {
        addCyl(NODES.alexaActive[0], NODES.alexaActive[1] - 0.04, NODES.alexaActive[2], 0.14, 0.12, [0.16, 0.18, 0.22], [0,0,0], 45, 5);
      }
      if (state.wallTabletEnabled) {
        addBox(NODES.tabletActive[0], NODES.tabletActive[1], NODES.tabletActive[2], 0.06, 0.42, 0.64, [0.08, 0.09, 0.12], [0,0,0], 85, 6);
        addBox(NODES.tabletActive[0] - 0.035, NODES.tabletActive[1], NODES.tabletActive[2], 0.02, 0.36, 0.56, [1,1,1], [0,0,0], 90, 0, tabletTex);
      }
    }

    if (state.curtainsEnabled && curtainAnchors.length === 0) {
      const trackZ = pb.z2 - 0.14;
      addBox(pCx, 2.32, trackZ, (pb.x2 - pb.x1) - 0.5, 0.06, 0.08, [0.82, 0.70, 0.38], [0,0,0], 90, 6);
      curtainAnchors.push({ x1: pb.x1 + 0.28, x2: pb.x2 - 0.28, z: trackZ, h: 2.02 });
    }
    NODES.curtainActive = curtainAnchors.length > 0
      ? [(curtainAnchors[0].x1 + curtainAnchors[0].x2) / 2, 2.52, curtainAnchors[0].z]
      : null;

    // 2. Central Local Home Assistant Server Node
    const srvPos = hasRoom("corridor") ? NODES.server : [activeRooms[0].bounds.x2 - 0.45, 1.55, activeRooms[0].bounds.z1 + 0.25];
    NODES.serverActive = srvPos;
    addBox(srvPos[0], srvPos[1], srvPos[2], 0.44, 0.34, 0.22, [0.09, 0.13, 0.20], [0,0,0], 80, 6);
    addBox(srvPos[0], srvPos[1] + 0.05, srvPos[2] + 0.12, 0.26, 0.06, 0.02,
      state.serverOnline ? [0.12, 0.88, 0.55] : [0.95, 0.22, 0.22],
      state.serverOnline ? [0.15, 1.1, 0.65] : [1.0, 0.15, 0.15], 95, 0);

    // 3. Optional Smart Energy Meter & Load Management Distribution Panel
    const energyPos = hasRoom("corridor") ? NODES.energyPanel : [activeRooms[0].bounds.x1 + 0.24, 1.55, activeRooms[0].bounds.z1 + 0.8];
    NODES.energyActive = energyPos;
    if (state.energyMeterEnabled) {
      addBox(energyPos[0], energyPos[1], energyPos[2], 0.18, 0.62, 0.48, [0.14, 0.17, 0.22], [0,0,0], 78, 6);
      addBox(energyPos[0] + 0.10, energyPos[1] + 0.08, energyPos[2], 0.03, 0.22, 0.26, [0.12, 0.88, 0.55], [0.12, 1.0, 0.52], 95, 0);
    }

    // 4. Entrance Biometric Smart Lock, Video Doorbell & Hotel Master Card Slot
    const lockBase = hasRoom("corridor")
      ? NODES.lock
      : [activeRooms[0].bounds.x1 + 0.22, 1.15, activeRooms[0].bounds.z2 - 0.15];
    NODES.lockActive = lockBase;
    if (state.smartLockEnabled || state.propertyType === "hotel") {
      addBox(lockBase[0], 1.05, lockBase[2], 0.14, 2.08, 0.92, [0.28, 0.21, 0.15], [0,0,0], 35, 1);
      addBox(lockBase[0] - 0.09, 1.15, lockBase[2] + 0.24, 0.07, 0.34, 0.11, [0.08, 0.09, 0.11], [0,0,0], 90, 6);
      addBox(lockBase[0] - 0.13, 1.22, lockBase[2] + 0.24, 0.02, 0.12, 0.07,
        state.lockSecured ? [0.16, 0.92, 0.52] : [0.98, 0.72, 0.18],
        state.lockSecured ? [0.18, 1.15, 0.6] : [1.2, 0.8, 0.18], 95, 0);
      // Video Doorbell camera module
      addBox(lockBase[0] + 0.10, 1.38, lockBase[2] - 0.56, 0.06, 0.22, 0.11, [0.10, 0.12, 0.16], [0.12, 0.65, 1.0], 85, 6);
    }

    // 5. Optional CCTV Security Cameras (0 - 4)
    for (let i = 0; i < state.camerasCount; i++) {
      const spot = CAMERA_SPOTS[i];
      if (!spot) break;
      const fallbackRoom = activeRooms[i % activeRooms.length];
      const fb = fallbackRoom.bounds;
      const p = hasRoom(spot.roomId) ? spot.pos : [
        fb.x1 + 0.28 + (i % 2) * (fb.x2 - fb.x1 - 0.56),
        2.32,
        fb.z1 + 0.28 + Math.floor(i / 2) * (fb.z2 - fb.z1 - 0.56),
      ];
      spot.activePos = p;
      addSph(p[0], p[1], p[2], 0.12, 0.10, 0.12, [0.92, 0.94, 0.96], [0.04, 0.10, 0.16], 85, 6);
      addSph(p[0], p[1] - 0.06, p[2], 0.05, 0.04, 0.05,
        state.securityArmed ? [1.0, 0.22, 0.22] : [0.12, 0.78, 1.0],
        state.securityArmed ? [1.3, 0.18, 0.18] : [0.18, 0.95, 1.4], 95, 0);
    }

    // 6. Optional Outdoor Villa Courtyard (Garden, Swimming Pool, Main Gate/Garage, Solar & EV Charger)
    if (outdoor) {
      // Stone terrace walkway & outdoor deck (z: 5.4 .. 10.4)
      addBox(0.0, -0.02, 7.9, 15.6, 0.08, 5.0, [0.26, 0.28, 0.32], [0,0,0], 30, 2);
      // Low perimeter courtyard wall
      addWall(-7.8, 5.4, -7.8, 10.4, 0.85, 0.16, [0.52, 0.50, 0.48]);
      addWall(7.8, 5.4, 7.8, 10.4, 0.85, 0.16, [0.52, 0.50, 0.48]);
      addWall(-1.2, 10.4, 7.8, 10.4, 0.85, 0.16, [0.52, 0.50, 0.48]);

      // Driveway / Smart Garage Bay (left front x: -7.6 .. -1.4)
      if (state.gateGarageEnabled || state.evChargerEnabled) {
        addBox(-4.5, 0.02, 7.9, 5.8, 0.05, 4.4, [0.22, 0.24, 0.28], [0,0,0], 24, 2);
        // Sleek stylized parked EV car silhouette in driveway/garage bay
        addBox(-4.5, 0.42, 7.7, 1.75, 0.48, 3.3, [0.18, 0.22, 0.30], [0,0,0], 88, 6);
        addBox(-4.5, 0.80, 7.55, 1.48, 0.36, 1.7, [0.35, 0.55, 0.78], [0.04, 0.08, 0.14], 95, 4);
        // Gate pillars
        addBox(-7.55, 0.72, 10.35, 0.42, 1.44, 0.42, [0.46, 0.44, 0.42], [0,0,0], 30, 2);
        addBox(-1.45, 0.72, 10.35, 0.42, 1.44, 0.42, [0.46, 0.44, 0.42], [0,0,0], 30, 2);
      }

      // EV Wallbox Charger on left garage wall
      if (state.evChargerEnabled) {
        addBox(NODES.evCharger[0], NODES.evCharger[1], NODES.evCharger[2], 0.24, 0.58, 0.38, [0.12, 0.15, 0.20], [0,0,0], 85, 6);
        addBox(NODES.evCharger[0] + 0.14, NODES.evCharger[1], NODES.evCharger[2], 0.04, 0.32, 0.16, [0.12, 0.90, 1.0], [0.15, 1.15, 1.5], 95, 0);
      }

      // Swimming Pool Automation (center front x: -1.1 .. 3.7)
      if (state.poolAutomationEnabled) {
        addBox(1.3, 0.05, 8.0, 4.4, 0.12, 3.6, [0.84, 0.82, 0.78], [0,0,0], 55, 3); // Marble coping
        addBox(1.3, 0.09, 8.0, 3.8, 0.08, 3.0, [0.06, 0.56, 0.78], [0.08, 0.52, 0.82], 95, 4); // Glowing turquoise water
        // Poolside lounge chairs
        addBox(0.3, 0.20, 6.0, 0.65, 0.16, 1.1, [0.92, 0.90, 0.86], [0,0,0], 12, 5);
        addBox(2.2, 0.20, 6.0, 0.65, 0.16, 1.1, [0.92, 0.90, 0.86], [0,0,0], 12, 5);
      }

      // Smart Garden Irrigation & Outdoor Lighting (right front x: 3.9 .. 7.6)
      if (state.gardenIrrigationEnabled) {
        addBox(5.75, 0.03, 7.9, 3.4, 0.08, 4.3, [0.14, 0.36, 0.18], [0,0,0], 8, 5); // Lush lawn
        addPlant(4.65, 6.5, 1.15);
        addPlant(6.95, 6.4, 1.3);
        addPlant(6.85, 9.2, 1.1);
        // Warm outdoor garden path bollards
        [4.35, 5.75, 7.15].forEach((bx) => {
          addCyl(bx, 0.28, 9.75, 0.07, 0.56, [0.18, 0.18, 0.20], [0,0,0], 70, 6);
          addCyl(bx, 0.54, 9.75, 0.075, 0.10, [1.0, 0.85, 0.45], [1.2, 0.85, 0.28], 90, 0);
        });
        // Irrigation sprinkler heads
        addCyl(5.2, 0.10, 7.7, 0.09, 0.10, [0.15, 0.65, 0.95], [0.1, 0.6, 1.0], 80, 0);
        addCyl(6.4, 0.10, 8.2, 0.09, 0.10, [0.15, 0.65, 0.95], [0.1, 0.6, 1.0], 80, 0);
      }

      // Solar Inverter & Battery Storage Array (positioned cleanly on courtyard solar pergola / south-east deck)
      if (state.solarBatteryEnabled) {
        addBox(5.75, 0.72, 6.1, 0.12, 1.4, 0.12, [0.35, 0.38, 0.42], [0,0,0], 70, 6);
        addBox(7.25, 0.72, 6.1, 0.12, 1.4, 0.12, [0.35, 0.38, 0.42], [0,0,0], 70, 6);
        // Dark sapphire photovoltaic solar panels with silver grid
        addBox(6.5, 1.46, 6.1, 2.3, 0.08, 1.35, [0.06, 0.16, 0.36], [0.04, 0.18, 0.42], 95, 4);
        // Wall-mounted LiFePO4 Battery Bank
        addBox(7.52, 1.05, 5.62, 0.22, 0.92, 0.56, [0.92, 0.94, 0.96], [0,0,0], 80, 6);
        addBox(7.39, 1.08, 5.62, 0.03, 0.46, 0.12, [0.12, 0.92, 0.52], [0.15, 1.2, 0.6], 95, 0);
      }
    }

    updateScreenTextures();
    renderBOM();
  }

  /* ==========================================================================
     4. LIVE INTEGRATED SMART HOME SCENES (SECTION 3 OF KNOWLEDGE BASE)
     ========================================================================== */
  function applyScene(sceneId, silent = false) {
    state.activeScene = sceneId;
    state.safetyAlertActive = false;
    state.securityArmed = false;

    if (sceneId === "welcome") {
      state.curtainOpenTarget = 0.92;
      state.gateOpenTarget = 1.0;
      state.lockSecured = false;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = r.id === "living" || r.id === "dining" || r.id === "corridor" || r.id === "kitchen";
        spawnPulse(NODES.serverActive, r.espPos, "#fbbf24");
      });
    } else if (sceneId === "movie") {
      state.curtainOpenTarget = 0.0;
      state.gateOpenTarget = 0.0;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = r.id === "living";
      });
      if (state.smartTvEnabled && NODES.tvActive) spawnPulse(NODES.serverActive, NODES.tvActive, "#a855f7");
      ceilingSpeakers.forEach((sp) => spawnPulse(NODES.serverActive, sp.pos, "#38bdf8"));
    } else if (sceneId === "goodnight") {
      state.curtainOpenTarget = 0.0;
      state.gateOpenTarget = 0.0;
      state.lockSecured = true;
      state.securityArmed = true;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = r.id === "corridor" && (state.motionSensorsEnabled || state.elderlyCareEnabled);
        spawnPulse(NODES.serverActive, r.espPos, "#6366f1");
      });
    } else if (sceneId === "party") {
      state.curtainOpenTarget = 0.35;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = true;
        spawnPulse(NODES.serverActive, r.espPos, "#ec4899");
      });
      ceilingSpeakers.forEach((sp) => spawnPulse(NODES.serverActive, sp.pos, "#22d3ee"));
    } else if (sceneId === "away") {
      state.curtainOpenTarget = 0.0;
      state.gateOpenTarget = 0.0;
      state.lockSecured = true;
      state.securityArmed = true;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = false;
        spawnPulse(NODES.serverActive, r.espPos, "#ef4444");
      });
    } else if (sceneId === "safety") {
      state.safetyAlertActive = true;
      state.curtainOpenTarget = 1.0;
      state.gateOpenTarget = 1.0;
      state.lockSecured = false;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = r.id === "kitchen" || r.id === "corridor" || r.id === "living";
      });
      spawnPulse(NODES.gasSensor, NODES.serverActive, "#ef4444");
      spawnPulse(NODES.serverActive, NODES.waterValve, "#38bdf8");
      if (!silent && typeof window.showToast === "function") {
        window.showToast(
          tr(
            "hudSafetyToast",
            "Kitchen Safety Test: Certified alarm triggered, shutoff valves closed, and escape path illuminated. (Requires certified safety devices.)"
          ),
          "warning"
        );
      }
    }

    document.querySelectorAll(".planner-scene-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.scene === sceneId);
    });
    rebuildScene();
  }

  /* ==========================================================================
     5. CAMERA, ORBIT, PINCH-TO-ZOOM & CLICKABLE 3D NODES
     ========================================================================== */
  const cam = { yaw: 0.42, pitch: 0.74, dist: 20.5, tx: -1.2, ty: 0.6, tz: 1.0 };
  const camTarget = { yaw: 0.42, pitch: 0.74, dist: 20.5, tx: -1.2, ty: 0.6, tz: 1.0 };
  let lastVP = new Float32Array(16);

  function updateIdealZoom() {
    if (hasOutdoorYard()) {
      camTarget.dist = 24.5;
    } else {
      camTarget.dist = state.roomsCount <= 1 ? 13.5 : state.roomsCount <= 2 ? 16.5 : 19.5;
    }
  }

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
    if (!from || !to) return;
    pulses.push({ from, to, color, t: 0, speed: 1.75 });
  }

  function toggleRoomLights(roomId, viaDefiter = false) {
    const room = activeRooms.find((r) => r.id === roomId);
    if (!room) return;
    if (!state.serverOnline && !viaDefiter) {
      if (typeof window.showToast === "function") {
        window.showToast(tr("hudSmartOffWarn", "Server is OFF — click the glowing SW wall switches to test 2-Way Defiter fail-safe!"), "warning");
      }
      return;
    }
    roomLightsOn[roomId] = !roomLightsOn[roomId];
    if (viaDefiter) {
      spawnPulse(room.wallSwPos, room.lightPos, "#22c55e");
      if (!state.serverOnline && typeof window.showToast === "function") {
        window.showToast(tr("hudDefiterProof", "Fail-Safe Proven! Manual 2-Way Defiter wall switch toggled lights even with Server OFF."), "success");
      }
    } else {
      spawnPulse(NODES.serverActive, room.espPos, "#f59e0b");
    }
    updateScreenTextures();
  }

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
    camTarget.dist = Math.max(9.5, Math.min(34, camTarget.dist + e.deltaY * 0.015));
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
      camTarget.dist = Math.max(9.5, Math.min(34, camTarget.dist - (d - pinchDist) * 0.04));
      pinchDist = d;
    }
  }, { passive: true });

  function handleCanvasClick(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = (clientX - rect.left) * dpr;
    const py = (clientY - rect.top) * dpr;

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
              window.showToast(isAr()
                ? "السيرفر متوقف — المساعد الصوتي غير متصل. استخدم أزرار SW اليدوية!"
                : "Server is OFF — Voice Assistant offline. Click glowing SW wall switches!", "warning");
            }
            return;
          }
          alexaSpeakingUntil = performance.now() + 2600;
          applyScene("welcome", true);
          if (typeof window.showToast === "function") {
            window.showToast(isAr() ? "المساعد الذكي: تم تفعيل مشهد الترحيب بالمنزل!" : "Voice / AI Assistant: Welcome Home scene activated!", "info");
          }
        } else if (hz.type === "lock") {
          state.lockSecured = !state.lockSecured;
          rebuildScene();
          if (typeof window.showToast === "function") {
            window.showToast(state.lockSecured
              ? (isAr() ? "تم تأمين القفل الذكي" : "Biometric Smart Lock secured")
              : (isAr() ? "تم فتح القفل الذكي" : "Biometric Smart Lock unlocked"), "success");
          }
        } else if (hz.type === "curtains") {
          state.curtainOpenTarget = state.curtainOpenTarget > 0.5 ? 0.0 : 0.92;
          if (NODES.curtainActive) spawnPulse(NODES.serverActive, NODES.curtainActive, "#c084fc");
        } else if (hz.type === "gate") {
          state.gateOpenTarget = state.gateOpenTarget > 0.5 ? 0.0 : 1.0;
          spawnPulse(NODES.serverActive, NODES.gateCenter, "#38bdf8");
        } else if (hz.type === "sos") {
          spawnPulse(NODES.sosButton, NODES.serverActive, "#ef4444");
          if (state.wallTabletEnabled && NODES.tabletActive) spawnPulse(NODES.serverActive, NODES.tabletActive, "#ef4444");
          if (typeof window.showToast === "function") {
            window.showToast(isAr()
              ? "تنبيه طوارئ رعاية كبار السن: تم إرسال إشعار فوري لأفراد العائلة!"
              : "Elderly Care SOS Alert: Family notification triggered (non-medical alert).", "warning");
          }
        }
        return;
      }
    }
  }

  /* ==========================================================================
     6. RENDER LOOP & 2D ARCHITECTURAL HUD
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

    if (state.autoOrbit) camTarget.yaw += dt * 0.14;
    const ease = 1 - Math.exp(-dt * 5.2);
    cam.yaw += (camTarget.yaw - cam.yaw) * ease;
    cam.pitch += (camTarget.pitch - cam.pitch) * ease;
    cam.dist += (camTarget.dist - cam.dist) * ease;
    cam.tx += (camTarget.tx - cam.tx) * ease;
    cam.ty += (camTarget.ty - cam.ty) * ease;
    cam.tz += (camTarget.tz - cam.tz) * ease;

    // Smoothly animate motorized curtains & sliding main gate
    state.curtainOpenCur += (state.curtainOpenTarget - state.curtainOpenCur) * Math.min(1, dt * 4.5);
    state.gateOpenCur += (state.gateOpenTarget - state.gateOpenCur) * Math.min(1, dt * 3.8);

    const eye = [
      cam.tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      cam.ty + Math.sin(cam.pitch) * cam.dist,
      cam.tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
    ];

    const vp = mat4Mul(
      mat4Perspective((43 * Math.PI) / 180, glCanvas.width / Math.max(1, glCanvas.height), 0.2, 120),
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

    // Dynamic RGB party / movie / safety lighting tint
    const tSec = now * 0.0022;
    const partyCol = [0.75 + 0.55 * Math.sin(tSec), 0.45 + 0.45 * Math.sin(tSec + 2.1), 0.75 + 0.55 * Math.sin(tSec + 4.2)];

    for (let i = 0; i < 8; i++) {
      const r = activeRooms[i];
      if (r) {
        const targetGlow = roomLightsOn[r.id] ? (state.activeScene === "movie" ? 0.38 : 1.0) : 0.0;
        smoothRoomGlow[i] += (targetGlow - smoothRoomGlow[i]) * Math.min(1, dt * 8);
        const g = smoothRoomGlow[i];
        lightPosFlat[i*3] = r.lightPos[0];
        lightPosFlat[i*3+1] = r.lightPos[1];
        lightPosFlat[i*3+2] = r.lightPos[2];

        const cool = r.id === "kitchen" || r.id === "bathroom" || r.id === "toilet";
        const intensity = g * (state.isDayMode ? 1.35 : 2.55);
        if (state.safetyAlertActive && r.id === "kitchen") {
          const flash = 0.5 + 0.5 * Math.sin(now * 0.018);
          lightColFlat[i*3] = 2.4 * flash;
          lightColFlat[i*3+1] = 0.25;
          lightColFlat[i*3+2] = 0.2;
        } else if (state.activeScene === "party" && state.rgbLightingEnabled) {
          lightColFlat[i*3] = partyCol[0] * intensity;
          lightColFlat[i*3+1] = partyCol[1] * intensity;
          lightColFlat[i*3+2] = partyCol[2] * intensity;
        } else if (state.activeScene === "movie" && r.id === "living") {
          lightColFlat[i*3] = 0.45 * intensity;
          lightColFlat[i*3+1] = 0.55 * intensity;
          lightColFlat[i*3+2] = 1.45 * intensity;
        } else {
          lightColFlat[i*3] = (cool ? 0.96 : 1.18) * intensity;
          lightColFlat[i*3+1] = (cool ? 1.02 : 0.90) * intensity;
          lightColFlat[i*3+2] = (cool ? 1.12 : 0.52) * intensity;
        }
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

    // Animated Motorized Smart Curtains (two sliding fabric panels per window!)
    if (state.curtainsEnabled) {
      const closedFrac = 1 - state.curtainOpenCur; // 0.08 open .. 1.0 closed
      for (let i = 0; i < curtainAnchors.length; i++) {
        const ca = curtainAnchors[i];
        const span = ca.x2 - ca.x1;
        const panelW = Math.max(0.28, (span * 0.49) * (0.14 + 0.86 * closedFrac));
        const leftX = ca.x1 + panelW / 2;
        const rightX = ca.x2 - panelW / 2;
        const col = [0.85, 0.80, 0.72];
        drawShape("box", leftX, 1.30, ca.z, panelW, ca.h, 0.07, col, [0,0,0], 10, 5, vp, null);
        drawShape("box", rightX, 1.30, ca.z, panelW, ca.h, 0.07, col, [0,0,0], 10, 5, vp, null);
      }
    }

    // Animated Automatic Sliding Main Gate
    if (state.gateGarageEnabled && hasOutdoorYard()) {
      const slideShift = state.gateOpenCur * 4.4;
      drawShape("box", -4.5 + slideShift, 0.72, 10.35, 5.5, 1.24, 0.10, [0.20, 0.22, 0.26], [0,0,0], 80, 6, vp, null);
      drawShape("box", -4.5 + slideShift, 1.28, 10.35, 5.5, 0.06, 0.12,
        state.gateOpenTarget > 0.5 ? [0.16, 0.92, 0.52] : [0.95, 0.65, 0.16],
        state.gateOpenTarget > 0.5 ? [0.15, 1.1, 0.55] : [1.1, 0.7, 0.12], 90, 0, vp, null);
    }

    // Animated RGB / Circadian Cove Strips
    for (let i = 0; i < rgbStrips.length; i++) {
      const st = rgbStrips[i];
      const on = !!roomLightsOn[st.roomId];
      let em = [0, 0, 0];
      if (on) {
        if (state.activeScene === "party") em = [partyCol[0] * 1.4, partyCol[1] * 1.4, partyCol[2] * 1.4];
        else if (state.activeScene === "movie") em = [0.35, 0.55, 1.55];
        else em = [1.45, 1.05, 0.45];
      }
      drawShape("box", st.x, st.y, st.z, st.w, st.h, st.d, on ? [1, 1, 1] : [0.35, 0.36, 0.4], em, 90, 0, vp, null);
    }

    // Animated Alexa / AI Cyan Ring
    if (state.alexaEnabled && NODES.alexaActive) {
      const speaking = now < alexaSpeakingUntil;
      const pw = 0.5 + 0.5 * Math.sin(now * 0.012);
      const aEm = speaking
        ? [0.1, 1.0 + 0.5 * pw, 1.6]
        : (state.serverOnline ? [0.04, 0.52, 0.85] : [0.65, 0.12, 0.12]);
      drawShape("cyl", NODES.alexaActive[0], NODES.alexaActive[1] + 0.02, NODES.alexaActive[2], 0.29, 0.03, 0.29, [0.1, 0.3, 0.4], aEm, 90, 0, vp, null);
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
      let em = on ? f.onColor : [0, 0, 0];
      if (on && state.activeScene === "party" && state.rgbLightingEnabled) {
        em = [partyCol[0] * 1.4, partyCol[1] * 1.4, partyCol[2] * 1.4];
      }
      drawShape(f.mesh, f.x, f.y, f.z, f.w, f.h, f.d, on ? [1.0, 0.98, 0.90] : [0.40, 0.42, 0.48], em, 55, 0, vp, null);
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

    // 1. Volumetric Glow Halos
    activeRooms.forEach((r, idx) => {
      const g = smoothRoomGlow[idx];
      if (g < 0.05) return;
      const sp = projectToScreen(r.lightPos[0], r.lightPos[1] - 0.4, r.lightPos[2]);
      if (!sp) return;
      const rad = Math.max(24, (720 / sp.w)) * dpr * (0.65 + 0.45 * g);
      const cool = r.id === "kitchen" || r.id === "bathroom" || r.id === "toilet";
      const grad = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, rad);
      if (state.safetyAlertActive && r.id === "kitchen") {
        grad.addColorStop(0, "rgba(239, 68, 68, 0.42)");
      } else if (state.activeScene === "party" && state.rgbLightingEnabled) {
        grad.addColorStop(0, `rgba(236, 72, 153, ${0.32 * g})`);
      } else {
        grad.addColorStop(0, cool ? `rgba(215, 240, 255, ${0.24 * g})` : `rgba(255, 206, 110, ${0.30 * g})`);
      }
      grad.addColorStop(1, "rgba(255, 206, 110, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. Animated Multi-Room Audio Acoustic Rings (when Audio active in Welcome/Movie/Party)
    if (state.audioEnabled && (state.activeScene === "party" || state.activeScene === "movie" || state.activeScene === "welcome")) {
      const phase = (now * 0.0014) % 1;
      ceilingSpeakers.forEach((sp) => {
        const p = projectToScreen(...sp.pos);
        if (!p) return;
        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - phase) * 0.7})`;
        ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (8 + phase * 22) * dpr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    // 3. Animated Garden Sprinkler Water Arcs
    if (state.gardenIrrigationEnabled && hasOutdoorYard()) {
      const p1 = projectToScreen(5.2, 0.2, 7.7);
      const p2 = projectToScreen(6.4, 0.2, 8.2);
      const sprPhase = (now * 0.0018) % 1;
      [p1, p2].forEach((pt) => {
        if (!pt) return;
        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - sprPhase) * 0.75})`;
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (4 + sprPhase * 18) * dpr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    // 4. Star-Topology Network Links (Local Server <-> Per-Room Nodes + Subsystems)
    const srvP = projectToScreen(...NODES.serverActive);
    if (srvP) {
      ctx.save();
      ctx.setLineDash([4 * dpr, 4 * dpr]);
      activeRooms.forEach((r) => {
        const ep = projectToScreen(...r.espPos);
        if (!ep) return;
        ctx.strokeStyle = state.serverOnline ? "rgba(251, 146, 60, 0.55)" : "rgba(239, 68, 68, 0.35)";
        ctx.lineWidth = 1.4 * dpr;
        ctx.beginPath();
        ctx.moveTo(srvP.x, srvP.y);
        ctx.lineTo(ep.x, ep.y);
        ctx.stroke();
      });

      const extras = [];
      if (state.smartTvEnabled && NODES.tvActive) extras.push({ pos: NODES.tvActive, col: "rgba(56, 189, 248, 0.58)" });
      if (state.alexaEnabled && NODES.alexaActive) extras.push({ pos: NODES.alexaActive, col: "rgba(0, 210, 255, 0.68)" });
      if (state.wallTabletEnabled && NODES.tabletActive) extras.push({ pos: NODES.tabletActive, col: "rgba(192, 132, 252, 0.60)" });
      if (state.smartLockEnabled) extras.push({ pos: NODES.lockActive, col: "rgba(52, 211, 153, 0.64)" });
      if (state.energyMeterEnabled) extras.push({ pos: NODES.energyActive, col: "rgba(34, 197, 94, 0.65)" });
      if (state.solarBatteryEnabled && hasOutdoorYard()) extras.push({ pos: [6.5, 1.5, 6.1], col: "rgba(16, 185, 129, 0.65)" });
      if (state.evChargerEnabled && hasOutdoorYard()) extras.push({ pos: NODES.evCharger, col: "rgba(14, 165, 233, 0.65)" });

      extras.forEach((item) => {
        const p2 = projectToScreen(...item.pos);
        if (!p2) return;
        ctx.strokeStyle = state.serverOnline ? item.col : "rgba(239, 68, 68, 0.28)";
        ctx.lineWidth = 1.3 * dpr;
        ctx.beginPath();
        ctx.moveTo(srvP.x, srvP.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 5. Animated Signal Pulses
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

    // 6. Clickable Room Labels + Relay Counts
    ctx.font = `700 ${Math.round(10 * dpr)}px 'Cairo', 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    activeRooms.forEach((r) => {
      const p = projectToScreen((r.bounds.x1 + r.bounds.x2) / 2, 0.25, (r.bounds.z1 + r.bounds.z2) / 2);
      if (!p) return;
      const label = `${getRoomLabel(r)} (${r.relayCount})`;
      const tw = ctx.measureText(label).width + 13 * dpr;
      const th = 19 * dpr;
      ctx.fillStyle = roomLightsOn[r.id] ? "rgba(28, 22, 12, 0.85)" : "rgba(10, 15, 28, 0.82)";
      ctx.strokeStyle = roomLightsOn[r.id] ? "rgba(251, 191, 36, 0.72)" : "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath();
      drawRoundRect(ctx, p.x - tw / 2, p.y - th / 2, tw, th, 6 * dpr);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = roomLightsOn[r.id] ? "#fde68a" : "#cbd5e1";
      ctx.fillText(label, p.x, p.y);
      hitZones.push({ type: "room", roomId: r.id, x: p.x, y: p.y, r: Math.max(tw * 0.45, 16 * dpr) });
    });

    // 7. Clickable 3D 2-Way Defiter Wall Switches ('SW')
    if (state.defiterEnabled) {
      activeRooms.forEach((r) => {
        const sp = projectToScreen(...r.wallSwPos);
        if (!sp) return;
        const on = !!roomLightsOn[r.id];
        const rad = 11 * dpr;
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
        ctx.font = `800 ${Math.round(8.2 * dpr)}px sans-serif`;
        ctx.fillText("SW", sp.x, sp.y + 0.5 * dpr);
        ctx.restore();
        hitZones.push({ type: "sw", roomId: r.id, x: sp.x, y: sp.y, r: rad + 6 * dpr });
      });
    }

    // 8. Interactive Subsystem Badges
    function drawBadge(pos, text, bg, border, type = null) {
      const p = projectToScreen(...pos);
      if (!p) return;
      ctx.font = `800 ${Math.round(8.5 * dpr)}px sans-serif`;
      const tw = ctx.measureText(text).width + 11 * dpr;
      const th = 17 * dpr;
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.3 * dpr;
      ctx.beginPath();
      drawRoundRect(ctx, p.x - tw / 2, p.y - th / 2, tw, th, 9 * dpr);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, p.x, p.y);
      if (type) hitZones.push({ type, x: p.x, y: p.y, r: Math.max(tw / 2, 16 * dpr) });
    }

    const archTag = state.architecture === "wired" ? "KNX / HA" : state.architecture === "wireless" ? "MESH HA" : "HYBRID HA";
    drawBadge([NODES.serverActive[0], NODES.serverActive[1] + 0.42, NODES.serverActive[2]],
      state.serverOnline ? `${archTag} ●` : "SERVER OFF",
      state.serverOnline ? "rgba(16, 185, 129, 0.85)" : "rgba(239, 68, 68, 0.88)", "#fff");

    if (state.alexaEnabled && NODES.alexaActive) {
      drawBadge([NODES.alexaActive[0], NODES.alexaActive[1] + 0.36, NODES.alexaActive[2]],
        "AI / ALEXA 🎙️", "rgba(6, 182, 212, 0.88)", "#a5f3fc", "alexa");
    }
    if (state.smartLockEnabled) {
      drawBadge([NODES.lockActive[0], 2.28, NODES.lockActive[2]],
        state.lockSecured ? "LOCKED 🔒" : "OPEN 🔓",
        state.lockSecured ? "rgba(16, 185, 129, 0.88)" : "rgba(245, 158, 11, 0.9)", "#fff", "lock");
    }
    if (state.curtainsEnabled && NODES.curtainActive) {
      drawBadge(NODES.curtainActive,
        state.curtainOpenTarget > 0.5 ? "CURTAINS OPEN 🪟" : "CURTAINS SHUT 🪟",
        "rgba(139, 92, 246, 0.86)", "#ddd6fe", "curtains");
    }
    if (state.fireGasSafetyEnabled && activeRooms.some((r) => r.id === "kitchen")) {
      drawBadge([NODES.gasSensor[0], 2.55, NODES.gasSensor[2]],
        state.safetyAlertActive ? "GAS VALVE SHUT ⚠️" : "GAS / SMOKE ✓",
        state.safetyAlertActive ? "rgba(220, 38, 38, 0.95)" : "rgba(234, 88, 12, 0.84)", "#fed7aa");
    }
    if (state.waterLeakEnabled && activeRooms.some((r) => r.id === "kitchen")) {
      drawBadge([NODES.waterValve[0], 1.35, NODES.waterValve[2]],
        state.safetyAlertActive ? "WATER SHUT 💧" : "WATER VALVE ✓",
        state.safetyAlertActive ? "rgba(220, 38, 38, 0.92)" : "rgba(2, 132, 199, 0.86)", "#bae6fd");
    }
    if (state.energyMeterEnabled) {
      drawBadge([NODES.energyActive[0], NODES.energyActive[1] + 0.5, NODES.energyActive[2]],
        "ENERGY METER ⚡", "rgba(22, 163, 74, 0.86)", "#bbf7d0");
    }
    if (state.elderlyCareEnabled && activeRooms.some((r) => r.id === "bedroom1")) {
      drawBadge([NODES.sosButton[0], 1.15, NODES.sosButton[2]],
        "SOS CALL 🆘", "rgba(225, 29, 72, 0.90)", "#fecdd3", "sos");
    }
    if (hasOutdoorYard()) {
      if (state.gateGarageEnabled) {
        drawBadge([-4.5, 1.75, 10.35],
          state.gateOpenTarget > 0.5 ? "GATE OPEN 🚗" : "GATE CLOSED 🚗",
          "rgba(51, 65, 85, 0.90)", "#fde68a", "gate");
      }
      if (state.solarBatteryEnabled) {
        drawBadge([6.5, 2.02, 6.1], "SOLAR + BATTERY ☀️", "rgba(5, 150, 105, 0.88)", "#a7f3d0");
      }
      if (state.evChargerEnabled) {
        drawBadge([NODES.evCharger[0], 1.85, NODES.evCharger[2]], "EV CHARGER ⚡", "rgba(14, 165, 233, 0.88)", "#bae6fd");
      }
      if (state.poolAutomationEnabled) {
        drawBadge([1.3, 0.65, 8.0], "POOL 28°C 🏊", "rgba(6, 182, 212, 0.86)", "#cffafe");
      }
      if (state.gardenIrrigationEnabled) {
        drawBadge([5.8, 0.95, 8.6], "IRRIGATION 🌱", "rgba(21, 128, 61, 0.88)", "#bbf7d0");
      }
    }
    for (let i = 0; i < state.camerasCount; i++) {
      const spot = CAMERA_SPOTS[i];
      if (spot && spot.activePos) {
        drawBadge([spot.activePos[0], spot.activePos[1] + 0.28, spot.activePos[2]],
          `CAM0${i + 1}`, state.securityArmed ? "rgba(220, 38, 38, 0.88)" : "rgba(14, 165, 233, 0.85)", "#bae6fd");
      }
    }

    // 9. Top Status Banner Overlay
    let banner = tr("hudServerOn", "HOME SERVER: ONLINE • 12ms LOCAL LAN");
    let bgCol = "rgba(12, 10, 9, 0.80)";
    let borderCol = "rgba(251, 191, 36, 0.48)";
    let txtCol = "#fde68a";

    if (!state.serverOnline) {
      banner = tr("hudServerOff", "HOME SERVER: OFF • DEFITER MANUAL FAIL-SAFE ACTIVE");
      bgCol = "rgba(127, 29, 29, 0.90)";
      borderCol = "rgba(248, 113, 113, 0.85)";
      txtCol = "#fecaca";
    } else if (state.safetyAlertActive) {
      banner = tr("hudSafetyBanner", "KITCHEN SAFETY ALERT • SHUTOFF VALVES CLOSED");
      bgCol = "rgba(153, 27, 27, 0.92)";
      borderCol = "rgba(252, 165, 165, 0.9)";
      txtCol = "#fee2e2";
    } else if (state.securityArmed) {
      banner = tr("hudArmedBanner", "SECURITY ARMED • SENSORS & CAMERAS MONITORING");
      bgCol = "rgba(30, 41, 59, 0.90)";
      borderCol = "rgba(248, 113, 113, 0.72)";
      txtCol = "#fca5a5";
    }

    ctx.font = `700 ${Math.round(10 * dpr)}px 'Cairo', 'Plus Jakarta Sans', sans-serif`;
    const bw = ctx.measureText(banner).width + 24 * dpr;
    ctx.fillStyle = bgCol;
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath();
    drawRoundRect(ctx, 12 * dpr, 12 * dpr, bw, 24 * dpr, 12 * dpr);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = txtCol;
    if ("direction" in ctx) ctx.direction = isAr() ? "rtl" : "ltr";
    ctx.textAlign = isAr() ? "right" : "left";
    ctx.fillText(banner, isAr() ? (12 * dpr + bw - 12 * dpr) : (24 * dpr), 24 * dpr);
  }

  /* ==========================================================================
     7. STRUCTURED PROPOSAL / HARDWARE SUMMARY (BOM) & QUOTE PRE-FILL
     ========================================================================== */
  function buildSummaryText() {
    const selected = [];
    const addIf = (cond, label) => { if (cond) selected.push(label); };
    addIf(state.defiterEnabled, "2-Way Defiter Fail-Safe Physical Wall Switches");
    addIf(state.rgbLightingEnabled, "RGB / Circadian Tunable Ambient Lighting & Dimming");
    addIf(state.motionSensorsEnabled, "Motion / Presence & Night-Path Lighting Sensors");
    addIf(state.curtainsEnabled, "Motorized Smart Curtains & Sunlight/Scene Shading");
    addIf(state.acEnabled, "Smart AC / HVAC Integration & Temp/Humidity/CO2 Monitoring");
    addIf(state.audioEnabled, "Multi-Room Audio & Home Cinema Integration");
    addIf(state.smartTvEnabled, "Smart TV Dashboard & Compatible Smart Appliances");
    addIf(state.smartBathroomEnabled, "Smart Bathroom (Mirror, Humidity Exhaust & Heated Floor)");
    addIf(state.smartLockEnabled, "Biometric Smart Door Lock & Video Doorbell");
    addIf(state.contactSensorsEnabled, "Door/Window Contact & Perimeter Security Sensors");
    addIf(state.gateGarageEnabled, "Automatic Main Gate & Smart Garage Access");
    addIf(state.fireGasSafetyEnabled, "Fire, Smoke & Gas Leak Detection + Certified Shutoff Valve");
    addIf(state.waterLeakEnabled, "Water-Leak Sensors & Automatic Main Water Shutoff Valve");
    addIf(state.elderlyCareEnabled, "Elderly Care & Accessibility (SOS Call & Night-Path Routines)");
    addIf(state.energyMeterEnabled, "Whole-Home Smart Energy Meter & Priority Load Management");
    addIf(state.solarBatteryEnabled, "Solar Inverter & Battery Storage Monitoring");
    addIf(state.evChargerEnabled, "EV Charger Load Coordination");
    addIf(state.gardenIrrigationEnabled, "Smart Garden Irrigation, Soil Sensors & Outdoor Lighting");
    addIf(state.poolAutomationEnabled, "Swimming Pool Temperature & Pump Automation");
    addIf(state.wallTabletEnabled, "Flush Wall-Mounted Control Tablet & 3D Digital Twin");
    addIf(state.alexaEnabled, "Voice Control (Amazon Alexa / AI Home Assistant)");

    const roomNames = activeRooms.map((r) => `${r.nameEn} (${r.relayCount} relays)`).join(", ");
    return [
      "Custom U3 Smart 3D Configurator Proposal Request:",
      `- Property Type: ${state.propertyType.toUpperCase()}`,
      `- Architecture Preference: ${state.architecture.toUpperCase()}`,
      `- Selected Rooms / Zones (${activeRooms.length}): ${roomNames}`,
      `- Total Lighting Switches / Relays: ${state.switchesCount}`,
      `- CCTV Security Cameras: ${state.camerasCount}`,
      `- Selected Solutions (${selected.length}):`,
      ...selected.map((s) => `  * ${s}`),
      "(Subject to on-site technical survey, wiring check, and equipment compatibility confirmation.)",
    ].join("\n");
  }

  function buildStructuredPlan() {
    const outdoor = [];
    const addOut = (cond, key, nameEn, nameAr) => { if (cond) outdoor.push({ key, nameEn, nameAr }); };
    addOut(state.gardenIrrigationEnabled, "garden", "Garden & Irrigation", "الحديقة والري");
    addOut(state.poolAutomationEnabled, "pool", "Swimming Pool", "حمام السباحة");
    addOut(state.gateGarageEnabled, "gate", "Main Gate & Garage", "البوابة والجراج");
    addOut(state.solarBatteryEnabled, "solar", "Solar & Battery", "الطاقة الشمسية والبطاريات");
    addOut(state.evChargerEnabled, "ev", "EV Charger", "شاحن السيارة EV");

    const modules = [];
    const addMod = (cond, key, nameEn, nameAr) => { if (cond) modules.push({ key, nameEn, nameAr }); };
    addMod(state.defiterEnabled, "defiter", "2-Way Defiter Wall Switches", "مفاتيح ديفيتير الآمنة (2-Way)");
    addMod(state.rgbLightingEnabled, "rgb", "RGB / Circadian Ambient Lighting", "إضاءة RGB ومتكيفة (CCT)");
    addMod(state.motionSensorsEnabled, "motion", "Motion & Night-Path Sensors", "حساسات الحركة والمسار الليلي");
    addMod(state.curtainsEnabled, "curtains", "Motorized Smart Curtains & Blinds", "ستائر كهربائية ذكية");
    addMod(state.acEnabled, "ac", "Smart AC / HVAC & Air Quality", "التكييف الذكي وجودة الهواء");
    addMod(state.audioEnabled, "audio", "Multi-Room Audio & Home Cinema", "صوتيات موزعة والسينما المنزلية");
    addMod(state.smartTvEnabled, "tv", "Smart TV & Compatible Appliances", "الشاشة الذكية والأجهزة المنزلية");
    addMod(state.smartBathroomEnabled, "bathroom", "Smart Bathroom Automation", "أتمتة الحمام الذكي");
    addMod(state.smartLockEnabled, "lock", "Biometric Smart Lock & Video Doorbell", "قفل البصمة وإنتركم الفيديو");
    addMod(state.contactSensorsEnabled, "contacts", "Door/Window Contact & Perimeter Sensors", "حساسات الأبواب والنوافذ والمحيط");
    addMod(state.fireGasSafetyEnabled, "firegas", "Fire, Smoke & Gas Safety (+ Shutoff Valve)", "حماية الحريق والغاز ومحبس الأمان");
    addMod(state.waterLeakEnabled, "waterleak", "Water-Leak Sensors & Auto Water Shutoff", "حساسات تسرب ومحبس المياه");
    addMod(state.elderlyCareEnabled, "elderly", "Elderly Care & Accessibility Kit", "رعاية كبار السن وزر SOS");
    addMod(state.energyMeterEnabled, "energy", "Whole-Home Energy Meter & Load Management", "عداد الطاقة وإدارة الأحمال");
    addMod(state.wallTabletEnabled, "tablet", "Wall-Mounted Control Tablet & 3D Twin", "تابلت تحكم جداري وتوأم رقمي");
    addMod(state.alexaEnabled, "alexa", "Voice Control & AI Assistant (Alexa)", "التحكم الصوتي والمساعد الذكي");

    return {
      propertyType: state.propertyType,
      architecture: state.architecture,
      switchesCount: state.switchesCount,
      camerasCount: state.camerasCount,
      rooms: activeRooms.map((r) => ({
        id: r.id,
        nameEn: r.nameEn,
        nameAr: r.nameAr,
        relays: r.relayCount,
      })),
      outdoor,
      modules,
      plan: buildSummaryText(),
      ts: Date.now(),
    };
  }

  function persistStructuredPlan(serviceParam) {
    try {
      const payload = buildStructuredPlan();
      if (serviceParam) payload.service = serviceParam;
      const serialized = JSON.stringify(payload);
      sessionStorage.setItem("u3_planner_plan", serialized);
      localStorage.setItem("u3_planner_plan", serialized);
    } catch (_) {}
  }

  function renderBOM() {
    const grid = document.getElementById("plannerBomGrid");
    if (!grid) return;

    const tagReady = { cls: "ready", text: tr("tagReady", "Ready to Install") };
    const tagInteg = { cls: "integration", text: tr("tagIntegration", "Integration") };
    const tagSurvey = { cls: "survey", text: tr("tagSurvey", "Site Survey") };

    const acCount = state.acEnabled ? Math.max(1, Math.min(4, Math.ceil(state.roomsCount / 2))) : 0;
    const curtainCount = state.curtainsEnabled ? Math.max(1, curtainAnchors.length) : 0;

    const items = [
      { qty: "1×", label: tr("bomServer", "Local Home Assistant Server (100% Cloud-Free)"), tag: tagReady },
      {
        qty: `${state.roomsCount}×`,
        label: state.architecture === "wired"
          ? tr("bomWiredNodes", "Wired KNX / DALI / RS485 Room Actuator Channels")
          : tr("bomEspNodes", "ESP32-C3 Mini + Solid-State Relay (SSR) Room Boxes"),
        tag: state.architecture === "wired" ? tagSurvey : tagReady,
      },
      { qty: `${state.switchesCount}`, label: tr("bomChannels", "Independent 220V Smart Lighting Channels"), tag: tagReady },
    ];

    if (state.defiterEnabled) items.push({ qty: `${state.roomsCount}×`, label: tr("bomDefiter", "2-Way Defiter (SPDT) Fail-Safe Physical Wall Switches"), tag: tagReady });
    if (state.rgbLightingEnabled) items.push({ qty: `${Math.min(4, state.roomsCount)}×`, label: tr("bomRgb", "RGB / Circadian Tunable Cove Lighting & Dimming Zones"), tag: tagReady });
    if (state.motionSensorsEnabled) items.push({ qty: `${state.roomsCount}×`, label: tr("bomMotion", "Motion / Presence & Night-Path Lighting Sensors"), tag: tagReady });
    if (state.curtainsEnabled && curtainCount > 0) items.push({ qty: `${curtainCount}×`, label: tr("bomCurtains", "Motorized Smart Curtain & Blind Track Controllers"), tag: tagReady });
    if (state.acEnabled) items.push({ qty: `${acCount}×`, label: tr("bomAc", "Smart AC / HVAC Controllers + Temp/Humidity/CO2 Sensors"), tag: tagInteg });
    if (state.audioEnabled) items.push({ qty: `${Math.min(4, state.roomsCount)}×`, label: tr("bomAudio", "Multi-Room Ceiling Audio & Home Cinema Zones"), tag: tagInteg });
    if (state.smartTvEnabled) items.push({ qty: "1×", label: tr("bomTv", "Smart TV Dashboard & Compatible Smart Appliances Bridge"), tag: tagInteg });
    if (state.smartBathroomEnabled) items.push({ qty: "1×", label: tr("bomBathroom", "Smart Bathroom Package (Mirror, Humidity Exhaust & Floor Heat)"), tag: tagSurvey });
    if (state.smartLockEnabled) items.push({ qty: "1×", label: tr("bomLock", "Biometric Smart Door Lock & Video Doorbell"), tag: tagReady });
    if (state.camerasCount > 0) items.push({ qty: `${state.camerasCount}×`, label: tr("bomCameras", "HD Local Security Cameras (NVR + TV Live View)"), tag: tagReady });
    if (state.contactSensorsEnabled) items.push({ qty: `${Math.max(3, state.roomsCount)}×`, label: tr("bomContacts", "Door/Window Contact & Perimeter Security Sensors"), tag: tagReady });
    if (state.gateGarageEnabled) items.push({ qty: "1×", label: tr("bomGate", "Automatic Main Gate & Smart Garage Access Controller"), tag: tagSurvey });
    if (state.fireGasSafetyEnabled) items.push({ qty: "1×", label: tr("bomFireGas", "Certified Smoke/Gas Leak Detectors + Shutoff Valve Integration"), tag: tagSurvey });
    if (state.waterLeakEnabled) items.push({ qty: "2×", label: tr("bomWaterLeak", "Water-Leak Sensors + Automatic Main Water Shutoff Valve"), tag: tagReady });
    if (state.elderlyCareEnabled) items.push({ qty: "1×", label: tr("bomElderly", "Elderly Care Accessibility Kit (SOS Call & Night-Path Routines)"), tag: tagReady });
    if (state.energyMeterEnabled) items.push({ qty: "1×", label: tr("bomEnergy", "Whole-Home Smart Energy Meter & Priority Load Management"), tag: tagSurvey });
    if (state.solarBatteryEnabled) items.push({ qty: "1×", label: tr("bomSolar", "Solar Inverter & Battery Storage Monitoring Integration"), tag: tagInteg });
    if (state.evChargerEnabled) items.push({ qty: "1×", label: tr("bomEv", "EV Charger Load Coordination Integration"), tag: tagInteg });
    if (state.gardenIrrigationEnabled) items.push({ qty: "1×", label: tr("bomGarden", "Smart Garden Irrigation, Soil Sensors & Outdoor Lighting"), tag: tagSurvey });
    if (state.poolAutomationEnabled) items.push({ qty: "1×", label: tr("bomPool", "Swimming Pool Temperature & Pump Automation"), tag: tagSurvey });
    if (state.wallTabletEnabled) items.push({ qty: "1×", label: tr("bomTablet", "Flush Wall-Mounted Home Control Tablet & Digital Twin"), tag: tagReady });
    if (state.alexaEnabled) items.push({ qty: "1×", label: tr("bomAlexa", "Voice Control & AI Home Assistant Node (Alexa / Local)"), tag: tagInteg });

    const esc = window.esc || ((s) => String(s ?? ""));
    grid.innerHTML = items.map((it) => `
      <div class="bom-item">
        <div class="bom-qty">${esc(it.qty)}</div>
        <div class="bom-label">
          ${esc(it.label)}
          <span class="planner-badge-tag ${esc(it.tag.cls)}">${esc(it.tag.text)}</span>
        </div>
      </div>
    `).join("");

    persistStructuredPlan();

    const quoteBtn = document.getElementById("plannerQuoteBtn");
    const bookBtn = document.getElementById("plannerBookBtn");
    if (quoteBtn) quoteBtn.setAttribute("href", "./contact.html?service=smart-home-implementation&from=planner");
    if (bookBtn) bookBtn.setAttribute("href", "./appointments.html?service=Smart%20Home%20Implementation&from=planner");
  }

  /* ==========================================================================
     8. BIND TABS, PRESETS, PROPERTY TYPES, SLIDERS, TOGGLES & SCENES
     ========================================================================== */
  function syncAllInputsFromState() {
    state.roomsCount = state.selectedRooms.length;
    const setSlider = (id, valId, v) => {
      const inp = document.getElementById(id);
      const disp = document.getElementById(valId);
      if (inp) inp.value = v;
      if (disp) disp.textContent = v;
    };
    const roomsDisp = document.getElementById("cfgRoomsVal");
    if (roomsDisp) roomsDisp.textContent = state.roomsCount;

    const outdoorCount = OUTDOOR_PROPS.filter((p) => !!state[p]).length;
    const outdoorDisp = document.getElementById("cfgOutdoorVal");
    if (outdoorDisp) outdoorDisp.textContent = outdoorCount;

    setSlider("cfgSwitches", "cfgSwitchesVal", state.switchesCount);
    setSlider("cfgCameras", "cfgCamerasVal", state.camerasCount);

    document.querySelectorAll("[data-room-id]").forEach((btn) => {
      const active = state.selectedRooms.includes(btn.dataset.roomId);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll("[data-outdoor-prop]").forEach((btn) => {
      const active = !!state[btn.dataset.outdoorProp];
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    TOGGLE_MAP.forEach(([id, prop]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.checked = !!state[prop];
      el.closest(".planner-toggle-card")?.classList.toggle("active", el.checked);
    });

    document.querySelectorAll("[data-property-type]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.propertyType === state.propertyType);
    });
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === state.preset);
    });
    document.querySelectorAll("[data-arch]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.arch === state.architecture);
    });
  }

  function bindControls() {
    // Category Tabs
    document.querySelectorAll(".planner-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        document.querySelectorAll(".planner-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".planner-tab-panel").forEach((p) => {
          p.classList.toggle("active", p.dataset.panel === target);
        });
      });
    });

    // Property Type Pills
    document.querySelectorAll("[data-property-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hadYard = hasOutdoorYard();
        state.propertyType = btn.dataset.propertyType;
        state.preset = "custom";
        if (state.propertyType === "villa") {
          state.selectedRooms = ["living", "dining", "kitchen", "corridor", "bedroom1", "bedroom2", "bathroom", "toilet"];
          state.gateGarageEnabled = true;
          state.gardenIrrigationEnabled = true;
          state.poolAutomationEnabled = true;
        } else if (state.propertyType === "apartment") {
          state.gateGarageEnabled = false;
          state.gardenIrrigationEnabled = false;
          state.poolAutomationEnabled = false;
          state.solarBatteryEnabled = false;
          state.evChargerEnabled = false;
        }
        syncAllInputsFromState();
        if (hadYard !== hasOutdoorYard()) updateIdealZoom();
        rebuildScene();
      });
    });

    // Commercial Package Presets (Configurable Starting Points)
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pKey = btn.dataset.preset;
        state.preset = pKey;
        if (PRESETS[pKey]) {
          Object.assign(state, PRESETS[pKey]);
          state.selectedRooms = [...PRESETS[pKey].selectedRooms];
        }
        syncAllInputsFromState();
        updateIdealZoom();
        rebuildScene();
      });
    });

    // Architecture Preference Pills
    document.querySelectorAll("[data-arch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.architecture = btn.dataset.arch;
        syncAllInputsFromState();
        rebuildScene();
      });
    });

    // Individual Indoor Room Toggle Buttons
    document.querySelectorAll("[data-room-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rid = btn.dataset.roomId;
        const idx = state.selectedRooms.indexOf(rid);
        if (idx >= 0) {
          if (state.selectedRooms.length <= 1) {
            if (typeof window.showToast === "function") {
              window.showToast(tr("minRoomWarn", "At least 1 indoor room must remain selected."), "warning");
            }
            return;
          }
          state.selectedRooms.splice(idx, 1);
        } else {
          state.selectedRooms.push(rid);
        }
        state.roomsCount = state.selectedRooms.length;
        state.preset = "custom";
        if (state.switchesCount < state.roomsCount) state.switchesCount = state.roomsCount;
        syncAllInputsFromState();
        updateIdealZoom();
        rebuildScene();
      });
    });

    // Individual Outdoor Zone Toggle Buttons (Garden, Pool, Gate, Solar, EV)
    document.querySelectorAll("[data-outdoor-prop]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prop = btn.dataset.outdoorProp;
        const hadYard = hasOutdoorYard();
        state[prop] = !state[prop];
        state.preset = "custom";
        syncAllInputsFromState();
        if (hadYard !== hasOutdoorYard()) updateIdealZoom();
        rebuildScene();
      });
    });

    // Sliders (Switches & Cameras)
    const switchesInput = document.getElementById("cfgSwitches");
    const camerasInput = document.getElementById("cfgCameras");

    switchesInput?.addEventListener("input", () => {
      state.switchesCount = Math.max(state.roomsCount, parseInt(switchesInput.value, 10) || 4);
      state.preset = "custom";
      syncAllInputsFromState();
      rebuildScene();
    });

    camerasInput?.addEventListener("input", () => {
      state.camerasCount = parseInt(camerasInput.value, 10) || 0;
      state.preset = "custom";
      syncAllInputsFromState();
      rebuildScene();
    });

    // All 21 Solution Toggles
    TOGGLE_MAP.forEach(([id, prop]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        const hadYard = hasOutdoorYard();
        state[prop] = el.checked;
        state.preset = "custom";
        syncAllInputsFromState();
        if (hadYard !== hasOutdoorYard()) updateIdealZoom();
        rebuildScene();
      });
    });

    // Live Integrated Scene Buttons
    document.querySelectorAll(".planner-scene-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyScene(btn.dataset.scene, false);
      });
    });

    // Toolbar Buttons
    document.getElementById("plannerServerBtn")?.addEventListener("click", () => {
      state.serverOnline = !state.serverOnline;
      rebuildScene();
      syncToolbarState();
    });

    document.getElementById("plannerLightsBtn")?.addEventListener("click", () => {
      const anyOff = activeRooms.some((r) => !roomLightsOn[r.id]);
      if (!state.serverOnline) {
        if (typeof window.showToast === "function") {
          window.showToast(tr("hudSmartOffWarn", "Server is OFF — click the glowing SW wall switches to test 2-Way Defiter fail-safe!"), "warning");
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
      camTarget.pitch = 0.74;
      updateIdealZoom();
    });

    // Reliable Quote & Consultation CTA navigation (saves structured 3D plan to storage + clean short URL)
    function bindPlannerCta(btnId, targetPage, serviceParam) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      const targetUrl = `./${targetPage}?service=${encodeURIComponent(serviceParam)}&from=planner`;
      btn.setAttribute("href", targetUrl);
      btn.addEventListener("click", (e) => {
        persistStructuredPlan(serviceParam);
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        window.location.href = targetUrl;
      });
    }
    bindPlannerCta("plannerQuoteBtn", "contact.html", "smart-home-implementation");
    bindPlannerCta("plannerBookBtn", "appointments.html", "Smart Home Implementation");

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
  syncAllInputsFromState();
  updateIdealZoom();
  rebuildScene();
  syncToolbarState();
  requestAnimationFrame(frame);
})();
