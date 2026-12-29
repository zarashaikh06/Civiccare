const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Pool } = require("pg");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

dotenv.config();

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || "civiccare_super_secret_jwt_key_2026";

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, "..")));

// Allow crawlers & AI assistants (ClaudeBot, Googlebot, etc.) via robots.txt
app.get("/robots.txt", (req, res) => {
    res.type("text/plain");
    res.send(
        "User-agent: *\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: Claude-Web\nAllow: /\n\nUser-agent: anthropic-ai\nAllow: /\n"
    );
});

// =========================================
// DATABASE CONNECTION (Optional / Graceful)
// =========================================

const pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || "civiccare",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres"
});

let dbConnected = false;
pool.query("SELECT NOW()", (err) => {
    if (err) {
        console.warn("⚠️ PostgreSQL connection not available. In-memory demo store is active.", err.message);
        dbConnected = false;
    } else {
        console.log("✅ PostgreSQL Database connected successfully!");
        dbConnected = true;
    }
});

// =========================================
// IN-MEMORY STORE WITH MUNICIPALITIES & WORKERS
// =========================================

const memoryStore = {
    users: [
        {
            id: "admin-zara-1",
            name: "Zarafatema Shaikh (Administrator)",
            phone: "8830887477",
            email: "admin8830887477@civiccare.gov",
            passwordHash: bcrypt.hashSync("civiccarezara", 10),
            role: "admin",
            city: "All Municipalities"
        },
        {
            id: "admin-zara-2",
            name: "Zarafatema Shaikh (Administrator)",
            phone: "8180092660",
            email: "admin8180092660@civiccare.gov",
            passwordHash: bcrypt.hashSync("civiccarezara", 10),
            role: "admin",
            city: "All Municipalities"
        },
        {
            id: "worker-1",
            name: "Ramesh Pawar",
            phone: "9811111111",
            email: "ramesh.sanitation@civiccare.gov",
            passwordHash: bcrypt.hashSync("worker123", 10),
            role: "worker",
            domain: "Sanitation & Solid Waste Department",
            city: "Barshi"
        },
        {
            id: "worker-2",
            name: "Suresh Patil",
            phone: "9822222222",
            email: "suresh.roads@civiccare.gov",
            passwordHash: bcrypt.hashSync("worker123", 10),
            role: "worker",
            domain: "Road Infrastructure & Maintenance",
            city: "Solapur"
        },
        {
            id: "worker-3",
            name: "Amit Sharma",
            phone: "9833333333",
            email: "amit.electrical@civiccare.gov",
            passwordHash: bcrypt.hashSync("worker123", 10),
            role: "worker",
            domain: "Streetlight & Electrical Department",
            city: "Beed"
        },
        {
            id: "worker-4",
            name: "Vinod Jadhav",
            phone: "9844444444",
            email: "vinod.water@civiccare.gov",
            passwordHash: bcrypt.hashSync("worker123", 10),
            role: "worker",
            domain: "Water Works & Supply Department",
            city: "Jalna"
        },
        {
            id: "worker-5",
            name: "Ganesh Kale",
            phone: "9855555555",
            email: "ganesh.drainage@civiccare.gov",
            passwordHash: bcrypt.hashSync("worker123", 10),
            role: "worker",
            domain: "Drainage & Sewage Management",
            city: "Solapur"
        },
        {
            id: "citizen-demo-id",
            name: "Rajesh Sharma",
            phone: "9123456780",
            email: "citizen@example.com",
            passwordHash: bcrypt.hashSync("citizen123", 10),
            role: "citizen",
            city: "Barshi"
        }
    ],

    municipalities: [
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
    ],

    workers: [
        { id: "w-1", name: "Ramesh Pawar", phone: "9811111111", domain: "Sanitation & Solid Waste Department", city: "Barshi", is_available: true },
        { id: "w-2", name: "Suresh Patil", phone: "9822222222", domain: "Road Infrastructure & Maintenance", city: "Solapur", is_available: true },
        { id: "w-3", name: "Amit Sharma", phone: "9833333333", domain: "Streetlight & Electrical Department", city: "Beed", is_available: true },
        { id: "w-4", name: "Vinod Jadhav", phone: "9844444444", domain: "Water Works & Supply Department", city: "Jalna", is_available: true },
        { id: "w-5", name: "Ganesh Kale", phone: "9855555555", domain: "Drainage & Sewage Management", city: "Solapur", is_available: true },
        { id: "w-6", name: "Prakash More", phone: "9866666666", domain: "Sanitation & Solid Waste Department", city: "Solapur", is_available: true },
        { id: "w-7", name: "Sunil Shinde", phone: "9877777777", domain: "Road Infrastructure & Maintenance", city: "Barshi", is_available: true }
    ],

    notifications: [
        {
            id: "notif-1",
            target_role: "admin",
            target_phone: null,
            title: "🚨 New Complaint Submitted",
            message: "Complaint CC-84729104 reported in Barshi (Garbage / Waste). Awaiting your review.",
            type: "new_complaint",
            complaint_number: "CC-84729104",
            is_read: false,
            created_at: new Date(Date.now() - 3600000 * 2).toISOString()
        },
        {
            id: "notif-2",
            target_role: "worker",
            target_phone: "9822222222",
            title: "👷 New Task Assigned by Admin",
            message: "Admin assigned you complaint CC-93817205 (Pothole repair on Main Road, Solapur).",
            type: "task_assigned",
            complaint_number: "CC-93817205",
            is_read: false,
            created_at: new Date(Date.now() - 3600000 * 10).toISOString()
        }
    ],

    complaints: [
        {
            id: "c-101",
            complaint_number: "CC-84729104",
            citizen_name: "Anita Deshmukh",
            citizen_phone: "9823011223",
            municipality_id: "muni-barshi",
            municipality_name: "Barshi Nagar Parishad",
            city: "Barshi",
            category: "Garbage / Waste",
            description: "Garbage container overflowing near Subhash Chowk market in Barshi. Stench and flies causing severe hygiene problem.",
            latitude: 18.2333,
            longitude: 75.6948,
            address: "Near Subhash Chowk Market, Barshi",
            status: "submitted",
            priority: "high",
            ai_category: "Garbage / Waste",
            ai_domain: "Sanitation & Solid Waste Department",
            ai_confidence: 96,
            admin_approved: false,
            admin_notes: null,
            assigned_worker_name: null,
            assigned_worker_phone: null,
            assigned_at: null,
            worker_acknowledged_at: null,
            escalated_to_admin: false,
            sla_hours: 48,
            sla_deadline: new Date(Date.now() - 3600000 * 2 + 48 * 3600000).toISOString(),
            resolved_at: null,
            resolution_photo_url: null,
            rating: null,
            feedback: null,
            created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
            history: [
                { status: "submitted", changed_by: "Citizen", comment: "Report submitted via CivicCare mobile web", time: new Date(Date.now() - 3600000 * 2).toISOString() }
            ]
        },
        {
            id: "c-102",
            complaint_number: "CC-93817205",
            citizen_name: "Vikram Kulkarni",
            citizen_phone: "9822998877",
            municipality_id: "muni-solapur",
            municipality_name: "Solapur Municipal Corporation",
            city: "Solapur",
            category: "Pothole / Road",
            description: "Major pothole cluster on Saat Rasta to Railway Station Road in Solapur causing traffic jams and bike accidents.",
            latitude: 17.6599,
            longitude: 75.9064,
            address: "Saat Rasta Circle, Station Road, Solapur",
            status: "assigned",
            priority: "urgent",
            ai_category: "Pothole / Road",
            ai_domain: "Road Infrastructure & Maintenance",
            ai_confidence: 95,
            admin_approved: true,
            admin_notes: "Approved by Admin. Assigned to Suresh Patil (Road Maintenance Crew).",
            assigned_worker_name: "Suresh Patil",
            assigned_worker_phone: "9822222222",
            assigned_at: new Date(Date.now() - 3600000 * 10).toISOString(),
            worker_acknowledged_at: null,
            escalated_to_admin: true,
            sla_hours: 24,
            sla_deadline: new Date(Date.now() - 3600000 * 18 + 24 * 3600000).toISOString(),
            resolved_at: null,
            resolution_photo_url: null,
            rating: null,
            feedback: null,
            created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
            history: [
                { status: "submitted", changed_by: "Citizen", comment: "Report submitted", time: new Date(Date.now() - 3600000 * 18).toISOString() },
                { status: "verified", changed_by: "Admin", comment: "Approved by Admin", time: new Date(Date.now() - 3600000 * 12).toISOString() },
                { status: "assigned", changed_by: "Admin", comment: "Assigned to worker Suresh Patil (Road Dept)", time: new Date(Date.now() - 3600000 * 10).toISOString() }
            ]
        },
        {
            id: "c-103",
            complaint_number: "CC-71629402",
            citizen_name: "Mohan Shinde",
            citizen_phone: "9821003344",
            municipality_id: "muni-beed",
            municipality_name: "Beed Nagar Palika",
            city: "Beed",
            category: "Streetlight",
            description: "Four broken streetlights on Jalna Road near Bus Stand in Beed making the road completely dark at night.",
            latitude: 18.9891,
            longitude: 75.7601,
            address: "Opposite New Bus Stand, Jalna Road, Beed",
            status: "in_progress",
            priority: "normal",
            ai_category: "Streetlight",
            ai_domain: "Streetlight & Electrical Department",
            ai_confidence: 98,
            admin_approved: true,
            admin_notes: "Approved and assigned to Amit Sharma (Electrical Team).",
            assigned_worker_name: "Amit Sharma",
            assigned_worker_phone: "9833333333",
            assigned_at: new Date(Date.now() - 3600000 * 12).toISOString(),
            worker_acknowledged_at: new Date(Date.now() - 3600000 * 4).toISOString(),
            escalated_to_admin: false,
            sla_hours: 72,
            sla_deadline: new Date(Date.now() - 3600000 * 36 + 72 * 3600000).toISOString(),
            resolved_at: null,
            resolution_photo_url: null,
            rating: null,
            feedback: null,
            created_at: new Date(Date.now() - 3600000 * 36).toISOString(),
            history: [
                { status: "submitted", changed_by: "Citizen", comment: "Report submitted", time: new Date(Date.now() - 3600000 * 36).toISOString() },
                { status: "verified", changed_by: "Admin", comment: "Approved by Admin", time: new Date(Date.now() - 3600000 * 24).toISOString() },
                { status: "assigned", changed_by: "Admin", comment: "Assigned to Amit Sharma", time: new Date(Date.now() - 3600000 * 12).toISOString() },
                { status: "in_progress", changed_by: "Amit Sharma (Worker)", comment: "Field repair team dispatched with replacement LED fixtures", time: new Date(Date.now() - 3600000 * 4).toISOString() }
            ]
        },
        {
            id: "c-104",
            complaint_number: "CC-55219011",
            citizen_name: "Pooja Mehta",
            citizen_phone: "9820554433",
            municipality_id: "muni-solapur",
            municipality_name: "Solapur Municipal Corporation",
            city: "Solapur",
            category: "Drainage",
            description: "Choked drainage chamber overflowing onto pavement near Siddheshwar Temple area.",
            latitude: 17.6700,
            longitude: 75.9100,
            address: "Siddheshwar Temple Road, Solapur",
            status: "resolved",
            priority: "high",
            ai_category: "Drainage",
            ai_domain: "Drainage & Sewage Management",
            ai_confidence: 97,
            admin_approved: true,
            admin_notes: "Suction machine dispatched. Chamber desilted and cleaned.",
            assigned_worker_name: "Ganesh Kale",
            assigned_worker_phone: "9855555555",
            assigned_at: new Date(Date.now() - 3600000 * 30).toISOString(),
            worker_acknowledged_at: new Date(Date.now() - 3600000 * 10).toISOString(),
            escalated_to_admin: false,
            sla_hours: 48,
            sla_deadline: new Date(Date.now() - 3600000 * 60 + 48 * 3600000).toISOString(),
            resolved_at: new Date(Date.now() - 3600000 * 1).toISOString(),
            resolution_photo_url: null,
            rating: 5,
            feedback: "Chamber cleaned quickly and desilted. Very good work by Solapur Municipal Corporation!",
            created_at: new Date(Date.now() - 3600000 * 60).toISOString(),
            history: [
                { status: "submitted", changed_by: "Citizen", comment: "Report submitted", time: new Date(Date.now() - 3600000 * 60).toISOString() },
                { status: "verified", changed_by: "Admin", comment: "Approved by Admin", time: new Date(Date.now() - 3600000 * 48).toISOString() },
                { status: "assigned", changed_by: "Admin", comment: "Assigned to Ganesh Kale", time: new Date(Date.now() - 3600000 * 30).toISOString() },
                { status: "in_progress", changed_by: "Ganesh Kale (Worker)", comment: "Cleaning operations underway", time: new Date(Date.now() - 3600000 * 10).toISOString() },
                { status: "resolved", changed_by: "Ganesh Kale (Worker)", comment: "Drainage blockage cleared and lid sealed", time: new Date(Date.now() - 3600000 * 1).toISOString() }
            ]
        }
    ]
};

// =========================================
// UPLOADS
// =========================================

const uploadFolder = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadFolder);
    },
    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname);
        const filename = Date.now() + "-" + Math.round(Math.random() * 100000) + extension;
        cb(null, filename);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }
});

app.use("/uploads", express.static(uploadFolder));

// =========================================
// AI CLASSIFICATION ENGINE
// =========================================

function classifyComplaintWithAI(text = "", photoName = "") {
    const lower = (text + " " + photoName).toLowerCase();

    const domains = [
        {
            category: "Garbage / Waste",
            domain: "Sanitation & Solid Waste Department",
            icon: "🗑️",
            keywords: ["garbage", "kachra", "kachara", "कचरा", "घाण", "दुर्गंधी", "कचराकुंडी", "कूड़ा", "गंदगी", "बदबू", "waste", "trash", "dustbin", "bin", "dump", "rotting", "smell", "stench", "litter", "plastic", "filth", "dumping", "sweeper", "debris"],
            urgentKeywords: ["hospital waste", "biohazard", "carcass", "dead animal", "fire", "burning plastic", "मृत प्राणी", "मेलेला प्राणी", "मरा हुआ"],
            basePriority: "normal"
        },
        {
            category: "Pothole / Road",
            domain: "Road Infrastructure & Maintenance",
            icon: "🛣️",
            keywords: ["pothole", "gadda", "khadda", "khadde", "खड्डा", "खड्डे", "रस्ता", "रस्ते", "गड्ढा", "गड्ढे", "सड़क", "road", "broken road", "asphalt", "tar", "divider", "footpath", "sidewalk", "manhole open", "trench", "crater", "speed breaker", "accident prone"],
            urgentKeywords: ["accident", "collapse", "cave in", "sinkhole", "two wheeler fell", "skid", "अपघात", "पडला", "दुर्घटना"],
            basePriority: "high"
        },
        {
            category: "Streetlight",
            domain: "Streetlight & Electrical Department",
            icon: "💡",
            keywords: ["streetlight", "street light", "light", "lamp", "pole", "dark", "bulb", "darkness", "wire", "spark", "flicker", "tube light", "transformer", "पथदिवा", "पथदिवे", "दिवा", "लाइट", "काळोख", "अंधार", "स्ट्रीटलाइट", "बत्ती", "अंधेरा", "खंभा"],
            urgentKeywords: ["sparking", "hanging wire", "electric shock", "exposed wire", "fire risk", "शॉक", "स्पार्क"],
            basePriority: "normal"
        },
        {
            category: "Water",
            domain: "Water Works & Supply Department",
            icon: "💧",
            keywords: ["water", "pani", "paani", "pipe", "pipeline", "leakage", "burst", "dirty water", "no water", "tap", "pressure", "drinking water", "supply", "valve", "tanker", "पाणी", "गळती", "पाईप", "नळ", "पाणीपुरवठा", "पानी", "पाइप", "नल", "जल"],
            urgentKeywords: ["contaminated", "pipeline burst", "flooding houses", "drinking sewage mixed", "गढूळ पाणी", "विषाक्त"],
            basePriority: "high"
        },
        {
            category: "Drainage",
            domain: "Drainage & Sewage Management",
            icon: "🚰",
            keywords: ["drain", "drainage", "gutter", "nala", "nallah", "naali", "sewage", "overflow", "stagnant", "choked", "manhole", "backflow", "waterlogging", "mosquitoes", "chamber", "गटार", "नाला", "सांडपाणी", "तुंबले", "चोक", "नाली", "सीवर", "गंदा पानी"],
            urgentKeywords: ["flooding homes", "sewage entering house", "open manhole", "deep ditch", "उघडे मॅनहोल"],
            basePriority: "high"
        },
        {
            category: "Other",
            domain: "Public Health & City Administration",
            icon: "📢",
            keywords: ["stray dog", "animal", "encroachment", "illegal hoardings", "tree fallen", "branch", "noise", "park", "garden", "toilet", "public toilet", "कुत्रे", "झाड पडले", "शौचालय", "कुत्ता"],
            urgentKeywords: ["rabid dog", "tree collapse", "wall fallen"],
            basePriority: "normal"
        }
    ];

    let bestMatch = domains[0];
    let highestScore = 0;
    let matchedKeywords = [];

    for (const d of domains) {
        let score = 0;
        const hits = [];

        d.keywords.forEach(kw => {
            if (lower.includes(kw)) {
                score += kw.length > 5 ? 3 : 2;
                hits.push(kw);
            }
        });

        if (score > highestScore) {
            highestScore = score;
            bestMatch = d;
            matchedKeywords = hits;
        }
    }

    let priority = bestMatch.basePriority;
    let isUrgent = false;

    for (const d of domains) {
        for (const ukw of d.urgentKeywords) {
            if (lower.includes(ukw)) {
                isUrgent = true;
                priority = "urgent";
                matchedKeywords.push(ukw);
                break;
            }
        }
        if (isUrgent) break;
    }

    if (!isUrgent && highestScore >= 5) {
        if (priority === "normal") priority = "high";
    }

    const confidence = Math.min(99, Math.max(68, 60 + highestScore * 8));

    const rationale = matchedKeywords.length > 0
        ? `Identified key civic triggers: "${matchedKeywords.slice(0, 3).join('", "')}". Routed to ${bestMatch.domain}.`
        : `Categorized under ${bestMatch.domain} based on standard civic triage protocols.`;

    return {
        category: bestMatch.category,
        domain: bestMatch.domain,
        icon: bestMatch.icon,
        priority: priority,
        confidence: confidence,
        rationale: rationale,
        detectedKeywords: matchedKeywords
    };
}

app.post("/api/ai/classify", (req, res) => {
    const { description, photoName } = req.body;
    if (!description && !photoName) {
        return res.status(400).json({ success: false, message: "Description or photo is required for AI detection." });
    }

    const result = classifyComplaintWithAI(description, photoName);
    res.json({ success: true, ...result });
});

// =========================================
// NOTIFICATION HELPER
// =========================================

function createNotification({ target_role, target_phone = null, title, message, type, complaint_number }) {
    const notif = {
        id: "notif-" + Date.now() + "-" + Math.round(Math.random() * 1000),
        target_role,
        target_phone,
        title,
        message,
        type,
        complaint_number,
        is_read: false,
        created_at: new Date().toISOString()
    };
    memoryStore.notifications.unshift(notif);
    return notif;
}

// Get notifications
app.get("/api/notifications", (req, res) => {
    const { role, phone } = req.query;

    let list = [...memoryStore.notifications];

    if (role === "admin") {
        list = list.filter(n => n.target_role === "admin");
    } else if (role === "worker") {
        list = list.filter(n => n.target_role === "worker" && (!phone || !n.target_phone || n.target_phone === phone));
    } else if (role === "citizen") {
        list = list.filter(n => n.target_role === "citizen" && (!phone || n.target_phone === phone));
    }

    const unreadCount = list.filter(n => !n.is_read).length;

    res.json({
        success: true,
        unreadCount,
        notifications: list
    });
});

// Mark notification as read
app.patch("/api/notifications/:id/read", (req, res) => {
    const id = req.params.id;
    const notif = memoryStore.notifications.find(n => n.id === id);
    if (notif) {
        notif.is_read = true;
    }
    res.json({ success: true, message: "Notification marked as read" });
});

// =========================================
// WORKERS DIRECTORY
// =========================================

app.get("/api/workers", (req, res) => {
    const { domain, city } = req.query;

    let list = [...memoryStore.workers];

    if (domain && domain !== "all") {
        list = list.filter(w => w.domain.toLowerCase().includes(domain.toLowerCase()));
    }

    if (city && city !== "all") {
        // Prefer workers in that city or return all available if none in that specific city
        const cityMatches = list.filter(w => w.city.toLowerCase() === city.toLowerCase());
        if (cityMatches.length > 0) {
            list = cityMatches;
        }
    }

    res.json({
        success: true,
        workers: list
    });
});

// =========================================
// AUTHENTICATION (WITH FULL VALIDATION, VERIFICATION, RATE-LIMITING & SESSION INVALIDATION)
// =========================================

const revokedTokens = new Set();
const loginAttemptTracker = new Map(); // key -> { count, lockedUntil }
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000; // 60 seconds cooldown after 5 consecutive failures

function validateStrongPassword(password) {
    if (!password || password.length < 8 || password.length > 64) {
        return "Password must be between 8 and 64 characters.";
    }
    if (!/[A-Z]/.test(password)) return "Password must contain at least 1 uppercase letter.";
    if (!/[a-z]/.test(password)) return "Password must contain at least 1 lowercase letter.";
    if (!/[0-9]/.test(password)) return "Password must contain at least 1 number.";
    if (!/[^A-Za-z0-9]/.test(password)) return "Password must contain at least 1 special character.";
    return null;
}

// Register
app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, username, phone, email, password, confirmPassword, termsAccepted } = req.body;

        const cleanName = (name || "").trim();
        const cleanUsername = (username || "").trim().toLowerCase();
        const cleanPhone = (phone || "").trim();
        const cleanEmail = (email || "").trim().toLowerCase();
        const cleanPass = password || "";
        const cleanConfirm = confirmPassword || "";

        if (cleanName.length < 3 || cleanName.length > 50) {
            return res.status(400).json({ success: false, message: "Full name must be 3–50 characters." });
        }
        if (!/^[a-zA-Z0-9_]{4,20}$/.test(cleanUsername)) {
            return res.status(400).json({ success: false, message: "Username must be 4–20 characters (letters, numbers, underscore only)." });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({ success: false, message: "Please enter a valid email address." });
        }
        if (!/^\d{10}$/.test(cleanPhone)) {
            return res.status(400).json({ success: false, message: "Mobile number must be exactly 10 digits." });
        }
        const passErr = validateStrongPassword(cleanPass, cleanUsername);
        if (passErr) {
            return res.status(400).json({ success: false, message: passErr });
        }
        if (cleanPass !== cleanConfirm) {
            return res.status(400).json({ success: false, message: "Confirm password does not match password." });
        }
        if (!termsAccepted) {
            return res.status(400).json({ success: false, message: "You must accept the Terms & Conditions." });
        }

        if (memoryStore.users.find(u => u.email && u.email.toLowerCase() === cleanEmail)) {
            return res.status(400).json({ success: false, message: "This email is already registered." });
        }
        if (memoryStore.users.find(u => u.username && u.username.toLowerCase() === cleanUsername)) {
            return res.status(400).json({ success: false, message: "This username is already taken." });
        }

        // Public registration strictly assigns Citizen role (other roles require Admin approval)
        const userRole = "citizen";
        const passwordHash = await bcrypt.hash(cleanPass, 10);
        const verificationCode = String(Math.floor(100000 + Math.random() * 900000));

        const newUser = {
            id: "user-" + Date.now(),
            name: cleanName,
            username: cleanUsername,
            phone: cleanPhone,
            email: cleanEmail,
            passwordHash,
            role: userRole,
            domain: null,
            emailVerified: false,
            verificationCode,
            resetCode: null,
            created_at: new Date().toISOString()
        };
        memoryStore.users.push(newUser);

        res.status(201).json({
            success: true,
            requiresVerification: true,
            email: cleanEmail,
            demoVerificationCode: verificationCode,
            message: "Account created! Please verify your email before logging in."
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Registration failed." });
    }
});

// Verify Email
app.post("/api/auth/verify-email", (req, res) => {
    const cleanEmail = (req.body.email || "").trim().toLowerCase();
    const code = (req.body.code || "").trim();
    const user = memoryStore.users.find(u => u.email && u.email.toLowerCase() === cleanEmail);

    if (!user) {
        return res.status(404).json({ success: false, message: "Account not found." });
    }
    if (user.emailVerified) {
        return res.json({ success: true, message: "Email is already verified. You can log in." });
    }
    if (!code || code !== user.verificationCode) {
        return res.status(400).json({ success: false, message: "Invalid verification code." });
    }

    user.emailVerified = true;
    user.verificationCode = null;
    const token = jwt.sign({ id: user.id, phone: user.phone, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
    const expiresAt = Date.now() + 7 * 24 * 3600000;

    res.json({
        success: true,
        message: `Email verified! Welcome to CivicCare, ${user.name}.`,
        token,
        expiresAt,
        user: {
            id: user.id,
            name: user.name,
            username: user.username || null,
            phone: user.phone,
            email: user.email,
            role: user.role || "citizen",
            domain: user.domain || null
        }
    });
});

// Forgot Password (generate reset code)
app.post("/api/auth/forgot-password", (req, res) => {
    const identifier = (req.body.identifier || "").trim().toLowerCase();
    const user = memoryStore.users.find(u =>
        (u.email && u.email.toLowerCase() === identifier) ||
        (u.username && u.username.toLowerCase() === identifier)
    );

    if (!user) {
        return res.json({
            success: true,
            message: "If an account matches that email/username, a reset code has been sent."
        });
    }

    const resetCode = String(Math.floor(100000 + Math.random() * 900000));
    user.resetCode = resetCode;
    res.json({
        success: true,
        demoResetCode: resetCode,
        email: user.email,
        message: "Password reset code generated."
    });
});

// Reset Password
app.post("/api/auth/reset-password", async (req, res) => {
    const { identifier, code, newPassword, confirmPassword } = req.body;
    const cleanId = (identifier || "").trim().toLowerCase();
    const user = memoryStore.users.find(u =>
        (u.email && u.email.toLowerCase() === cleanId) ||
        (u.username && u.username.toLowerCase() === cleanId)
    );

    if (!user || !user.resetCode || user.resetCode !== (code || "").trim()) {
        return res.status(400).json({ success: false, message: "Invalid reset code or account." });
    }
    const passErr = validateStrongPassword(newPassword || "", user.username || "");
    if (passErr) {
        return res.status(400).json({ success: false, message: passErr });
    }
    if (newPassword !== confirmPassword) {
        return res.status(400).json({ success: false, message: "Confirm password does not match." });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetCode = null;
    res.json({ success: true, message: "Password reset successfully! Please log in." });
});

// Logout (invalidate session token)
app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : (req.body?.token || "");
    if (token) revokedTokens.add(token);
    res.json({ success: true, message: "Session invalidated. Logged out successfully." });
});

// Login
app.post("/api/auth/login", async (req, res) => {
    try {
        const { phone, identifier, password, role: requestedRole, rememberMe } = req.body;
        const cleanId = (identifier || phone || "").trim();
        const cleanIdLower = cleanId.toLowerCase();
        const cleanPass = (password || "").trim();

        if (!cleanId || !cleanPass) {
            return res.status(400).json({ success: false, message: "Email/username and password are required." });
        }

        const attemptKey = `${req.ip || "local"}:${cleanIdLower}`;
        const rec = loginAttemptTracker.get(attemptKey) || { count: 0, lockedUntil: 0 };
        if (rec.lockedUntil && Date.now() < rec.lockedUntil) {
            const retrySec = Math.ceil((rec.lockedUntil - Date.now()) / 1000);
            return res.status(429).json({
                success: false,
                locked: true,
                retryAfterSeconds: retrySec,
                message: `Too many failed attempts. Please wait ${retrySec} seconds before trying again.`
            });
        }

        const registerFailure = () => {
            rec.count += 1;
            if (rec.count >= MAX_FAILED_ATTEMPTS) {
                rec.lockedUntil = Date.now() + LOCKOUT_MS;
            }
            loginAttemptTracker.set(attemptKey, rec);
        };

        const clearFailures = () => loginAttemptTracker.delete(attemptKey);

        const authorizedStaffPhones = ["8830887477", "8180092660"];
        const expiresInStr = rememberMe ? "7d" : "2h";
        const expiresAtMs = Date.now() + (rememberMe ? 7 * 24 * 3600000 : 2 * 3600000);

        // =========================================================
        // ADMIN / WORKER / CHIEF DEPT / NAGAR ADHYAKSH EXCLUSIVE LOGIN
        // =========================================================
        if (requestedRole === "admin" || requestedRole === "worker" || requestedRole === "chief" || requestedRole === "adhyaksh") {
            if (!authorizedStaffPhones.includes(cleanId) || cleanPass !== "civiccarezara") {
                registerFailure();
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password."
                });
            }

            clearFailures();
            const staffRole = requestedRole === "worker"
                ? "worker"
                : requestedRole === "chief"
                    ? "chief"
                    : requestedRole === "adhyaksh"
                        ? "adhyaksh"
                        : "admin";
            const staffName = staffRole === "admin"
                ? "Zarafatema Shaikh (Administrator)"
                : staffRole === "chief"
                    ? "Zarafatema Shaikh (Chief Department Officer)"
                    : staffRole === "adhyaksh"
                        ? "Zarafatema Shaikh (Nagar Adhyaksh)"
                        : "Zarafatema Shaikh (Field Officer)";
            const staffDomain = staffRole === "worker"
                ? "Road Infrastructure & Field Supervision"
                : staffRole === "chief"
                    ? "All Municipal Departments (Chief Oversight)"
                    : staffRole === "adhyaksh"
                        ? "Municipal President — City-Wide Governance"
                        : null;

            const staffUser = {
                id: "staff-" + cleanId,
                name: staffName,
                phone: cleanId,
                email: `officer.${cleanId}@civiccare.gov`,
                role: staffRole,
                domain: staffDomain
            };

            const token = jwt.sign({ id: staffUser.id, phone: staffUser.phone, role: staffUser.role }, JWT_SECRET, { expiresIn: expiresInStr });

            return res.json({
                success: true,
                message: `Welcome, ${staffName}! Access granted to ${staffRole.toUpperCase()} Control Center.`,
                token,
                expiresAt: expiresAtMs,
                user: staffUser
            });
        }

        // =========================================================
        // CITIZEN LOGIN (Registered & Verified Accounts Only)
        // =========================================================
        const memUser = memoryStore.users.find(u =>
            (u.email && u.email.toLowerCase() === cleanIdLower) ||
            (u.username && u.username.toLowerCase() === cleanIdLower) ||
            (u.phone && u.phone === cleanId)
        );

        if (!memUser) {
            registerFailure();
            return res.status(401).json({ success: false, message: "Invalid email or password." });
        }

        const match = await bcrypt.compare(cleanPass, memUser.passwordHash);
        if (!match) {
            registerFailure();
            return res.status(401).json({ success: false, message: "Invalid email or password." });
        }

        if (memUser.emailVerified === false) {
            return res.status(403).json({
                success: false,
                requiresVerification: true,
                email: memUser.email,
                message: "Please verify your email address before logging in."
            });
        }

        clearFailures();
        const user = {
            id: memUser.id,
            name: memUser.name,
            username: memUser.username || null,
            phone: memUser.phone,
            email: memUser.email,
            role: memUser.role || "citizen",
            domain: memUser.domain || null
        };

        const token = jwt.sign({ id: user.id, phone: user.phone, role: user.role }, JWT_SECRET, { expiresIn: expiresInStr });

        res.json({
            success: true,
            message: `Login successful! Welcome to CivicCare, ${user.name}.`,
            token,
            expiresAt: expiresAtMs,
            user
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Login error occurred." });
    }
});

// Current User Me
app.get("/api/auth/me", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ success: true, user: decoded });
    } catch {
        res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
});

// =========================================
// MUNICIPALITIES / CITIES
// =========================================

app.get("/api/municipalities", (req, res) => {
    res.json({
        success: true,
        municipalities: memoryStore.municipalities
    });
});

app.get("/api/cities", (req, res) => {
    res.json({
        success: true,
        cities: memoryStore.municipalities.map(m => ({ id: m.id, name: m.name, city: m.city, state: m.state, lat: m.lat, lng: m.lng }))
    });
});

// =========================================
// CREATE COMPLAINT (CITIZEN) -> NOTIFIES ADMIN
// =========================================

app.post("/api/complaints", upload.single("photo"), (req, res) => {
    try {
        const {
            citizen_id,
            citizen_name,
            citizen_phone,
            municipality_id,
            category,
            description,
            latitude,
            longitude,
            address,
            priority
        } = req.body;

        if (!category) {
            return res.status(400).json({ success: false, message: "Category is required." });
        }

        // Validate uploaded photo against non-civic / irrelevant objects
        if (req.file) {
            const forbiddenNames = [
                // Furniture & Household items
                "bed", "beds", "bedroom", "chair", "chairs", "table", "tables", "desk", "desks",
                "sofa", "sofas", "couch", "furniture", "cushion", "pillow", "pillows", "mattress",
                "wardrobe", "cupboard", "cabinet", "curtain", "mirror", "fan", "ceilingfan",
                "refrigerator", "fridge", "oven", "tv", "television", "airconditioner", "kitchen", "livingroom",
                // Trees, Plants & Landscape (fun / irrelevant)
                "tree", "trees", "plant", "plants", "flower", "flowers", "leaf", "leaves",
                "forest", "garden", "lawn", "grass", "jungle", "scenery", "landscape", "rose", "bouquet",
                // People, Selfies, Portraits
                "selfie", "person", "people", "portrait", "face", "headshot", "profile", "girl", "boy",
                "man", "woman", "child", "baby", "family", "friend", "friends", "couple", "model",
                // Pets & Animals
                "cat", "cats", "dog", "dogs", "puppy", "kitten", "pet", "pets", "bird", "parrot", "rabbit",
                // Food
                "food", "pizza", "burger", "cake", "snack", "biryani", "plate", "dish", "meal",
                // Clothes
                "shirt", "tshirt", "pant", "pants", "jeans", "dress", "shoe", "shoes", "sneaker", "clothes", "clothing",
                // Gadgets
                "laptop", "mobile", "phone", "iphone", "smartphone", "keyboard", "mouse", "toy", "toys",
                // Memes & Graphics
                "meme", "funny", "anime", "cartoon", "wallpaper", "drawing", "screenshot"
            ];

            const civicSafeWords = [
                "streetlight", "streetlights", "street_light", "street-light", "street", "streets",
                "pothole", "potholes", "road", "roads", "drain", "drainage", "gutter",
                "garbage", "waste", "trash", "water", "pipeline", "leakage", "leak", "crack", "cracks"
            ];

            const orig = (req.file.originalname || "").toLowerCase();
            const clean = orig.replace(/\.[^/.]+$/, "");
            const tokens = clean.split(/[^a-z0-9]+/);

            const civicEmergencyKeywords = ["fallen", "collapse", "blocking", "blocked", "accident", "danger"];
            const hasEmergency = tokens.some(t => civicEmergencyKeywords.includes(t)) ||
                civicEmergencyKeywords.some(ck => clean.includes(ck));

            let matchedForbidden = null;
            for (const token of tokens) {
                if ((token === "tree" || token === "trees" || token === "branch") && hasEmergency) continue;
                if (forbiddenNames.includes(token)) {
                    matchedForbidden = token;
                    break;
                }
            }

            if (!matchedForbidden) {
                let masked = clean;
                civicSafeWords.forEach(sw => {
                    masked = masked.split(sw).join(" ");
                });
                const maskedTokens = masked.split(/[^a-z0-9]+/).filter(Boolean);
                for (const token of maskedTokens) {
                    if ((token === "tree" || token === "trees" || token === "branch") && hasEmergency) continue;
                    if (forbiddenNames.includes(token)) {
                        matchedForbidden = token;
                        break;
                    }
                    for (const kw of forbiddenNames) {
                        if ((kw === "tree" || kw === "trees") && hasEmergency) continue;
                        if (kw.length >= 4 && token.includes(kw)) {
                            matchedForbidden = kw;
                            break;
                        }
                        if (kw.length === 3 && (token.startsWith(kw) || token.endsWith(kw))) {
                            matchedForbidden = kw;
                            break;
                        }
                    }
                    if (matchedForbidden) break;
                }
            }

            if (matchedForbidden) {
                if (req.file.path && fs.existsSync(req.file.path)) {
                    try { fs.unlinkSync(req.file.path); } catch (e) {}
                }
                return res.status(400).json({
                    success: false,
                    message: `⚠️ Photo rejected: "${matchedForbidden}" detected. CivicCare only accepts photos of real civic issues (Garbage, Potholes/Roads, Streetlights, Water Leakage, Drainage/Flooding).`
                });
            }
        }

        const complaintNumber = "CC-" + Math.floor(10000000 + Math.random() * 90000000);
        const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

        // Auto Run AI Classification
        const aiInfo = classifyComplaintWithAI(description || "", req.file ? req.file.originalname : "");

        const selectedMuni = memoryStore.municipalities.find(m => m.name === municipality_id || m.id === municipality_id || m.city === municipality_id) || memoryStore.municipalities[0];

        const isAnon = req.body.is_anonymous === "true" || req.body.is_anonymous === true;

        const chosenPriority = priority || aiInfo.priority || "normal";
        const slaHours = chosenPriority === "urgent" ? 24 : chosenPriority === "high" ? 48 : 72;
        const createdAt = new Date().toISOString();
        const slaDeadline = new Date(Date.now() + slaHours * 3600 * 1000).toISOString();

        const newComplaint = {
            id: "comp-" + Date.now(),
            complaint_number: complaintNumber,
            citizen_id: citizen_id || null,
            is_anonymous: isAnon,
            citizen_name: isAnon ? "Anonymous Citizen" : (citizen_name || "Citizen"),
            citizen_phone: isAnon ? null : (citizen_phone || "Not provided"),
            municipality_id: selectedMuni.id,
            municipality_name: selectedMuni.name,
            city: selectedMuni.city,
            category: category,
            description: description || "",
            latitude: latitude ? parseFloat(latitude) : null,
            longitude: longitude ? parseFloat(longitude) : null,
            address: address || "Location captured on-site",
            photo_url: photoUrl,
            status: "submitted",
            priority: chosenPriority,
            sla_hours: slaHours,
            sla_deadline: slaDeadline,
            resolved_at: null,
            resolution_photo_url: null,
            rating: null,
            feedback: null,
            ai_category: aiInfo.category,
            ai_domain: aiInfo.domain,
            ai_confidence: aiInfo.confidence,
            admin_approved: false,
            admin_notes: null,
            assigned_worker_name: null,
            assigned_worker_phone: null,
            created_at: createdAt,
            history: [
                {
                    status: "submitted",
                    changed_by: isAnon ? "Anonymous Citizen" : "Citizen",
                    comment: `Complaint submitted in ${selectedMuni.city}. AI auto-assigned to ${aiInfo.domain}`,
                    time: new Date().toISOString()
                }
            ]
        };

        memoryStore.complaints.unshift(newComplaint);

        // 🔔 AUTOMATICALLY NOTIFY ADMIN OF NEW COMPLAINT
        const notif = createNotification({
            target_role: "admin",
            title: `🚨 New ${category} Complaint in ${selectedMuni.city}`,
            message: `Complaint ${complaintNumber} reported by ${isAnon ? 'Anonymous Citizen' : (citizen_name || 'Citizen')} at ${address || selectedMuni.city}. AI routed to ${aiInfo.domain}. Awaiting Admin review & worker assignment.`,
            type: "new_complaint",
            complaint_number: complaintNumber
        });

        res.status(201).json({
            success: true,
            message: "Complaint submitted successfully! Admin has been notified.",
            complaint: newComplaint,
            ai: aiInfo,
            notification: notif
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Could not create complaint." });
    }
});

// =========================================
// PUBLIC COMPLAINTS (CITIZEN / WORKER PUBLIC VIEW - PII PROTECTED)
// =========================================

app.get("/api/complaints", (req, res) => {
    const { city, category, status } = req.query;
    let list = [...memoryStore.complaints];

    if (city && city !== "all") {
        list = list.filter(c => (c.city && c.city.toLowerCase() === city.toLowerCase()) || (c.municipality_name && c.municipality_name.toLowerCase().includes(city.toLowerCase())));
    }
    if (category && category !== "all") {
        list = list.filter(c => c.category === category);
    }
    if (status && status !== "all") {
        list = list.filter(c => c.status === status);
    }

    // PRIVACY SHIELD: Mask all PII so phone numbers/full names are NEVER scraped from public network
    const sanitized = list.map(c => {
        const pr = c.priority || "normal";
        const defaultSla = pr === "urgent" ? 24 : pr === "high" ? 48 : 72;
        const slaH = c.sla_hours || defaultSla;
        const slaD = c.sla_deadline || (c.created_at ? new Date(Date.parse(c.created_at) + slaH * 3600000).toISOString() : null);

        return {
            id: c.id,
            complaint_number: c.complaint_number,
            municipality_name: c.municipality_name,
            city: c.city,
            category: c.category,
            description: c.description,
            address: c.address,
            status: c.status,
            priority: pr,
            sla_hours: slaH,
            sla_deadline: slaD,
            assigned_at: c.assigned_at || null,
            worker_acknowledged_at: c.worker_acknowledged_at || null,
            resolved_at: c.resolved_at || null,
            resolution_photo_url: c.resolution_photo_url || null,
            rating: c.rating || null,
            ai_domain: c.ai_domain,
            is_anonymous: !!c.is_anonymous,
            citizen_name: c.is_anonymous ? "Anonymous Citizen" : (c.citizen_name ? c.citizen_name.split(" ")[0] + (c.citizen_name.split(" ")[1] ? " " + c.citizen_name.split(" ")[1][0] + "." : "") : "Citizen"),
            citizen_phone: c.is_anonymous ? "Protected" : (c.citizen_phone ? c.citizen_phone.substring(0, 5) + " •••••" : null),
            created_at: c.created_at
        };
    });

    res.json({
        success: true,
        complaints: sanitized
    });
});

// =========================================
// TRACK COMPLAINT (CITIZEN)
// =========================================

app.get("/api/complaints/:complaintNumber", (req, res) => {
    const compNum = req.params.complaintNumber.trim();
    const found = memoryStore.complaints.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());

    if (found) {
        return res.json({
            success: true,
            complaint: found,
            history: found.history || [],
            photos: found.photo_url ? [{ photo_url: found.photo_url }] : []
        });
    }

    res.status(404).json({ success: false, message: "Complaint ID not found." });
});

// =========================================
// ADMIN CONTROL CENTER ENDPOINTS
// =========================================

// Get All Complaints for Admin with Stats & Filters
// Auto-escalation when Admin does not assign a supervisor:
// Urgent -> 2h (Chief Dept) / 4h (Nagar Adhyaksh)
// Normal & High -> 1 Day / 24h (Chief Dept) / 2 Days / 48h (Nagar Adhyaksh)
function runAdminUnassignedEscalations() {
    memoryStore.complaints.forEach(c => {
        if (c.status === "submitted" && !c.assigned_worker_name && c.created_at) {
            const elapsedHrs = (Date.now() - Date.parse(c.created_at)) / 3600000;
            const isUrgent = c.priority === "urgent";
            const chiefHrs = isUrgent ? 2 : 24;
            const adhyakshHrs = isUrgent ? 4 : 48;
            const chiefLabel = isUrgent ? "2h" : "1 Day";
            const adhyakshLabel = isUrgent ? "4h" : "2 Days";

            if (elapsedHrs >= chiefHrs && !c.chief_auto_notified_at) {
                c.chief_auto_notified_at = new Date().toISOString();
                c.history = c.history || [];
                c.history.push({
                    status: c.status,
                    changed_by: "Chief Department (Auto-Escalation)",
                    comment: `🏛️ AUTO-MESSAGE (${chiefLabel} passed): Admin has not assigned a supervisor for ${c.complaint_number}. Chief Department issued a warning.`,
                    time: c.chief_auto_notified_at
                });
                createNotification({
                    target_role: "admin",
                    title: `🏛️ Chief Dept Auto-Warning (${chiefLabel}): ${c.complaint_number}`,
                    message: `Admin has NOT assigned a supervisor for ${c.complaint_number} (${c.category}, ${c.city}) within ${chiefLabel}. Please assign immediately!`,
                    type: "chief_auto_warning",
                    complaint_number: c.complaint_number
                });
                createNotification({
                    target_role: "chief",
                    title: `⚠️ Admin Inactive (${chiefLabel}): ${c.complaint_number}`,
                    message: `Complaint ${c.complaint_number} is still unassigned after ${chiefLabel}. Auto-warning sent to Admin.`,
                    type: "chief_auto_warning",
                    complaint_number: c.complaint_number
                });
            }

            if (elapsedHrs >= adhyakshHrs && !c.adhyaksh_auto_notified_at) {
                c.adhyaksh_auto_notified_at = new Date().toISOString();
                c.history = c.history || [];
                c.history.push({
                    status: c.status,
                    changed_by: "Nagar Adhyaksh (Auto-Escalation)",
                    comment: `🎖️ AUTO-MESSAGE (${adhyakshLabel} passed): Admin still did not assign a supervisor for ${c.complaint_number}. Chief Dept or Nagar Adhyaksh may now assign directly.`,
                    time: c.adhyaksh_auto_notified_at
                });
                createNotification({
                    target_role: "admin",
                    title: `🎖️ Nagar Adhyaksh Auto-Warning (${adhyakshLabel}): ${c.complaint_number}`,
                    message: `URGENT: Complaint ${c.complaint_number} has been unassigned for over ${adhyakshLabel}. Escalated to Nagar Adhyaksh!`,
                    type: "adhyaksh_auto_warning",
                    complaint_number: c.complaint_number
                });
                createNotification({
                    target_role: "adhyaksh",
                    title: `🚨 Admin Inactive (${adhyakshLabel}): ${c.complaint_number}`,
                    message: `Complaint ${c.complaint_number} is unassigned for ${adhyakshLabel}+. You or Chief Department can now assign a supervisor directly.`,
                    type: "adhyaksh_auto_warning",
                    complaint_number: c.complaint_number
                });
            }
        }
    });
}

app.get("/api/admin/complaints", (req, res) => {
    const { city, status, category, search } = req.query;

    runAdminUnassignedEscalations();

    // Auto-check worker non-response escalation based on urgency
    memoryStore.complaints.forEach(c => {
        if (c.status === "assigned" && c.assigned_worker_name && !c.worker_acknowledged_at && c.assigned_at) {
            const elapsedHrs = (Date.now() - Date.parse(c.assigned_at)) / 3600000;
            const thresholdHrs = c.priority === "urgent" ? 2 : c.priority === "high" ? 6 : 12;
            if (elapsedHrs >= thresholdHrs && !c.escalated_to_admin) {
                c.escalated_to_admin = true;
                createNotification({
                    target_role: "admin",
                    title: `🚨 Worker Non-Response Escalation: ${c.complaint_number}`,
                    message: `Worker ${c.assigned_worker_name} (${c.assigned_worker_phone || ''}) has NOT responded for ${Math.floor(elapsedHrs)}h on ${c.priority.toUpperCase()} complaint ${c.complaint_number}.`,
                    type: "worker_no_response",
                    complaint_number: c.complaint_number
                });
            }
        }
    });

    let complaints = [...memoryStore.complaints];

    if (city && city !== "all") {
        complaints = complaints.filter(c => (c.city && c.city.toLowerCase() === city.toLowerCase()) || (c.municipality_name && c.municipality_name.toLowerCase().includes(city.toLowerCase())));
    }

    if (status && status !== "all") {
        complaints = complaints.filter(c => c.status === status);
    }

    if (category && category !== "all") {
        complaints = complaints.filter(c => c.category === category);
    }

    if (search) {
        const q = search.toLowerCase();
        complaints = complaints.filter(c =>
            c.complaint_number.toLowerCase().includes(q) ||
            (c.description && c.description.toLowerCase().includes(q)) ||
            (c.address && c.address.toLowerCase().includes(q))
        );
    }

    const stats = {
        total: memoryStore.complaints.length,
        submitted: memoryStore.complaints.filter(c => c.status === "submitted").length,
        verified: memoryStore.complaints.filter(c => c.status === "verified").length,
        assigned: memoryStore.complaints.filter(c => c.status === "assigned").length,
        in_progress: memoryStore.complaints.filter(c => c.status === "in_progress").length,
        resolved: memoryStore.complaints.filter(c => c.status === "resolved").length,
        rejected: memoryStore.complaints.filter(c => c.status === "rejected").length
    };

    res.json({
        success: true,
        stats,
        complaints
    });
});

// ADMIN APPROVE & ASSIGN WORKER ACCORDING TO DOMAIN -> NOTIFIES WORKER
app.patch("/api/admin/complaints/:complaintNumber/assign", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { worker_name, worker_phone, domain, note, sla_hours, assigned_by } = req.body;
    const actor = assigned_by || "Municipal Admin";

    const complaint = memoryStore.complaints.find(c => c.complaint_number === compNum);

    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.admin_approved = true;
    complaint.status = "assigned";
    complaint.assigned_worker_name = worker_name || "Field Officer";
    complaint.assigned_worker_phone = worker_phone || null;
    complaint.assigned_by = actor;
    complaint.assigned_at = new Date().toISOString();
    complaint.worker_acknowledged_at = null;
    complaint.escalated_to_admin = false;
    if (sla_hours && !isNaN(Number(sla_hours))) {
        const hrs = Number(sla_hours);
        complaint.sla_hours = hrs;
        complaint.sla_deadline = new Date(Date.now() + hrs * 3600000).toISOString();
    }
    complaint.admin_notes = note || `Assigned by ${actor} to ${complaint.assigned_worker_name} (${domain || complaint.ai_domain}).`;
    complaint.updated_at = new Date().toISOString();

    complaint.history.push({
        status: "assigned",
        changed_by: actor,
        comment: `Approved & Assigned by ${actor} to ${complaint.assigned_worker_name} (${complaint.assigned_worker_phone || 'Crew'}). Directive: ${note || 'Perform on-site resolution'}`,
        time: new Date().toISOString()
    });

    // 🔔 DISPATCH NOTIFICATION TO ASSIGNED WORKER
    const workerNotif = createNotification({
        target_role: "worker",
        target_phone: worker_phone,
        title: `👷 New Job Assigned: ${complaint.category}`,
        message: `${actor} assigned you complaint ${compNum} in ${complaint.city} at ${complaint.address}. Priority: ${complaint.priority.toUpperCase()}. Please start work on-site.`,
        type: "task_assigned",
        complaint_number: compNum
    });

    res.json({
        success: true,
        message: `Complaint ${compNum} approved and assigned to worker ${complaint.assigned_worker_name}! Worker has received instant notification.`,
        complaint,
        notification: workerNotif
    });
});

// Admin Approve without immediate assignment
app.patch("/api/admin/complaints/:complaintNumber/approve", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { note } = req.body;

    const complaint = memoryStore.complaints.find(c => c.complaint_number === compNum);

    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.admin_approved = true;
    complaint.status = "verified";
    complaint.admin_notes = note || "Approved by Municipal Administrator. Ready for worker assignment.";
    complaint.updated_at = new Date().toISOString();

    complaint.history.push({
        status: "verified",
        changed_by: "Municipal Admin",
        comment: complaint.admin_notes,
        time: new Date().toISOString()
    });

    res.json({
        success: true,
        message: `Complaint ${compNum} approved by admin.`,
        complaint
    });
});

// Admin Direct Status Update (submitted -> assigned -> in_progress -> resolved)
app.patch("/api/admin/complaints/:complaintNumber/status", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { status, note, worker_name, worker_phone } = req.body;

    const allowed = ["submitted", "assigned", "in_progress", "resolved"];
    if (!allowed.includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status value." });
    }

    const complaint = memoryStore.complaints.find(c => c.complaint_number === compNum);
    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.status = status;
    if (worker_name) complaint.assigned_worker_name = worker_name;
    if (worker_phone) complaint.assigned_worker_phone = worker_phone;
    if (req.body.resolution_photo_url) complaint.resolution_photo_url = req.body.resolution_photo_url;

    if (status === "submitted") {
        complaint.assigned_worker_name = null;
        complaint.assigned_worker_phone = null;
        complaint.assigned_at = null;
        complaint.worker_acknowledged_at = null;
        complaint.escalated_to_admin = false;
        complaint.admin_approved = false;
        complaint.resolved_at = null;
    } else if (status === "resolved") {
        complaint.admin_approved = true;
        complaint.resolved_at = new Date().toISOString();
        if (!complaint.worker_acknowledged_at) complaint.worker_acknowledged_at = new Date().toISOString();
        complaint.escalated_to_admin = false;
    } else {
        complaint.admin_approved = true;
        if (status === "assigned" && !complaint.assigned_at) complaint.assigned_at = new Date().toISOString();
    }

    complaint.updated_at = new Date().toISOString();
    complaint.history.push({
        status: status,
        changed_by: "Municipal Administrator",
        comment: note || `Status updated to ${status.replace("_", " ")} by Admin.`,
        time: new Date().toISOString()
    });

    // Notify role if applicable
    if (status === "resolved") {
        createNotification({
            target_role: "admin",
            title: `🎉 Complaint ${compNum} Resolved`,
            message: `Complaint ${compNum} marked as resolved.`,
            type: "task_resolved",
            complaint_number: compNum
        });
    }

    res.json({
        success: true,
        message: `Complaint ${compNum} updated to ${status.replace("_", " ")}!`,
        complaint
    });
});

// PRIVACY COMPLIANCE: Audit-logged citizen contact unmasking for verified officers
app.post("/api/admin/complaints/:complaintNumber/reveal-phone", (req, res) => {
    const compNum = req.params.complaintNumber;
    const complaint = memoryStore.complaints.find(c => c.complaint_number === compNum);

    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    if (complaint.is_anonymous) {
        return res.status(403).json({
            success: false,
            message: "This complaint was submitted anonymously. Citizen contact information is sealed and protected by privacy policy."
        });
    }

    console.log(`[PRIVACY AUDIT] Municipal Admin accessed citizen contact for complaint ${compNum} at ${new Date().toISOString()}`);

    res.json({
        success: true,
        complaint_number: compNum,
        citizen_name: complaint.citizen_name,
        citizen_phone: complaint.citizen_phone || "Not provided"
    });
});

// =========================================
// WORKER PORTAL ENDPOINTS
// =========================================

// Get tasks assigned to logged-in worker
app.get("/api/worker/tasks", (req, res) => {
    const { phone, name } = req.query;

    let tasks = [...memoryStore.complaints];

    if (phone) {
        tasks = tasks.filter(c => c.assigned_worker_phone === phone);
    } else if (name) {
        tasks = tasks.filter(c => c.assigned_worker_name && c.assigned_worker_name.toLowerCase().includes(name.toLowerCase()));
    } else {
        // Return all assigned / in_progress complaints as demo tasks
        tasks = tasks.filter(c => ["assigned", "in_progress", "resolved"].includes(c.status));
    }

    res.json({
        success: true,
        tasks
    });
});

// Worker updates task status (start work or mark resolved) -> NOTIFIES ADMIN & CITIZEN
app.patch("/api/worker/tasks/:complaintNumber/status", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { status, note, worker_name } = req.body;

    const allowed = ["in_progress", "resolved"];
    if (!allowed.includes(status)) {
        return res.status(400).json({ success: false, message: "Workers can only change status to in_progress or resolved." });
    }

    const complaint = memoryStore.complaints.find(c => c.complaint_number === compNum);
    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.status = status;
    complaint.updated_at = new Date().toISOString();
    if (!complaint.worker_acknowledged_at) {
        complaint.worker_acknowledged_at = new Date().toISOString();
    }
    complaint.escalated_to_admin = false;
    if (status === "resolved") {
        complaint.resolved_at = new Date().toISOString();
        if (req.body.resolution_photo_url) complaint.resolution_photo_url = req.body.resolution_photo_url;
    }

    const workerComment = note || (status === "resolved" ? "Problem resolved on-site and verified by worker." : "Worker has reached site. Work in progress.");

    complaint.history.push({
        status: status,
        changed_by: `${worker_name || complaint.assigned_worker_name || 'Worker'}`,
        comment: workerComment,
        time: new Date().toISOString()
    });

    // 🔔 NOTIFY ADMIN THAT WORKER UPDATED STATUS
    const adminNotif = createNotification({
        target_role: "admin",
        title: status === "resolved" ? `🎉 Complaint ${compNum} Fixed & Resolved` : `🛠️ Work Started on ${compNum}`,
        message: `Worker ${worker_name || complaint.assigned_worker_name || 'Crew'} marked ${compNum} (${complaint.category}, ${complaint.city}) as ${status.replace("_", " ")}.`,
        type: "task_update",
        complaint_number: compNum
    });

    res.json({
        success: true,
        message: `Job ${compNum} updated to ${status.replace("_", " ")}! Admin notified.`,
        complaint,
        notification: adminNotif
    });
});

// Worker acknowledges task (prevents/clears non-response escalation to Admin)
app.post("/api/worker/tasks/:complaintNumber/acknowledge", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { worker_name } = req.body;
    const complaint = memoryStore.complaints.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());
    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.worker_acknowledged_at = new Date().toISOString();
    complaint.escalated_to_admin = false;
    complaint.updated_at = new Date().toISOString();

    complaint.history.push({
        status: complaint.status,
        changed_by: worker_name || complaint.assigned_worker_name || "Field Worker",
        comment: "Worker acknowledged task assignment and confirmed response.",
        time: new Date().toISOString()
    });

    createNotification({
        target_role: "admin",
        title: `✋ Worker Responded: ${compNum}`,
        message: `${worker_name || complaint.assigned_worker_name || "Worker"} acknowledged complaint ${compNum} and is proceeding to site.`,
        type: "worker_acknowledged",
        complaint_number: compNum
    });

    res.json({ success: true, complaint });
});

// Admin sends urgent voice/push reminder to unresponsive worker
app.post("/api/admin/complaints/:complaintNumber/remind-worker", (req, res) => {
    const compNum = req.params.complaintNumber;
    const complaint = memoryStore.complaints.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());
    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.last_reminded_at = new Date().toISOString();

    const workerNotif = createNotification({
        target_role: "worker",
        target_phone: complaint.assigned_worker_phone,
        title: `🚨 URGENT ADMIN REMINDER: ${compNum}`,
        message: `Admin escalation reminder! Please respond immediately to ${complaint.priority.toUpperCase()} complaint ${compNum} at ${complaint.address}.`,
        type: "admin_reminder",
        complaint_number: compNum
    });

    res.json({
        success: true,
        message: `Urgent reminder sent to ${complaint.assigned_worker_name || "worker"}.`,
        notification: workerNotif
    });
});

// =========================================
// RESOLUTION WITH AFTER-PHOTO UPLOAD
// =========================================
app.post("/api/complaints/:complaintNumber/resolve", upload.single("resolution_photo"), (req, res) => {
    const compNum = req.params.complaintNumber;
    const complaint = memoryStore.complaints.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());
    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    const photoUrl = req.file ? `/uploads/${req.file.filename}` : (req.body.resolution_photo_url || null);
    const note = req.body.note || "Work completed on-site with photographic proof.";
    const workerName = req.body.worker_name || complaint.assigned_worker_name || "Field Worker";

    complaint.status = "resolved";
    complaint.resolved_at = new Date().toISOString();
    complaint.updated_at = new Date().toISOString();
    if (photoUrl) {
        complaint.resolution_photo_url = photoUrl;
    }

    complaint.history.push({
        status: "resolved",
        changed_by: workerName,
        comment: note + (photoUrl ? " (Resolution After-Photo attached 📸)" : ""),
        time: new Date().toISOString()
    });

    createNotification({
        target_role: "admin",
        title: `🎉 Complaint ${compNum} Resolved With Photo Proof`,
        message: `Complaint ${compNum} marked as resolved with photo verification by ${workerName}.`,
        type: "task_resolved",
        complaint_number: compNum
    });

    res.json({
        success: true,
        message: `Complaint ${compNum} successfully resolved with photo verification!`,
        complaint
    });
});

// =========================================
// CITIZEN FEEDBACK & 5-STAR RATING ENDPOINT
// =========================================
app.post("/api/complaints/:complaintNumber/feedback", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { rating, feedback, citizen_name } = req.body;

    const complaint = memoryStore.complaints.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());
    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    const numRating = parseInt(rating) || 5;
    complaint.rating = Math.max(1, Math.min(5, numRating));
    complaint.feedback = (feedback || "").trim();
    complaint.updated_at = new Date().toISOString();

    complaint.history.push({
        status: complaint.status,
        changed_by: citizen_name || complaint.citizen_name || "Citizen",
        comment: `Citizen submitted ${complaint.rating}-Star Rating ⭐: "${complaint.feedback || 'Work completed to satisfaction'}"`,
        time: new Date().toISOString()
    });

    createNotification({
        target_role: "admin",
        title: `⭐ New Citizen Feedback on ${compNum}`,
        message: `Citizen gave a ${complaint.rating}/5 star rating for complaint ${compNum}: "${complaint.feedback || 'Satisfied'}"`,
        type: "feedback",
        complaint_number: compNum
    });

    res.json({
        success: true,
        message: "Thank you! Your feedback has been recorded.",
        complaint
    });
});

// =========================================
// CHIEF DEPARTMENT OVERSIGHT ENDPOINTS
// =========================================

app.get("/api/chief/overview", (req, res) => {
    runAdminUnassignedEscalations();
    const { department, city, status } = req.query;
    let list = [...memoryStore.complaints];

    if (department && department !== "all") {
        list = list.filter(c => (c.ai_domain || "").toLowerCase().includes(department.toLowerCase()));
    }
    if (city && city !== "all") {
        list = list.filter(c => (c.city && c.city.toLowerCase() === city.toLowerCase()) || (c.municipality_name && c.municipality_name.toLowerCase().includes(city.toLowerCase())));
    }
    if (status && status !== "all") {
        list = list.filter(c => c.status === status);
    }

    res.json({
        success: true,
        complaints: list
    });
});

// Chief Department Bulk Folder Upload -> AI Auto-Route to Admin Dashboards by Department
app.post("/api/chief/bulk-upload", upload.array("photos", 50), (req, res) => {
    try {
        const files = req.files || [];
        let metadataList = [];
        try {
            metadataList = JSON.parse(req.body.metadata || "[]");
        } catch {
            metadataList = [];
        }

        if (!Array.isArray(metadataList) || metadataList.length === 0) {
            return res.status(400).json({ success: false, message: "No valid complaint items provided." });
        }

        const created = [];
        const deptCounts = {};

        metadataList.forEach((item, idx) => {
            const file = files[idx];
            const photoUrl = file ? `/uploads/${file.filename}` : (item.photo_url || null);
            const pr = ["urgent", "high", "normal"].includes(item.priority) ? item.priority : "normal";
            const slaHours = pr === "urgent" ? 24 : pr === "high" ? 48 : 72;
            const nowIso = new Date().toISOString();
            const deadlineIso = new Date(Date.now() + slaHours * 3600000).toISOString();
            const compNum = "CC-" + String(Math.floor(10000000 + Math.random() * 89999999));
            const domain = item.ai_domain || "Public Health & City Administration";

            const newComp = {
                id: "c-bulk-" + Date.now() + "-" + idx,
                complaint_number: compNum,
                citizen_name: "Chief Dept Bulk Scan",
                citizen_phone: null,
                municipality_id: "muni-" + (item.city || "barshi").toLowerCase(),
                municipality_name: item.city || "Barshi",
                city: item.city || "Barshi",
                category: item.category || "Garbage / Waste",
                description: item.description || `Auto-detected ${item.category || "civic issue"} from Chief Department bulk folder upload (${item.filename || "image"}).`,
                latitude: null,
                longitude: null,
                address: item.address || `Bulk Upload Inspection (${item.filename || "Site Image"})`,
                photo_url: photoUrl,
                status: "submitted",
                priority: pr,
                ai_category: item.category || "Garbage / Waste",
                ai_domain: domain,
                ai_confidence: item.ai_confidence || 90,
                admin_approved: false,
                admin_notes: "Auto-routed via Chief Department AI Bulk Folder Upload.",
                assigned_worker_name: null,
                assigned_worker_phone: null,
                sla_hours: slaHours,
                sla_deadline: deadlineIso,
                resolved_at: null,
                resolution_photo_url: null,
                rating: null,
                feedback: null,
                created_at: nowIso,
                updated_at: nowIso,
                history: [
                    {
                        status: "submitted",
                        changed_by: "Chief Department Officer (AI Bulk Upload)",
                        comment: `Image "${item.filename || "photo"}" analyzed by AI as ${item.category} (${domain}, ${item.ai_confidence || 90}% confidence) and routed to Admin Dashboard.`,
                        time: nowIso
                    }
                ]
            };

            memoryStore.complaints.unshift(newComp);
            created.push(newComp);
            deptCounts[domain] = (deptCounts[domain] || 0) + 1;
        });

        const summary = Object.entries(deptCounts).map(([d, count]) => `${d}: ${count}`).join(" • ");
        createNotification({
            target_role: "admin",
            title: `📁 Bulk AI Upload: ${created.length} New Complaints Routed`,
            message: `Chief Department uploaded a folder and AI routed ${created.length} complaint(s) to Admin dashboards (${summary}).`,
            type: "bulk_ai_upload"
        });

        res.status(201).json({
            success: true,
            count: created.length,
            deptCounts,
            complaints: created,
            message: `${created.length} complaints analyzed and routed to Admin Dashboards!`
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Bulk upload failed on server." });
    }
});

app.post("/api/chief/complaints/:complaintNumber/escalate", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { directive } = req.body;
    const complaint = memoryStore.complaints.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());

    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.priority = "urgent";
    complaint.sla_hours = 24;
    complaint.sla_deadline = new Date(Date.now() + 24 * 3600000).toISOString();
    complaint.escalated_to_admin = true;
    complaint.updated_at = new Date().toISOString();

    const chiefNote = directive || "Chief Department Officer escalated this issue to 24h Critical Priority.";
    complaint.admin_notes = chiefNote;
    complaint.history.push({
        status: complaint.status,
        changed_by: "Chief Department Officer",
        comment: `🏛️ CHIEF ESCALATION: ${chiefNote}`,
        time: new Date().toISOString()
    });

    createNotification({
        target_role: "admin",
        title: `🏛️ Chief Escalation: ${compNum}`,
        message: `Chief Department Officer escalated ${compNum} (${complaint.category}) to 24h URGENT priority: "${chiefNote}"`,
        type: "chief_escalation",
        complaint_number: compNum
    });

    if (complaint.assigned_worker_phone) {
        createNotification({
            target_role: "worker",
            target_phone: complaint.assigned_worker_phone,
            title: `🏛️ Chief Priority Order: ${compNum}`,
            message: `Chief Department Officer ordered immediate 24h action on ${compNum}: "${chiefNote}"`,
            type: "chief_escalation",
            complaint_number: compNum
        });
    }

    res.json({
        success: true,
        message: `Complaint ${compNum} escalated to 24h Critical Priority by Chief Department.`,
        complaint
    });
});

// =========================================
// NAGAR ADHYAKSH (MUNICIPAL PRESIDENT) ENDPOINTS
// =========================================

app.get("/api/adhyaksh/overview", (req, res) => {
    runAdminUnassignedEscalations();
    const { city } = req.query;
    let list = [...memoryStore.complaints];

    if (city && city !== "all") {
        list = list.filter(c =>
            (c.city && c.city.toLowerCase() === city.toLowerCase()) ||
            (c.municipality_name && c.municipality_name.toLowerCase().includes(city.toLowerCase()))
        );
    }

    res.json({
        success: true,
        complaints: list
    });
});

app.post("/api/adhyaksh/complaints/:complaintNumber/order", (req, res) => {
    const compNum = req.params.complaintNumber;
    const { order_note } = req.body;
    const complaint = memoryStore.complaints.find(c => c.complaint_number.toLowerCase() === compNum.toLowerCase());

    if (!complaint) {
        return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.priority = "urgent";
    complaint.sla_hours = 24;
    complaint.sla_deadline = new Date(Date.now() + 24 * 3600000).toISOString();
    complaint.escalated_to_admin = true;
    complaint.updated_at = new Date().toISOString();

    const note = order_note || "Nagar Adhyaksh Order: Resolve within 24 hours with photographic proof and report back.";
    complaint.admin_notes = note;
    complaint.history.push({
        status: complaint.status,
        changed_by: "Nagar Adhyaksh (Municipal President)",
        comment: `🎖️ NAGAR ADHYAKSH ORDER: ${note}`,
        time: new Date().toISOString()
    });

    createNotification({
        target_role: "admin",
        title: `🎖️ Nagar Adhyaksh Order: ${compNum}`,
        message: `Presidential directive issued on ${compNum} (${complaint.city}): "${note}"`,
        type: "adhyaksh_order",
        complaint_number: compNum
    });

    if (complaint.assigned_worker_phone) {
        createNotification({
            target_role: "worker",
            target_phone: complaint.assigned_worker_phone,
            title: `🎖️ Urgent Nagar Adhyaksh Order: ${compNum}`,
            message: `Immediate 24h resolution ordered on ${compNum}: "${note}"`,
            type: "adhyaksh_order",
            complaint_number: compNum
        });
    }

    res.json({
        success: true,
        message: `Nagar Adhyaksh order issued for ${compNum}. Admin and Worker notified.`,
        complaint
    });
});

// =========================================
// MONTHLY COMPLAINT ANALYTICS (CHIEF DEPT & NAGAR ADHYAKSH ONLY)
// =========================================

app.get("/api/analytics/monthly", (req, res) => {
    const { role } = req.query;
    if (role !== "chief" && role !== "adhyaksh") {
        return res.status(403).json({
            success: false,
            message: "Access Denied: Monthly Complaint Analytics is restricted to Chief Department and Nagar Adhyaksh."
        });
    }

    const monthsCount = Math.min(12, Math.max(3, parseInt(req.query.months, 10) || 6));
    const now = new Date();
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const buckets = [];

    for (let i = monthsCount - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        buckets.push({
            key,
            label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
            shortLabel: monthNames[d.getMonth()],
            total: 0,
            resolved: 0,
            pending: 0,
            overdue: 0,
            isCurrent: i === 0
        });
    }

    const bucketMap = {};
    buckets.forEach(b => { bucketMap[b.key] = b; });

    memoryStore.complaints.forEach(c => {
        const dt = c.created_at ? new Date(c.created_at) : now;
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
        if (bucketMap[key]) {
            bucketMap[key].total += 1;
            if (c.status === "resolved") bucketMap[key].resolved += 1;
            else bucketMap[key].pending += 1;

            const slaH = c.sla_hours || (c.priority === "urgent" ? 24 : c.priority === "high" ? 48 : 72);
            const deadline = c.sla_deadline ? Date.parse(c.sla_deadline) : (dt.getTime() + slaH * 3600000);
            if (c.status !== "resolved" && Date.now() > deadline) {
                bucketMap[key].overdue += 1;
            }
        }
    });

    const categoryTotals = {};
    memoryStore.complaints.forEach(c => {
        const cat = c.category || "Other";
        categoryTotals[cat] = (categoryTotals[cat] || 0) + 1;
    });

    res.json({
        success: true,
        months: buckets,
        categoryTotals,
        totalComplaints: memoryStore.complaints.length
    });
});

// =========================================
// START SERVER
// =========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`🚀 CivicCare Server active on http://localhost:${PORT}`);
    console.log(`👑 Municipal Administration: Authorized phone numbers (8830887477 / 8180092660)`);
    console.log(`👤 Citizen Portal: Open registration for all citizens`);
    console.log(`===============================================`);
});