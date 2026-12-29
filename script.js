/* =========================================================
   CIVICCARE - COMPLETE JAVASCRIPT APPLICATION
   Features:
   - Cities: Barshi, Solapur, Beed, Jalna, Mumbai, Pune, etc.
   - Strict Role-Based Access Control (Admin Dashboard locked to Admin only)
   - Real-Time Automated Notifications: Citizen -> Admin -> Worker -> Citizen
   - Admin Domain-Based Worker Assignment Workflow
   - Dedicated Worker Task Portal (Start Work, Mark Resolved)
   - AI Smart Domain & Urgency Auto-Detection
   - Offline / Demo Mode Sync with LocalStorage
========================================================= */

const API = (typeof window !== "undefined" && window.location && window.location.origin && window.location.origin.startsWith("http") && !window.location.origin.includes("null")) 
    ? (window.location.origin + "/api") 
    : "http://localhost:5000/api";

/* =========================================================
   GLOBAL STATE & MULTI-LANGUAGE (i18n)
========================================================= */

let currentLanguage = localStorage.getItem("civiccare_lang") || "en";
let speechRecognitionInstance = null;
let isListening = false;

const i18n = {
    en: {
        brand_tagline: "Your city, your voice",
        nav_home: "Home",
        nav_report: "Report",
        nav_track: "Track",
        nav_dashboard: "Dashboard",
        nav_login: "Login",
        hero_badge: "✨ Together, we make cities better",
        hero_title_1: "Spot it.",
        hero_title_2: "Snap it.",
        hero_title_3: "Fix it.",
        hero_desc: "See garbage, potholes, broken streetlights, water leakage or drainage issues? Tell your Nagar Palika in seconds with AI Smart Routing. Your complaint notifies the Admin, who dispatches the Domain Worker to solve it on-site!",
        hero_btn_report: "📸 Report a Problem",
        hero_btn_track: "Track my complaint →",
        step1_title: "Select Your City / Nagar Palika",
        step1_desc: "Routes your complaint directly to your local municipal council",
        btn_detect_city: "📍 Auto-Detect City",
        step2_title: "What is the problem?",
        step2_desc: "Select category (or describe it below and let AI auto-select for you)",
        cat_garbage: "Garbage",
        cat_garbage_desc: "Waste & overflowing bins",
        cat_pothole: "Pothole / Road",
        cat_pothole_desc: "Broken roads & potholes",
        cat_streetlight: "Streetlight",
        cat_streetlight_desc: "Broken streetlights",
        cat_water: "Water",
        cat_water_desc: "Leakage & supply issues",
        cat_drainage: "Drainage",
        cat_drainage_desc: "Blocked drains & flooding",
        cat_other: "Other",
        cat_other_desc: "Any other civic problem",
        step3_title: "Tell us more (AI Auto-Detection & Voice)",
        step3_desc: "Describe what you see — our AI automatically detects the category & municipal department",
        form_desc_label: "Problem description",
        voice_speak_btn: "🎙️ Speak (तक्रार बोला)",
        voice_listening: "🔴 Listening... Speak in Marathi, Hindi, or English",
        voice_stop: "⏹️ Stop (थांबवा)",
        voice_tts_btn: "🔊 Listen",
        desc_placeholder: "Example: Deep pothole on Subhash Chowk Road in Barshi causing bike accidents, or garbage container overflowing since 3 days...",
        ai_detect_btn: "✨ AI Auto-Detect Domain & Urgency",
        btn_submit_complaint: "🚀 Send to my Nagar Palika",
        track_heading: "Track your complaint",
        track_desc: "Enter your complaint ID to see real-time status, Admin approval, and assigned Worker details.",
        track_btn: "Track →",
        dashboard_heading: "Civic Complaint Dashboard 📊",
        dashboard_desc: "Real-time civic status across Barshi, Solapur, Beed & Maharashtra.",
        lang_switched: "Language changed to English",
        anon_label: "🔒 Report Anonymously (माझी ओळख गोपनीय ठेवा)",
        anon_desc: "Hide your name & phone number. Your complaint is submitted securely with only the GPS problem details.",
        gps_auto_off_toast: "🔒 GPS location automatically turned OFF after 5 minutes to protect your privacy and battery.",
        gps_manual_off_toast: "🛑 GPS Location turned OFF. Your coordinates have been cleared."
    },
    mr: {
        brand_tagline: "आपले शहर, आपला आवाज",
        nav_home: "मुख्यपृष्ठ",
        nav_report: "तक्रार नोंदवा",
        nav_track: "तक्रार तपासा",
        nav_dashboard: "डॅशबोर्ड",
        nav_login: "लॉगिन",
        hero_badge: "✨ एकत्र येऊन आपले शहर अधिक सुंदर बनवूया",
        hero_title_1: "समस्या बघा.",
        hero_title_2: "फोटो काढा.",
        hero_title_3: "सोडवा.",
        hero_desc: "कचरा, खड्डे, बंद पथदिवे, पाणी गळती किंवा गटाराची समस्या दिसली? एआय (AI) च्या मदतीने सेकंदात नगरपालिकेकडे तक्रार नोंदवा. ॲडमिन थेट संबंधित कामगाराला काम सोपवून समस्या सोडवेल!",
        hero_btn_report: "📸 तक्रार नोंदवा",
        hero_btn_track: "तक्रारीची स्थिती तपासा →",
        step1_title: "आपले शहर / नगरपरिषद निवडा",
        step1_desc: "तुमची तक्रार थेट तुमच्या स्थानिक नगरपालिकेकडे पाठवली जाईल",
        btn_detect_city: "📍 जीपीएसने शहर ओळखा",
        step2_title: "समस्या कशाबद्दल आहे?",
        step2_desc: "वर्गवारी निवडा (किंवा खाली वर्णन बोला/लिहा, AI आपोआप निवडेल)",
        cat_garbage: "कचरा / घाण",
        cat_garbage_desc: "कचराकुंडी व साचलेला कचरा",
        cat_pothole: "खड्डे / रस्ता",
        cat_pothole_desc: "खराब रस्ते आणि खड्डे",
        cat_streetlight: "पथदिवे",
        cat_streetlight_desc: "बंद दिवे आणि अंधार",
        cat_water: "पाणीपुरवठा",
        cat_water_desc: "पाईप गळती व दूषित पाणी",
        cat_drainage: "सांडपाणी गटार",
        cat_drainage_desc: "तुंबलेली गटारे व सांडपाणी",
        cat_other: "इतर समस्या",
        cat_other_desc: "इतर नागरी समस्या",
        step3_title: "तपशील द्या (AI आणि आवाज वैशिष्ट्य)",
        step3_desc: "समस्या बोला किंवा लिहा — आमचे AI आपोआप संबंधित विभाग आणि कामगार शोधेल",
        form_desc_label: "समस्येचे वर्णन",
        voice_speak_btn: "🎙️ तक्रार बोला",
        voice_listening: "🔴 ऐकत आहे... मराठीत बोला",
        voice_stop: "⏹️ थांबवा",
        voice_tts_btn: "🔊 ऐका",
        desc_placeholder: "उदा: बार्शी स्टेशन रोडवर खड्डे पडल्याने वाहनांचे अपघात होत आहेत, किंवा कचराकुंडी ३ दिवसांपासून भरून वाहत आहे...",
        ai_detect_btn: "✨ AI द्वारे विभाग व तातडी तपासा",
        btn_submit_complaint: "🚀 नगरपरिषदेकडे तक्रार पाठवा",
        track_heading: "तक्रारीची स्थिती तपासा",
        track_desc: "तक्रार क्रमांक टाका आणि प्रशासकीय मंजुरी व नियुक्त कर्मचाऱ्याची माहिती पाहा.",
        track_btn: "तपासा →",
        dashboard_heading: "नागरी तक्रार डॅशबोर्ड 📊",
        dashboard_desc: "बार्शी, सोलापूर, बीड आणि महाराष्ट्रातील थेट तक्रार स्थिती.",
        lang_switched: "भाषा बदलली: मराठी",
        anon_label: "🔒 माझी ओळख गोपनीय ठेवा (Report Anonymously)",
        anon_desc: "तुमचे नाव व मोबाईल नंबर लपवा. तुमची तक्रार फक्त समस्येचा तपशील व ठिकाणासह सुरक्षितपणे पाठवली जाईल.",
        gps_auto_off_toast: "🔒 तुमच्या गोपनीयतेसाठी आणि बॅटरी संरक्षणासाठी ५ मिनिटांनंतर GPS आपोआप बंद करण्यात आले आहे.",
        gps_manual_off_toast: "🛑 GPS लोकेशन बंद करण्यात आले आहे. तुमचे कोऑर्डिनेट्स हटवले आहेत."
    },
    hi: {
        brand_tagline: "आपका शहर, आपकी आवाज़",
        nav_home: "होम",
        nav_report: "शिकायत दर्ज करें",
        nav_track: "ट्रैक करें",
        nav_dashboard: "डैशबोर्ड",
        nav_login: "लॉगिन",
        hero_badge: "✨ मिलकर अपने शहर को बेहतर बनाएं",
        hero_title_1: "समस्या देखें.",
        hero_title_2: "फ़ोटो लें.",
        hero_title_3: "हल पाएं.",
        hero_desc: "कचरा, गड्ढे, बंद स्ट्रीटलाइट, पानी का रिसाव या नाली की समस्या? एआई (AI) की मदद से कुछ ही सेकंड में अपनी नगर पालिका को बताएं। एडमिन सीधे संबंधित कार्यकर्ता को काम सौंपेगा!",
        hero_btn_report: "📸 शिकायत दर्ज करें",
        hero_btn_track: "शिकायत ट्रैक करें →",
        step1_title: "अपना शहर / नगर पालिका चुनें",
        step1_desc: "आपकी शिकायत सीधे आपकी स्थानीय नगर पालिका परिषद को जाएगी",
        btn_detect_city: "📍 जीपीएस से शहर खोजें",
        step2_title: "समस्या क्या है?",
        step2_desc: "श्रेणी चुनें (या नीचे बोलें/लिखें, AI अपने आप चुन लेगा)",
        cat_garbage: "कचरा / गंदगी",
        cat_garbage_desc: "कचरे का ढेर व भरे डस्टबिन",
        cat_pothole: "गड्ढे / सड़क",
        cat_pothole_desc: "टूटी सड़कें और गहरे गड्ढे",
        cat_streetlight: "स्ट्रीटलाइट",
        cat_streetlight_desc: "बंद लाइटें और अंधेरा",
        cat_water: "जल आपूर्ति",
        cat_water_desc: "पाइप लीकेज और गंदा पानी",
        cat_drainage: "नाली / सीवर",
        cat_drainage_desc: "भरी नालियां और गंदा पानी",
        cat_other: "अन्य समस्या",
        cat_other_desc: "कोई अन्य नागरिक समस्या",
        step3_title: "विवरण बताएं (AI और आवाज़ फीचर)",
        step3_desc: "समस्या लिखें या बोलें — हमारा AI अपने आप विभाग और आपात स्तर पहचानेगा",
        form_desc_label: "समस्या का विवरण",
        voice_speak_btn: "🎙️ शिकायत बोलें",
        voice_listening: "🔴 सुन रहे हैं... हिंदी में बोलिए",
        voice_stop: "⏹️ रोकें",
        voice_tts_btn: "🔊 सुनें",
        desc_placeholder: "उदाहरण: बारशी स्टेशन रोड पर गहरा गड्ढा है जिससे दुर्घटनाएं हो रही हैं, या कचरा पेटी 3 दिनों से भरी पड़ी है...",
        ai_detect_btn: "✨ AI द्वारा विभाग व प्राथमिकता पहचानें",
        btn_submit_complaint: "🚀 नगर पालिका को शिकायत भेजें",
        track_heading: "अपनी शिकायत ट्रैक करें",
        track_desc: "शिकायत नंबर दर्ज करें और लाइव स्थिति व नियुक्त कार्यकर्ता की जानकारी देखें।",
        track_btn: "ट्रैक करें →",
        dashboard_heading: "नागरिक शिकायत डैशबोर्ड 📊",
        dashboard_desc: "बारशी, सोलापुर, बीड और महाराष्ट्र में लाइव शिकायत स्थिति।",
        lang_switched: "भाषा बदली गई: हिंदी",
        anon_label: "🔒 अपनी पहचान गोपनीय रखें (Report Anonymously)",
        anon_desc: "अपना नाम और मोबाइल नंबर छिपाएं। आपकी शिकायत केवल समस्या और स्थान के साथ सुरक्षित भेजी जाएगी।",
        gps_auto_off_toast: "🔒 आपकी गोपनीयता और बैटरी सुरक्षा के लिए ५ मिनट बाद GPS अपने आप बंद कर दिया गया है।",
        gps_manual_off_toast: "🛑 GPS लोकेशन बंद कर दी गई है। आपके निर्देशांक हटा दिए गए हैं।"
    }
};

let selectedCategory = "Garbage / Waste";
let selectedEmoji = "🗑️";
let selectedCity = "Barshi Nagar Parishad";
let gps = null;
let gpsAutoOffTimer = null;
let gpsCountdownInterval = null;
let gpsRemainingSeconds = 0;
const GPS_AUTO_OFF_DURATION = 5 * 60; // 5 minutes in seconds
let selectedPhoto = null;
let toastTimer = null;
let notifPollInterval = null;
let aiDebounceTimer = null;

// User Session
let currentUser = {
    role: "citizen",
    name: "Citizen",
    phone: null
};

// Admin Filters
let adminStatusFilter = "all";
let adminCityFilter = "all";
let adminSearchQuery = "";
let adminUrgentFirst = false;

// Form State
let selectedPriority = "normal"; // "normal" (72h), "high" (48h), "urgent" (24h)
let selectedResolvePhotoFile = null;

// Assign Modal Context
let pendingAssignComplaintNum = null;

/* =========================================================
   MUNICIPALITIES & WORKERS DATABASE
========================================================= */

const defaultMunicipalities = [
    { id: "muni-barshi", name: "Barshi Nagar Parishad", city: "Barshi", state: "Maharashtra", lat: 18.2333, lng: 75.6948 },
    { id: "muni-solapur", name: "Solapur Municipal Corporation", city: "Solapur", state: "Maharashtra", lat: 17.6599, lng: 75.9064 },
    { id: "muni-beed", name: "Beed Nagar Palika", city: "Beed", state: "Maharashtra", lat: 18.9891, lng: 75.7601 },
    { id: "muni-jalna", name: "Jalna Nagar Palika", city: "Jalna", state: "Maharashtra", lat: 19.8415, lng: 75.8864 },
    { id: "muni-bmc", name: "Brihanmumbai Municipal Corporation (BMC)", city: "Mumbai", state: "Maharashtra", lat: 19.0760, lng: 72.8777 },
    { id: "muni-pmc", name: "Pune Municipal Corporation (PMC)", city: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
    { id: "muni-nmc", name: "Nagpur Municipal Corporation (NMC)", city: "Nagpur", state: "Maharashtra", lat: 21.1458, lng: 79.0882 },
    { id: "muni-csn", name: "Chhatrapati Sambhajinagar Municipal Corporation", city: "Chhatrapati Sambhajinagar", state: "Maharashtra", lat: 19.8762, lng: 75.3433 },
    { id: "muni-delhi", name: "Municipal Corporation of Delhi (MCD)", city: "Delhi", state: "Delhi", lat: 28.6139, lng: 77.2090 },
    { id: "muni-bbmp", name: "Bruhat Bengaluru Mahanagara Palike (BBMP)", city: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946 }
];

const defaultWorkers = [
    { id: "w-1", name: "Ramesh Pawar", phone: "9811111111", domain: "Sanitation & Solid Waste Department", city: "Barshi" },
    { id: "w-2", name: "Suresh Patil", phone: "9822222222", domain: "Road Infrastructure & Maintenance", city: "Solapur" },
    { id: "w-3", name: "Amit Sharma", phone: "9833333333", domain: "Streetlight & Electrical Department", city: "Beed" },
    { id: "w-4", name: "Vinod Jadhav", phone: "9844444444", domain: "Water Works & Supply Department", city: "Jalna" },
    { id: "w-5", name: "Ganesh Kale", phone: "9855555555", domain: "Drainage & Sewage Management", city: "Solapur" },
    { id: "w-6", name: "Prakash More", phone: "9866666666", domain: "Sanitation & Solid Waste Department", city: "Barshi" },
    { id: "w-7", name: "Sunil Shinde", phone: "9877777777", domain: "Road Infrastructure & Maintenance", city: "Beed" }
];

const emojiMap = {
    "Garbage / Waste": "🗑️",
    "Pothole / Road": "🛣️",
    "Streetlight": "💡",
    "Water": "💧",
    "Drainage": "🚰",
    "Other": "📢"
};

const domainMap = {
    "Garbage / Waste": "Sanitation & Solid Waste Department",
    "Pothole / Road": "Road Infrastructure & Maintenance",
    "Streetlight": "Streetlight & Electrical Department",
    "Water": "Water Works & Supply Department",
    "Drainage": "Drainage & Sewage Management",
    "Other": "Public Health & City Administration"
};

/* =========================================================
   DATES, TIMELINES & SLA HELPERS
========================================================= */

function formatDateTime(isoString) {
    if (!isoString) return "-";
    try {
        const d = new Date(isoString);
        if (isNaN(d.getTime())) return isoString;
        return d.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    } catch {
        return isoString;
    }
}

function formatRelativeTime(isoString) {
    if (!isoString) return "";
    try {
        const d = new Date(isoString);
        const diffMs = Date.now() - d.getTime();
        const mins = Math.floor(diffMs / 60000);
        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        if (days === 1) return "Yesterday";
        if (days < 7) return `${days}d ago`;
        return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    } catch {
        return "";
    }
}

function formatDurationHoursDays(totalMinutes, includeMinutes = true) {
    const absMins = Math.max(1, Math.floor(Math.abs(totalMinutes)));
    const days = Math.floor(absMins / 1440);
    const hrs = Math.floor((absMins % 1440) / 60);
    const mins = absMins % 60;

    if (days > 0) {
        return `${days}d ${hrs}h`;
    }
    if (includeMinutes) {
        return `${hrs}h ${mins}m`;
    }
    return `${hrs}h`;
}

function getSLAInfo(complaint) {
    const pr = complaint.priority || "normal";
    const slaHours = Number(complaint.sla_hours) || (pr === "urgent" ? 24 : pr === "high" ? 48 : 72);
    const slaDays = Math.round(slaHours / 24);
    const slaTargetLabel = slaHours >= 24
        ? `${slaDays} Day${slaDays > 1 ? 's' : ''} (${slaHours}h)`
        : `${slaHours}h`;
    const createdTime = complaint.created_at ? new Date(complaint.created_at).getTime() : Date.now();
    const deadlineTime = complaint.sla_deadline ? new Date(complaint.sla_deadline).getTime() : (createdTime + slaHours * 3600000);

    if (complaint.status === "resolved") {
        const resolvedTime = complaint.resolved_at ? new Date(complaint.resolved_at).getTime() : Date.now();
        const tookMins = Math.max(60, Math.round((resolvedTime - createdTime) / 60000));
        const tookHours = Math.max(1, Math.round((resolvedTime - createdTime) / 3600000));
        const tookLabel = formatDurationHoursDays(tookMins, false);
        return {
            text: `✅ Resolved in ${tookLabel}`,
            badgeClass: "sla-badge sla-resolved",
            isResolved: true,
            isOverdue: false,
            tookHours: tookHours,
            slaTargetLabel
        };
    }

    const now = Date.now();
    const diffMs = deadlineTime - now;

    if (diffMs > 0) {
        const diffMins = Math.floor(diffMs / 60000);
        const remLabel = formatDurationHoursDays(diffMins, true);
        return {
            text: `⏱️ ${remLabel} left`,
            badgeClass: "sla-badge sla-ok",
            isResolved: false,
            isOverdue: false,
            slaTargetLabel
        };
    } else {
        const overdueMins = Math.max(60, Math.floor(Math.abs(diffMs) / 60000));
        const overdueLabel = formatDurationHoursDays(overdueMins, true);
        return {
            text: `⚠️ Overdue by ${overdueLabel} (Escalated)`,
            badgeClass: "sla-badge sla-overdue",
            isResolved: false,
            isOverdue: true,
            slaTargetLabel
        };
    }
}

function getAdminActionEscalation(c) {
    if (!c || c.status !== "submitted" || c.assigned_worker_name || !c.created_at) {
        return { isUnassigned: false, elapsedHrs: 0, stage: 0, label: "" };
    }
    const elapsedHrs = Math.max(0, (Date.now() - Date.parse(c.created_at)) / 3600000);
    const isUrgent = c.priority === "urgent";
    const chiefHrs = isUrgent ? 2 : 24;
    const adhyakshHrs = isUrgent ? 4 : 48;
    const chiefLabel = isUrgent ? "2h" : "1 Day";
    const adhyakshLabel = isUrgent ? "4h" : "2 Days";
    const elapsedText = elapsedHrs >= 24
        ? `${Math.floor(elapsedHrs / 24)}d ${Math.floor(elapsedHrs % 24)}h`
        : `${Math.floor(elapsedHrs)}h`;

    if (elapsedHrs >= adhyakshHrs) {
        return { isUnassigned: true, elapsedHrs, stage: 2, label: `🎖️ ${adhyakshLabel}+ No Admin Action (${elapsedText}) — Nagar Adhyaksh Escalated` };
    }
    if (elapsedHrs >= chiefHrs) {
        return { isUnassigned: true, elapsedHrs, stage: 1, label: `🏛️ ${chiefLabel}+ No Admin Action (${elapsedText}) — Chief Dept Warned` };
    }
    const leftHrs = Math.max(1, Math.ceil(chiefHrs - elapsedHrs));
    return { isUnassigned: true, elapsedHrs, stage: 0, label: `⏳ Admin has ${leftHrs}h left to assign (${isUrgent ? "Urgent" : "Standard"})` };
}

function getWorkerResponseStatus(complaint) {
    if (!complaint || complaint.status !== "assigned" || !complaint.assigned_worker_name || complaint.worker_acknowledged_at) {
        return { isPendingResponse: false, isUnresponsive: false, elapsedHours: 0, thresholdHours: 0 };
    }
    const assignedRef = complaint.assigned_at || complaint.updated_at || complaint.created_at;
    const assignedMs = assignedRef ? new Date(assignedRef).getTime() : Date.now();
    const elapsedHours = Math.max(0, (Date.now() - assignedMs) / 3600000);
    const pr = complaint.priority || "normal";
    const thresholdHours = pr === "urgent" ? 2 : pr === "high" ? 6 : 12;
    const isUnresponsive = Boolean(complaint.escalated_to_admin) || elapsedHours >= thresholdHours;
    return {
        isPendingResponse: true,
        isUnresponsive,
        elapsedHours: Math.round(elapsedHours * 10) / 10,
        thresholdHours
    };
}

let workerVoiceMuted = localStorage.getItem("civiccare_voice_muted") === "true";
let lastSpokenWorkerKey = "";
let lastSpokenAdminEscalationKey = "";

function speakVoiceMessage(text) {
    if (workerVoiceMuted) return false;
    if (!("speechSynthesis" in window)) return false;
    try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "en-IN";
        utter.rate = 0.96;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
        return true;
    } catch {
        return false;
    }
}

function toggleWorkerVoiceMute() {
    workerVoiceMuted = !workerVoiceMuted;
    localStorage.setItem("civiccare_voice_muted", String(workerVoiceMuted));
    const btn = document.getElementById("btnToggleWorkerMute");
    if (btn) btn.textContent = workerVoiceMuted ? "🔇 Sound: OFF" : "🔔 Sound: ON";
    if (workerVoiceMuted && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    } else if (!workerVoiceMuted) {
        showToast("Voice alerts enabled 🔊", "success");
    }
}

function selectUrgency(priority) {
    const valid = ["normal", "high", "urgent"].includes(priority) ? priority : "normal";
    selectedPriority = valid;

    const btnNormal = document.getElementById("btnUrgNormal");
    const btnHigh = document.getElementById("btnUrgHigh");
    const btnUrgent = document.getElementById("btnUrgUrgent");
    const helpText = document.getElementById("slaHelpText");

    const buttons = [
        { el: btnNormal, key: "normal", color: "#22c55e", bg: "#f0fdf4", sla: "SLA: 72h Resolution Target" },
        { el: btnHigh, key: "high", color: "#f59e0b", bg: "#fffbeb", sla: "SLA: 48h Resolution Target" },
        { el: btnUrgent, key: "urgent", color: "#ef4444", bg: "#fef2f2", sla: "🚨 Priority SLA: 24h Emergency Target" }
    ];

    buttons.forEach(b => {
        if (!b.el) return;
        if (b.key === valid) {
            b.el.classList.add("active");
            b.el.style.border = `2px solid ${b.color}`;
            b.el.style.background = b.bg;
            if (helpText) {
                helpText.textContent = b.sla;
                helpText.style.color = b.color === "#ef4444" ? "#b91c1c" : b.color === "#f59e0b" ? "#b45309" : "#166534";
                helpText.style.background = b.bg;
            }
        } else {
            b.el.classList.remove("active");
            b.el.style.border = "2px solid #e2e8f0";
            b.el.style.background = "#fff";
        }
    });
}

/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    initializeLanguage();
    initializeCategories();
    initializePhotoUpload();
    initializeDescriptionCounter();
    initializeLogin();
    initializeRegister();
    initializeYear();
    initializeCities();
    restoreLogin();
    loadDashboard();
    checkBackTop();

    // Start background notification polling
    startNotificationPolling();
});

/* =========================================================
   LANGUAGE (ENGLISH, MARATHI, HINDI) & VOICE ENGINE
========================================================= */

function initializeLanguage() {
    const savedLang = localStorage.getItem("civiccare_lang") || "en";
    currentLanguage = ["en", "mr", "hi"].includes(savedLang) ? savedLang : "en";

    const select = document.getElementById("languageSelect");
    if (select) {
        select.value = currentLanguage;
    }

    applyTranslations(currentLanguage);
}

function changeLanguage(lang) {
    if (!["en", "mr", "hi"].includes(lang)) return;

    currentLanguage = lang;
    localStorage.setItem("civiccare_lang", lang);

    const select = document.getElementById("languageSelect");
    if (select) {
        select.value = lang;
    }

    applyTranslations(lang);

    const msg = i18n[lang]?.lang_switched || `Language changed to ${lang.toUpperCase()}`;
    showToast(msg, "info");
}

function applyTranslations(lang) {
    const dict = i18n[lang] || i18n.en;

    // Translate all elements with data-i18n attribute
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict[key]) {
            if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
                el.placeholder = dict[key];
            } else {
                el.innerText = dict[key];
            }
        }
    });

    // Update specific placeholders and dynamic strings
    const descArea = document.getElementById("description");
    if (descArea) {
        descArea.placeholder = dict.desc_placeholder;
    }

    const voiceBtnText = document.getElementById("voiceBtnText");
    if (voiceBtnText && !isListening) {
        voiceBtnText.innerText = dict.voice_speak_btn;
    }

    const ttsBtnText = document.getElementById("ttsBtnText");
    if (ttsBtnText) {
        ttsBtnText.innerText = dict.voice_tts_btn;
    }
}

/* =========================================================
   SPEECH-TO-TEXT (VOICE INPUT) & TEXT-TO-SPEECH (TTS)
========================================================= */

function toggleVoiceInput() {
    if (isListening) {
        stopVoiceInput();
    } else {
        startVoiceInput();
    }
}

function startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        showToast("Speech Recognition is not supported in this browser. Please use Chrome, Safari or Edge.", "error");
        return;
    }

    try {
        speechRecognitionInstance = new SpeechRecognition();
        speechRecognitionInstance.continuous = true; // Keep listening continuously as user speaks
        speechRecognitionInstance.interimResults = true; // Real-time live dictation!
        speechRecognitionInstance.maxAlternatives = 1;

        // Set recognition language based on active UI language
        if (currentLanguage === "mr") {
            speechRecognitionInstance.lang = "mr-IN"; // Marathi (India)
        } else if (currentLanguage === "hi") {
            speechRecognitionInstance.lang = "hi-IN"; // Hindi (India)
        } else {
            speechRecognitionInstance.lang = "en-IN"; // Indian English
        }

        const voiceBtn = document.getElementById("voiceBtn");
        const floatingMicBtn = document.getElementById("floatingMicBtn");
        const voiceBtnText = document.getElementById("voiceBtnText");
        const indicator = document.getElementById("voiceStatusIndicator");
        const statusText = document.getElementById("voiceStatusText");
        const descArea = document.getElementById("description");

        let baseTextBeforeVoice = "";

        speechRecognitionInstance.onstart = function () {
            isListening = true;
            baseTextBeforeVoice = descArea ? descArea.value.trim() : "";
            if (baseTextBeforeVoice) {
                baseTextBeforeVoice += " ";
            }

            if (voiceBtn) voiceBtn.classList.add("listening");
            if (floatingMicBtn) floatingMicBtn.classList.add("listening");
            if (descArea) descArea.classList.add("voice-recording-glow");

            if (voiceBtnText) {
                const dict = i18n[currentLanguage] || i18n.en;
                voiceBtnText.innerText = dict.voice_stop || "Stop (थांबवा)";
            }
            if (indicator) indicator.classList.remove("hidden");
            if (statusText) {
                const dict = i18n[currentLanguage] || i18n.en;
                statusText.innerText = dict.voice_listening || "🔴 Listening... Speak now";
            }
            showToast("🎙️ Microphone active! Speak now in your language...", "info");
        };

        speechRecognitionInstance.onresult = function (event) {
            let interimTranscript = "";
            let newFinal = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const chunk = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    newFinal += chunk + " ";
                } else {
                    interimTranscript += chunk;
                }
            }

            if (newFinal) {
                baseTextBeforeVoice += newFinal;
            }

            if (descArea) {
                // Live typing: displays words immediately as spoken!
                descArea.value = (baseTextBeforeVoice + interimTranscript).trim();
                handleDescriptionInput(); // update char counter and live AI triage
            }
        };

        speechRecognitionInstance.onerror = function (event) {
            console.warn("Speech recognition error:", event.error);
            if (event.error === "not-allowed") {
                showToast("Microphone access denied. Please allow microphone permission in browser settings.", "error");
            } else if (event.error !== "no-speech") {
                showToast(`Voice error: ${event.error}`, "error");
            }
            stopVoiceInput();
        };

        speechRecognitionInstance.onend = function () {
            stopVoiceInput();
        };

        speechRecognitionInstance.start();
    } catch (err) {
        console.error("Failed to start speech recognition:", err);
        showToast("Could not access microphone.", "error");
        stopVoiceInput();
    }
}

function stopVoiceInput() {
    isListening = false;
    if (speechRecognitionInstance) {
        try {
            speechRecognitionInstance.stop();
        } catch {
            // ignore
        }
        speechRecognitionInstance = null;
    }

    const voiceBtn = document.getElementById("voiceBtn");
    const floatingMicBtn = document.getElementById("floatingMicBtn");
    const voiceBtnText = document.getElementById("voiceBtnText");
    const indicator = document.getElementById("voiceStatusIndicator");
    const descArea = document.getElementById("description");

    if (voiceBtn) voiceBtn.classList.remove("listening");
    if (floatingMicBtn) floatingMicBtn.classList.remove("listening");
    if (descArea) {
        descArea.classList.remove("voice-recording-glow");
        handleDescriptionInput();
    }

    if (voiceBtnText) {
        const dict = i18n[currentLanguage] || i18n.en;
        voiceBtnText.innerText = dict.voice_speak_btn || "🎙️ Speak (तक्रार बोला)";
    }
    if (indicator) indicator.classList.add("hidden");
}

function listenToDescription() {
    const desc = document.getElementById("description")?.value.trim();
    const dict = i18n[currentLanguage] || i18n.en;
    const textToSpeak = desc || (currentLanguage === "mr" 
        ? "कृपया आपल्या समस्येचे वर्णन लिहा किंवा बोला." 
        : currentLanguage === "hi" 
            ? "कृपया अपनी समस्या का विवरण लिखें या बोलें।" 
            : "Please describe your civic issue or speak using the microphone.");

    speakText(textToSpeak, currentLanguage);
}

function speakText(text, lang = currentLanguage) {
    if (!window.speechSynthesis) {
        showToast("Text-to-speech is not supported on this browser.", "error");
        return;
    }

    window.speechSynthesis.cancel(); // Stop any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);

    if (lang === "mr") {
        utterance.lang = "mr-IN";
    } else if (lang === "hi") {
        utterance.lang = "hi-IN";
    } else {
        utterance.lang = "en-IN";
    }

    utterance.rate = 0.95; // Clear speaking rate
    window.speechSynthesis.speak(utterance);
}

/* =========================================================
   CITIES (BARSHI, SOLAPUR, BEED, JALNA & OTHERS)
========================================================= */

async function initializeCities() {
    renderCityDropdowns(defaultMunicipalities);

    try {
        const response = await fetch(`${API}/municipalities`);
        if (response.ok) {
            const data = await response.json();
            if (data.success && data.municipalities?.length > 0) {
                renderCityDropdowns(data.municipalities);
            }
        }
    } catch {
        // Fallback to default list
    }
}

function renderCityDropdowns(list) {
    const reportSelect = document.getElementById("selectedCity");
    const adminSelect = document.getElementById("adminCityFilter");

    if (reportSelect) {
        reportSelect.innerHTML = list.map(m => `
            <option value="${escapeHTML(m.name)}" ${m.city === 'Barshi' ? 'selected' : ''}>
                🏛️ ${escapeHTML(m.name)} (${escapeHTML(m.city)})
            </option>
        `).join("");
    }

    if (adminSelect) {
        adminSelect.innerHTML = `
            <option value="all">All Municipalities (Barshi, Solapur, Beed...)</option>
            ${list.map(m => `
                <option value="${escapeHTML(m.city)}">
                    ${escapeHTML(m.city)} (${escapeHTML(m.name)})
                </option>
            `).join("")}
        `;
    }

    onCityChanged();
}

function onCityChanged() {
    const reportSelect = document.getElementById("selectedCity");
    if (!reportSelect) return;

    selectedCity = reportSelect.value;
    const label = document.getElementById("activeCityLabel");
    if (label) {
        label.textContent = selectedCity;
    }
}

function getSelectedMunicipalityCoords() {
    const cityInput = document.getElementById("selectedCity")?.value || selectedCity || "Barshi Nagar Parishad";
    const match = defaultMunicipalities.find(m =>
        m.name.toLowerCase() === cityInput.toLowerCase() ||
        m.city.toLowerCase() === cityInput.toLowerCase()
    ) || defaultMunicipalities[0];

    // Slight deterministic/random ward offset around the city center (no real device GPS used)
    const latOffset = (Math.random() - 0.5) * 0.004;
    const lngOffset = (Math.random() - 0.5) * 0.004;
    return {
        municipality: match,
        lat: Number((match.lat + latOffset).toFixed(6)),
        lng: Number((match.lng + lngOffset).toFixed(6))
    };
}

function autoDetectCityFromGPS() {
    if (!navigator.geolocation) {
        showToast("GPS is not supported on this browser.", "error");
        return;
    }

    showToast("Detecting your nearest Nagar Palika from live GPS...", "info");

    navigator.geolocation.getCurrentPosition(
        function (pos) {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const accuracy = Math.round(pos.coords.accuracy || 0);
            gps = { lat, lng, accuracy };
            updateGPSUI(lat, lng, accuracy);
            startGPSAutoOffTimer();

            let closest = defaultMunicipalities[0];
            let minDist = Number.MAX_VALUE;

            defaultMunicipalities.forEach(m => {
                const dist = Math.hypot(m.lat - lat, m.lng - lng);
                if (dist < minDist) {
                    minDist = dist;
                    closest = m;
                }
            });

            const sel = document.getElementById("selectedCity");
            if (sel) {
                sel.value = closest.name;
                onCityChanged();
            }

            showToast(`📍 Nearest Nagar Palika detected: ${closest.city}!`, "success");
        },
        function (err) {
            console.warn(err);
            showToast("Could not access GPS. Please allow location permission or select your city.", "error");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

/* =========================================================
   CATEGORY SELECTION & AI AUTO-DETECTION
========================================================= */

function initializeCategories() {
    const cards = document.querySelectorAll(".category-card");
    cards.forEach(card => {
        card.addEventListener("click", () => {
            selectCategoryCard(card.dataset.category);
            showToast(`${selectedEmoji} ${selectedCategory} selected`, "info");
        });
    });
}

function selectCategoryCard(catName) {
    document.querySelectorAll(".category-card").forEach(c => {
        if (c.dataset.category === catName) {
            c.classList.add("selected");
            selectedCategory = catName;
            selectedEmoji = emojiMap[catName] || "📢";
        } else {
            c.classList.remove("selected");
        }
    });
}

function handleDescriptionInput() {
    const textarea = document.getElementById("description");
    if (!textarea) return;

    clearTimeout(aiDebounceTimer);
    const text = textarea.value.trim();

    if (text.length >= 25) {
        aiDebounceTimer = setTimeout(() => {
            runAIClassification(text, false);
        }, 800);
    }
}

function triggerAIDetection() {
    const text = (document.getElementById("description")?.value || "").trim();
    if (!text) {
        showToast("Please enter a few words about the problem first!", "error");
        document.getElementById("description")?.focus();
        return;
    }

    const btn = document.getElementById("aiDetectBtn");
    if (btn) {
        btn.innerHTML = "⏳ AI Analyzing problem...";
        btn.disabled = true;
    }

    runAIClassification(text, true).finally(() => {
        if (btn) {
            btn.innerHTML = "✨ AI Auto-Detect Domain & Urgency";
            btn.disabled = false;
        }
    });
}

async function runAIClassification(text, showAlert = true) {
    let result = null;

    try {
        const res = await fetch(`${API}/ai/classify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ description: text })
        });
        if (res.ok) {
            const data = await res.json();
            if (data.success) result = data;
        }
    } catch {
        // Fallback
    }

    if (!result) {
        result = localAIClassifier(text);
    }

    displayAIPrediction(result, showAlert);
    return result;
}

function localAIClassifier(text) {
    const lower = text.toLowerCase();

    const rules = [
        {
            category: "Garbage / Waste",
            domain: "Sanitation & Solid Waste Department",
            keywords: ["garbage", "kachra", "kachara", "कचरा", "घाण", "दुर्गंधी", "कचराकुंडी", "कूड़ा", "गंदगी", "बदबू", "waste", "trash", "dustbin", "bin", "stench", "smell", "dump", "filth"],
            urgent: ["dead animal", "hospital waste", "burning plastic", "मृत प्राणी", "मेलेला", "मरा हुआ"],
            basePriority: "normal"
        },
        {
            category: "Pothole / Road",
            domain: "Road Infrastructure & Maintenance",
            keywords: ["pothole", "gadda", "khadda", "khadde", "खड्डा", "खड्डे", "रस्ता", "रस्ते", "गड्ढा", "गड्ढे", "सड़क", "road", "broken road", "asphalt", "divider", "footpath", "sidewalk"],
            urgent: ["accident", "collapse", "sinkhole", "bike fell", "injured", "अपघात", "पडला", "दुर्घटना"],
            basePriority: "high"
        },
        {
            category: "Streetlight",
            domain: "Streetlight & Electrical Department",
            keywords: ["streetlight", "light", "dark", "pole", "lamp", "bulb", "darkness", "wire", "flicker", "पथदिवा", "पथदिवे", "दिवा", "लाइट", "काळोख", "अंधार", "स्ट्रीटलाइट", "बत्ती", "अंधेरा", "खंभा"],
            urgent: ["sparking", "hanging wire", "electric shock", "शॉक", "स्पार्क"],
            basePriority: "normal"
        },
        {
            category: "Water",
            domain: "Water Works & Supply Department",
            keywords: ["water", "pani", "paani", "pipe", "pipeline", "leak", "leakage", "dirty water", "no water", "tap", "पाणी", "गळती", "पाईप", "नळ", "पाणीपुरवठा", "पानी", "पाइप", "नल", "जल"],
            urgent: ["pipeline burst", "contaminated water", "drinking sewage", "गढूळ पाणी", "विषाक्त"],
            basePriority: "high"
        },
        {
            category: "Drainage",
            domain: "Drainage & Sewage Management",
            keywords: ["drain", "drainage", "gutter", "nala", "naali", "sewage", "overflow", "stagnant", "choked", "manhole", "गटार", "नाला", "सांडपाणी", "तुंबले", "चोक", "नाली", "सीवर", "गंदा पानी"],
            urgent: ["flooding homes", "sewage entering house", "open manhole", "उघडे मॅनहोल"],
            basePriority: "high"
        }
    ];

    let match = rules[0];
    let maxHits = 0;
    let found = [];

    rules.forEach(r => {
        let hits = 0;
        const matched = [];
        r.keywords.forEach(kw => {
            if (lower.includes(kw)) {
                hits++;
                matched.push(kw);
            }
        });
        if (hits > maxHits) {
            maxHits = hits;
            match = r;
            found = matched;
        }
    });

    let priority = match.basePriority;
    for (const r of rules) {
        for (const ukw of r.urgent) {
            if (lower.includes(ukw)) {
                priority = "urgent";
                found.push(ukw);
                break;
            }
        }
    }

    const confidence = Math.min(98, Math.max(70, 65 + maxHits * 10));

    return {
        category: match.category,
        domain: match.domain,
        priority: priority,
        confidence: confidence,
        rationale: found.length > 0
            ? `Matched key triggers: "${found.slice(0, 3).join('", "')}". Auto-assigned to ${match.domain}.`
            : `Classified under ${match.domain} by CivicCare standard triage protocols.`
    };
}

function displayAIPrediction(ai, showAlert = true) {
    const box = document.getElementById("aiPredictionBox");
    const catElem = document.getElementById("aiDetectedCategory");
    const domainElem = document.getElementById("aiDetectedDomain");
    const priorityElem = document.getElementById("aiDetectedPriority");
    const confBadge = document.getElementById("aiConfidenceBadge");
    const rationale = document.getElementById("aiRationaleText");

    if (!box) return;

    selectCategoryCard(ai.category);
    selectUrgency(ai.priority || "normal");

    if (catElem) catElem.textContent = `${emojiMap[ai.category] || "📢"} ${ai.category}`;
    if (domainElem) domainElem.textContent = ai.domain;
    if (priorityElem) {
        priorityElem.textContent = `${ai.priority.toUpperCase()} PRIORITY`;
        priorityElem.className = `ai-priority-badge priority-${ai.priority}`;
    }
    if (confBadge) confBadge.textContent = `${ai.confidence}% Confidence`;
    if (rationale) rationale.textContent = ai.rationale;

    box.classList.remove("hidden");

    if (showAlert) {
        showToast(`✨ AI Triage: ${ai.category} → ${ai.domain} (${ai.priority.toUpperCase()})`, "success");
    }
}

/* =========================================================
   ANONYMOUS REPORTING TOGGLE (PRIVACY CONTROLLER)
========================================================= */

function toggleAnonymousReporting() {
    const checkbox = document.getElementById("anonymousCheckbox");
    const isAnon = !!checkbox?.checked;
    const nameInput = document.getElementById("citizenNameInput");
    const phoneInput = document.getElementById("citizenPhoneInput");

    if (isAnon) {
        if (nameInput) {
            nameInput.disabled = true;
            nameInput.dataset.prevVal = nameInput.value;
            nameInput.value = "";
            nameInput.placeholder = "🔒 Anonymous Citizen (Identity Protected)";
            nameInput.style.opacity = "0.65";
        }
        if (phoneInput) {
            phoneInput.disabled = true;
            phoneInput.dataset.prevVal = phoneInput.value;
            phoneInput.value = "";
            phoneInput.placeholder = "🔒 Phone number protected";
            phoneInput.style.opacity = "0.65";
        }
        showToast("🔒 Anonymous mode enabled: Your name & phone will not be shared.", "info");
    } else {
        if (nameInput) {
            nameInput.disabled = false;
            nameInput.value = nameInput.dataset.prevVal || "";
            nameInput.placeholder = "Enter your full name";
            nameInput.style.opacity = "1";
        }
        if (phoneInput) {
            phoneInput.disabled = false;
            phoneInput.value = phoneInput.dataset.prevVal || "";
            phoneInput.placeholder = "10-digit mobile number";
            phoneInput.style.opacity = "1";
        }
    }
}

/* =========================================================
   SUBMIT COMPLAINT (CITIZEN) -> DISPATCHES ADMIN NOTIFICATION
========================================================= */

async function submitComplaint() {
    const description = (document.getElementById("description")?.value || "").trim();
    const address = (document.getElementById("address")?.value || "").trim();
    const isAnonymous = !!document.getElementById("anonymousCheckbox")?.checked;
    const rawName = (document.getElementById("citizenNameInput")?.value || "").trim();
    const rawPhone = (document.getElementById("citizenPhoneInput")?.value || "").trim();

    const citizenName = isAnonymous ? "Anonymous Citizen" : (rawName || "Citizen");
    const citizenPhone = isAnonymous ? null : (rawPhone || "Not provided");
    const button = document.getElementById("submitComplaintBtn");

    if (!description || description.length < 10) {
        showToast("Please describe the problem with at least 10 characters.", "error");
        document.getElementById("description")?.focus();
        return;
    }

    const originalText = button.innerHTML;
    button.disabled = true;
    button.innerHTML = "⏳ Submitting to Nagar Palika & Notifying Admin...";

    const ai = localAIClassifier(description);

    const chosenPriority = selectedPriority || ai.priority || "normal";
    const formData = new FormData();
    formData.append("municipality_id", selectedCity);
    formData.append("category", selectedCategory);
    formData.append("description", description);
    formData.append("address", address || `Reported in ${selectedCity}`);
    formData.append("is_anonymous", isAnonymous);
    formData.append("citizen_name", citizenName);
    formData.append("citizen_phone", citizenPhone || "");
    formData.append("priority", chosenPriority);

    if (gps) {
        formData.append("latitude", gps.lat);
        formData.append("longitude", gps.lng);
    }
    if (selectedPhoto) {
        formData.append("photo", selectedPhoto);
    }

    try {
        const response = await fetch(`${API}/complaints`, {
            method: "POST",
            body: formData
        });

        const data = await response.json().catch(() => null);

        if (response.ok && data && data.success && data.complaint) {
            showComplaintSuccess(data.complaint.complaint_number, selectedCity, ai.domain);
            syncLocalComplaint(data.complaint);
            turnOffGPS(true); // Reset and turn off GPS timer after submission
            // Also trigger live notification check
            fetchNotifications();
            return;
        } else if (response.status === 400 && data && data.message) {
            // Explicit rejection by server (e.g., photo failed server validation)
            showToast(data.message, "error");
            return;
        }
        throw new Error("Backend fallback");
    } catch (err) {
        // If it was an explicit server rejection toast, do not run local fallback
        if (err && err.message !== "Backend fallback") {
            return;
        }
        // Local Fallback
        const compNum = createLocalComplaint(description, address, citizenName, citizenPhone, ai, isAnonymous);
        showComplaintSuccess(compNum, selectedCity, ai.domain);
        turnOffGPS(true); // Reset and turn off GPS timer after submission

        // Add local notification for admin
        addLocalNotification({
            target_role: "admin",
            title: `🚨 New ${selectedCategory} in ${selectedCity.split(" ")[0]}`,
            message: `Complaint ${compNum} submitted by ${citizenName}. Waiting for Admin approval & worker assignment.`,
            type: "new_complaint",
            complaint_number: compNum
        });
        fetchNotifications();
    } finally {
        button.disabled = false;
        button.innerHTML = originalText;
    }
}

function createLocalComplaint(description, address, citizenName, citizenPhone, ai, isAnonymous = false) {
    const complaintNumber = "CC-" + Math.floor(10000000 + Math.random() * 90000000);
    const complaints = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");

    const pr = selectedPriority || ai.priority || "normal";
    const slaHours = pr === "urgent" ? 24 : pr === "high" ? 48 : 72;
    const createdAt = new Date().toISOString();
    const slaDeadline = new Date(Date.now() + slaHours * 3600 * 1000).toISOString();

    const newComp = {
        complaint_number: complaintNumber,
        is_anonymous: !!isAnonymous,
        citizen_name: citizenName,
        citizen_phone: citizenPhone,
        municipality_name: selectedCity,
        city: selectedCity.split(" ")[0],
        category: selectedCategory,
        description: description,
        address: address || `Reported in ${selectedCity}`,
        latitude: gps ? gps.lat : null,
        longitude: gps ? gps.lng : null,
        gps_accuracy: gps?.accuracy || null,
        status: "submitted",
        priority: pr,
        sla_hours: slaHours,
        sla_deadline: slaDeadline,
        resolved_at: null,
        resolution_photo_url: null,
        rating: null,
        feedback: null,
        ai_category: ai.category,
        ai_domain: ai.domain,
        ai_confidence: ai.confidence,
        admin_approved: false,
        admin_notes: null,
        assigned_worker_name: null,
        assigned_worker_phone: null,
        created_at: createdAt,
        history: [
            {
                status: "submitted",
                changed_by: isAnonymous ? "Anonymous Citizen" : "Citizen",
                comment: `Submitted in ${selectedCity}. AI auto-assigned to ${ai.domain}`,
                time: createdAt
            }
        ]
    };

    complaints.unshift(newComp);
    localStorage.setItem("civiccare_complaints", JSON.stringify(complaints));
    return complaintNumber;
}

function syncLocalComplaint(comp) {
    const complaints = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const idx = complaints.findIndex(c => c.complaint_number === comp.complaint_number);
    if (idx >= 0) complaints[idx] = comp;
    else complaints.unshift(comp);
    localStorage.setItem("civiccare_complaints", JSON.stringify(complaints));
}

function showComplaintSuccess(complaintNumber, cityName, domainName) {
    const box = document.getElementById("successBox");
    if (!box) return;

    box.innerHTML = `
        <div style="font-size:32px; margin-bottom:8px;">🎉</div>
        <strong style="font-size:20px; color:#196b49;">Complaint Submitted Successfully!</strong>
        <p style="margin-top:8px;">
            Your complaint has been sent to <strong>${escapeHTML(cityName)}</strong>.
            The <strong>Nagar Palika Admin has received an instant notification</strong> to review and assign a domain worker to resolve this issue!
        </p>

        <div style="margin:16px 0; padding:14px; background:white; border-radius:14px; border:1px solid #bdebd4;">
            <div style="font-size:12px; color:#6b7280; font-weight:800; text-transform:uppercase;">Official Complaint ID</div>
            <strong style="font-size:24px; color:#ff7043; letter-spacing:1px;">${escapeHTML(complaintNumber)}</strong>
        </div>

        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:14px;">
            <button
                type="button"
                onclick="
                    document.getElementById('trackId').value = '${escapeHTML(complaintNumber)}';
                    goToTrack();
                    trackComplaint();
                "
                style="border:0; padding:12px 20px; border-radius:12px; background:#4f46e5; color:white; font-weight:800; cursor:pointer;"
            >
                🔎 Track Complaint Live
            </button>
            <button
                type="button"
                onclick="printComplaintReceipt('${escapeHTML(complaintNumber)}')"
                style="border:0; padding:12px 20px; border-radius:12px; background:#0f172a; color:white; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:6px;"
            >
                📄 Download Official Receipt (PDF)
            </button>
        </div>
    `;

    box.classList.remove("hidden");
    showToast(`Complaint submitted! Admin in ${cityName.split(" ")[0]} alerted 🔔`, "success");

    // Reset Form
    document.getElementById("description").value = "";
    document.getElementById("address").value = "";
    document.getElementById("charCount").textContent = "0";
    removePhoto();
    gps = null;
    document.getElementById("gpsStatus").textContent = "Location not captured yet";
    document.getElementById("coordinates").textContent = "";

    loadDashboard();
}

/* =========================================================
   NOTIFICATION ENGINE (CITIZEN / ADMIN / WORKER)
========================================================= */

function startNotificationPolling() {
    fetchNotifications();
    if (notifPollInterval) clearInterval(notifPollInterval);
    notifPollInterval = setInterval(fetchNotifications, 5000);
}

async function fetchNotifications() {
    let list = [];
    let unreadCount = 0;

    try {
        const role = currentUser.role || "citizen";
        const phone = currentUser.phone || "";
        const res = await fetch(`${API}/notifications?role=${encodeURIComponent(role)}&phone=${encodeURIComponent(phone)}`);
        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                list = data.notifications || [];
                unreadCount = data.unreadCount || 0;
                renderNotificationsUI(list, unreadCount);
                return;
            }
        }
    } catch {
        // Fallback to local
    }

    const localNotifs = JSON.parse(localStorage.getItem("civiccare_notifications") || "[]");
    list = localNotifs.filter(n => {
        if (currentUser.role === "admin") return n.target_role === "admin";
        if (currentUser.role === "worker") return n.target_role === "worker" && (!n.target_phone || n.target_phone === currentUser.phone);
        return n.target_role === "citizen";
    });

    unreadCount = list.filter(n => !n.is_read).length;
    renderNotificationsUI(list, unreadCount);
}

function renderNotificationsUI(list, unreadCount) {
    const badge = document.getElementById("notifBadge");
    const container = document.getElementById("notifList");
    const roleBadge = document.getElementById("notifRoleBadge");

    if (roleBadge) {
        roleBadge.textContent = currentUser.role.toUpperCase();
    }

    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 9 ? "9+" : unreadCount;
            badge.classList.remove("hidden");
        } else {
            badge.classList.add("hidden");
        }
    }

    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = `
            <div class="notif-empty">
                🔔 No new notifications for ${escapeHTML(currentUser.role)}.
            </div>
        `;
        return;
    }

    container.innerHTML = list.map(n => `
        <div class="notif-item ${n.is_read ? '' : 'notif-unread'}" onclick="handleNotificationClick('${escapeHTML(n.complaint_number || '')}')">
            <div class="notif-item-title">
                <span>${escapeHTML(n.title)}</span>
                ${n.is_read ? '' : '<span style="color:#3b82f6; font-size:10px;">● New</span>'}
            </div>
            <div class="notif-item-msg">${escapeHTML(n.message)}</div>
            <div class="notif-item-time">${formatDate(n.created_at)}</div>
        </div>
    `).join("");
}

function toggleNotificationDropdown() {
    const dropdown = document.getElementById("notifDropdown");
    if (dropdown) {
        dropdown.classList.toggle("hidden");
    }
}

function markAllNotificationsRead() {
    const local = JSON.parse(localStorage.getItem("civiccare_notifications") || "[]");
    local.forEach(n => n.is_read = true);
    localStorage.setItem("civiccare_notifications", JSON.stringify(local));

    const badge = document.getElementById("notifBadge");
    if (badge) badge.classList.add("hidden");

    fetchNotifications();
    showToast("Notifications marked as read", "info");
}

function handleNotificationClick(complaintNum) {
    toggleNotificationDropdown();
    if (!complaintNum) return;

    if (currentUser.role === "admin") {
        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
        const searchInput = document.getElementById("adminSearchInput");
        if (searchInput) {
            searchInput.value = complaintNum;
            debounceAdminSearch();
        }
    } else if (currentUser.role === "worker") {
        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
    } else {
        document.getElementById("track")?.scrollIntoView({ behavior: "smooth" });
        const trackInput = document.getElementById("trackId");
        if (trackInput) {
            trackInput.value = complaintNum;
            trackComplaint();
        }
    }
}

function addLocalNotification(notif) {
    const local = JSON.parse(localStorage.getItem("civiccare_notifications") || "[]");
    notif.id = "notif-" + Date.now();
    notif.created_at = new Date().toISOString();
    notif.is_read = false;
    local.unshift(notif);
    localStorage.setItem("civiccare_notifications", JSON.stringify(local));
}

/* =========================================================
   STRICT ROLE-BASED DASHBOARD CONTROLLER
   (Admin dashboard is ONLY visible when Admin is logged in!)
========================================================= */

function refreshCurrentDashboard() {
    showToast("Refreshing status...", "info");
    loadDashboard();
}

function updateRoleUI() {
    const citizenView = document.getElementById("citizenDashboardView");
    const adminView = document.getElementById("adminDashboardView");
    const workerView = document.getElementById("workerDashboardView");
    const chiefView = document.getElementById("chiefDashboardView");
    const adhyakshView = document.getElementById("adhyakshDashboardView");
    const analyticsSection = document.getElementById("monthlyAnalyticsSection");
    const roleBadge = document.getElementById("dashboardRoleBadge");
    const currentRoleText = document.getElementById("currentRoleText");
    const heroBtn = document.getElementById("heroRoleActionBtn");

    // Monthly Analytics strictly visible ONLY to Chief Dept & Nagar Adhyaksh
    if (currentUser.role === "chief" || currentUser.role === "adhyaksh") {
        analyticsSection?.classList.remove("hidden");
    } else {
        analyticsSection?.classList.add("hidden");
    }

    if (currentUser.role === "admin") {
        // STRICT ADMIN VISIBILITY
        citizenView?.classList.add("hidden");
        adminView?.classList.remove("hidden");
        workerView?.classList.add("hidden");
        chiefView?.classList.add("hidden");
        adhyakshView?.classList.add("hidden");

        if (roleBadge) roleBadge.textContent = "ADMIN CONTROL CENTER 👑";
        if (currentRoleText) currentRoleText.textContent = "👑 Nagar Palika Admin";
        if (heroBtn) {
            heroBtn.textContent = "👑 Admin Control Center";
            heroBtn.onclick = () => document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
        }
    } else if (currentUser.role === "worker") {
        // STRICT WORKER VISIBILITY
        citizenView?.classList.add("hidden");
        adminView?.classList.add("hidden");
        workerView?.classList.remove("hidden");
        chiefView?.classList.add("hidden");
        adhyakshView?.classList.add("hidden");

        if (roleBadge) roleBadge.textContent = "FIELD WORKER PORTAL 👷";
        if (currentRoleText) currentRoleText.textContent = `👷 Municipal Worker (${currentUser.name})`;

        const workerNameH = document.getElementById("workerNameHeader");
        const workerDomainH = document.getElementById("workerDomainHeader");
        if (workerNameH) workerNameH.textContent = currentUser.name;
        if (workerDomainH) workerDomainH.textContent = currentUser.domain || "Municipal Field Services";

        if (heroBtn) {
            heroBtn.textContent = "👷 Open Worker Tasks";
            heroBtn.onclick = () => document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
        }
    } else if (currentUser.role === "chief") {
        // CHIEF DEPARTMENT OFFICER VISIBILITY
        citizenView?.classList.add("hidden");
        adminView?.classList.add("hidden");
        workerView?.classList.add("hidden");
        chiefView?.classList.remove("hidden");
        adhyakshView?.classList.add("hidden");

        if (roleBadge) roleBadge.textContent = "CHIEF DEPARTMENT OVERSIGHT 🏛️";
        if (currentRoleText) currentRoleText.textContent = `🏛️ Chief Dept (${currentUser.name})`;

        const chiefNameH = document.getElementById("chiefNameHeader");
        if (chiefNameH) chiefNameH.textContent = currentUser.name || "Chief Department Officer";

        if (heroBtn) {
            heroBtn.textContent = "🏛️ Chief Dept Dashboard";
            heroBtn.onclick = () => document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
        }
    } else if (currentUser.role === "adhyaksh") {
        // NAGAR ADHYAKSH (MUNICIPAL PRESIDENT) VISIBILITY
        citizenView?.classList.add("hidden");
        adminView?.classList.add("hidden");
        workerView?.classList.add("hidden");
        chiefView?.classList.add("hidden");
        adhyakshView?.classList.remove("hidden");

        if (roleBadge) roleBadge.textContent = "NAGAR ADHYAKSH PORTAL 🎖️";
        if (currentRoleText) currentRoleText.textContent = `🎖️ Nagar Adhyaksh (${currentUser.name})`;

        const adhNameH = document.getElementById("adhyakshNameHeader");
        if (adhNameH) adhNameH.textContent = currentUser.name || "Nagar Adhyaksh";

        if (heroBtn) {
            heroBtn.textContent = "🎖️ Nagar Adhyaksh Portal";
            heroBtn.onclick = () => document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
        }
    } else {
        // CITIZEN / GUEST
        citizenView?.classList.remove("hidden");
        adminView?.classList.add("hidden");
        workerView?.classList.add("hidden");
        chiefView?.classList.add("hidden");
        adhyakshView?.classList.add("hidden");

        if (roleBadge) roleBadge.textContent = "PUBLIC OVERVIEW";
        if (currentRoleText) currentRoleText.textContent = "👤 Citizen / Guest";
        if (heroBtn) {
            heroBtn.textContent = "👑 Admin / Worker Portal";
            heroBtn.onclick = handleHeroRoleAction;
        }
    }
}

function handleHeroRoleAction() {
    if (["admin", "worker", "chief", "adhyaksh"].includes(currentUser.role)) {
        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
    } else {
        openLogin();
    }
}

async function loadDashboard() {
    updateRoleUI();

    if (currentUser.role === "admin") {
        loadAdminDashboard();
    } else if (currentUser.role === "worker") {
        loadWorkerDashboard();
    } else if (currentUser.role === "chief") {
        loadChiefDashboard();
        loadMonthlyAnalytics();
    } else if (currentUser.role === "adhyaksh") {
        loadAdhyakshDashboard();
        loadMonthlyAnalytics();
    } else {
        loadCitizenDashboard();
    }
}

/* =========================================================
   VIEW 1: CITIZEN DASHBOARD (PUBLIC REPORTS ONLY)
========================================================= */

async function loadCitizenDashboard() {
    let complaints = [];
    try {
        const res = await fetch(`${API}/complaints`);
        if (res.ok) {
            const data = await res.json();
            if (data.success) complaints = data.complaints || [];
        }
    } catch {
        complaints = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    }

    setText("statTotal", complaints.length);
    setText("statSubmitted", complaints.filter(c => c.status === "submitted").length);
    setText("statProgress", complaints.filter(c => ["assigned", "in_progress"].includes(c.status)).length);
    setText("statResolved", complaints.filter(c => c.status === "resolved").length);

    const badge = document.getElementById("publicTableBadge");
    if (badge) badge.textContent = `${complaints.length} public report${complaints.length === 1 ? '' : 's'}`;

    const table = document.getElementById("publicComplaintTable");
    if (!table) return;

    if (complaints.length === 0) {
        table.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:35px; color:#64748b;">No complaints submitted yet.</td></tr>`;
        return;
    }

    table.innerHTML = complaints.map(c => {
        const status = c.status || "submitted";
        const domain = c.ai_domain || domainMap[c.category] || "Municipal Services";
        const isUrgent = c.priority === "urgent";
        const sla = getSLAInfo(c);
        const relTime = formatRelativeTime(c.created_at);
        const filedDate = formatDateTime(c.created_at);
        const assignedDate = c.assigned_at ? formatDateTime(c.assigned_at) : null;
        const resolvedDate = status === "resolved" ? formatDateTime(c.resolved_at || c.updated_at) : null;

        const priorityBadge = isUrgent
            ? `<span class="ai-priority-badge priority-urgent" style="font-size:11px; padding:4px 8px; font-weight:900; background:#fee2e2; color:#b91c1c; border-radius:6px; display:inline-flex; align-items:center; gap:2px;">🚨 URGENT</span>`
            : c.priority === "high"
                ? `<span class="ai-priority-badge priority-high" style="font-size:11px; padding:3px 7px; font-weight:700; background:#fef3c7; color:#b45309; border-radius:6px;">HIGH</span>`
                : `<span style="color:#64748b; font-weight:600; font-size:12px;">Normal</span>`;

        return `
            <tr style="${isUrgent ? 'background:rgba(239, 68, 68, 0.04);' : ''}">
                <td>
                    <strong style="color:var(--navy, #1e293b); font-size:13.5px; font-family:monospace; letter-spacing:0.5px;">${escapeHTML(c.complaint_number)}</strong>
                    <div style="font-size:11px; color:#475569; margin-top:3px;">📅 <strong>Filed:</strong> ${filedDate} <span style="color:#64748b;">(${relTime || 'Recently'})</span></div>
                    ${assignedDate ? `<div style="font-size:11px; color:#047857; margin-top:2px;">👷 <strong>Assigned:</strong> ${assignedDate}</div>` : ''}
                    ${resolvedDate ? `<div style="font-size:11px; color:#15803d; margin-top:2px;">✅ <strong>Resolved:</strong> ${resolvedDate}</div>` : ''}
                </td>
                <td>
                    <div style="font-weight:700; color:var(--navy, #1e293b);">${escapeHTML(c.city || c.municipality_name || "Barshi")}</div>
                    <small style="color:#64748b; display:block; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHTML(c.address || "-")}</small>
                </td>
                <td>
                    <div style="font-weight:700;">${emojiMap[c.category] || "📢"} ${escapeHTML(c.category)}</div>
                    <small style="color:#4f46e5; font-weight:800;">${escapeHTML(domain)}</small>
                </td>
                <td style="max-width:260px;">
                    <div style="font-size:13px; color:#334155; line-height:1.4;">${escapeHTML((c.description || "-").substring(0, 90))}${c.description?.length > 90 ? '...' : ''}</div>
                </td>
                <td>
                    ${priorityBadge}
                    <div style="margin-top:4px;">
                        <span class="${sla.badgeClass}">${sla.text}</span>
                    </div>
                </td>
                <td>
                    <span class="status-badge status-${status}">
                        ${escapeHTML(status.replace("_", " "))}
                    </span>
                    ${c.rating ? `<div style="font-size:11px; color:#f59e0b; margin-top:3px; font-weight:bold;" title="${c.rating} Star Citizen Rating">${'★'.repeat(c.rating)}${'☆'.repeat(5 - c.rating)}</div>` : ''}
                </td>
                <td>
                    <button
                        type="button"
                        class="btn-tts-listen"
                        style="padding:5px 12px; font-size:12px; cursor:pointer;"
                        onclick="
                            document.getElementById('trackId').value = '${escapeHTML(c.complaint_number)}';
                            goToTrack();
                            trackComplaint();
                        "
                        title="Track this complaint">
                        🔎 Track
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

/* =========================================================
   VIEW 2: ADMIN DASHBOARD (ADMIN-ONLY ACCESS)
========================================================= */

let currentAdminComplaints = [];

async function loadAdminDashboard() {
    refreshLiveOriginCoords();
    let complaints = [];

    try {
        const url = new URL(`${API}/admin/complaints`);
        if (adminCityFilter !== "all") url.searchParams.append("city", adminCityFilter);
        if (adminStatusFilter !== "all") url.searchParams.append("status", adminStatusFilter);
        if (adminSearchQuery) url.searchParams.append("search", adminSearchQuery);

        const res = await fetch(url);
        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                complaints = data.complaints || [];
                if (adminUrgentFirst) {
                    const pOrder = { urgent: 3, high: 2, normal: 1 };
                    complaints = [...complaints].sort((a, b) => (pOrder[b.priority] || 1) - (pOrder[a.priority] || 1));
                }
                currentAdminComplaints = complaints;
                updateAdminStats(data.stats);
                renderAdminEscalationBanner(complaints);
                renderAdminTable(complaints);
                return;
            }
        }
    } catch {
        // Local Fallback
    }

    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    let filtered = [...local];

    if (adminCityFilter !== "all") {
        filtered = filtered.filter(c => (c.city && c.city.toLowerCase().includes(adminCityFilter.toLowerCase())) || (c.municipality_name && c.municipality_name.toLowerCase().includes(adminCityFilter.toLowerCase())));
    }
    if (adminStatusFilter !== "all") {
        filtered = filtered.filter(c => c.status === adminStatusFilter);
    }
    if (adminSearchQuery) {
        const q = adminSearchQuery.toLowerCase();
        filtered = filtered.filter(c => c.complaint_number.toLowerCase().includes(q) || (c.description && c.description.toLowerCase().includes(q)));
    }

    if (adminUrgentFirst) {
        const pOrder = { urgent: 3, high: 2, normal: 1 };
        filtered = [...filtered].sort((a, b) => (pOrder[b.priority] || 1) - (pOrder[a.priority] || 1));
    }

    currentAdminComplaints = filtered;

    const stats = {
        total: local.length,
        submitted: local.filter(c => c.status === "submitted").length,
        assigned: local.filter(c => c.status === "assigned").length,
        resolved: local.filter(c => c.status === "resolved").length
    };

    updateAdminStats(stats);
    renderAdminEscalationBanner(filtered);
    renderAdminTable(filtered);
}

function renderAdminEscalationBanner(complaints) {
    const banner = document.getElementById("adminEscalationBanner");
    if (!banner) return;

    const escalated = (complaints || []).filter(c => getWorkerResponseStatus(c).isUnresponsive);
    if (escalated.length === 0) {
        banner.classList.add("hidden");
        banner.innerHTML = "";
        return;
    }

    banner.classList.remove("hidden");
    banner.innerHTML = `
        <div class="admin-escalation-header">
            <div class="admin-escalation-title">
                🚨 WORKER NON-RESPONSE ESCALATION ALERT (${escalated.length} Task${escalated.length === 1 ? '' : 's'})
            </div>
            <button type="button" class="btn-voice-play" style="background:#dc2626; padding:6px 12px; font-size:12px;" onclick="speakAdminEscalationAlert()">
                🔊 Hear Admin Escalation Alert
            </button>
        </div>
        <div class="admin-escalation-list">
            ${escalated.map(c => {
                const resp = getWorkerResponseStatus(c);
                const assignedDate = formatDateTime(c.assigned_at || c.updated_at);
                return `
                    <div class="admin-escalation-item">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <strong style="color:#991b1b; font-family:monospace;">${escapeHTML(c.complaint_number)}</strong>
                            <span class="escalation-tag">🚨 No Response (${resp.elapsedHours}h)</span>
                        </div>
                        <div><strong>👷 Worker:</strong> ${escapeHTML(c.assigned_worker_name || 'Assigned Crew')} (${escapeHTML(c.assigned_worker_phone || '')})</div>
                        <div><strong>🗓️ Assigned Date:</strong> ${assignedDate}</div>
                        <div><strong>⚡ Priority:</strong> ${(c.priority || 'normal').toUpperCase()} (Response limit: ${resp.thresholdHours}h)</div>
                        <div style="display:flex; gap:6px; margin-top:4px;">
                            <button type="button" class="btn-voice-play" style="flex:1; padding:6px 8px; font-size:11.5px; background:#ea580c;" onclick="remindUnresponsiveWorker('${escapeHTML(c.complaint_number)}')">
                                🔔 Send Voice Reminder
                            </button>
                            <button type="button" class="btn-action btn-secondary" style="flex:1; justify-content:center; padding:6px 8px; font-size:11.5px;" onclick="openAssignWorkerModal('${escapeHTML(c.complaint_number)}')">
                                🔄 Reassign
                            </button>
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `;

    const escKey = escalated.map(e => e.complaint_number).join(",");
    if (escKey !== lastSpokenAdminEscalationKey) {
        lastSpokenAdminEscalationKey = escKey;
        speakVoiceMessage(`Admin Alert! ${escalated.length} assigned worker has not responded in time. Please check the escalation panel.`);
    }
}

function speakAdminEscalationAlert() {
    const escalated = (currentAdminComplaints || []).filter(c => getWorkerResponseStatus(c).isUnresponsive);
    if (escalated.length === 0) return;
    const first = escalated[0];
    const resp = getWorkerResponseStatus(first);
    speakVoiceMessage(`Admin Escalation Alert. ${escalated.length} task awaiting worker response. Worker ${first.assigned_worker_name} has not responded for ${resp.elapsedHours} hours on complaint ${first.complaint_number}.`);
}

async function remindUnresponsiveWorker(compNum) {
    try {
        await fetch(`${API}/admin/complaints/${encodeURIComponent(compNum)}/remind-worker`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
        });
    } catch {
        // Fallback
    }

    const comp = currentAdminComplaints.find(c => c.complaint_number === compNum);
    addLocalNotification({
        target_role: "worker",
        target_phone: comp?.assigned_worker_phone,
        title: `🚨 URGENT ADMIN REMINDER: ${compNum}`,
        message: `Admin escalation reminder! Please respond immediately to complaint ${compNum}.`,
        type: "admin_reminder",
        complaint_number: compNum
    });

    showToast(`Urgent Voice/Push reminder sent to ${comp?.assigned_worker_name || 'worker'} 🔔`, "success");
    speakVoiceMessage(`Urgent reminder dispatched to worker ${comp?.assigned_worker_name || ''} for complaint ${compNum}.`);
}

function updateAdminStats(stats) {
    if (!stats) return;
    setText("adminStatTotal", stats.total || 0);
    setText("adminStatSubmitted", stats.submitted || 0);
    setText("adminStatAssigned", (stats.assigned || 0) + (stats.in_progress || 0));
    setText("adminStatResolved", stats.resolved || 0);
}

function maskPhoneNumber(phone) {
    if (!phone || phone === "Not provided" || phone === "Protected") return "Protected";
    const str = ("" + phone).trim();
    if (str.includes("••••")) return str;
    if (str.length < 5) return str + " •••••";
    return str.substring(0, 5) + " •••••";
}

async function revealCitizenPhone(compNum) {
    const el = document.getElementById(`phone-${compNum}`);
    if (!el) return;

    const isRevealed = el.dataset.revealed === "true";
    if (isRevealed) {
        el.textContent = maskPhoneNumber(el.dataset.raw);
        el.dataset.revealed = "false";
        return;
    }

    try {
        const res = await fetch(`${API}/admin/complaints/${encodeURIComponent(compNum)}/reveal-phone`, {
            method: "POST"
        });
        if (res.ok) {
            const data = await res.json();
            if (data.success && data.citizen_phone) {
                el.textContent = data.citizen_phone;
                el.dataset.raw = data.citizen_phone;
                el.dataset.revealed = "true";
                showToast(`🔒 Officer Access Logged: Citizen contact unlocked for ${compNum}`, "info");
                return;
            }
        }
    } catch {
        // Fallback
    }

    if (el.dataset.raw && !el.dataset.raw.includes("••••")) {
        el.textContent = el.dataset.raw;
        el.dataset.revealed = "true";
        showToast(`🔒 Officer Access Logged: Citizen contact unlocked for ${compNum}`, "info");
    } else {
        showToast("Access Logged: Contact unlocked under officer authorization.", "info");
    }
}

function renderAdminTable(list) {
    const table = document.getElementById("adminComplaintTable");
    const badge = document.getElementById("adminTableBadge");
    if (!table) return;

    if (badge) badge.textContent = `${list.length} complaint${list.length === 1 ? '' : 's'}`;

    if (list.length === 0) {
        table.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:40px; color:#64748b;">No complaints found for the selected city/status filters.</td></tr>`;
        return;
    }

    table.innerHTML = list.map(c => {
        const status = c.status || "submitted";
        const domain = c.ai_domain || domainMap[c.category] || "General Municipal Services";
        const isAnon = !!c.is_anonymous;
        const rawPhone = c.citizen_phone || "";
        const hasValidPhone = rawPhone && rawPhone !== "Not provided" && rawPhone !== "Protected" && !rawPhone.includes("••••");

        let citizenContactHtml = "";
        if (isAnon) {
            citizenContactHtml = `
                <div style="display:inline-flex; align-items:center; gap:5px; margin-bottom:4px;">
                    <span style="background:#fee2e2; color:#991b1b; font-size:11px; font-weight:800; padding:2px 7px; border-radius:6px;">🔒 ANONYMOUS</span>
                    <small style="color:#64748b; font-size:11px;">(Identity Protected)</small>
                </div>
            `;
        } else {
            const masked = maskPhoneNumber(rawPhone);
            citizenContactHtml = `
                <div style="font-weight:700; font-size:12px; color:var(--navy); margin-bottom:3px;">
                    👤 ${escapeHTML(c.citizen_name || 'Citizen')}
                    <div style="font-weight:normal; font-size:11.5px; color:#64748b; display:flex; align-items:center; flex-wrap:wrap; gap:4px; margin-top:2px;">
                        📞 <span id="phone-${escapeHTML(c.complaint_number)}" data-raw="${escapeHTML(rawPhone)}" data-revealed="false">${escapeHTML(masked)}</span>
                        ${hasValidPhone ? `
                            <button type="button" class="btn-reveal-phone" onclick="revealCitizenPhone('${escapeHTML(c.complaint_number)}')" title="Audit-logged Officer Access">
                                👁️ Reveal
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        let actionBtn = "";
        if (status === "submitted" || !c.assigned_worker_name) {
            actionBtn = `
                <button type="button" class="btn-action btn-action-approve" onclick="openAssignWorkerModal('${escapeHTML(c.complaint_number)}')">
                    👷 Assign Worker
                </button>
            `;
        } else if (status === "assigned") {
            actionBtn = `
                <div style="display:flex; flex-direction:column; gap:5px; width:100%;">
                    <button type="button" class="btn-action btn-action-progress" style="width:100%; justify-content:center;" onclick="adminSetStatus('${escapeHTML(c.complaint_number)}', 'in_progress')">
                        🛠️ Set In Progress
                    </button>
                    <button type="button" class="btn-action btn-action-resolve" style="width:100%; justify-content:center;" onclick="openResolveTaskModal('${escapeHTML(c.complaint_number)}', 'admin')">
                        ✅ Mark Resolved
                    </button>
                    <button type="button" class="btn-action btn-secondary" style="width:100%; justify-content:center; font-size:10.5px; padding:4px 6px;" onclick="openAssignWorkerModal('${escapeHTML(c.complaint_number)}')">
                        🔄 Reassign Worker
                    </button>
                </div>
            `;
        } else if (status === "in_progress") {
            actionBtn = `
                <div style="display:flex; flex-direction:column; gap:5px; width:100%;">
                    <span style="color:#d97706; font-weight:800; font-size:11px; text-align:center;">Worker In Progress 🔧</span>
                    <button type="button" class="btn-action btn-action-resolve" style="width:100%; justify-content:center;" onclick="openResolveTaskModal('${escapeHTML(c.complaint_number)}', 'admin')">
                        ✅ Mark Resolved
                    </button>
                    <button type="button" class="btn-action btn-secondary" style="width:100%; justify-content:center; font-size:10.5px; padding:4px 6px;" onclick="openAssignWorkerModal('${escapeHTML(c.complaint_number)}')">
                        🔄 Reassign Worker
                    </button>
                </div>
            `;
        } else {
            actionBtn = `
                <div style="display:flex; flex-direction:column; gap:5px; width:100%;">
                    <span style="color:#16a34a; font-weight:800; font-size:11.5px; text-align:center;">Resolved ✓</span>
                    <button type="button" class="btn-action btn-secondary" style="width:100%; justify-content:center; font-size:10.5px; padding:4px 6px;" onclick="adminSetStatus('${escapeHTML(c.complaint_number)}', 'in_progress')">
                        ↩️ Reopen / In Progress
                    </button>
                </div>
            `;
        }

        const sla = getSLAInfo(c);
        const relTime = formatRelativeTime(c.created_at);
        const filedDate = formatDateTime(c.created_at);
        const assignedDate = c.assigned_at ? formatDateTime(c.assigned_at) : null;
        const resolvedDate = status === "resolved" ? formatDateTime(c.resolved_at || c.updated_at) : null;
        const workerResp = getWorkerResponseStatus(c);

        return `
            <tr style="${workerResp.isUnresponsive ? 'background:rgba(220, 38, 38, 0.04);' : ''}">
                <td>
                    <strong style="color:var(--navy); font-size:14px; font-family:monospace;">${escapeHTML(c.complaint_number)}</strong>
                    ${c.priority === 'urgent' ? '<span class="ai-priority-badge priority-urgent" style="margin-left:4px; font-size:9px;">URGENT</span>' : ''}
                    <div style="font-size:11px; color:#475569; margin-top:2px;">📅 <strong>Filed:</strong> ${filedDate} (${relTime || 'Recently'})</div>
                    ${resolvedDate ? `<div style="font-size:11px; color:#15803d; margin-top:2px;">✅ <strong>Resolved:</strong> ${resolvedDate}</div>` : ''}
                    <div style="margin-top:3px;"><span class="${sla.badgeClass}">${sla.text}</span></div>
                    <div style="margin-top:4px;"><a href="${getGoogleMapsUrl(c)}" target="_blank" rel="noopener noreferrer" class="btn-maps-link">📍 Google Maps Route</a></div>
                    ${c.rating ? `<div style="font-size:11.5px; color:#f59e0b; margin-top:3px; font-weight:bold;">⭐ ${c.rating}/5 Rating</div>` : ''}
                </td>
                <td>
                    <div style="font-weight:700; color:var(--navy);">${escapeHTML(c.city || c.municipality_name || "Barshi")}</div>
                    <small style="color:#64748b;">${escapeHTML(c.address || "-")}</small>
                </td>
                <td>
                    <div style="font-weight:700;">${emojiMap[c.category] || "📢"} ${escapeHTML(c.category)}</div>
                    <small style="color:#4f46e5; font-weight:800;">${escapeHTML(domain)}</small>
                </td>
                <td style="max-width:260px;">
                    ${citizenContactHtml}
                    <div style="font-size:13px; color:#334155; line-height:1.4; margin-top:4px;">${escapeHTML(c.description || "-")}</div>
                </td>
                <td>
                    ${c.assigned_worker_name
                        ? `<strong style="color:#059669; font-size:13px;">${escapeHTML(c.assigned_worker_name)}</strong>
                           <small style="display:block; color:#64748b;">${escapeHTML(c.assigned_worker_phone || '')}</small>
                           ${assignedDate ? `<div style="font-size:11px; color:#334155; margin-top:3px;">🗓️ <strong>Assigned:</strong> ${assignedDate}</div>` : ''}
                           ${c.assigned_by ? `<div style="font-size:10.5px; color:#4f46e5; font-weight:700;">By: ${escapeHTML(c.assigned_by)}</div>` : ''}
                           ${c.worker_acknowledged_at
                                ? `<div style="font-size:10.5px; color:#15803d; font-weight:700; margin-top:2px;">✅ Responded</div>`
                                : workerResp.isUnresponsive
                                    ? `<div style="margin-top:3px;"><span class="escalation-tag">🚨 No Response (${workerResp.elapsedHours}h)</span></div>
                                       <button type="button" class="btn-voice-play" style="margin-top:4px; padding:3px 7px; font-size:10.5px; background:#ea580c;" onclick="remindUnresponsiveWorker('${escapeHTML(c.complaint_number)}')">🔔 Remind Worker</button>`
                                    : (status === 'assigned' ? `<div style="font-size:10.5px; color:#d97706; font-weight:700; margin-top:2px;">⏳ Awaiting Worker Response</div>` : '')
                           }`
                        : (() => {
                            const esc = getAdminActionEscalation(c);
                            return `<span style="color:#ea580c; font-weight:700; font-size:12px;">Unassigned ⚠️</span>
                                    <div style="font-size:10.5px; margin-top:3px; font-weight:700; color:${esc.stage >= 2 ? '#991b1b' : esc.stage === 1 ? '#b45309' : '#64748b'};">${esc.label}</div>`;
                          })()
                    }
                </td>
                <td>
                    <span class="status-badge status-${status}">
                        ${escapeHTML(status.replace("_", " "))}
                    </span>
                </td>
                <td>
                    <div class="admin-action-btn-group">
                        ${actionBtn}
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

function filterAdminComplaints() {
    const sel = document.getElementById("adminCityFilter");
    if (sel) adminCityFilter = sel.value;
    loadAdminDashboard();
}

function setAdminStatusFilter(st) {
    adminStatusFilter = st;
    document.querySelectorAll(".chip-filter").forEach(b => {
        if (b.dataset.status === st) b.classList.add("active");
        else b.classList.remove("active");
    });
    loadAdminDashboard();
}

function debounceAdminSearch() {
    const input = document.getElementById("adminSearchInput");
    if (input) {
        adminSearchQuery = input.value.trim();
        loadAdminDashboard();
    }
}

/* =========================================================
   ADMIN WORKER ASSIGNMENT MODAL & LOGIC
========================================================= */

async function openAssignWorkerModal(complaintNum) {
    pendingAssignComplaintNum = complaintNum;

    const modal = document.getElementById("assignWorkerModal");
    const numSpan = document.getElementById("assignComplaintNum");
    const citySpan = document.getElementById("assignComplaintCity");
    const catSpan = document.getElementById("assignComplaintCat");
    const domainSpan = document.getElementById("assignComplaintDomain");
    const select = document.getElementById("workerSelectDropdown");
    const note = document.getElementById("adminWorkerDirective");

    if (!modal) return;

    // Find complaint
    let comp = currentAdminComplaints.find(c => c.complaint_number === complaintNum);
    if (!comp) {
        let list = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
        comp = list.find(c => c.complaint_number === complaintNum);
    }

    if (numSpan) numSpan.textContent = complaintNum;
    if (citySpan) citySpan.textContent = comp?.city || comp?.municipality_name || "Barshi";
    if (catSpan) catSpan.textContent = comp?.category || "General";
    const reqDomain = comp?.ai_domain || domainMap[comp?.category] || "General Municipal Services";
    if (domainSpan) domainSpan.textContent = reqDomain;

    // Fetch workers matching domain
    let workers = defaultWorkers;
    try {
        const res = await fetch(`${API}/workers?domain=${encodeURIComponent(reqDomain)}`);
        if (res.ok) {
            const data = await res.json();
            if (data.success && data.workers?.length > 0) workers = data.workers;
        }
    } catch {
        // Fallback
    }

    if (select) {
        select.innerHTML = workers.map(w => `
            <option value="${escapeHTML(w.phone)}" data-name="${escapeHTML(w.name)}" data-domain="${escapeHTML(w.domain)}">
                👷 ${escapeHTML(w.name)} (${escapeHTML(w.domain)} - ${escapeHTML(w.city)})
            </option>
        `).join("");
    }

    if (note) {
        note.value = `Approved by Nagar Palika Admin. Please inspect and resolve problem at ${comp?.address || comp?.city || 'site'} immediately.`;
    }

    modal.classList.remove("hidden");
}

function closeAssignWorkerModal() {
    document.getElementById("assignWorkerModal")?.classList.add("hidden");
    pendingAssignComplaintNum = null;
}

async function executeWorkerAssignment() {
    if (!pendingAssignComplaintNum) return;

    const compNum = pendingAssignComplaintNum;
    const select = document.getElementById("workerSelectDropdown");
    const selectedOption = select?.options[select.selectedIndex];
    const workerPhone = select?.value;
    const workerName = selectedOption?.dataset.name || "Municipal Worker";
    const domain = selectedOption?.dataset.domain || "Municipal Services";
    const note = (document.getElementById("adminWorkerDirective")?.value || "").trim();
    const resDaysVal = document.getElementById("assignResolutionDays")?.value || "auto";
    const customSlaHours = resDaysVal !== "auto" && !isNaN(Number(resDaysVal)) ? Number(resDaysVal) : null;

    const btn = document.getElementById("confirmAssignBtn");
    const origText = btn ? btn.textContent : "";
    if (btn) {
        btn.textContent = "⏳ Assigning & Notifying Worker...";
        btn.disabled = true;
    }

    const assignedByLabel = currentUser?.role === "adhyaksh"
        ? "Nagar Adhyaksh"
        : currentUser?.role === "chief"
            ? "Chief Department Officer"
            : "Municipal Admin";

    try {
        const res = await fetch(`${API}/admin/complaints/${encodeURIComponent(compNum)}/assign`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                worker_name: workerName,
                worker_phone: workerPhone,
                domain: domain,
                note: note,
                sla_hours: customSlaHours,
                assigned_by: assignedByLabel
            })
        });

        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                showToast(`Success: Assigned to ${workerName}! Worker received live notification 🔔`, "success");
            }
        }
    } catch {
        // Fallback
    }

    // Update in currentAdminComplaints
    const nowIso = new Date().toISOString();
    const cached = currentAdminComplaints.find(c => c.complaint_number === compNum);
    if (cached) {
        cached.status = "assigned";
        cached.admin_approved = true;
        cached.assigned_worker_name = workerName;
        cached.assigned_worker_phone = workerPhone;
        cached.assigned_at = nowIso;
        cached.worker_acknowledged_at = null;
        cached.escalated_to_admin = false;
        if (customSlaHours) {
            cached.sla_hours = customSlaHours;
            cached.sla_deadline = new Date(Date.now() + customSlaHours * 3600000).toISOString();
        }
        cached.admin_notes = note;
    }

    // Update Local Storage
    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    let comp = local.find(c => c.complaint_number === compNum);
    if (!comp && cached) {
        comp = { ...cached };
        local.unshift(comp);
    }
    if (comp) {
        comp.status = "assigned";
        comp.admin_approved = true;
        comp.assigned_worker_name = workerName;
        comp.assigned_worker_phone = workerPhone;
        comp.assigned_at = nowIso;
        comp.worker_acknowledged_at = null;
        comp.escalated_to_admin = false;
        if (customSlaHours) {
            comp.sla_hours = customSlaHours;
            comp.sla_deadline = new Date(Date.now() + customSlaHours * 3600000).toISOString();
        }
        comp.admin_notes = note;
        comp.history = comp.history || [];
        comp.history.push({
            status: "assigned",
            changed_by: "Nagar Palika Admin",
            comment: `Assigned to worker ${workerName} (${workerPhone}). Directive: ${note}`,
            time: new Date().toISOString()
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    // Add Worker Notification
    addLocalNotification({
        target_role: "worker",
        target_phone: workerPhone,
        title: `👷 New Job Assigned by Admin`,
        message: `Admin assigned you complaint ${compNum} (${comp?.category || 'Task'}, ${comp?.city || 'City'}). Priority: ${comp?.priority || 'NORMAL'}.`,
        type: "task_assigned",
        complaint_number: compNum
    });

    closeAssignWorkerModal();
    if (btn) {
        btn.textContent = origText;
        btn.disabled = false;
    }

    showToast(`Assigned by ${assignedByLabel}! Complaint ${compNum} assigned to ${workerName}. Worker notified! 🔔`, "success");
    if (currentUser?.role === "chief") loadChiefDashboard();
    else if (currentUser?.role === "adhyaksh") loadAdhyakshDashboard();
    else loadAdminDashboard();
    fetchNotifications();
}

async function adminSetStatus(compNum, newStatus) {
    const note = `Status updated to ${newStatus.replace("_", " ")} by Municipal Administrator.`;
    try {
        await fetch(`${API}/admin/complaints/${encodeURIComponent(compNum)}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus, note: note })
        });
    } catch {
        // Fallback
    }

    // Update in currentAdminComplaints
    const cached = currentAdminComplaints.find(c => c.complaint_number === compNum);
    if (cached) {
        cached.status = newStatus;
        if (newStatus === "submitted") {
            cached.assigned_worker_name = null;
            cached.assigned_worker_phone = null;
            cached.admin_approved = false;
        } else {
            cached.admin_approved = true;
        }
    }

    // Update Local Storage
    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number === compNum);
    if (comp) {
        comp.status = newStatus;
        if (newStatus === "submitted") {
            comp.assigned_worker_name = null;
            comp.assigned_worker_phone = null;
            comp.admin_approved = false;
        } else {
            comp.admin_approved = true;
        }
        comp.history = comp.history || [];
        comp.history.push({
            status: newStatus,
            changed_by: "Nagar Palika Admin",
            comment: note,
            time: new Date().toISOString()
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    showToast(`Complaint ${compNum}: Status updated to ${newStatus.replace("_", " ").toUpperCase()}!`, "success");
    loadAdminDashboard();
    fetchNotifications();
}

/* =========================================================
   VIEW 3: WORKER TASK PORTAL (WORKER-ONLY ACCESS)
========================================================= */

let currentWorkerTasks = [];

async function loadWorkerDashboard() {
    refreshLiveOriginCoords();
    let tasks = [];

    try {
        const res = await fetch(`${API}/worker/tasks?phone=${encodeURIComponent(currentUser.phone || '')}`);
        if (res.ok) {
            const data = await res.json();
            if (data.success) tasks = data.tasks || [];
        }
    } catch {
        // Fallback
    }

    if (tasks.length === 0) {
        const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
        tasks = local.filter(c => c.assigned_worker_phone === currentUser.phone || ["assigned", "in_progress"].includes(c.status));
    }

    currentWorkerTasks = tasks;
    updateWorkerVoiceBanner(tasks);

    const badge = document.getElementById("workerTaskCountBadge");
    const container = document.getElementById("workerTaskList");

    if (badge) badge.textContent = `${tasks.length} Assigned Task${tasks.length === 1 ? '' : 's'}`;
    if (!container) return;

    if (tasks.length === 0) {
        container.innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:40px; background:#f8fafc; border-radius:18px; border:2px dashed #cbd5e1;">
                <div style="font-size:40px;">👷</div>
                <h4 style="margin-top:10px; color:var(--navy);">No pending tasks assigned right now</h4>
                <p style="color:#64748b;">When the Nagar Palika Administrator assigns you a civic issue, it will alert you here automatically.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = tasks.map(t => {
        const sla = getSLAInfo(t);
        const reportedTime = formatDateTime(t.created_at);
        const assignedTime = t.assigned_at ? formatDateTime(t.assigned_at) : (t.updated_at ? formatDateTime(t.updated_at) : reportedTime);
        const resp = getWorkerResponseStatus(t);

        return `
        <div class="worker-task-card" style="${resp.isUnresponsive ? 'border:2px solid #f87171;' : ''}">
            <div>
                <div class="worker-task-header">
                    <div>
                        <div class="worker-task-cat">${emojiMap[t.category] || "📢"} ${escapeHTML(t.category)}</div>
                        <div class="worker-task-id">ID: <strong>${escapeHTML(t.complaint_number)}</strong></div>
                    </div>
                    <span class="status-badge status-${t.status}">${escapeHTML(t.status.replace("_", " "))}</span>
                </div>

                <div class="worker-task-body">
                    <strong>Problem:</strong> ${escapeHTML(t.description || "N/A")}
                </div>

                <div class="worker-task-meta">
                    <div><strong>🏛️ City:</strong> ${escapeHTML(t.city || t.municipality_name || "Barshi")}</div>
                    <div><strong>📍 Location:</strong> ${escapeHTML(t.address || "Location captured")}</div>
                    <div><strong>📅 Date of Complaint:</strong> ${reportedTime}</div>
                    <div><strong>🗓️ Assigned Date:</strong> ${assignedTime}</div>
                    ${t.status === "resolved" ? `<div style="color:#15803d;"><strong>✅ Resolved Date:</strong> ${formatDateTime(t.resolved_at || t.updated_at)}</div>` : ''}
                    <div><strong>🚨 Urgency:</strong> <span class="ai-priority-badge priority-${t.priority}">${escapeHTML(t.priority)} (${sla.slaTargetLabel})</span></div>
                    <div><strong>⏱️ Timer (Days/Hours):</strong> <span class="${sla.badgeClass}">${sla.text}</span></div>
                    ${resp.isUnresponsive ? `
                        <div style="margin-top:4px;"><span class="escalation-tag">🚨 Escalated to Admin: Response Overdue (${resp.elapsedHours}h)</span></div>
                    ` : (t.worker_acknowledged_at ? `
                        <div style="margin-top:4px; color:#15803d; font-size:11.5px; font-weight:700;">✅ Acknowledged on ${formatDateTime(t.worker_acknowledged_at)}</div>
                    ` : '')}
                    <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">
                        <a href="${getGoogleMapsUrl(t)}" target="_blank" rel="noopener noreferrer" class="btn-maps-link">
                            📍 Navigate (Turn-by-Turn)
                        </a>
                        <button type="button" class="btn-maps-link" style="background:#eef2ff; color:#4338ca; border-color:#c7d2fe; cursor:pointer;" onclick="speakSingleTaskVoice('${escapeHTML(t.complaint_number)}')">
                            🔊 Voice Alert
                        </button>
                    </div>
                    ${t.admin_notes ? `<div style="color:#166534; margin-top:6px;"><strong>Admin Directive:</strong> ${escapeHTML(t.admin_notes)}</div>` : ''}
                </div>
            </div>

            <div class="worker-task-actions">
                ${t.status === "assigned" ? `
                    ${!t.worker_acknowledged_at ? `
                        <button type="button" class="btn-acknowledge" onclick="acknowledgeWorkerTask('${escapeHTML(t.complaint_number)}')">
                            ✋ Acknowledge & Respond (Stop Admin Alert)
                        </button>
                    ` : ''}
                    <button type="button" class="btn-worker-start" onclick="updateWorkerJobStatus('${escapeHTML(t.complaint_number)}', 'in_progress')">
                        🛠️ Start Work (In Progress)
                    </button>
                    <button type="button" class="btn-worker-done" onclick="openResolveTaskModal('${escapeHTML(t.complaint_number)}', 'worker')">
                        ✅ Mark Resolved (Upload Proof)
                    </button>
                ` : ""}
                ${t.status === "in_progress" ? `
                    <div style="width:100%;">
                        <div style="background:#fffbeb; border:1px solid #fde68a; padding:8px 10px; border-radius:8px; margin-bottom:8px; font-size:12px; color:#92400e;">
                            ⏳ <strong>Work in Progress:</strong> On-site repairs active. When finished, upload After-Photo and mark resolved.
                        </div>
                        <button type="button" class="btn-worker-done" style="width:100%;" onclick="openResolveTaskModal('${escapeHTML(t.complaint_number)}', 'worker')">
                            ✅ Mark Resolved (Upload Proof)
                        </button>
                    </div>
                ` : ""}
                ${t.status === "resolved" ? `
                    <div style="width:100%; text-align:center;">
                        <span style="color:#16a34a; font-weight:900; display:block; font-size:14px;">🎉 Resolved on-site ✓</span>
                        <small style="color:#64748b;">Issue verified and completed.</small>
                    </div>
                ` : ""}
            </div>
        </div>
    `;
    }).join("");
}

function updateWorkerVoiceBanner(tasks) {
    const banner = document.getElementById("workerVoiceAlertBanner");
    const titleEl = document.getElementById("workerVoiceTitle");
    const subEl = document.getElementById("workerVoiceSubtitle");
    const muteBtn = document.getElementById("btnToggleWorkerMute");
    if (!banner) return;

    if (muteBtn) muteBtn.textContent = workerVoiceMuted ? "🔇 Sound: OFF" : "🔔 Sound: ON";

    const active = (tasks || []).filter(t => t.status !== "resolved");
    if (active.length === 0) {
        banner.classList.add("hidden");
        return;
    }

    const unacked = active.filter(t => t.status === "assigned" && !t.worker_acknowledged_at);
    const urgentCount = active.filter(t => t.priority === "urgent").length;

    banner.classList.remove("hidden");
    banner.classList.toggle("urgent-voice", urgentCount > 0 || unacked.length > 0);

    if (titleEl) {
        titleEl.textContent = unacked.length > 0
            ? `🔔 ${unacked.length} Task${unacked.length > 1 ? 's' : ''} Awaiting Your Response!`
            : `👷 ${active.length} Active Municipal Task${active.length > 1 ? 's' : ''}`;
    }
    if (subEl) {
        subEl.textContent = urgentCount > 0
            ? `🚨 ${urgentCount} URGENT issue(s) assigned! Please acknowledge or start work immediately to avoid Admin escalation.`
            : `Click "Play Voice Message" to hear task details, location, and remaining SLA time.`;
    }

    const speakKey = active.map(t => `${t.complaint_number}:${t.status}:${Boolean(t.worker_acknowledged_at)}`).join("|");
    if (unacked.length > 0 && speakKey !== lastSpokenWorkerKey) {
        lastSpokenWorkerKey = speakKey;
        playWorkerVoiceAlerts(false);
    }
}

function playWorkerVoiceAlerts(forcePlay = false) {
    const active = (currentWorkerTasks || []).filter(t => t.status !== "resolved");
    if (active.length === 0) {
        if (forcePlay) showToast("No active tasks to announce.", "info");
        return;
    }
    const priorityTask = active.find(t => t.priority === "urgent") || active[0];
    const sla = getSLAInfo(priorityTask);
    const msg = `Attention Municipal Worker ${currentUser?.name || ''}. You have ${active.length} active task. ${priorityTask.priority === 'urgent' ? 'Urgent' : 'Priority'} complaint ${priorityTask.complaint_number} for ${priorityTask.category} at ${priorityTask.address || priorityTask.city}. Time status: ${sla.text.replace(/[^\w\s:]/g, '')}. Please acknowledge and respond.`;
    const spoken = speakVoiceMessage(msg);
    if (forcePlay && !spoken) {
        showToast(workerVoiceMuted ? "Voice sound is muted. Click Sound: OFF to enable." : "Voice speech not supported in this browser.", "info");
    }
}

let workerLiveCoords = null;

function refreshLiveOriginCoords() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
        function (pos) {
            workerLiveCoords = {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                accuracy: Math.round(pos.coords.accuracy || 0)
            };
        },
        function () {
            // Silently ignore if user denies permission; Google Maps will use its own "Your location"
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
}

function buildMapsPlaceQuery(c) {
    let cleanAddr = (c?.address || "").trim();
    const city = (c?.city || c?.municipality_name || "Barshi").trim();
    if (cleanAddr.length >= 4) {
        if (city && !cleanAddr.toLowerCase().includes(city.toLowerCase())) {
            cleanAddr = `${cleanAddr}, ${city}`;
        }
        return cleanAddr;
    }
    return city || "Barshi, Maharashtra";
}

function getGoogleMapsUrl(c) {
    const cleanAddr = (c?.address || "").trim();
    const destination = cleanAddr.length >= 4
        ? buildMapsPlaceQuery(c)
        : ((c && c.latitude && c.longitude && (!c.gps_accuracy || c.gps_accuracy <= 500))
            ? `${c.latitude},${c.longitude}`
            : buildMapsPlaceQuery(c));

    const originParam = (workerLiveCoords && workerLiveCoords.accuracy <= 100)
        ? `&origin=${encodeURIComponent(`${workerLiveCoords.lat},${workerLiveCoords.lng}`)}`
        : "";
    return `https://www.google.com/maps/dir/?api=1${originParam}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
}

function getGoogleMapsEmbedUrl(c) {
    const cleanAddr = (c?.address || "").trim();
    let query;
    if (cleanAddr.length >= 4) {
        query = buildMapsPlaceQuery(c);
    } else if (c && c.latitude && c.longitude && (!c.gps_accuracy || c.gps_accuracy <= 500)) {
        query = `${c.latitude},${c.longitude}`;
    } else {
        query = buildMapsPlaceQuery(c);
    }
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

function navigateToSite(address, city, compNum) {
    showToast(`📍 Navigate to: ${address}, ${city} (${compNum})`, "info");
}

function speakSingleTaskVoice(compNum) {
    const t = (currentWorkerTasks || []).find(item => item.complaint_number === compNum);
    if (!t) return;
    const sla = getSLAInfo(t);
    const msg = `Complaint ${t.complaint_number}. Category: ${t.category}. Priority: ${t.priority}. Location: ${t.address || t.city}. Problem: ${t.description}. Remaining SLA: ${sla.text.replace(/[^\w\s:]/g, '')}.`;
    if (workerVoiceMuted) toggleWorkerVoiceMute();
    speakVoiceMessage(msg);
}

async function acknowledgeWorkerTask(compNum) {
    const nowIso = new Date().toISOString();
    try {
        await fetch(`${API}/worker/tasks/${encodeURIComponent(compNum)}/acknowledge`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ worker_name: currentUser.name })
        });
    } catch {
        // Fallback
    }

    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number === compNum);
    if (comp) {
        comp.worker_acknowledged_at = nowIso;
        comp.escalated_to_admin = false;
        comp.history = comp.history || [];
        comp.history.push({
            status: comp.status,
            changed_by: `Worker: ${currentUser.name}`,
            comment: "Worker acknowledged task assignment and confirmed response.",
            time: nowIso
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    addLocalNotification({
        target_role: "admin",
        title: `✋ Worker Responded: ${compNum}`,
        message: `${currentUser.name} acknowledged task ${compNum} and is proceeding to site.`,
        type: "worker_acknowledged",
        complaint_number: compNum
    });

    showToast(`Task ${compNum} acknowledged! Admin notified ✋`, "success");
    loadWorkerDashboard();
    fetchNotifications();
}

/* =========================================================
   VIEW 4: CHIEF DEPARTMENT DASHBOARD (EXECUTIVE OVERSIGHT)
========================================================= */

let currentChiefComplaints = [];

async function loadChiefDashboard() {
    const deptFilter = document.getElementById("chiefDeptFilter")?.value || "all";
    const cityFilter = document.getElementById("chiefCityFilter")?.value || "all";

    let allComplaints = [];
    try {
        const res = await fetch(`${API}/chief/overview`);
        if (res.ok) {
            const data = await res.json();
            if (data.success) allComplaints = data.complaints || [];
        }
    } catch {
        // Fallback
    }

    if (allComplaints.length === 0) {
        allComplaints = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    }

    // Department scorecard uses full city-filtered dataset
    let cityFiltered = [...allComplaints];
    if (cityFilter !== "all") {
        cityFiltered = cityFiltered.filter(c =>
            (c.city && c.city.toLowerCase().includes(cityFilter.toLowerCase())) ||
            (c.municipality_name && c.municipality_name.toLowerCase().includes(cityFilter.toLowerCase()))
        );
    }

    let filtered = [...cityFiltered];
    if (deptFilter !== "all") {
        filtered = filtered.filter(c => (c.ai_domain || domainMap[c.category] || "").toLowerCase().includes(deptFilter.toLowerCase()));
    }

    currentChiefComplaints = filtered;

    const total = filtered.length;
    const overdue = filtered.filter(c => getSLAInfo(c).isOverdue).length;
    const escalated = filtered.filter(c => getWorkerResponseStatus(c).isUnresponsive).length;
    const resolved = filtered.filter(c => c.status === "resolved").length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const rated = filtered.filter(c => c.rating);
    const avgRating = rated.length > 0
        ? (rated.reduce((sum, c) => sum + Number(c.rating), 0) / rated.length).toFixed(1)
        : null;

    setText("chiefStatTotal", total);
    setText("chiefStatOverdue", overdue);
    setText("chiefStatEscalated", escalated);
    setText("chiefStatRate", avgRating ? `${rate}% • ⭐${avgRating}` : `${rate}%`);

    const badge = document.getElementById("chiefTableBadge");
    if (badge) badge.textContent = `${total} Oversight Record${total === 1 ? '' : 's'}`;

    renderChiefDepartmentScorecard(cityFiltered);
    renderChiefTable(filtered);
}

function renderChiefDepartmentScorecard(complaints) {
    const container = document.getElementById("chiefDeptScorecard");
    if (!container) return;

    const departments = [
        { key: "Sanitation", label: "🗑️ Sanitation & Solid Waste" },
        { key: "Road", label: "🛣️ Road Infrastructure" },
        { key: "Streetlight", label: "💡 Streetlight & Electrical" },
        { key: "Water", label: "💧 Water Works & Supply" },
        { key: "Drainage", label: "🌊 Drainage & Sewage" }
    ];

    container.innerHTML = departments.map(dept => {
        const items = complaints.filter(c =>
            (c.ai_domain || domainMap[c.category] || "").toLowerCase().includes(dept.key.toLowerCase()) ||
            (c.category || "").toLowerCase().includes(dept.key.toLowerCase())
        );
        const total = items.length;
        const resolved = items.filter(c => c.status === "resolved").length;
        const overdue = items.filter(c => getSLAInfo(c).isOverdue).length;
        const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;

        return `
            <div class="dept-score-card">
                <div class="dept-score-title">${dept.label}</div>
                <div class="dept-score-metrics">
                    <span>Total: <strong>${total}</strong></span>
                    <span>Resolved: <strong style="color:#15803d;">${resolved}</strong></span>
                    <span>Overdue: <strong style="color:${overdue > 0 ? '#dc2626' : '#64748b'};">${overdue}</strong></span>
                </div>
                <div class="dept-progress-track">
                    <div class="dept-progress-fill" style="width:${pct}%;"></div>
                </div>
                <div style="font-size:11px; color:#64748b; text-align:right; font-weight:700;">${pct}% Resolution Rate</div>
            </div>
        `;
    }).join("");
}

function renderChiefTable(complaints) {
    const table = document.getElementById("chiefComplaintTable");
    if (!table) return;

    if (!complaints || complaints.length === 0) {
        table.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:35px; color:#64748b;">No complaints found for the selected department/city filter.</td></tr>`;
        return;
    }

    table.innerHTML = complaints.map(c => {
        const status = c.status || "submitted";
        const domain = c.ai_domain || domainMap[c.category] || "Municipal Services";
        const sla = getSLAInfo(c);
        const resp = getWorkerResponseStatus(c);
        const filedDate = formatDateTime(c.created_at);
        const assignedDate = c.assigned_at ? formatDateTime(c.assigned_at) : null;
        const resolvedDate = status === "resolved" ? formatDateTime(c.resolved_at || c.updated_at) : null;

        return `
            <tr style="${sla.isOverdue || resp.isUnresponsive ? 'background:rgba(220, 38, 38, 0.04);' : ''}">
                <td>
                    <strong style="color:var(--navy); font-family:monospace;">${escapeHTML(c.complaint_number)}</strong>
                    <div style="font-size:11px; color:#475569; margin-top:2px;">📅 <strong>Filed:</strong> ${filedDate}</div>
                    ${assignedDate ? `<div style="font-size:11px; color:#047857;">🗓️ <strong>Assigned:</strong> ${assignedDate}</div>` : ''}
                    ${resolvedDate ? `<div style="font-size:11px; color:#15803d;">✅ <strong>Resolved:</strong> ${resolvedDate}</div>` : ''}
                </td>
                <td>
                    <div style="font-weight:700; color:#4f46e5; font-size:12.5px;">${escapeHTML(domain)}</div>
                    <div style="font-weight:700; color:var(--navy); font-size:12.5px;">${escapeHTML(c.city || c.municipality_name || "Barshi")}</div>
                    <small style="color:#64748b;">${escapeHTML(c.address || "-")}</small>
                </td>
                <td>
                    <span class="ai-priority-badge priority-${c.priority || 'normal'}">${escapeHTML((c.priority || 'normal').toUpperCase())} (${sla.slaTargetLabel})</span>
                    <div style="margin-top:4px;"><span class="${sla.badgeClass}">${sla.text}</span></div>
                </td>
                <td>
                    ${c.assigned_worker_name
                        ? `<strong style="color:#059669; font-size:12.5px;">${escapeHTML(c.assigned_worker_name)}</strong>
                           ${resp.isUnresponsive
                                ? `<div style="margin-top:3px;"><span class="escalation-tag">🚨 No Response (${resp.elapsedHours}h)</span></div>`
                                : (c.worker_acknowledged_at ? `<div style="font-size:11px; color:#15803d; font-weight:700;">✅ Responded</div>` : '')}`
                        : (() => {
                            const esc = getAdminActionEscalation(c);
                            return `<span style="color:#ea580c; font-weight:700; font-size:12px;">Unassigned ⚠️</span>
                                    <div style="font-size:10.5px; margin-top:2px; font-weight:700; color:${esc.stage >= 2 ? '#991b1b' : esc.stage === 1 ? '#b45309' : '#64748b'};">${esc.label}</div>`;
                          })()}
                </td>
                <td>
                    <span class="status-badge status-${status}">${escapeHTML(status.replace("_", " "))}</span>
                    ${c.rating ? `<div style="font-size:11.5px; color:#f59e0b; margin-top:3px; font-weight:bold;">⭐ ${c.rating}/5</div>` : ''}
                </td>
                <td>
                    <div style="display:flex; flex-direction:column; gap:5px;">
                        ${!c.assigned_worker_name && status !== "resolved" ? `
                            <button type="button" class="btn-action" style="background:#059669; color:#fff; font-size:11px; justify-content:center;" onclick="openAssignWorkerModal('${escapeHTML(c.complaint_number)}')">
                                👷 Assign Supervisor
                            </button>
                        ` : ''}
                        ${status !== "resolved" ? `
                            <button type="button" class="btn-action" style="background:#7c3aed; color:#fff; font-size:11px; justify-content:center;" onclick="chiefEscalateComplaint('${escapeHTML(c.complaint_number)}')">
                                ⚡ Escalate 24h
                            </button>
                        ` : ''}
                        <button type="button" class="btn-action btn-secondary" style="font-size:11px; justify-content:center;" onclick="document.getElementById('trackId').value='${escapeHTML(c.complaint_number)}'; goToTrack(); trackComplaint();">
                            🔎 View Timeline
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

async function chiefEscalateComplaint(compNum) {
    const directive = prompt(
        `Issue Chief Department Escalation Directive for ${compNum} (sets 24h Critical Priority):`,
        "Chief Department Order: Immediate 24-hour resolution required. Submit after-photo proof."
    );
    if (directive === null) return;

    try {
        await fetch(`${API}/chief/complaints/${encodeURIComponent(compNum)}/escalate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ directive: directive.trim() })
        });
    } catch {
        // Fallback
    }

    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number === compNum);
    if (comp) {
        comp.priority = "urgent";
        comp.sla_hours = 24;
        comp.sla_deadline = new Date(Date.now() + 24 * 3600000).toISOString();
        comp.escalated_to_admin = true;
        comp.admin_notes = directive.trim() || comp.admin_notes;
        comp.history = comp.history || [];
        comp.history.push({
            status: comp.status,
            changed_by: "Chief Department Officer",
            comment: `🏛️ CHIEF ESCALATION: ${directive.trim()}`,
            time: new Date().toISOString()
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    addLocalNotification({
        target_role: "admin",
        title: `🏛️ Chief Escalation: ${compNum}`,
        message: `Chief Department escalated ${compNum} to 24h URGENT priority.`,
        type: "chief_escalation",
        complaint_number: compNum
    });

    showToast(`Complaint ${compNum} escalated to 24h Critical Priority by Chief Dept ⚡`, "success");
    loadChiefDashboard();
    fetchNotifications();
}

/* =========================================================
   CHIEF DEPT BULK COMPLAINT FOLDER UPLOAD & AI AUTO-ROUTING
========================================================= */

let chiefBulkQueue = [];
let civicMobileNetModel = null;

async function getCivicVisionModel() {
    if (civicMobileNetModel) return civicMobileNetModel;
    if (typeof mobilenet === "undefined" || typeof tf === "undefined") return null;
    try {
        civicMobileNetModel = await mobilenet.load({ version: 2, alpha: 0.5 });
        return civicMobileNetModel;
    } catch (err) {
        console.warn("MobileNet load failed:", err);
        return null;
    }
}

function classifyCivicFromText(text) {
    const cleaned = (text || "").toLowerCase().replace(/[_\-./\\,]+/g, " ");
    const tokens = cleaned.split(/\s+/).filter(Boolean);

    const safeMasked = cleaned
        .replace(/\bstreet\s*lights?\b|\bstreetlight\b|\bstreet\b/g, " ")
        .replace(/\bcracks?\b|\btrack\b/g, " ");

    const nonCivicWords = [
        "bed", "bedroom", "quilt", "pillow", "mattress", "chair", "sofa", "couch", "table", "desk",
        "laptop", "keyboard", "notebook", "computer", "monitor", "screen", "mouse", "keypad", "space bar",
        "tree", "plant", "flower", "selfie", "portrait", "dog", "cat", "bird", "food", "pizza", "cake",
        "cup", "mug", "plate", "bowl", "phone", "cellular", "iphone", "television", "remote", "book",
        "shoe", "sandal", "shirt", "jersey", "suit", "watch", "clock", "pen", "refrigerator", "microwave",
        "car", "bicycle", "watch", "sunglasses", "backpack", "bag", "wallet", "curtain", "carpet", "rug",
        "fan", "iron", "toaster", "dishwasher", "toilet", "toothbrush", "soap", "perfume", "lipstick"
    ];

    const nonCivicHit = nonCivicWords.find(w => new RegExp(`\\b${w.replace(/\s+/g, "\\s+")}\\b`, "i").test(safeMasked));
    if (nonCivicHit) {
        return { matched: false, rejected: true, reason: `Non-civic object detected ("${nonCivicHit}")` };
    }

    const rules = [
        {
            category: "Garbage / Waste",
            domain: "Sanitation & Solid Waste Department",
            priority: "high",
            keywords: ["garbage", "waste", "trash", "dump", "litter", "kachra", "bin", "rubbish", "sanitation", "ashcan", "dustbin", "dumpster", "compost", "plastic bag"]
        },
        {
            category: "Pothole / Road",
            domain: "Road Infrastructure & Maintenance",
            priority: "high",
            keywords: ["pothole", "road", "asphalt", "crack", "gaddha", "rasta", "highway", "pavement", "tar", "damage", "sidewalk", "crosswalk", "cobblestone", "gravel", "street"]
        },
        {
            category: "Streetlight",
            domain: "Streetlight & Electrical Department",
            priority: "normal",
            keywords: ["streetlight", "light", "lamp", "pole", "wire", "dark", "bulb", "electric", "power", "spotlight", "lantern", "beacon", "traffic light"]
        },
        {
            category: "Water",
            domain: "Water Works & Supply Department",
            priority: "high",
            keywords: ["water", "leak", "leakage", "pipe", "burst", "pani", "supply", "tap", "tank", "pipeline", "fountain", "hose", "plumbing", "sprinkler", "valve"]
        },
        {
            category: "Drainage",
            domain: "Drainage & Sewage Management",
            priority: "urgent",
            keywords: ["drain", "drainage", "sewer", "gutter", "nala", "flood", "flooding", "overflow", "manhole", "waterlog", "choked", "grate", "culvert", "ditch", "mud"]
        }
    ];

    for (const r of rules) {
        const hit = r.keywords.find(k => tokens.some(t => t === k || (k.length >= 4 && t.includes(k))) || (k.includes(" ") && cleaned.includes(k)));
        if (hit) {
            return {
                matched: true,
                rejected: false,
                category: r.category,
                ai_domain: r.domain,
                priority: r.priority
            };
        }
    }

    return { matched: false, rejected: true, reason: "No garbage, pothole, streetlight, water, or drainage issue detected" };
}

function analyzeBulkImageByFile(file) {
    const textCheck = classifyCivicFromText(`${file.webkitRelativePath || ""} ${file.name || ""}`);
    if (textCheck.matched) {
        return {
            rejected: false,
            category: textCheck.category,
            ai_domain: textCheck.ai_domain,
            priority: textCheck.priority,
            ai_confidence: 90,
            detectedLabel: `Filename match: ${textCheck.category}`
        };
    }
    return {
        rejected: true,
        reason: textCheck.reason,
        category: "Rejected",
        ai_domain: "Not a Civic Issue",
        priority: "normal",
        ai_confidence: 0,
        detectedLabel: ""
    };
}

async function analyzeBulkImageVisually(file, previewUrl, model) {
    // STRICT PIXEL-ONLY VISUAL AI: NEVER inspect filename or folder name!
    if (!model) {
        return {
            rejected: true,
            reason: "Visual AI model could not load. Please check internet and try again.",
            category: "Rejected",
            ai_domain: "Not Verified",
            priority: "normal",
            ai_confidence: 0,
            detectedLabel: ""
        };
    }

    try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = previewUrl;
        });

        const preds = await model.classify(img, 5);
        const topLabels = (preds || []).map(p => p.className).join(", ");
        const topProb = preds?.[0] ? Math.round(preds[0].probability * 100) : 0;
        const shortLabel = (preds?.[0]?.className || "unknown").split(",")[0];
        const visualCheck = classifyCivicFromText(topLabels);

        // Reject if MobileNet visually detects a non-civic object (laptop, keyboard, bed, chair, selfie, etc.)
        if (visualCheck.rejected && topProb >= 12) {
            return {
                rejected: true,
                reason: `Visual AI detected "${shortLabel}" (${topProb}%) — not a civic issue`,
                category: "Rejected",
                ai_domain: "Not a Civic Issue",
                priority: "normal",
                ai_confidence: topProb,
                detectedLabel: topLabels
            };
        }

        // Accept ONLY when visual AI matches a real civic category
        if (visualCheck.matched) {
            return {
                rejected: false,
                category: visualCheck.category,
                ai_domain: visualCheck.ai_domain,
                priority: visualCheck.priority,
                ai_confidence: Math.max(70, topProb),
                detectedLabel: shortLabel
            };
        }

        return {
            rejected: true,
            reason: `Visual AI detected "${shortLabel}" — not recognized as Garbage, Pothole, Streetlight, Water, or Drainage`,
            category: "Rejected",
            ai_domain: "Not a Civic Issue",
            priority: "normal",
            ai_confidence: topProb,
            detectedLabel: topLabels
        };
    } catch (err) {
        console.warn("Visual AI classification error:", err);
        return {
            rejected: true,
            reason: "Could not visually analyze image pixels.",
            category: "Rejected",
            ai_domain: "Not Verified",
            priority: "normal",
            ai_confidence: 0,
            detectedLabel: ""
        };
    }
}

async function computeFileSHA256(file) {
    try {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
    } catch {
        // Fallback fingerprint if Web Crypto unavailable
        return `${file.size}_${file.lastModified}_${file.type}`;
    }
}

async function computeVisualDHash(previewUrl) {
    try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = previewUrl;
        });
        const w = 9, h = 8;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let bits = "";
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w - 1; x++) {
                const i1 = (y * w + x) * 4;
                const i2 = (y * w + x + 1) * 4;
                const g1 = 0.299 * data[i1] + 0.587 * data[i1 + 1] + 0.114 * data[i1 + 2];
                const g2 = 0.299 * data[i2] + 0.587 * data[i2 + 1] + 0.114 * data[i2 + 2];
                bits += g1 > g2 ? "1" : "0";
            }
        }
        return bits;
    } catch {
        return null;
    }
}

function visualHashDistance(h1, h2) {
    if (!h1 || !h2 || h1.length !== h2.length) return 999;
    let dist = 0;
    for (let i = 0; i < h1.length; i++) {
        if (h1[i] !== h2[i]) dist++;
    }
    return dist;
}

async function handleChiefBulkFolderSelected(fileList) {
    const files = Array.from(fileList || []).filter(f => f.type && f.type.startsWith("image/")).slice(0, 50);
    if (files.length === 0) {
        showToast("No image files found in the selected folder.", "error");
        return;
    }

    const statusBar = document.getElementById("chiefBulkStatusBar");
    const grid = document.getElementById("chiefBulkPreviewGrid");
    if (statusBar) {
        statusBar.classList.remove("hidden");
        statusBar.innerHTML = `🤖 Loading Visual AI Model (MobileNet) & visually comparing <strong>${files.length}</strong> image(s)...`;
    }
    if (grid) grid.classList.add("hidden");

    const model = await getCivicVisionModel();
    const seenVisualHashes = []; // { sha, dhash, label }
    const results = [];
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const previewUrl = URL.createObjectURL(file);
        const sha = await computeFileSHA256(file);
        const dhash = await computeVisualDHash(previewUrl);

        // Compare BOTH exact image bytes AND visual pixel similarity (dHash) — ZERO filename checking!
        const dupMatch = seenVisualHashes.find(entry =>
            entry.sha === sha || (dhash && entry.dhash && visualHashDistance(entry.dhash, dhash) <= 5)
        );

        if (dupMatch) {
            results.push({
                id: i,
                file,
                filename: file.name,
                relPath: file.webkitRelativePath || file.name,
                previewUrl,
                rejected: true,
                isDuplicate: true,
                reason: `Visually duplicate photo (matches image #${dupMatch.index + 1})`,
                category: "Duplicate",
                ai_domain: "Removed (Duplicate)",
                priority: "normal",
                ai_confidence: 100
            });
            continue;
        }
        seenVisualHashes.push({ sha, dhash, index: i });

        const ai = await analyzeBulkImageVisually(file, previewUrl, model);
        results.push({
            id: i,
            file,
            filename: file.name,
            relPath: file.webkitRelativePath || file.name,
            previewUrl,
            ...ai
        });
        if (statusBar) {
            statusBar.innerHTML = `🤖 Visual AI scanning image <strong>${i + 1}/${files.length}</strong>...`;
        }
    }

    chiefBulkQueue = results;
    renderChiefBulkPreview();
}

function updateBulkItemCategory(idx, newCategory) {
    const item = chiefBulkQueue.find(x => x.id === idx);
    if (!item) return;
    item.category = newCategory;
    item.ai_domain = domainMap[newCategory] || "Public Health & City Administration";
    item.priority = newCategory === "Drainage" ? "urgent" : (newCategory === "Streetlight" ? "normal" : "high");
    item.rejected = false;
    renderChiefBulkPreview();
}

function removeBulkItem(idx) {
    chiefBulkQueue = chiefBulkQueue.filter(x => x.id !== idx);
    renderChiefBulkPreview();
}

function renderChiefBulkPreview() {
    const statusBar = document.getElementById("chiefBulkStatusBar");
    const grid = document.getElementById("chiefBulkPreviewGrid");
    const dispatchBtn = document.getElementById("btnDispatchBulkAI");
    const clearBtn = document.getElementById("btnClearBulkAI");

    if (!grid || !statusBar) return;

    if (chiefBulkQueue.length === 0) {
        statusBar.classList.add("hidden");
        grid.classList.add("hidden");
        dispatchBtn?.classList.add("hidden");
        clearBtn?.classList.add("hidden");
        grid.innerHTML = "";
        return;
    }

    const validItems = chiefBulkQueue.filter(x => !x.rejected);
    const dupCount = chiefBulkQueue.filter(x => x.isDuplicate).length;
    const nonCivicCount = chiefBulkQueue.length - validItems.length - dupCount;

    const deptCounts = {};
    validItems.forEach(x => { deptCounts[x.ai_domain] = (deptCounts[x.ai_domain] || 0) + 1; });
    const deptText = Object.entries(deptCounts).map(([d, n]) => `${d.split(" ")[0]}: ${n}`).join(" • ");

    statusBar.classList.remove("hidden");
    statusBar.innerHTML = `🤖 AI Scanned <strong>${chiefBulkQueue.length}</strong> image(s): <strong>${validItems.length} valid civic complaint(s)</strong>${dupCount > 0 ? `, <span style="color:#b45309;">${dupCount} duplicate(s) removed</span>` : ""}${nonCivicCount > 0 ? `, <span style="color:#dc2626;">${nonCivicCount} non-civic skipped</span>` : ""}. ${deptText ? `<br><span style="font-weight:600;">Auto-routing to Admin Departments ➜ ${escapeHTML(deptText)}</span>` : ""}`;

    grid.classList.remove("hidden");
    clearBtn?.classList.remove("hidden");
    if (dispatchBtn) {
        dispatchBtn.classList.toggle("hidden", validItems.length === 0);
        dispatchBtn.textContent = `🚀 Dispatch ${validItems.length} Complaint(s) to Admin Dashboards`;
    }

    const cats = ["Garbage / Waste", "Pothole / Road", "Streetlight", "Water", "Drainage"];
    grid.innerHTML = chiefBulkQueue.map(item => `
        <div class="bulk-preview-card ${item.rejected ? "rejected" : ""}">
            <img src="${item.previewUrl}" class="bulk-preview-thumb" alt="${escapeHTML(item.filename)}">
            <div class="bulk-preview-body">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
                    <strong style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:11.5px;" title="${escapeHTML(item.relPath)}">${escapeHTML(item.filename)}</strong>
                    <button type="button" onclick="removeBulkItem(${item.id})" style="background:none; border:none; color:#dc2626; cursor:pointer; font-weight:900;">×</button>
                </div>
                ${item.isDuplicate
                    ? `<div style="color:#b45309; font-weight:800; font-size:11px;">♻️ Duplicate: ${escapeHTML(item.reason)}</div>`
                    : item.rejected
                        ? `<div style="color:#b91c1c; font-weight:700; font-size:11px;">⛔ Skipped: ${escapeHTML(item.reason)}</div>`
                        : `
                        <select onchange="updateBulkItemCategory(${item.id}, this.value)" style="font-size:11.5px; padding:4px; border-radius:6px; border:1px solid #cbd5e1; font-weight:700;">
                            ${cats.map(cat => `<option value="${cat}" ${item.category === cat ? "selected" : ""}>${emojiMap[cat] || ""} ${cat}</option>`).join("")}
                        </select>
                        <div style="color:#4f46e5; font-weight:700; font-size:10.5px;">🏢 ${escapeHTML(item.ai_domain)}</div>
                        <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#475569;">
                            <span>⚡ ${item.priority.toUpperCase()}</span>
                            <span>AI: ${item.ai_confidence}%</span>
                        </div>
                    `}
            </div>
        </div>
    `).join("");
}

function clearChiefBulkPreview() {
    chiefBulkQueue.forEach(item => {
        try { URL.revokeObjectURL(item.previewUrl); } catch { /* ignore */ }
    });
    chiefBulkQueue = [];
    const f1 = document.getElementById("chiefFolderInput");
    const f2 = document.getElementById("chiefMultiFilesInput");
    if (f1) f1.value = "";
    if (f2) f2.value = "";
    renderChiefBulkPreview();
}

async function dispatchBulkComplaintsToAdmin() {
    const validItems = chiefBulkQueue.filter(x => !x.rejected);
    if (validItems.length === 0) {
        showToast("No valid civic complaints to dispatch.", "error");
        return;
    }

    const city = document.getElementById("chiefBulkCitySelect")?.value || "Barshi";
    const btn = document.getElementById("btnDispatchBulkAI");
    if (btn) {
        btn.disabled = true;
        btn.textContent = `⏳ Routing ${validItems.length} complaints...`;
    }

    const metadata = validItems.map(item => ({
        filename: item.filename,
        city,
        category: item.category,
        ai_domain: item.ai_domain,
        priority: item.priority,
        ai_confidence: item.ai_confidence,
        address: `Auto-Detected Site (${item.filename}), ${city}`,
        description: `AI Bulk Folder Analysis detected ${item.category} (${item.ai_confidence}% confidence) from "${item.relPath}".`
    }));

    const formData = new FormData();
    formData.append("metadata", JSON.stringify(metadata));
    validItems.forEach(item => formData.append("photos", item.file));

    try {
        const res = await fetch(`${API}/chief/bulk-upload`, {
            method: "POST",
            body: formData
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.success) {
            showToast(`✅ ${data.count} complaints analyzed & routed to Admin Dashboards!`, "success");
            clearChiefBulkPreview();
            if (btn) btn.disabled = false;
            loadChiefDashboard();
            loadMonthlyAnalytics();
            fetchNotifications();
            return;
        }
    } catch {
        // Offline fallback to localStorage
    }

    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    metadata.forEach((m, i) => {
        const slaHours = m.priority === "urgent" ? 24 : m.priority === "high" ? 48 : 72;
        const nowIso = new Date().toISOString();
        local.unshift({
            id: "c-bulk-" + Date.now() + "-" + i,
            complaint_number: "CC-" + String(Math.floor(10000000 + Math.random() * 89999999)),
            citizen_name: "Chief Dept Bulk Scan",
            citizen_phone: null,
            municipality_name: m.city,
            city: m.city,
            category: m.category,
            description: m.description,
            address: m.address,
            status: "submitted",
            priority: m.priority,
            ai_category: m.category,
            ai_domain: m.ai_domain,
            ai_confidence: m.ai_confidence,
            sla_hours: slaHours,
            sla_deadline: new Date(Date.now() + slaHours * 3600000).toISOString(),
            created_at: nowIso,
            updated_at: nowIso,
            history: [{ status: "submitted", changed_by: "Chief Dept (AI Bulk Upload)", comment: m.description, time: nowIso }]
        });
    });
    localStorage.setItem("civiccare_complaints", JSON.stringify(local));

    showToast(`✅ ${validItems.length} complaints analyzed & routed to Admin Dashboards (Local)!`, "success");
    clearChiefBulkPreview();
    if (btn) btn.disabled = false;
    loadChiefDashboard();
    loadMonthlyAnalytics();
}

/* =========================================================
   VIEW 5: NAGAR ADHYAKSH DASHBOARD (MUNICIPAL PRESIDENT)
========================================================= */

async function loadAdhyakshDashboard() {
    const cityFilter = document.getElementById("adhyakshCityFilter")?.value || "all";

    let allComplaints = [];
    try {
        const res = await fetch(`${API}/adhyaksh/overview`);
        if (res.ok) {
            const data = await res.json();
            if (data.success) allComplaints = data.complaints || [];
        }
    } catch {
        // Fallback
    }

    if (allComplaints.length === 0) {
        allComplaints = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    }

    let filtered = [...allComplaints];
    if (cityFilter !== "all") {
        filtered = filtered.filter(c =>
            (c.city && c.city.toLowerCase().includes(cityFilter.toLowerCase())) ||
            (c.municipality_name && c.municipality_name.toLowerCase().includes(cityFilter.toLowerCase()))
        );
    }

    const total = filtered.length;
    const resolved = filtered.filter(c => c.status === "resolved").length;
    const overdue = filtered.filter(c => getSLAInfo(c).isOverdue).length;
    const escalations = filtered.filter(c => getWorkerResponseStatus(c).isUnresponsive || (c.priority === "urgent" && c.status !== "resolved")).length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const rated = filtered.filter(c => c.rating);
    const avgRating = rated.length > 0
        ? (rated.reduce((sum, c) => sum + Number(c.rating), 0) / rated.length).toFixed(1)
        : null;

    setText("adhyakshStatTotal", total);
    setText("adhyakshStatSatisfaction", avgRating ? `${rate}% • ⭐${avgRating}` : `${rate}%`);
    setText("adhyakshStatOverdue", overdue);
    setText("adhyakshStatEscalations", escalations);

    const badge = document.getElementById("adhyakshTableBadge");
    if (badge) badge.textContent = `${total} City Record${total === 1 ? '' : 's'}`;

    renderAdhyakshCityScorecard(allComplaints);
    renderAdhyakshFeedback(filtered);
    renderAdhyakshTable(filtered);
}

function renderAdhyakshCityScorecard(complaints) {
    const container = document.getElementById("adhyakshCityScorecard");
    if (!container) return;

    const cityMap = {};
    complaints.forEach(c => {
        const city = c.city || c.municipality_name || "Barshi";
        if (!cityMap[city]) cityMap[city] = [];
        cityMap[city].push(c);
    });

    const cities = Object.keys(cityMap);
    if (cities.length === 0) {
        container.innerHTML = `<div style="color:#64748b; padding:12px;">No municipal records available yet.</div>`;
        return;
    }

    container.innerHTML = cities.map(city => {
        const items = cityMap[city];
        const total = items.length;
        const resolved = items.filter(c => c.status === "resolved").length;
        const overdue = items.filter(c => getSLAInfo(c).isOverdue).length;
        const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;

        return `
            <div class="dept-score-card">
                <div class="dept-score-title">🏙️ ${escapeHTML(city)}</div>
                <div class="dept-score-metrics">
                    <span>Total: <strong>${total}</strong></span>
                    <span>Resolved: <strong style="color:#15803d;">${resolved}</strong></span>
                    <span>Overdue: <strong style="color:${overdue > 0 ? '#dc2626' : '#64748b'};">${overdue}</strong></span>
                </div>
                <div class="dept-progress-track">
                    <div class="dept-progress-fill" style="width:${pct}%;"></div>
                </div>
                <div style="font-size:11px; color:#64748b; text-align:right; font-weight:700;">${pct}% Resolved</div>
            </div>
        `;
    }).join("");
}

function renderAdhyakshFeedback(complaints) {
    const container = document.getElementById("adhyakshFeedbackList");
    const badge = document.getElementById("adhyakshFeedbackBadge");
    if (!container) return;

    const rated = complaints.filter(c => c.rating);
    if (badge) badge.textContent = `${rated.length} Citizen Review${rated.length === 1 ? '' : 's'}`;

    if (rated.length === 0) {
        container.innerHTML = `<div style="color:#64748b; font-size:13px;">No citizen ratings submitted yet.</div>`;
        return;
    }

    container.innerHTML = rated.slice(0, 6).map(c => `
        <div class="feedback-mini-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong style="font-family:monospace; font-size:12px; color:#0f172a;">${escapeHTML(c.complaint_number)}</strong>
                <span style="font-size:11px; color:#78350f; font-weight:700;">${escapeHTML(c.city || "Barshi")}</span>
            </div>
            <div class="feedback-mini-stars">${"★".repeat(c.rating)}${"☆".repeat(5 - c.rating)}</div>
            <div style="font-size:12px; color:#451a03;">"${escapeHTML(c.feedback || "Work completed satisfactorily.")}"</div>
        </div>
    `).join("");
}

function renderAdhyakshTable(complaints) {
    const table = document.getElementById("adhyakshComplaintTable");
    if (!table) return;

    if (!complaints || complaints.length === 0) {
        table.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:35px; color:#64748b;">No complaints found for the selected municipality.</td></tr>`;
        return;
    }

    table.innerHTML = complaints.map(c => {
        const status = c.status || "submitted";
        const domain = c.ai_domain || domainMap[c.category] || "Municipal Services";
        const sla = getSLAInfo(c);
        const resp = getWorkerResponseStatus(c);
        const filedDate = formatDateTime(c.created_at);
        const assignedDate = c.assigned_at ? formatDateTime(c.assigned_at) : null;
        const resolvedDate = status === "resolved" ? formatDateTime(c.resolved_at || c.updated_at) : null;

        return `
            <tr style="${sla.isOverdue || resp.isUnresponsive ? 'background:rgba(220, 38, 38, 0.04);' : ''}">
                <td>
                    <strong style="color:var(--navy); font-family:monospace;">${escapeHTML(c.complaint_number)}</strong>
                    <div style="font-size:11px; color:#475569; margin-top:2px;">📅 <strong>Filed:</strong> ${filedDate}</div>
                    ${assignedDate ? `<div style="font-size:11px; color:#047857;">🗓️ <strong>Assigned:</strong> ${assignedDate}</div>` : ''}
                    ${resolvedDate ? `<div style="font-size:11px; color:#15803d;">✅ <strong>Resolved:</strong> ${resolvedDate}</div>` : ''}
                </td>
                <td>
                    <div style="font-weight:700; color:var(--navy); font-size:12.5px;">🏙️ ${escapeHTML(c.city || c.municipality_name || "Barshi")}</div>
                    <div style="font-size:12px; color:#334155;">${emojiMap[c.category] || "📢"} ${escapeHTML(c.category)}</div>
                    <small style="color:#64748b;">${escapeHTML(c.address || "-")}</small>
                </td>
                <td>
                    <span class="ai-priority-badge priority-${c.priority || 'normal'}">${escapeHTML((c.priority || 'normal').toUpperCase())} (${sla.slaTargetLabel})</span>
                    <div style="margin-top:4px;"><span class="${sla.badgeClass}">${sla.text}</span></div>
                </td>
                <td>
                    <div style="font-size:11.5px; color:#4f46e5; font-weight:700;">${escapeHTML(domain)}</div>
                    ${c.assigned_worker_name
                        ? `<strong style="color:#059669; font-size:12.5px;">${escapeHTML(c.assigned_worker_name)}</strong>
                           ${resp.isUnresponsive ? `<div style="margin-top:2px;"><span class="escalation-tag">🚨 No Response (${resp.elapsedHours}h)</span></div>` : ''}`
                        : (() => {
                            const esc = getAdminActionEscalation(c);
                            return `<span style="color:#ea580c; font-weight:700; font-size:11.5px;">Unassigned ⚠️</span>
                                    <div style="font-size:10.5px; margin-top:2px; font-weight:700; color:${esc.stage >= 2 ? '#991b1b' : esc.stage === 1 ? '#b45309' : '#64748b'};">${esc.label}</div>`;
                          })()}
                </td>
                <td>
                    <span class="status-badge status-${status}">${escapeHTML(status.replace("_", " "))}</span>
                    ${c.rating ? `<div style="font-size:11.5px; color:#f59e0b; margin-top:3px; font-weight:bold;">⭐ ${c.rating}/5</div>` : ''}
                </td>
                <td>
                    <div style="display:flex; flex-direction:column; gap:5px;">
                        ${!c.assigned_worker_name && status !== "resolved" ? `
                            <button type="button" class="btn-action" style="background:#059669; color:#fff; font-size:11px; justify-content:center;" onclick="openAssignWorkerModal('${escapeHTML(c.complaint_number)}')">
                                👷 Assign Supervisor
                            </button>
                        ` : ''}
                        ${status !== "resolved" ? `
                            <button type="button" class="btn-action" style="background:#b45309; color:#fff; font-size:11px; justify-content:center;" onclick="adhyakshIssueOrder('${escapeHTML(c.complaint_number)}')">
                                📜 Issue Order
                            </button>
                        ` : ''}
                        <button type="button" class="btn-action btn-secondary" style="font-size:11px; justify-content:center;" onclick="document.getElementById('trackId').value='${escapeHTML(c.complaint_number)}'; goToTrack(); trackComplaint();">
                            🔎 View Timeline
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

async function adhyakshIssueOrder(compNum) {
    const orderNote = prompt(
        `Issue Nagar Adhyaksh Order for ${compNum} (sets 24h Critical Priority & notifies Admin + Worker):`,
        "Nagar Adhyaksh Order: Resolve this citizen grievance within 24 hours and submit after-photo proof."
    );
    if (orderNote === null) return;

    try {
        await fetch(`${API}/adhyaksh/complaints/${encodeURIComponent(compNum)}/order`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ order_note: orderNote.trim() })
        });
    } catch {
        // Fallback
    }

    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number === compNum);
    if (comp) {
        comp.priority = "urgent";
        comp.sla_hours = 24;
        comp.sla_deadline = new Date(Date.now() + 24 * 3600000).toISOString();
        comp.escalated_to_admin = true;
        comp.admin_notes = orderNote.trim() || comp.admin_notes;
        comp.history = comp.history || [];
        comp.history.push({
            status: comp.status,
            changed_by: "Nagar Adhyaksh (Municipal President)",
            comment: `🎖️ NAGAR ADHYAKSH ORDER: ${orderNote.trim()}`,
            time: new Date().toISOString()
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    addLocalNotification({
        target_role: "admin",
        title: `🎖️ Nagar Adhyaksh Order: ${compNum}`,
        message: `Presidential order issued for ${compNum}: immediate 24h resolution required.`,
        type: "adhyaksh_order",
        complaint_number: compNum
    });

    showToast(`Nagar Adhyaksh Order issued for ${compNum}! Admin & Worker notified 📜`, "success");
    loadAdhyakshDashboard();
    fetchNotifications();
}

/* =========================================================
   MONTHLY COMPLAINT ANALYTICS (CHIEF DEPT & NAGAR ADHYAKSH ONLY)
========================================================= */

let latestMonthlyAnalyticsData = [];

async function loadMonthlyAnalytics() {
    const section = document.getElementById("monthlyAnalyticsSection");
    if (!section) return;

    // Strict client-side guard: only Chief Department & Nagar Adhyaksh
    if (currentUser.role !== "chief" && currentUser.role !== "adhyaksh") {
        section.classList.add("hidden");
        return;
    }
    section.classList.remove("hidden");

    const monthsCount = parseInt(document.getElementById("analyticsRangeSelect")?.value || "6", 10);
    let months = [];
    let categoryTotals = {};
    let complaintsList = [];

    try {
        const res = await fetch(`${API}/analytics/monthly?role=${encodeURIComponent(currentUser.role)}&months=${monthsCount}`);
        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                months = data.months || [];
                categoryTotals = data.categoryTotals || {};
            }
        }
    } catch {
        // Fallback to local aggregation
    }

    // Fetch raw complaints for avg resolution time & fallback
    try {
        const res = await fetch(`${API}/adhyaksh/overview`);
        if (res.ok) {
            const data = await res.json();
            if (data.success) complaintsList = data.complaints || [];
        }
    } catch {
        complaintsList = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    }

    if (months.length === 0) {
        const now = new Date();
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const bucketMap = {};
        for (let i = monthsCount - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
            const b = {
                key,
                label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
                shortLabel: monthNames[d.getMonth()],
                total: 0,
                resolved: 0,
                pending: 0,
                overdue: 0,
                isCurrent: i === 0
            };
            months.push(b);
            bucketMap[key] = b;
        }
        complaintsList.forEach(c => {
            const dt = c.created_at ? new Date(c.created_at) : now;
            const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
            if (bucketMap[key]) {
                bucketMap[key].total += 1;
                if (c.status === "resolved") bucketMap[key].resolved += 1;
                else bucketMap[key].pending += 1;
                if (getSLAInfo(c).isOverdue) bucketMap[key].overdue += 1;
            }
            const cat = c.category || "Other";
            categoryTotals[cat] = (categoryTotals[cat] || 0) + 1;
        });
    }

    latestMonthlyAnalyticsData = months;

    // Summary KPIs
    const currentMonth = months[months.length - 1] || { total: 0, resolved: 0 };
    const totalAll = months.reduce((s, m) => s + m.total, 0);
    const resolvedAll = months.reduce((s, m) => s + m.resolved, 0);
    const overallRate = totalAll > 0 ? Math.round((resolvedAll / totalAll) * 100) : 0;

    const resolvedItems = complaintsList.filter(c => c.status === "resolved" && c.created_at);
    let avgHrsText = "-";
    if (resolvedItems.length > 0) {
        const avgHrs = Math.round(resolvedItems.reduce((sum, c) => {
            const start = Date.parse(c.created_at);
            const end = c.resolved_at ? Date.parse(c.resolved_at) : Date.parse(c.updated_at || new Date().toISOString());
            return sum + Math.max(1, (end - start) / 3600000);
        }, 0) / resolvedItems.length);
        avgHrsText = avgHrs >= 24 ? `${(avgHrs / 24).toFixed(1)} Days` : `${avgHrs} hrs`;
    }

    setText("analyticsThisMonth", currentMonth.total);
    setText("analyticsResolvedMonth", currentMonth.resolved);
    setText("analyticsAvgHours", avgHrsText);
    setText("analyticsOverallRate", `${overallRate}%`);

    // Render Bar Chart
    const barChart = document.getElementById("monthlyBarChart");
    if (barChart) {
        const maxVal = Math.max(1, ...months.map(m => Math.max(m.total, m.resolved)));
        barChart.innerHTML = months.map(m => {
            const totalH = m.total > 0 ? Math.max(8, Math.round((m.total / maxVal) * 135)) : 4;
            const resH = m.resolved > 0 ? Math.max(8, Math.round((m.resolved / maxVal) * 135)) : 4;
            return `
                <div class="bar-month-group" title="${escapeHTML(m.label)}: ${m.total} Reported, ${m.resolved} Resolved">
                    <div class="bar-pair">
                        <div class="chart-bar bar-total" style="height:${totalH}px;">
                            <span class="chart-bar-val">${m.total}</span>
                        </div>
                        <div class="chart-bar bar-resolved" style="height:${resH}px;">
                            <span class="chart-bar-val">${m.resolved}</span>
                        </div>
                    </div>
                    <div class="bar-month-label">${escapeHTML(m.shortLabel)}</div>
                </div>
            `;
        }).join("");
    }

    // Render Category Chart
    const catChart = document.getElementById("monthlyCategoryChart");
    if (catChart) {
        const entries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
        const sumCat = Math.max(1, entries.reduce((s, [, v]) => s + v, 0));
        if (entries.length === 0) {
            catChart.innerHTML = `<div style="color:#64748b; font-size:13px;">No complaints recorded yet.</div>`;
        } else {
            catChart.innerHTML = entries.map(([cat, count]) => {
                const pct = Math.round((count / sumCat) * 100);
                return `
                    <div class="cat-bar-item">
                        <div class="cat-bar-meta">
                            <span>${emojiMap[cat] || "📢"} ${escapeHTML(cat)}</span>
                            <span>${count} (${pct}%)</span>
                        </div>
                        <div class="dept-progress-track">
                            <div class="dept-progress-fill" style="width:${pct}%;"></div>
                        </div>
                    </div>
                `;
            }).join("");
        }
    }

    // Render Monthly Breakdown Table
    const tableBody = document.getElementById("monthlyAnalyticsTable");
    if (tableBody) {
        tableBody.innerHTML = [...months].reverse().map(m => {
            const pct = m.total > 0 ? Math.round((m.resolved / m.total) * 100) : 0;
            return `
                <tr>
                    <td><strong>${escapeHTML(m.label)}</strong>${m.isCurrent ? ' <span class="chief-badge" style="background:#dcfce7; color:#15803d; border-color:#86efac; margin-left:4px;">Current</span>' : ''}</td>
                    <td><strong>${m.total}</strong></td>
                    <td style="color:#15803d; font-weight:700;">${m.resolved}</td>
                    <td style="color:#b45309; font-weight:700;">${m.pending}</td>
                    <td style="color:${m.overdue > 0 ? '#dc2626' : '#64748b'}; font-weight:700;">${m.overdue}</td>
                    <td><strong>${pct}%</strong></td>
                </tr>
            `;
        }).join("");
    }
}

function exportMonthlyAnalyticsCSV() {
    if (currentUser.role !== "chief" && currentUser.role !== "adhyaksh") {
        showToast("Access Denied: Executive role required.", "error");
        return;
    }
    if (!latestMonthlyAnalyticsData.length) {
        showToast("No monthly data available to export.", "info");
        return;
    }

    const header = ["Month", "Total Filed", "Resolved", "Pending", "SLA Overdue", "Resolution Rate %"];
    const rows = latestMonthlyAnalyticsData.map(m => {
        const pct = m.total > 0 ? Math.round((m.resolved / m.total) * 100) : 0;
        return [m.label, m.total, m.resolved, m.pending, m.overdue, `${pct}%`].join(",");
    });
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CivicCare_Monthly_Analytics_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Monthly Complaint Analytics CSV downloaded 📥", "success");
}

async function updateWorkerJobStatus(compNum, newStatus) {
    const note = newStatus === "resolved"
        ? "Work completed on-site by field worker. Problem verified fixed."
        : "Worker arrived at site. Repair operations in progress.";

    try {
        const res = await fetch(`${API}/worker/tasks/${encodeURIComponent(compNum)}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                status: newStatus,
                note: note,
                worker_name: currentUser.name
            })
        });

        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                showToast(`Job ${compNum}: Status updated to ${newStatus.replace("_", " ")}!`, "success");
            }
        }
    } catch {
        // Fallback
    }

    // Update in currentAdminComplaints
    const nowAck = new Date().toISOString();
    const cached = currentAdminComplaints.find(c => c.complaint_number === compNum);
    if (cached) {
        cached.status = newStatus;
        cached.worker_acknowledged_at = cached.worker_acknowledged_at || nowAck;
        cached.escalated_to_admin = false;
    }

    // Update Local Storage
    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number === compNum);
    if (comp) {
        comp.status = newStatus;
        comp.worker_acknowledged_at = comp.worker_acknowledged_at || nowAck;
        comp.escalated_to_admin = false;
        comp.history = comp.history || [];
        comp.history.push({
            status: newStatus,
            changed_by: `Worker: ${currentUser.name}`,
            comment: note,
            time: new Date().toISOString()
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    // Notify Admin of worker action
    addLocalNotification({
        target_role: "admin",
        title: newStatus === "resolved" ? `🎉 Job Resolved: ${compNum}` : `🛠️ Work Started: ${compNum}`,
        message: `Worker ${currentUser.name} marked complaint ${compNum} as ${newStatus.replace("_", " ")}.`,
        type: "task_update",
        complaint_number: compNum
    });

    showToast(`Task ${compNum} updated to ${newStatus.toUpperCase()}! Admin notified 🔔`, "success");
    loadWorkerDashboard();
    fetchNotifications();
}

/* =========================================================
   COMPLAINT TRACKER (CITIZEN LIVE TRACKING)
========================================================= */

async function trackComplaint() {
    const input = document.getElementById("trackId");
    const result = document.getElementById("trackResult");
    const compNum = input?.value.trim();

    if (!compNum) {
        showToast("Please enter a complaint ID.", "error");
        input?.focus();
        return;
    }

    result.classList.remove("hidden");
    result.innerHTML = `<div style="text-align:center; padding:30px;"><div style="font-size:32px;">⏳</div><p>Checking live status...</p></div>`;

    try {
        const res = await fetch(`${API}/complaints/${encodeURIComponent(compNum)}`);
        if (res.ok) {
            const data = await res.json();
            if (data.success && data.complaint) {
                renderTrackResult(data.complaint, result);
                return;
            }
        }
    } catch {
        // Fallback
    }

    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const found = local.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());

    if (found) {
        renderTrackResult(found, result);
    } else {
        result.innerHTML = `
            <div style="text-align:center; padding:30px;">
                <div style="font-size:45px;">🔍</div>
                <h3 style="color:var(--navy);">Complaint Not Found</h3>
                <p style="color:#64748b;">We could not find <strong>${escapeHTML(compNum)}</strong>. Please verify the ID.</p>
            </div>
        `;
    }
}

function renderTrackResult(c, container) {
    const status = c.status || "submitted";
    const statuses = ["submitted", "assigned", "in_progress", "resolved"];
    const labels = {
        submitted: "1. Reported",
        assigned: "2. Worker Dispatched 👷",
        in_progress: "3. Work In Progress 🔧",
        resolved: "4. Resolved 🎉"
    };

    let curIdx = statuses.indexOf(status);
    if (curIdx === -1) curIdx = 0;

    const progressHTML = statuses.map((st, idx) => `
        <div class="progress-step ${idx <= curIdx ? 'active' : ''}">
            <div class="progress-dot">${idx <= curIdx ? '✓' : idx + 1}</div>
            <span>${labels[st]}</span>
        </div>
    `).join("");

    const sla = getSLAInfo(c);
    const reportedDate = formatDateTime(c.created_at);
    const assignedDate = c.assigned_at ? formatDateTime(c.assigned_at) : null;
    const deadlineDate = formatDateTime(c.sla_deadline || (c.created_at ? new Date(Date.parse(c.created_at) + (c.sla_hours || 48) * 3600000).toISOString() : null));
    const resolvedDate = status === "resolved" ? formatDateTime(c.resolved_at || c.updated_at) : (c.resolved_at ? formatDateTime(c.resolved_at) : null);

    container.innerHTML = `
        <div class="track-head">
            <div>
                <div class="track-id-label">COMPLAINT ID</div>
                <div class="track-id">${escapeHTML(c.complaint_number)}</div>
            </div>
            <span class="status-badge status-${status}">${escapeHTML(status.replace("_", " "))}</span>
        </div>

        <div style="margin-top:18px;">
            <strong style="color:var(--navy); font-size:16px;">
                ${emojiMap[c.category] || "📢"} ${escapeHTML(c.category)}
            </strong>
            <p style="margin-top:4px; color:#475569;">${escapeHTML(c.description || "-")}</p>
        </div>

        <div class="progress">${progressHTML}</div>

        <!-- MUNICIPAL ADMINISTRATIVE TIMELINE & SLA PANEL -->
        <div style="margin-top:20px; padding:16px; border-radius:14px; background:#f0fdf4; border:1px solid #bbf7d0;">
            <div style="font-size:12px; font-weight:800; color:#166534; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:8px;">
                ⏱️ Nagar Palika Redressal SLA & Timelines
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:13px;">
                <div>
                    <span style="color:#64748b; font-size:11px; display:block;">📅 Reported Date & Time</span>
                    <strong style="color:#0f172a;">${reportedDate}</strong>
                </div>
                <div>
                    <span style="color:#64748b; font-size:11px; display:block;">🚨 Priority & SLA Target</span>
                    <strong style="color:${c.priority === 'urgent' ? '#b91c1c' : c.priority === 'high' ? '#b45309' : '#15803d'};">
                        ${(c.priority || 'normal').toUpperCase()} (${c.sla_hours || 48}h SLA)
                    </strong>
                </div>
                <div>
                    <span style="color:#64748b; font-size:11px; display:block;">⏳ SLA Countdown / Status</span>
                    <span class="${sla.badgeClass}">${sla.text}</span>
                </div>
                <div>
                    <span style="color:#64748b; font-size:11px; display:block;">🎯 Target Resolution Deadline</span>
                    <strong style="color:#0f172a;">${deadlineDate}</strong>
                </div>
                ${assignedDate ? `
                    <div>
                        <span style="color:#64748b; font-size:11px; display:block;">🗓️ Worker Assigned Date</span>
                        <strong style="color:#047857;">${assignedDate}</strong>
                    </div>
                ` : ''}
                ${resolvedDate ? `
                    <div style="grid-column: 1 / -1; margin-top:4px; padding-top:8px; border-top:1px dashed #86efac;">
                        <span style="color:#166534; font-weight:800;">✅ Officially Resolved On: ${resolvedDate}</span>
                        ${sla.tookHours ? `<span style="color:#15803d; font-size:12px; margin-left:6px;">(Work completed in ${sla.tookHours} hours)</span>` : ''}
                    </div>
                ` : ''}
            </div>
        </div>

        <!-- ASSIGNMENT & LOCATION META -->
        <div style="margin-top:16px; padding:18px; border-radius:16px; background:#f8fafc; border:1px solid #e2e8f0; display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px;">
            <div>
                <small style="color:#64748b; font-weight:800; text-transform:uppercase;">🏛️ Municipality</small>
                <div style="font-weight:700; color:var(--navy);">${escapeHTML(c.city || c.municipality_name || "Barshi")}</div>
            </div>
            <div>
                <small style="color:#64748b; font-weight:800; text-transform:uppercase;">🏢 Assigned Department</small>
                <div style="font-weight:700; color:#4f46e5;">${escapeHTML(c.ai_domain || domainMap[c.category] || "Municipal Maintenance")}</div>
            </div>
            <div>
                <small style="color:#64748b; font-weight:800; text-transform:uppercase;">👷 Assigned Worker</small>
                <div style="font-weight:700; color:${c.assigned_worker_name ? '#059669' : '#ea580c'};">
                    ${c.assigned_worker_name ? `${escapeHTML(c.assigned_worker_name)} (${escapeHTML(c.assigned_worker_phone || '')})` : 'Pending Admin Assignment ⏳'}
                </div>
            </div>
            <div>
                <small style="color:#64748b; font-weight:800; text-transform:uppercase;">📍 Location</small>
                <div style="font-weight:700; color:var(--navy);">${escapeHTML(c.address || "-")}</div>
                <a href="${getGoogleMapsUrl(c)}" target="_blank" rel="noopener noreferrer" class="btn-maps-link" style="margin-top:6px;">
                    📍 Open Route in Google Maps
                </a>
            </div>
        </div>

        <!-- EMBEDDED GOOGLE MAP PREVIEW -->
        <div style="margin-top:16px; border-radius:14px; overflow:hidden; border:1px solid #cbd5e1; background:#f8fafc;">
            <div style="padding:8px 14px; background:#eff6ff; border-bottom:1px solid #bfdbfe; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <strong style="font-size:12.5px; color:#1e40af;">🗺️ Live Complaint Location Map</strong>
                <a href="${getGoogleMapsUrl(c)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px; font-weight:700; color:#1d4ed8; text-decoration:none;">
                    Open Full Map ↗
                </a>
            </div>
            <iframe
                src="${getGoogleMapsEmbedUrl(c)}"
                style="width:100%; height:240px; border:0; display:block;"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                title="Complaint Location Map">
            </iframe>
        </div>

        ${c.admin_notes ? `
            <div style="margin-top:14px; padding:12px 16px; border-radius:12px; background:#f0fdf4; border:1px solid #bbf7d0; font-size:13px; color:#166534;">
                <strong>Official Note:</strong> ${escapeHTML(c.admin_notes)}
            </div>
        ` : ""}

        <!-- BEFORE VS AFTER RESOLUTION PHOTO VERIFICATION -->
        ${c.resolution_photo_url ? `
            <div style="margin-top:18px; padding:16px; border-radius:14px; background:#f8fafc; border:1px solid #e2e8f0;">
                <div style="font-size:13px; font-weight:800; color:var(--navy); margin-bottom:12px; display:flex; align-items:center; gap:6px;">
                    📸 Photographic Verification: Before & After Resolution
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:14px;">
                    <div style="text-align:center; background:#fff; padding:10px; border-radius:10px; border:1px solid #cbd5e1;">
                        <div style="font-size:11.5px; font-weight:800; color:#b91c1c; margin-bottom:6px;">⚠️ BEFORE (Reported Problem)</div>
                        <img src="${c.photo_url || ''}" alt="Before Repair" style="width:100%; height:160px; object-fit:cover; border-radius:8px;" onerror="this.src='https://placehold.co/400x300/e2e8f0/475569?text=Problem+Photo'">
                    </div>
                    <div style="text-align:center; background:#fff; padding:10px; border-radius:10px; border:1px solid #86efac;">
                        <div style="font-size:11.5px; font-weight:800; color:#15803d; margin-bottom:6px;">✅ AFTER (Work Completed & Verified)</div>
                        <img src="${c.resolution_photo_url}" alt="After Repair" style="width:100%; height:160px; object-fit:cover; border-radius:8px;" onerror="this.src='https://placehold.co/400x300/dcfce7/15803d?text=Work+Completed'">
                    </div>
                </div>
            </div>
        ` : (c.photo_url ? `
            <div style="margin-top:16px; padding:14px; border-radius:12px; background:#f8fafc; border:1px solid #e2e8f0;">
                <small style="color:#64748b; font-weight:800; text-transform:uppercase;">📷 Attached Problem Photo (Before Repair)</small>
                <div style="margin-top:8px;">
                    <img src="${c.photo_url}" alt="Complaint Photo" style="max-width:240px; max-height:170px; object-fit:cover; border-radius:10px; border:1px solid #cbd5e1;">
                </div>
            </div>
        ` : '')}

        <!-- CITIZEN 5-STAR RATING & FEEDBACK SECTION (FOR RESOLVED COMPLAINTS) -->
        ${status === "resolved" ? (c.rating ? `
            <div style="margin-top:18px; padding:14px 18px; border-radius:12px; background:#fffbeb; border:1px solid #fde68a;">
                <div style="font-weight:800; color:#92400e; font-size:13.5px;">⭐ Citizen Feedback Recorded</div>
                <div style="font-size:18px; color:#f59e0b; margin:4px 0;">${'★'.repeat(c.rating)}${'☆'.repeat(5 - c.rating)}</div>
                <div style="font-size:13px; color:#78350f;">"${escapeHTML(c.feedback || 'Work completed to citizen satisfaction')}"</div>
            </div>
        ` : `
            <div id="feedbackBox-${c.complaint_number}" style="margin-top:18px; padding:16px 20px; border-radius:14px; background:#eff6ff; border:1px solid #bfdbfe;">
                <h4 style="margin:0 0 4px; color:#1e40af; font-size:14.5px;">⭐ Rate Nagar Palika's Work</h4>
                <p style="margin:0 0 10px; font-size:12px; color:#3b82f6;">How satisfied are you with the resolution of this issue?</p>
                <div class="star-rating-select" id="starContainer-${c.complaint_number}" style="display:flex; gap:8px; margin-bottom:10px;">
                    <span class="star-btn" data-val="1" onclick="setFeedbackRating('${c.complaint_number}', 1)" style="color:#f59e0b;">★</span>
                    <span class="star-btn" data-val="2" onclick="setFeedbackRating('${c.complaint_number}', 2)" style="color:#f59e0b;">★</span>
                    <span class="star-btn" data-val="3" onclick="setFeedbackRating('${c.complaint_number}', 3)" style="color:#f59e0b;">★</span>
                    <span class="star-btn" data-val="4" onclick="setFeedbackRating('${c.complaint_number}', 4)" style="color:#f59e0b;">★</span>
                    <span class="star-btn" data-val="5" onclick="setFeedbackRating('${c.complaint_number}', 5)" style="color:#f59e0b;">★</span>
                </div>
                <input type="hidden" id="selectedStar-${c.complaint_number}" value="5">
                <textarea id="feedbackComment-${c.complaint_number}" placeholder="Write a short review about the repair work (optional)..." style="width:100%; border:1px solid #cbd5e1; border-radius:8px; padding:8px 10px; font-size:12.5px; font-family:inherit; resize:vertical; min-height:55px;"></textarea>
                <button type="button" class="btn-action btn-action-approve" style="margin-top:8px; padding:8px 16px; font-size:13px;" onclick="submitCitizenFeedback('${c.complaint_number}')">
                    Submit Feedback & Rating ⭐
                </button>
            </div>
        `) : ""}

        <!-- PRINT / DOWNLOAD OFFICIAL MUNICIPAL RECEIPT BUTTON -->
        <div style="margin-top:22px; display:flex; justify-content:center;">
            <button type="button" class="btn-receipt-download" onclick="printComplaintReceipt('${escapeHTML(c.complaint_number)}')" style="display:inline-flex; align-items:center; gap:8px; background:#0f172a; color:#fff; padding:11px 22px; border-radius:10px; font-weight:800; font-size:13.5px; border:none; cursor:pointer; box-shadow:0 4px 14px rgba(15,23,42,0.18);">
                📄 Download / Print Official Acknowledgment Receipt (PDF)
            </button>
        </div>
    `;
}


/* =========================================================
   LOGIN & ROLE AUTHENTICATION
========================================================= */

function switchLoginRole(role) {
    document.querySelectorAll(".role-tab").forEach(tab => tab.classList.remove("active"));
    const activeTab = document.getElementById(
        role === "admin"
            ? "tabRoleAdmin"
            : role === "worker"
                ? "tabRoleWorker"
                : role === "chief"
                    ? "tabRoleChief"
                    : role === "adhyaksh"
                        ? "tabRoleAdhyaksh"
                        : "tabRoleCitizen"
    );
    activeTab?.classList.add("active");

    const phoneInput = document.getElementById("loginPhone");
    const passInput = document.getElementById("loginPassword");
    const phoneLabel = document.getElementById("loginPhoneLabel");
    const passLabel = document.getElementById("loginPasswordLabel");
    const autoNote = document.getElementById("citizenAutoNote");

    // Do NOT pre-fill demo values! Keep inputs clean and secure.
    if (phoneInput) phoneInput.value = "";
    if (passInput) passInput.value = "";

    if (["admin", "worker", "chief", "adhyaksh"].includes(role)) {
        if (phoneLabel) phoneLabel.textContent = "Mobile number";
        if (phoneInput) phoneInput.placeholder = "Enter mobile number";
        if (passLabel) passLabel.textContent = "Password";
        if (passInput) passInput.placeholder = "Enter password";
        if (autoNote) autoNote.style.display = "none";
    } else {
        if (phoneLabel) phoneLabel.textContent = "Mobile number";
        if (phoneInput) phoneInput.placeholder = "Enter 10-digit mobile number";
        if (passLabel) passLabel.textContent = "Password";
        if (passInput) passInput.placeholder = "Enter password";
        if (autoNote) autoNote.style.display = "block";
    }
}

function openLoginWithRole(role) {
    openLogin();
    switchLoginRole(role);
}

function quickLoginRole(role) {
    // Demo quick login disabled for security
    switchLoginRole(role);
}

/* =========================================================
   ADVANCED AUTH HELPERS: PASSWORD STRENGTH, CAPTCHA, LOCKOUT,
   EMAIL VERIFICATION, FORGOT PASSWORD & SESSION EXPIRY
========================================================= */

let failedLoginCount = 0;
let loginLockedUntil = 0;
let loginLockoutInterval = null;
let currentCaptchaAnswer = null;
let sessionExpiryTimer = null;

function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPass = input.type === "password";
    input.type = isPass ? "text" : "password";
    if (btn) btn.textContent = isPass ? "🙈" : "👁️";
}

function validateStrongPasswordClient(password) {
    const checks = {
        len: password.length >= 8 && password.length <= 64,
        upper: /[A-Z]/.test(password),
        lower: /[a-z]/.test(password),
        num: /[0-9]/.test(password),
        spec: /[^A-Za-z0-9]/.test(password)
    };
    let error = null;
    if (!checks.len) error = "Password must be 8–64 characters.";
    else if (!checks.upper) error = "Password needs at least 1 uppercase letter (A–Z).";
    else if (!checks.lower) error = "Password needs at least 1 lowercase letter (a–z).";
    else if (!checks.num) error = "Password needs at least 1 number (0–9).";
    else if (!checks.spec) error = "Password needs at least 1 special character (@#$%!).";
    return { checks, error, valid: !error };
}

function updatePasswordStrengthUI() {
    const pw = document.getElementById("registerPassword")?.value || "";
    const { checks } = validateStrongPasswordClient(pw);

    const setRule = (id, ok) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("ok", ok);
    };
    setRule("pwRuleLen", checks.len);
    setRule("pwRuleUpper", checks.upper);
    setRule("pwRuleLower", checks.lower);
    setRule("pwRuleNum", checks.num);
    setRule("pwRuleSpec", checks.spec);

    const score = Object.values(checks).filter(Boolean).length;
    const bar = document.getElementById("pwStrengthBar");
    const txt = document.getElementById("pwStrengthText");
    if (!bar || !txt) return;

    if (!pw) {
        bar.style.width = "0%";
        txt.textContent = "Strength: —";
        return;
    }
    const levels = [
        { pct: "20%", color: "#ef4444", label: "Very Weak" },
        { pct: "40%", color: "#f97316", label: "Weak" },
        { pct: "60%", color: "#eab308", label: "Fair" },
        { pct: "80%", color: "#3b82f6", label: "Good" },
        { pct: "100%", color: "#16a34a", label: "Strong ✓" }
    ];
    const idx = Math.min(4, Math.max(0, score - 1));
    bar.style.width = levels[idx].pct;
    bar.style.background = levels[idx].color;
    txt.textContent = `Strength: ${levels[idx].label}`;
    txt.style.color = levels[idx].color;
}

function showAuthError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!msg) {
        el.classList.add("hidden");
        el.textContent = "";
    } else {
        el.textContent = msg;
        el.classList.remove("hidden");
    }
}

function generateLoginCaptcha() {
    const a = Math.floor(Math.random() * 9) + 2;
    const b = Math.floor(Math.random() * 9) + 1;
    currentCaptchaAnswer = String(a + b);
    const q = document.getElementById("captchaQuestion");
    const inp = document.getElementById("loginCaptchaInput");
    if (q) q.textContent = `${a} + ${b} = ?`;
    if (inp) inp.value = "";
}

function updateLockoutUI() {
    const banner = document.getElementById("loginLockoutMsg");
    const btn = document.getElementById("loginSubmitBtn");
    if (!banner || !btn) return;

    const remaining = Math.ceil((loginLockedUntil - Date.now()) / 1000);
    if (remaining > 0) {
        banner.textContent = `⏳ Too many failed attempts. Please wait ${remaining}s before trying again.`;
        banner.classList.remove("hidden");
        btn.disabled = true;
    } else {
        banner.classList.add("hidden");
        btn.disabled = false;
        if (loginLockoutInterval) {
            clearInterval(loginLockoutInterval);
            loginLockoutInterval = null;
        }
    }
}

function recordFailedLoginAttempt() {
    failedLoginCount += 1;
    if (failedLoginCount >= 3) {
        document.getElementById("loginCaptchaBox")?.classList.remove("hidden");
        generateLoginCaptcha();
    }
    if (failedLoginCount >= 5) {
        loginLockedUntil = Date.now() + 60 * 1000;
        updateLockoutUI();
        if (loginLockoutInterval) clearInterval(loginLockoutInterval);
        loginLockoutInterval = setInterval(updateLockoutUI, 1000);
    }
}

function resetLoginAttempts() {
    failedLoginCount = 0;
    loginLockedUntil = 0;
    currentCaptchaAnswer = null;
    document.getElementById("loginCaptchaBox")?.classList.add("hidden");
    showAuthError("loginErrorMsg", "");
    updateLockoutUI();
}

function openVerifyEmailModal(email, demoCode = null) {
    closeRegister();
    closeLogin();
    const modal = document.getElementById("verifyEmailModal");
    const hidden = document.getElementById("verifyEmailHidden");
    const sub = document.getElementById("verifyEmailSubtitle");
    const banner = document.getElementById("verifyDemoCodeBanner");
    if (hidden) hidden.value = email || "";
    if (sub) sub.textContent = `Enter the 6-digit verification code sent to ${email || "your email"}.`;
    if (banner) {
        if (demoCode) {
            banner.innerHTML = `📩 Verification Code (Demo Mode): <strong style="letter-spacing:2px; font-size:15px;">${escapeHTML(demoCode)}</strong>`;
            banner.classList.remove("hidden");
        } else {
            banner.classList.add("hidden");
        }
    }
    showAuthError("verifyErrorMsg", "");
    modal?.classList.remove("hidden");
}

function closeVerifyEmailModal() {
    document.getElementById("verifyEmailModal")?.classList.add("hidden");
}

function openForgotPassword() {
    closeLogin();
    document.getElementById("forgotResetForm")?.classList.add("hidden");
    document.getElementById("forgotResetDemoBanner")?.classList.add("hidden");
    showAuthError("forgotErrorMsg", "");
    document.getElementById("forgotPasswordModal")?.classList.remove("hidden");
}

function closeForgotPassword() {
    document.getElementById("forgotPasswordModal")?.classList.add("hidden");
}

function initializeLogin() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        showAuthError("loginErrorMsg", "");

        if (Date.now() < loginLockedUntil) {
            updateLockoutUI();
            return;
        }

        const identifier = document.getElementById("loginPhone")?.value.trim();
        const password = document.getElementById("loginPassword")?.value || "";
        const rememberMe = Boolean(document.getElementById("loginRememberMe")?.checked);
        const activeTab = document.querySelector(".role-tab.active");
        const selectedRole = activeTab?.id === "tabRoleAdmin"
            ? "admin"
            : activeTab?.id === "tabRoleWorker"
                ? "worker"
                : activeTab?.id === "tabRoleChief"
                    ? "chief"
                    : activeTab?.id === "tabRoleAdhyaksh"
                        ? "adhyaksh"
                        : "citizen";
        const authorizedStaffPhones = ["8830887477", "8180092660"];

        if (!identifier || !password) {
            showAuthError("loginErrorMsg", "Email/username and password are required.");
            return;
        }

        // Check CAPTCHA if required (after 3+ failed attempts)
        const captchaBox = document.getElementById("loginCaptchaBox");
        if (captchaBox && !captchaBox.classList.contains("hidden")) {
            const userAns = (document.getElementById("loginCaptchaInput")?.value || "").trim();
            if (userAns !== currentCaptchaAnswer) {
                showAuthError("loginErrorMsg", "Incorrect CAPTCHA answer. Please try again.");
                generateLoginCaptcha();
                return;
            }
        }

        // Strict Client-Side Gatekeeper for Staff Roles
        if (["admin", "worker", "chief", "adhyaksh"].includes(selectedRole)) {
            if (!authorizedStaffPhones.includes(identifier) || password !== "civiccarezara") {
                recordFailedLoginAttempt();
                showAuthError("loginErrorMsg", "Invalid email or password.");
                return;
            }
        }

        const expiresAt = Date.now() + (rememberMe ? 7 * 24 * 3600000 : 2 * 3600000);

        try {
            const res = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ identifier, phone: identifier, password, role: selectedRole, rememberMe })
            });

            const data = await res.json().catch(() => null);

            if (res.ok && data?.success && data?.user) {
                resetLoginAttempts();
                currentUser = data.user;
                localStorage.setItem("civiccare_user", JSON.stringify(currentUser));
                localStorage.setItem("civiccare_token", data.token || "token");
                localStorage.setItem("civiccare_session_expires_at", String(data.expiresAt || expiresAt));
                closeLogin();
                restoreLogin();
                document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
                showToast(data.message || `Welcome, ${currentUser.name}! 👋`, "success");
                fetchNotifications();
                return;
            } else if (data?.requiresVerification) {
                openVerifyEmailModal(data.email || identifier);
                showToast(data.message || "Please verify your email first.", "info");
                return;
            } else if (res.status === 429 && data?.retryAfterSeconds) {
                loginLockedUntil = Date.now() + data.retryAfterSeconds * 1000;
                updateLockoutUI();
                return;
            } else if (!res.ok) {
                recordFailedLoginAttempt();
                showAuthError("loginErrorMsg", "Invalid email or password.");
                return;
            }
        } catch {
            // Offline fallback ONLY if backend is completely unreachable
        }

        // Offline Fallback
        if (["admin", "worker", "chief", "adhyaksh"].includes(selectedRole)) {
            if (authorizedStaffPhones.includes(identifier) && password === "civiccarezara") {
                const staffName = selectedRole === "admin"
                    ? "Zarafatema Shaikh (Administrator)"
                    : selectedRole === "chief"
                        ? "Zarafatema Shaikh (Chief Department Officer)"
                        : selectedRole === "adhyaksh"
                            ? "Zarafatema Shaikh (Nagar Adhyaksh)"
                            : "Zarafatema Shaikh (Field Officer)";
                currentUser = {
                    phone: identifier,
                    name: staffName,
                    role: selectedRole,
                    domain: selectedRole === "worker"
                        ? "Road Infrastructure & Field Supervision"
                        : selectedRole === "chief"
                            ? "All Municipal Departments (Chief Oversight)"
                            : selectedRole === "adhyaksh"
                                ? "Municipal President — City-Wide Governance"
                                : null
                };
            } else {
                recordFailedLoginAttempt();
                showAuthError("loginErrorMsg", "Invalid email or password.");
                return;
            }
        } else {
            // Registered citizen check in localStorage fallback
            const localUsers = JSON.parse(localStorage.getItem("civiccare_local_users") || "[]");
            const idLower = identifier.toLowerCase();
            const found = localUsers.find(u =>
                (u.email && u.email.toLowerCase() === idLower) ||
                (u.username && u.username.toLowerCase() === idLower) ||
                (u.phone === identifier)
            );
            if (!found || found.password !== password) {
                recordFailedLoginAttempt();
                showAuthError("loginErrorMsg", "Invalid email or password.");
                return;
            }
            if (!found.emailVerified) {
                openVerifyEmailModal(found.email, found.verificationCode);
                return;
            }
            currentUser = { name: found.name, username: found.username, phone: found.phone, email: found.email, role: "citizen", domain: null };
        }

        resetLoginAttempts();
        localStorage.setItem("civiccare_user", JSON.stringify(currentUser));
        localStorage.setItem("civiccare_session_expires_at", String(expiresAt));
        closeLogin();
        restoreLogin();
        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
        showToast(`Logged in as ${currentUser.role.toUpperCase()}! 👋`, "success");
        fetchNotifications();
    });
}

function initializeVerifyAndForgot() {
    const verifyForm = document.getElementById("verifyEmailForm");
    if (verifyForm) {
        verifyForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            showAuthError("verifyErrorMsg", "");
            const email = (document.getElementById("verifyEmailHidden")?.value || "").trim().toLowerCase();
            const code = (document.getElementById("verifyCodeInput")?.value || "").trim();

            try {
                const res = await fetch(`${API}/auth/verify-email`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, code })
                });
                const data = await res.json().catch(() => null);
                if (res.ok && data?.success) {
                    closeVerifyEmailModal();
                    if (data.user) {
                        currentUser = data.user;
                        localStorage.setItem("civiccare_user", JSON.stringify(currentUser));
                        if (data.token) localStorage.setItem("civiccare_token", data.token);
                        localStorage.setItem("civiccare_session_expires_at", String(data.expiresAt || (Date.now() + 7 * 24 * 3600000)));
                        restoreLogin();
                        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
                        showToast(`Email verified! Welcome, ${currentUser.name} 🎉`, "success");
                        fetchNotifications();
                    } else {
                        openLogin();
                        showToast("Email verified! You can now log in 🎉", "success");
                    }
                    return;
                }
                showAuthError("verifyErrorMsg", data?.message || "Invalid verification code.");
                return;
            } catch {
                // Local fallback
            }

            const localUsers = JSON.parse(localStorage.getItem("civiccare_local_users") || "[]");
            const u = localUsers.find(x => x.email && x.email.toLowerCase() === email);
            if (!u || u.verificationCode !== code) {
                showAuthError("verifyErrorMsg", "Invalid verification code.");
                return;
            }
            u.emailVerified = true;
            u.verificationCode = null;
            localStorage.setItem("civiccare_local_users", JSON.stringify(localUsers));
            currentUser = { name: u.name, username: u.username, phone: u.phone, email: u.email, role: "citizen", domain: null };
            localStorage.setItem("civiccare_user", JSON.stringify(currentUser));
            localStorage.setItem("civiccare_session_expires_at", String(Date.now() + 7 * 24 * 3600000));
            closeVerifyEmailModal();
            restoreLogin();
            document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
            showToast(`Email verified! Welcome, ${u.name} 🎉`, "success");
            fetchNotifications();
        });
    }

    const forgotReq = document.getElementById("forgotRequestForm");
    if (forgotReq) {
        forgotReq.addEventListener("submit", async function (e) {
            e.preventDefault();
            const identifier = (document.getElementById("forgotIdentifier")?.value || "").trim();
            const banner = document.getElementById("forgotResetDemoBanner");
            const resetForm = document.getElementById("forgotResetForm");

            try {
                const res = await fetch(`${API}/auth/forgot-password`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ identifier })
                });
                const data = await res.json().catch(() => null);
                if (data?.demoResetCode && banner) {
                    banner.innerHTML = `🔑 Reset Code (Demo Mode): <strong style="letter-spacing:2px;">${escapeHTML(data.demoResetCode)}</strong>`;
                    banner.classList.remove("hidden");
                }
                resetForm?.classList.remove("hidden");
                showToast(data?.message || "If the account exists, a reset code was generated.", "info");
                return;
            } catch {
                // Local fallback
            }

            const localUsers = JSON.parse(localStorage.getItem("civiccare_local_users") || "[]");
            const idLower = identifier.toLowerCase();
            const u = localUsers.find(x => (x.email || "").toLowerCase() === idLower || (x.username || "").toLowerCase() === idLower);
            if (u) {
                u.resetCode = String(Math.floor(100000 + Math.random() * 900000));
                localStorage.setItem("civiccare_local_users", JSON.stringify(localUsers));
                if (banner) {
                    banner.innerHTML = `🔑 Reset Code (Demo Mode): <strong style="letter-spacing:2px;">${u.resetCode}</strong>`;
                    banner.classList.remove("hidden");
                }
            }
            resetForm?.classList.remove("hidden");
            showToast("If the account exists, a reset code was generated.", "info");
        });
    }

    const forgotReset = document.getElementById("forgotResetForm");
    if (forgotReset) {
        forgotReset.addEventListener("submit", async function (e) {
            e.preventDefault();
            showAuthError("forgotErrorMsg", "");
            const identifier = (document.getElementById("forgotIdentifier")?.value || "").trim();
            const code = (document.getElementById("forgotCodeInput")?.value || "").trim();
            const newPassword = document.getElementById("forgotNewPass")?.value || "";
            const confirmPassword = document.getElementById("forgotConfirmPass")?.value || "";

            const pwCheck = validateStrongPasswordClient(newPassword, identifier);
            if (!pwCheck.valid) {
                showAuthError("forgotErrorMsg", pwCheck.error);
                return;
            }
            if (newPassword !== confirmPassword) {
                showAuthError("forgotErrorMsg", "Confirm password does not match.");
                return;
            }

            try {
                const res = await fetch(`${API}/auth/reset-password`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ identifier, code, newPassword, confirmPassword })
                });
                const data = await res.json().catch(() => null);
                if (res.ok && data?.success) {
                    closeForgotPassword();
                    openLogin();
                    showToast("Password reset successfully! Please log in.", "success");
                    return;
                }
                showAuthError("forgotErrorMsg", data?.message || "Invalid reset code.");
                return;
            } catch {
                // Local fallback
            }

            const localUsers = JSON.parse(localStorage.getItem("civiccare_local_users") || "[]");
            const idLower = identifier.toLowerCase();
            const u = localUsers.find(x => (x.email || "").toLowerCase() === idLower || (x.username || "").toLowerCase() === idLower);
            if (!u || u.resetCode !== code) {
                showAuthError("forgotErrorMsg", "Invalid reset code.");
                return;
            }
            u.password = newPassword;
            u.resetCode = null;
            localStorage.setItem("civiccare_local_users", JSON.stringify(localUsers));
            closeForgotPassword();
            openLogin();
            showToast("Password reset successfully! Please log in.", "success");
        });
    }
}

function initializeRegister() {
    initializeVerifyAndForgot();
    const form = document.getElementById("registerForm");
    if (!form) return;

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        showAuthError("registerErrorMsg", "");

        const name = (document.getElementById("registerName")?.value || "").trim();
        const username = (document.getElementById("registerUsername")?.value || "").trim().toLowerCase();
        const email = (document.getElementById("registerEmail")?.value || "").trim().toLowerCase();
        const phone = (document.getElementById("registerPhone")?.value || "").trim();
        const password = document.getElementById("registerPassword")?.value || "";
        const confirmPassword = document.getElementById("registerConfirmPassword")?.value || "";
        const termsAccepted = Boolean(document.getElementById("registerTerms")?.checked);
        const role = "citizen"; // Strictly citizen for public registration

        if (name.length < 3 || name.length > 50) {
            showAuthError("registerErrorMsg", "Full name must be 3–50 characters.");
            return;
        }
        if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
            showAuthError("registerErrorMsg", "Username must be 4–20 characters (letters, numbers, underscore).");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showAuthError("registerErrorMsg", "Please enter a valid email address.");
            return;
        }
        if (!/^\d{10}$/.test(phone)) {
            showAuthError("registerErrorMsg", "Mobile number must be exactly 10 digits.");
            return;
        }
        const pwCheck = validateStrongPasswordClient(password, username);
        if (!pwCheck.valid) {
            showAuthError("registerErrorMsg", pwCheck.error);
            return;
        }
        if (password !== confirmPassword) {
            showAuthError("registerErrorMsg", "Confirm password does not match password.");
            return;
        }
        if (!termsAccepted) {
            showAuthError("registerErrorMsg", "You must accept the Terms & Conditions.");
            return;
        }

        try {
            const res = await fetch(`${API}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, username, phone, email, role, password, confirmPassword, termsAccepted })
            });
            const data = await res.json().catch(() => null);

            if (res.ok && data?.success) {
                openVerifyEmailModal(email, data.demoVerificationCode);
                showToast("Account created! Please verify your email code 📧", "success");
                return;
            } else if (!res.ok) {
                showAuthError("registerErrorMsg", data?.message || "Registration failed.");
                return;
            }
        } catch {
            // Local fallback
        }

        const localUsers = JSON.parse(localStorage.getItem("civiccare_local_users") || "[]");
        if (localUsers.find(u => u.email.toLowerCase() === email)) {
            showAuthError("registerErrorMsg", "This email is already registered.");
            return;
        }
        if (localUsers.find(u => u.username.toLowerCase() === username)) {
            showAuthError("registerErrorMsg", "This username is already taken.");
            return;
        }
        const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
        localUsers.push({
            id: "user-" + Date.now(),
            name, username, phone, email, password,
            role: "citizen", emailVerified: false, verificationCode, resetCode: null
        });
        localStorage.setItem("civiccare_local_users", JSON.stringify(localUsers));
        openVerifyEmailModal(email, verificationCode);
        showToast("Account created! Please verify your email code 📧", "success");
    });
}

function toggleRegisterDomain(role) {
    const group = document.getElementById("registerDomainGroup");
    const secGroup = document.getElementById("registerSecurityKeyGroup");
    const secInput = document.getElementById("registerSecurityKey");

    if (group) {
        if (role === "worker") group.classList.remove("hidden");
        else group.classList.add("hidden");
    }

    if (secGroup) {
        if (role === "admin") {
            secGroup.classList.remove("hidden");
            if (secInput) secInput.required = true;
        } else {
            secGroup.classList.add("hidden");
            if (secInput) {
                secInput.required = false;
                secInput.value = "";
            }
        }
    }
}

function restoreLogin() {
    const saved = localStorage.getItem("civiccare_user");
    const expiresAt = Number(localStorage.getItem("civiccare_session_expires_at") || 0);
    const panel = document.getElementById("userPanel");
    const loginBtn = document.getElementById("navLoginBtn");

    if (saved && expiresAt && Date.now() > expiresAt) {
        logout(true);
        return;
    }

    if (!saved) {
        currentUser = { role: "citizen", name: "Guest", phone: null };
        if (panel) panel.classList.add("hidden");
        if (loginBtn) loginBtn.textContent = "Login";
        if (sessionExpiryTimer) {
            clearInterval(sessionExpiryTimer);
            sessionExpiryTimer = null;
        }
        loadDashboard();
        return;
    }

    if (!sessionExpiryTimer && expiresAt) {
        sessionExpiryTimer = setInterval(() => {
            const exp = Number(localStorage.getItem("civiccare_session_expires_at") || 0);
            if (exp && Date.now() > exp) {
                logout(true);
            }
        }, 30000);
    }

    try {
        currentUser = JSON.parse(saved);
        if (panel) {
            document.getElementById("userName").textContent = currentUser.name || "User";
            const roleLabel = currentUser.role === "admin"
                ? "👑 Nagar Palika Admin"
                : currentUser.role === "chief"
                    ? "🏛️ Chief Department"
                    : currentUser.role === "adhyaksh"
                        ? "🎖️ Nagar Adhyaksh"
                        : currentUser.role === "worker"
                            ? `👷 Worker (${currentUser.domain || 'Field'})`
                            : "Citizen";
            document.getElementById("userRole").textContent = roleLabel;
            panel.classList.remove("hidden");
        }

        if (loginBtn) {
            loginBtn.textContent = currentUser.role === "admin"
                ? "👑 Admin Portal"
                : currentUser.role === "chief"
                    ? "🏛️ Chief Dept"
                    : currentUser.role === "adhyaksh"
                        ? "🎖️ Adhyaksh"
                        : currentUser.role === "worker"
                            ? `👷 ${currentUser.name.split(" ")[0]}`
                            : `👤 ${currentUser.name.split(" ")[0]}`;
        }

        if (currentUser.phone) {
            const citizenPhoneEl = document.getElementById("citizenPhoneInput");
            if (citizenPhoneEl) citizenPhoneEl.value = currentUser.phone;
            const citizenNameEl = document.getElementById("citizenNameInput");
            if (citizenNameEl && currentUser.name && !currentUser.name.includes("Guest")) {
                citizenNameEl.value = currentUser.name;
            }
        }
    } catch {
        currentUser = { role: "citizen", name: "Guest", phone: null };
    }

    loadDashboard();
}

async function logout(isExpired = false) {
    const token = localStorage.getItem("civiccare_token") || "";
    if (token) {
        try {
            await fetch(`${API}/auth/logout`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ token })
            });
        } catch {
            // Ignore offline errors during logout
        }
    }
    localStorage.removeItem("civiccare_user");
    localStorage.removeItem("civiccare_token");
    localStorage.removeItem("civiccare_session_expires_at");
    if (sessionExpiryTimer) {
        clearInterval(sessionExpiryTimer);
        sessionExpiryTimer = null;
    }
    currentUser = { role: "citizen", name: "Guest", phone: null };
    restoreLogin();
    showToast(isExpired ? "Session expired. Please log in again." : "Logged out successfully.", "info");
}

/* =========================================================
   MODAL CONTROLS & UTILITIES
========================================================= */

function openLogin() {
    document.getElementById("registerModal")?.classList.add("hidden");
    document.getElementById("loginModal")?.classList.remove("hidden");
    switchLoginRole(
        ["admin", "worker", "chief", "adhyaksh"].includes(currentUser.role) ? currentUser.role : "citizen"
    );
}

function closeLogin() {
    document.getElementById("loginModal")?.classList.add("hidden");
}

function openRegister() {
    closeLogin();
    document.getElementById("registerModal")?.classList.remove("hidden");
}

function closeRegister() {
    document.getElementById("registerModal")?.classList.add("hidden");
}

function backToLogin() {
    closeRegister();
    openLogin();
}

document.addEventListener("click", function (e) {
    const login = document.getElementById("loginModal");
    const reg = document.getElementById("registerModal");
    const assign = document.getElementById("assignWorkerModal");
    const notifWrapper = document.querySelector(".notif-wrapper");

    if (e.target === login) closeLogin();
    if (e.target === reg) closeRegister();
    if (e.target === assign) closeAssignWorkerModal();

    // Close notification dropdown if clicked outside
    if (notifWrapper && !notifWrapper.contains(e.target)) {
        document.getElementById("notifDropdown")?.classList.add("hidden");
    }
});

/* =========================================================
   NAVIGATION & THEME
========================================================= */

function goToReport() {
    document.getElementById("report")?.scrollIntoView({ behavior: "smooth" });
}

function goToTrack() {
    document.getElementById("track")?.scrollIntoView({ behavior: "smooth" });
}

function toggleMobileMenu() {
    document.getElementById("navLinks")?.classList.toggle("mobile-open");
}

function closeMobileMenu() {
    document.getElementById("navLinks")?.classList.remove("mobile-open");
}

function toggleTheme() {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("civiccare_theme", isDark ? "dark" : "light");

    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = isDark ? "☀️" : "🌙";
}

function restoreTheme() {
    if (localStorage.getItem("civiccare_theme") === "dark") {
        document.body.classList.add("dark");
        const btn = document.getElementById("themeBtn");
        if (btn) btn.textContent = "☀️";
    }
}
restoreTheme();

/* =========================================================
   PHOTO VALIDATION & GPS HELPERS
========================================================= */

const FORBIDDEN_CIVIC_KEYWORDS = [
    // Furniture, Home items, Room (bed, chair, table, sofa, etc.)
    "bed", "beds", "bedroom", "chair", "chairs", "table", "tables", "desk", "desks",
    "sofa", "sofas", "couch", "furniture", "cushion", "pillow", "pillows", "mattress",
    "wardrobe", "cupboard", "cabinet", "curtain", "mirror", "fan", "ceilingfan",
    "refrigerator", "fridge", "oven", "tv", "television", "airconditioner", "kitchen", "livingroom",
    // Trees, Plants, Flowers, Nature Landscape (fun / irrelevant)
    "tree", "trees", "plant", "plants", "flower", "flowers", "leaf", "leaves",
    "forest", "garden", "lawn", "grass", "jungle", "scenery", "landscape", "rose", "bouquet",
    // People, Selfies, Portraits
    "selfie", "person", "people", "portrait", "face", "headshot", "profile", "girl", "boy",
    "man", "woman", "child", "baby", "family", "friend", "friends", "couple", "model",
    // Pets & Animals
    "cat", "cats", "dog", "dogs", "puppy", "kitten", "pet", "pets", "bird", "parrot", "rabbit",
    // Food & Dining
    "food", "pizza", "burger", "cake", "snack", "biryani", "plate", "dish", "meal",
    // Fashion & Clothes
    "shirt", "tshirt", "pant", "pants", "jeans", "dress", "shoe", "shoes", "sneaker", "clothes", "clothing",
    // Gadgets & Gaming
    "laptop", "mobile", "phone", "iphone", "smartphone", "keyboard", "mouse", "headphone", "toy", "toys",
    // Memes, Drawings, Wallpapers
    "meme", "funny", "anime", "cartoon", "wallpaper", "drawing", "sketch", "screenshot"
];

function checkForbiddenPhotoName(filename) {
    if (!filename) return null;
    const clean = filename.toLowerCase().replace(/\.[^/.]+$/, "");

    const civicSafeWords = [
        "streetlight", "streetlights", "street_light", "street-light", "street", "streets",
        "pothole", "potholes", "road", "roads", "drain", "drainage", "gutter",
        "garbage", "waste", "trash", "water", "pipeline", "leakage", "leak", "crack", "cracks"
    ];

    const civicEmergencyKeywords = ["fallen", "collapse", "blocking", "blocked", "accident", "danger"];
    const tokens = clean.split(/[^a-z0-9]+/);
    const hasEmergency = tokens.some(t => civicEmergencyKeywords.includes(t)) ||
        civicEmergencyKeywords.some(ck => clean.includes(ck));

    for (const token of tokens) {
        if ((token === "tree" || token === "trees" || token === "branch") && hasEmergency) continue;
        if (FORBIDDEN_CIVIC_KEYWORDS.includes(token)) {
            return token;
        }
    }

    let masked = clean;
    civicSafeWords.forEach(sw => {
        masked = masked.split(sw).join(" ");
    });

    const maskedTokens = masked.split(/[^a-z0-9]+/).filter(Boolean);
    for (const token of maskedTokens) {
        if ((token === "tree" || token === "trees" || token === "branch") && hasEmergency) continue;
        if (FORBIDDEN_CIVIC_KEYWORDS.includes(token)) {
            return token;
        }
        for (const kw of FORBIDDEN_CIVIC_KEYWORDS) {
            if ((kw === "tree" || kw === "trees") && hasEmergency) continue;
            if (kw.length >= 4 && token.includes(kw)) {
                return kw;
            }
            if (kw.length === 3 && (token.startsWith(kw) || token.endsWith(kw))) {
                return kw;
            }
        }
    }

    return null;
}

function analyzeImagePixels(img) {
    try {
        const canvas = document.createElement("canvas");
        const sampleSize = 64;
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return { valid: true };

        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize).data;
        const totalPixels = sampleSize * sampleSize;

        let greenFoliagePixels = 0;
        let skinTonePixels = 0;
        let rTotal = 0, gTotal = 0, bTotal = 0;

        for (let i = 0; i < imgData.length; i += 4) {
            const r = imgData[i];
            const g = imgData[i + 1];
            const b = imgData[i + 2];

            rTotal += r;
            gTotal += g;
            bTotal += b;

            // Green foliage detection (trees, plants, garden, leaves):
            if (g > 65 && g > (r * 1.25) && g > (b * 1.20)) {
                greenFoliagePixels++;
            }

            // Human skin tone detection (selfie, portrait):
            if (r > 95 && g > 40 && b > 20 &&
                r > g && r > b &&
                Math.abs(r - g) > 15 &&
                (Math.max(r, g, b) - Math.min(r, g, b) > 15)) {
                const sum = r + g + b;
                const nr = r / sum;
                const ng = g / sum;
                if (nr / ng > 1.185 && nr >= 0.33 && nr <= 0.60 && ng >= 0.25 && ng <= 0.38) {
                    skinTonePixels++;
                }
            }
        }

        const foliageRatio = greenFoliagePixels / totalPixels;
        const skinRatio = skinTonePixels / totalPixels;
        const avgBrightness = (rTotal + gTotal + bTotal) / (totalPixels * 3);

        // Reject tree / landscape greenery (>52% foliage)
        if (foliageRatio > 0.52) {
            return {
                valid: false,
                message: "⚠️ Rejected: Tree / plant foliage detected. CivicCare only accepts photos of civic issues (Garbage, Potholes/Roads, Streetlights, Water Leakage, Drainage/Flooding)."
            };
        }

        // Reject selfies / portraits (>42% skin tone)
        if (skinRatio > 0.42) {
            return {
                valid: false,
                message: "⚠️ Rejected: Selfie or person detected. Please upload an image of the civic issue."
            };
        }

        // Reject pitch black images
        if (avgBrightness < 12) {
            return {
                valid: false,
                message: "⚠️ Rejected: Image is too dark. Please upload a clear photo of the municipal problem."
            };
        }

        return { valid: true };
    } catch (e) {
        console.warn("Canvas pixel analysis skipped:", e);
        return { valid: true };
    }
}

function initializePhotoUpload() {
    const input = document.getElementById("photo");
    if (!input) return;

    input.addEventListener("change", function () {
        const file = input.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file (JPG, PNG, WEBP).", "error");
            input.value = "";
            removePhoto();
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showToast("Photo is too large (maximum 10 MB allowed).", "error");
            input.value = "";
            removePhoto();
            return;
        }

        // STRICT PIXEL-ONLY VISUAL AI (ignores filename completely!)
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = async function () {
                const analysis = analyzeImagePixels(img);
                if (!analysis.valid) {
                    input.value = "";
                    removePhoto();
                    showToast(analysis.message, "error");
                    return;
                }

                // Real MobileNet Visual AI classification on actual pixels
                showToast("🤖 Analyzing actual photo pixels with AI...", "info");
                const model = await getCivicVisionModel();
                if (model) {
                    try {
                        const preds = await model.classify(img, 5);
                        const topLabels = (preds || []).map(p => p.className).join(", ");
                        const topProb = preds?.[0] ? Math.round(preds[0].probability * 100) : 0;
                        const shortLabel = (preds?.[0]?.className || "object").split(",")[0];
                        const visualCheck = classifyCivicFromText(topLabels);

                        if (visualCheck.rejected && topProb >= 12) {
                            input.value = "";
                            removePhoto();
                            showToast(`⚠️ Rejected: Visual AI detected "${shortLabel}" (${topProb}%) — please upload a real civic issue photo (Garbage, Pothole/Road, Streetlight, Water Leakage, Drainage).`, "error");
                            return;
                        }
                        if (visualCheck.matched) {
                            showToast(`✅ Visual AI verified: ${visualCheck.category} (${Math.max(70, topProb)}%)`, "success");
                        }
                    } catch (err) {
                        console.warn("Single photo visual AI error:", err);
                    }
                }

                // Accepted: valid civic issue photo
                selectedPhoto = file;
                const preview = document.getElementById("photoPreview");
                const box = document.getElementById("photoPreviewBox");
                if (preview && box) {
                    preview.src = e.target.result;
                    box.classList.remove("hidden");
                }
                showToast("✅ Valid civic issue photo verified & attached 📸", "success");
            };
            img.onerror = function () {
                input.value = "";
                removePhoto();
                showToast("Corrupted or unreadable image file.", "error");
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function removePhoto() {
    const input = document.getElementById("photo");
    const preview = document.getElementById("photoPreview");
    const box = document.getElementById("photoPreviewBox");

    if (input) input.value = "";
    if (preview) preview.src = "";
    if (box) box.classList.add("hidden");
    selectedPhoto = null;
}

function initializeDescriptionCounter() {
    const textarea = document.getElementById("description");
    const counter = document.getElementById("charCount");
    if (!textarea || !counter) return;

    textarea.addEventListener("input", function () {
        counter.textContent = textarea.value.length;
    });
}

/* =========================================================
   GPS 5-MINUTE AUTO-OFF & PRIVACY EXPIRY CONTROLLER
========================================================= */

function startGPSAutoOffTimer() {
    clearTimeout(gpsAutoOffTimer);
    clearInterval(gpsCountdownInterval);

    gpsRemainingSeconds = GPS_AUTO_OFF_DURATION;

    const badge = document.getElementById("gpsExpiryBadge");
    const countdownEl = document.getElementById("gpsTimerCountdown");
    const clearBtn = document.getElementById("gpsClearBtn");
    const gpsBtn = document.getElementById("gpsBtn");

    if (badge) {
        badge.classList.remove("hidden");
        badge.classList.remove("warning");
    }
    if (clearBtn) clearBtn.classList.remove("hidden");
    if (gpsBtn) gpsBtn.innerHTML = "📍 Update GPS";

    function updateCountdownDisplay() {
        const mins = Math.floor(gpsRemainingSeconds / 60);
        const secs = gpsRemainingSeconds % 60;
        const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
        if (countdownEl) countdownEl.textContent = formatted;

        if (badge) {
            if (gpsRemainingSeconds <= 60) {
                badge.classList.add("warning");
            } else {
                badge.classList.remove("warning");
            }
        }
    }

    updateCountdownDisplay();

    gpsCountdownInterval = setInterval(() => {
        gpsRemainingSeconds--;
        if (gpsRemainingSeconds <= 0) {
            turnOffGPS(false); // 5-minute auto expiration
        } else {
            updateCountdownDisplay();
        }
    }, 1000);

    gpsAutoOffTimer = setTimeout(() => {
        turnOffGPS(false);
    }, GPS_AUTO_OFF_DURATION * 1000);
}

function turnOffGPS(isManual = false) {
    clearTimeout(gpsAutoOffTimer);
    clearInterval(gpsCountdownInterval);
    gpsAutoOffTimer = null;
    gpsCountdownInterval = null;
    gpsRemainingSeconds = 0;

    gps = null; // Coordinates purged from memory

    const status = document.getElementById("gpsStatus");
    const coordinates = document.getElementById("coordinates");
    const badge = document.getElementById("gpsExpiryBadge");
    const clearBtn = document.getElementById("gpsClearBtn");
    const gpsBtn = document.getElementById("gpsBtn");

    if (coordinates) coordinates.textContent = "";
    if (badge) {
        badge.classList.add("hidden");
        badge.classList.remove("warning");
    }
    if (clearBtn) clearBtn.classList.add("hidden");
    if (gpsBtn) gpsBtn.innerHTML = "📍 Use GPS";

    const dict = i18n[currentLanguage] || i18n.en;

    if (isManual) {
        if (status) status.textContent = "Location turned off manually.";
        showToast(dict.gps_manual_off_toast || "🛑 GPS Location turned OFF. Your coordinates have been cleared.", "info");
    } else {
        if (status) status.textContent = "Location auto-turned off after 5 mins (Privacy protected).";
        showToast(dict.gps_auto_off_toast || "🔒 GPS location automatically turned OFF after 5 minutes to protect your privacy and battery.", "info");
    }
}

function getGPS() {
    const status = document.getElementById("gpsStatus");
    if (!navigator.geolocation) {
        showToast("GPS is not supported by your browser.", "error");
        return;
    }

    if (status) status.textContent = "Acquiring live GPS location...";
    showToast("Acquiring live GPS coordinates...", "info");

    navigator.geolocation.getCurrentPosition(
        function (pos) {
            gps = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy || 0) };
            updateGPSUI(gps.lat, gps.lng, gps.accuracy);
            startGPSAutoOffTimer();
            if (gps.accuracy > 500) {
                showToast(`⚠️ Approximate location (±${gps.accuracy}m via Wi-Fi/IP). Please also type your exact address.`, "info");
            } else {
                showToast(`Live GPS verified (±${gps.accuracy}m) 📍`, "success");
            }
        },
        function (err) {
            console.error(err);
            if (status) status.textContent = "Location permission unavailable.";
            showToast("Please allow GPS location permission in browser settings.", "error");
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
}

function updateGPSUI(lat, lng, accuracy = null) {
    const status = document.getElementById("gpsStatus");
    const coordinates = document.getElementById("coordinates");
    const accLabel = accuracy !== null
        ? (accuracy <= 500 ? ` (±${accuracy}m • Accurate)` : ` (±${accuracy}m • Approx Wi-Fi/IP — type exact address too)`)
        : "";
    if (status) status.textContent = `Location verified via Live GPS ✓${accLabel}`;
    if (coordinates) coordinates.textContent = `Latitude: ${lat.toFixed(6)} • Longitude: ${lng.toFixed(6)}`;
}

function showToast(message, type = "info") {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast ${type}`;

    requestAnimationFrame(() => toast.classList.add("show"));

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4000);
}

function checkBackTop() {
    const btn = document.getElementById("backTop");
    if (!btn) return;
    if (window.scrollY > 400) btn.classList.add("show");
    else btn.classList.remove("show");
}
window.addEventListener("scroll", checkBackTop);

function initializeYear() {
    const y = document.getElementById("currentYear");
    if (y) y.textContent = new Date().getFullYear();
}

function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function formatDate(date) {
    if (!date) return "-";
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function escapeHTML(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* =========================================================
   ADMIN URGENT FIRST FILTER
========================================================= */

function toggleAdminUrgentFilter() {
    adminUrgentFirst = !adminUrgentFirst;
    const btn = document.getElementById("btnAdminUrgentFilter");
    if (btn) btn.classList.toggle("active", adminUrgentFirst);
    showToast(adminUrgentFirst ? "🚨 Showing Critical & Urgent complaints first" : "Urgent filter cleared", "info");
    loadAdminDashboard();
}

/* =========================================================
   TASK RESOLUTION WITH AFTER-PHOTO PROOF
========================================================= */

function openResolveTaskModal(compNum, role = "worker") {
    const modal = document.getElementById("resolveTaskModal");
    const numInput = document.getElementById("resolveModalCompNum");
    const roleInput = document.getElementById("resolveModalRole");
    const noteInput = document.getElementById("resolveWorkNote");
    const photoFile = document.getElementById("resolvePhotoFile");
    const previewBox = document.getElementById("resolvePhotoPreviewBox");
    const preview = document.getElementById("resolvePhotoPreview");
    const nameLabel = document.getElementById("resolvePhotoName");

    if (numInput) numInput.value = compNum;
    if (roleInput) roleInput.value = role;
    if (noteInput) noteInput.value = "";
    if (photoFile) photoFile.value = "";
    if (previewBox) previewBox.style.display = "none";
    if (preview) preview.src = "";
    if (nameLabel) nameLabel.textContent = "Optional but recommended for official verification";
    selectedResolvePhotoFile = null;

    if (modal) modal.classList.remove("hidden");
}

function closeResolveTaskModal() {
    const modal = document.getElementById("resolveTaskModal");
    if (modal) modal.classList.add("hidden");
    selectedResolvePhotoFile = null;
}

function handleResolvePhotoSelected(input) {
    const file = input.files && input.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file.", "error");
        input.value = "";
        return;
    }

    selectedResolvePhotoFile = file;
    const nameLabel = document.getElementById("resolvePhotoName");
    const previewBox = document.getElementById("resolvePhotoPreviewBox");
    const preview = document.getElementById("resolvePhotoPreview");

    if (nameLabel) nameLabel.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;

    const reader = new FileReader();
    reader.onload = function(e) {
        if (preview) preview.src = e.target.result;
        if (previewBox) previewBox.style.display = "block";
    };
    reader.readAsDataURL(file);
}

async function submitTaskResolution() {
    const compNum = document.getElementById("resolveModalCompNum")?.value;
    const role = document.getElementById("resolveModalRole")?.value || "worker";
    const note = (document.getElementById("resolveWorkNote")?.value || "").trim() || "Problem resolved on-site and verified with photo proof.";
    const btn = document.getElementById("btnConfirmResolveTask");

    if (!compNum) return;

    const originalText = btn ? btn.innerHTML : "";
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = "⏳ Saving Resolution & Notifying...";
    }

    if (selectedResolvePhotoFile) {
        try {
            const formData = new FormData();
            formData.append("resolution_photo", selectedResolvePhotoFile);
            formData.append("note", note);
            formData.append("worker_name", currentUser.name || (role === "admin" ? "Municipal Admin" : "Field Crew"));

            const res = await fetch(`${API}/complaints/${encodeURIComponent(compNum)}/resolve`, {
                method: "POST",
                body: formData
            });

            if (res.ok) {
                const data = await res.json();
                if (data.success && data.complaint) {
                    syncLocalComplaint(data.complaint);
                    showToast(`Complaint ${compNum} successfully resolved with After-Photo proof! 🎉`, "success");
                    closeResolveTaskModal();
                    if (role === "admin") loadAdminDashboard();
                    else loadWorkerDashboard();
                    fetchNotifications();
                    return;
                }
            }
        } catch {
            // Fallback to local
        }
    } else {
        try {
            const endpoint = role === "admin"
                ? `${API}/admin/complaints/${encodeURIComponent(compNum)}/status`
                : `${API}/worker/tasks/${encodeURIComponent(compNum)}/status`;

            const res = await fetch(endpoint, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: "resolved",
                    note: note,
                    worker_name: currentUser.name || (role === "admin" ? "Municipal Admin" : "Field Worker")
                })
            });

            if (res.ok) {
                const data = await res.json();
                if (data.success && data.complaint) {
                    syncLocalComplaint(data.complaint);
                    showToast(`Complaint ${compNum} marked as resolved! 🎉`, "success");
                    closeResolveTaskModal();
                    if (role === "admin") loadAdminDashboard();
                    else loadWorkerDashboard();
                    fetchNotifications();
                    return;
                }
            }
        } catch {
            // Fallback
        }
    }

    // Local Storage Fallback
    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());
    if (comp) {
        comp.status = "resolved";
        comp.resolved_at = new Date().toISOString();
        comp.updated_at = new Date().toISOString();
        if (selectedResolvePhotoFile && document.getElementById("resolvePhotoPreview")?.src) {
            comp.resolution_photo_url = document.getElementById("resolvePhotoPreview").src;
        }
        comp.history = comp.history || [];
        comp.history.push({
            status: "resolved",
            changed_by: currentUser.name || (role === "admin" ? "Municipal Admin" : "Worker"),
            comment: note + (comp.resolution_photo_url ? " [Resolution proof photo attached 📸]" : ""),
            time: new Date().toISOString()
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    showToast(`Complaint ${compNum} resolved! Work verified ✓`, "success");
    closeResolveTaskModal();
    if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
    if (role === "admin") loadAdminDashboard();
    else loadWorkerDashboard();
    fetchNotifications();
}

/* =========================================================
   CITIZEN RATING & FEEDBACK
========================================================= */

function setFeedbackRating(compNum, stars) {
    const hidden = document.getElementById(`selectedStar-${compNum}`);
    if (hidden) hidden.value = stars;

    const container = document.getElementById(`starContainer-${compNum}`);
    if (!container) return;

    const spanList = container.querySelectorAll(".star-btn");
    spanList.forEach(s => {
        const val = parseInt(s.dataset.val);
        if (val <= stars) {
            s.style.color = "#f59e0b";
        } else {
            s.style.color = "#cbd5e1";
        }
    });
}

async function submitCitizenFeedback(compNum) {
    const ratingInput = document.getElementById(`selectedStar-${compNum}`);
    const commentInput = document.getElementById(`feedbackComment-${compNum}`);
    const rating = ratingInput ? parseInt(ratingInput.value) || 5 : 5;
    const feedback = commentInput ? commentInput.value.trim() : "";

    try {
        const res = await fetch(`${API}/complaints/${encodeURIComponent(compNum)}/feedback`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                rating: rating,
                feedback: feedback,
                citizen_name: currentUser.name || "Citizen"
            })
        });

        if (res.ok) {
            const data = await res.json();
            if (data.success && data.complaint) {
                syncLocalComplaint(data.complaint);
            }
        }
    } catch {
        // Fallback
    }

    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());
    if (comp) {
        comp.rating = rating;
        comp.feedback = feedback;
        comp.history = comp.history || [];
        comp.history.push({
            status: comp.status,
            changed_by: "Citizen",
            comment: `Citizen submitted ${rating}-star rating: "${feedback || 'Satisfied'}"`,
            time: new Date().toISOString()
        });
        localStorage.setItem("civiccare_complaints", JSON.stringify(local));
    }

    showToast(`Thank you! Your ${rating}-Star feedback has been recorded ⭐`, "success");

    const trackResult = document.getElementById("trackResult");
    if (trackResult && comp) {
        renderTrackResult(comp, trackResult);
    }
}

/* =========================================================
   OFFICIAL MUNICIPAL RECEIPT (PRINT / PDF)
========================================================= */

function printComplaintReceipt(compNum) {
    const local = JSON.parse(localStorage.getItem("civiccare_complaints") || "[]");
    const comp = local.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase()) || {
        complaint_number: compNum,
        category: selectedCategory,
        city: selectedCity,
        municipality_name: selectedCity,
        address: "Location captured on site",
        status: "submitted",
        priority: selectedPriority || "normal",
        created_at: new Date().toISOString()
    };

    const modal = document.getElementById("receiptModal");
    const printArea = document.getElementById("receiptPrintableArea");
    if (!modal || !printArea) return;

    printArea.innerHTML = generateReceiptHTML(comp);
    modal.classList.remove("hidden");
}

function closeReceiptModal() {
    const modal = document.getElementById("receiptModal");
    if (modal) modal.classList.add("hidden");
}

function printReceiptDirectly() {
    window.print();
}

function generateReceiptHTML(c) {
    const sla = getSLAInfo(c);
    const dateFormatted = formatDateTime(c.created_at);
    const deadlineFormatted = formatDateTime(c.sla_deadline || (c.created_at ? new Date(Date.parse(c.created_at) + (c.sla_hours || 48) * 3600000).toISOString() : null));

    return `
        <div class="official-receipt-sheet" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.5;">
            
            <div style="border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 38px;">🏛️</div>
                    <div>
                        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 800; color: #475569;">
                            GOVERNMENT OF MAHARASHTRA • URBAN DEVELOPMENT DEPT
                        </div>
                        <h2 style="margin: 2px 0 0; font-size: 19px; color: #0f172a; font-weight: 900;">
                            ${escapeHTML(c.municipality_name || c.city || "Nagar Parishad")}
                        </h2>
                        <div style="font-size: 12px; color: #2563eb; font-weight: 700;">
                            CIVIC GRIEVANCE REDRESSAL CELL (CIVICCARE PORTAL)
                        </div>
                    </div>
                </div>
                <div style="text-align: right;">
                    <span style="display: inline-block; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 800; color: #334155;">
                        ACK-RECEIPT
                    </span>
                    <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Date: ${new Date().toLocaleDateString("en-IN")}</div>
                </div>
            </div>

            <div style="text-align: center; margin-bottom: 16px; background: #f8fafc; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
                <strong style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; color: #0f172a;">
                    Official Citizen Grievance Acknowledgment Slip
                </strong>
            </div>

            <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px;">
                <tbody>
                    <tr style="border-bottom: 1px solid #e2e8f0;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569; width: 35%;">Complaint Reference ID</td>
                        <td style="padding: 7px 10px; font-weight: 900; color: #0f172a; font-family: monospace; font-size: 15px; letter-spacing: 0.8px;">${escapeHTML(c.complaint_number)}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0; background: #fafafa;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Filing Date & Time</td>
                        <td style="padding: 7px 10px; font-weight: 600; color: #0f172a;">${dateFormatted}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Citizen Name / Contact</td>
                        <td style="padding: 7px 10px; font-weight: 600; color: #0f172a;">
                            ${escapeHTML(c.is_anonymous ? 'Anonymous Citizen (Identity Protected)' : (c.citizen_name || 'Citizen'))}
                        </td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0; background: #fafafa;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Problem Category</td>
                        <td style="padding: 7px 10px; font-weight: 700; color: #0f172a;">${emojiMap[c.category] || "📢"} ${escapeHTML(c.category)}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Assigned Vibhag (Dept)</td>
                        <td style="padding: 7px 10px; font-weight: 800; color: #4f46e5;">${escapeHTML(c.ai_domain || domainMap[c.category] || "Municipal Services")}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0; background: #fafafa;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Urgency / SLA Target</td>
                        <td style="padding: 7px 10px; font-weight: 700;">
                            <span style="color: ${c.priority === 'urgent' ? '#dc2626' : c.priority === 'high' ? '#d97706' : '#16a34a'}; font-weight: 800;">
                                ${(c.priority || 'normal').toUpperCase()} PRIORITY (${c.sla_hours || 48} Hours SLA)
                            </span>
                        </td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Target Resolution Deadline</td>
                        <td style="padding: 7px 10px; font-weight: 700; color: #0f172a;">${deadlineFormatted}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0; background: #fafafa;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Problem Location</td>
                        <td style="padding: 7px 10px; font-weight: 600; color: #0f172a;">${escapeHTML(c.address || c.city || "On-site")}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e2e8f0;">
                        <td style="padding: 7px 10px; font-weight: 700; color: #475569;">Current Redressal Status</td>
                        <td style="padding: 7px 10px; font-weight: 900; color: #059669; text-transform: uppercase;">
                            ${escapeHTML((c.status || 'submitted').replace('_', ' '))}
                        </td>
                    </tr>
                </tbody>
            </table>

            <div style="margin-bottom: 16px; padding: 10px 14px; border-radius: 8px; background: #f8fafc; border: 1px solid #cbd5e1; font-size: 12.5px;">
                <strong style="color: #334155; display: block; margin-bottom: 4px;">Registered Problem Description:</strong>
                <span style="color: #475569;">${escapeHTML(c.description || "N/A")}</span>
            </div>

            <div style="border-top: 1.5px dashed #cbd5e1; padding-top: 14px; display: flex; justify-content: space-between; align-items: flex-end; margin-top: 10px;">
                <div>
                    <div style="font-family: monospace; font-size: 11px; letter-spacing: 2px; color: #475569; background: #e2e8f0; padding: 3px 6px; display: inline-block; border-radius: 4px;">
                        ||||| | |||| ||||| || |||||| | ||||||
                    </div>
                    <div style="font-size: 10.5px; color: #64748b; margin-top: 4px;">
                        Tracking QR Verification: <strong>civiccare.onrender.com/track/${escapeHTML(c.complaint_number)}</strong>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="display: inline-block; border: 1.5px solid #059669; color: #059669; font-size: 10px; font-weight: 900; padding: 4px 8px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                        ✓ Officially Verified
                    </div>
                    <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Computer generated receipt • No physical signature required</div>
                </div>
            </div>

        </div>
    `;
}

// Live SLA countdown & escalation auto-refresh (every 60 seconds)
setInterval(() => {
    const dash = document.getElementById("dashboardView");
    if (!dash || dash.classList.contains("hidden")) return;
    if (currentUser?.role === "admin") loadAdminDashboard();
    else if (currentUser?.role === "worker") loadWorkerDashboard();
    else if (currentUser?.role === "chief") loadChiefDashboard();
    else if (currentUser?.role === "adhyaksh") loadAdhyakshDashboard();
    else loadCitizenDashboard();
}, 60000);
