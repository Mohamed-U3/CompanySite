/**
 * U3 Smart — Site-Wide Bilingual (English / Arabic) & RTL Engine
 * Persists preference in localStorage ("u3_lang"), flips html[dir="rtl"],
 * translates static text, placeholders, data-i18n keys, and dynamically loaded API cards.
 */
if (!window.__u3I18nLoaded) {
  window.__u3I18nLoaded = true;

  const LANG_KEY = "u3_lang";

  // Explicit key-based translations (used by interactive widgets & 3D Planner)
  const KEYS = {
    en: {
      langBtnLabel: "عربي",
      langBtnTitle: "Switch to Arabic (العربية)",
      toastAr: "تم التبديل إلى اللغة العربية",
      toastEn: "Switched to English",
      // 3D Planner UI
      plannerKicker: "Interactive 3D System Configurator",
      plannerTitle: "Design Your Smart Home & Preview It Live in 3D",
      plannerSub: "Choose your property type, package preset, or customize individual smart living, security, safety, energy, outdoor, and AI modules — then test real home scenes and fail-safe controls live in 3D.",
      tabSetup: "Setup",
      tabLiving: "Living",
      tabSafety: "Safety",
      tabEnergy: "Energy",
      tabControl: "Control",
      lblPropertyType: "Property Type",
      propApartment: "Apartment",
      propVilla: "Villa / Luxury",
      propOffice: "Office",
      propHotel: "Hotel Suite",
      lblPresets: "Quick Package Starting Points",
      presetStarter: "Smart Starter",
      presetComfort: "Smart Comfort",
      presetSecurity: "Smart Security",
      presetEnergy: "Smart Energy",
      presetPremium: "Premium Full",
      lblArchitecture: "System Architecture",
      archHybrid: "Hybrid (Recommended)",
      archWireless: "Wireless Mesh",
      archWired: "Wired KNX / DALI",
      lblSelectRooms: "Select Indoor Rooms",
      lblSelectOutdoor: "Select Outdoor Zones (Optional)",
      roomLiving: "Living Room",
      roomDining: "Dining Room",
      roomKitchen: "Kitchen",
      roomCorridor: "Corridor & Foyer",
      roomBed1: "Master Bedroom",
      roomBed2: "Second Bedroom",
      roomBath: "Bathroom",
      roomToilet: "Guest Toilet",
      zoneGarden: "🌱 Garden & Irrigation",
      zonePool: "🏊 Swimming Pool",
      zoneGate: "🚗 Main Gate & Garage",
      zoneSolar: "☀️ Solar & Battery",
      zoneEv: "⚡ EV Charger",
      minRoomWarn: "At least 1 indoor room must remain selected.",
      plannerRooms: "Rooms / Zones",
      plannerSwitches: "Lighting Switches / Relays",
      plannerCameras: "CCTV Security Cameras",
      plannerDefiter: "2-Way Defiter Wall Switches",
      plannerDefiterSub: "100% fail-safe physical wall switches (works even if server/Wi-Fi is OFF)",
      optRgb: "RGB, Dimming & Circadian Lighting",
      optRgbSub: "Tunable warm-to-cool white, dimming, cove strips & Party/Movie ambiance",
      optMotion: "Motion, Presence & Night-Path Lighting",
      optMotionSub: "Automatic corridor night-path, step lighting & occupancy triggers",
      optCurtains: "Motorized Smart Curtains & Blinds",
      optCurtainsSub: "Sunlight/sunrise schedules, Movie privacy & manual override (animated in 3D)",
      plannerAc: "Smart AC / HVAC & Air Quality",
      plannerAcSub: "Smart thermostat/IR AC control, temp, humidity & CO2 monitoring",
      optAudio: "Multi-Room Audio & Home Cinema",
      optAudioSub: "Independent ceiling audio zones, background music & announcements",
      plannerTv: "Smart TV & Compatible Appliances",
      plannerTvSub: "Live TV dashboard/cameras, smart water heater, coffee & washer alerts",
      optBathroom: "Smart Bathroom Automation",
      optBathroomSub: "Backlit smart mirror, humidity exhaust fan & heated-floor control",
      plannerLock: "Biometric Smart Lock & Video Doorbell",
      plannerLockSub: "Fingerprint, PIN/RFID, temporary guest access & video doorbell intercom",
      optContacts: "Door/Window Contact & Perimeter Sensors",
      optContactsSub: "Instant open-door/window alerts, glass-break & Away Mode arming",
      optGate: "Automatic Main Gate & Smart Garage",
      optGateSub: "Remote sliding gate, garage bay & gate-left-open alerts (animated in 3D)",
      optFireGas: "Fire, Smoke & Gas Safety (+ Shutoff Valve)",
      optFireGasSub: "Certified smoke/CO/gas leak alerts & approved automatic gas shutoff valve",
      optWaterLeak: "Water-Leak Sensors & Auto Water Shutoff",
      optWaterLeakSub: "Kitchen/bathroom flood pucks + motorized main valve shutoff protection",
      optElderly: "Elderly Care & Accessibility Kit",
      optElderlySub: "Bedside SOS emergency call button, night-path lights & family alerts",
      optEnergy: "Whole-Home Energy Meter & Load Shedding",
      optEnergySub: "Circuit-level kW monitoring, standby detection & priority peak-load control",
      optSolar: "Solar Inverter & Battery Monitoring",
      optSolarSub: "Live solar/grid/battery/generator telemetry (spawns 3D solar array)",
      optEv: "EV Charger Load Coordination",
      optEvSub: "Smart garage wallbox balanced against total home electrical load",
      optGarden: "Smart Garden Irrigation & Outdoor Lights",
      optGardenSub: "Soil-moisture & weather-aware sprinklers + garden path bollards in 3D",
      optPool: "Swimming Pool Automation",
      optPoolSub: "Pool temperature, pump schedule, water level & LED underwater scenes",
      plannerTablet: "Wall-Mounted Tablet & 3D Digital Twin",
      plannerTabletSub: "Dedicated flush architectural touchscreen + interactive floor-plan dashboard",
      plannerAlexa: "Voice Control & AI Home Assistant",
      plannerAlexaSub: "Natural-language scenes, Alexa/Echo integration & smart energy/camera insights",
      lblLiveScenes: "Live Scenes:",
      sceneWelcome: "🏡 Welcome Home",
      sceneMovie: "🎬 Movie Mode",
      sceneNight: "🌙 Good Night",
      sceneParty: "🎉 Party RGB",
      sceneAway: "🔒 Away Mode",
      sceneSafety: "⚠️ Kitchen Safety Test",
      plannerServerOn: "Home Server: ON (~12ms LAN)",
      plannerServerOff: "Server OFF (Fail-Safe Test)",
      plannerLightsAll: "Toggle All Lights",
      plannerResetCam: "Reset 3D View",
      plannerAutoOrbit: "Auto-Orbit",
      plannerDayNight: "Day / Evening",
      plannerBomTitle: "Your Custom U3 Smart Architecture Summary",
      plannerDisclaimer: "Technical Scope Note: Final hardware selection, wiring/neutral availability, protocol compatibility, and quotation are confirmed following an on-site engineering survey. Life-safety and accessibility features complement — and never replace — certified independent alarm systems.",
      plannerQuoteBtn: "Request Quote for This Exact Setup",
      plannerBookBtn: "Book Consultation With This Plan",
      plannerTip: "Drag to orbit 3D • Scroll/Pinch to zoom • Click glowing SW switches, room labels, Curtains, Gate, Alexa, Lock, or SOS directly in 3D",
      tagReady: "Ready to Install",
      tagIntegration: "Integration",
      tagSurvey: "Site Survey",
      bomServer: "Local Home Assistant Server (100% Cloud-Free)",
      bomEspNodes: "ESP32-C3 Mini + Solid-State Relay (SSR) Room Boxes",
      bomWiredNodes: "Wired KNX / DALI / RS485 Room Actuator Channels",
      bomChannels: "Independent 220V Smart Lighting Channels",
      bomDefiter: "2-Way Defiter (SPDT) Fail-Safe Physical Wall Switches",
      bomRgb: "RGB / Circadian Tunable Cove Lighting & Dimming Zones",
      bomMotion: "Motion / Presence & Night-Path Lighting Sensors",
      bomCurtains: "Motorized Smart Curtain & Blind Track Controllers",
      bomAc: "Smart AC / HVAC Controllers + Temp/Humidity/CO2 Sensors",
      bomAudio: "Multi-Room Ceiling Audio & Home Cinema Zones",
      bomTv: "Smart TV Dashboard & Compatible Smart Appliances Bridge",
      bomBathroom: "Smart Bathroom Package (Mirror, Humidity Exhaust & Floor Heat)",
      bomLock: "Biometric Smart Door Lock & Video Doorbell",
      bomCameras: "HD Local Security Cameras (NVR + TV Live View)",
      bomContacts: "Door/Window Contact & Perimeter Security Sensors",
      bomGate: "Automatic Main Gate & Smart Garage Access Controller",
      bomFireGas: "Certified Smoke/Gas Leak Detectors + Shutoff Valve Integration",
      bomWaterLeak: "Water-Leak Sensors + Automatic Main Water Shutoff Valve",
      bomElderly: "Elderly Care Accessibility Kit (SOS Call & Night-Path Routines)",
      bomEnergy: "Whole-Home Smart Energy Meter & Priority Load Management",
      bomSolar: "Solar Inverter & Battery Storage Monitoring Integration",
      bomEv: "EV Charger Load Coordination Integration",
      bomGarden: "Smart Garden Irrigation, Soil Sensors & Outdoor Lighting",
      bomPool: "Swimming Pool Temperature & Pump Automation",
      bomTablet: "Flush Wall-Mounted Home Control Tablet & Digital Twin",
      bomAlexa: "Voice Control & AI Home Assistant Node (Alexa / Local)",
      hudServerOn: "HOME SERVER: ONLINE • 12ms LOCAL LAN",
      hudServerOff: "HOME SERVER: OFF • DEFITER MANUAL FAIL-SAFE ACTIVE",
      hudSafetyBanner: "KITCHEN SAFETY ALERT • SHUTOFF VALVES CLOSED",
      hudArmedBanner: "SECURITY ARMED • SENSORS & CAMERAS MONITORING",
      hudSmartOffWarn: "Server is OFF — click the glowing SW wall switches to test 2-Way Defiter fail-safe!",
      hudDefiterProof: "Fail-Safe Proven! Manual 2-Way Defiter wall switch toggled room lights directly even with Server OFF.",
      hudSafetyToast: "Kitchen Safety Test: Alarm triggered, shutoff valves closed, and escape corridor lit. (Requires certified safety devices.)",
      pillarsKicker: "Complete Connected Experiences",
      pillarsTitle: "Four Pillars of Every U3 Smart Residence",
      pillarsSub: "We engineer outcomes and daily comfort — not disconnected gadgets.",
      pillarLivingTitle: "Smart Living",
      pillarLivingDesc: "Lighting scenes, motorized shading, adaptive climate, multi-room audio, and connected appliances working in harmony.",
      pillarProtectTitle: "Smart Protection",
      pillarProtectDesc: "CCTV, biometric access, automatic gates, perimeter sensors, plus certified fire, gas, and water-leak shutoff protection.",
      pillarEnergyTitle: "Smart Efficiency",
      pillarEnergyDesc: "Whole-home energy meters, priority load shedding, HVAC optimization, solar & battery monitoring, and EV charging balance.",
      pillarIntelTitle: "Smart Intelligence",
      pillarIntelDesc: "Local-first Home Assistant control, 3D digital twin dashboards, voice & AI routines, and proactive system health alerts.",
      lifecycleKicker: "End-to-End Engineering Lifecycle",
      lifecycleSub: "From technical site survey and electrical drawings to commissioning, documentation backups, and long-term care.",
      lc1Title: "Consultation & Site Survey",
      lc1Desc: "Inspect floor plan, distribution board, neutral wiring, AC/curtain equipment, and network coverage.",
      lc2Title: "Design & Electrical Drawings",
      lc2Desc: "Define Hybrid, Wireless, or Wired KNX/DALI architecture, bill of quantities, and clear wiring drawings.",
      lc3Title: "Supply & Installation",
      lc3Desc: "Supply verified hardware or custom controllers and execute clean installation with fail-safe manual overrides.",
      lc4Title: "Network & Automation Programming",
      lc4Desc: "Configure local Home Assistant, segmented Wi-Fi/VLANs, integrated scenes, and multi-device dashboards.",
      lc5Title: "Commissioning & User Training",
      lc5Desc: "Test every circuit and offline fail-safe path, train your family/team, and hand over full configuration backups.",
      lc6Title: "Warranty, Support & Expansion",
      lc6Desc: "Preventive maintenance, remote troubleshooting, recovery backups, and modular room-by-room expansion.",
    },
    ar: {
      langBtnLabel: "EN",
      langBtnTitle: "Switch to English",
      toastAr: "تم التبديل إلى اللغة العربية",
      toastEn: "Switched to English",
      // 3D Planner UI
      plannerKicker: "مُصمّم النظام الذكي ثلاثي الأبعاد",
      plannerTitle: "صمّم منزلك الذكي وشاهد النتيجة فورًا بتقنية 3D",
      plannerSub: "اختر نوع العقار أو الباقة المبدئية أو خصّص كل نظام بحرية — الإضاءة، الستائر، التكييف، الأمان، الغاز والماء، الطاقة الشمسية، الحديقة والمسبح، والذكاء الاصطناعي — وجرّب المشاهد الحية مباشرةً في 3D.",
      tabSetup: "العقار",
      tabLiving: "المعيشة",
      tabSafety: "الأمان",
      tabEnergy: "الطاقة",
      tabControl: "التحكم",
      lblPropertyType: "نوع العقار",
      propApartment: "شقة سكنية",
      propVilla: "فيلا / فاخرة",
      propOffice: "مكتب / تجاري",
      propHotel: "جناح فندقي",
      lblPresets: "باقات مبدئية قابلة للتخصيص",
      presetStarter: "البداية الذكية",
      presetComfort: "الراحة الذكية",
      presetSecurity: "الأمان والحماية",
      presetEnergy: "إدارة الطاقة",
      presetPremium: "أتمتة كاملة فاخرة",
      lblArchitecture: "بنية وتأسيس النظام",
      archHybrid: "هجين (موصى به)",
      archWireless: "لاسلكي (Wi-Fi/Zigbee)",
      archWired: "سلكي (KNX / DALI)",
      lblSelectRooms: "اختر الغرف الداخلية بالضبط",
      lblSelectOutdoor: "اختر المناطق الخارجية (اختياري)",
      roomLiving: "غرفة المعيشة",
      roomDining: "غرفة السفرة",
      roomKitchen: "المطبخ",
      roomCorridor: "الممر والمدخل",
      roomBed1: "النوم الرئيسية",
      roomBed2: "غرفة النوم 2",
      roomBath: "الحمام",
      roomToilet: "حمام الضيوف",
      zoneGarden: "🌱 الحديقة والري",
      zonePool: "🏊 حمام السباحة",
      zoneGate: "🚗 البوابة والجراج",
      zoneSolar: "☀️ الطاقة الشمسية",
      zoneEv: "⚡ شاحن السيارة EV",
      minRoomWarn: "يجب اختيار غرفة داخلية واحدة على الأقل.",
      plannerRooms: "عدد الغرف / المناطق",
      plannerSwitches: "عدد مفاتيح / قنوات الإضاءة",
      plannerCameras: "كاميرات المراقبة (CCTV)",
      plannerDefiter: "مفاتيح ديفيتير (2-Way Defiter)",
      plannerDefiterSub: "مفاتيح حائط عادية آمنة 100% (تعمل حتى لو السيرفر أو الواي فاي مفصول)",
      optRgb: "إضاءة RGB وتعتيم وإضاءة متكيفة (CCT)",
      optRgbSub: "تدرج دافئ/بارد، شرائط إضاءة مخفية ومشاهد سينما وحفلات",
      optMotion: "حساسات الحركة والوجود وإضاءة الممرات الليلية",
      optMotionSub: "تشغيل تلقائي للممرات والسلالم وإضاءة ليلية هادئة عند الحركة",
      optCurtains: "ستائر كهربائية ذكية ومظلات",
      optCurtainsSub: "جداول شروق وغروب وخصوصية وضع السينما (تتحرك مباشرة في 3D)",
      plannerAc: "تحكم ذكي بالتكييف وجودة الهواء (CO2/رطوبة)",
      plannerAcSub: "ثرموستات ذكي أو تحكم IR للتكييف مع حساسات الحرارة والرطوبة وجودة الهواء",
      optAudio: "صوتيات موزعة للغرف والسينما المنزلية",
      optAudioSub: "سماعات سقف مستقلة لكل منطقة، موسيقى هادئة ونداء منزلي",
      plannerTv: "الشاشة الذكية والأجهزة المنزلية المتوافقة",
      plannerTvSub: "عرض لوحة التحكم والكاميرات على التلفزيون، سخان ذكي، قهوة وتنبيهات الغسالة",
      optBathroom: "أتمتة الحمام الذكي",
      optBathroomSub: "مرآة ذكية مضيئة، شفاط رطوبة تلقائي وتحكم بتدفئة الأرضية",
      plannerLock: "قفل باب بالبصمة وإنتركم مرئي (Doorbell)",
      plannerLockSub: "بصمة، رقم سري/كارت، صلاحيات مؤقتة للضيوف وجرس فيديو ذكي",
      optContacts: "حساسات فتح الأبواب والنوافذ والمحيط",
      optContactsSub: "تنبيه فوري عند فتح باب أو نافذة وتفعيل وضع الغياب (Away Mode)",
      optGate: "بوابة رئيسية أوتوماتيكية وجراج ذكي",
      optGateSub: "فتح وإغلاق البوابة عن بُعد وتنبيهات ترك البوابة مفتوحة (متحركة في 3D)",
      optFireGas: "حماية الحريق والدخان والغاز (+ محبس أمان)",
      optFireGasSub: "كواشف دخان وغاز معتمدة مع إغلاق أوتوماتيكي لمحبس الغاز عند التسرب",
      optWaterLeak: "حساسات تسرب المياه ومحبس ماء أوتوماتيكي",
      optWaterLeakSub: "حساسات فيض للمطبخ والحمامات تغلق محبس المياه الرئيسي فورًا",
      optElderly: "نظام رعاية كبار السن وسهولة الوصول",
      optElderlySub: "زر نداء طوارئ بجانب السرير، مسار إضاءة ليلي وتنبيهات فورية للعائلة",
      optEnergy: "عداد طاقة ذكي وإدارة الأحمال الكهربائية",
      optEnergySub: "قياس استهلاك كل دائرة وفصل الأحمال غير الضرورية حسب الأولوية",
      optSolar: "مراقبة الطاقة الشمسية والبطاريات",
      optSolarSub: "متابعة الألواح الشمسية والبطاريات والمولد (تظهر الألواح في 3D)",
      optEv: "شاحن سيارات كهربائية ذكي (EV Charger)",
      optEvSub: "تنظيم شحن السيارة الكهربائية بما يتوازن مع أحمال المنزل",
      optGarden: "ري ذكي للحديقة وإضاءة خارجية",
      optGardenSub: "ري تلقائي حسب رطوبة التربة والطقس مع أعمدة إضاءة حديقة في 3D",
      optPool: "أتمتة حمام السباحة (Pool)",
      optPoolSub: "التحكم بحرارة المسبح، جداول المضخات، مستوى المياه والإضاءة",
      plannerTablet: "تابلت تحكم جداري وتوأم رقمي 3D",
      plannerTabletSub: "شاشة حائط مدمجة مع خريطة تفاعلية للتحكم الكامل بجميع الغرف",
      plannerAlexa: "التحكم الصوتي والمساعد الذكي (AI / Alexa)",
      plannerAlexaSub: "أوامر طبيعية للمشاهد وربط Amazon Alexa وتقارير ذكية للطاقة والأمان",
      lblLiveScenes: "جرّب المشاهد الحية:",
      sceneWelcome: "🏡 العودة للمنزل",
      sceneMovie: "🎬 وضع السينما",
      sceneNight: "🌙 النوم الهادئ",
      sceneParty: "🎉 ألوان الحفل",
      sceneAway: "🔒 وضع السفر والغياب",
      sceneSafety: "⚠️ اختبار أمان المطبخ",
      plannerServerOn: "السيرفر المحلي: يعمل (12ms LAN)",
      plannerServerOff: "إيقاف السيرفر (اختبار الأمان)",
      plannerLightsAll: "تشغيل / إطفاء الإضاءة",
      plannerResetCam: "إعادة ضبط الكاميرا",
      plannerAutoOrbit: "دوران تلقائي",
      plannerDayNight: "نهار / مساء",
      plannerBomTitle: "ملخص مكونات نظام U3 Smart المُصمّم لك",
      plannerDisclaimer: "ملاحظة هندسية: يتم تأكيد الموديلات الدقيقة وتوافر خط النيوترال وتوافق الأجهزة والتسعير النهائي بعد المعاينة الهندسية للموقع. أنظمة الأمان وكبار السن تُكمّل الأنظمة المعتمدة المستقلة ولا تُغني عنها.",
      plannerQuoteBtn: "اطلب عرض سعر لهذا التصميم بالضبط",
      plannerBookBtn: "احجز معاينة واستشارة بهذه المواصفات",
      plannerTip: "اسحب لتدوير المجسم • كبّر بالماوس أو الإصبعين • اضغط مباشرةً على أزرار SW أو أسماء الغرف أو الستائر أو البوابة أو القفل أو SOS في 3D",
      tagReady: "جاهز للتركيب",
      tagIntegration: "تكامل متاح",
      tagSurvey: "بعد المعاينة",
      bomServer: "سيرفر Home Assistant محلي (يعمل 100% بدون إنترنت)",
      bomEspNodes: "وحدات ESP32-C3 Mini + ريليه إلكتروني (SSR) منفصلة للغرف",
      bomWiredNodes: "وحدات تحكم سلكية KNX / DALI / RS485 للغرف",
      bomChannels: "قناة إضاءة ذكية مستقلة (220V)",
      bomDefiter: "مفاتيح حائط ديفيتير (2-Way) آمنة ضد الأعطال",
      bomRgb: "مناطق إضاءة مخفية RGB / CCT قابلة للتعتيم",
      bomMotion: "حساسات حركة ووجود وإضاءة مسار ليلي للممرات",
      bomCurtains: "وحدات مواتير وتحكم بالستائر الكهربائية الذكية",
      bomAc: "وحدات تحكم بالتكييف والمناخ + حساسات حرارة ورطوبة و CO2",
      bomAudio: "مناطق صوتيات سقف موزعة وربط السينما المنزلية",
      bomTv: "ربط الشاشة الذكية Smart TV والأجهزة المنزلية المتوافقة",
      bomBathroom: "باقة الحمام الذكي (مرآة مضيئة، شفاط رطوبة وتدفئة أرضية)",
      bomLock: "قفل باب ذكي بالبصمة وجرس فيديو ذكي (Video Doorbell)",
      bomCameras: "كاميرات مراقبة محلية عالية الدقة (مع عرض على التلفزيون)",
      bomContacts: "حساسات فتح الأبواب والنوافذ وتأمين المحيط",
      bomGate: "وحدة تحكم بالبوابة الرئيسية الأوتوماتيكية والجراج الذكي",
      bomFireGas: "كواشف دخان وغاز معتمدة مع ربط محبس الغاز الأوتوماتيكي",
      bomWaterLeak: "حساسات تسرب المياه مع محبس إغلاق رئيسي أوتوماتيكي",
      bomElderly: "باقة رعاية كبار السن (زر طوارئ SOS ومسار إضاءة ليلي)",
      bomEnergy: "عداد طاقة ذكي للمنزل وإدارة الأحمال حسب الأولوية",
      bomSolar: "ربط ومراقبة إنفرتر الطاقة الشمسية والبطاريات",
      bomEv: "تكامل وتنظيم شاحن السيارة الكهربائية (EV Charger)",
      bomGarden: "ري حديقة ذكي بحساسات تربة وإضاءة خارجية",
      bomPool: "أتمتة حرارة ومضخات وإضاءة حمام السباحة",
      bomTablet: "تابلت تحكم جداري مدمج مع لوحة تحكم ثلاثية الأبعاد",
      bomAlexa: "تحكم صوتي ومساعد منزلي ذكي (Amazon Alexa / AI)",
      hudServerOn: "السيرفر المحلي: متصل • استجابة محلية فورية",
      hudServerOff: "السيرفر متوقف • مفاتيح الديفيتير اليدوية تعمل بأمان 100%",
      hudSafetyBanner: "تنبيه أمان المطبخ • تم إغلاق محابس الغاز والماء تلقائيًا",
      hudArmedBanner: "وضع الحماية مفعّل • مراقبة الحساسات والكاميرات نشطة",
      hudSmartOffWarn: "السيرفر متوقف — اضغط على أزرار SW المضيئة لتجربة الديفيتير اليدوي الآمن!",
      hudDefiterProof: "تم إثبات الأمان! مفتاح الديفيتير اليدوي تحكّم بإضاءة الغرفة مباشرةً رغم توقف السيرفر.",
      hudSafetyToast: "اختبار أمان المطبخ: تم تفعيل الإنذار وإغلاق المحابس وإضاءة ممر الخروج. (يتطلب معدات أمان معتمدة.)",
      pillarsKicker: "تجربة منزل متكامل وليست مجرد أجهزة",
      pillarsTitle: "أربعة ركائز لكل مشروع من U3 Smart",
      pillarsSub: "نصمم الراحة والأمان والكفاءة كتجربة يومية متناغمة.",
      pillarLivingTitle: "معيشة ذكية (Smart Living)",
      pillarLivingDesc: "مشاهد الإضاءة، الستائر الكهربائية، التكييف المتكيف، الصوتيات الموزعة، والأجهزة المتصلة بتناغم تام.",
      pillarProtectTitle: "حماية ذكية (Smart Protection)",
      pillarProtectDesc: "كاميرات المراقبة، البصمة، البوابات الأوتوماتيكية، وحماية معتمدة ضد الحريق والغاز وتسرب المياه.",
      pillarEnergyTitle: "كفاءة الطاقة (Smart Efficiency)",
      pillarEnergyDesc: "عدادات طاقة ذكية، إدارة الأحمال، تحسين التكييف، مراقبة الطاقة الشمسية والبطاريات، وشواحن EV.",
      pillarIntelTitle: "ذكاء متقدم (Smart Intelligence)",
      pillarIntelDesc: "تحكم محلي بالكامل عبر Home Assistant، توأم رقمي 3D، أوامر صوتية وذكاء اصطناعي وتنبيهات استباقية.",
      lifecycleKicker: "دورة تنفيذ هندسية متكاملة",
      lifecycleSub: "من المعاينة الهندسية والرسومات الكهربائية وحتى التشغيل والنسخ الاحتياطي والصيانة المستمرة.",
      lc1Title: "1. الاستشارة والمعاينة الموقعية",
      lc1Desc: "فحص المخطط، لوحة التوزيع، خط النيوترال، أجهزة التكييف والستائر، وتغطية الشبكة.",
      lc2Title: "2. التصميم والرسومات الكهربائية",
      lc2Desc: "تحديد البنية (هجين، لاسلكي، أو KNX/DALI سلكي)، جدول الكميات، ومخططات التوصيل.",
      lc3Title: "3. التوريد والتركيب الاحترافي",
      lc3Desc: "توريد أجهزة معتمدة أو وحدات مخصصة وتركيب نظيف مع الحفاظ على التشغيل اليدوي الآمن.",
      lc4Title: "4. إعداد الشبكة وبرمجة المشاهد",
      lc4Desc: "تهيئة Home Assistant المحلي، تقسيم شبكة الواي فاي/VLANs، وبرمجة المشاهد ولوحات التحكم.",
      lc5Title: "5. الاختبار والتسليم والتدريب",
      lc5Desc: "فحص كل دائرة واختبار التشغيل بدون إنترنت، تدريب الأسرة أو الفريق، وتسليم النسخ الاحتياطية.",
      lc6Title: "6. الضمان والصيانة والتوسع المستقبلي",
      lc6Desc: "صيانة وقائية، دعم فني عن بُعد، استعادة سريعة للإعدادات، وإمكانية التوسع غرفة بغرفة.",
    },
  };

  // Comprehensive English -> Arabic phrase dictionary across all pages & API seed copy
  const AR_PHRASES = {
    // Brand & Navbar
    "Architectural Living": "حياة معمارية ذكية",
    "Home": "الرئيسية",
    "Services": "الخدمات",
    "Pricing": "الباقات والأسعار",
    "Portfolio": "أعمالنا",
    "Case Studies": "مشاريعنا",
    "Studio": "فريقنا",
    "Team": "الفريق",
    "About": "عن الشركة",
    "About Us": "من نحن",
    "Company": "عن الشركة",
    "Journal": "المدونة",
    "Blog": "المدونة",
    "Contact": "تواصل معنا",
    "Contact Us": "تواصل معنا",
    "Book": "احجز",
    "Book Consultation": "احجز استشارة",
    "Client Login": "دخول العملاء",
    "Login": "تسجيل الدخول",
    "Client Portal": "بوابة العميل",
    "Client Portal Login": "دخول بوابة العميل",
    "Logout": "تسجيل الخروج",
    "Dashboard": "لوحة التحكم",
    "My Devices": "أجهزتي",
    "Devices": "الأجهزة",
    "Store": "المتجر",
    "Admin": "الإدارة",
    "Admin Panel": "لوحة الإدارة",
    "3D Demo ↗": "محاكاة 3D ↗",
    "🏠 Launch 3D Live Demo ↗": "🏠 افتح المحاكاة ثلاثية الأبعاد ↗",
    "3D Smart Home Live Demo ↗": "محاكاة المنزل الذكي 3D ↗",

    // Homepage Hero & Stats
    "U3 Smart • Bespoke Connected Architecture": "U3 Smart • هندسة المنازل الذكية المتكاملة",
    "Spaces That Sense, Adapt &": "مساحات تستشعر احتياجك، تتكيّف",
    "Elevate How You Live": "وترتقي بأسلوب حياتك",
    "U3 Smart crafts invisible architectural automation — harmonizing warm circadian lighting, whisper-quiet climate, biometric security, and multi-room acoustics under one effortless interface.": "تبتكر U3 Smart أنظمة أتمتة معمارية غير مرئية — تجمع بين الإضاءة الدافئة الذكية، التحكم الهادئ بالمناخ، الأمان البيومتري، والصوتيات الموزعة في واجهة واحدة سلسة.",
    "🏠 Launch 3D Apartment Demo ↗": "🏠 جرّب محاكاة الشقة 3D الآن ↗",
    "Book Private Consultation →": "احجز استشارة خاصة ←",
    "Residences Crafted": "منزل ذكي مُنفّذ",
    "Avg. Energy Saved": "متوسط توفير الطاقة",
    "Local Mesh Uptime": "استقرار الشبكة المحلية",
    "Concierge Monitoring": "دعم فني ومتابعة",

    // Marquee
    "Circadian Lighting Design": "تصميم الإضاءة الذكية",
    "Matter & Thread Mesh": "شبكات Matter و Thread",
    "Invisible Acoustic Suites": "أنظمة الصوتيات المدمجة",
    "Adaptive Climate Zones": "تكييف ومناخ ذكي للغرف",
    "Biometric Perimeter Security": "أمان محيطي وبصمة ذكية",
    "Zero-Cloud Local Privacy": "خصوصية محلية 100% بدون سحابة",
    "Bespoke Commercial Building IoT": "أتمتة المباني والمشاريع التجارية",

    // Flagship 3D Showcase on Home & Portfolio
    "Featured Latest Work • Interactive 3D WebGL Digital Twin": "أحدث أعمالنا • محاكاة ثلاثية الأبعاد تفاعلية",
    "Latest Flagship Commission • Live 3D WebGL Simulation": "أحدث مشروع متكامل • محاكاة 3D مباشرة",
    "Tour Our Real 8-Room Smart Residence in Interactive 3D": "تجوّل داخل شقة ذكية حقيقية من 8 غرف بتقنية 3D",
    "Explore our latest real-world Home Assistant deployment in full 3D WebGL. Orbit through": "استكشف أحدث تنفيذ واقعي لنظام Home Assistant بتقنية 3D WebGL الكاملة. تجوّل داخل",
    "8 rooms & 41 lighting relays": "8 غرف و 41 خط إضاءة ذكي",
    ", test": "، واختبر وحدات",
    "per-room ESP32-C3 Mini + Solid-State Relay (SSR)": "ESP32-C3 Mini + ريليه إلكتروني (SSR) لكل غرفة",
    "modules, and flip physical": "، وجرّب الضغط على مفاتيح الحائط",
    "2-Way Defiter (ديفيتير)": "الديفيتير (2-Way Defiter)",
    "wall switches on the 3D walls — proving 100% fail-safe control even when Wi-Fi or the server is turned OFF.": "على الحوائط ثلاثية الأبعاد — لتثبت أمان التشغيل اليدوي 100% حتى عند إيقاف السيرفر أو الواي فاي.",
    "8-Room Local Home Assistant & Fail-Safe Defiter Residence": "شقة ذكية من 8 غرف بنظام Home Assistant المحلي ومفاتيح الديفيتير الآمنة",
    "🏠 8 Rooms • 41 Relays": "🏠 8 غرف • 41 خط إضاءة",
    "🏠 8 Rooms • 41 Relays • 2 Cameras": "🏠 8 غرف • 41 خط إضاءة • كاميرتان",
    "🔌 ESP32-C3 + SSR + 2-Way Defiter": "🔌 ESP32-C3 + ريليه SSR + ديفيتير",
    "🔌 Live 2-Way Defiter Circuit Lab": "🔌 مخطط دائرة الديفيتير التفاعلي",
    "⚡ ~12ms Local Home Assistant": "⚡ استجابة محلية 12ms بدون إنترنت",
    "📱 Phone • Wall Tablet • Smart TV • Alexa": "📱 هاتف • تابلت جداري • Smart TV • أليكسا",
    "📱 Phone • Tablet • Smart TV • Alexa": "📱 هاتف • تابلت • Smart TV • أليكسا",
    "🌐 7-Step Guided Demo (EN / عربي)": "🌐 جولة تعريفية من 7 خطوات (عربي / EN)",
    "🌐 Guided Demo (EN / عربي)": "🌐 جولة تعريفية تفاعلية (عربي / EN)",
    "Open Fullscreen 3D Simulation ↗": "افتح المحاكاة بملء الشاشة ↗",
    "Launch Fullscreen 3D Demo ↗": "افتح العرض 3D بملء الشاشة ↗",
    "▶ Load Interactive 3D Inside Page": "▶ شغّل العرض 3D داخل الصفحة",
    "▶ Test Interactive 3D Inline": "▶ جرّب العرض 3D هنا مباشرة",
    "U3 Smart 3D Residence": "منزل U3 Smart ثلاثي الأبعاد",
    "• WebGL1 Live Twin": "• محاكاة WebGL مباشرة",
    "Fullscreen ↗": "ملء الشاشة ↗",
    "Open Site ↗": "افتح الموقع ↗",
    "Open Fullscreen in New Tab ↗": "افتح في نافذة كاملة ↗",
    "Close Preview ✖": "إغلاق المعاينة ✖",
    "Close ✖": "إغلاق ✖",
    "Interactive 3D Apartment & Circuit Lab": "شقة ثلاثية الأبعاد + مختبر الدوائر الكهربائية",
    "Real Hardware & Software Digital Twin": "نسخة رقمية مطابقة للنظام والهاردوير الحقيقي",
    "Includes live 2-Way Defiter electrical schematic, CAM01/CAM02 Smart TV feeds, Server-OFF fail-safe test, and pinch-to-zoom 3D orbit.": "يتضمن مخطط توصيل الديفيتير الحي، بث كاميرات CAM01/CAM02 على التلفزيون، اختبار توقف السيرفر، وتدوير كامل للشقة.",
    "Orbit any room, click physical 3D wall switches, test Server-OFF fail-safe mode, or run the 7-step client walkthrough.": "تجوّل في كل غرفة، اضغط على مفاتيح الحائط ثلاثية الأبعاد، جرّب إيقاف السيرفر، أو ابدأ الجولة التعريفية.",
    "Launch 3D Site ↗": "افتح موقع الـ 3D ↗",
    "Open 3D Demo ↗": "افتح العرض 3D ↗",
    "Embed Live Here": "عرض مباشر هنا",
    "Interactive 3D Smart Home Simulation (Live WebGL)": "محاكاة المنزل الذكي ثلاثية الأبعاد (مباشر)",
    "Live 3D Smart Home Simulation": "محاكاة المنزل الذكي ثلاثية الأبعاد",

    // Signature Pillars
    "The U3 Smart Standard": "معايير U3 Smart الهندسية",
    "Designed Like Architecture. Engineered Like Aerospace.": "تصميم بمستوى العمارة الفاخرة. هندسة بدقة الطيران.",
    "Warm Circadian Lighting": "إضاءة دافئة متناغمة مع يومك",
    "Tunable architectural luminaires shift naturally from crisp 5000K morning daylight to soothing 2200K candlelight every evening.": "إضاءة معمارية ذكية تتدرج تلقائيًا من ضوء النهار النقي صباحًا إلى إضاءة مسائية دافئة ومريحة.",
    "Sovereign Local Intelligence": "ذكاء محلي مستقل وخصوصية كاملة",
    "Your residence responds in under 15 milliseconds over encrypted local networks — never dependent on third-party clouds.": "يستجيب منزلك في أقل من 15 مللي ثانية عبر شبكة محلية مشفّرة — دون الاعتماد على الإنترنت أو خوادم خارجية.",
    "Flush Wall Aesthetics": "أناقة جدارية بلا فوضى",
    "No plastic clutter. Brushed brass keypads, concealed sensors, and one unified U3 Smart glass console for every room.": "بدون أي أجهزة عشوائية. لوحات أنيقة ومفاتيح حائط متناسقة وحساسات مخفية تحت تحكم واحد متكامل.",

    // Sections & API Seeded Copy (Services, Case Studies, Testimonials, Team)
    "Capabilities": "قدراتنا وخدماتنا",
    "End-to-End Architectural Services": "خدمات متكاملة من التصميم حتى التشغيل",
    "From blueprint consulting with your interior architect to white-glove installation and 24/7 care.": "من الاستشارة الهندسية مع مصمم الديكور وحتى التركيب والتدريب والدعم الفني على مدار الساعة.",
    "Explore capability →": "استكشف الخدمة ←",
    "Selected Commissions": "مختارات من أعمالنا",
    "Signature Installations": "مشاريع مميزة مُنفّذة",
    "Measured energy savings, effortless ambiance, and proven ROI across homes and commercial estates.": "توفير حقيقي للطاقة، راحة يومية ملموسة، وجودة تنفيذ عالية في المشاريع السكنية والتجارية.",
    "🏠 Launch 3D Live Demo ↗": "🏠 افتح العرض 3D المباشر ↗",
    "🏠 Launch Interactive 3D Live Demo ↗": "🏠 جرّب المحاكاة 3D التفاعلية ↗",
    "Details →": "التفاصيل ←",
    "Read case study →": "اقرأ تفاصيل المشروع ←",
    "Client Perspectives": "آراء عملائنا",
    "Trusted by Homeowners & Visionary Brands": "ثقة ملاك المنازل والشركات الرائدة",
    "Private Showroom & Site Walkthroughs": "جولات استشارية ومعاينة موقعية",
    "Ready to Commission Your U3 Smart Space?": "جاهز لتحويل مساحتك إلى نظام U3 Smart؟",
    "Meet with a U3 Smart systems architect to blueprint lighting, climate, security, and custom automation for your property.": "تواصل مع مهندسي U3 Smart لتخطيط الإضاءة، التكييف، الأمان، والأتمتة المخصصة لمنزلك أو مشروعك.",
    "Book Showroom Session →": "احجز جلسة استشارية ←",
    "Request Custom Proposal": "اطلب عرض سعر مخصص",

    // Seeded Services
    "Smart Home Implementation": "تنفيذ المنزل الذكي المتكامل",
    "Full-residence architectural integration": "تكامل معماري كامل للمنزل",
    "Complete smart residence design and installation — circadian lighting, whisper-quiet climate, biometric security, and spatial audio unified under one U3 Smart console.": "تصميم وتنفيذ كامل للمنزل الذكي — إضاءة ذكية، تكييف، أمان، وصوتيات موحدة في لوحة تحكم U3 Smart واحدة.",
    "IoT Consulting": "الاستشارات الهندسية للأنظمة الذكية",
    "Executive & architectural IoT strategy": "تخطيط واستراتيجية الأتمتة للمشاريع",
    "We partner with architects, developers, and enterprises to plan, specify, and deploy connected building systems that cut energy draw and elevate occupant comfort.": "نتعاون مع المهندسين والمطورين لتصميم وتحديد أفضل حلول المنازل والمباني الذكية لتقليل استهلاك الطاقة.",
    "Custom IoT Development": "تطوير أنظمة وهاردوير مخصص",
    "Bespoke firmware, apps & cloud": "برمجة متحكمات وتطبيقات مخصصة",
    "Tailored embedded firmware, branded client apps, and resilient telemetry platforms engineered specifically for your hardware or commercial estate.": "تطوير برمجيات ESP32 والأنظمة المدمجة وتطبيقات التحكم المخصصة لاحتياجاتك السكنية أو التجارية.",
    "24/7 Concierge & Maintenance": "الصيانة والدعم الفني 24/7",
    "Maintenance & Support": "الصيانة والدعم الفني",
    "Proactive system stewardship": "رعاية ومتابعة مستمرة للنظام",
    "Continuous health diagnostics, zero-downtime firmware care, and priority on-site engineering support to keep every room effortless.": "متابعة استباقية، تحديثات آمنة للنظام، ودعم فني سريع لضمان استمرارية العمل بأعلى كفاءة.",
    "Architectural blueprint design": "تصميم المخطط الهندسي الذكي",
    "Flush keypad & sensor installation": "تركيب المفاتيح والحساسات المدمجة",
    "Local Matter/Thread integration": "ربط محلي عبر بروتوكولات Matter و Thread",
    "White-glove training & handover": "تدريب شامل وتسليم احترافي",
    "Master IoT specification": "توصيف كامل لأنظمة إنترنت الأشياء",
    "Protocol & hardware selection": "اختيار أفضل البروتوكولات والهاردوير",
    "Vendor & MEP coordination": "التنسيق الهندسي مع مقاولي الكهرباء والتكييف",
    "Energy ROI modeling": "حساب العائد وتوفير الطاقة المتوقع",
    "Embedded firmware engineering": "برمجة وتطوير الأنظمة المدمجة (ESP32)",
    "iOS, Android & web consoles": "تطبيقات تحكم للويب و iOS و Android",
    "Encrypted local/cloud APIs": "واجهات برمجية مشفّرة (محلية وسحابية)",
    "Automated fleet OTA updates": "تحديثات هوائية آمنة ومستمرة (OTA)",
    "24/7 remote health telemetry": "مراقبة حالة النظام عن بُعد 24/7",
    "Zero-downtime security updates": "تحديثات أمان بدون توقف للخدمة",
    "Priority on-site dispatch": "أولوية الزيارات الميدانية للدعم الفني",
    "Seasonal scene tuning": "ضبط وتحديث المشاهد الموسمية",
    "implementation": "تنفيذ متكامل",
    "consulting": "استشارات هندسية",
    "development": "تطوير مخصص",
    "maintenance": "صيانة ودعم",

    // Seeded Case Studies & Testimonials
    "8-Zone Smart Residence — Local Home Assistant & Fail-Safe Defiter System": "شقة ذكية من 8 مناطق — نظام Home Assistant محلي ومفاتيح ديفيتير آمنة",
    "U3 Smart Flagship Residence": "المشروع الرائد من U3 Smart",
    "Interactive 3D WebGL Twin": "محاكاة 3D تفاعلية حية",
    "Engineered per-room ESP32-C3 Mini + Solid-State Relay (SSR) modules wired in 2-Way Defiter (SPDT) circuits to manual wall switches, unified on a 100% local Home Assistant server across Phone, Wall Tablet, Smart TV, and Alexa — complete with a bilingual (EN/AR) 3D WebGL simulation.": "تصميم وحدات ESP32-C3 Mini مع ريليه إلكتروني SSR لكل غرفة موصّلة بدوائر ديفيتير (2-Way) مع مفاتيح الحائط العادية، مدمجة على سيرفر Home Assistant محلي 100% يعمل عبر الهاتف والتابلت والشاشة الذكية وأليكسا — مع محاكاة 3D تفاعلية ثنائية اللغة.",
    "Executive Headquarters Retrofit": "تحديث مقر إداري ذكي",
    "TechStart Studio": "استوديو TechStart",
    "Commercial Architecture": "عمارة تجارية ذكية",
    "Deployed U3 Smart circadian luminaires, occupancy sensors, and zone climate automation unified under one glass console.": "تنفيذ إضاءة ذكية متكيفة وحساسات حضور وتحكم بالتكييف لكل منطقة ضمن لوحة تحكم موحدة من U3 Smart.",
    "Climate-Critical Vault Telemetry": "نظام مراقبة مخازن التبريد",
    "ColdChain Logistics": "شركة ColdChain للوجستيات",
    "Precision Storage": "مراقبة بيئية دقيقة",
    "Engineered a wireless industrial sensor mesh with instant anomaly alerts and automated compliance logs.": "تصميم شبكة حساسات لاسلكية صناعية مع تنبيهات فورية وتقارير متابعة آلية لدرجات الحرارة والرطوبة.",
    "Penthouse Autonomous Living Suite": "بنتهاوس ذكي متكامل",
    "Private Residence": "سكن خاص فاخر",
    "Luxury Residential": "سكني فاخر",
    "Integrated brushed-brass keypads, concealed ceiling audio, and local Matter/Thread automation with 4 signature scenes.": "دمج لوحات مفاتيح أنيقة وصوتيات سقف مخفية وأتمتة محلية سريعة بأربعة مشاهد مخصصة.",
    "U3 Smart transformed our office into a fully automated workspace. The lighting and climate controls alone cut our energy bills by 30%.": "حوّلت U3 Smart مكتبنا إلى بيئة عمل ذكية بالكامل. أنظمة الإضاءة والتكييف وحدها خفّضت فاتورة الكهرباء بنسبة 30%.",
    "U3 Smart transformed our headquarters into a warm, effortlessly intelligent environment. Architectural lighting and climate automation alone cut our energy draw by 30%.": "حوّلت U3 Smart مقرنا إلى مساحة ذكية مريحة وسلسة. الإضاءة المعمارية وأتمتة المناخ وحدها خفّضت استهلاك الطاقة بنسبة 30%.",
    "Their custom IoT development team built us a sensor network that tracks equipment health in real-time. Downtime has dropped significantly.": "قام فريق التطوير المخصص ببناء شبكة حساسات تتابع حالة المعدات لحظة بلحظة، مما قلّل الأعطال بشكل كبير.",
    "The U3 Smart engineering team built a bespoke sensor and environmental network that monitors every zone in real time with zero visual clutter.": "بنَى فريق مهندسي U3 Smart شبكة حساسات ومراقبة بيئية مخصصة لكل منطقة لحظيًا بدون أي فوضى بصرية.",
    "From smart locks to guest room automation, the implementation was seamless. Our guests love the experience.": "من الأقفال الذكية إلى أتمتة الغرف، كان التنفيذ في غاية السلاسة والاحترافية، والضيوف يعشقون التجربة.",
    "From keyless suite entry to warm evening arrival scenes, U3 Smart delivered a five-star guest experience from day one.": "من الدخول الذكي بدون مفتاح إلى مشاهد الإضاءة المسائية الدافئة، قدمت U3 Smart تجربة خمس نجوم منذ اليوم الأول.",

    // Services Page
    "Our Services": "خدماتنا",
    "Professional IoT implementation, consulting, and development for homes and businesses.": "تنفيذ وتطوير واستشارات أنظمة المنازل الذكية وإنترنت الأشياء للمنازل والشركات.",
    "What We Offer": "ماذا نقدم لك",
    "End-to-end IoT solutions from strategy to deployment and support.": "حلول ذكية متكاملة تبدأ بالتخطيط وتنتهي بالتركيب والدعم المستمر.",
    "Our Process": "خطوات العمل لدينا",
    "From first conversation to ongoing support, we're with you every step.": "من أول استشارة وحتى التشغيل والدعم المستمر، نرافقك في كل خطوة.",
    "Discovery & Consultation": "الاستشارة ومعاينة الاحتياجات",
    "We assess your needs, evaluate your space, and define the right IoT solution for your goals.": "ندرس احتياجاتك، نقيّم مساحتك، ونحدد الحل الذكي الأنسب لأهدافك وميزانيتك.",
    "Design & Planning": "التصميم والتخطيط الهندسي",
    "We create a custom architecture, select hardware, and plan the implementation timeline.": "نصمم مخطط النظام المخصص، نختار أفضل الهاردوير، ونضع جدول التنفيذ بدقة.",
    "Installation & Integration": "التركيب والبرمجة والربط",
    "Our certified technicians install and integrate all devices into a unified system.": "يقوم مهندسونا وفنيونا المعتمدون بتركيب وربط جميع الأجهزة في نظام واحد متناغم.",
    "Training & Support": "التدريب والدعم المستمر",
    "We train your team and provide ongoing monitoring, updates, and support.": "ندربك بالكامل على استخدام النظام ونوفر لك صيانة ومتابعة وتحديثات مستمرة.",
    "See Our Engineering in Action": "شاهد هندستنا على أرض الواقع",
    "Experience Our Real 8-Zone ESP32-C3 + 2-Way Defiter System in 3D": "جرّب نظامنا الحقيقي (8 غرف + ESP32-C3 + مفاتيح ديفيتير) بتقنية 3D",
    "Test how our local Home Assistant server, per-room Solid-State Relays, and fail-safe manual wall switches work together across Phone, Tablet, Smart TV, and Alexa — right in your browser.": "اختبر كيف يعمل سيرفر Home Assistant المحلي مع وحدات الريليه لكل غرفة ومفاتيح الديفيتير الآمنة عبر الهاتف والتابلت والشاشة الذكية وأليكسا — مباشرةً من متصفحك.",
    "🏠 Launch 3D Residence Demo ↗": "🏠 افتح محاكاة الشقة 3D ↗",
    "Ready to build your smart solution?": "جاهز لبناء نظامك الذكي؟",
    "Schedule a free consultation with our IoT experts.": "احجز استشارة مجانية مع مهندسي U3 Smart.",
    "Request a Quote": "اطلب عرض سعر",

    // Portfolio / Case Studies Page
    "Real-world IoT implementations that deliver measurable results.": "تنفيذات حقيقية لأنظمة المنازل والمباني الذكية بنتائج ملموسة.",
    "Our Work": "مشاريعنا المُنفّذة",
    "See how we've helped homes and businesses transform with IoT.": "شاهد كيف حوّلنا المنازل والشركات إلى مساحات ذكية متكاملة.",
    "Solution:": "الحل الهندسي:",
    "Results": "النتائج المحققة",
    "Want similar results?": "هل تريد نتائج مماثلة لمشروعك؟",
    "Let's discuss your IoT project and create a solution tailored to you.": "دعنا نناقش تفاصيل مشروعك ونصمم لك الحل الأنسب.",
    "Start Your Project": "ابدأ مشروعك الآن",

    // Pricing Page
    "Transparent Pricing": "باقات وأسعار واضحة",
    "Simple, transparent pricing for IoT implementation and consulting services.": "تسعير واضح ومرن لخدمات تنفيذ المنازل الذكية والاستشارات.",
    "Choose Your Plan": "اختر الباقة المناسبة لك",
    "Every project is unique. Contact us for a custom quote tailored to your needs.": "كل منزل ومشروع له احتياجاته الخاصة — تواصل معنا لعرض سعر مخصص.",
    "Most Popular": "الأكثر طلبًا",
    "Schedule Consultation": "احجز استشارة",
    "Get a Quote": "احصل على عرض سعر",
    "Sign Up for Support": "اشترك في الدعم الفني",
    "Frequently Asked Questions": "الأسئلة الشائعة",
    "Ready to get started?": "هل أنت جاهز للبدء؟",

    // Team & Company Pages
    "Meet Our Team": "تعرّف على فريقنا",
    "Certified IoT engineers, implementation specialists, and smart home experts.": "مهندسون متخصصون في الأنظمة المدمجة وتصميم وتنفيذ المنازل الذكية.",
    "Experts You Can Trust": "خبراء يمكنك الوثوق بهم",
    "Work with our experts": "اعمل مع خبرائنا",
    "Request a Consultation": "اطلب استشارة",
    "Building connected homes and smarter businesses since day one.": "نبني منازل متصلة وشركات أكثر ذكاءً منذ اليوم الأول.",
    "Our Mission": "رسالتنا",
    "What We Believe": "مبادئنا",
    "What Our Clients Say": "ماذا يقول عملاؤنا",

    // Contact & Appointments Pages
    "Planning a new build, a renovation or a smarter workplace? Tell us about your space and a U3 Smart systems architect will get back to you.": "هل تخطط لبناء جديد، تشطيب شقة، أو مكتب ذكي؟ أخبرنا عن مساحتك وسيتواصل معك مهندس أنظمة من U3 Smart.",
    "Have a question or need a custom IoT solution? We'd love to hear from you.": "لديك سؤال أو تريد عرض سعر لنظام ذكي مخصص؟ يسعدنا التواصل معك.",
    "Send us a message": "أرسل لنا رسالة",
    "Full Name": "الاسم الكامل",
    "Email": "البريد الإلكتروني",
    "Phone": "رقم الهاتف",
    "Company": "الشركة (اختياري)",
    "Service Interest": "الخدمة المطلوبة",
    "Select a service": "اختر الخدمة",
    "Message": "تفاصيل مشروعك / رسالتك",
    "Comments & Special Requests": "ملاحظاتك وطلباتك الخاصة",
    "Send Message": "إرسال الرسالة",
    "Get in Touch": "بيانات التواصل المباشر",
    "Reach our Co-Founders directly by phone, WhatsApp, or email.": "تواصل مع المؤسسين مباشرة عبر الهاتف أو واتساب أو البريد الإلكتروني.",
    "Direct Founders Contact": "التواصل المباشر مع المؤسسين",
    "Team & Contacts": "الفريق وبيانات التواصل",
    "System Engineer, Co-Founder": "مهندس أنظمة وشريك مؤسس",
    "Co-Founder, Fund Raising": "شريك مؤسس ومسؤول التمويل والشراكات",
    "Office Hours": "ساعات العمل",
    "Follow Us": "تابعنا",
    "Book an Appointment": "احجز موعد استشارة",
    "Schedule a consultation or installation with our IoT experts.": "احجز جلسة استشارة أو معاينة تركيب مع مهندسي U3 Smart.",
    "Service Type": "نوع الخدمة",
    "Preferred Date": "التاريخ المفضل",
    "Preferred Time": "الوقت المفضل",
    "Additional Notes": "ملاحظات إضافية",
    "Book Appointment": "تأكيد الحجز",
    "What to Expect": "ماذا تتوقع في الجلسة؟",
    "Free Consultation": "استشارة هندسية مجانية",
    "We'll discuss your needs and recommend the right IoT solution.": "نناقش متطلباتك ونرشح لك الحل الذكي الأنسب لمساحتك.",
    "Professional Installation": "تركيب احترافي متكامل",
    "Our certified technicians install and configure everything.": "يقوم فريقنا الفني بتركيب وبرمجة جميع الوحدات باحترافية.",
    "Training & Handoff": "تدريب وتسليم شامل",
    "We'll show you how to use your new smart home system.": "نشرح لك ولأسرتك كيفية استخدام النظام الذكي بكل سهولة.",

    // Support & Products
    "Support Center": "مركز الدعم الفني",
    "How Can We Help?": "كيف يمكننا مساعدتك؟",
    "Email Support": "الدعم عبر البريد",
    "Phone Support": "الدعم الهاتفي",
    "Client Dashboard": "لوحة تحكم العميل",
    "Request Service": "طلب صيانة أو خدمة",
    "Technology Partners": "شركاء التقنية والأجهزة",
    "Solution Categories": "فئات الحلول الذكية",
    "Brands We Trust": "علامات تجارية نثق بها",
    "Need help choosing?": "تحتاج مساعدة في الاختيار؟",

    // Auth & Portal
    "Welcome Back": "مرحبًا بعودتك",
    "Sign in to your smart home dashboard": "سجّل الدخول إلى لوحة التحكم الذكية",
    "Username or Email": "اسم المستخدم أو البريد الإلكتروني",
    "Password": "كلمة المرور",
    "Sign In": "تسجيل الدخول",
    "Create Account": "إنشاء حساب جديد",
    "← Back to Home": "→ العودة للرئيسية",
    "Overview": "نظرة عامة",
    "Total Devices": "إجمالي الأجهزة",
    "Online": "متصل",
    "Offline": "غير متصل",
    "Your Role": "صلاحيتك",
    "Quick Controls": "تحكم سريع",

    // Footer
    "Architectural Smart Living, Perfected. Bespoke residential & commercial automation engineered for warmth, privacy, and longevity.": "حياة معمارية ذكية بأعلى معايير الدقة. أتمتة سكنية وتجارية مصممة للراحة، الخصوصية، وطول العمر.",
    "Smart Residence Implementation": "تنفيذ المنازل الذكية",
    "Architectural IoT Consulting": "الاستشارات الهندسية الذكية",
    "Device Collection": "مجموعة الأجهزة الذكية",
    "Transparent Investment Plans": "باقات الاستثمار والأسعار",
    "About U3 Smart": "عن U3 Smart",
    "Leadership & Engineers": "القيادة والمهندسون",
    "Client Care": "خدمة العملاء",
    "Contact Studio": "تواصل مع الاستوديو",
    "Privacy": "سياسة الخصوصية",
    "Terms": "الشروط والأحكام",
  };

  function normalizeText(str) {
    return (str || "").replace(/\s+/g, " ").trim();
  }

  let currentLang = localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en";

  window.getLanguage = function getLanguage() {
    return currentLang;
  };

  window.t = function t(key, fallback) {
    const table = KEYS[currentLang] || KEYS.en;
    return table[key] ?? KEYS.en[key] ?? fallback ?? key;
  };

  function translateDOM(lang) {
    const isAr = lang === "ar";
    document.documentElement.lang = isAr ? "ar" : "en";
    document.documentElement.dir = isAr ? "rtl" : "ltr";

    // Update all language toggle buttons
    document.querySelectorAll("#langToggle, [data-lang-toggle]").forEach((btn) => {
      btn.textContent = isAr ? "EN" : "عربي";
      btn.title = isAr ? "Switch to English" : "التبديل إلى العربية";
      btn.setAttribute("aria-label", btn.title);
    });

    // 1. Translate explicit [data-i18n] elements
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      const val = window.t(key);
      if (val && val !== key) el.textContent = val;
    });

    // 2. Translate explicit [data-i18n-placeholder]
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      const val = window.t(key);
      if (val && val !== key) el.placeholder = val;
    });

    // 3. Walk text nodes for automatic full-site translation
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "PRE" || tag === "TEXTAREA") {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest("[data-i18n], [data-no-i18n], #langToggle, [data-lang-toggle]")) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });

    let node;
    while ((node = walker.nextNode())) {
      const raw = node.nodeValue;
      const trimmed = normalizeText(raw);

      const lookupAr = (txt) => {
        if (AR_PHRASES[txt]) return AR_PHRASES[txt];
        if (txt.length > 2 && txt.startsWith('"') && txt.endsWith('"')) {
          const inner = txt.slice(1, -1).trim();
          if (AR_PHRASES[inner]) return `"${AR_PHRASES[inner]}"`;
        }
        return null;
      };

      if (isAr) {
        if (!node.__u3EnOriginal) {
          const mapped = lookupAr(trimmed);
          if (mapped) {
            node.__u3EnOriginal = raw;
            const leading = raw.match(/^\s*/)[0];
            const trailing = raw.match(/\s*$/)[0];
            node.nodeValue = leading + mapped + trailing;
          }
        } else {
          const origTrimmed = normalizeText(node.__u3EnOriginal);
          const mapped = lookupAr(origTrimmed);
          if (mapped) {
            const leading = node.__u3EnOriginal.match(/^\s*/)[0];
            const trailing = node.__u3EnOriginal.match(/\s*$/)[0];
            node.nodeValue = leading + mapped + trailing;
          }
        }
      } else if (node.__u3EnOriginal) {
        node.nodeValue = node.__u3EnOriginal;
      }
    }
  }

  let rafPending = false;
  function scheduleRetranslate() {
    if (currentLang !== "ar" || rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      translateDOM(currentLang);
    });
  }

  window.setLanguage = function setLanguage(lang, silent = false) {
    currentLang = lang === "ar" ? "ar" : "en";
    localStorage.setItem(LANG_KEY, currentLang);
    try {
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.rangeCount > 0) sel.removeAllRanges();
    } catch (_) {}
    translateDOM(currentLang);
    window.dispatchEvent(new CustomEvent("u3-lang-changed", { detail: { lang: currentLang } }));
    if (!silent && typeof window.showToast === "function") {
      window.showToast(window.t(currentLang === "ar" ? "toastAr" : "toastEn"), "info");
    }
  };

  window.toggleLanguage = function toggleLanguage() {
    window.setLanguage(currentLang === "en" ? "ar" : "en", false);
  };

  // Auto-apply stored language and re-translate dynamically loaded API content
  function initI18n() {
    translateDOM(currentLang);
    if (document.body) {
      const mo = new MutationObserver(() => scheduleRetranslate());
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initI18n);
  } else {
    initI18n();
  }
}
