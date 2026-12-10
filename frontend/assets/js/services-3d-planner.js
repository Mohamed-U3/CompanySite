/**
 * U3 Smart — Multi-Floor Interactive 3D Smart Home Solutions Configurator
 * Pure WebGL1 + 2D Architectural HUD (zero external 3D dependencies).
 * Supports:
 *  - 4 Stacked Floors: B1 Underground/Basement, GF Ground Floor, 1F First Floor, 2F Roof/Penthouse
 *  - 22 Built-in Rooms + up to 6 Custom Annex Rooms (28 total rooms!)
 *  - 4–120 Independent Lighting Relays & Dynamic Fixtures
 *  - 0–12 CCTV Security Cameras, Perimeter Sirens/Beams & Underground Sump/CO Safety
 *  - Custom Smart Feature Adder (clients can add ANY smart feature and see it live in 3D & BOM)
 *  - Default 3D Demo Showcase vs. Live Custom Client 3D Test Mode ("Test My Setup in 3D")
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
     1. MULTI-FLOOR CATALOG (B1 BASEMENT, GF GROUND, 1F FIRST, 2F ROOF)
     ========================================================================== */
  const FLOOR_ORDER = ["B1", "GF", "1F", "2F"];
  const FLOOR_META = {
    B1: { id: "B1", y: -2.85, nameEn: "Underground (B1)", nameAr: "البدروم (تحت الأرض B1)", shortEn: "B1 Basement", shortAr: "البدروم B1" },
    GF: { id: "GF", y: 0.0,   nameEn: "Ground Floor (GF)", nameAr: "الدور الأرضي (GF)", shortEn: "GF Ground", shortAr: "الأرضي GF" },
    "1F": { id: "1F", y: 2.95, nameEn: "First Floor (1F)", nameAr: "الدور الأول (1F)", shortEn: "1F First", shortAr: "الأول 1F" },
    "2F": { id: "2F", y: 5.90, nameEn: "Second Floor / Roof (2F)", nameAr: "الدور الثاني / الروف (2F)", shortEn: "2F Roof", shortAr: "الثاني 2F" },
  };

  function makeRoom(id, floor, nameEn, nameAr, bounds, floorColor, floorMat, weight, kind, officeEn, officeAr, hotelEn, hotelAr) {
    const cx = (bounds.x1 + bounds.x2) / 2;
    const cz = (bounds.z1 + bounds.z2) / 2;
    const y0 = FLOOR_META[floor].y;
    return {
      id, floor, nameEn, nameAr,
      officeEn: officeEn || nameEn, officeAr: officeAr || nameAr,
      hotelEn: hotelEn || nameEn, hotelAr: hotelAr || nameAr,
      bounds, floorColor, floorMat, weight, kind,
      lightPos: [cx, y0 + 2.36, cz],
      espPos: [bounds.x2 - 0.24, y0 + 1.92, bounds.z1 + 0.24],
      wallSwPos: [bounds.x1 + 0.20, y0 + 1.32, cz + 0.35],
      swIsX: true,
    };
  }

  const BUILTIN_ROOMS = [
    // --- B1: Underground / Basement ---
    makeRoom("b_garage", "B1", "Underground Garage", "جراج تحت الأرض", { x1: -7.8, z1: 0.4, x2: -1.4, z2: 5.4 }, [0.34, 0.36, 0.40], 2, 0.14, "garage"),
    makeRoom("b_cinema", "B1", "Basement Home Cinema", "سينما البدروم", { x1: -1.4, z1: 0.4, x2: 4.1, z2: 5.4 }, [0.32, 0.26, 0.34], 5, 0.14, "cinema"),
    makeRoom("b_tech", "B1", "Tech Server & Vault", "غرفة السيرفر والطاقة", { x1: 4.1, z1: 0.4, x2: 7.8, z2: 5.4 }, [0.28, 0.32, 0.38], 2, 0.08, "tech"),
    makeRoom("b_gym", "B1", "Underground Gym & Safe", "جيم البدروم والخزينة", { x1: -7.8, z1: -5.4, x2: 2.1, z2: -1.3 }, [0.38, 0.36, 0.34], 1, 0.12, "gym"),

    // --- GF: Ground Floor (8 core zones) ---
    makeRoom("living", "GF", "Living Room", "غرفة المعيشة", { x1: -7.8, z1: 0.4, x2: -1.4, z2: 5.4 }, [0.64, 0.50, 0.36], 1, 0.25, "living", "Main Conference", "قاعة الاجتماعات", "Suite Lounge", "صالة الجناح"),
    makeRoom("dining", "GF", "Dining Room", "غرفة السفرة", { x1: -1.4, z1: 0.4, x2: 4.1, z2: 5.4 }, [0.66, 0.52, 0.38], 1, 0.15, "dining", "Workstations", "مكاتب العمل", "Suite Dining", "منطقة الطعام"),
    makeRoom("kitchen", "GF", "Kitchen", "المطبخ", { x1: 4.1, z1: 0.4, x2: 7.8, z2: 5.4 }, [0.80, 0.81, 0.83], 2, 0.13, "kitchen", "Pantry & Coffee", "ركن الضيافة", "Kitchenette", "مطبخ الجناح"),
    makeRoom("corridor", "GF", "Corridor & Foyer", "الممر والمدخل", { x1: -7.8, z1: -1.3, x2: 7.8, z2: 0.4 }, [0.78, 0.77, 0.74], 2, 0.08, "corridor", "Reception Hall", "الاستقبال والممر", "Suite Entry", "مدخل الجناح"),
    makeRoom("bedroom1", "GF", "Master Bedroom", "النوم الرئيسية", { x1: -7.8, z1: -5.4, x2: -2.9, z2: -1.3 }, [0.61, 0.47, 0.34], 1, 0.16, "bedroom", "Executive Office", "مكتب المدير", "Master Suite", "الغرفة الملكية"),
    makeRoom("bedroom2", "GF", "Second Bedroom", "غرفة النوم 2", { x1: -2.9, z1: -5.4, x2: 2.1, z2: -1.3 }, [0.62, 0.48, 0.35], 1, 0.10, "bedroom", "Focus Room", "غرفة اجتماعات 2", "Guest Suite", "غرفة الضيوف"),
    makeRoom("bathroom", "GF", "Bathroom", "الحمام", { x1: 2.1, z1: -5.4, x2: 5.5, z2: -1.3 }, [0.76, 0.80, 0.84], 2, 0.09, "bath", "Restroom", "دورة المياه", "Spa Bathroom", "الحمام الذكي"),
    makeRoom("toilet", "GF", "Guest Toilet", "حمام الضيوف", { x1: 5.5, z1: -5.4, x2: 7.8, z2: -1.3 }, [0.78, 0.81, 0.84], 2, 0.04, "bath", "Utility Room", "غرفة الخدمات", "Powder Room", "حمام الضيوف"),

    // --- 1F: First Floor (6 upper rooms) ---
    makeRoom("f1_master", "1F", "Upper Master Suite", "جناح النوم الرئيسي (1F)", { x1: -7.8, z1: 0.4, x2: -1.4, z2: 5.4 }, [0.60, 0.46, 0.34], 1, 0.16, "bedroom"),
    makeRoom("f1_bed2", "1F", "Bedroom 3 (1F)", "غرفة نوم 3 (1F)", { x1: -1.4, z1: 0.4, x2: 4.1, z2: 5.4 }, [0.62, 0.49, 0.36], 1, 0.12, "bedroom"),
    makeRoom("f1_bed3", "1F", "Bedroom 4 (1F)", "غرفة نوم 4 (1F)", { x1: 4.1, z1: 0.4, x2: 7.8, z2: 5.4 }, [0.64, 0.50, 0.38], 1, 0.10, "bedroom"),
    makeRoom("f1_kids", "1F", "Kids / Study Room", "غرفة الأطفال والمذاكرة", { x1: -7.8, z1: -5.4, x2: -2.9, z2: -1.3 }, [0.66, 0.56, 0.42], 1, 0.11, "office"),
    makeRoom("f1_dressing", "1F", "Dressing & Closet", "غرفة الملابس", { x1: -2.9, z1: -5.4, x2: 2.1, z2: -1.3 }, [0.58, 0.46, 0.36], 1, 0.08, "dressing"),
    makeRoom("f1_bath", "1F", "Master Spa Bath (1F)", "حمام الجناح الرئيسي", { x1: 2.1, z1: -5.4, x2: 7.8, z2: -1.3 }, [0.76, 0.81, 0.85], 2, 0.09, "bath"),

    // --- 2F: Second Floor / Roof Penthouse (4 zones) ---
    makeRoom("f2_penthouse", "2F", "Penthouse Suite (2F)", "جناح البنتهاوس (2F)", { x1: -7.8, z1: 0.4, x2: -1.4, z2: 5.4 }, [0.62, 0.48, 0.36], 1, 0.15, "bedroom"),
    makeRoom("f2_lounge", "2F", "Rooftop Lounge & Terrace", "تراس ولاونج الروف", { x1: -1.4, z1: 0.4, x2: 7.8, z2: 5.4 }, [0.52, 0.50, 0.46], 2, 0.16, "lounge"),
    makeRoom("f2_office", "2F", "Panoramic Office / Gym", "مكتب بانورامي / جيم", { x1: -7.8, z1: -5.4, x2: 1.0, z2: -1.3 }, [0.64, 0.52, 0.38], 1, 0.12, "office"),
    makeRoom("f2_maid", "2F", "Service / Maid Suite", "غرفة الخدمات والضيافة", { x1: 1.0, z1: -5.4, x2: 7.8, z2: -1.3 }, [0.72, 0.72, 0.70], 2, 0.08, "bedroom"),
  ];

  // Up to 6 custom user-added annex room slots (placed cleanly outside east/west wings!)
  const ANNEX_SLOTS = [
    { x1: 7.8, z1: 0.4, x2: 11.4, z2: 5.4 },
    { x1: 7.8, z1: -5.4, x2: 11.4, z2: -1.3 },
    { x1: -11.4, z1: 0.4, x2: -7.8, z2: 5.4 },
    { x1: -11.4, z1: -5.4, x2: -7.8, z2: -1.3 },
    { x1: 7.8, z1: -1.3, x2: 11.4, z2: 0.4 },
    { x1: -11.4, z1: -1.3, x2: -7.8, z2: 0.4 },
  ];

  const DEFAULT_SNAPSHOT = {
    propertyType: "apartment",
    preset: "custom",
    architecture: "hybrid",
    enabledFloors: ["GF"],
    selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1"],
    customRooms: [],
    customFeatures: [],
    switchesCount: 20,
    camerasCount: 2,
    defiterEnabled: true,
    rgbLightingEnabled: true,
    motionSensorsEnabled: true,
    curtainsEnabled: true,
    acEnabled: true,
    audioEnabled: false,
    smartTvEnabled: true,
    smartBathroomEnabled: false,
    smartLockEnabled: true,
    contactSensorsEnabled: false,
    sirensEnabled: false,
    basementSafetyEnabled: false,
    gateGarageEnabled: false,
    fireGasSafetyEnabled: true,
    waterLeakEnabled: true,
    elderlyCareEnabled: false,
    energyMeterEnabled: false,
    solarBatteryEnabled: false,
    evChargerEnabled: false,
    gardenIrrigationEnabled: false,
    poolAutomationEnabled: false,
    wallTabletEnabled: true,
    alexaEnabled: true,
  };

  const state = {
    ...DEFAULT_SNAPSHOT,
    enabledFloors: [...DEFAULT_SNAPSHOT.enabledFloors],
    selectedRooms: [...DEFAULT_SNAPSHOT.selectedRooms],
    customRooms: [],
    customFeatures: [],
    roomsCount: 5,
    isCustomMode: false, // False = Default 3D Demo Showcase; True = Custom Client Setup
    viewFloor: "all",    // all | B1 | GF | 1F | 2F
    activeScene: "welcome",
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
      propertyType: "apartment", enabledFloors: ["GF"],
      selectedRooms: ["living", "kitchen", "corridor", "bedroom1"],
      switchesCount: 14, camerasCount: 0,
      defiterEnabled: true, rgbLightingEnabled: false, motionSensorsEnabled: false, curtainsEnabled: false,
      acEnabled: true, audioEnabled: false, smartTvEnabled: false, smartBathroomEnabled: false,
      smartLockEnabled: false, contactSensorsEnabled: false, sirensEnabled: false, basementSafetyEnabled: false,
      gateGarageEnabled: false, fireGasSafetyEnabled: false, waterLeakEnabled: false, elderlyCareEnabled: false,
      energyMeterEnabled: false, solarBatteryEnabled: false, evChargerEnabled: false,
      gardenIrrigationEnabled: false, poolAutomationEnabled: false, wallTabletEnabled: false, alexaEnabled: false,
    },
    comfort: {
      propertyType: "apartment", enabledFloors: ["GF"],
      selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1", "bathroom"],
      switchesCount: 28, camerasCount: 2,
      defiterEnabled: true, rgbLightingEnabled: true, motionSensorsEnabled: true, curtainsEnabled: true,
      acEnabled: true, audioEnabled: true, smartTvEnabled: true, smartBathroomEnabled: true,
      smartLockEnabled: true, contactSensorsEnabled: false, sirensEnabled: false, basementSafetyEnabled: false,
      gateGarageEnabled: false, fireGasSafetyEnabled: false, waterLeakEnabled: false, elderlyCareEnabled: false,
      energyMeterEnabled: false, solarBatteryEnabled: false, evChargerEnabled: false,
      gardenIrrigationEnabled: false, poolAutomationEnabled: false, wallTabletEnabled: true, alexaEnabled: true,
    },
    security: {
      propertyType: "villa", enabledFloors: ["B1", "GF", "1F"],
      selectedRooms: ["b_garage", "b_tech", "living", "dining", "kitchen", "corridor", "bedroom1", "f1_master", "f1_bed2", "f1_bath"],
      switchesCount: 44, camerasCount: 8,
      defiterEnabled: true, rgbLightingEnabled: false, motionSensorsEnabled: true, curtainsEnabled: false,
      acEnabled: false, audioEnabled: false, smartTvEnabled: true, smartBathroomEnabled: false,
      smartLockEnabled: true, contactSensorsEnabled: true, sirensEnabled: true, basementSafetyEnabled: true,
      gateGarageEnabled: true, fireGasSafetyEnabled: true, waterLeakEnabled: true, elderlyCareEnabled: true,
      energyMeterEnabled: false, solarBatteryEnabled: false, evChargerEnabled: false,
      gardenIrrigationEnabled: false, poolAutomationEnabled: false, wallTabletEnabled: true, alexaEnabled: false,
    },
    energy: {
      propertyType: "villa", enabledFloors: ["GF", "1F"],
      selectedRooms: ["living", "dining", "kitchen", "corridor", "bedroom1", "bathroom", "f1_master", "f1_bed2", "f1_bath"],
      switchesCount: 38, camerasCount: 4,
      defiterEnabled: true, rgbLightingEnabled: false, motionSensorsEnabled: true, curtainsEnabled: true,
      acEnabled: true, audioEnabled: false, smartTvEnabled: false, smartBathroomEnabled: false,
      smartLockEnabled: true, contactSensorsEnabled: true, sirensEnabled: false, basementSafetyEnabled: false,
      gateGarageEnabled: false, fireGasSafetyEnabled: false, waterLeakEnabled: true, elderlyCareEnabled: false,
      energyMeterEnabled: true, solarBatteryEnabled: true, evChargerEnabled: true,
      gardenIrrigationEnabled: true, poolAutomationEnabled: false, wallTabletEnabled: true, alexaEnabled: false,
    },
    premium: {
      propertyType: "villa", enabledFloors: ["B1", "GF", "1F", "2F"],
      selectedRooms: [
        "b_garage", "b_cinema", "b_tech", "b_gym",
        "living", "dining", "kitchen", "corridor", "bedroom1", "bedroom2", "bathroom", "toilet",
        "f1_master", "f1_bed2", "f1_bed3", "f1_kids", "f1_dressing", "f1_bath",
        "f2_penthouse", "f2_lounge", "f2_office", "f2_maid",
      ],
      switchesCount: 96, camerasCount: 10,
      defiterEnabled: true, rgbLightingEnabled: true, motionSensorsEnabled: true, curtainsEnabled: true,
      acEnabled: true, audioEnabled: true, smartTvEnabled: true, smartBathroomEnabled: true,
      smartLockEnabled: true, contactSensorsEnabled: true, sirensEnabled: true, basementSafetyEnabled: true,
      gateGarageEnabled: true, fireGasSafetyEnabled: true, waterLeakEnabled: true, elderlyCareEnabled: true,
      energyMeterEnabled: true, solarBatteryEnabled: true, evChargerEnabled: true,
      gardenIrrigationEnabled: true, poolAutomationEnabled: true, wallTabletEnabled: true, alexaEnabled: true,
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
    ["cfgSirens", "sirensEnabled"],
    ["cfgBasementSafety", "basementSafetyEnabled"],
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

  const OUTDOOR_PROPS = [
    "gardenIrrigationEnabled",
    "poolAutomationEnabled",
    "gateGarageEnabled",
    "solarBatteryEnabled",
    "evChargerEnabled",
  ];

  const NODES = {
    serverActive: [0.0, 1.75, -0.35],
    tvActive: [-7.62, 1.48, 2.9],
    alexaActive: [-7.18, 0.66, 1.55],
    tabletActive: [-1.52, 1.46, 1.95],
    lockActive: [7.68, 1.15, -0.45],
    energyActive: [-7.58, 1.55, -0.45],
    curtainActive: [-4.6, 2.52, 5.26],
    gasSensor: [5.95, 2.22, 0.68],
    waterValve: [7.52, 0.85, 1.55],
    gateCenter: [-4.5, 1.05, 10.35],
    evCharger: [-7.4, 1.2, 8.5],
    sosButton: [-6.45, 0.78, -4.65],
    sumpPos: [5.95, -2.55, 2.9],
    sirenPos: [-7.6, 2.48, 5.35],
  };

  let activeRooms = [];
  let visibleRooms = [];
  let activeCameras = [];
  let customFeatureNodes = [];
  let roomLightsOn = {};
  const smoothRoomGlow = new Float32Array(8);
  const pulses = [];
  const hitZones = [];
  let alexaSpeakingUntil = 0;
  let demoSequenceTimer = null;

  function hasOutdoorYard() {
    return OUTDOOR_PROPS.some((prop) => !!state[prop]);
  }

  function getRoomLabel(r) {
    if (state.propertyType === "office") return isAr() ? r.officeAr : r.officeEn;
    if (state.propertyType === "hotel") return isAr() ? r.hotelAr : r.hotelEn;
    return isAr() ? r.nameAr : r.nameEn;
  }

  function markCustomized() {
    state.isCustomMode = true;
    syncModePill();
  }

  function syncModePill() {
    const pill = document.getElementById("plannerModePill");
    if (!pill) return;
    pill.classList.toggle("custom-active", state.isCustomMode);
    pill.textContent = state.isCustomMode
      ? tr("modeCustomActive", "Live Custom 3D Setup")
      : tr("modeDefaultDemo", "Default 3D Demo Showcase");
  }

  /* ==========================================================================
     2. WEBGL1 ARCHITECTURAL SHADERS & PROCEDURAL MESHES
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
        baseCol = mix(baseCol, vec3(0.48, 0.74, 0.95), fresnel * 0.72);
        specStrength = 1.15;
      } else if (uMatType >= 4.5 && uMatType < 5.5) {
        float weave = sin(vWorldPos.x * 48.0) * sin(vWorldPos.z * 48.0) * 0.04;
        baseCol *= (0.96 + weave);
        specStrength = 0.06;
      } else if (uMatType >= 5.5) {
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.0);
        baseCol += vec3(0.24, 0.22, 0.18) * fresnel;
        specStrength = 1.15;
      }

      float hemi = N.y * 0.5 + 0.5;
      vec3 amb = mix(uAmbient * 0.68, uAmbient * 1.18, hemi);
      vec3 col = baseCol * amb + baseCol * uSunColor * max(dot(N, normalize(uSunDir)), 0.0);

      for (int i = 0; i < 8; i++) {
        vec4 b = uLightBox[i];
        float dx = max(max(b.x - vWorldPos.x, 0.0), vWorldPos.x - b.z);
        float dz = max(max(b.y - vWorldPos.z, 0.0), vWorldPos.z - b.w);
        float dy = abs(uLightPos[i].y - vWorldPos.y);
        float outDist = length(vec2(dx, dz)) + max(0.0, dy - 2.65) * 2.0;
        float wallMask = 1.0 - smoothstep(0.05, 1.35, outDist);
        if (wallMask > 0.01) {
          vec3 Lvec = uLightPos[i] - vWorldPos;
          float dist = length(Lvec);
          vec3 L = Lvec / max(dist, 0.001);
          float atten = 1.0 / (1.0 + 0.12 * dist + 0.052 * dist * dist);
          float diff = max(dot(N, L), 0.0) * 0.85 + 0.20;
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), uShininess) * specStrength;
          col += (baseCol * diff + vec3(spec)) * uLightCol[i] * atten * wallMask;
        }
      }

      col += emis;
      float camDist = length(uCamPos - vWorldPos);
      float fog = clamp((camDist - 42.0) / 56.0, 0.0, 0.45);
      vec3 fogCol = mix(vec3(0.02, 0.036, 0.075), vec3(0.11, 0.16, 0.25), clamp(uAmbient.r * 1.4, 0.0, 1.0));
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

  function buildCylinderMesh(segs = 16) {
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

  function buildSphereMesh(lat = 8, lon = 10) {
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

  const MESH = { box: buildCubeMesh(), cyl: buildCylinderMesh(16), sph: buildSphereMesh(8, 10) };

  function createDynTex(w, h) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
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
      c.fillStyle = state.safetyAlertActive ? "#dc2626" : (state.activeScene === "movie" ? "#6366f1" : "#0ea5e9");
      c.fillRect(0, 0, 256, 20);
      c.fillStyle = "#ffffff";
      c.font = "bold 9.5px sans-serif";
      c.fillText(
        state.safetyAlertActive ? "SAFETY ALERT • VALVES SHUT" : `U3 SMART • ${state.enabledFloors.length}F / ${activeRooms.length} ROOMS`,
        8, 13
      );

      const camSlots = Math.min(2, state.camerasCount);
      if (camSlots > 0) {
        for (let i = 0; i < camSlots; i++) {
          const x = camSlots === 1 ? 48 : 8 + i * 124;
          const w = camSlots === 1 ? 160 : 116;
          c.fillStyle = "#16243d";
          c.fillRect(x, 28, w, 62);
          c.strokeStyle = state.securityArmed ? "#f87171" : "#38bdf8";
          c.strokeRect(x, 28, w, 62);
          c.fillStyle = "#fff";
          c.font = "bold 9px monospace";
          c.fillText(`CAM0${i + 1} ${state.securityArmed ? "ARMED" : "LIVE"}`, x + 6, 40);
          c.fillStyle = "#38bdf8";
          c.beginPath(); c.arc(x + w / 2, 62, 12, 0, Math.PI * 2); c.fill();
        }
      } else {
        c.fillStyle = "#162033";
        c.fillRect(10, 28, 236, 62);
        c.fillStyle = "#fde68a";
        c.font = "bold 11px sans-serif";
        c.fillText(`${activeRooms.length} Rooms • ${state.switchesCount} Lights`, 24, 62);
      }

      activeRooms.slice(0, 4).forEach((r, i) => {
        const lit = !!roomLightsOn[r.id];
        c.fillStyle = lit ? "rgba(245,158,11,0.42)" : "#1e293b";
        c.fillRect(8 + i * 62, 98, 56, 36);
        c.fillStyle = lit ? "#fde68a" : "#94a3b8";
        c.font = "bold 8px sans-serif";
        c.fillText(r.nameEn.split(" ")[0].slice(0, 7), 12 + i * 62, 114);
        c.fillText(`${r.relayCount} LT`, 12 + i * 62, 127);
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
      c.fillText(`U3 TWIN • ${state.enabledFloors.length} FLOORS`, 8, 12);

      activeRooms.slice(0, 8).forEach((r, i) => {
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
     3. PARAMETRIC MULTI-FLOOR 3D SCENE BUILDER
     ========================================================================== */
  let staticObjs = [];
  let dynamicFixtures = [];
  let rgbStrips = [];
  let wallSwitchLEDs = [];
  let ceilingSpeakers = [];
  let curtainAnchors = [];
  let sirenBeacons = [];

  function addObj(mesh, x, y, z, w, h, d, color, emissive = [0,0,0], shininess = 32, matType = 0, tex = null) {
    staticObjs.push({ mesh, x, y, z, w, h, d, color, emissive, shininess, matType, tex });
  }
  const addBox = (x,y,z,w,h,d,c,e=[0,0,0],sh=28,m=0,tex=null) => addObj("box",x,y,z,w,h,d,c,e,sh,m,tex);
  const addCyl = (x,y,z,r,h,c,e=[0,0,0],sh=36,m=0) => addObj("cyl",x,y,z,r*2,h,r*2,c,e,sh,m);
  const addSph = (x,y,z,rx,ry,rz,c,e=[0,0,0],sh=36,m=0) => addObj("sph",x,y,z,rx*2,ry*2,rz*2,c,e,sh,m);

  function addWall(x1, z1, x2, z2, yBase = 0, h = 2.42, thick = 0.14, color = [0.86, 0.84, 0.80]) {
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const dx = Math.abs(x2 - x1), dz = Math.abs(z2 - z1);
    const w = dx >= dz ? Math.max(dx, thick) : thick;
    const d = dz > dx ? Math.max(dz, thick) : thick;
    addBox(cx, yBase + h / 2, cz, w, h, d, color, [0,0,0], 14, 0);
  }

  function addPlant(x, yBase, z, scale = 1.0) {
    addCyl(x, yBase + 0.20 * scale, z, 0.19 * scale, 0.40 * scale, [0.68, 0.56, 0.46], [0,0,0], 28, 3);
    addSph(x, yBase + 0.62 * scale, z, 0.23 * scale, 0.27 * scale, 0.23 * scale, [0.16, 0.44, 0.22], [0,0,0], 10, 5);
  }

  function addFixture(mesh, roomId, x, y, z, w, h, d, onColor) {
    dynamicFixtures.push({ mesh, roomId, x, y, z, w, h, d, onColor });
  }

  function addChandelier(roomId, x, y, z, radius) {
    addCyl(x, y + 0.16, z, 0.022, 0.30, [0.82, 0.68, 0.36], [0,0,0], 85, 6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      addFixture("sph", roomId, x + Math.cos(a)*radius, y - 0.04, z + Math.sin(a)*radius, 0.17, 0.17, 0.17, [1.65, 1.26, 0.62]);
    }
  }

  function addACUnit(x, y, z) {
    addBox(x, y, z, 1.12, 0.30, 0.24, [0.92, 0.94, 0.96], [0,0,0], 65, 0);
    addBox(x, y - 0.09, z + 0.125, 0.92, 0.04, 0.03, [0.2, 0.85, 1.0], [0.08, 0.55, 0.92], 90, 0);
  }

  function getAllCandidateRooms() {
    const customObjs = state.customRooms.map((cr, idx) => {
      const slot = ANNEX_SLOTS[idx % ANNEX_SLOTS.length];
      return makeRoom(
        cr.id, cr.floor, cr.name, cr.name,
        slot, [0.58, 0.52, 0.44], 1, 0.10, "custom"
      );
    });
    return [...BUILTIN_ROOMS, ...customObjs];
  }

  function distributeSwitches(rooms, totalSwitches) {
    const totalW = rooms.reduce((s, r) => s + r.weight, 0) || 1;
    let remaining = Math.max(rooms.length, totalSwitches);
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

  function rebuildFloorViewBar() {
    const mount = document.getElementById("plannerFloorBtns");
    if (!mount) return;
    const floors = FLOOR_ORDER.filter((f) => state.enabledFloors.includes(f));
    if (state.viewFloor !== "all" && !floors.includes(state.viewFloor)) {
      state.viewFloor = "all";
    }
    const esc = window.esc || ((s) => String(s ?? ""));
    const btns = [];
    if (floors.length > 1) {
      btns.push(`<button type="button" class="planner-floor-btn ${state.viewFloor === "all" ? "active" : ""}" data-view-floor="all">${esc(isAr() ? `كل الأدوار (${floors.length})` : `All Floors (${floors.length})`)}</button>`);
    }
    floors.forEach((f) => {
      const meta = FLOOR_META[f];
      const lbl = isAr() ? meta.shortAr : meta.shortEn;
      const isAct = state.viewFloor === f || (floors.length === 1 && state.viewFloor === "all");
      btns.push(`<button type="button" class="planner-floor-btn ${isAct ? "active" : ""}" data-view-floor="${esc(f)}">${esc(lbl)}</button>`);
    });
    mount.innerHTML = btns.join("");
    mount.querySelectorAll("[data-view-floor]").forEach((b) => {
      b.addEventListener("click", () => {
        state.viewFloor = b.dataset.viewFloor;
        rebuildScene();
        updateIdealCamera();
      });
    });
  }

  function rebuildScene() {
    staticObjs = [];
    dynamicFixtures = [];
    rgbStrips = [];
    wallSwitchLEDs = [];
    ceilingSpeakers = [];
    curtainAnchors = [];
    sirenBeacons = [];
    activeCameras = [];
    customFeatureNodes = [];

    if (!state.enabledFloors.length) state.enabledFloors = ["GF"];
    const allRooms = getAllCandidateRooms();
    activeRooms = allRooms.filter((r) => state.enabledFloors.includes(r.floor) && (state.selectedRooms.includes(r.id) || r.kind === "custom")).map((r) => ({ ...r }));

    if (!activeRooms.length) {
      const fallback = BUILTIN_ROOMS.find((r) => r.id === "living");
      state.enabledFloors = ["GF"];
      state.selectedRooms = ["living"];
      activeRooms = [{ ...fallback }];
    }

    state.roomsCount = activeRooms.length;
    if (state.switchesCount < state.roomsCount) state.switchesCount = state.roomsCount;
    distributeSwitches(activeRooms, state.switchesCount);

    activeRooms.forEach((r) => {
      if (typeof roomLightsOn[r.id] === "undefined") {
        roomLightsOn[r.id] = r.floor === "GF" || r.id.endsWith("master") || r.id === "b_cinema" || r.id === "f2_lounge";
      }
    });

    // Filter rooms visible in current floor view
    visibleRooms = state.viewFloor === "all"
      ? activeRooms
      : activeRooms.filter((r) => r.floor === state.viewFloor);
    if (!visibleRooms.length) visibleRooms = activeRooms;

    const showOutdoor = hasOutdoorYard() && (state.viewFloor === "all" || state.viewFloor === "GF");
    const visibleFloors = [...new Set(visibleRooms.map((r) => r.floor))];

    // Compute dynamic architectural slab bounds per visible floor
    let gMinX = 99, gMaxX = -99, gMinZ = 99, gMaxZ = -99, gMinY = 99, gMaxY = -99;

    visibleFloors.forEach((fl) => {
      const fRooms = visibleRooms.filter((r) => r.floor === fl);
      const y0 = FLOOR_META[fl].y;
      let minX = 99, maxX = -99, minZ = 99, maxZ = -99;
      fRooms.forEach((r) => {
        minX = Math.min(minX, r.bounds.x1);
        maxX = Math.max(maxX, r.bounds.x2);
        minZ = Math.min(minZ, r.bounds.z1);
        maxZ = Math.max(maxZ, r.bounds.z2);
      });
      if (fl === "GF" && showOutdoor) {
        minX = Math.min(minX, -7.8);
        maxX = Math.max(maxX, 7.8);
        maxZ = Math.max(maxZ, 10.5);
      }
      const pad = 0.6;
      const px = (minX + maxX) / 2, pz = (minZ + maxZ) / 2;
      const pw = (maxX - minX) + pad * 2, pd = (maxZ - minZ) + pad * 2;
      const slabCol = fl === "B1" ? [0.07, 0.09, 0.14] : [0.09, 0.12, 0.18];
      addBox(px, y0 - 0.18, pz, pw, 0.28, pd, slabCol, [0,0,0], 18, 0);

      // Subterranean earth-cut accent border around Underground B1 basement
      if (fl === "B1") {
        addBox(px, y0 - 0.34, pz, pw + 0.5, 0.08, pd + 0.5, [0.16, 0.12, 0.09], [0,0,0], 10, 2);
      }

      gMinX = Math.min(gMinX, minX); gMaxX = Math.max(gMaxX, maxX);
      gMinZ = Math.min(gMinZ, minZ); gMaxZ = Math.max(gMaxZ, maxZ);
      gMinY = Math.min(gMinY, y0);   gMaxY = Math.max(gMaxY, y0 + 2.4);
    });

    camTarget.tx = (gMinX + gMaxX) / 2;
    camTarget.tz = (gMinZ + gMaxZ) / 2;
    camTarget.ty = (gMinY + gMaxY) / 2 - 0.5;

    const hasVisRoom = (id) => visibleRooms.some((r) => r.id === id);

    // Draw vertical Smart Conduit / Riser Spine when 2+ floors are visible
    if (visibleFloors.length > 1) {
      const yBot = Math.min(...visibleFloors.map((f) => FLOOR_META[f].y));
      const yTop = Math.max(...visibleFloors.map((f) => FLOOR_META[f].y)) + 2.2;
      addBox(0.0, (yBot + yTop) / 2, -0.45, 0.22, yTop - yBot, 0.22, [0.10, 0.18, 0.30], [0.08, 0.52, 0.88], 90, 6);
    }

    // 1. Build Visible Rooms across Active Floors
    visibleRooms.forEach((r) => {
      const b = r.bounds;
      const y0 = FLOOR_META[r.floor].y;
      const cx = (b.x1 + b.x2) / 2, cz = (b.z1 + b.z2) / 2;
      const rw = b.x2 - b.x1, rd = b.z2 - b.z1;
      const wallCol = r.floor === "B1" ? [0.58, 0.62, 0.68] : [0.86, 0.84, 0.80];

      addBox(cx, y0 + 0.0, cz, rw - 0.04, 0.08, rd - 0.04, r.floorColor, [0,0,0], 44, r.floorMat);
      addWall(b.x1, b.z1, b.x2, b.z1, y0, 2.38, 0.13, wallCol);
      addWall(b.x1, b.z1, b.x1, b.z2, y0, 2.38, 0.13, wallCol);
      addWall(b.x2, b.z1, b.x2, b.z2, y0, 2.38, 0.13, wallCol);
      addWall(b.x1, b.z2, b.x2, b.z2, y0, 0.34, 0.11, [0.64, 0.70, 0.78]); // Cutaway glass sill

      // Per-Room ESP32-C3 / KNX Controller Box
      const [ex, ey, ez] = r.espPos;
      addBox(ex, ey, ez, 0.30, 0.22, 0.13, [0.10, 0.14, 0.22], [0,0,0], 70, 6);
      addBox(ex, ey + 0.04, ez + 0.07, 0.15, 0.045, 0.02,
        state.serverOnline ? [0.98, 0.55, 0.12] : [0.85, 0.18, 0.18],
        state.serverOnline ? [1.2, 0.55, 0.08] : [0.9, 0.12, 0.12], 90, 0);

      // 2-Way Defiter Physical Wall Switch Panel
      if (state.defiterEnabled) {
        const [sx, sy, sz] = r.wallSwPos;
        addBox(sx, sy, sz, 0.06, 0.24, 0.22, [0.92, 0.91, 0.88], [0,0,0], 85, 4);
        wallSwitchLEDs.push({ roomId: r.id, x: sx, y: sy, z: sz, isX: true });
      }

      // Door/Window Contact Sensors
      if (state.contactSensorsEnabled && (r.kind === "living" || r.kind === "dining" || r.kind === "bedroom" || r.kind === "garage")) {
        const cEm = state.securityArmed ? [1.15, 0.16, 0.16] : [0.12, 0.95, 0.55];
        addBox(cx, y0 + 0.40, b.z2, 0.46, 0.06, 0.08, [0.9, 0.92, 0.95], cEm, 90, 0);
      }

      // Motion & Night-Path Sensors
      if (state.motionSensorsEnabled) {
        addSph(b.x1 + 0.34, y0 + 2.28, b.z1 + 0.34, 0.085, 0.045, 0.085, [0.92, 0.94, 0.96], [0.12, 0.72, 1.0], 80, 0);
        if (r.kind === "corridor") {
          for (let sx = -6.0; sx <= 6.0; sx += 2.4) {
            addFixture("box", r.id, sx, y0 + 0.16, -1.20, 0.26, 0.06, 0.05, [1.1, 0.78, 0.28]);
          }
        }
      }

      // Multi-Room Ceiling Audio
      if (state.audioEnabled && (r.kind === "living" || r.kind === "dining" || r.kind === "cinema" || r.kind === "lounge" || r.id === "f1_master")) {
        const spkPos = [cx + rw * 0.22, y0 + 2.36, cz - rd * 0.20];
        addCyl(spkPos[0], spkPos[1], spkPos[2], 0.17, 0.04, [0.16, 0.18, 0.22], [0,0,0], 65, 6);
        ceilingSpeakers.push({ roomId: r.id, pos: spkPos });
      }

      // Dynamic Lighting Fixtures scaled to r.relayCount (supports up to 120 total lights!)
      const isCool = r.kind === "kitchen" || r.kind === "bath" || r.kind === "garage" || r.kind === "tech";
      const glowCol = isCool ? [1.18, 1.32, 1.50] : [1.45, 1.12, 0.58];

      if (r.kind === "living" || r.kind === "dining" || r.kind === "bedroom" || r.kind === "lounge") {
        addChandelier(r.id, cx, y0 + 2.12, cz, Math.min(rw, rd) * 0.11);
      } else {
        addFixture("cyl", r.id, cx, y0 + 2.34, cz, 0.42, 0.06, 0.42, glowCol);
      }

      if (state.rgbLightingEnabled && (r.kind === "living" || r.kind === "dining" || r.kind === "bedroom" || r.kind === "cinema" || r.kind === "lounge")) {
        rgbStrips.push({ roomId: r.id, x: cx, y: y0 + 2.32, z: b.z1 + 0.14, w: rw * 0.78, h: 0.06, d: 0.08 });
      } else if (r.relayCount >= 2) {
        addFixture("box", r.id, cx, y0 + 2.32, b.z1 + 0.15, rw * 0.72, 0.05, 0.08, glowCol);
      }

      const spots = Math.min(8, Math.max(0, r.relayCount - 2));
      for (let s = 0; s < spots; s++) {
        const angle = (s / Math.max(1, spots)) * Math.PI * 2 + 0.45;
        addFixture("cyl", r.id, cx + Math.cos(angle) * (rw * 0.28), y0 + 2.36, cz + Math.sin(angle) * (rd * 0.28), 0.20, 0.05, 0.20, glowCol);
      }

      // Motorized Smart Curtains
      if (state.curtainsEnabled && (r.kind === "living" || r.kind === "dining" || r.id === "bedroom1" || r.id === "f1_master" || r.id === "f2_penthouse")) {
        const trackZ = r.id === "bedroom1" ? b.z1 + 0.16 : b.z2 - 0.14;
        addBox(cx, y0 + 2.26, trackZ, rw - 0.5, 0.06, 0.08, [0.82, 0.70, 0.38], [0,0,0], 90, 6);
        curtainAnchors.push({ x1: b.x1 + 0.28, x2: b.x2 - 0.28, yBase: y0, z: trackZ, h: 1.96 });
      }

      // Room-type Architectural Furniture
      if (r.kind === "living") {
        addBox(cx, y0 + 0.05, cz, 3.6, 0.03, 2.7, [0.54, 0.50, 0.46], [0,0,0], 6, 5);
        addBox(cx + 1.4, y0 + 0.26, cz, 0.98, 0.42, 2.9, [0.30, 0.34, 0.42], [0,0,0], 8, 5);
        addBox(cx, y0 + 0.26, cz + 1.2, 2.1, 0.42, 0.92, [0.30, 0.34, 0.42], [0,0,0], 8, 5);
        addCyl(cx - 0.3, y0 + 0.32, cz, 0.58, 0.06, [0.90, 0.89, 0.87], [0,0,0], 78, 3);
        addPlant(b.x1 + 0.65, y0, b.z2 - 0.55);
        if (state.smartTvEnabled) {
          addBox(b.x1 + 0.18, y0 + 1.45, cz, 0.08, 1.15, 2.05, [0.05, 0.06, 0.08], [0,0,0], 85, 6);
          addBox(b.x1 + 0.24, y0 + 1.45, cz, 0.02, 1.04, 1.92, [1,1,1], [0,0,0], 90, 0, tvTex);
        }
        if (state.alexaEnabled) addCyl(b.x1 + 0.62, y0 + 0.62, b.z1 + 1.15, 0.14, 0.12, [0.16, 0.18, 0.22], [0,0,0], 45, 5);
        if (state.wallTabletEnabled) {
          addBox(b.x2 - 0.14, y0 + 1.46, cz - 0.9, 0.06, 0.42, 0.64, [0.08, 0.09, 0.12], [0,0,0], 85, 6);
          addBox(b.x2 - 0.175, y0 + 1.46, cz - 0.9, 0.02, 0.36, 0.56, [1,1,1], [0,0,0], 90, 0, tabletTex);
        }
        if (state.acEnabled) addACUnit(cx, y0 + 2.08, b.z1 + 0.18);
      } else if (r.kind === "kitchen") {
        addBox(cx, y0 + 0.44, b.z1 + 0.52, rw - 0.5, 0.88, 0.66, [0.22, 0.24, 0.28], [0,0,0], 42, 0);
        addBox(cx, y0 + 0.90, b.z1 + 0.52, rw - 0.46, 0.06, 0.70, [0.92, 0.91, 0.89], [0,0,0], 78, 3);
        addBox(cx, y0 + 0.44, cz + 0.3, 1.9, 0.88, 0.90, [0.24, 0.26, 0.30], [0,0,0], 42, 0);
        if (state.fireGasSafetyEnabled) {
          addCyl(cx, y0 + 2.22, b.z1 + 0.28, 0.14, 0.07, [0.94, 0.94, 0.96],
            state.safetyAlertActive ? [1.6, 0.15, 0.15] : [0.15, 0.9, 0.45], 80, 0);
          addBox(cx + 0.85, y0 + 1.25, b.z1 + 0.28, 0.22, 0.22, 0.18, [0.78, 0.16, 0.16],
            state.safetyAlertActive ? [1.3, 0.18, 0.12] : [0.22, 0.05, 0.05], 70, 6);
        }
        if (state.waterLeakEnabled) {
          addCyl(cx - 0.35, y0 + 0.07, b.z1 + 1.05, 0.12, 0.05, [0.15, 0.65, 0.95], [0.08, 0.55, 1.0], 85, 0);
          addBox(b.x2 - 0.28, y0 + 0.85, b.z1 + 1.15, 0.18, 0.24, 0.24, [0.12, 0.48, 0.85], [0.06, 0.35, 0.85], 75, 6);
        }
      } else if (r.kind === "bedroom") {
        addBox(cx, y0 + 0.30, cz - 0.35, Math.min(rw - 0.8, 2.1), 0.44, Math.min(rd - 1.0, 2.15), [0.88, 0.86, 0.82], [0,0,0], 8, 5);
        addBox(cx, y0 + 0.72, b.z1 + 0.22, Math.min(rw - 0.6, 2.3), 1.05, 0.14, [0.34, 0.28, 0.24], [0,0,0], 14, 5);
        if (state.acEnabled) addACUnit(cx, y0 + 2.08, b.z1 + 0.18);
        if (state.elderlyCareEnabled && r.id === "bedroom1") {
          addCyl(NODES.sosButton[0], y0 + 0.71, NODES.sosButton[2], 0.11, 0.05, [0.95, 0.2, 0.2], [1.2, 0.15, 0.15], 90, 0);
        }
      } else if (r.kind === "dining") {
        addBox(cx, y0 + 0.74, cz, 2.3, 0.08, 1.2, [0.90, 0.89, 0.87], [0,0,0], 75, 3);
      } else if (r.kind === "bath") {
        addBox(cx, y0 + 0.42, b.z1 + 0.42, Math.min(rw - 0.6, 1.6), 0.76, 0.56, [0.88, 0.89, 0.91], [0,0,0], 65, 3);
        const mGlow = state.smartBathroomEnabled ? [0.45, 0.88, 1.25] : [0.05, 0.08, 0.12];
        addBox(cx, y0 + 1.48, b.z1 + 0.14, Math.min(rw - 0.8, 1.25), 0.88, 0.05, [0.55, 0.76, 0.92], mGlow, 95, 4);
      } else if (r.kind === "garage") {
        // Underground Basement Garage: Parked EV + Automated Garage Door
        addBox(cx, y0 + 0.42, cz, 1.85, 0.52, 3.4, [0.18, 0.24, 0.34], [0,0,0], 88, 6);
        addBox(cx, y0 + 0.80, cz - 0.1, 1.5, 0.36, 1.75, [0.35, 0.58, 0.84], [0.05, 0.10, 0.18], 95, 4);
        addBox(b.x1 + 0.24, y0 + 1.18, cz, 0.22, 0.55, 0.34, [0.12, 0.16, 0.22], [0.10, 0.88, 1.2], 90, 6);
      } else if (r.kind === "cinema") {
        // Basement Home Cinema: Wide Projector Screen + Theater Seating
        addBox(cx, y0 + 1.38, b.z1 + 0.16, rw - 1.1, 1.45, 0.08, [0.08, 0.12, 0.22], [0.22, 0.42, 0.95], 90, 4);
        addBox(cx, y0 + 0.32, cz + 0.8, 3.2, 0.52, 0.92, [0.45, 0.14, 0.18], [0,0,0], 10, 5);
        addBox(cx, y0 + 0.32, cz - 0.35, 2.8, 0.46, 0.82, [0.45, 0.14, 0.18], [0,0,0], 10, 5);
      } else if (r.kind === "tech") {
        // Underground Tech Server Rack + Battery Backup + Sump Pump
        addBox(cx - 0.6, y0 + 0.95, b.z1 + 0.55, 0.85, 1.85, 0.68, [0.09, 0.13, 0.20], [0.06, 0.45, 0.72], 85, 6);
        addBox(cx + 0.65, y0 + 0.65, b.z1 + 0.55, 0.72, 1.25, 0.52, [0.16, 0.22, 0.26], [0.08, 0.78, 0.42], 80, 6);
        if (state.basementSafetyEnabled) {
          addCyl(cx, y0 + 0.24, cz + 0.7, 0.34, 0.42, [0.12, 0.52, 0.88], [0.10, 0.65, 1.2], 85, 6);
        }
      } else if (r.kind === "gym" || r.kind === "office") {
        addBox(cx - 1.2, y0 + 0.42, cz, 1.8, 0.76, 0.92, [0.24, 0.26, 0.32], [0,0,0], 45, 6);
        addBox(cx + 1.4, y0 + 0.52, b.z1 + 0.55, 0.78, 1.0, 0.72, [0.16, 0.18, 0.22], [0.08, 0.42, 0.32], 85, 6); // Vault safe / desk
      } else if (r.kind === "lounge") {
        // Rooftop Lounge & Pergola
        addBox(cx, y0 + 0.28, cz, 4.2, 0.38, 1.2, [0.85, 0.82, 0.76], [0,0,0], 10, 5);
        addBox(cx, y0 + 2.38, cz, rw - 0.8, 0.08, rd - 0.8, [0.28, 0.22, 0.16], [0,0,0], 35, 1); // Motorized pergola slats
        addPlant(b.x1 + 0.55, y0, b.z2 - 0.55, 1.2);
        addPlant(b.x2 - 0.55, y0, b.z2 - 0.55, 1.2);
      } else {
        // Custom annex or dressing room modern console
        addBox(cx, y0 + 0.42, cz, Math.min(rw - 0.9, 1.8), 0.75, Math.min(rd - 0.9, 1.1), [0.36, 0.34, 0.38], [0,0,0], 35, 1);
      }
    });

    // Fallback anchors for Server, TV, Alexa, Tablet, Lock, Energy, Curtains
    const primary = visibleRooms[0];
    const py0 = FLOOR_META[primary.floor].y;
    const pb = primary.bounds;
    const srvRoom = visibleRooms.find((r) => r.id === "b_tech" || r.id === "corridor") || primary;
    const srvY = FLOOR_META[srvRoom.floor].y;
    NODES.serverActive = [
      (srvRoom.bounds.x1 + srvRoom.bounds.x2) / 2,
      srvY + 1.72,
      (srvRoom.bounds.z1 + srvRoom.bounds.z2) / 2,
    ];
    addBox(NODES.serverActive[0], NODES.serverActive[1], NODES.serverActive[2], 0.42, 0.32, 0.20, [0.09, 0.13, 0.20], [0,0,0], 80, 6);
    addBox(NODES.serverActive[0], NODES.serverActive[1] + 0.05, NODES.serverActive[2] + 0.11, 0.24, 0.06, 0.02,
      state.serverOnline ? [0.12, 0.88, 0.55] : [0.95, 0.22, 0.22],
      state.serverOnline ? [0.15, 1.1, 0.65] : [1.0, 0.15, 0.15], 95, 0);

    const livRoom = visibleRooms.find((r) => r.id === "living");
    if (livRoom) {
      NODES.tvActive = [livRoom.bounds.x1 + 0.20, 1.45, (livRoom.bounds.z1 + livRoom.bounds.z2) / 2];
      NODES.alexaActive = [livRoom.bounds.x1 + 0.62, 0.66, livRoom.bounds.z1 + 1.15];
      NODES.tabletActive = [livRoom.bounds.x2 - 0.14, 1.46, (livRoom.bounds.z1 + livRoom.bounds.z2) / 2 - 0.9];
    } else {
      NODES.tvActive = [pb.x1 + 0.2, py0 + 1.45, (pb.z1 + pb.z2) / 2];
      NODES.alexaActive = [pb.x1 + 0.55, py0 + 0.66, pb.z1 + 0.65];
      NODES.tabletActive = [pb.x2 - 0.16, py0 + 1.45, (pb.z1 + pb.z2) / 2];
      if (state.alexaEnabled) addCyl(NODES.alexaActive[0], NODES.alexaActive[1] - 0.04, NODES.alexaActive[2], 0.14, 0.12, [0.16, 0.18, 0.22], [0,0,0], 45, 5);
    }

    NODES.curtainActive = curtainAnchors.length > 0
      ? [(curtainAnchors[0].x1 + curtainAnchors[0].x2) / 2, curtainAnchors[0].yBase + 2.48, curtainAnchors[0].z]
      : null;

    // Energy panel
    NODES.energyActive = [pb.x1 + 0.24, py0 + 1.52, pb.z1 + 0.8];
    if (state.energyMeterEnabled) {
      addBox(NODES.energyActive[0], NODES.energyActive[1], NODES.energyActive[2], 0.18, 0.58, 0.44, [0.14, 0.17, 0.22], [0,0,0], 78, 6);
      addBox(NODES.energyActive[0] + 0.10, NODES.energyActive[1] + 0.06, NODES.energyActive[2], 0.03, 0.20, 0.24, [0.12, 0.88, 0.55], [0.12, 1.0, 0.52], 95, 0);
    }

    // Entrance Biometric Smart Lock
    const lockRoom = visibleRooms.find((r) => r.id === "corridor") || primary;
    const ly0 = FLOOR_META[lockRoom.floor].y;
    NODES.lockActive = [lockRoom.bounds.x2 - 0.12, ly0 + 1.15, (lockRoom.bounds.z1 + lockRoom.bounds.z2) / 2];
    if (state.smartLockEnabled) {
      addBox(NODES.lockActive[0], ly0 + 1.05, NODES.lockActive[2], 0.14, 2.02, 0.88, [0.28, 0.21, 0.15], [0,0,0], 35, 1);
      addBox(NODES.lockActive[0] - 0.10, ly0 + 1.20, NODES.lockActive[2] + 0.22, 0.05, 0.22, 0.09,
        state.lockSecured ? [0.16, 0.92, 0.52] : [0.98, 0.72, 0.18],
        state.lockSecured ? [0.18, 1.15, 0.6] : [1.2, 0.8, 0.18], 95, 0);
    }

    // Perimeter Sirens & Security Beams
    if (state.sirensEnabled) {
      const topY = Math.max(...visibleFloors.map((f) => FLOOR_META[f].y)) + 2.42;
      const corners = [
        [gMinX + 0.2, topY, gMaxZ - 0.2],
        [gMaxX - 0.2, topY, gMaxZ - 0.2],
        [gMinX + 0.2, topY, gMinZ + 0.2],
        [gMaxX - 0.2, topY, gMinZ + 0.2],
      ];
      NODES.sirenPos = corners[0];
      corners.forEach((c) => {
        sirenBeacons.push(c);
        addCyl(c[0], c[1], c[2], 0.13, 0.18, [0.85, 0.18, 0.18], [0.25, 0.04, 0.04], 85, 6);
      });
    }

    // Dynamic CCTV Security Cameras (0 - 12 distributed across active visible rooms!)
    for (let i = 0; i < state.camerasCount; i++) {
      const r = visibleRooms[i % visibleRooms.length];
      const ry0 = FLOOR_META[r.floor].y;
      const cornerIdx = Math.floor(i / visibleRooms.length) % 4;
      const cxCam = (cornerIdx % 2 === 0) ? r.bounds.x1 + 0.28 : r.bounds.x2 - 0.28;
      const czCam = (cornerIdx < 2) ? r.bounds.z1 + 0.28 : r.bounds.z2 - 0.28;
      const p = [cxCam, ry0 + 2.28, czCam];
      activeCameras.push({ id: `CAM${String(i + 1).padStart(2, "0")}`, pos: p });
      addSph(p[0], p[1], p[2], 0.11, 0.09, 0.11, [0.92, 0.94, 0.96], [0.04, 0.10, 0.16], 85, 6);
      addSph(p[0], p[1] - 0.05, p[2], 0.045, 0.04, 0.045,
        state.securityArmed ? [1.0, 0.22, 0.22] : [0.12, 0.78, 1.0],
        state.securityArmed ? [1.3, 0.18, 0.18] : [0.18, 0.95, 1.4], 95, 0);
    }

    // Custom Smart Feature 3D Nodes (floating architectural hardware pucks linked to Server!)
    state.customFeatures.forEach((feat, idx) => {
      const r = visibleRooms[idx % visibleRooms.length];
      const ry0 = FLOOR_META[r.floor].y;
      const angle = (idx * 1.4) + 0.6;
      const fx = (r.bounds.x1 + r.bounds.x2) / 2 + Math.cos(angle) * 0.9;
      const fz = (r.bounds.z1 + r.bounds.z2) / 2 + Math.sin(angle) * 0.8;
      const pos = [fx, ry0 + 1.55, fz];
      customFeatureNodes.push({ name: feat, pos });
      addSph(pos[0], pos[1], pos[2], 0.14, 0.14, 0.14, [0.18, 0.92, 0.72], [0.15, 1.15, 0.88], 90, 6);
    });

    // Optional Outdoor Courtyard on Ground Floor (y = 0)
    if (showOutdoor) {
      addBox(0.0, -0.02, 7.9, 15.6, 0.08, 5.0, [0.26, 0.28, 0.32], [0,0,0], 30, 2);
      addWall(-7.8, 5.4, -7.8, 10.4, 0, 0.82, 0.16, [0.52, 0.50, 0.48]);
      addWall(7.8, 5.4, 7.8, 10.4, 0, 0.82, 0.16, [0.52, 0.50, 0.48]);
      addWall(-1.2, 10.4, 7.8, 10.4, 0, 0.82, 0.16, [0.52, 0.50, 0.48]);

      if (state.gateGarageEnabled || state.evChargerEnabled) {
        addBox(-4.5, 0.02, 7.9, 5.8, 0.05, 4.4, [0.22, 0.24, 0.28], [0,0,0], 24, 2);
        addBox(-4.5, 0.42, 7.7, 1.75, 0.48, 3.3, [0.18, 0.22, 0.30], [0,0,0], 88, 6);
        addBox(-4.5, 0.80, 7.55, 1.48, 0.36, 1.7, [0.35, 0.55, 0.78], [0.04, 0.08, 0.14], 95, 4);
        addBox(-7.55, 0.72, 10.35, 0.42, 1.44, 0.42, [0.46, 0.44, 0.42], [0,0,0], 30, 2);
        addBox(-1.45, 0.72, 10.35, 0.42, 1.44, 0.42, [0.46, 0.44, 0.42], [0,0,0], 30, 2);
      }
      if (state.evChargerEnabled) {
        addBox(NODES.evCharger[0], NODES.evCharger[1], NODES.evCharger[2], 0.24, 0.58, 0.38, [0.12, 0.15, 0.20], [0,0,0], 85, 6);
        addBox(NODES.evCharger[0] + 0.14, NODES.evCharger[1], NODES.evCharger[2], 0.04, 0.32, 0.16, [0.12, 0.90, 1.0], [0.15, 1.15, 1.5], 95, 0);
      }
      if (state.poolAutomationEnabled) {
        addBox(1.3, 0.05, 8.0, 4.4, 0.12, 3.6, [0.84, 0.82, 0.78], [0,0,0], 55, 3);
        addBox(1.3, 0.09, 8.0, 3.8, 0.08, 3.0, [0.06, 0.56, 0.78], [0.08, 0.52, 0.82], 95, 4);
      }
      if (state.gardenIrrigationEnabled) {
        addBox(5.75, 0.03, 7.9, 3.4, 0.08, 4.3, [0.14, 0.36, 0.18], [0,0,0], 8, 5);
        addPlant(4.65, 0, 6.5, 1.15);
        addPlant(6.95, 0, 6.4, 1.3);
        [4.35, 5.75, 7.15].forEach((bx) => {
          addCyl(bx, 0.28, 9.75, 0.07, 0.56, [0.18, 0.18, 0.20], [0,0,0], 70, 6);
          addCyl(bx, 0.54, 9.75, 0.075, 0.10, [1.0, 0.85, 0.45], [1.2, 0.85, 0.28], 90, 0);
        });
      }
      if (state.solarBatteryEnabled) {
        const solarY = state.enabledFloors.includes("2F") && state.viewFloor === "all" ? FLOOR_META["2F"].y + 2.48 : 1.46;
        const solarZ = state.enabledFloors.includes("2F") && state.viewFloor === "all" ? -3.0 : 6.1;
        addBox(6.5, solarY, solarZ, 2.5, 0.08, 1.45, [0.06, 0.16, 0.36], [0.04, 0.18, 0.42], 95, 4);
        addBox(7.52, 1.05, 5.62, 0.22, 0.92, 0.56, [0.92, 0.94, 0.96], [0,0,0], 80, 6);
        addBox(7.39, 1.08, 5.62, 0.03, 0.46, 0.12, [0.12, 0.92, 0.52], [0.15, 1.2, 0.6], 95, 0);
      }
    }

    rebuildFloorViewBar();
    updateScreenTextures();
    renderBOM();
    syncModePill();
  }

  /* ==========================================================================
     4. LIVE SCENES & INTERACTIVE "TEST MY SETUP IN 3D" DEMO SEQUENCE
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
        roomLightsOn[r.id] = true;
        spawnPulse(NODES.serverActive, r.espPos, "#fbbf24");
      });
      customFeatureNodes.forEach((fn) => spawnPulse(NODES.serverActive, fn.pos, "#34d399"));
    } else if (sceneId === "movie") {
      state.curtainOpenTarget = 0.0;
      state.gateOpenTarget = 0.0;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = r.id === "living" || r.id === "b_cinema";
      });
      if (state.smartTvEnabled) spawnPulse(NODES.serverActive, NODES.tvActive, "#a855f7");
      ceilingSpeakers.forEach((sp) => spawnPulse(NODES.serverActive, sp.pos, "#38bdf8"));
    } else if (sceneId === "goodnight") {
      state.curtainOpenTarget = 0.0;
      state.gateOpenTarget = 0.0;
      state.lockSecured = true;
      state.securityArmed = true;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = r.kind === "corridor" && (state.motionSensorsEnabled || state.elderlyCareEnabled);
      });
    } else if (sceneId === "party") {
      state.curtainOpenTarget = 0.35;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = true;
        spawnPulse(NODES.serverActive, r.espPos, "#ec4899");
      });
    } else if (sceneId === "away") {
      state.curtainOpenTarget = 0.0;
      state.gateOpenTarget = 0.0;
      state.lockSecured = true;
      state.securityArmed = true;
      activeRooms.forEach((r) => { roomLightsOn[r.id] = false; });
      sirenBeacons.forEach((sb) => spawnPulse(NODES.serverActive, sb, "#ef4444"));
    } else if (sceneId === "safety") {
      state.safetyAlertActive = true;
      state.curtainOpenTarget = 1.0;
      state.gateOpenTarget = 1.0;
      state.lockSecured = false;
      activeRooms.forEach((r) => {
        roomLightsOn[r.id] = r.kind === "kitchen" || r.kind === "corridor" || r.kind === "tech";
      });
      if (!silent && typeof window.showToast === "function") {
        window.showToast(tr("hudSafetyToast", "Safety Test: Alarms triggered, gas/water valves closed, and escape path lit."), "warning");
      }
    }

    document.querySelectorAll(".planner-scene-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.scene === sceneId);
    });
    rebuildScene();
  }

  function runLive3DTest() {
    if (demoSequenceTimer) { clearTimeout(demoSequenceTimer); demoSequenceTimer = null; }
    state.autoOrbit = true;
    state.viewFloor = "all";
    syncToolbarState();
    rebuildScene();
    updateIdealCamera();

    const msg = state.isCustomMode
      ? (isAr()
          ? `جاري اختبار تصميمك المخصص في 3D: ${state.enabledFloors.length} أدوار، ${activeRooms.length} غرفة، ${state.switchesCount} مفتاح إضاءة!`
          : `Testing YOUR custom 3D setup: ${state.enabledFloors.length} floor(s), ${activeRooms.length} rooms, ${state.switchesCount} lights!`)
      : tr("toastTestingDefault", "Playing Default 3D Demo Showcase! Select any floors, rooms, or smart options on the left to test your own setup.");
    if (typeof window.showToast === "function") window.showToast(msg, "info");

    applyScene("welcome", true);
    demoSequenceTimer = setTimeout(() => {
      applyScene("movie", true);
      demoSequenceTimer = setTimeout(() => {
        applyScene("away", true);
        demoSequenceTimer = setTimeout(() => {
          applyScene("welcome", true);
          demoSequenceTimer = null;
        }, 2100);
      }, 2100);
    }, 2100);
  }

  function resetToDefault3DDemo() {
    if (demoSequenceTimer) { clearTimeout(demoSequenceTimer); demoSequenceTimer = null; }
    Object.assign(state, DEFAULT_SNAPSHOT);
    state.enabledFloors = [...DEFAULT_SNAPSHOT.enabledFloors];
    state.selectedRooms = [...DEFAULT_SNAPSHOT.selectedRooms];
    state.customRooms = [];
    state.customFeatures = [];
    state.isCustomMode = false;
    state.viewFloor = "all";
    state.serverOnline = true;
    state.safetyAlertActive = false;
    state.securityArmed = false;
    syncAllInputsFromState();
    rebuildScene();
    updateIdealCamera();
    syncToolbarState();
    if (typeof window.showToast === "function") {
      window.showToast(tr("toastResetDefault", "Restored Default 3D Demo Showcase."), "info");
    }
  }

  /* ==========================================================================
     5. CAMERA, ORBIT, PINCH-TO-ZOOM & CLICKABLE 3D NODES
     ========================================================================== */
  const cam = { yaw: 0.44, pitch: 0.68, dist: 21.0, tx: -1.0, ty: 0.7, tz: 0.8 };
  const camTarget = { yaw: 0.44, pitch: 0.68, dist: 21.0, tx: -1.0, ty: 0.7, tz: 0.8 };
  let lastVP = new Float32Array(16);

  function updateIdealCamera() {
    const flCount = state.viewFloor === "all" ? state.enabledFloors.length : 1;
    const baseDist = hasOutdoorYard() && (state.viewFloor === "all" || state.viewFloor === "GF") ? 24.5 : 19.5;
    const extraFloorDist = (flCount - 1) * 4.2;
    const annexExtra = state.customRooms.length > 0 ? 3.5 : 0;
    camTarget.dist = Math.min(38, baseDist + extraFloorDist + annexExtra);
    camTarget.pitch = flCount > 1 ? 0.56 : 0.74;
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

  let dragging = false, moved = 0, lastX = 0, lastY = 0, pinchDist = 0;

  glCanvas.addEventListener("pointerdown", (e) => {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    state.autoOrbit = false; syncToolbarState();
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    moved += Math.hypot(dx, dy);
    camTarget.yaw -= dx * 0.007;
    camTarget.pitch = Math.max(0.18, Math.min(1.38, camTarget.pitch + dy * 0.006));
  });
  window.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    if (moved < 8) handleCanvasClick(e.clientX, e.clientY);
  });
  glCanvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    camTarget.dist = Math.max(10, Math.min(44, camTarget.dist + e.deltaY * 0.016));
  }, { passive: false });
  glCanvas.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      dragging = false;
      pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    }
  }, { passive: true });
  glCanvas.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      camTarget.dist = Math.max(10, Math.min(44, camTarget.dist - (d - pinchDist) * 0.04));
      pinchDist = d;
    }
  }, { passive: true });

  function handleCanvasClick(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = (clientX - rect.left) * dpr, py = (clientY - rect.top) * dpr;

    for (let i = hitZones.length - 1; i >= 0; i--) {
      const hz = hitZones[i];
      if (Math.hypot(px - hz.x, py - hz.y) <= hz.r) {
        if (hz.type === "sw") toggleRoomLights(hz.roomId, true);
        else if (hz.type === "room") toggleRoomLights(hz.roomId, false);
        else if (hz.type === "alexa") {
          alexaSpeakingUntil = performance.now() + 2500;
          applyScene("welcome", true);
        } else if (hz.type === "lock") {
          state.lockSecured = !state.lockSecured;
          rebuildScene();
        } else if (hz.type === "curtains") {
          state.curtainOpenTarget = state.curtainOpenTarget > 0.5 ? 0.0 : 0.92;
          if (NODES.curtainActive) spawnPulse(NODES.serverActive, NODES.curtainActive, "#c084fc");
        } else if (hz.type === "gate") {
          state.gateOpenTarget = state.gateOpenTarget > 0.5 ? 0.0 : 1.0;
          spawnPulse(NODES.serverActive, NODES.gateCenter, "#38bdf8");
        } else if (hz.type === "customFeat") {
          spawnPulse(NODES.serverActive, hz.pos, "#34d399");
          if (typeof window.showToast === "function") {
            window.showToast(`${hz.label}: Triggered live in 3D!`, "success");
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

    state.curtainOpenCur += (state.curtainOpenTarget - state.curtainOpenCur) * Math.min(1, dt * 4.5);
    state.gateOpenCur += (state.gateOpenTarget - state.gateOpenCur) * Math.min(1, dt * 3.8);

    const eye = [
      cam.tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      cam.ty + Math.sin(cam.pitch) * cam.dist,
      cam.tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
    ];

    const vp = mat4Mul(
      mat4Perspective((43 * Math.PI) / 180, glCanvas.width / Math.max(1, glCanvas.height), 0.2, 160),
      mat4LookAt(eye, [cam.tx, cam.ty, cam.tz], [0, 1, 0])
    );
    lastVP = vp;

    if (state.isDayMode) {
      gl.clearColor(0.11, 0.16, 0.25, 1.0);
      gl.uniform3fv(loc.uAmbient, [0.50, 0.53, 0.60]);
      gl.uniform3fv(loc.uSunColor, [0.58, 0.54, 0.50]);
    } else {
      gl.clearColor(0.02, 0.036, 0.075, 1.0);
      gl.uniform3fv(loc.uAmbient, [0.16, 0.19, 0.26]);
      gl.uniform3fv(loc.uSunColor, [0.18, 0.22, 0.34]);
    }
    gl.uniform3fv(loc.uSunDir, [0.48, 0.86, 0.36]);
    gl.uniform3fv(loc.uCamPos, eye);

    const tSec = now * 0.0022;
    const partyCol = [0.75 + 0.55 * Math.sin(tSec), 0.45 + 0.45 * Math.sin(tSec + 2.1), 0.75 + 0.55 * Math.sin(tSec + 4.2)];

    // Assign up to 8 WebGL hardware point lights to visible lit rooms
    const litCandidates = visibleRooms.filter((r) => roomLightsOn[r.id]).slice(0, 8);
    for (let i = 0; i < 8; i++) {
      const r = litCandidates[i];
      if (r) {
        smoothRoomGlow[i] += (1.0 - smoothRoomGlow[i]) * Math.min(1, dt * 8);
        const g = smoothRoomGlow[i] * (state.activeScene === "movie" ? 0.42 : 1.0);
        lightPosFlat[i*3] = r.lightPos[0]; lightPosFlat[i*3+1] = r.lightPos[1]; lightPosFlat[i*3+2] = r.lightPos[2];
        const cool = r.kind === "kitchen" || r.kind === "bath" || r.kind === "garage" || r.kind === "tech";
        const intensity = g * (state.isDayMode ? 1.35 : 2.55);
        if (state.safetyAlertActive && (r.kind === "kitchen" || r.kind === "tech")) {
          const flash = 0.5 + 0.5 * Math.sin(now * 0.018);
          lightColFlat[i*3] = 2.4 * flash; lightColFlat[i*3+1] = 0.22; lightColFlat[i*3+2] = 0.2;
        } else if (state.activeScene === "party" && state.rgbLightingEnabled) {
          lightColFlat[i*3] = partyCol[0] * intensity; lightColFlat[i*3+1] = partyCol[1] * intensity; lightColFlat[i*3+2] = partyCol[2] * intensity;
        } else {
          lightColFlat[i*3] = (cool ? 0.96 : 1.18) * intensity;
          lightColFlat[i*3+1] = (cool ? 1.02 : 0.90) * intensity;
          lightColFlat[i*3+2] = (cool ? 1.12 : 0.52) * intensity;
        }
        lightBoxFlat[i*4] = r.bounds.x1; lightBoxFlat[i*4+1] = r.bounds.z1; lightBoxFlat[i*4+2] = r.bounds.x2; lightBoxFlat[i*4+3] = r.bounds.z2;
      } else {
        smoothRoomGlow[i] *= Math.max(0, 1 - dt * 8);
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

    // Animated Motorized Curtains
    if (state.curtainsEnabled) {
      const closedFrac = 1 - state.curtainOpenCur;
      for (let i = 0; i < curtainAnchors.length; i++) {
        const ca = curtainAnchors[i];
        const span = ca.x2 - ca.x1;
        const panelW = Math.max(0.28, (span * 0.49) * (0.14 + 0.86 * closedFrac));
        drawShape("box", ca.x1 + panelW / 2, ca.yBase + 1.28, ca.z, panelW, ca.h, 0.07, [0.85, 0.80, 0.72], [0,0,0], 10, 5, vp, null);
        drawShape("box", ca.x2 - panelW / 2, ca.yBase + 1.28, ca.z, panelW, ca.h, 0.07, [0.85, 0.80, 0.72], [0,0,0], 10, 5, vp, null);
      }
    }

    // Animated Sliding Main Gate
    if (state.gateGarageEnabled && hasOutdoorYard() && (state.viewFloor === "all" || state.viewFloor === "GF")) {
      const slideShift = state.gateOpenCur * 4.4;
      drawShape("box", -4.5 + slideShift, 0.72, 10.35, 5.5, 1.24, 0.10, [0.20, 0.22, 0.26], [0,0,0], 80, 6, vp, null);
    }

    // Animated Perimeter Security Siren Strobes
    if (state.sirensEnabled && sirenBeacons.length) {
      const strobe = (state.securityArmed || state.safetyAlertActive) ? (0.4 + 0.6 * Math.sin(now * 0.015)) : 0.18;
      sirenBeacons.forEach((c) => {
        drawShape("sph", c[0], c[1] + 0.12, c[2], 0.16, 0.16, 0.16, [1.0, 0.22, 0.22], [1.6 * strobe, 0.15 * strobe, 0.15 * strobe], 95, 0, vp, null);
      });
    }

    // RGB Cove Strips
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

    // Alexa Ring
    if (state.alexaEnabled && NODES.alexaActive) {
      const speaking = now < alexaSpeakingUntil;
      const pw = 0.5 + 0.5 * Math.sin(now * 0.012);
      const aEm = speaking ? [0.1, 1.0 + 0.5 * pw, 1.6] : (state.serverOnline ? [0.04, 0.52, 0.85] : [0.65, 0.12, 0.12]);
      drawShape("cyl", NODES.alexaActive[0], NODES.alexaActive[1] + 0.02, NODES.alexaActive[2], 0.29, 0.03, 0.29, [0.1, 0.3, 0.4], aEm, 90, 0, vp, null);
    }

    // Backlit Wall Switch LEDs
    for (let i = 0; i < wallSwitchLEDs.length; i++) {
      const sw = wallSwitchLEDs[i];
      const on = !!roomLightsOn[sw.roomId];
      drawShape("box", sw.x, sw.y - 0.05, sw.z, 0.08, 0.025, 0.13,
        on ? [1.0, 0.85, 0.35] : [0.25, 0.45, 0.72],
        on ? [1.25, 0.92, 0.25] : [0.12, 0.30, 0.60], 80, 0, vp, null);
    }

    // Dynamic Light Fixtures
    for (let i = 0; i < dynamicFixtures.length; i++) {
      const f = dynamicFixtures[i];
      const on = !!roomLightsOn[f.roomId];
      let em = on ? f.onColor : [0, 0, 0];
      if (on && state.activeScene === "party" && state.rgbLightingEnabled) em = [partyCol[0] * 1.4, partyCol[1] * 1.4, partyCol[2] * 1.4];
      drawShape(f.mesh, f.x, f.y, f.z, f.w, f.h, f.d, on ? [1.0, 0.98, 0.90] : [0.40, 0.42, 0.48], em, 55, 0, vp, null);
    }

    renderHUD(dt, now);
    requestAnimationFrame(frame);
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
    else {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  }

  function renderHUD(dt, now) {
    const ctx = hudCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    if ("direction" in ctx) ctx.direction = "ltr";
    hitZones.length = 0;

    // 1. Soft Glow Halos for every lit visible room
    visibleRooms.forEach((r) => {
      if (!roomLightsOn[r.id]) return;
      const sp = projectToScreen(r.lightPos[0], r.lightPos[1] - 0.35, r.lightPos[2]);
      if (!sp) return;
      const rad = Math.max(20, (540 / sp.w)) * dpr;
      const cool = r.kind === "kitchen" || r.kind === "bath" || r.kind === "garage" || r.kind === "tech";
      const grad = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, rad);
      grad.addColorStop(0, cool ? "rgba(215, 240, 255, 0.22)" : "rgba(255, 206, 110, 0.28)");
      grad.addColorStop(1, "rgba(255, 206, 110, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2); ctx.fill();
    });

    // 2. Network Star-Topology Links
    const srvP = projectToScreen(...NODES.serverActive);
    if (srvP) {
      ctx.save();
      ctx.setLineDash([4 * dpr, 4 * dpr]);
      visibleRooms.forEach((r) => {
        const ep = projectToScreen(...r.espPos);
        if (!ep) return;
        ctx.strokeStyle = state.serverOnline ? "rgba(56, 189, 248, 0.42)" : "rgba(239, 68, 68, 0.30)";
        ctx.lineWidth = 1.2 * dpr;
        ctx.beginPath(); ctx.moveTo(srvP.x, srvP.y); ctx.lineTo(ep.x, ep.y); ctx.stroke();
      });
      customFeatureNodes.forEach((fn) => {
        const fp = projectToScreen(...fn.pos);
        if (!fp) return;
        ctx.strokeStyle = "rgba(52, 211, 153, 0.65)";
        ctx.lineWidth = 1.4 * dpr;
        ctx.beginPath(); ctx.moveTo(srvP.x, srvP.y); ctx.lineTo(fp.x, fp.y); ctx.stroke();
      });
      ctx.restore();
    }

    // 3. Animated Pulses
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += dt * p.speed;
      if (p.t >= 1) { pulses.splice(i, 1); continue; }
      const x = p.from[0] + (p.to[0] - p.from[0]) * p.t;
      const y = p.from[1] + (p.to[1] - p.from[1]) * p.t + Math.sin(p.t * Math.PI) * 0.6;
      const z = p.from[2] + (p.to[2] - p.from[2]) * p.t;
      const sp = projectToScreen(x, y, z);
      if (sp) {
        ctx.save();
        ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 12 * dpr;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 4.2 * dpr, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // 4. Room Labels + Relay Counts
    ctx.font = `700 ${Math.round(9.5 * dpr)}px 'Cairo', 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    visibleRooms.forEach((r) => {
      const y0 = FLOOR_META[r.floor].y;
      const p = projectToScreen((r.bounds.x1 + r.bounds.x2) / 2, y0 + 0.3, (r.bounds.z1 + r.bounds.z2) / 2);
      if (!p) return;
      const flPrefix = state.viewFloor === "all" && state.enabledFloors.length > 1 ? `[${r.floor}] ` : "";
      const label = `${flPrefix}${getRoomLabel(r)} (${r.relayCount})`;
      const tw = ctx.measureText(label).width + 12 * dpr;
      const th = 18 * dpr;
      ctx.fillStyle = roomLightsOn[r.id] ? "rgba(20, 26, 42, 0.88)" : "rgba(8, 13, 24, 0.82)";
      ctx.strokeStyle = roomLightsOn[r.id] ? "rgba(251, 191, 36, 0.72)" : "rgba(148, 163, 184, 0.32)";
      ctx.lineWidth = 1.1 * dpr;
      ctx.beginPath(); drawRoundRect(ctx, p.x - tw / 2, p.y - th / 2, tw, th, 6 * dpr); ctx.fill(); ctx.stroke();
      ctx.fillStyle = roomLightsOn[r.id] ? "#fde68a" : "#cbd5e1";
      ctx.fillText(label, p.x, p.y);
      hitZones.push({ type: "room", roomId: r.id, x: p.x, y: p.y, r: Math.max(tw * 0.42, 14 * dpr) });
    });

    // 5. Clickable 2-Way Defiter 'SW' Buttons
    if (state.defiterEnabled) {
      visibleRooms.forEach((r) => {
        const sp = projectToScreen(...r.wallSwPos);
        if (!sp) return;
        const on = !!roomLightsOn[r.id];
        const rad = 9.5 * dpr;
        ctx.save();
        ctx.fillStyle = on ? "#f59e0b" : "#1e293b";
        ctx.strokeStyle = !state.serverOnline ? "#22c55e" : (on ? "#fef08a" : "#38bdf8");
        ctx.lineWidth = 1.8 * dpr;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = on ? "#0c0a09" : "#f8fafc";
        ctx.font = `800 ${Math.round(7.5 * dpr)}px sans-serif`;
        ctx.fillText("SW", sp.x, sp.y + 0.5 * dpr);
        ctx.restore();
        hitZones.push({ type: "sw", roomId: r.id, x: sp.x, y: sp.y, r: rad + 5 * dpr });
      });
    }

    // 6. Subsystem & Custom Feature Badges
    function drawBadge(pos, text, bg, border, type = null, extra = {}) {
      const p = projectToScreen(...pos);
      if (!p) return;
      ctx.font = `800 ${Math.round(8.2 * dpr)}px 'Cairo', sans-serif`;
      const tw = ctx.measureText(text).width + 10 * dpr;
      const th = 16.5 * dpr;
      ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath(); drawRoundRect(ctx, p.x - tw / 2, p.y - th / 2, tw, th, 8 * dpr); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, p.x, p.y);
      if (type) hitZones.push({ type, x: p.x, y: p.y, r: Math.max(tw / 2, 15 * dpr), ...extra });
    }

    drawBadge([NODES.serverActive[0], NODES.serverActive[1] + 0.42, NODES.serverActive[2]],
      state.serverOnline ? "HA SERVER ●" : "SERVER OFF",
      state.serverOnline ? "rgba(16, 185, 129, 0.85)" : "rgba(239, 68, 68, 0.88)", "#fff");

    if (state.alexaEnabled && NODES.alexaActive) {
      drawBadge([NODES.alexaActive[0], NODES.alexaActive[1] + 0.36, NODES.alexaActive[2]], "AI / ALEXA 🎙️", "rgba(6, 182, 212, 0.88)", "#a5f3fc", "alexa");
    }
    if (state.smartLockEnabled) {
      drawBadge([NODES.lockActive[0], NODES.lockActive[1] + 1.05, NODES.lockActive[2]],
        state.lockSecured ? "LOCKED 🔒" : "OPEN 🔓",
        state.lockSecured ? "rgba(16, 185, 129, 0.88)" : "rgba(245, 158, 11, 0.9)", "#fff", "lock");
    }
    if (state.curtainsEnabled && NODES.curtainActive) {
      drawBadge(NODES.curtainActive, state.curtainOpenTarget > 0.5 ? "CURTAINS OPEN 🪟" : "CURTAINS SHUT 🪟", "rgba(139, 92, 246, 0.86)", "#ddd6fe", "curtains");
    }
    if (state.sirensEnabled && sirenBeacons.length) {
      drawBadge([NODES.sirenPos[0], NODES.sirenPos[1] + 0.35, NODES.sirenPos[2]],
        state.securityArmed ? "SIREN ARMED 🚨" : "SECURITY SIREN 🚨", "rgba(220, 38, 38, 0.88)", "#fecaca");
    }
    if (state.basementSafetyEnabled && visibleRooms.some((r) => r.floor === "B1")) {
      drawBadge([NODES.sumpPos[0], NODES.sumpPos[1] + 0.65, NODES.sumpPos[2]], "B1 SUMP / CO ✓", "rgba(2, 132, 199, 0.88)", "#bae6fd");
    }
    if (hasOutdoorYard() && (state.viewFloor === "all" || state.viewFloor === "GF")) {
      if (state.gateGarageEnabled) drawBadge([-4.5, 1.75, 10.35], state.gateOpenTarget > 0.5 ? "GATE OPEN 🚗" : "GATE CLOSED 🚗", "rgba(51, 65, 85, 0.90)", "#fde68a", "gate");
      if (state.poolAutomationEnabled) drawBadge([1.3, 0.65, 8.0], "POOL 28°C 🏊", "rgba(6, 182, 212, 0.86)", "#cffafe");
      if (state.gardenIrrigationEnabled) drawBadge([5.8, 0.95, 8.6], "IRRIGATION 🌱", "rgba(21, 128, 61, 0.88)", "#bbf7d0");
      if (state.solarBatteryEnabled) drawBadge([6.5, 2.02, 6.1], "SOLAR + BATTERY ☀️", "rgba(5, 150, 105, 0.88)", "#a7f3d0");
      if (state.evChargerEnabled) drawBadge([NODES.evCharger[0], 1.85, NODES.evCharger[2]], "EV CHARGER ⚡", "rgba(14, 165, 233, 0.88)", "#bae6fd");
    }
    activeCameras.forEach((camObj) => {
      drawBadge([camObj.pos[0], camObj.pos[1] + 0.25, camObj.pos[2]], camObj.id,
        state.securityArmed ? "rgba(220, 38, 38, 0.88)" : "rgba(14, 165, 233, 0.85)", "#bae6fd");
    });
    customFeatureNodes.forEach((fn) => {
      drawBadge([fn.pos[0], fn.pos[1] + 0.30, fn.pos[2]], `★ ${fn.name}`, "rgba(5, 150, 105, 0.90)", "#a7f3d0", "customFeat", { label: fn.name, pos: fn.pos });
    });

    // 7. Top Status Banner Overlay
    let banner = state.isCustomMode
      ? (isAr()
          ? `تصميمك المخصص 3D • ${state.enabledFloors.length} أدوار • ${activeRooms.length} غرفة • ${state.switchesCount} إضاءة`
          : `CUSTOM 3D SETUP • ${state.enabledFloors.length}F • ${activeRooms.length} ROOMS • ${state.switchesCount} LIGHTS`)
      : tr("hudServerOn", "HOME SERVER: ONLINE • 12ms LOCAL LAN");
    let bgCol = "rgba(7, 13, 27, 0.85)", borderCol = "rgba(56, 189, 248, 0.52)", txtCol = "#e0f2fe";
    if (!state.serverOnline) {
      banner = tr("hudServerOff", "HOME SERVER: OFF • DEFITER MANUAL FAIL-SAFE ACTIVE");
      bgCol = "rgba(127, 29, 29, 0.90)"; borderCol = "rgba(248, 113, 113, 0.85)"; txtCol = "#fecaca";
    } else if (state.safetyAlertActive) {
      banner = tr("hudSafetyBanner", "SAFETY ALERT • SHUTOFF VALVES CLOSED");
      bgCol = "rgba(153, 27, 27, 0.92)"; borderCol = "rgba(252, 165, 165, 0.9)"; txtCol = "#fee2e2";
    } else if (state.securityArmed) {
      banner = tr("hudArmedBanner", "SECURITY ARMED • SENSORS, SIRENS & CAMERAS ACTIVE");
      bgCol = "rgba(30, 41, 59, 0.90)"; borderCol = "rgba(248, 113, 113, 0.72)"; txtCol = "#fca5a5";
    }

    ctx.font = `700 ${Math.round(9.8 * dpr)}px 'Cairo', 'Plus Jakarta Sans', sans-serif`;
    const bw = ctx.measureText(banner).width + 24 * dpr;
    ctx.fillStyle = bgCol; ctx.strokeStyle = borderCol; ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath(); drawRoundRect(ctx, 12 * dpr, 12 * dpr, bw, 24 * dpr, 12 * dpr); ctx.fill(); ctx.stroke();
    ctx.fillStyle = txtCol;
    if ("direction" in ctx) ctx.direction = isAr() ? "rtl" : "ltr";
    ctx.textAlign = isAr() ? "right" : "left";
    ctx.fillText(banner, isAr() ? (12 * dpr + bw - 12 * dpr) : (24 * dpr), 24 * dpr);
  }

  /* ==========================================================================
     7. STRUCTURED PROPOSAL / BOM & PLAN ATTACHMENT PERSISTENCE
     ========================================================================== */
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
    addMod(state.sirensEnabled, "sirens", "Indoor/Outdoor Sirens & Perimeter Security Beams", "سارينة إنذار وحماية المحيط");
    addMod(state.basementSafetyEnabled, "b1safety", "Underground Basement Sump Pump, Flood & CO Monitoring", "حماية البدروم ومضخة الصرف والغاز");
    addMod(state.fireGasSafetyEnabled, "firegas", "Fire, Smoke & Gas Safety (+ Shutoff Valve)", "حماية الحريق والغاز ومحبس الأمان");
    addMod(state.waterLeakEnabled, "waterleak", "Water-Leak Sensors & Auto Water Shutoff", "حساسات تسرب ومحبس المياه");
    addMod(state.elderlyCareEnabled, "elderly", "Elderly Care & Accessibility Kit", "رعاية كبار السن وزر SOS");
    addMod(state.energyMeterEnabled, "energy", "Whole-Home Energy Meter & Load Management", "عداد الطاقة وإدارة الأحمال");
    addMod(state.wallTabletEnabled, "tablet", "Wall-Mounted Control Tablet & 3D Twin", "تابلت تحكم جداري وتوأم رقمي");
    addMod(state.alexaEnabled, "alexa", "Voice Control & AI Assistant (Alexa)", "التحكم الصوتي والمساعد الذكي");
    state.customFeatures.forEach((cf, i) => modules.push({ key: `custom_${i}`, nameEn: `Custom: ${cf}`, nameAr: `مخصص: ${cf}` }));

    const floorList = state.enabledFloors.map((f) => FLOOR_META[f].nameEn).join(", ");
    const roomList = activeRooms.map((r) => `[${r.floor}] ${r.nameEn} (${r.relayCount} lights)`).join(", ");
    const summaryText = [
      "Custom U3 Smart Multi-Floor 3D Configurator Proposal:",
      `- Property Type: ${state.propertyType.toUpperCase()}`,
      `- Architecture: ${state.architecture.toUpperCase()}`,
      `- Floors (${state.enabledFloors.length}): ${floorList}`,
      `- Rooms / Zones (${activeRooms.length}): ${roomList}`,
      `- Total Lighting Circuits / Relays: ${state.switchesCount}`,
      `- CCTV Security Cameras: ${state.camerasCount}`,
      `- Outdoor Zones: ${outdoor.length ? outdoor.map((o) => o.nameEn).join(", ") : "None"}`,
      `- Requested Smart Systems (${modules.length}):`,
      ...modules.map((m) => `  * ${m.nameEn}`),
      "(Subject to on-site technical survey, wiring check, and equipment compatibility confirmation.)",
    ].join("\n");

    return {
      propertyType: state.propertyType,
      architecture: state.architecture,
      floors: state.enabledFloors,
      switchesCount: state.switchesCount,
      camerasCount: state.camerasCount,
      rooms: activeRooms.map((r) => ({ id: r.id, floor: r.floor, nameEn: `[${r.floor}] ${r.nameEn}`, nameAr: `[${r.floor}] ${r.nameAr}`, relays: r.relayCount })),
      outdoor,
      modules,
      plan: summaryText,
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

    const items = [
      { qty: `${state.enabledFloors.length}F`, label: `${tr("bomFloors", "Active Floors")}: ${state.enabledFloors.map((f) => isAr() ? FLOOR_META[f].shortAr : FLOOR_META[f].shortEn).join(" • ")}`, tag: tagReady },
      { qty: "1×", label: tr("bomServer", "Local Home Assistant Server (100% Cloud-Free)"), tag: tagReady },
      { qty: `${activeRooms.length}×`, label: state.architecture === "wired" ? tr("bomWiredNodes", "Wired KNX / DALI / RS485 Room Actuator Channels") : tr("bomEspNodes", "ESP32-C3 Mini + Solid-State Relay (SSR) Room Boxes"), tag: state.architecture === "wired" ? tagSurvey : tagReady },
      { qty: `${state.switchesCount}`, label: tr("bomChannels", "Independent 220V Smart Lighting Channels"), tag: tagReady },
    ];

    if (state.defiterEnabled) items.push({ qty: `${activeRooms.length}×`, label: tr("bomDefiter", "2-Way Defiter (SPDT) Fail-Safe Physical Wall Switches"), tag: tagReady });
    if (state.rgbLightingEnabled) items.push({ qty: `${Math.min(12, activeRooms.length)}×`, label: tr("bomRgb", "RGB / Circadian Tunable Cove Lighting & Dimming Zones"), tag: tagReady });
    if (state.motionSensorsEnabled) items.push({ qty: `${activeRooms.length}×`, label: tr("bomMotion", "Motion / Presence & Night-Path Lighting Sensors"), tag: tagReady });
    if (state.curtainsEnabled) items.push({ qty: `${Math.max(1, curtainAnchors.length)}×`, label: tr("bomCurtains", "Motorized Smart Curtain & Blind Track Controllers"), tag: tagReady });
    if (state.acEnabled) items.push({ qty: `${Math.max(1, Math.ceil(activeRooms.length / 2))}×`, label: tr("bomAc", "Smart AC / HVAC Controllers + Temp/Humidity/CO2 Sensors"), tag: tagInteg });
    if (state.audioEnabled) items.push({ qty: `${Math.max(2, ceilingSpeakers.length)}×`, label: tr("bomAudio", "Multi-Room Ceiling Audio & Home Cinema Zones"), tag: tagInteg });
    if (state.smartTvEnabled) items.push({ qty: "1×", label: tr("bomTv", "Smart TV Dashboard & Compatible Smart Appliances Bridge"), tag: tagInteg });
    if (state.smartBathroomEnabled) items.push({ qty: "1×", label: tr("bomBathroom", "Smart Bathroom Package (Mirror, Humidity Exhaust & Floor Heat)"), tag: tagSurvey });
    if (state.smartLockEnabled) items.push({ qty: "1×", label: tr("bomLock", "Biometric Smart Door Lock & Video Doorbell"), tag: tagReady });
    if (state.camerasCount > 0) items.push({ qty: `${state.camerasCount}×`, label: tr("bomCameras", "HD Local Security Cameras (NVR + TV Live View)"), tag: tagReady });
    if (state.contactSensorsEnabled) items.push({ qty: `${Math.max(4, activeRooms.length)}×`, label: tr("bomContacts", "Door/Window Contact & Perimeter Security Sensors"), tag: tagReady });
    if (state.sirensEnabled) items.push({ qty: "1×", label: tr("bomSirens", "Indoor/Outdoor Sirens & Perimeter Security Beams"), tag: tagSurvey });
    if (state.basementSafetyEnabled) items.push({ qty: "1×", label: tr("bomBasementSafety", "Underground Basement Sump Pump, Flood & CO Monitoring"), tag: tagSurvey });
    if (state.gateGarageEnabled) items.push({ qty: "1×", label: tr("bomGate", "Automatic Main Gate & Smart Garage Access Controller"), tag: tagSurvey });
    if (state.fireGasSafetyEnabled) items.push({ qty: "1×", label: tr("bomFireGas", "Certified Smoke/Gas Leak Detectors + Shutoff Valve Integration"), tag: tagSurvey });
    if (state.waterLeakEnabled) items.push({ qty: `${Math.max(2, state.enabledFloors.length)}×`, label: tr("bomWaterLeak", "Water-Leak Sensors + Automatic Main Water Shutoff Valve"), tag: tagReady });
    if (state.elderlyCareEnabled) items.push({ qty: "1×", label: tr("bomElderly", "Elderly Care Accessibility Kit (SOS Call & Night-Path Routines)"), tag: tagReady });
    if (state.energyMeterEnabled) items.push({ qty: "1×", label: tr("bomEnergy", "Whole-Home Smart Energy Meter & Priority Load Management"), tag: tagSurvey });
    if (state.solarBatteryEnabled) items.push({ qty: "1×", label: tr("bomSolar", "Solar Inverter & Battery Storage Monitoring Integration"), tag: tagInteg });
    if (state.evChargerEnabled) items.push({ qty: "1×", label: tr("bomEv", "EV Charger Load Coordination Integration"), tag: tagInteg });
    if (state.gardenIrrigationEnabled) items.push({ qty: "1×", label: tr("bomGarden", "Smart Garden Irrigation, Soil Sensors & Outdoor Lighting"), tag: tagSurvey });
    if (state.poolAutomationEnabled) items.push({ qty: "1×", label: tr("bomPool", "Swimming Pool Temperature & Pump Automation"), tag: tagSurvey });
    if (state.wallTabletEnabled) items.push({ qty: `${state.enabledFloors.length}×`, label: tr("bomTablet", "Flush Wall-Mounted Home Control Tablet & Digital Twin"), tag: tagReady });
    if (state.alexaEnabled) items.push({ qty: "1×", label: tr("bomAlexa", "Voice Control & AI Home Assistant Node (Alexa / Local)"), tag: tagInteg });
    state.customFeatures.forEach((cf) => {
      items.push({ qty: "★", label: `${tr("bomCustomPrefix", "Custom Smart Feature")}: ${cf}`, tag: tagSurvey });
    });

    const esc = window.esc || ((s) => String(s ?? ""));
    grid.innerHTML = items.map((it) => `
      <div class="bom-item">
        <div class="bom-qty">${esc(it.qty)}</div>
        <div class="bom-label">${esc(it.label)} <span class="planner-badge-tag ${esc(it.tag.cls)}">${esc(it.tag.text)}</span></div>
      </div>
    `).join("");

    persistStructuredPlan();
  }

  /* ==========================================================================
     8. DYNAMIC ROOM PICKER RENDERING & FULL CONTROL BINDINGS
     ========================================================================== */
  function renderRoomPicker() {
    const mount = document.getElementById("plannerRoomGrid");
    if (!mount) return;
    const esc = window.esc || ((s) => String(s ?? ""));

    let html = "";
    FLOOR_ORDER.filter((fl) => state.enabledFloors.includes(fl)).forEach((fl) => {
      const meta = FLOOR_META[fl];
      const floorRooms = BUILTIN_ROOMS.filter((r) => r.floor === fl);
      const customOnFloor = state.customRooms.filter((cr) => cr.floor === fl);
      html += `<div class="planner-floor-section-head">${esc(isAr() ? meta.nameAr : meta.nameEn)}</div>`;
      html += `<div class="planner-zone-grid">`;
      floorRooms.forEach((r) => {
        const active = state.selectedRooms.includes(r.id);
        html += `
          <button type="button" class="planner-zone-chip ${active ? "active" : ""}" data-room-id="${esc(r.id)}" aria-pressed="${active ? "true" : "false"}">
            <span>${esc(getRoomLabel(r))}</span>
            <span class="zone-check">&#10003;</span>
          </button>`;
      });
      customOnFloor.forEach((cr) => {
        html += `
          <button type="button" class="planner-zone-chip active" data-remove-custom-room="${esc(cr.id)}" title="Click to remove custom room">
            <span>&#9733; ${esc(cr.name)}</span>
            <span class="zone-check" style="background:#ef4444;border-color:#f87171;color:#fff;">&#10006;</span>
          </button>`;
      });
      html += `</div>`;
    });

    mount.innerHTML = html;

    mount.querySelectorAll("[data-room-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rid = btn.dataset.roomId;
        const idx = state.selectedRooms.indexOf(rid);
        if (idx >= 0) {
          const remainingVisible = state.selectedRooms.filter((id) => {
            const rm = BUILTIN_ROOMS.find((x) => x.id === id);
            return rm && state.enabledFloors.includes(rm.floor);
          });
          if (remainingVisible.length + state.customRooms.length <= 1) {
            if (typeof window.showToast === "function") window.showToast(tr("minRoomWarn", "At least 1 room must remain selected."), "warning");
            return;
          }
          state.selectedRooms.splice(idx, 1);
        } else {
          state.selectedRooms.push(rid);
        }
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
      });
    });

    mount.querySelectorAll("[data-remove-custom-room]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.removeCustomRoom;
        state.customRooms = state.customRooms.filter((x) => x.id !== cid);
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
      });
    });
  }

  function renderCustomFeaturesUI() {
    const mount = document.getElementById("customFeatureList");
    if (!mount) return;
    const esc = window.esc || ((s) => String(s ?? ""));
    if (!state.customFeatures.length) {
      mount.innerHTML = "";
      return;
    }
    mount.innerHTML = state.customFeatures.map((feat, idx) => `
      <span class="planner-custom-chip">
        <span>&#9733; ${esc(feat)}</span>
        <button type="button" data-del-feature="${idx}" aria-label="Remove feature">&#10006;</button>
      </span>
    `).join("");
    mount.querySelectorAll("[data-del-feature]").forEach((b) => {
      b.addEventListener("click", () => {
        state.customFeatures.splice(Number(b.dataset.delFeature), 1);
        markCustomized();
        renderCustomFeaturesUI();
        rebuildScene();
      });
    });
  }

  function syncAllInputsFromState() {
    const activeCount = getAllCandidateRooms().filter((r) => state.enabledFloors.includes(r.floor) && (state.selectedRooms.includes(r.id) || r.kind === "custom")).length;
    state.roomsCount = Math.max(1, activeCount);

    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const setSlider = (id, valId, v) => { const inp = document.getElementById(id); if (inp) inp.value = v; setVal(valId, v); };

    setVal("cfgFloorsVal", state.enabledFloors.length);
    setVal("cfgRoomsVal", state.roomsCount);
    setVal("cfgOutdoorVal", OUTDOOR_PROPS.filter((p) => !!state[p]).length);
    setSlider("cfgSwitches", "cfgSwitchesVal", state.switchesCount);
    setSlider("cfgCameras", "cfgCamerasVal", state.camerasCount);

    document.querySelectorAll("[data-floor-toggle]").forEach((btn) => {
      const active = state.enabledFloors.includes(btn.dataset.floorToggle);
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

    document.querySelectorAll("[data-property-type]").forEach((btn) => btn.classList.toggle("active", btn.dataset.propertyType === state.propertyType));
    document.querySelectorAll("[data-preset]").forEach((btn) => btn.classList.toggle("active", btn.dataset.preset === state.preset));
    document.querySelectorAll("[data-arch]").forEach((btn) => btn.classList.toggle("active", btn.dataset.arch === state.architecture));

    renderRoomPicker();
    renderCustomFeaturesUI();
    syncModePill();
  }

  function bindControls() {
    // Tabs
    document.querySelectorAll(".planner-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        document.querySelectorAll(".planner-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".planner-tab-panel").forEach((p) => p.classList.toggle("active", p.dataset.panel === target));
      });
    });

    // Multi-Floor Toggle Chips (B1 Underground, GF Ground, 1F First, 2F Roof)
    document.querySelectorAll("[data-floor-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fl = btn.dataset.floorToggle;
        const idx = state.enabledFloors.indexOf(fl);
        if (idx >= 0) {
          if (state.enabledFloors.length <= 1) {
            if (typeof window.showToast === "function") window.showToast(tr("minFloorWarn", "At least 1 floor must stay active."), "warning");
            return;
          }
          state.enabledFloors.splice(idx, 1);
        } else {
          state.enabledFloors.push(fl);
          state.enabledFloors.sort((a, b) => FLOOR_ORDER.indexOf(a) - FLOOR_ORDER.indexOf(b));
          // Auto-select starter rooms on newly added floor so the user sees it immediately!
          const floorRoomIds = BUILTIN_ROOMS.filter((r) => r.floor === fl).map((r) => r.id);
          if (!floorRoomIds.some((id) => state.selectedRooms.includes(id))) {
            floorRoomIds.slice(0, 3).forEach((id) => state.selectedRooms.push(id));
          }
          if (fl === "B1") state.basementSafetyEnabled = true;
        }
        state.viewFloor = "all";
        state.preset = "custom";
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
        updateIdealCamera();
      });
    });

    // Add Custom Extra Room
    const addRoomBtn = document.getElementById("addCustomRoomBtn");
    const roomInput = document.getElementById("customRoomInput");
    const roomFloorSel = document.getElementById("customRoomFloor");
    const doAddCustomRoom = () => {
      if (!roomInput) return;
      const name = roomInput.value.trim();
      if (!name) return;
      if (state.customRooms.length >= 6) {
        if (typeof window.showToast === "function") window.showToast("Max 6 custom annex rooms reached.", "warning");
        return;
      }
      const floor = (roomFloorSel && roomFloorSel.value) || "GF";
      if (!state.enabledFloors.includes(floor)) {
        state.enabledFloors.push(floor);
        state.enabledFloors.sort((a, b) => FLOOR_ORDER.indexOf(a) - FLOOR_ORDER.indexOf(b));
      }
      state.customRooms.push({ id: `custom_rm_${Date.now()}`, name, floor });
      roomInput.value = "";
      state.switchesCount = Math.min(120, state.switchesCount + 3);
      markCustomized();
      syncAllInputsFromState();
      rebuildScene();
      updateIdealCamera();
    };
    addRoomBtn?.addEventListener("click", doAddCustomRoom);
    roomInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doAddCustomRoom(); } });

    // Add Any Custom Smart Feature
    const addFeatBtn = document.getElementById("addCustomFeatureBtn");
    const featInput = document.getElementById("customFeatureInput");
    const addFeatureByName = (rawName) => {
      const name = String(rawName || "").trim();
      if (!name || state.customFeatures.includes(name)) return;
      state.customFeatures.push(name);
      if (featInput) featInput.value = "";
      markCustomized();
      renderCustomFeaturesUI();
      rebuildScene();
      const addedNode = customFeatureNodes[customFeatureNodes.length - 1];
      if (addedNode) spawnPulse(NODES.serverActive, addedNode.pos, "#34d399");
    };
    addFeatBtn?.addEventListener("click", () => addFeatureByName(featInput?.value));
    featInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addFeatureByName(featInput.value); } });
    document.querySelectorAll("[data-quick-feature]").forEach((btn) => {
      btn.addEventListener("click", () => addFeatureByName(btn.dataset.quickFeature));
    });

    // Property Type Pills
    document.querySelectorAll("[data-property-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.propertyType = btn.dataset.propertyType;
        state.preset = "custom";
        if (state.propertyType === "villa") {
          state.enabledFloors = ["B1", "GF", "1F"];
          state.selectedRooms = [
            "b_garage", "b_cinema", "b_tech",
            "living", "dining", "kitchen", "corridor", "bedroom1", "bathroom",
            "f1_master", "f1_bed2", "f1_kids", "f1_bath",
          ];
          state.switchesCount = Math.max(state.switchesCount, 48);
          state.camerasCount = Math.max(state.camerasCount, 6);
          state.gateGarageEnabled = true;
          state.gardenIrrigationEnabled = true;
          state.poolAutomationEnabled = true;
          state.basementSafetyEnabled = true;
        } else if (state.propertyType === "apartment") {
          state.enabledFloors = ["GF"];
          state.selectedRooms = ["living", "dining", "kitchen", "corridor", "bedroom1", "bathroom"];
          state.gateGarageEnabled = false;
          state.gardenIrrigationEnabled = false;
          state.poolAutomationEnabled = false;
          state.solarBatteryEnabled = false;
          state.evChargerEnabled = false;
        }
        state.viewFloor = "all";
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
        updateIdealCamera();
      });
    });

    // Presets
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pKey = btn.dataset.preset;
        state.preset = pKey;
        if (PRESETS[pKey]) {
          Object.assign(state, PRESETS[pKey]);
          state.enabledFloors = [...PRESETS[pKey].enabledFloors];
          state.selectedRooms = [...PRESETS[pKey].selectedRooms];
        }
        state.viewFloor = "all";
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
        updateIdealCamera();
      });
    });

    // Architecture
    document.querySelectorAll("[data-arch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.architecture = btn.dataset.arch;
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
      });
    });

    // Outdoor Zone Chips
    document.querySelectorAll("[data-outdoor-prop]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prop = btn.dataset.outdoorProp;
        state[prop] = !state[prop];
        state.preset = "custom";
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
        updateIdealCamera();
      });
    });

    // Sliders (Lights 4-120 & Cameras 0-12)
    document.getElementById("cfgSwitches")?.addEventListener("input", (e) => {
      state.switchesCount = Math.max(state.roomsCount, parseInt(e.target.value, 10) || 4);
      state.preset = "custom";
      markCustomized();
      syncAllInputsFromState();
      rebuildScene();
    });
    document.getElementById("cfgCameras")?.addEventListener("input", (e) => {
      state.camerasCount = parseInt(e.target.value, 10) || 0;
      state.preset = "custom";
      markCustomized();
      syncAllInputsFromState();
      rebuildScene();
    });

    // All Smart Solution Toggles
    TOGGLE_MAP.forEach(([id, prop]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        state[prop] = el.checked;
        if (prop === "basementSafetyEnabled" && el.checked && !state.enabledFloors.includes("B1")) {
          state.enabledFloors.unshift("B1");
          ["b_garage", "b_tech"].forEach((rid) => { if (!state.selectedRooms.includes(rid)) state.selectedRooms.push(rid); });
        }
        state.preset = "custom";
        markCustomized();
        syncAllInputsFromState();
        rebuildScene();
        updateIdealCamera();
      });
    });

    // Live Scenes
    document.querySelectorAll(".planner-scene-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyScene(btn.dataset.scene, false));
    });

    // Toolbar & Demo Test Buttons
    document.getElementById("plannerTestDemoBtn")?.addEventListener("click", runLive3DTest);
    document.getElementById("plannerResetDefaultBtn")?.addEventListener("click", resetToDefault3DDemo);
    document.getElementById("plannerServerBtn")?.addEventListener("click", () => {
      state.serverOnline = !state.serverOnline;
      rebuildScene();
      syncToolbarState();
    });
    document.getElementById("plannerLightsBtn")?.addEventListener("click", () => {
      const anyOff = activeRooms.some((r) => !roomLightsOn[r.id]);
      if (!state.serverOnline) {
        if (typeof window.showToast === "function") window.showToast(tr("hudSmartOffWarn", "Server is OFF — click the glowing SW wall switches!"), "warning");
        return;
      }
      activeRooms.forEach((r) => { roomLightsOn[r.id] = anyOff; spawnPulse(NODES.serverActive, r.espPos, "#fbbf24"); });
      updateScreenTextures();
    });
    document.getElementById("plannerOrbitBtn")?.addEventListener("click", () => { state.autoOrbit = !state.autoOrbit; syncToolbarState(); });
    document.getElementById("plannerDayBtn")?.addEventListener("click", () => { state.isDayMode = !state.isDayMode; syncToolbarState(); });
    document.getElementById("plannerResetBtn")?.addEventListener("click", () => { camTarget.yaw = 0.44; updateIdealCamera(); });

    // Quote & Consultation CTA Navigation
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
      renderRoomPicker();
      rebuildFloorViewBar();
      renderBOM();
      syncToolbarState();
      syncModePill();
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
    document.getElementById("plannerOrbitBtn")?.classList.toggle("active", state.autoOrbit);
    document.getElementById("plannerDayBtn")?.classList.toggle("active", state.isDayMode);
  }

  bindControls();
  syncAllInputsFromState();
  rebuildScene();
  updateIdealCamera();
  syncToolbarState();
  requestAnimationFrame(frame);
})();
