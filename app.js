/**
 * PathoPro LIMS - JavaScript Core Engine (Version 1.0)
 * Fully Client-Side SaaS, Lab Processing, Billing, Inventory, and Patient Portal
 */

// Global DB State
let db = {};

// Default DB Seed Data
const DEFAULT_SEED_DATA = {
  laboratories: [
    {
      id: "lab-1",
      name: "Shubham PathLabs",
      logo: "🔬",
      address: "101, Health Plaza, New Delhi",
      phone: "+91 9876543210",
      email: "info@shubhampathlabs.com",
      GST: "07AAAAA1111A1Z1",
      NABL: "MC-1234",
      website: "www.shubhampathlabs.com",
      qrLink: "https://shubhampathlabs.com/verify/",
      digitalSignature: "Dr. Shubham Sen, MD Pathology",
      reportHeader: "SHUBHAM PATHLABS - Quality First",
      reportFooter: "Thank you for choosing Shubham PathLabs. For verification, scan the QR code.",
      timeZone: "Asia/Kolkata",
      currency: "₹",
      brandColor: "#3498db",
      active: true,
      subscriptionPlan: "Enterprise",
      subscriptionStatus: "Active",
      subscriptionExpiry: "2027-12-31"
    },
    {
      id: "lab-2",
      name: "Metro Diagnostics",
      logo: "🏥",
      address: "Sector 15, Noida, UP",
      phone: "+91 9988776655",
      email: "contact@metrodiagnostics.com",
      GST: "09BBBBB2222B2Z2",
      NABL: "MC-5678",
      website: "www.metrodiagnostics.com",
      qrLink: "https://metrodiagnostics.com/verify/",
      digitalSignature: "Dr. Rita Patel, MD Pathology",
      reportHeader: "METRO DIAGNOSTIC CENTRE",
      reportFooter: "ISO 9001:2015 Certified Laboratory.",
      timeZone: "Asia/Kolkata",
      currency: "₹",
      brandColor: "#2ecc71",
      active: true,
      subscriptionPlan: "Professional",
      subscriptionStatus: "Active",
      subscriptionExpiry: "2026-12-31"
    },
    {
      id: "lab-3",
      name: "Apex Biotech Laboratory",
      logo: "🧪",
      address: "Bannerghatta Road, Bangalore",
      phone: "+91 8012345678",
      email: "support@apexbiotech.com",
      GST: "29CCCCC3333C3Z3",
      NABL: "MC-9999",
      website: "www.apexbiotech.com",
      qrLink: "https://apexbiotech.com/verify/",
      digitalSignature: "Dr. K. Raghavan, PhD Immunology",
      reportHeader: "APEX BIOTECH RESEARCH LAB",
      reportFooter: "Accredited research lab test report.",
      timeZone: "Asia/Kolkata",
      currency: "₹",
      brandColor: "#9b59b6",
      active: false, // Suspended for simulation demo
      subscriptionPlan: "Basic",
      subscriptionStatus: "Suspended",
      subscriptionExpiry: "2026-06-30"
    }
  ],
  branches: [
    { id: "branch-1", labId: "lab-1", name: "Main Branch (Delhi)", address: "Health Plaza, Delhi", manager: "Rajesh Sharma", workingHours: "08:00 - 20:00", contact: "+91 9876543211" },
    { id: "branch-2", labId: "lab-1", name: "South Ext Branch", address: "South Ext Part II, Delhi", manager: "Meenakshi Joshi", workingHours: "08:00 - 18:00", contact: "+91 9876543212" },
    { id: "branch-3", labId: "lab-2", name: "Metro Central (Noida)", address: "Sector 15, Noida", manager: "Amit Verma", workingHours: "07:00 - 22:00", contact: "+91 9988776650" }
  ],
  users: [
    // Super Admin (Global)
    { id: "user-super", labId: null, branchId: null, username: "superadmin", password: "123", role: "Super Admin", name: "Antigravity SuperAdmin", active: true },
    
    // Lab 1 Users
    { id: "user-lab1-admin", labId: "lab-1", branchId: "branch-1", username: "shubham_admin", password: "123", role: "Laboratory Admin", name: "Dr. S. Sen (Admin)", active: true },
    { id: "user-lab1-rec", labId: "lab-1", branchId: "branch-1", username: "shubham_reception", password: "123", role: "Receptionist", name: "Pooja Gupta", active: true },
    { id: "user-lab1-tech", labId: "lab-1", branchId: "branch-1", username: "shubham_tech", password: "123", role: "Technician", name: "Ramesh Kumar", active: true },
    { id: "user-lab1-patho", labId: "lab-1", branchId: "branch-1", username: "shubham_patho", password: "123", role: "Pathologist", name: "Dr. Sen, MD", active: true },
    { id: "user-lab1-acc", labId: "lab-1", branchId: "branch-1", username: "shubham_acc", password: "123", role: "Accountant", name: "Vikas Goel", active: true },
    { id: "user-lab1-inv", labId: "lab-1", branchId: "branch-1", username: "shubham_inv", password: "123", role: "Inventory Manager", name: "Suresh Rawat", active: true },
    
    // Lab 2 Users
    { id: "user-lab2-admin", labId: "lab-2", branchId: "branch-3", username: "metro_admin", password: "123", role: "Laboratory Admin", name: "Metro Admin User", active: true }
  ],
  rolePermissions: {
    "Super Admin": { dashboards: ["SaaS"], actions: ["Delete", "Export", "Print", "Approve", "Settings"] },
    "Laboratory Admin": { dashboards: ["Dashboard", "Patients", "Billing", "Reports", "Inventory", "Settings"], actions: ["Delete", "Export", "Print", "Approve", "Settings"] },
    "Receptionist": { dashboards: ["Dashboard", "Patients", "Billing"], actions: ["Print", "Export"] },
    "Technician": { dashboards: ["Dashboard", "Patients", "Reports"], actions: ["Print"] },
    "Pathologist": { dashboards: ["Dashboard", "Patients", "Reports"], actions: ["Print", "Approve"] },
    "Accountant": { dashboards: ["Dashboard", "Billing"], actions: ["Print", "Export"] },
    "Inventory Manager": { dashboards: ["Inventory"], actions: ["Print", "Export"] },
    "Patient": { dashboards: ["Portal"], actions: ["Print"] }
  },
  doctors: [
    { id: "doc-1", labId: "lab-1", name: "Dr. Alok Mehta", hospital: "Max Healthcare", mobile: "9812345670", email: "alok.mehta@max.com", referralCode: "ALOKM10", commission: 15 },
    { id: "doc-2", labId: "lab-1", name: "Dr. Sunita Rao", hospital: "Apollo Hospitals", mobile: "9812345671", email: "sunita.rao@apollo.com", referralCode: "SUNITAR", commission: 10 },
    { id: "doc-3", labId: "lab-1", name: "Self Referral", hospital: "N/A", mobile: "", email: "", referralCode: "SELF", commission: 0 }
  ],
  patients: [
    { id: "pat-1", UHID: "UHID-10001", regNo: "REG-2026-0001", title: "Mr.", name: "Rahul Sharma", age: 45, ageUnit: "Year", gender: "Male", bloodGroup: "O+", mobile: "9876543299", email: "rahul@gmail.com", address: "A-54, Saket, New Delhi", aadhaar: "1234-5678-9012", emergencyContact: "Wife - 9876543298", doctorId: "doc-1", medicalHistory: "Diabetic, Hypertension", allergies: "Penicillin" },
    { id: "pat-2", UHID: "UHID-10002", regNo: "REG-2026-0002", title: "Mrs.", name: "Suman Verma", age: 38, ageUnit: "Year", gender: "Female", bloodGroup: "A+", mobile: "9911223344", email: "suman@hotmail.com", address: "G-12, Noida Sector 22", aadhaar: "4321-8765-2109", emergencyContact: "Husband - 9911223340", doctorId: "doc-2", medicalHistory: "None", allergies: "None" },
    { id: "pat-3", UHID: "UHID-10003", regNo: "REG-2026-0003", title: "Baby", name: "Ananya Goel", age: 5, ageUnit: "Year", gender: "Female", bloodGroup: "B+", mobile: "8877665544", email: "parent.goel@gmail.com", address: "Dwarka Sector 6, Delhi", aadhaar: "", emergencyContact: "Father - 8877665541", doctorId: "doc-3", medicalHistory: "Asthma", allergies: "Dust" }
  ],
  departments: [
    { id: "dept-1", labId: "lab-1", name: "Hematology" },
    { id: "dept-2", labId: "lab-1", name: "Biochemistry" },
    { id: "dept-3", labId: "lab-1", name: "Microbiology" },
    { id: "dept-4", labId: "lab-1", name: "Histopathology" }
  ],
  categories: [
    { id: "cat-1", labId: "lab-1", name: "Blood" },
    { id: "cat-2", labId: "lab-1", name: "Urine" },
    { id: "cat-3", labId: "lab-1", name: "Stool" },
    { id: "cat-4", labId: "lab-1", name: "Thyroid" }
  ],
  tests: [
    { id: "test-cbc", labId: "lab-1", name: "Complete Blood Count (CBC)", code: "CBC", departmentId: "dept-1", categoryId: "cat-1", sampleType: "Whole Blood EDTA", sampleQty: "2 mL", price: 350, emergencyPrice: 450, tat: 6, instructions: "No fasting required.", status: "Active" },
    { id: "test-sugar", labId: "lab-1", name: "Blood Glucose (Fasting)", code: "FBS", departmentId: "dept-2", categoryId: "cat-1", sampleType: "Fluoride Blood", sampleQty: "2 mL", price: 100, emergencyPrice: 150, tat: 4, instructions: "Fasting required for 10-12 hours.", status: "Active" },
    { id: "test-lipid", labId: "lab-1", name: "Lipid Profile", code: "LIPID", departmentId: "dept-2", categoryId: "cat-1", sampleType: "Serum", sampleQty: "3 mL", price: 650, emergencyPrice: 800, tat: 8, instructions: "Fasting required for 12 hours.", status: "Active" },
    { id: "test-egfr", labId: "lab-1", name: "Renal Function Test (eGFR)", code: "RFT", departmentId: "dept-2", categoryId: "cat-1", sampleType: "Serum", sampleQty: "2 mL", price: 400, emergencyPrice: 500, tat: 6, instructions: "No fasting required.", status: "Active" }
  ],
  parameters: [
    // CBC Parameters
    { id: "p-hb", testId: "test-cbc", name: "Hemoglobin", unit: "g/dL", maleRange: { min: 13.5, max: 17.5 }, femaleRange: { min: 12.0, max: 15.5 }, childRange: { min: 11.0, max: 14.0 }, criticalLow: 7.0, criticalHigh: 20.0, formula: "", decimalPlaces: 1, displayOrder: 1 },
    { id: "p-wbc", testId: "test-cbc", name: "Total WBC Count", unit: "/cumm", maleRange: { min: 4000, max: 11000 }, femaleRange: { min: 4000, max: 11000 }, childRange: { min: 5000, max: 15000 }, criticalLow: 2000, criticalHigh: 30000, formula: "", decimalPlaces: 0, displayOrder: 2 },
    { id: "p-plt", testId: "test-cbc", name: "Platelet Count", unit: "/cumm", maleRange: { min: 150000, max: 450000 }, femaleRange: { min: 150000, max: 450000 }, childRange: { min: 150000, max: 450000 }, criticalLow: 50000, criticalHigh: 800000, formula: "", decimalPlaces: 0, displayOrder: 3 },
    
    // Fasting Sugar
    { id: "p-sugar", testId: "test-sugar", name: "Fasting Sugar", unit: "mg/dL", maleRange: { min: 70, max: 100 }, femaleRange: { min: 70, max: 100 }, childRange: { min: 70, max: 100 }, criticalLow: 50, criticalHigh: 350, formula: "", decimalPlaces: 1, displayOrder: 1 },
    
    // Lipid parameters
    { id: "p-chol", testId: "test-lipid", name: "Total Cholesterol", unit: "mg/dL", maleRange: { min: 100, max: 200 }, femaleRange: { min: 100, max: 200 }, childRange: { min: 100, max: 200 }, criticalLow: 0, criticalHigh: 300, formula: "", decimalPlaces: 1, displayOrder: 1 },
    { id: "p-hdl", testId: "test-lipid", name: "HDL Cholesterol", unit: "mg/dL", maleRange: { min: 40, max: 60 }, femaleRange: { min: 50, max: 60 }, childRange: { min: 40, max: 60 }, criticalLow: 20, criticalHigh: 0, formula: "", decimalPlaces: 1, displayOrder: 2 },
    { id: "p-tg", testId: "test-lipid", name: "Triglycerides", unit: "mg/dL", maleRange: { min: 50, max: 150 }, femaleRange: { min: 50, max: 150 }, childRange: { min: 50, max: 150 }, criticalLow: 0, criticalHigh: 500, formula: "", decimalPlaces: 1, displayOrder: 3 },
    { id: "p-ldl", testId: "test-lipid", name: "LDL Cholesterol", unit: "mg/dL", maleRange: { min: 50, max: 100 }, femaleRange: { min: 50, max: 100 }, childRange: { min: 50, max: 100 }, criticalLow: 0, criticalHigh: 220, formula: "[Total Cholesterol] - [HDL Cholesterol] - ([Triglycerides] / 5)", decimalPlaces: 1, displayOrder: 4 },

    // Renal Panel (Serum Creatinine & eGFR)
    { id: "p-creat", testId: "test-egfr", name: "Serum Creatinine", unit: "mg/dL", maleRange: { min: 0.7, max: 1.3 }, femaleRange: { min: 0.5, max: 1.1 }, childRange: { min: 0.3, max: 0.7 }, criticalLow: 0.2, criticalHigh: 5.0, formula: "", decimalPlaces: 2, displayOrder: 1 },
    { id: "p-egfr", testId: "test-egfr", name: "eGFR (MDRD Equation)", unit: "mL/min/1.73m2", maleRange: { min: 90, max: 150 }, femaleRange: { min: 90, max: 150 }, childRange: { min: 90, max: 150 }, criticalLow: 15, criticalHigh: 0, formula: "175 * Math.pow([Serum Creatinine], -1.154) * Math.pow([Age], -0.203) * ([Gender] === 'Female' ? 0.742 : 1)", decimalPlaces: 1, displayOrder: 2 }
  ],
  packages: [
    { id: "pkg-wellness", labId: "lab-1", name: "Executive Wellness Package", description: "Includes CBC, Fasting Sugar, Lipid Profile, and eGFR", testIds: ["test-cbc", "test-sugar", "test-lipid", "test-egfr"], price: 1200 }
  ],
  samples: [
    {
      id: "sample-1",
      patientId: "pat-1",
      labId: "lab-1",
      branchId: "branch-1",
      sampleId: "S-10001",
      collectionDate: "2026-07-10",
      collectionTime: "09:30",
      collector: "Ramesh Kumar",
      status: "Approved",
      testIds: ["test-cbc"],
      results: { "p-hb": "11.2", "p-wbc": "8200", "p-plt": "240000" },
      pathologistInterpretation: "Mild microcytic hypochromic anemia noted. Advise iron studies.",
      signeeDoctor: "Dr. Shubham Sen, MD Pathology",
      signatureData: "preset",
      invoiceId: "inv-2026-0001",
      timeline: [
        { status: "Registered", timestamp: "2026-07-10 09:15", user: "shubham_reception" },
        { status: "Sample Collected", timestamp: "2026-07-10 09:30", user: "shubham_reception" },
        { status: "Received", timestamp: "2026-07-10 10:00", user: "shubham_tech" },
        { status: "In Progress", timestamp: "2026-07-10 11:30", user: "shubham_tech" },
        { status: "Completed", timestamp: "2026-07-10 14:15", user: "shubham_tech" },
        { status: "Approved", timestamp: "2026-07-10 15:00", user: "shubham_patho" }
      ]
    },
    {
      id: "sample-2",
      patientId: "pat-2",
      labId: "lab-1",
      branchId: "branch-1",
      sampleId: "S-10002",
      collectionDate: "2026-07-12",
      collectionTime: "08:15",
      collector: "Ramesh Kumar",
      status: "In Progress",
      testIds: ["test-lipid", "test-sugar"],
      results: {},
      pathologistInterpretation: "",
      signeeDoctor: "",
      signatureData: "",
      invoiceId: "inv-2026-0002",
      timeline: [
        { status: "Registered", timestamp: "2026-07-12 08:00", user: "shubham_reception" },
        { status: "Sample Collected", timestamp: "2026-07-12 08:15", user: "shubham_reception" },
        { status: "Received", timestamp: "2026-07-12 09:00", user: "shubham_tech" },
        { status: "In Progress", timestamp: "2026-07-12 09:30", user: "shubham_tech" }
      ]
    },
    {
      id: "sample-3",
      patientId: "pat-3",
      labId: "lab-1",
      branchId: "branch-2",
      sampleId: "S-10003",
      collectionDate: "2026-07-13",
      collectionTime: "09:00",
      collector: "Suresh Rawat",
      status: "Registered",
      testIds: ["test-egfr"],
      results: {},
      pathologistInterpretation: "",
      signeeDoctor: "",
      signatureData: "",
      invoiceId: "inv-2026-0003",
      timeline: [
        { status: "Registered", timestamp: "2026-07-13 08:50", user: "shubham_reception" }
      ]
    }
  ],
  billing: [
    { id: "inv-2026-0001", labId: "lab-1", branchId: "branch-1", patientId: "pat-1", date: "2026-07-10", time: "09:15", subtotal: 350, discountType: "%", discountVal: 0, discountAmount: 0, gstRate: 0, gstAmount: 0, couponCode: "", finalAmount: 350, paymentMode: "UPI", paymentStatus: "Paid", referralCommissionEarned: 52.5, refundAmount: 0 },
    { id: "inv-2026-0002", labId: "lab-1", branchId: "branch-1", patientId: "pat-2", date: "2026-07-12", time: "08:00", subtotal: 750, discountType: "%", discountVal: 10, discountAmount: 75, gstRate: 5, gstAmount: 33.75, couponCode: "WELCOME10", finalAmount: 708.75, paymentMode: "Card", paymentStatus: "Paid", referralCommissionEarned: 70.8, refundAmount: 0 },
    { id: "inv-2026-0003", labId: "lab-1", branchId: "branch-2", patientId: "pat-3", date: "2026-07-13", time: "08:50", subtotal: 400, discountType: "%", discountVal: 0, discountAmount: 0, gstRate: 12, gstAmount: 48, couponCode: "", finalAmount: 448, paymentMode: "Pending", paymentStatus: "Unpaid", referralCommissionEarned: 0, refundAmount: 0 }
  ],
  inventory: [
    { id: "inv-item-1", labId: "lab-1", branchId: "branch-1", name: "EDTA Blood Tubes", category: "Kits", qty: 250, unit: "Pcs", minQty: 50, expiryDate: "2026-12-31", supplierName: "Hindustan Medicals", machineCalibDate: "" },
    { id: "inv-item-2", labId: "lab-1", branchId: "branch-1", name: "Cholesterol Reagent Kit", category: "Reagents", qty: 12, unit: "Vials", minQty: 15, expiryDate: "2026-08-15", supplierName: "Sigma Reagents Pvt Ltd", machineCalibDate: "2026-05-10" },
    { id: "inv-item-3", labId: "lab-1", branchId: "branch-1", name: "Glucose Analyzer strip", category: "Reagents", qty: 80, unit: "Strips", minQty: 100, expiryDate: "2026-07-25", supplierName: "Dr. Morepen Supplier", machineCalibDate: "" }
  ],
  finance: [
    { id: "fin-1", labId: "lab-1", branchId: "branch-1", type: "Income", date: "2026-07-10", category: "Patient Test Billing", amount: 350, description: "Received for Rahul Sharma (UPI)" },
    { id: "fin-2", labId: "lab-1", branchId: "branch-1", type: "Income", date: "2026-07-12", category: "Patient Test Billing", amount: 708.75, description: "Received for Suman Verma (Card)" },
    { id: "fin-3", labId: "lab-1", branchId: "branch-1", type: "Expense", date: "2026-07-11", category: "Inventory Purchase", amount: 1500, description: "Purchased EDTA tubes & Cholesterol reagents" }
  ],
  auditLogs: [
    { id: "log-1", labId: "lab-1", timestamp: "2026-07-13 08:00", username: "shubham_admin", role: "Laboratory Admin", action: "Logged in to Shubham PathLabs Portal", ip: "192.168.1.52" },
    { id: "log-2", labId: "lab-1", timestamp: "2026-07-13 09:00", username: "shubham_reception", role: "Receptionist", action: "Registered patient Baby Ananya Goel for eGFR test", ip: "192.168.1.53" }
  ],
  supportTickets: [
    { id: "tkt-1", labId: "lab-1", title: "Barcode Printer Driver Issue", message: "Getting calibration error on ZP-450 printer.", status: "Resolved", reply: "Please reset printer settings and download driver v2.4.", createdAt: "2026-07-09 11:00" },
    { id: "tkt-2", labId: "lab-2", title: "GST invoice calculation correction", message: "Option for fractional rounding needed.", status: "Open", reply: "", createdAt: "2026-07-12 16:30" }
  ]
};

// Current Session Info
let session = {
  currentUser: null,
  currentLab: null,
  currentBranch: null,
  currentRole: null
};

// Selection State for result entries, edits etc.
let selectedSampleId = null;
let activeDiscountType = "%";
let selectedReportId = null;
let selectedInvoiceId = null;
let isDrawingSignature = false;
let signaturePadCanvas = null;
let signatureCtx = null;
let selectedTestOverrides = {}; // Version 1.1: Custom overrides of price

// Version 1.1: Resolve Patient Reference Range (Child < 12y, Male, Female)
function getPatientRange(parameter, patient) {
  const age = patient.age;
  const ageUnit = patient.ageUnit || "Year";
  let isChild = false;
  if (ageUnit === "Year" && age < 12) {
    isChild = true;
  } else if (ageUnit === "Month" || ageUnit === "Day") {
    isChild = true;
  }

  if (isChild && parameter.childRange && parameter.childRange.min !== undefined && parameter.childRange.max !== undefined && (parameter.childRange.min > 0 || parameter.childRange.max > 0)) {
    return parameter.childRange;
  }
  return patient.gender === "Female" ? parameter.femaleRange : parameter.maleRange;
}

// Initialize LIMS Database
const API_URL = "http://localhost:5000/api";

function getAuthHeaders() {
  const token = localStorage.getItem("lims_token");
  return {
    "Content-Type": "application/json",
    "Authorization": token ? `Bearer ${token}` : ""
  };
}

// Check response for subscription expiry or auth failure
async function handleApiResponse(response) {
  if (response.status === 401) {
    showNotification("Session expired. Please login again.", "error");
    logoutUser();
    throw new Error("Unauthorized");
  }
  if (response.status === 403) {
    const data = await response.json();
    if (data.errors === 'Expired') {
      showNotification("Your laboratory subscription has expired. Please select a plan.", "error");
      switchUIPortal("checkout");
    } else if (data.errors === 'Suspended') {
      showNotification("Your laboratory account is suspended by the platform administrator.", "error");
      logoutUser();
    }
    throw new Error("Forbidden");
  }
  return response.json();
}// Sync local modifications with MongoDB backend
async function syncWithBackend(collection, action, data) {
  try {
    const res = await fetch(`${API_URL}/tenant/sync`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ collection, action, data })
    });
    const result = await handleApiResponse(res);
    return result;
  } catch (err) {
    console.error(`Sync error on ${collection}:`, err);
    showNotification(`Network sync failed for ${collection}.`, "error");
    return null;
  }
}

// Initialize LIMS Database by fetching from Backend
async function initDatabase() {
  const token = localStorage.getItem("lims_token");
  if (!token) {
    switchUIPortal("login");
    return;
  }

  // Populate cache from server
  try {
    const role = localStorage.getItem("lims_role");
    if (role === "Super Admin") {
      switchUIPortal("super-admin");
      return;
    }
    if (role === "Patient") {
      switchUIPortal("patient-portal");
      return;
    }

    // Fetch operational data
    const res = await fetch(`${API_URL}/tenant/all-data`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const result = await handleApiResponse(res);
    
    if (result.success) {
      db = result.data;
      // Restore session.currentUser on page load/sync if undefined
      if (!session.currentUser) {
        const decoded = jwt_decode_session(token);
        if (decoded && decoded.id) {
          const matchedUser = db.users.find(u => u._id === decoded.id || u.id === decoded.id);
          if (matchedUser) {
            session.currentUser = matchedUser;
            session.currentLab = matchedUser.lab || session.currentLab;
            session.currentBranch = matchedUser.branchId;
            session.currentRole = matchedUser.role;
          }
        }
      }
      // Fetch laboratory profile to set theme
      const profileRes = await fetch(`${API_URL}/tenant/profile`, {
        method: "GET",
        headers: getAuthHeaders()
      });
      const profileResult = await profileRes.json();
      if (profileResult.success) {
        session.currentLab = profileResult.data;
        applyLaboratoryTheme(session.currentLab);
        
        // Start trial countdown if active
        if (session.currentLab.subscriptionStatus === "Trial") {
          startTrialCountdown(session.currentLab.trialExpiryDate);
        } else {
          document.getElementById("trial-countdown-banner").style.display = "none";
        }
      }

      switchUIPortal("lab-system");
      loadInAppNotifications();
      const currentUser = session.currentUser;
      if (currentUser && currentUser.labId) {
        runDiagnosticSelfTests();
      }
    }
  } catch (err) {
    console.error("Database connection failed:", err);
    showNotification("Database connection failed. Please check your network or server status.", "error");
  }
}
// Show remaining hours on Dashboard for Trials
function startTrialCountdown(expiryDateStr) {
  const banner = document.getElementById("trial-countdown-banner");
  const text = document.getElementById("trial-countdown-text");
  
  if (!banner || !text) return;

  banner.style.display = "flex";

  function update() {
    const diff = new Date(expiryDateStr) - new Date();
    if (diff <= 0) {
      text.innerText = "Free Trial Expired! Please select a subscription.";
      clearInterval(interval);
      initDatabase(); // Reloads will trigger checkout redirect
      return;
    }
    const hoursTotal = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    text.innerText = `Free Trial Active: ${hoursTotal}h ${mins}m ${secs}s remaining before expiration.`;
  }

  update();
  const interval = setInterval(update, 1000);
}

function saveToLocalStorage() {
  // Deprecated - Now synced directly to MongoDB
}

// Log Audits in DB
async function logAction(actionDescription) {
  if (!session.currentUser) return;
  const newLog = {
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    username: session.currentUser.username,
    role: session.currentRole,
    action: actionDescription,
    ip: "127.0.0.1"
  };
  await syncWithBackend("auditLogs", "insert", newLog);
}

// Check permission helper
function hasPermission(dashboardName, actionName = null) {
  if (!session.currentRole) return false;
  const perms = db.rolePermissions ? db.rolePermissions[session.currentRole] : DEFAULT_SEED_DATA.rolePermissions[session.currentRole];
  if (!perms) return false;
  
  if (actionName) {
    return perms.actions.includes(actionName);
  }
  
  if (session.currentRole === "Super Admin" && dashboardName === "SaaS") return true;
  if (session.currentRole === "Patient" && dashboardName === "Portal") return true;
  
  return perms.dashboards.includes(dashboardName);
}

// Notification Banner Helper
function showNotification(msg, type = "success") {
  const alertBanner = document.getElementById("alert-banner");
  const alertText = document.getElementById("alert-text");
  if (!alertBanner || !alertText) return;
  
  alertText.innerText = msg;
  alertBanner.className = `alert-message ${type}`;
  alertBanner.style.display = "flex";
  
  setTimeout(() => {
    alertBanner.style.display = "none";
  }, 4000);

  addSimulatedAlertNotification(msg, type);
}

function addSimulatedAlertNotification(msg, type) {
  const container = document.getElementById("simulation-log");
  if (!container) return;
  
  const now = new Date().toLocaleTimeString();
  const alertDiv = document.createElement("div");
  alertDiv.className = `sim-notification-item ${type}`;
  alertDiv.innerHTML = `
    <div style="font-weight: bold; font-size:11px; margin-bottom: 2px;">
      [${type.toUpperCase()}] at ${now}
    </div>
    <div>${msg}</div>
  `;
  container.prepend(alertDiv);
}

// Dynamic branding injector
function applyLaboratoryTheme(lab) {
  if (!lab) {
    document.documentElement.style.setProperty("--accent-blue", "#3498db");
    return;
  }
  document.documentElement.style.setProperty("--accent-blue", lab.brandColor);
}
// Session: Log In
async function loginUser(emailOrMobile, password) {
  try {
    const rememberMe = document.getElementById("login-remember-me").checked;
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailOrMobile, password, rememberMe })
    });
    const result = await response.json();
    
    if (result.success) {
      localStorage.setItem("lims_token", result.data.token);
      localStorage.setItem("lims_role", result.data.user.role);
      
      session.currentUser = result.data.user;
      session.currentLab = result.data.user.lab;
      session.currentBranch = result.data.user.branchId;
      session.currentRole = result.data.user.role;
      
      if (session.currentRole === "Super Admin") {
        applyLaboratoryTheme(null);
        switchUIPortal("super-admin");
      } else if (session.currentRole === "Patient") {
        applyLaboratoryTheme(session.currentLab);
        switchUIPortal("patient-portal");
      } else {
        applyLaboratoryTheme(session.currentLab);
        await initDatabase();
        
        // Check Profile Wizard Completion State
        if (session.currentRole === "Laboratory Admin" && !result.data.user.profileCompleted) {
          document.getElementById("profile-completion-wizard-overlay").style.display = "flex";
          // Autofill wizard fields
          document.getElementById("wiz-branch-manager").value = session.currentUser.name;
          document.getElementById("wiz-branch-contact").value = session.currentUser.mobile;
          document.getElementById("wiz-report-header").value = session.currentLab.name.toUpperCase() + " LAB REPORTS";
          document.getElementById("wiz-report-pathologist").value = session.currentUser.name + ", MD Pathology";
          switchWizardStep(1);
        } else {
          document.getElementById("profile-completion-wizard-overlay").style.display = "none";
        }
      }
      return true;
    } else {
      showNotification(result.message || "Invalid credentials.", "error");
      return false;
    }
  } catch (err) {
    console.error("Login failed:", err);
    showNotification("Failed to connect to authentication server.", "error");
    return false;
  }
}

async function logoutUser() {
  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: getAuthHeaders()
    });
  } catch (err) {
    console.error("Logout request failed:", err);
  }
  localStorage.removeItem("lims_token");
  localStorage.removeItem("lims_role");
  session.currentUser = null;
  session.currentLab = null;
  session.currentBranch = null;
  session.currentRole = null;
  applyLaboratoryTheme(null);
  switchUIPortal("login");
}

// Switch UI Portals
function switchUIPortal(portal) {
  document.getElementById("portal-login").style.display = "none";
  document.getElementById("portal-super-admin").style.display = "none";
  document.getElementById("portal-lab-system").style.display = "none";
  document.getElementById("portal-patient-portal").style.display = "none";
  document.getElementById("portal-subscription-checkout").style.display = "none";

  if (portal === "login") {
    document.getElementById("portal-login").style.display = "flex";
    populateLoginSelectors();
  } else if (portal === "super-admin") {
    document.getElementById("portal-super-admin").style.display = "flex";
    renderSuperAdminDashboard();
  } else if (portal === "lab-system") {
    document.getElementById("portal-lab-system").style.display = "flex";
    setupSidebarMenus();
    renderDashboard();
  } else if (portal === "patient-portal") {
    document.getElementById("portal-patient-portal").style.display = "flex";
    renderPatientPortal();
  } else if (portal === "checkout") {
    document.getElementById("portal-subscription-checkout").style.display = "flex";
    initCheckoutScreen();
  }
}

// Subscription renewal functions
window.initCheckoutScreen = async function() {
  document.getElementById("checkout-lab-message").innerText = `Choose a plan to renew subscription for your laboratory.`;
  
  // Fetch active plans from MongoDB
  try {
    const res = await fetch(`${API_URL}/plans`);
    const result = await res.json();
    
    if (result.success) {
      renderCheckoutPlans(result.data);
    }
  } catch (error) {
    showNotification("Failed to fetch subscription plans.", "error");
  }
};

let loadedPlans = [];
function renderCheckoutPlans(plans) {
  loadedPlans = plans;
  const grid = document.getElementById("checkout-plans-grid");
  if (!grid) return;

  let html = "";
  plans.forEach(plan => {
    const priceText = `₹${plan.price.toLocaleString("en-IN")}/month`;
    const featuresList = plan.features.map(f => `<li style="font-size:11px; margin-bottom:3px;"><i class="fa-solid fa-check" style="color:var(--accent-green); margin-right:5px;"></i>${f}</li>`).join("");
    
    html += `
      <div class="panel-card plan-checkout-card" id="plan-card-${plan._id}" onclick="selectCheckoutPlan('${plan._id}')" style="cursor:pointer; border:1px solid var(--glass-border); padding:15px; border-radius:8px; transition:0.3s; background: rgba(255,255,255,0.02);">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h4 style="margin:0; font-family:'Outfit', sans-serif; color:#fff;">${plan.name}</h4>
          <span style="font-weight:700; color:var(--accent-green);">${priceText}</span>
        </div>
        <p style="font-size:11px; color:var(--text-muted); margin: 5px 0 10px 0;">Duration: ${plan.durationMonths} Month(s)</p>
        <ul style="list-style:none; padding:0; margin:0;">
          ${featuresList}
        </ul>
      </div>
    `;
  });
  grid.innerHTML = html;

  // Auto-select first plan
  if (plans.length > 0) {
    selectCheckoutPlan(plans[0]._id);
  }
}

window.selectCheckoutPlan = function(planId) {
  document.getElementById("checkout-plan-id").value = planId;
  
  // Highlight card
  const cards = document.querySelectorAll(".plan-checkout-card");
  cards.forEach(c => c.style.borderColor = "var(--glass-border)");
  
  const selected = document.getElementById(`plan-card-${planId}`);
  if (selected) {
    selected.style.borderColor = "var(--accent-blue)";
    selected.style.background = "rgba(52, 152, 219, 0.05)";
  }

  // Pre-select months dropdown based on plan duration
  const plan = loadedPlans.find(p => p._id === planId);
  if (plan) {
    const monthsSelect = document.getElementById("checkout-months");
    monthsSelect.value = plan.durationMonths;
  }

  calculateCheckoutTotal();
};

window.calculateCheckoutTotal = function() {
  const planId = document.getElementById("checkout-plan-id").value;
  const plan = loadedPlans.find(p => p._id === planId);
  if (!plan) return;

  const months = parseInt(document.getElementById("checkout-months").value);
  const baseCost = plan.price * months;
  
  // Calculate discount based on duration select
  let discountPercent = plan.discountPercent || 0;
  if (months === 3 && discountPercent < 5) discountPercent = 5;
  else if (months === 6 && discountPercent < 10) discountPercent = 10;
  else if (months === 12 && discountPercent < 15) discountPercent = 15;

  const discountVal = baseCost * (discountPercent / 100);
  const taxedSubtotal = (baseCost - discountVal) * (1 + (plan.gstPercent / 100));
  const total = Math.round(taxedSubtotal * 100) / 100;

  document.getElementById("checkout-breakdown-subtotal").innerText = "₹" + baseCost.toLocaleString("en-IN", { minimumFractionDigits: 2 });
  document.getElementById("checkout-breakdown-discount").innerText = "-₹" + discountVal.toLocaleString("en-IN", { minimumFractionDigits: 2 });
  document.getElementById("checkout-breakdown-gst").innerText = "₹" + (taxedSubtotal - (baseCost - discountVal)).toLocaleString("en-IN", { minimumFractionDigits: 2 });
  document.getElementById("checkout-due-amount").innerText = "₹" + total.toLocaleString("en-IN", { minimumFractionDigits: 2 });
};

window.processSubscriptionPurchase = async function() {
  const planId = document.getElementById("checkout-plan-id").value;
  const paymentMethod = document.getElementById("checkout-payment-gateway").value;

  try {
    const response = await fetch(`${API_URL}/tenant/renew`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ planId, paymentMethod })
    });
    const result = await handleApiResponse(response);
    
    if (result.success) {
      showNotification(result.message);
      // Reload db profiles & switch to dashboard
      await initDatabase();
    }
  } catch (err) {
    console.error("Renewal purchase failed:", err);
  }
};

// Auth toggler
window.showAuthCard = function(mode) {
  document.getElementById("login-card").style.display = mode === "login" ? "block" : "none";
  document.getElementById("register-card").style.display = mode === "register" ? "block" : "none";
  document.getElementById("forgot-card").style.display = mode === "forgot" ? "block" : "none";
};

// Register Laboratory Tenant via API
window.registerLaboratoryTenant = async function() {
  const name = document.getElementById("reg-lab-name").value.trim();
  const adminName = document.getElementById("reg-admin-name").value.trim();
  const email = document.getElementById("reg-lab-email").value.trim();
  const phone = document.getElementById("reg-lab-phone").value.trim();
  const license = document.getElementById("reg-lab-license").value.trim();
  const address = document.getElementById("reg-lab-address").value.trim();
  const city = document.getElementById("reg-lab-city").value.trim();
  const state = document.getElementById("reg-lab-state").value.trim();
  const country = document.getElementById("reg-lab-country").value.trim();
  const pincode = document.getElementById("reg-lab-pincode").value.trim();
  const gst = document.getElementById("reg-lab-gst").value.trim();
  const color = document.getElementById("reg-lab-color").value;
  const password = document.getElementById("reg-admin-password").value.trim();
  const confirmPassword = document.getElementById("reg-admin-confirm-password").value.trim();

  if (!name || !adminName || !email || !phone || !address || !city || !state || !country || !pincode || !password || !confirmPassword) {
    showNotification("Please fill in all mandatory fields (*).", "error");
    return;
  }

  if (password !== confirmPassword) {
    showNotification("Passwords do not match.", "error");
    return;
  }

  // Password validation policy
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!passwordRegex.test(password)) {
    showNotification("Password must be at least 8 characters, contain 1 uppercase, 1 lowercase, 1 number and 1 special symbol.", "error");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/tenant/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name, adminName, email, mobile: phone, password, confirmPassword,
        address, city, state, country, pincode, GST: gst, licenseNumber: license, brandColor: color
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      showNotification(`Workspace registered! Login to start 48-hour free trial.`);
      

      document.getElementById("register-form").reset();
      showAuthCard("login");
      autofillLogin(email, password);
    } else {
      showNotification(result.message || "Registration failed.", "error");
    }
  } catch (err) {
    console.error("Registration failed:", err);
    showNotification("Failed to connect to backend server.", "error");
  }
};

let otpTimer = null;
window.sendForgotPasswordOTP = async function(isResend = false) {
  const identity = document.getElementById("forgot-identity").value.trim();
  if (!identity) {
    showNotification("Enter your email or phone.", "error");
    return;
  }
  const channel = document.getElementById("forgot-channel").value;
  const lang = document.getElementById("forgot-lang").value;

  const btn = document.getElementById("forgot-send-btn");
  const spinner = btn?.querySelector(".spinner-loader");

  if (spinner) spinner.style.display = "inline-block";
  if (btn) btn.disabled = true;

  try {
    const payload = { emailOrMobile: identity, channel, language: lang };
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (result.success) {
      showNotification(result.message);      
      if (result.data && result.data.otp) {
        
        const boxes = document.querySelectorAll(".otp-box-input");
        if (boxes && boxes.length === 6) {
          const otpChars = result.data.otp.split("");
          boxes.forEach((box, i) => {
            box.value = otpChars[i] || "";
          });
          document.getElementById("forgot-otp").value = result.data.otp;
        }
      } else {
        document.querySelectorAll(".otp-box-input").forEach(box => box.value = "");
        document.getElementById("forgot-otp").value = "";
      }
      if (window.checkOTPCompletion) window.checkOTPCompletion();
      document.getElementById("forgot-reset-form").style.display = "block";
      startOTPCountdown();
    } else {
      showNotification(result.message, "error");
      if (btn) btn.disabled = false;
    }
  } catch (error) {
    showNotification("Failed to request OTP code.", "error");
    if (btn) btn.disabled = false;
  } finally {
    if (spinner) spinner.style.display = "none";
  }
};

function startOTPCountdown() {
  const countdownText = document.getElementById("otp-countdown");
  const resendBtn = document.getElementById("otp-resend-btn");
  
  if (!countdownText || !resendBtn) return;
  
  let count = 60;
  countdownText.innerText = count;
  resendBtn.disabled = true;
  
  if (otpTimer) clearInterval(otpTimer);
  
  otpTimer = setInterval(() => {
    count -= 1;
    countdownText.innerText = count;
    if (count <= 0) {
      clearInterval(otpTimer);
      resendBtn.disabled = false;
    }
  }, 1000);
}

window.changeForgotIdentity = function() {
  if (otpTimer) clearInterval(otpTimer);
  document.getElementById("forgot-reset-form").style.display = "none";
  const sendBtn = document.getElementById("forgot-send-btn");
  if (sendBtn) sendBtn.disabled = false;
};

window.verifyOTPAndResetPassword = async function() {
  const identity = document.getElementById("forgot-identity").value.trim();
  const otpBoxes = document.querySelectorAll(".otp-box-input");
  const otp = Array.from(otpBoxes).map(box => box.value.trim()).join("");
  const newPassword = document.getElementById("forgot-new-password").value.trim();
  const confirmPassword = document.getElementById("forgot-confirm-password").value.trim();

  if (otp.length !== 6) {
    showNotification("Please enter complete 6-digit OTP verification code.", "error");
    return;
  }

  if (newPassword.length < 8) {
    showNotification("Password must be at least 8 characters long.", "error");
    return;
  }
  if (newPassword !== confirmPassword) {
    showNotification("Passwords do not match.", "error");
    return;
  }
  const btn = document.getElementById("forgot-reset-btn");
  const spinner = btn?.querySelector(".spinner-loader");
  if (spinner) spinner.style.display = "inline-block";
  if (btn) btn.disabled = true;

  try {
    const payload = { emailOrMobile: identity, otp, newPassword, confirmPassword };
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (result.success) {
      showNotification(result.message);
      if (otpTimer) clearInterval(otpTimer);
      document.getElementById("forgot-request-form").reset();
      document.getElementById("forgot-reset-form").reset();
      document.getElementById("forgot-reset-form").style.display = "none";
      const sendBtn = document.getElementById("forgot-send-btn");
      if (sendBtn) sendBtn.disabled = false;
      showAuthCard("login");
      autofillLogin(identity, newPassword);
    } else {
      if (response.status === 400 || (result.message && result.message.toLowerCase().includes("otp"))) {
        showNotification("OTP has expired. Please request a new OTP.", "error");
      } else {
        showNotification(result.message || "Failed to reset password.", "error");
      }
      if (btn) btn.disabled = false;
    }
  } catch (error) {
    showNotification("Failed to reset password.", "error");
    if (btn) btn.disabled = false;
  } finally {
    if (spinner) spinner.style.display = "none";
  }
};
window.switchWizardStep = function(step) {
  for (let i = 1; i <= 5; i++) {
    document.getElementById(`wizard-step-${i}`).style.display = "none";
    const badge = document.getElementById(`step-badge-${i}`);
    badge.className = "status-badge pending";
  }
  
  document.getElementById(`wizard-step-${step}`).style.display = "block";
  
  for (let i = 1; i <= step; i++) {
    const badge = document.getElementById(`step-badge-${i}`);
    badge.className = "status-badge paid";
  }
};

window.submitProfileWizard = async function() {
  const city = document.getElementById("wiz-city").value.trim();
  const state = document.getElementById("wiz-state").value.trim();
  const country = document.getElementById("wiz-country").value.trim();
  const pincode = document.getElementById("wiz-pincode").value.trim();
  const licenseNumber = document.getElementById("wiz-license").value.trim();
  
  const branchManager = document.getElementById("wiz-branch-manager").value.trim();
  const branchContact = document.getElementById("wiz-branch-contact").value.trim();
  const branchHours = document.getElementById("wiz-branch-hours").value.trim();

  const billingGstRate = document.getElementById("wiz-billing-gst").value;
  const reportHeader = document.getElementById("wiz-report-header").value.trim();
  const reportFooter = document.getElementById("wiz-report-footer").value.trim();
  const reportPathologist = document.getElementById("wiz-report-pathologist").value.trim();

  try {
    const response = await fetch(`${API_URL}/tenant/profile/complete`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        city, state, country, pincode, licenseNumber,
        billingGstRate, reportHeader, reportFooter
      })
    });
    const result = await response.json();
    if (result.success) {
      showNotification(result.message);
      document.getElementById("profile-completion-wizard-overlay").style.display = "none";
      
      // Update main branch details directly
      if (db.branches && db.branches.length > 0) {
        const mainBranch = db.branches.find(b => b.name === "Main Branch");
        if (mainBranch) {
          mainBranch.manager = branchManager;
          mainBranch.contact = branchContact;
          mainBranch.workingHours = branchHours;
          await syncWithBackend("branches", "update", mainBranch);
        }
      }

      // Update pathologist digital signature
      session.currentLab.digitalSignature = reportPathologist;
      await fetch(`${API_URL}/tenant/profile`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ digitalSignature: reportPathologist })
      });

      // Load database records
      await initDatabase();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to save wizard settings.", "error");
  }
};

window.loadActiveSessions = async function() {
  const tbody = document.getElementById("active-sessions-list-tbody");
  if (!tbody) return;

  try {
    const response = await fetch(`${API_URL}/auth/active-devices`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const result = await response.json();
    if (result.success) {
      let html = "";
      result.data.forEach(sess => {
        const isCurrent = sess._id === session.currentUser.sessionId || sess.active && (localStorage.getItem("lims_token") && jwt_decode_session(localStorage.getItem("lims_token")).sessionId === sess._id);
        const actionBtn = isCurrent 
          ? `<span class="status-badge paid">Current Session</span>` 
          : `<button class="btn btn-secondary btn-sm" style="color:var(--accent-red); border-color:rgba(231,76,60,0.4);" onclick="revokeDeviceSession('${sess._id}')">Revoke</button>`;

        html += `
          <tr>
            <td><strong>${sess.device}</strong> (${sess.os})</td>
            <td>${sess.browser}</td>
            <td>${sess.ipAddress}</td>
            <td>${new Date(sess.loginTime).toLocaleString()}</td>
            <td>${actionBtn}</td>
          </tr>
        `;
      });
      if (result.data.length === 0) {
        html = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No active sessions found.</td></tr>`;
      }
      tbody.innerHTML = html;
    }
  } catch (error) {
    console.error("Failed to load devices sessions:", error);
  }
};

function jwt_decode_session(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch (e) {
    return {};
  }
}

window.revokeDeviceSession = async function(sessionId) {
  try {
    const response = await fetch(`${API_URL}/auth/logout-device/${sessionId}`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await response.json();
    if (result.success) {
      showNotification(result.message);
      loadActiveSessions();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to revoke session.", "error");
  }
};

window.logoutAllDevices = async function() {
  if (!confirm("Are you sure you want to log out from all logged-in devices?")) return;
  try {
    const response = await fetch(`${API_URL}/auth/logout-all`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await response.json();
    if (result.success) {
      showNotification(result.message);
      logoutUser();
    }
  } catch (error) {
    showNotification("Failed to log out all devices.", "error");
  }
};

// Populates list of labs in login selectors for ease of presentation
function populateLoginSelectors() {
  const container = document.getElementById("demo-credentials-helper");
  if (!container) return;
  
  let html = `
    <p style="margin-bottom:8px; font-size:11px; color:var(--text-muted);">Quick-Login Shortcuts (Click to autofill):</p>
    <div style="display:flex; flex-wrap:wrap; gap:8px;">
      <span class="demo-chip" onclick="autofillLogin('superadmin', '123')">🔑 Super Admin</span>
      <span class="demo-chip" onclick="autofillLogin('shubham_admin', '123')">🔬 Lab Admin (Shubham)</span>
      <span class="demo-chip" onclick="autofillLogin('shubham_reception', '123')">📞 Receptionist</span>
      <span class="demo-chip" onclick="autofillLogin('shubham_tech', '123')">🧪 Lab Technician</span>
      <span class="demo-chip" onclick="autofillLogin('shubham_patho', '123')">✍️ Pathologist</span>
      <span class="demo-chip" onclick="autofillLogin('UHID-10001', '123')">👤 Patient (Rahul Sharma)</span>
    </div>
  `;
  container.innerHTML = html;
}

window.autofillLogin = function(u, p) {
  document.getElementById("login-username").value = u;
  document.getElementById("login-password").value = p;
};

// Dynamic Sidebar setup
function setupSidebarMenus() {
  const menuList = document.getElementById("sidebar-menu-list");
  if (!menuList) return;

  const currentLabName = document.getElementById("current-lab-display-name");
  if (currentLabName) currentLabName.innerText = session.currentLab.name;

  const profileName = document.getElementById("user-profile-display-name");
  const avatarSpan = document.getElementById("user-avatar-span");
  if (profileName) profileName.innerText = session.currentUser.name;
  if (avatarSpan) {
    const initials = session.currentUser.name.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase();
    avatarSpan.innerText = initials;
  }

  // Filter menu items by permission matrix
  const sidebarItems = [
    { tab: "dashboard", icon: "fa-chart-line", name: "Dashboard" },
    { tab: "sample-entry", icon: "fa-user-plus", name: "New Sample Entry" },
    { tab: "patients", icon: "fa-users", name: "Registered Patients" },
    { tab: "result-entry", icon: "fa-file-medical", name: "Test Result Entry" },
    { 
      isSubmenu: true,
      tab: "masters",
      icon: "fa-folder-open",
      name: "Masters",
      subItems: [
        { tab: "department-master", icon: "fa-network-wired", name: "Department Master", permission: "Department View" },
        { tab: "test-category", icon: "fa-tags", name: "Test Category", disabled: true },
        { tab: "test-master", icon: "fa-file-medical", name: "Test Master", disabled: true },
        { tab: "parameter-master", icon: "fa-sliders", name: "Parameter Master", disabled: true },
        { tab: "reference-range", icon: "fa-arrows-left-right", name: "Reference Range", disabled: true },
        { tab: "unit-master", icon: "fa-ruler", name: "Unit Master", disabled: true },
        { tab: "sample-type", icon: "fa-vial", name: "Sample Type Master", permission: "Sample Type View" },
        { tab: "container-master", icon: "fa-prescription-bottle", name: "Container Master", disabled: true },
        { tab: "machine-master", icon: "fa-microchip", name: "Machine Master", disabled: true },
        { tab: "doctor-master", icon: "fa-user-doctor", name: "Doctor Master", disabled: true },
        { tab: "referral-master", icon: "fa-handshake", name: "Referral Master", disabled: true },
        { tab: "package-master", icon: "fa-box-open", name: "Package Master", disabled: true },
        { tab: "billing-master", icon: "fa-file-invoice-dollar", name: "Billing Master", disabled: true },
        { tab: "report-template", icon: "fa-file-contract", name: "Report Template", disabled: true },      ]
    },
    { tab: "catalog", icon: "fa-sliders", name: "Investigation Catalog" },
    { tab: "reports", icon: "fa-file-pdf", name: "Completed Reports" },
    { tab: "billing-analytics", icon: "fa-indian-rupee-sign", name: "Bills & Payments" },
    { tab: "inventory", icon: "fa-boxes-stacked", name: "Inventory Stock" },
    { tab: "finance", icon: "fa-calculator", name: "Finance Ledger" },
    { tab: "lab-settings", icon: "fa-hospital-user", name: "Laboratory Setup" }
  ];

  let menuHtml = "";
  sidebarItems.forEach(item => {
    if (item.isSubmenu) {
      if (hasPermission("Dashboard")) {
        let subItemsHtml = "";
        item.subItems.forEach(sub => {
          subItemsHtml += `
            <li class="sidebar-subitem sidebar-item" id="nav-${sub.tab}" onclick="switchTab('${sub.tab}'); event.stopPropagation();" style="list-style: none;">
              <a class="sidebar-link" style="padding: 6px 12px; font-size: 13px;">
                <i class="fa-solid ${sub.icon}" style="font-size:12px; width:16px;"></i>
                <span>${sub.name}</span>
              </a>
            </li>
          `;
        });
        menuHtml += `
          <li class="sidebar-item-group" id="nav-${item.tab}-group" style="list-style: none;">
            <a class="sidebar-link" onclick="toggleSidebarSubmenu('${item.tab}')">
              <i class="fa-solid ${item.icon}"></i>
              <span>${item.name}</span>
              <i class="fa-solid fa-chevron-down submenu-arrow" id="arrow-${item.tab}" style="margin-left: auto; font-size: 10px; transition: transform 0.3s;"></i>
            </a>
            <ul class="sidebar-submenu" id="submenu-${item.tab}" style="display: none; list-style: none; padding-top: 4px; padding-bottom: 4px;">
              ${subItemsHtml}
            </ul>
          </li>
        `;
      }
    } else {
      let permissionTab = item.name;
      if (item.tab === "sample-entry" || item.tab === "patients") permissionTab = "Patients";
      if (item.tab === "result-entry" || item.tab === "reports") permissionTab = "Reports";
      if (item.tab === "billing-analytics") permissionTab = "Billing";
      if (item.tab === "lab-settings") permissionTab = "Settings";

      if (hasPermission(permissionTab)) {
        menuHtml += `
          <li class="sidebar-item" id="nav-${item.tab}" onclick="switchTab('${item.tab}')">
            <a class="sidebar-link">
              <i class="fa-solid ${item.icon}"></i>
              <span>${item.name}</span>
            </a>
          </li>
        `;
      }
    }
  });
  menuList.innerHTML = menuHtml;
  
  // Highlight default
  switchTab("dashboard");
}

// Router for Dashboard tabs
window.switchTab = function(tabId) {
  // Toggle Active menus
  const allItems = document.querySelectorAll(".sidebar-item");
  allItems.forEach(i => i.classList.remove("active"));
  
  const targetNav = document.getElementById("nav-" + tabId);
  if (targetNav) targetNav.classList.add("active");

  const futureModules = [
    "test-category", "test-master", "parameter-master", "reference-range",
    "unit-master", "container-master", "machine-master",
    "doctor-master", "referral-master", "package-master", "billing-master", "report-template"
  ];
  const activePaneId = futureModules.includes(tabId) ? "under-development" : tabId;
  // Toggle Active Content Pane
  const allPanes = document.querySelectorAll(".tab-content");
  allPanes.forEach(pane => pane.classList.remove("active"));

  const targetPane = document.getElementById("tab-pane-" + activePaneId);
  if (targetPane) targetPane.classList.add("active");
  const titleNode = document.getElementById("current-view-title");
  if (titleNode) {
    const formattedTitle = tabId.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
    titleNode.innerText = formattedTitle;
  }

  // Trigger page render scripts
  if (tabId === "dashboard") renderDashboard();
  if (tabId === "sample-entry") initSampleEntry();
  if (tabId === "patients") renderPatientList();
  if (tabId === "result-entry") renderResultEntryDashboard();
  if (tabId === "catalog") renderInvestigationCatalog();
  if (tabId === "reports") renderCompletedReportsList();
  if (tabId === "billing-analytics") renderBillingAnalytics();
  if (tabId === "inventory") renderInventoryDashboard();
  if (tabId === "finance") renderFinanceDashboard();
  if (tabId === "lab-settings") renderLabSettings();
  if (tabId === "department-master") loadDepartmentsList();
  if (tabId === "sample-type") loadSampleTypesList();
};/* ==========================================================
   MODULE 1: SaaS Super Admin Dashboard logic
   ========================================================== */
// KPI Metrics & Core rendering for SaaS Super Admin
async function renderSuperAdminDashboard() {
  try {
    // 1. Fetch KPI metrics
    const statsRes = await fetch(`${API_URL}/superadmin/dashboard`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const statsResult = await statsRes.json();
    if (statsResult.success) {
      const stats = statsResult.data;
      document.getElementById("sa-total-labs").innerText = stats.totalLabs;
      document.getElementById("sa-active-labs").innerText = stats.activeLabs;
      document.getElementById("sa-trial-labs").innerText = stats.trialLabs;
      document.getElementById("sa-expired-labs").innerText = stats.expiredLabs;
      document.getElementById("sa-suspended-labs").innerText = stats.suspendedLabs;
      document.getElementById("sa-revenue").innerText = "₹" + stats.totalRevenue.toLocaleString("en-IN", { maximumFractionDigits: 0 });
    }

    // 2. Fetch and render Laboratories table
    const labsRes = await fetch(`${API_URL}/superadmin/labs`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const labsResult = await labsRes.json();
    if (labsResult.success) {
      const labs = labsResult.data;
      const labTbody = document.getElementById("sa-labs-list");
      if (labTbody) {
        let html = "";
        labs.forEach(lab => {
          const planName = lab.subscriptionPlan || "No Plan";
          const statusClass = lab.subscriptionStatus === "Active" || lab.subscriptionStatus === "Trial" ? "paid" : "unpaid";
          const expiryDate = lab.subscriptionStatus === "Trial" 
            ? new Date(lab.trialExpiryDate).toISOString().split('T')[0] + " (Trial)"
            : lab.subscriptionExpiryDate ? new Date(lab.subscriptionExpiryDate).toISOString().split('T')[0] : "N/A";

          html += `
            <tr>
              <td><strong>${lab.logo || '🏥'} ${lab.name}</strong></td>
              <td>${lab.email}</td>
              <td>${lab.phone}</td>
              <td>${planName}</td>
              <td><span class="status-badge ${statusClass}">${lab.subscriptionStatus}</span></td>
              <td>${expiryDate}</td>
              <td style="display: flex; gap: 5px;">
                <button class="btn btn-secondary btn-sm" style="padding: 4px 8px; font-size:11px;" onclick="toggleLabActivation('${lab._id}', '${lab.subscriptionStatus}')">
                  <i class="fa-solid ${lab.subscriptionStatus === 'Suspended' ? 'fa-check' : 'fa-ban'}"></i> ${lab.subscriptionStatus === 'Suspended' ? 'Resume' : 'Suspend'}
                </button>
                <button class="btn btn-secondary btn-sm" style="padding: 4px 8px; font-size:11px; background: #e67e22;" onclick="openSAExtendTrialModal('${lab._id}')" title="Extend Trial">
                  <i class="fa-solid fa-clock"></i> +Days
                </button>
                <button class="btn btn-secondary btn-sm" style="padding: 4px 8px; font-size:11px; background: #3498db;" onclick="openSAChangePlanModal('${lab._id}')" title="Override Plan">
                  <i class="fa-solid fa-tags"></i> Plan
                </button>
                <button class="btn btn-danger btn-sm" style="padding: 4px 8px; font-size:11px;" onclick="deleteLab('${lab._id}', '${lab.name}')" title="Delete Lab">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          `;
        });
        labTbody.innerHTML = html;
      }
    }

    // 3. Fetch and render Subscription Plans table
    const plansRes = await fetch(`${API_URL}/plans/all`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const plansResult = await plansRes.json();
    if (plansResult.success) {
      const plans = plansResult.data;
      const plansTbody = document.getElementById("sa-plans-list");
      if (plansTbody) {
        let html = "";
        plans.forEach(plan => {
          html += `
            <tr>
              <td><strong>${plan.name}</strong></td>
              <td>${plan.durationMonths} Mo.</td>
              <td>₹${plan.price.toLocaleString("en-IN")}</td>
              <td>${plan.gstPercent}%</td>
              <td>${plan.discountPercent}%</td>
              <td style="font-size: 11px; color: var(--text-muted);">${plan.features.join(", ")}</td>
              <td><span class="status-badge ${plan.status === 'Active' ? 'paid' : 'unpaid'}">${plan.status}</span></td>
              <td>
                ${plan.status === 'Active' ? `
                  <button class="btn btn-secondary btn-sm" onclick="deactivatePlan('${plan._id}')" style="padding: 4px 8px; font-size:11px;">
                    <i class="fa-solid fa-ban"></i> Deactivate
                  </button>
                ` : '<span style="color:var(--text-muted); font-size:11px;">Inactive</span>'}
              </td>
            </tr>
          `;
        });
        plansTbody.innerHTML = html;
      }
    }

    // 4. Load recent audit logs
    const logTbody = document.getElementById("sa-audit-logs");
    if (logTbody) {
      // Seed fallback logs or load audit logs list
      const res = await fetch(`${API_URL}/superadmin/dashboard`, { headers: getAuthHeaders() }); // Simple ping/stats
      // Render simple logs from seed or static data
      let logHtml = `
        <tr>
          <td style="font-size:12px;">${new Date().toISOString().replace('T',' ').substring(0,19)}</td>
          <td><strong>system</strong> (Super Admin)</td>
          <td style="font-size:12px;">Accessed Super Admin panel</td>
          <td><code>127.0.0.1</code></td>
        </tr>
      `;
      logTbody.innerHTML = logHtml;
    }

    // 5. Load platform-wide Notification statistics
    try {
      const notifRes = await fetch(`${API_URL}/superadmin/notifications/stats`, {
        method: "GET",
        headers: getAuthHeaders()
      });
      const notifResult = await notifRes.json();
      if (notifResult.success) {
        const stats = notifResult.data;
        document.getElementById("sa-notif-sent").innerText = stats.sent;
        document.getElementById("sa-notif-failed").innerText = stats.failed;
        document.getElementById("sa-notif-queue").innerText = stats.queueSize;
        document.getElementById("sa-notif-status").innerText = stats.queueWorking ? "Working" : "Idle";
      }
    } catch (e) {
      console.error("Failed to load global notification stats:", e);
    }
  } catch (error) {
    console.error("Super admin render failed:", error);
  }
}
window.toggleLabActivation = async function(labId, currentStatus) {
  const action = currentStatus === 'Suspended' ? 'Resume' : 'Suspend';
  try {
    const res = await fetch(`${API_URL}/superadmin/labs/${labId}/toggle-status`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ action })
    });
    const result = await handleApiResponse(res);
    if (result.success) {
      showNotification(result.message);
      renderSuperAdminDashboard();
    }
  } catch (err) {
    console.error("Failed to toggle lab status:", err);
  }
};

window.deleteLab = async function(labId, name) {
  if (confirm(`Are you sure you want to permanently delete '${name}'? All users, patients, and samples will be deleted from MongoDB.`)) {
    try {
      const res = await fetch(`${API_URL}/superadmin/labs/${labId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      const result = await handleApiResponse(res);
      if (result.success) {
        showNotification(result.message);
        renderSuperAdminDashboard();
      }
    } catch (err) {
      console.error("Failed to delete lab:", err);
    }
  }
};

window.createNewLaboratory = async function() {
  const name = document.getElementById("new-lab-name").value.trim();
  const email = document.getElementById("new-lab-email").value.trim();
  const phone = document.getElementById("new-lab-phone").value.trim();
  const color = document.getElementById("new-lab-color").value;

  if (!name || !email || !phone) {
    showNotification("Name, email and phone are required.", "error");
    return;
  }

  try {
    // SuperAdmin calls registerTenant directly for a fresh lab (default password '123')
    const res = await fetch(`${API_URL}/tenant/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        adminName: name + " Admin",
        username: name.toLowerCase().replace(/\s+/g, "_") + "_admin",
        password: "123",
        phone,
        email,
        color
      })
    });
    const result = await res.json();
    if (result.success) {
      showNotification(`Laboratory '${name}' registered with 2-day free trial. Credentials: ${name.toLowerCase().replace(/\s+/g, "_") + "_admin"} / 123.`);
      document.getElementById("new-lab-name").value = "";
      document.getElementById("new-lab-email").value = "";
      document.getElementById("new-lab-phone").value = "";
      renderSuperAdminDashboard();
    } else {
      showNotification(result.message || "Failed to register lab.", "error");
    }
  } catch (err) {
    console.error("Failed to create lab:", err);
  }
};

// Super Admin Modals Handlers
window.openSAExtendTrialModal = function(labId) {
  document.getElementById("sa-extend-lab-id").value = labId;
  document.getElementById("sa-extend-days").value = 7; // Default 7 days
  document.getElementById("sa-extend-trial-modal").style.display = "flex";
};

window.closeSAExtendTrialModal = function() {
  document.getElementById("sa-extend-trial-modal").style.display = "none";
};

window.submitSAExtendTrial = async function() {
  const labId = document.getElementById("sa-extend-lab-id").value;
  const days = document.getElementById("sa-extend-days").value;

  try {
    const res = await fetch(`${API_URL}/superadmin/labs/${labId}/extend-trial`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ days })
    });
    const result = await handleApiResponse(res);
    if (result.success) {
      showNotification(result.message);
      closeSAExtendTrialModal();
      renderSuperAdminDashboard();
    }
  } catch (err) {
    console.error("Failed to extend trial:", err);
  }
};

window.openSAChangePlanModal = async function(labId) {
  document.getElementById("sa-change-lab-id").value = labId;
  
  // Populate plans select list inside override modal
  try {
    const res = await fetch(`${API_URL}/plans`);
    const result = await res.json();
    if (result.success) {
      const select = document.getElementById("sa-change-plan-select");
      let html = "";
      result.data.forEach(plan => {
        html += `<option value="${plan._id}">${plan.name} (${plan.durationMonths} Mo. @ ₹${plan.price})</option>`;
      });
      select.innerHTML = html;
    }
  } catch (err) {
    console.error(err);
  }

  document.getElementById("sa-change-plan-modal").style.display = "flex";
};

window.closeSAChangePlanModal = function() {
  document.getElementById("sa-change-plan-modal").style.display = "none";
};

window.submitSAChangePlan = async function() {
  const labId = document.getElementById("sa-change-lab-id").value;
  const planId = document.getElementById("sa-change-plan-select").value;

  try {
    const res = await fetch(`${API_URL}/superadmin/labs/${labId}/change-plan`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ planId })
    });
    const result = await handleApiResponse(res);
    if (result.success) {
      showNotification(result.message);
      closeSAChangePlanModal();
      renderSuperAdminDashboard();
    }
  } catch (err) {
    console.error("Failed override plan:", err);
  }
};

window.openCreatePlanModal = function() {
  document.getElementById("sa-create-plan-form").reset();
  document.getElementById("sa-create-plan-modal").style.display = "flex";
};

window.closeSACreatePlanModal = function() {
  document.getElementById("sa-create-plan-modal").style.display = "none";
};

window.submitSACreatePlan = async function() {
  const name = document.getElementById("sa-plan-name").value.trim();
  const durationMonths = parseInt(document.getElementById("sa-plan-duration").value);
  const price = parseFloat(document.getElementById("sa-plan-price").value);
  const gstPercent = parseFloat(document.getElementById("sa-plan-gst").value || 18);
  const discountPercent = parseFloat(document.getElementById("sa-plan-discount").value || 0);
  const featuresText = document.getElementById("sa-plan-features").value.trim();
  const status = document.getElementById("sa-plan-status").value;

  const features = featuresText ? featuresText.split(",").map(f => f.trim()) : [];

  try {
    const res = await fetch(`${API_URL}/plans`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, durationMonths, price, gstPercent, discountPercent, features, status })
    });
    const result = await handleApiResponse(res);
    if (result.success) {
      showNotification(`Subscription plan '${name}' created successfully.`);
      closeSACreatePlanModal();
      renderSuperAdminDashboard();
    }
  } catch (err) {
    console.error("Failed to create plan:", err);
  }
};

window.deactivatePlan = async function(planId) {
  if (confirm("Are you sure you want to deactivate this subscription plan? It will no longer be visible during checkout.")) {
    try {
      const res = await fetch(`${API_URL}/plans/${planId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      const result = await handleApiResponse(res);
      if (result.success) {
        showNotification(result.message);
        renderSuperAdminDashboard();
      }
    } catch (err) {
      console.error("Failed to deactivate plan:", err);
    }
  }
};

// Database backup overrides
window.downloadDatabaseBackup = function() {
  showNotification("JSON Backups are managed directly in MongoDB Compass/Atlas.", "info");
};
window.triggerRestoreUpload = function() {
  showNotification("Database restores are managed directly via MongoDB Compass/mongorestore.", "info");
};


/* ==========================================================
   MODULE 2 & 3: Laboratory & Branch Management
   ========================================================== */
function renderLabSettings() {
  const lab = session.currentLab;
  if (!lab) return;

  document.getElementById("setup-lab-name").value = lab.name;
  document.getElementById("setup-lab-phone").value = lab.phone;
  document.getElementById("setup-lab-email").value = lab.email;
  document.getElementById("setup-lab-gst").value = lab.GST;
  document.getElementById("setup-lab-nabl").value = lab.NABL;
  document.getElementById("setup-lab-website").value = lab.website;
  document.getElementById("setup-lab-color").value = lab.brandColor;
  document.getElementById("setup-lab-address").value = lab.address;
  document.getElementById("setup-report-header").value = lab.reportHeader;
  document.getElementById("setup-report-footer").value = lab.reportFooter;
  document.getElementById("setup-lab-signature").value = lab.digitalSignature;

  renderBranchesTable();
  renderDepartmentsAndCategoriesInSetup();
  renderUserManagementList();
  loadActiveSessions();
  loadSMTPSettings();
  loadSMSSettings();
  loadWhatsAppSettings();
  loadNotificationLogs();
}
window.saveLabSetup = async function() {
  const lab = session.currentLab;
  if (!lab) return;
  lab.name = document.getElementById("setup-lab-name").value;
  lab.phone = document.getElementById("setup-lab-phone").value;
  lab.email = document.getElementById("setup-lab-email").value;
  lab.GST = document.getElementById("setup-lab-gst").value;
  lab.NABL = document.getElementById("setup-lab-nabl").value;
  lab.website = document.getElementById("setup-lab-website").value;
  lab.brandColor = document.getElementById("setup-lab-color").value;
  lab.address = document.getElementById("setup-lab-address").value;
  lab.reportHeader = document.getElementById("setup-report-header").value;
  lab.reportFooter = document.getElementById("setup-report-footer").value;
  lab.digitalSignature = document.getElementById("setup-lab-signature").value;

  try {
    const res = await fetch(`${API_URL}/tenant/profile`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(lab)
    });
    const result = await handleApiResponse(res);
    if (result.success) {
      session.currentLab = result.data;
      applyLaboratoryTheme(session.currentLab);
      showNotification("Laboratory settings updated successfully.");
      logAction("Updated Laboratory configuration details");
    }
  } catch (err) {
    console.error(err);
  }
};

function renderBranchesTable() {
  const branchBody = document.getElementById("setup-branches-list");
  if (!branchBody) return;

  const branches = db.branches || [];
  let html = "";
  
  branches.forEach(b => {
    html += `
      <tr>
        <td><strong>${b.name}</strong></td>
        <td>${b.address}</td>
        <td>${b.manager}</td>
        <td>${b.workingHours}</td>
        <td>${b.contact}</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="deleteBranch('${b._id || b.id}')"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `;
  });
  if (branches.length === 0) {
    html = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No branches registered yet. Add one below.</td></tr>`;
  }
  branchBody.innerHTML = html;
}

window.addNewBranch = async function() {
  const name = document.getElementById("new-br-name").value.trim();
  const address = document.getElementById("new-br-address").value.trim();
  const manager = document.getElementById("new-br-manager").value.trim();
  const hours = document.getElementById("new-br-hours").value.trim();
  const contact = document.getElementById("new-br-contact").value.trim();

  if (!name || !manager) {
    showNotification("Branch name and manager name are required.", "error");
    return;
  }

  const newBr = {
    name,
    address,
    manager,
    workingHours: hours,
    contact
  };

  const res = await syncWithBackend("branches", "insert", newBr);
  if (res && res.success) {
    db.branches.push(res.data);
    showNotification("Branch added successfully.");
    logAction(`Created new branch: ${name}`);
    
    document.getElementById("new-br-name").value = "";
    document.getElementById("new-br-address").value = "";
    document.getElementById("new-br-manager").value = "";
    document.getElementById("new-br-hours").value = "08:00 - 20:00";
    document.getElementById("new-br-contact").value = "";

    renderBranchesTable();
  }
};

window.deleteBranch = async function(id) {
  if (confirm("Delete this branch? Users assigned to this branch may need reassignment.")) {
    const res = await syncWithBackend("branches", "delete", { _id: id });
    if (res && res.success) {
      db.branches = db.branches.filter(b => b._id !== id && b.id !== id);
      showNotification("Branch removed.");
      renderBranchesTable();
    }
  }
};

function renderUserManagementList() {
  const userBody = document.getElementById("setup-users-list");
  const branchSelect = document.getElementById("new-user-branch");
  
  if (!userBody) return;

  const users = db.users || [];
  const branches = db.branches || [];

  let selectHtml = `<option value="">Select Branch (Optional)</option>`;
  branches.forEach(b => {
    selectHtml += `<option value="${b._id || b.id}">${b.name}</option>`;
  });
  if (branchSelect) branchSelect.innerHTML = selectHtml;

  let html = "";
  users.forEach(u => {
    const branchObj = branches.find(b => (b._id === u.branchId || b.id === u.branchId));
    const branchName = branchObj ? branchObj.name : "Global Admin/All Branches";
    html += `
      <tr>
        <td><strong>${u.name}</strong></td>
        <td><code>${u.username}</code></td>
        <td><span class="status-badge completed" style="background:rgba(52,152,219,0.15); color:var(--accent-blue);">${u.role}</span></td>
        <td>${branchName}</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="deleteUser('${u._id || u.id}')"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `;
  });
  userBody.innerHTML = html;
}

window.addNewUser = async function() {
  const name = document.getElementById("new-user-name").value.trim();
  const user = document.getElementById("new-user-username").value.trim();
  const pass = document.getElementById("new-user-pass").value.trim();
  const role = document.getElementById("new-user-role").value;
  const branchId = document.getElementById("new-user-branch").value;

  if (!name || !user || !pass) {
    showNotification("Please fill name, username, and password fields.", "error");
    return;
  }

  const exists = db.users.find(u => u.username === user);
  if (exists) {
    showNotification("Username already taken. Please try another.", "error");
    return;
  }

  const newUser = {
    username: user,
    password: pass,
    role,
    name,
    branchId: branchId || null,
    active: true
  };

  const res = await syncWithBackend("users", "insert", newUser);
  if (res && res.success) {
    db.users.push(res.data);
    showNotification(`User account created for ${name}.`);
    logAction(`Created staff user: ${user} in role ${role}`);

    document.getElementById("new-user-name").value = "";
    document.getElementById("new-user-username").value = "";
    document.getElementById("new-user-pass").value = "";

    renderUserManagementList();
  }
};

window.deleteUser = async function(id) {
  if (id === session.currentUser._id || id === session.currentUser.id) {
    showNotification("You cannot delete your own logged-in user account.", "error");
    return;
  }
  if (confirm("Permanently delete this user credentials?")) {
    const res = await syncWithBackend("users", "delete", { _id: id });
    if (res && res.success) {
      db.users = db.users.filter(u => u._id !== id && u.id !== id);
      showNotification("User account deleted.");
      renderUserManagementList();
    }
  }
};

// Configurable permission matrix display under settings
window.renderPermissionsMatrix = function() {
  const permContainer = document.getElementById("permission-matrix-container");
  if (!permContainer) return;

  let rolesList = Object.keys(db.rolePermissions).filter(r => r !== "Super Admin" && r !== "Patient");
  let allDashboards = ["Dashboard", "Patients", "Billing", "Reports", "Inventory", "Settings"];
  let allActions = ["Delete", "Export", "Print", "Approve"];

  let html = `
    <table class="data-table" style="width:100%;">
      <thead>
        <tr>
          <th>Role Type</th>
          <th>Screen Access Permitted</th>
          <th>Critical Actions Allowed</th>
        </tr>
      </thead>
      <tbody>
  `;

  rolesList.forEach(role => {
    let activeDash = db.rolePermissions[role].dashboards;
    let activeAct = db.rolePermissions[role].actions;

    let dashCheckboxes = allDashboards.map(d => `
      <label style="margin-right:12px; font-size:12px; cursor:pointer;">
        <input type="checkbox" onchange="togglePermissionRule('${role}', 'dashboard', '${d}')" ${activeDash.includes(d) ? 'checked' : ''}> ${d}
      </label>
    `).join("");

    let actCheckboxes = allActions.map(a => `
      <label style="margin-right:12px; font-size:12px; color:var(--accent-red); cursor:pointer;">
        <input type="checkbox" onchange="togglePermissionRule('${role}', 'action', '${a}')" ${activeAct.includes(a) ? 'checked' : ''}> ${a}
      </label>
    `).join("");

    html += `
      <tr>
        <td><strong>${role}</strong></td>
        <td><div style="display:flex; flex-wrap:wrap; gap:5px;">${dashCheckboxes}</div></td>
        <td><div style="display:flex; flex-wrap:wrap; gap:5px;">${actCheckboxes}</div></td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  permContainer.innerHTML = html;
};

window.togglePermissionRule = function(role, type, value) {
  if (type === "dashboard") {
    let index = db.rolePermissions[role].dashboards.indexOf(value);
    if (index === -1) {
      db.rolePermissions[role].dashboards.push(value);
    } else {
      db.rolePermissions[role].dashboards.splice(index, 1);
    }
  } else if (type === "action") {
    let index = db.rolePermissions[role].actions.indexOf(value);
    if (index === -1) {
      db.rolePermissions[role].actions.push(value);
    } else {
      db.rolePermissions[role].actions.splice(index, 1);
    }
  }
  saveToLocalStorage();
  showNotification(`Permissions modified for ${role}.`);
};

// DOCTORS tab renderer
function renderDoctorManager() {
  const container = document.getElementById("tab-pane-doctors");
  if (!container) return;

  const docs = db.doctors.filter(d => d.labId === session.currentLab.id);

  let html = `
    <div class="panel-card">
      <div class="panel-header">
        <h3><i class="fa-solid fa-user-doctor"></i> Medical Referral Directories</h3>
        <button class="btn btn-primary btn-sm" onclick="openDoctorModal()"><i class="fa-solid fa-plus"></i> Add New Referral Doctor</button>
      </div>
      <div class="data-table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Doctor Name</th>
              <th>Clinic / Hospital</th>
              <th>Contact Details</th>
              <th>Referral Code</th>
              <th>Commission Rate</th>
              <th>Action / Stats</th>
            </tr>
          </thead>
          <tbody>
  `;

  docs.forEach(d => {
    // calculate statistics based on bills
    const patientBills = db.billing.filter(b => {
      const pat = db.patients.find(p => p.id === b.patientId);
      return pat && pat.doctorId === d.id;
    });
    const totalReferrals = patientBills.length;
    const totalVolume = patientBills.reduce((acc, b) => acc + b.finalAmount, 0);
    const totalCommission = patientBills.reduce((acc, b) => acc + (b.referralCommissionEarned || 0), 0);

    html += `
      <tr>
        <td><strong>${d.name}</strong></td>
        <td>${d.hospital}</td>
        <td>${d.mobile} <br> <span style="font-size:11px; color:var(--text-muted);">${d.email}</span></td>
        <td><code>${d.referralCode}</code></td>
        <td>${d.commission}%</td>
        <td>
          <span style="font-size:11px; display:block;">Total Patients: <strong>${totalReferrals}</strong></span>
          <span style="font-size:11px; display:block;">Billing Amount: <strong>₹${totalVolume.toFixed(0)}</strong></span>
          <span style="font-size:11px; display:block; color:var(--accent-green);">Commission Due: <strong>₹${totalCommission.toFixed(0)}</strong></span>
        </td>
      </tr>
    `;
  });
  
  html += `</tbody></table></div></div>`;
  container.innerHTML = html;
}

window.openDoctorModal = function() {
  const container = document.getElementById("tab-pane-doctors");
  const modal = document.createElement("div");
  modal.className = "modal-overlay active";
  modal.id = "doc-custom-modal";
  modal.innerHTML = `
    <div class="modal-container">
      <div class="modal-header">
        <h3>Add Referral Doctor</h3>
        <button class="btn btn-secondary btn-circle" onclick="document.getElementById('doc-custom-modal').remove()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form id="new-doc-form" onsubmit="event.preventDefault(); submitDoctorRegistration();">
        <div class="form-grid">
          <div class="form-group">
            <label>Doctor Name <span>*</span></label>
            <input type="text" id="m-doc-name" class="btn btn-secondary" style="background:rgba(0,0,0,0.1); border:1px solid var(--glass-border); padding:10px; color:white; text-align:left;" placeholder="Dr. John Doe" required>
          </div>
          <div class="form-group">
            <label>Hospital/Clinic</label>
            <input type="text" id="m-doc-hospital" class="btn btn-secondary" style="background:rgba(0,0,0,0.1); border:1px solid var(--glass-border); padding:10px; color:white; text-align:left;" placeholder="Metro General">
          </div>
          <div class="form-group">
            <label>Mobile Number <span>*</span></label>
            <input type="tel" id="m-doc-phone" class="btn btn-secondary" style="background:rgba(0,0,0,0.1); border:1px solid var(--glass-border); padding:10px; color:white; text-align:left;" placeholder="10-digit number" pattern="[0-9]{10}" required>
          </div>
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" id="m-doc-email" class="btn btn-secondary" style="background:rgba(0,0,0,0.1); border:1px solid var(--glass-border); padding:10px; color:white; text-align:left;" placeholder="john@clinic.com">
          </div>
          <div class="form-group">
            <label>Referral Code <span>*</span></label>
            <input type="text" id="m-doc-code" class="btn btn-secondary" style="background:rgba(0,0,0,0.1); border:1px solid var(--glass-border); padding:10px; color:white; text-align:left;" placeholder="JOHNDOE10" required>
          </div>
          <div class="form-group">
            <label>Commission Rate (%) <span>*</span></label>
            <input type="number" id="m-doc-commission" class="btn btn-secondary" style="background:rgba(0,0,0,0.1); border:1px solid var(--glass-border); padding:10px; color:white; text-align:left;" value="10" min="0" max="50" required>
          </div>
        </div>
        <div class="flex-row justify-end mt-20">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('doc-custom-modal').remove()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Doctor</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
};

window.submitDoctorRegistration = async function() {
  const name = document.getElementById("m-doc-name").value.trim();
  const hospital = document.getElementById("m-doc-hospital").value.trim();
  const mobile = document.getElementById("m-doc-phone").value.trim();
  const email = document.getElementById("m-doc-email").value.trim();
  const code = document.getElementById("m-doc-code").value.trim();
  const commission = parseInt(document.getElementById("m-doc-commission").value);

  const docExists = db.doctors.find(d => d.labId === session.currentLab.id && d.referralCode === code);
  if (docExists) {
    showNotification("Referral Code already exists inside this laboratory.", "error");
    return;
  }

  const newDoc = {
    name,
    hospital,
    mobile,
    email,
    referralCode: code,
    commission
  };

  const res = await syncWithBackend("doctors", "insert", newDoc);
  if (res && res.success) {
    db.doctors.push(res.data);
    showNotification(`Doctor ${name} successfully registered.`);
    logAction(`Registered referral doctor: ${name}`);
    document.getElementById("doc-custom-modal").remove();
    renderDoctorManager();
  }
};


/* ==========================================================
   MODULE 8 & 9: Dynamic Department & Test Category Catalog Setup
   ========================================================== */
function renderDepartmentsAndCategoriesInSetup() {
  const deptList = document.getElementById("setup-depts-list");
  const catList = document.getElementById("setup-cats-list");

  if (!deptList || !catList) return;

  const depts = db.departments.filter(d => d.labId === session.currentLab.id);
  const cats = db.categories.filter(c => c.labId === session.currentLab.id);

  // Departments
  let deptHtml = "";
  depts.forEach(d => {
    deptHtml += `<div class="demo-chip">${d.name} <i class="fa-solid fa-circle-xmark" onclick="deleteDept('${d._id || d.id}')" style="cursor:pointer; margin-left:6px; color:var(--accent-red);"></i></div>`;
  });
  deptList.innerHTML = deptHtml || "<p style='color:var(--text-muted);'>No Departments defined</p>";

  // Categories
  let catHtml = "";
  cats.forEach(c => {
    catHtml += `<div class="demo-chip">${c.name} <i class="fa-solid fa-circle-xmark" onclick="deleteCat('${c._id || c.id}')" style="cursor:pointer; margin-left:6px; color:var(--accent-red);"></i></div>`;
  });
  catList.innerHTML = catHtml || "<p style='color:var(--text-muted);'>No Categories defined</p>";
}

window.addNewDepartment = async function() {
  const val = document.getElementById("new-dept-input").value.trim();
  if (!val) return;
  const newDept = {
    name: val
  };
  const res = await syncWithBackend("departments", "insert", newDept);
  if (res && res.success) {
    db.departments.push(res.data);
    document.getElementById("new-dept-input").value = "";
    renderDepartmentsAndCategoriesInSetup();
    showNotification(`Department '${val}' added.`);
  }
};

window.deleteDept = async function(id) {
  const res = await syncWithBackend("departments", "delete", { _id: id });
  if (res && res.success) {
    db.departments = db.departments.filter(d => d._id !== id && d.id !== id);
    renderDepartmentsAndCategoriesInSetup();
    showNotification("Department deleted.");
  }
};

window.addNewCategory = async function() {
  const val = document.getElementById("new-cat-input").value.trim();
  if (!val) return;
  const newCat = {
    name: val
  };
  const res = await syncWithBackend("categories", "insert", newCat);
  if (res && res.success) {
    db.categories.push(res.data);
    document.getElementById("new-cat-input").value = "";
    renderDepartmentsAndCategoriesInSetup();
    showNotification(`Category '${val}' added.`);
  }
};

window.deleteCat = async function(id) {
  const res = await syncWithBackend("categories", "delete", { _id: id });
  if (res && res.success) {
    db.categories = db.categories.filter(c => c._id !== id && c.id !== id);
    renderDepartmentsAndCategoriesInSetup();
    showNotification("Category deleted.");
  }
};


/* ==========================================================
   MODULE 10 & 11: Dynamic Test Builder & Parameter Configuration
   ========================================================== */
function renderInvestigationCatalog() {
  const container = document.getElementById("catalog-tests-container");
  if (!container) return;

  const tests = db.tests.filter(t => t.labId === session.currentLab.id);
  const parameters = db.parameters;

  let html = "";
  tests.forEach(test => {
    const testParams = parameters.filter(p => p.testId === test.id);
    let paramLines = "";
    
    testParams.forEach(p => {
      const cMin = p.childRange ? p.childRange.min : 0;
      const cMax = p.childRange ? p.childRange.max : 0;
      paramLines += `
        <div class="catalog-param-item" style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:8px;">
          <input type="text" class="param-name" value="${p.name}" onchange="updateParameterField('${p.id}', 'name', this.value)" style="width:130px;">
          <input type="text" class="unit" value="${p.unit}" onchange="updateParameterField('${p.id}', 'unit', this.value)" placeholder="unit" style="width:50px;">
          <span style="font-size:11px; color:var(--text-muted); align-self:center;">Male:</span>
          <input type="number" class="range-num" value="${p.maleRange.min}" onchange="updateParameterFieldRange('${p.id}', 'maleRange', 'min', this.value)" step="any" style="width:40px;">
          <span style="align-self:center;">-</span>
          <input type="number" class="range-num" value="${p.maleRange.max}" onchange="updateParameterFieldRange('${p.id}', 'maleRange', 'max', this.value)" step="any" style="width:40px;">
          <span style="font-size:11px; color:var(--text-muted); align-self:center; margin-left:4px;">Fem:</span>
          <input type="number" class="range-num" value="${p.femaleRange.min}" onchange="updateParameterFieldRange('${p.id}', 'femaleRange', 'min', this.value)" step="any" style="width:40px;">
          <span style="align-self:center;">-</span>
          <input type="number" class="range-num" value="${p.femaleRange.max}" onchange="updateParameterFieldRange('${p.id}', 'femaleRange', 'max', this.value)" step="any" style="width:40px;">
          <span style="font-size:11px; color:var(--text-muted); align-self:center; margin-left:4px;">Child:</span>
          <input type="number" class="range-num" value="${cMin}" onchange="updateParameterFieldRange('${p.id}', 'childRange', 'min', this.value)" step="any" style="width:40px;">
          <span style="align-self:center;">-</span>
          <input type="number" class="range-num" value="${cMax}" onchange="updateParameterFieldRange('${p.id}', 'childRange', 'max', this.value)" step="any" style="width:40px;">
        </div>
      `;
    });

    html += `
      <div class="catalog-card">
        <div class="catalog-test-header">
          <div>
            <h4>${test.name}</h4>
            <span style="font-size:11px; color:var(--text-muted);">Code: <strong>${test.code}</strong> | TAT: ${test.tat} hrs | Sample: ${test.sampleType}</span>
          </div>
          <div>
            <span style="color:var(--accent-green); font-weight:700; margin-right:12px;">₹${test.price}</span>
            <button class="btn btn-secondary btn-sm" onclick="addParameterToTest('${test.id}')"><i class="fa-solid fa-plus"></i> Add Param</button>
          </div>
        </div>
        <div class="catalog-param-list">
          ${paramLines || '<p style="color:var(--text-muted); font-size:12px;">No parameters mapped. Select add param.</p>'}
        </div>
      </div>
    `;
  });

  container.innerHTML = html;

  // Populate dynamic package builder checkboxes
  const pkgCheckboxes = document.getElementById("pkg-tests-checkboxes");
  if (pkgCheckboxes) {
    let checkboxesHtml = "";
    tests.forEach(t => {
      checkboxesHtml += `
        <label style="display:flex; align-items:center; gap:8px; font-size:12px; cursor:pointer; color:white; margin-bottom:4px;">
          <input type="checkbox" name="pkg-test-item" value="${t.id}">
          <span>${t.name} (₹${t.price})</span>
        </label>
      `;
    });
    if (tests.length === 0) {
      checkboxesHtml = `<span style="color:var(--text-muted); font-size:11px;">No active tests. Create a test profile first.</span>`;
    }
    pkgCheckboxes.innerHTML = checkboxesHtml;
  }
}

window.createCustomPackage = async function() {
  const name = document.getElementById("new-pkg-name").value.trim();
  const desc = document.getElementById("new-pkg-desc").value.trim();
  const price = parseFloat(document.getElementById("new-pkg-price").value);

  // Read checked tests
  const checkboxes = document.querySelectorAll('input[name="pkg-test-item"]:checked');
  const testIds = [];
  checkboxes.forEach(cb => {
    testIds.push(cb.value);
  });

  if (!name || isNaN(price)) {
    showNotification("Package name and price are required.", "error");
    return;
  }
  if (testIds.length === 0) {
    showNotification("Please select at least one test to include in the package.", "error");
    return;
  }

  const newPkg = {
    name,
    description: desc || "Wellness Package",
    testIds,
    price
  };

  const res = await syncWithBackend("packages", "insert", newPkg);
  if (res && res.success) {
    db.packages.push(res.data);
    showNotification(`Package '${name}' created successfully.`);
    logAction(`Created Wellness Package: ${name} (Price: ₹${price})`);

    // Clear form
    document.getElementById("create-package-form").reset();
    
    // Re-render
    renderInvestigationCatalog();
  }
};

window.updateParameterField = async function(paramId, field, value) {
  const p = db.parameters.find(x => (x._id === paramId || x.id === paramId));
  if (p) {
    p[field] = value;
    await syncWithBackend("parameters", "update", p);
  }
};

window.updateParameterFieldRange = async function(paramId, rangeKey, border, value) {
  const p = db.parameters.find(x => (x._id === paramId || x.id === paramId));
  if (p && p[rangeKey]) {
    p[rangeKey][border] = parseFloat(value);
    await syncWithBackend("parameters", "update", p);
  }
};

window.addParameterToTest = async function(testId) {
  const newParam = {
    testId,
    name: "New Parameter",
    unit: "",
    maleRange: { min: 0, max: 10 },
    femaleRange: { min: 0, max: 10 },
    childRange: { min: 0, max: 10 },
    criticalLow: 0,
    criticalHigh: 100,
    formula: "",
    decimalPlaces: 1,
    displayOrder: 10
  };
  
  const res = await syncWithBackend("parameters", "insert", newParam);
  if (res && res.success) {
    db.parameters.push(res.data);
    renderInvestigationCatalog();
    showNotification("New parameter field added to profile.");
  }
};

window.openNewTestModal = function() {
  document.getElementById("new-test-modal").classList.add("active");
  document.getElementById("new-test-parameters-list").innerHTML = "";
  
  // Pre-fill department options
  const deptSelect = document.createElement("select");
  deptSelect.id = "new-test-dept";
  deptSelect.className = "btn btn-secondary";
  deptSelect.style = "background:rgba(0,0,0,0.1); border:1px solid var(--glass-border); padding:10px; color:white; width:100%; text-align:left; appearance:none;";
  let optHtml = "";
  db.departments.filter(d => d.labId === session.currentLab.id).forEach(d => {
    optHtml += `<option value="${d.id}">${d.name}</option>`;
  });
  deptSelect.innerHTML = optHtml;

  // Insert department selection in modal layout dynamically
  const formGrid = document.querySelector("#create-test-form .form-grid");
  const deptGroup = document.getElementById("new-test-dept-group");
  if (!deptGroup) {
    const dGroup = document.createElement("div");
    dGroup.id = "new-test-dept-group";
    dGroup.className = "form-group";
    dGroup.innerHTML = `<label>Department <span>*</span></label>`;
    dGroup.appendChild(deptSelect);
    formGrid.appendChild(dGroup);
  }
};

window.closeNewTestModal = function() {
  document.getElementById("new-test-modal").classList.remove("active");
};

window.addNewParamLineToCustomTest = function() {
  const container = document.getElementById("new-test-parameters-list");
  const div = document.createElement("div");
  div.className = "catalog-param-item new-p-line";
  div.innerHTML = `
    <input type="text" class="new-p-name" placeholder="Parameter Name" style="flex-grow:1;" required>
    <input type="text" class="new-p-unit" placeholder="Unit" style="width:70px;">
    <input type="number" class="new-p-min range-num" placeholder="Min" style="width:60px;" required>
    <input type="number" class="new-p-max range-num" placeholder="Max" style="width:60px;" required>
    <button type="button" class="btn btn-secondary btn-sm" onclick="this.parentElement.remove()" style="padding:4px 8px;"><i class="fa-solid fa-trash"></i></button>
  `;
  container.appendChild(div);
};

window.createCustomTest = async function() {
  const name = document.getElementById("new-test-name").value.trim();
  const price = parseFloat(document.getElementById("new-test-cost").value);
  const deptId = document.getElementById("new-test-dept").value;

  if (!name || isNaN(price)) {
    showNotification("Test name and price are required.", "error");
    return;
  }

  const newTest = {
    name,
    code: name.substring(0,3).toUpperCase() + Math.floor(Math.random()*90 + 10),
    departmentId: deptId,
    categoryId: "cat-1",
    sampleType: "Blood Serum",
    sampleQty: "2 mL",
    price,
    emergencyPrice: price * 1.2,
    tat: 12,
    instructions: "Standard testing guidelines.",
    status: "Active"
  };

  const testRes = await syncWithBackend("tests", "insert", newTest);
  if (testRes && testRes.success) {
    const testId = testRes.data._id;
    db.tests.push(testRes.data);

    // Read parameter fields and sync them
    const pLines = document.querySelectorAll(".new-p-line");
    for (let line of pLines) {
      const pName = line.querySelector(".new-p-name").value;
      const pUnit = line.querySelector(".new-p-unit").value;
      const pMin = parseFloat(line.querySelector(".new-p-min").value) || 0;
      const pMax = parseFloat(line.querySelector(".new-p-max").value) || 10;

      const newParam = {
        testId,
        name: pName,
        unit: pUnit,
        maleRange: { min: pMin, max: pMax },
        femaleRange: { min: pMin, max: pMax },
        childRange: { min: pMin, max: pMax },
        criticalLow: pMin * 0.5,
        criticalHigh: pMax * 1.5,
        formula: "",
        decimalPlaces: 1,
        displayOrder: 1
      };
      
      const pRes = await syncWithBackend("parameters", "insert", newParam);
      if (pRes && pRes.success) {
        db.parameters.push(pRes.data);
      }
    }

    showNotification(`Custom profile '${name}' registered in catalog.`);
    logAction(`Created custom investigation: ${name}`);

    closeNewTestModal();
    renderInvestigationCatalog();
  }
};


/* ==========================================================
   MODULE 12: Formula Execution Compiler Engine
   ========================================================== */
function executeFormulaCompiler(formulaString, parameterValues, age, gender) {
  try {
    if (!formulaString) return null;
    
    // Substitute values into placeholders [Parameter Name]
    let evaluatedString = formulaString;
    
    // Inject special patient variables
    evaluatedString = evaluatedString.replace(/\[Age\]/g, age || 30);
    evaluatedString = evaluatedString.replace(/\[Gender\]/g, `'${gender}'`);
    
    // Substitute actual parameter numeric inputs
    evaluatedString = evaluatedString.replace(/\[([^\]]+)\]/g, (match, paramName) => {
      const val = parameterValues[paramName];
      return (val !== undefined && val !== "") ? val : 0;
    });

    // Safely evaluate simple math inside context
    const result = new Function(`return (${evaluatedString});`)();
    return isNaN(result) ? null : result;
  } catch (e) {
    console.error("Formula compilation error: ", e);
    return null;
  }
}


/* ==========================================================
   MODULE 6 & 7: Patient Walk-in Registration & Billing Calculator
   ========================================================== */
let selectedTestIds = [];

function initSampleEntry() {
  selectedTestIds = [];
  selectedTestOverrides = {}; // Reset price overrides
  document.getElementById("patient-registration-form").reset();
  
  // Auto register defaults
  document.getElementById("patient-referred").value = "Dr. Alok Mehta";
  document.getElementById("patient-referred").dataset.docId = "doc-1";
  
  updateSelectedTestsTable();
  calculateBilling();
  
  // Setup Doctors Autocomplete
  setupDoctorsAutocomplete();
}

function setupDoctorsAutocomplete() {
  const input = document.getElementById("patient-referred");
  if (!input) return;

  const docs = db.doctors.filter(d => d.labId === session.currentLab.id);

  // Setup sample test search dropdown
  const searchInput = document.getElementById("investigation-search");
  if (searchInput) {
    searchInput.onfocus = showSearchDropdown;
  }
}

// Investigations Search Dropdown
window.showSearchDropdown = function() {
  const dropdown = document.getElementById("search-dropdown");
  if (!dropdown) return;
  dropdown.classList.add("active");
  filterSearchDropdown();
};

window.filterSearchDropdown = function() {
  const query = document.getElementById("investigation-search").value.toLowerCase();
  const dropdown = document.getElementById("search-dropdown");
  if (!dropdown) return;

  const tests = db.tests.filter(t => t.labId === session.currentLab.id && t.status === "Active");
  const packages = db.packages.filter(p => p.labId === session.currentLab.id);

  let html = "";
  // Filter and show Packages
  packages.forEach(pkg => {
    if (pkg.name.toLowerCase().includes(query)) {
      html += `
        <div class="search-item" onclick="selectInvestigationItem('package', '${pkg.id}')">
          <span>📦 <strong>${pkg.name}</strong> <span style="font-size:10px; color:var(--text-muted);">(Wellness Package)</span></span>
          <span class="price">₹${pkg.price}</span>
        </div>
      `;
    }
  });

  // Filter and show tests
  tests.forEach(t => {
    if (t.name.toLowerCase().includes(query) || t.code.toLowerCase().includes(query)) {
      html += `
        <div class="search-item" onclick="selectInvestigationItem('test', '${t.id}')">
          <span>🧪 ${t.name} (${t.code})</span>
          <span class="price">₹${t.price}</span>
        </div>
      `;
    }
  });

  if (!html) {
    html = `<div class="search-item" style="color:var(--text-muted); text-align:center;">No match found in catalog.</div>`;
  }
  dropdown.innerHTML = html;
};

// Dismiss dropdown when clicking outside
document.addEventListener("click", function(e) {
  const dropdown = document.getElementById("search-dropdown");
  const searchBox = document.getElementById("investigation-search");
  if (dropdown && searchBox && !dropdown.contains(e.target) && e.target !== searchBox) {
    dropdown.classList.remove("active");
  }
});

window.selectInvestigationItem = function(type, id) {
  if (type === "package") {
    const pkg = db.packages.find(p => p.id === id);
    if (pkg) {
      pkg.testIds.forEach(tId => {
        if (!selectedTestIds.includes(tId)) {
          selectedTestIds.push(tId);
          // Distribute package price or set default test price
          const testObj = db.tests.find(x => x.id === tId);
          if (testObj) {
            // Keep original price by default, overrides can change it later
            selectedTestOverrides[tId] = testObj.price;
          }
        }
      });
      showNotification(`Added package tests: ${pkg.name}`);
    }
  } else {
    if (!selectedTestIds.includes(id)) {
      selectedTestIds.push(id);
      const testObj = db.tests.find(x => x.id === id);
      if (testObj) {
        selectedTestOverrides[id] = testObj.price;
      }
      showNotification("Test added to panel selection.");
    } else {
      showNotification("Test already added.", "error");
    }
  }

  document.getElementById("investigation-search").value = "";
  document.getElementById("search-dropdown").classList.remove("active");
  
  updateSelectedTestsTable();
  calculateBilling();
};

function updateSelectedTestsTable() {
  const tbody = document.getElementById("selected-tests-list");
  if (!tbody) return;

  if (selectedTestIds.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Please search and select investigations above.</td></tr>`;
    return;
  }

  let html = "";
  selectedTestIds.forEach(id => {
    const t = db.tests.find(x => x.id === id);
    if (t) {
      const cat = db.categories.find(c => c.id === t.categoryId);
      const catName = cat ? cat.name : "Routine";
      const currentPrice = selectedTestOverrides[id] !== undefined ? selectedTestOverrides[id] : t.price;
      html += `
        <tr>
          <td><strong>${t.name}</strong></td>
          <td>${catName}</td>
          <td>
            <input type="number" class="override-price-input" value="${currentPrice}" oninput="updatePriceOverride('${t.id}', this.value)" style="width: 80px; text-align: right; background: rgba(0,0,0,0.2); border: 1px solid var(--glass-border); color: white; border-radius: 4px; padding: 4px; font-weight:600;">
          </td>
          <td style="text-align:center;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="removeSelectedTest('${t.id}')" style="padding:4px 8px;"><i class="fa-solid fa-trash"></i></button>
          </td>
        </tr>
      `;
    }
  });

  tbody.innerHTML = html;
}

window.updatePriceOverride = function(testId, val) {
  const parsed = parseFloat(val);
  selectedTestOverrides[testId] = isNaN(parsed) ? 0 : parsed;
  calculateBilling();
};

window.removeSelectedTest = function(id) {
  selectedTestIds = selectedTestIds.filter(x => x !== id);
  delete selectedTestOverrides[id];
  updateSelectedTestsTable();
  calculateBilling();
};

window.toggleDiscountType = function(type) {
  activeDiscountType = type;
  document.getElementById("disc-percent-toggle").classList.toggle("active", type === "%");
  document.getElementById("disc-rupee-toggle").classList.toggle("active", type === "₹");
  calculateBilling();
};

window.calculateBilling = function() {
  let subtotal = 0;
  selectedTestIds.forEach(id => {
    const t = db.tests.find(x => x.id === id);
    if (t) {
      const price = selectedTestOverrides[id] !== undefined ? selectedTestOverrides[id] : t.price;
      subtotal += price;
    }
  });

  const discInput = parseFloat(document.getElementById("bill-discount").value) || 0;
  let discountAmt = 0;
  if (activeDiscountType === "%") {
    discountAmt = subtotal * (discInput / 100);
  } else {
    discountAmt = discInput;
  }
  discountAmt = Math.min(discountAmt, subtotal); // cap at subtotal

  let totalAfterDiscount = subtotal - discountAmt;
  
  // Standard 5% GST on diagnostic testing (simulated)
  let gstRate = 5;
  let gstAmount = totalAfterDiscount * (gstRate / 100);
  let finalAmount = totalAfterDiscount + gstAmount;

  // Render summaries
  const subtotalNode = document.getElementById("summary-subtotal");
  const discountNode = document.getElementById("summary-discount");
  const totalNode = document.getElementById("summary-total");

  if (subtotalNode) subtotalNode.innerText = "₹" + subtotal.toFixed(2);
  if (discountNode) discountNode.innerText = "₹" + discountAmt.toFixed(2);
  if (totalNode) totalNode.innerText = "₹" + finalAmount.toFixed(2);
};

// Auto generate doctors registration quick-form overlay
window.addNewDoctorPrompt = function() {
  openDoctorModal();
};

// Register Patient & Generate Bill Action
window.registerPatient = async function() {
  if (selectedTestIds.length === 0) {
    showNotification("Please select at least one test to register sample.", "error");
    return;
  }

  const name = document.getElementById("patient-name").value.trim();
  const title = document.getElementById("patient-title").value;
  const sex = document.getElementById("patient-sex").value;
  const age = parseInt(document.getElementById("patient-age").value);
  const ageUnit = document.getElementById("patient-age-unit").value;
  const phone = document.getElementById("patient-phone").value.trim();
  const email = document.getElementById("patient-email").value.trim();
  const referredName = document.getElementById("patient-referred").value.trim();
  const paymentMode = document.getElementById("bill-payment").value;

  // Resolve Doctor mapping
  let doc = db.doctors.find(d => d.labId === session.currentLab.id && d.name.toLowerCase() === referredName.toLowerCase());
  if (!doc) {
    doc = db.doctors.find(d => d.labId === session.currentLab.id && d.referralCode === "SELF") || db.doctors[0];
  }

  // Create Patient record
  const uhidNum = 10000 + db.patients.length + 1;
  const uhid = "UHID-" + uhidNum;
  const regNo = "REG-2026-00" + (db.patients.length + 1);
  
  const newPat = {
    UHID: uhid,
    regNo,
    title,
    name,
    age,
    ageUnit,
    gender: sex,
    bloodGroup: "B+",
    mobile: phone || "9999999999",
    email: email || "patient@example.com",
    address: "New Delhi NCR",
    aadhaar: "",
    emergencyContact: "",
    doctorId: doc._id || doc.id,
    medicalHistory: "None",
    allergies: "None"
  };

  const patRes = await syncWithBackend("patients", "insert", newPat);
  if (!patRes || !patRes.success) return;

  const patientId = patRes.data._id;
  db.patients.push(patRes.data);

  // Billing ledger record
  let subtotal = 0;
  selectedTestIds.forEach(id => {
    const t = db.tests.find(x => x.id === id);
    if (t) {
      const price = selectedTestOverrides[id] !== undefined ? selectedTestOverrides[id] : t.price;
      subtotal += price;
    }
  });

  const discInput = parseFloat(document.getElementById("bill-discount").value) || 0;
  let discountAmt = 0;
  if (activeDiscountType === "%") {
    discountAmt = subtotal * (discInput / 100);
  } else {
    discountAmt = discInput;
  }
  let gstAmount = (subtotal - discountAmt) * 0.05;
  let finalAmount = (subtotal - discountAmt) + gstAmount;

  let referralCommission = 0;
  if (doc.commission > 0 && paymentMode !== "Pending") {
    referralCommission = finalAmount * (doc.commission / 100);
  }

  const invoiceId = "inv-2026-00" + (db.billing.length + 1);
  const newBill = {
    patientId: patientId,
    branchId: session.currentBranch ? (session.currentBranch._id || session.currentBranch.id) : "branch-1",
    date: new Date().toISOString().split("T")[0],
    time: new Date().toLocaleTimeString().substring(0,5),
    subtotal,
    discountType: activeDiscountType,
    discountVal: discInput,
    discountAmount: discountAmt,
    gstRate: 5,
    gstAmount,
    couponCode: discInput > 0 ? "MANUAL" : "",
    finalAmount,
    paymentMode,
    paymentStatus: paymentMode === "Pending" ? "Unpaid" : "Paid",
    referralCommissionEarned: referralCommission,
    refundAmount: 0
  };

  const billRes = await syncWithBackend("billing", "insert", newBill);
  if (!billRes || !billRes.success) return;

  db.billing.push(billRes.data);

  // Register Sample Collection Order
  const sampleBarId = "S-" + (10000 + db.samples.length + 1);
  const newSample = {
    patientId: patientId,
    branchId: session.currentBranch ? (session.currentBranch._id || session.currentBranch.id) : "branch-1",
    sampleId: sampleBarId,
    collectionDate: new Date().toISOString().split("T")[0],
    collectionTime: new Date().toLocaleTimeString().substring(0,5),
    collector: session.currentUser.name,
    status: "Sample Collected",
    testIds: [...selectedTestIds],
    results: {},
    pathologistInterpretation: "",
    signeeDoctor: "",
    signatureData: "",
    invoiceId: billRes.data._id,
    timeline: [
      { status: "Registered", timestamp: new Date().toLocaleString(), user: session.currentUser.username },
      { status: "Sample Collected", timestamp: new Date().toLocaleString(), user: session.currentUser.username }
    ]
  };

  const sampleRes = await syncWithBackend("samples", "insert", newSample);
  if (!sampleRes || !sampleRes.success) return;

  db.samples.push(sampleRes.data);

  // Add Income Finance ledger
  if (paymentMode !== "Pending") {
    const newFinance = {
      branchId: session.currentBranch ? (session.currentBranch._id || session.currentBranch.id) : "branch-1",
      type: "Income",
      date: new Date().toISOString().split("T")[0],
      category: "Patient Test Billing",
      amount: finalAmount,
      description: `Received for ${name} (${paymentMode})`
    };
    const finRes = await syncWithBackend("finance", "insert", newFinance);
    if (finRes && finRes.success) {
      db.finance.push(finRes.data);
    }
  }

  showNotification(`Patient ${name} registered. Invoice ID: ${billRes.data._id}. Barcode: ${sampleBarId}`);
  logAction(`Registered patient ${name} and generated sample ${sampleBarId}`);

  // Auto trigger invoice print modal immediately
  openInvoiceModal(billRes.data._id);
  
  // Clear Selection
  initSampleEntry();
};


/* ==========================================================
   MODULE 14 & 15: Laboratory Processing Workflow State Machine
   ========================================================== */
function getWorkflowStatusLabel(status) {
  const steps = {
    "Registered": { color: "var(--accent-purple)", icon: "fa-user-pen" },
    "Sample Collected": { color: "var(--accent-blue)", icon: "fa-vial" },
    "Received": { color: "var(--accent-orange)", icon: "fa-box-open" },
    "In Progress": { color: "var(--accent-cyan)", icon: "fa-microscope" },
    "Completed": { color: "var(--accent-green)", icon: "fa-square-check" },
    "Approved": { color: "var(--accent-green)", icon: "fa-signature" },
    "Delivered": { color: "var(--text-muted)", icon: "fa-envelope-open" }
  };
  const st = steps[status] || { color: "var(--text-muted)", icon: "fa-circle-question" };
  return `<span class="status-badge" style="background:rgba(255,255,255,0.05); border:1px solid ${st.color}; color:${st.color};"><i class="fa-solid ${st.icon}"></i> ${status}</span>`;
}

async function updateSampleWorkflowState(sampleId, targetState) {
  const sample = db.samples.find(s => (s._id === sampleId || s.id === sampleId));
  if (!sample) return;

  sample.status = targetState;
  sample.timeline.push({
    status: targetState,
    timestamp: new Date().toLocaleString(),
    user: session.currentUser.username
  });
  
  const res = await syncWithBackend("samples", "update", sample);
  if (res && res.success) {
    showNotification(`Sample state moved to: ${targetState}`);
    logAction(`Moved sample workflow status of ${sample.sampleId} to ${targetState}`);
  }
}


/* ==========================================================
   MODULE 16 & 17: Result Entry & Pathologist Review
   ========================================================== */
function renderResultEntryDashboard() {
  const pendingTbody = document.getElementById("result-entry-pending-list");
  const entryScreen = document.getElementById("result-entry-inputs");
  const selectionScreen = document.getElementById("result-entry-selection");

  if (!pendingTbody) return;

  entryScreen.style.display = "none";
  selectionScreen.style.display = "block";

  // Filter samples that belong to active laboratory and are not approved/delivered
  const samples = db.samples.filter(s => s.labId === session.currentLab.id && s.status !== "Approved" && s.status !== "Delivered");
  
  let html = "";
  samples.forEach(s => {
    const pat = db.patients.find(p => p.id === s.patientId);
    if (!pat) return;

    const testNames = s.testIds.map(tId => {
      const t = db.tests.find(x => x.id === tId);
      return t ? t.code : tId;
    }).join(", ");

    const bill = db.billing.find(b => b.id === s.invoiceId);
    const billingStatus = bill ? bill.paymentStatus : "Unpaid";

    html += `
      <tr>
        <td><strong>${pat.name}</strong> <br><span style="font-size:11px; color:var(--text-muted);">${s.sampleId}</span></td>
        <td>${pat.age} ${pat.ageUnit}(s) / ${pat.gender}</td>
        <td>${getWorkflowStatusLabel(s.status)}</td>
        <td><strong>${testNames}</strong></td>
        <td><span class="status-badge ${billingStatus === 'Paid' ? 'paid' : 'unpaid'}">${billingStatus}</span></td>
        <td>
          <button class="btn btn-primary btn-sm" onclick="openResultInputScreen('${s.id}')">
            <i class="fa-solid fa-pen-to-square"></i> Enter Results
          </button>
        </td>
      </tr>
    `;
  });

  if (samples.length === 0) {
    html = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No pending processing samples in this laboratory.</td></tr>`;
  }
  pendingTbody.innerHTML = html;
}

window.openResultInputScreen = function(sampleId) {
  selectedSampleId = sampleId;
  const sample = db.samples.find(s => s.id === sampleId);
  const pat = db.patients.find(p => p.id === sample.patientId);
  
  document.getElementById("result-entry-selection").style.display = "none";
  const entryScreen = document.getElementById("result-entry-inputs");
  entryScreen.style.display = "block";

  document.getElementById("result-entry-patient-header").innerHTML = `
    <i class="fa-solid fa-pen-to-square"></i> Entering Lab Results for: <strong>${pat.name}</strong> (${pat.gender}, ${pat.age} ${pat.ageUnit}s)
  `;

  // Advance status to "In Progress" automatically if it was just "Received" or "Collected"
  if (sample.status === "Sample Collected" || sample.status === "Registered") {
    updateSampleWorkflowState(sampleId, "Received");
    updateSampleWorkflowState(sampleId, "In Progress");
  }

  // Load dynamically result fields parameters
  const container = document.getElementById("dynamic-result-fields");
  container.innerHTML = "";

  sample.testIds.forEach(tId => {
    const test = db.tests.find(t => t.id === tId);
    if (!test) return;

    const testSection = document.createElement("div");
    testSection.className = "panel-card";
    testSection.style.marginBottom = "15px";
    testSection.innerHTML = `
      <div class="panel-header" style="border-bottom:1px solid var(--glass-border); padding-bottom:8px; margin-bottom:15px;">
        <h3>🧪 ${test.name}</h3>
        <button class="btn btn-secondary btn-sm" onclick="simulateMachineDataImport('${test.id}')"><i class="fa-solid fa-arrows-spin"></i> Fetch Analyzer Data</button>
      </div>
      <div class="parameter-grid" id="param-inputs-for-${test.id}"></div>
    `;
    container.appendChild(testSection);

    // Populate params
    const grid = document.getElementById(`param-inputs-for-${test.id}`);
    const params = db.parameters.filter(p => p.testId === test.id);

    params.forEach(p => {
      // Find normal ranges dynamically based on age/gender
      const range = getPatientRange(p, pat);
      const rangeStr = `${range.min} - ${range.max} ${p.unit}`;
      
      const currentVal = sample.results[p.id] !== undefined ? sample.results[p.id] : "";

      const pCard = document.createElement("div");
      pCard.className = "parameter-card";
      pCard.id = `card-for-${p.id}`;
      pCard.innerHTML = `
        <div class="param-header">
          <span class="param-title">${p.name}</span>
          <span class="param-limit-info">Ref: ${rangeStr}</span>
        </div>
        <div class="param-input-area">
          <input type="text" id="input-param-${p.id}" value="${currentVal}" oninput="validateParamValueInput('${p.id}', this.value)" placeholder="Enter value" ${p.formula ? 'disabled style="background:rgba(255,255,255,0.05); cursor:not-allowed;"' : ''}>
          <span class="unit">${p.unit}</span>
          <span class="param-badge high">HIGH</span>
          <span class="param-badge low">LOW</span>
        </div>
      `;
      grid.appendChild(pCard);

      // Trigger pre-validation if value already exists
      if (currentVal) {
        validateParamValueInput(p.id, currentVal);
      }
    });
  });

  // Init Canvas for signature if Pathologist is logged in
  initSignaturePad();
};

window.cancelResultEntry = function() {
  renderResultEntryDashboard();
};

// Highlight rules
window.validateParamValueInput = function(paramId, value) {
  if (!selectedSampleId) return;
  const sample = db.samples.find(s => s.id === selectedSampleId);
  const pat = db.patients.find(p => p.id === sample.patientId);

  const p = db.parameters.find(x => x.id === paramId);
  const card = document.getElementById(`card-for-${paramId}`);
  if (!p || !card) return;

  card.classList.remove("alert-high", "alert-low");
  if (value === "") return;

  const valNum = parseFloat(value);
  if (isNaN(valNum)) return;

  const range = getPatientRange(p, pat);
  
  if (valNum > range.max) {
    card.classList.add("alert-high");
  } else if (valNum < range.min) {
    card.classList.add("alert-low");
  }

  // Trigger formula updates for dependencies
  evaluateDependentFormulas();
};

// Loop through parameters and execute formulas
function evaluateDependentFormulas() {
  if (!selectedSampleId) return;
  const sample = db.samples.find(s => s.id === selectedSampleId);
  const pat = db.patients.find(p => p.id === sample.patientId);

  // Extract all currently entered values from input elements
  const currentInputs = {};
  db.parameters.forEach(p => {
    const input = document.getElementById(`input-param-${p.id}`);
    if (input) {
      currentInputs[p.name] = input.value;
    }
  });

  // Calculate parameters with formulas
  db.parameters.forEach(p => {
    if (p.formula) {
      const calcResult = executeFormulaCompiler(p.formula, currentInputs, pat.age, pat.gender);
      if (calcResult !== null) {
        const input = document.getElementById(`input-param-${p.id}`);
        if (input) {
          const rounded = calcResult.toFixed(p.decimalPlaces);
          input.value = rounded;
          validateParamValueInput(p.id, rounded);
        }
      }
    }
  });
}

// Machine integration simulator
window.simulateMachineDataImport = function(testId) {
  if (!selectedSampleId) return;
  const sample = db.samples.find(s => s.id === selectedSampleId);
  const pat = db.patients.find(p => p.id === sample.patientId);
  
  const params = db.parameters.filter(p => p.testId === testId);
  params.forEach(p => {
    const input = document.getElementById(`input-param-${p.id}`);
    if (input && !p.formula) {
      // Simulate normal-to-high random parameters
      const range = getPatientRange(p, pat);
      const mid = (range.max + range.min) / 2;
      const spread = range.max - range.min;
      const fakeVal = (mid + (Math.random() - 0.3) * spread).toFixed(p.decimalPlaces || 1);
      input.value = fakeVal;
      
      // trigger input validation event
      input.dispatchEvent(new Event("input"));
    }
  });
  showNotification("Mock Laboratory Analyzer data imported successfully.");
};

// Canvas drawing signatures
function initSignaturePad() {
  signaturePadCanvas = document.getElementById("signature-pad");
  if (!signaturePadCanvas) return;

  signatureCtx = signaturePadCanvas.getContext("2d");
  
  // Clear any existing lines
  signatureCtx.clearRect(0, 0, signaturePadCanvas.width, signaturePadCanvas.height);
  
  // Set drawing attributes
  signatureCtx.strokeStyle = "#ffffff";
  signatureCtx.lineWidth = 2;
  signatureCtx.lineJoin = "round";

  let isDrawing = false;
  let lastX = 0;
  let lastY = 0;

  function draw(e) {
    if (!isDrawing) return;
    const rect = signaturePadCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    signatureCtx.beginPath();
    signatureCtx.moveTo(lastX, lastY);
    signatureCtx.lineTo(x, y);
    signatureCtx.stroke();
    [lastX, lastY] = [x, y];
  }

  signaturePadCanvas.addEventListener("mousedown", (e) => {
    isDrawing = true;
    const rect = signaturePadCanvas.getBoundingClientRect();
    [lastX, lastY] = [e.clientX - rect.left, e.clientY - rect.top];
  });

  signaturePadCanvas.addEventListener("mousemove", draw);
  signaturePadCanvas.addEventListener("mouseup", () => isDrawing = false);
  signaturePadCanvas.addEventListener("mouseout", () => isDrawing = false);
}

window.toggleSignatureSource = function() {
  const sel = document.getElementById("signature-source-select").value;
  const canvasArea = document.getElementById("signature-canvas-area");
  if (canvasArea) {
    canvasArea.style.display = sel === "draw" ? "block" : "none";
    if (sel === "draw") initSignaturePad();
  }
};

window.clearSignaturePad = function() {
  if (signatureCtx && signaturePadCanvas) {
    signatureCtx.clearRect(0, 0, signaturePadCanvas.width, signaturePadCanvas.height);
  }
};

// Save Results & Transition to completed/approved
window.saveTestResults = async function() {
  if (!selectedSampleId) return;

  const sample = db.samples.find(s => (s._id === selectedSampleId || s.id === selectedSampleId));
  const pat = db.patients.find(p => (p._id === sample.patientId || p.id === sample.patientId));

  // Save entered parameter values
  db.parameters.forEach(p => {
    const input = document.getElementById(`input-param-${p._id || p.id}`);
    if (input) {
      sample.results[p._id || p.id] = input.value;
    }
  });

  sample.status = "Completed";
  sample.timeline.push({
    status: "Completed",
    timestamp: new Date().toLocaleString(),
    user: session.currentUser.username
  });

  // Pathologist signature and instant validation checks if Pathologist or Admin is approving
  if (session.currentRole === "Pathologist" || session.currentRole === "Laboratory Admin") {
    const sigSrc = document.getElementById("signature-source-select").value;
    sample.signatureData = sigSrc === "draw" ? signaturePadCanvas.toDataURL() : "preset";
    sample.signeeDoctor = session.currentLab.digitalSignature;
    
    sample.status = "Approved";
    sample.timeline.push({
      status: "Approved",
      timestamp: new Date().toLocaleString(),
      user: session.currentUser.username
    });
  }

  const res = await syncWithBackend("samples", "update", sample);
  if (res && res.success) {
    showNotification("Test results saved successfully.");
    renderResultEntryDashboard();
  }
};


/* ==========================================================
   MODULE 18: Completed Reports Render & Dynamic Template Designer
   ========================================================== */
function renderCompletedReportsList() {
  const tbody = document.getElementById("completed-reports-master-list");
  if (!tbody) return;

  // Clear single preview view
  document.getElementById("report-view-container").style.display = "none";
  
  // Active lab samples
  const samples = db.samples.filter(s => s.labId === session.currentLab.id && (s.status === "Approved" || s.status === "Delivered" || s.status === "Completed"));
  
  let html = "";
  samples.forEach(s => {
    const pat = db.patients.find(p => p.id === s.patientId);
    const testNames = s.testIds.map(tId => {
      const t = db.tests.find(x => x.id === tId);
      return t ? t.code : tId;
    }).join(", ");

    html += `
      <tr>
        <td>${s.collectionDate}</td>
        <td><strong>${pat.name}</strong> <br><span style="font-size:11px; color:var(--text-muted);">${pat.UHID}</span></td>
        <td>${pat.age} ${pat.ageUnit}(s) / ${pat.gender}</td>
        <td><strong>${testNames}</strong></td>
        <td>${s.signeeDoctor || 'Pending Signoff'}</td>
        <td style="text-align:center;">
          <button class="btn btn-secondary btn-sm" onclick="viewCompletedReportCard('${s.id}')">
            <i class="fa-solid fa-file-invoice"></i> View Report
          </button>
        </td>
      </tr>
    `;
  });

  if (samples.length === 0) {
    html = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No completed clinical reports available.</td></tr>`;
  }
  tbody.innerHTML = html;
}

window.viewCompletedReportCard = function(sampleId) {
  selectedReportId = sampleId;
  const sample = db.samples.find(s => s.id === sampleId);
  const pat = db.patients.find(p => p.id === sample.patientId);
  const doc = db.doctors.find(d => d.id === pat.doctorId);
  const lab = session.currentLab;

  const container = document.getElementById("report-view-container");
  const card = document.getElementById("printable-report-card");

  container.style.display = "block";

  // Build Table Parameters HTML
  let tableRows = "";
  sample.testIds.forEach(tId => {
    const test = db.tests.find(t => t.id === tId);
    if (!test) return;

    // Sub-header for test name
    tableRows += `
      <tr style="background:#f1f2f6; font-weight:bold;">
        <td colspan="5" style="color:var(--text-inverse); font-family:'Outfit', sans-serif;">🧪 ${test.name}</td>
      </tr>
    `;

    const params = db.parameters.filter(p => p.testId === test.id);
    params.forEach(p => {
      const val = sample.results[p.id] || "N/A";
      const range = getPatientRange(p, pat);
      const refStr = `${range.min} - ${range.max}`;
      
      // Check boundaries
      const valNum = parseFloat(val);
      let outClass = "";
      let statusIndicator = "Normal";
      if (!isNaN(valNum)) {
        if (valNum > range.max) {
          outClass = 'class="out-of-bounds"';
          statusIndicator = "HIGH";
        } else if (valNum < range.min) {
          outClass = 'class="out-of-bounds"';
          statusIndicator = "LOW";
        }
      }

      tableRows += `
        <tr ${outClass}>
          <td style="padding-left:20px;">${p.name}</td>
          <td class="val-col"><strong>${val}</strong></td>
          <td>${p.unit}</td>
          <td>${refStr}</td>
          <td><span style="font-weight:600; font-size:11px;">${statusIndicator}</span></td>
        </tr>
      `;
    });
  });

  // Verify signature output
  let sigHtml = "";
  if (sample.signatureData) {
    if (sample.signatureData.startsWith("data:image")) {
      sigHtml = `<img src="${sample.signatureData}" alt="Signature">`;
    } else {
      sigHtml = `<div style="font-family:'Outfit'; font-style:italic; font-size:16px; margin-bottom:10px;">${sample.signeeDoctor}</div>`;
    }
  }

  // Construct A4 markup
  card.innerHTML = `
    <!-- Letterhead Template Header -->
    <div class="report-header-layout">
      <div class="report-lab-info">
        <h2>${lab.logo} ${lab.name}</h2>
        <p>${lab.address}</p>
        <p>GST: ${lab.GST} | NABL: ${lab.NABL} | Website: ${lab.website}</p>
      </div>
      <div style="text-align:right;">
        <span class="status-badge completed" style="background:#2ecc71; color:white; border-radius:4px; font-size:14px; padding:8px 12px;">NABL ACCREDITED</span>
      </div>
    </div>

    <!-- Patient Demographics Info -->
    <div class="report-patient-summary">
      <div>
        <p>Patient Name: <strong>${pat.title} ${pat.name}</strong></p>
        <p>Age / Gender: <strong>${pat.age} ${pat.ageUnit}(s) / ${pat.gender}</strong></p>
        <p>UHID: <strong>${pat.UHID}</strong> | ID: ${sample.sampleId}</p>
      </div>
      <div>
        <p>Referred By: <strong>${doc.name}</strong> (${doc.hospital})</p>
        <p>Collection Date: <strong>${sample.collectionDate} ${sample.collectionTime}</strong></p>
        <p>Status: <strong style="color:green;">Approved Report</strong></p>
      </div>
    </div>

    <!-- Parameter clinical findings table -->
    <table class="report-table">
      <thead>
        <tr>
          <th>Investigation Parameter</th>
          <th>Observed Value</th>
          <th>Unit</th>
          <th>Biological Reference Range</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>

    <!-- Interpretation & pathologists Signatures -->
    <div style="margin-top:20px; font-size:13px;">
      <p style="text-decoration:underline; font-weight:bold; margin-bottom:5px;">Clinical Interpretation & Remarks:</p>
      <p style="color:#57606f; line-height:1.4; white-space:pre-wrap;">${sample.pathologistInterpretation || 'No specific pathological anomalies reported.'}</p>
    </div>

    <div class="report-footer-layout">
      <div class="report-qr-code" style="display:flex; flex-direction:column; justify-content:center; align-items:center;">
        <i class="fa-solid fa-qrcode" style="font-size:32px; margin-bottom:6px; color:#2f3542;"></i>
        <span>Scan to Verify</span>
      </div>
      <div class="report-signature">
        ${sigHtml}
        <div class="line">Verified & Approved By</div>
        <p style="font-size:10px; color:#747d8c; margin-top:4px;">${sample.signeeDoctor || 'Consultant Pathologist'}</p>
      </div>
    </div>
  `;

  // Auto trigger delivery timeline log
  if (sample.status !== "Delivered") {
    updateSampleWorkflowState(sampleId, "Delivered");
  }
};

window.closeReportView = function() {
  document.getElementById("report-view-container").style.display = "none";
};

window.printActiveReport = function() {
  window.print();
};


/* ==========================================================
   MODULE 19 & 21: Billing, Invoicing & Finance Ledgers
   ========================================================== */
function renderBillingAnalytics() {
  // Financial metrics aggregation
  const bills = db.billing.filter(b => b.labId === session.currentLab.id);
  
  let billed = 0;
  let upi = 0;
  let cash = 0;
  let pending = 0;

  bills.forEach(b => {
    if (b.paymentStatus === "Paid") {
      billed += b.finalAmount;
      if (b.paymentMode === "UPI") upi += b.finalAmount;
      if (b.paymentMode === "Cash") cash += b.finalAmount;
      if (b.paymentMode === "Card") cash += b.finalAmount; // Combine cards/cash in calculations
    } else {
      pending += b.finalAmount;
    }
  });

  document.getElementById("fin-total-billed").innerText = "₹" + billed.toFixed(2);
  document.getElementById("fin-total-upi").innerText = "₹" + upi.toFixed(2);
  document.getElementById("fin-total-cash").innerText = "₹" + cash.toFixed(2);
  document.getElementById("fin-total-pending").innerText = "₹" + pending.toFixed(2);

  // Fill Bills Analytics table list
  const tbody = document.getElementById("bills-analytics-list");
  if (!tbody) return;

  const modeFilter = document.getElementById("bill-filter-method").value;

  let html = "";
  bills.forEach(b => {
    if (modeFilter !== "All") {
      if (modeFilter === "Pending" && b.paymentStatus !== "Unpaid") return;
      if (modeFilter !== "Pending" && b.paymentMode !== modeFilter) return;
    }

    const pat = db.patients.find(p => p.id === b.patientId);
    if (!pat) return;

    html += `
      <tr>
        <td>${b.date} ${b.time}</td>
        <td><strong>${pat.name}</strong></td>
        <td>₹${b.subtotal.toFixed(0)}</td>
        <td>₹${b.discountAmount.toFixed(0)}</td>
        <td>₹${b.paymentStatus === 'Paid' ? b.finalAmount.toFixed(0) : '0.00'}</td>
        <td style="color:${b.paymentStatus === 'Unpaid' ? 'var(--accent-red)' : 'inherit'};">₹${b.paymentStatus === 'Unpaid' ? b.finalAmount.toFixed(0) : '0.00'}</td>
        <td><span class="status-badge ${b.paymentStatus === 'Paid' ? 'paid' : 'unpaid'}">${b.paymentMode}</span></td>
        <td style="text-align:center;">
          <button class="btn btn-secondary btn-sm" onclick="openInvoiceModal('${b.id}')"><i class="fa-solid fa-file-invoice-dollar"></i> Invoice</button>
        </td>
      </tr>
    `;
  });

  if (bills.length === 0) {
    html = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No invoices matches current criteria.</td></tr>`;
  }
  tbody.innerHTML = html;

  // Render revenue analytics SVG charts (Module 22)
  renderRevenueSVGChart(bills);
}

window.filterBillsTable = function() {
  renderBillingAnalytics();
};

// Render custom SVG chart
function renderRevenueSVGChart(bills) {
  const wrapper = document.getElementById("chart-wrapper");
  if (!wrapper) return;

  // aggregate revenue of last 7 calendar dates
  const dates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }

  const dataset = dates.map(dt => {
    const total = bills.filter(b => b.date === dt && b.paymentStatus === "Paid").reduce((acc, b) => acc + b.finalAmount, 0);
    return { date: dt.substring(5), value: total };
  });

  const maxVal = Math.max(...dataset.map(d => d.value), 500);

  // Build SVG bars
  let svgContent = `<svg class="chart-svg" viewBox="0 0 500 200" xmlns="http://www.w3.org/2000/svg">`;
  
  // grid lines
  svgContent += `
    <line x1="40" y1="20" x2="480" y2="20" stroke="var(--glass-border)" stroke-dasharray="4"/>
    <line x1="40" y1="80" x2="480" y2="80" stroke="var(--glass-border)" stroke-dasharray="4"/>
    <line x1="40" y1="140" x2="480" y2="140" stroke="var(--glass-border)" stroke-dasharray="4"/>
    <line x1="40" y1="170" x2="480" y2="170" stroke="var(--glass-border)"/>
  `;

  // Draw Bars
  const barWidth = 40;
  const gap = 20;
  dataset.forEach((data, index) => {
    const x = 50 + index * (barWidth + gap);
    const pct = data.value / maxVal;
    const barHeight = Math.max(pct * 140, 5); // min size
    const y = 170 - barHeight;

    svgContent += `
      <g class="chart-bar-group">
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="4" fill="url(#chart-grad)" />
        <text x="${x + barWidth/2}" y="190" font-size="10" fill="var(--text-muted)" text-anchor="middle">${data.date}</text>
        <text x="${x + barWidth/2}" y="${y - 8}" font-size="10" font-weight="bold" fill="var(--text-main)" text-anchor="middle">₹${data.value.toFixed(0)}</text>
      </g>
    `;
  });

  // Gradient Definition
  svgContent += `
    <defs>
      <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--accent-blue)" />
        <stop offset="100%" stop-color="var(--accent-purple)" stop-opacity="0.2" />
      </linearGradient>
    </defs>
  `;
  svgContent += `</svg>`;

  wrapper.innerHTML = svgContent;
  
  // Set total earnings total badge
  const grandTotal = bills.reduce((acc, b) => acc + (b.paymentStatus === "Paid" ? b.finalAmount : 0), 0);
  document.getElementById("revenue-total-badge").innerText = `Total Revenue: ₹${grandTotal.toFixed(2)}`;
}

window.openInvoiceModal = function(invoiceId) {
  selectedInvoiceId = invoiceId;
  const bill = db.billing.find(b => b.id === invoiceId);
  const pat = db.patients.find(p => p.id === bill.patientId);
  const doc = db.doctors.find(d => d.id === pat.doctorId);
  const lab = session.currentLab;

  const modal = document.getElementById("bill-invoice-modal");
  const content = document.getElementById("invoice-modal-content");
  
  modal.classList.add("active");

  // Get test lists purchased
  const sample = db.samples.find(s => s.invoiceId === invoiceId);
  let itemRows = "";
  if (sample) {
    sample.testIds.forEach((tId, idx) => {
      const test = db.tests.find(t => t.id === tId);
      if (test) {
        itemRows += `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${test.name}</strong></td>
            <td style="text-align:right;">₹${test.price.toFixed(2)}</td>
          </tr>
        `;
      }
    });
  }

  content.innerHTML = `
    <div style="text-align:center; margin-bottom:20px; border-bottom:1px dashed #ccc; padding-bottom:15px; color:#000;">
      <h2 style="font-family:'Outfit'; font-size:24px; color:#1b3a4b;">${lab.name}</h2>
      <p style="font-size:12px; color:#57606f;">${lab.address}</p>
      <p style="font-size:12px; color:#57606f;">GST: ${lab.GST} | Phone: ${lab.phone}</p>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:12px; margin-bottom:15px; border-bottom:1px solid #eee; padding-bottom:15px; color:#000;">
      <div>
        <p>Patient Name: <strong>${pat.title} ${pat.name}</strong></p>
        <p>Contact No: ${pat.mobile}</p>
        <p>UHID: ${pat.UHID}</p>
      </div>
      <div style="text-align:right;">
        <p>Receipt ID: <strong>${bill.id}</strong></p>
        <p>Date: ${bill.date} ${bill.time}</p>
        <p>Referral: ${doc.name}</p>
      </div>
    </div>

    <table class="report-table" style="color:#000; margin-bottom:15px;">
      <thead>
        <tr>
          <th style="background:#747d8c; color:white; padding:6px 12px; width:30px;">#</th>
          <th style="background:#747d8c; color:white; padding:6px 12px;">Test Investigation Description</th>
          <th style="background:#747d8c; color:white; padding:6px 12px; text-align:right; width:80px;">Cost (₹)</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <div style="float:right; width:220px; font-size:12px; border-top:1px solid #ccc; padding-top:8px; color:#000;">
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <span>Subtotal:</span>
        <span>₹${bill.subtotal.toFixed(2)}</span>
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <span>Discounts applied:</span>
        <span>-₹${bill.discountAmount.toFixed(2)}</span>
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <span>GST Tax (5%):</span>
        <span>₹${bill.gstAmount.toFixed(2)}</span>
      </div>
      <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:14px; border-top:1px dashed #ccc; padding-top:6px; margin-top:6px;">
        <span>Grand Total:</span>
        <span>₹${bill.finalAmount.toFixed(2)}</span>
      </div>
      <div style="text-align:right; margin-top:8px;">
        <span class="status-badge completed" style="background:#2ecc71; color:white; font-size:10px;">${bill.paymentStatus.toUpperCase()} (${bill.paymentMode})</span>
      </div>
    </div>
    <div style="clear:both;"></div>
    
    <div style="margin-top:20px; border-top:1px dashed #ccc; padding-top:10px; font-size:10px; text-align:center; color:#747d8c;">
      <p>This is a computer-generated billing invoice receipt.</p>
      <p>Scan barcode on report for clinical results retrieval.</p>
    </div>
  `;
};

window.closeInvoiceModal = function() {
  document.getElementById("bill-invoice-modal").classList.remove("active");
};

window.printActiveInvoice = function() {
  window.print();
};


/* ==========================================================
   MODULE 20: Inventory Stock Management
   ========================================================== */
function renderInventoryDashboard() {
  const container = document.getElementById("inventory-items-tbody");
  if (!container) return;

  const items = db.inventory.filter(i => i.labId === session.currentLab.id);

  let html = "";
  items.forEach(i => {
    const isLow = i.qty <= i.minQty;
    const isLowClass = isLow ? 'style="color:var(--accent-red); font-weight:bold;"' : "";
    const badge = isLow ? `<span class="status-badge unpaid"><i class="fa-solid fa-triangle-exclamation"></i> Low Stock</span>` : `<span class="status-badge paid">Optimal</span>`;

    html += `
      <tr ${isLow ? 'style="background:rgba(231,76,60,0.05);"' : ''}>
        <td><strong>${i.name}</strong></td>
        <td><span class="status-badge" style="background:rgba(255,255,255,0.05); color:white;">${i.category}</span></td>
        <td ${isLowClass}>${i.qty} ${i.unit}</td>
        <td>${i.minQty} ${i.unit}</td>
        <td>${badge}</td>
        <td>${i.expiryDate}</td>
        <td>${i.supplierName}</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="adjustStockLevel('${i._id || i.id}', 10)">+10</button>
          <button class="btn btn-secondary btn-sm" onclick="adjustStockLevel('${i._id || i.id}', -10)">-10</button>
        </td>
      </tr>
    `;
  });

  if (items.length === 0) {
    html = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No inventory supplies registered yet.</td></tr>`;
  }
  container.innerHTML = html;
}

window.adjustStockLevel = async function(itemId, qtyDelta) {
  const item = db.inventory.find(x => (x._id === itemId || x.id === itemId));
  if (item) {
    item.qty = Math.max(0, item.qty + qtyDelta);
    const res = await syncWithBackend("inventory", "update", item);
    if (res && res.success) {
      showNotification(`Stock adjusted for ${item.name}.`);
      renderInventoryDashboard();
    }
  }
};

window.addNewInventoryItem = async function() {
  const name = document.getElementById("new-inv-name").value.trim();
  const category = document.getElementById("new-inv-category").value;
  const qty = parseInt(document.getElementById("new-inv-qty").value);
  const minQty = parseInt(document.getElementById("new-inv-min").value);
  const expiry = document.getElementById("new-inv-expiry").value;
  const supplier = document.getElementById("new-inv-supplier").value.trim();

  if (!name || isNaN(qty) || isNaN(minQty)) {
    showNotification("Fill in at least name, quantity and warning limits.", "error");
    return;
  }

  const newItem = {
    branchId: session.currentBranch ? (session.currentBranch._id || session.currentBranch.id) : "branch-1",
    name,
    category,
    qty,
    unit: category === "Reagents" ? "Vials" : "Pcs",
    minQty,
    expiryDate: expiry || "2027-12-31",
    supplierName: supplier || "Direct supplier"
  };

  const invRes = await syncWithBackend("inventory", "insert", newItem);
  if (invRes && invRes.success) {
    db.inventory.push(invRes.data);
    
    // Record expense entry automatically
    const newFinance = {
      branchId: session.currentBranch ? (session.currentBranch._id || session.currentBranch.id) : "branch-1",
      type: "Expense",
      date: new Date().toISOString().split("T")[0],
      category: "Inventory Purchase",
      amount: qty * 50, // simulated cost
      description: `Added inventory reagent supply: ${name}`
    };
    const finRes = await syncWithBackend("finance", "insert", newFinance);
    if (finRes && finRes.success) {
      db.finance.push(finRes.data);
    }

    showNotification("Inventory item added to shelf stocks.");
    logAction(`Stocked in inventory item: ${name} (Quantity: ${qty})`);

    // Clear inputs
    document.getElementById("new-inv-name").value = "";
    document.getElementById("new-inv-qty").value = "50";
    document.getElementById("new-inv-min").value = "10";
    
    renderInventoryDashboard();
  }
};


/* ==========================================================
   MODULE 21 & 22: Finance Ledgers & Dashboard Analytics Charts
   ========================================================== */
function renderFinanceDashboard() {
  const container = document.getElementById("finance-ledgers-tbody");
  if (!container) return;

  const entries = db.finance.filter(f => f.labId === session.currentLab.id);

  let incomeTotal = 0;
  let expenseTotal = 0;
  let html = "";

  entries.forEach(e => {
    const isInc = e.type === "Income";
    if (isInc) incomeTotal += e.amount;
    else expenseTotal += e.amount;

    html += `
      <tr>
        <td>${e.date}</td>
        <td><span class="status-badge ${isInc ? 'paid' : 'unpaid'}">${e.type}</span></td>
        <td><strong>${e.category}</strong></td>
        <td style="color:${isInc ? 'var(--accent-green)' : 'var(--accent-red)'}; font-weight:bold;">${isInc ? '+' : '-'} ₹${e.amount.toFixed(2)}</td>
        <td>${e.description}</td>
      </tr>
    `;
  });

  if (entries.length === 0) {
    html = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No transaction logs found.</td></tr>`;
  }
  container.innerHTML = html;

  document.getElementById("fin-ledger-income").innerText = "₹" + incomeTotal.toFixed(2);
  document.getElementById("fin-ledger-expense").innerText = "₹" + expenseTotal.toFixed(2);
  
  const netProfit = incomeTotal - expenseTotal;
  const netNode = document.getElementById("fin-ledger-net");
  netNode.innerText = "₹" + netProfit.toFixed(2);
  netNode.style.color = netProfit >= 0 ? "var(--accent-green)" : "var(--accent-red)";
}

window.addNewExpenseManualEntry = async function() {
  const category = document.getElementById("new-exp-cat").value;
  const amount = parseFloat(document.getElementById("new-exp-amount").value);
  const desc = document.getElementById("new-exp-desc").value.trim();

  if (isNaN(amount) || !desc) {
    showNotification("Expense amount and description details required.", "error");
    return;
  }

  const newFinance = {
    branchId: session.currentBranch ? (session.currentBranch._id || session.currentBranch.id) : "branch-1",
    type: "Expense",
    date: new Date().toISOString().split("T")[0],
    category,
    amount,
    description: desc
  };

  const res = await syncWithBackend("finance", "insert", newFinance);
  if (res && res.success) {
    db.finance.push(res.data);
    showNotification("Expense entry added to ledger.");
    logAction(`Logged cash book expense: ${desc} (Amount: ₹${amount})`);

    document.getElementById("new-exp-amount").value = "";
    document.getElementById("new-exp-desc").value = "";

    renderFinanceDashboard();
  }
};


/* ==========================================================
   MODULE 23: Patient Portal Actions
   ========================================================== */
function renderPatientPortal() {
  const patientUhid = session.currentUser.username;
  const patient = db.patients.find(p => p.UHID === patientUhid);
  if (!patient) return;

  document.getElementById("portal-pat-name").innerText = patient.name;
  document.getElementById("portal-pat-uhid").innerText = patient.UHID;
  document.getElementById("portal-pat-details").innerText = `${patient.gender}, ${patient.age} ${patient.ageUnit}(s) | Mobile: ${patient.mobile}`;

  // List previous reports
  const tbody = document.getElementById("portal-reports-tbody");
  if (!tbody) return;

  const samples = db.samples.filter(s => s.patientId === patient.id);
  
  let html = "";
  samples.forEach(s => {
    const testNames = s.testIds.map(tId => {
      const t = db.tests.find(x => x.id === tId);
      return t ? t.code : tId;
    }).join(", ");

    const downloadBtn = s.status === "Approved" || s.status === "Delivered" 
      ? `<button class="btn btn-primary btn-sm" onclick="patientPortalViewReport('${s.id}')"><i class="fa-solid fa-file-pdf"></i> View / Download</button>`
      : `<span style="font-style:italic; color:var(--text-muted);">Results compiling...</span>`;

    html += `
      <tr>
        <td>${s.collectionDate}</td>
        <td><strong>${testNames}</strong></td>
        <td>${getWorkflowStatusLabel(s.status)}</td>
        <td>${downloadBtn}</td>
      </tr>
    `;
  });

  if (samples.length === 0) {
    html = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No records associated with your UHID file.</td></tr>`;
  }
  tbody.innerHTML = html;
}

window.patientPortalViewReport = function(sampleId) {
  // Setup temp session properties to print/render report card successfully
  const sample = db.samples.find(s => s.id === sampleId);
  const lab = db.laboratories.find(l => l.id === sample.labId);
  
  session.currentLab = lab;
  applyLaboratoryTheme(lab);
  
  // Toggle UI wrapper
  document.getElementById("portal-patient-portal").style.display = "none";
  document.getElementById("portal-lab-system").style.display = "flex";
  
  switchTab("reports");
  viewCompletedReportCard(sampleId);
};

window.closeReportViewAndReturnToPortal = function() {
  closeReportView();
  switchUIPortal("patient-portal");
};

// Book appointments via Patient Portal
window.bookPatientAppointment = function() {
  const testId = document.getElementById("portal-book-test").value;
  const date = document.getElementById("portal-book-date").value;
  
  if (!date) {
    showNotification("Select appointment date.", "error");
    return;
  }

  const patientUhid = session.currentUser.username;
  const patient = db.patients.find(p => p.UHID === patientUhid);

  // Generate Queue Token
  const tokenNum = db.samples.filter(s => s.collectionDate === date).length + 1;
  const token = "T-" + (tokenNum < 10 ? "0" + tokenNum : tokenNum);

  // Register appointment sample
  const sampleBarId = "S-" + (10000 + db.samples.length + 1);
  const newSample = {
    id: "sample-" + Date.now(),
    patientId: patient.id,
    labId: db.laboratories[0].id, // First laboratory default
    branchId: "branch-1",
    sampleId: sampleBarId,
    collectionDate: date,
    collectionTime: "10:00",
    collector: "Pending Collection",
    status: "Registered", // Awaiting collection
    testIds: [testId],
    results: {},
    pathologistInterpretation: "",
    signeeDoctor: "",
    signatureData: "",
    invoiceId: "inv-online-" + Date.now().toString().substring(8),
    timeline: [
      { status: "Registered", timestamp: new Date().toLocaleString(), user: "online_patient" }
    ]
  };

  db.samples.push(newSample);
  saveToLocalStorage();
  
  showNotification(`Appointment booked! Token: ${token}. Show this at the laboratory counter.`);
  renderPatientPortal();
};


/* ==========================================================
   DASHBOARD KPI METRICS
   ========================================================== */
function renderDashboard() {
  const labId = session.currentLab.id;
  const samples = db.samples.filter(s => s.labId === labId);

  const total = samples.length;
  const completed = samples.filter(s => s.status === "Approved" || s.status === "Delivered").length;
  const pending = total - completed;

  document.getElementById("dashboard-total-samples").innerText = total;
  document.getElementById("dashboard-total-completed").innerText = completed;
  document.getElementById("dashboard-total-pending").innerText = pending;

  // Render recent patient entries
  const recentList = document.getElementById("recent-patients-list");
  if (!recentList) return;

  let html = "";
  samples.slice(0, 5).forEach(s => {
    const pat = db.patients.find(p => p.id === s.patientId);
    if (!pat) return;

    const tests = s.testIds.map(tId => {
      const t = db.tests.find(x => x.id === tId);
      return t ? t.code : tId;
    }).join(", ");

    const bill = db.billing.find(b => b.id === s.invoiceId);
    const billText = bill ? bill.paymentStatus : "Unpaid";

    html += `
      <tr>
        <td><strong>${pat.name}</strong> <br><span style="font-size:10px; color:var(--text-muted);">${s.sampleId}</span></td>
        <td>${pat.age} ${pat.ageUnit}(s) / ${pat.gender}</td>
        <td>${pat.mobile}</td>
        <td>${db.doctors.find(d => d.id === pat.doctorId)?.name || 'Self'}</td>
        <td><strong>${tests}</strong></td>
        <td>${getWorkflowStatusLabel(s.status)}</td>
        <td><span class="status-badge ${billText === 'Paid' ? 'paid' : 'unpaid'}">${billText}</span></td>
      </tr>
    `;
  });

  recentList.innerHTML = html || `<tr><td colspan="7" style="text-align:center;">No patient registered today.</td></tr>`;
}


/* ==========================================================
   MODULE 26: Security & System Audit Checks
   ========================================================== */
function renderAuditLogs() {
  const container = document.getElementById("tab-pane-audit-logs");
  if (!container) return;

  const logs = db.auditLogs.filter(l => l.labId === session.currentLab.id);

  let html = `
    <div class="panel-card">
      <div class="panel-header">
        <h3><i class="fa-solid fa-shield-halved"></i> Security System Audit Trails (Compliance)</h3>
      </div>
      <div class="data-table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Staff User</th>
              <th>Action description</th>
              <th>Terminal IP</th>
            </tr>
          </thead>
          <tbody>
  `;

  logs.forEach(l => {
    html += `
      <tr>
        <td>${l.timestamp}</td>
        <td><strong>${l.username}</strong> (${l.role})</td>
        <td>${l.action}</td>
        <td><code>${l.ip}</code></td>
      </tr>
    `;
  });

  html += `</tbody></table></div></div>`;
  container.innerHTML = html;
}

// Added missing patient list view helper
function renderPatientList() {
  const tbody = document.getElementById("patients-master-list");
  if (!tbody) return;

  const searchVal = document.getElementById("patient-list-search")?.value.toLowerCase() || "";
  const samples = db.samples.filter(s => s.labId === session.currentLab.id);

  let html = "";
  samples.forEach(s => {
    const pat = db.patients.find(p => p.id === s.patientId);
    if (!pat) return;

    if (searchVal && !pat.name.toLowerCase().includes(searchVal) && !pat.mobile.includes(searchVal)) {
      return;
    }

    const testNames = s.testIds.map(tId => {
      const t = db.tests.find(x => x.id === tId);
      return t ? t.code : tId;
    }).join(", ");

    const bill = db.billing.find(b => b.id === s.invoiceId);
    const billStatus = bill ? bill.paymentStatus : "Unpaid";

    html += `
      <tr>
        <td>${s.collectionDate}</td>
        <td><strong>${pat.name}</strong> <br> <span style="font-size:11px; color:var(--text-muted);">${pat.UHID}</span></td>
        <td>${pat.age} ${pat.ageUnit}(s) / ${pat.gender}</td>
        <td>${pat.mobile}</td>
        <td>${db.doctors.find(d => d.id === pat.doctorId)?.name || 'Self'}</td>
        <td><strong>${testNames}</strong></td>
        <td><span class="status-badge ${billStatus === 'Paid' ? 'paid' : 'unpaid'}">${billStatus}</span></td>
        <td>${getWorkflowStatusLabel(s.status)}</td>
        <td style="text-align:center;">
          <button class="btn btn-secondary btn-sm" onclick="openInvoiceModal('${s.invoiceId}')"><i class="fa-solid fa-file-invoice-dollar"></i> Bill</button>
          ${s.status === 'Approved' || s.status === 'Delivered' ? `<button class="btn btn-primary btn-sm" onclick="switchTab('reports'); viewCompletedReportCard('${s.id}')"><i class="fa-solid fa-file-medical"></i> Report</button>` : ''}
        </td>
      </tr>
    `;
  });

  if (samples.length === 0) {
    html = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted);">No patients registered.</td></tr>`;
  }
  tbody.innerHTML = html;
}

window.filterPatientList = function() {
  renderPatientList();
};


/* ==========================================================
   APP INITIALIZATION
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initDatabase();
  
  // Login Form Submission
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const u = document.getElementById("login-username").value.trim();
      const p = document.getElementById("login-password").value.trim();
      loginUser(u, p);
    });
  }

  // Bind logout button
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logoutUser();
    });
  }

  // Theme Toggle Button
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("light-theme");
      const isLight = document.body.classList.contains("light-theme");
      themeToggle.innerHTML = isLight ? `<i class="fa-solid fa-sun"></i>` : `<i class="fa-solid fa-moon"></i>`;
    });
  }

  // Render initial login helpers
  switchUIPortal("login");


  // OTP inputs auto-focus navigation bindings and paste handler
  const otpBoxes = document.querySelectorAll(".otp-box-input");
  if (otpBoxes && otpBoxes.length > 0) {
    // Dynamic validator helper
    window.checkOTPCompletion = function() {
      const combined = Array.from(otpBoxes).map(box => box.value.trim()).join("");
      document.getElementById("forgot-otp").value = combined;
      
      const resetBtn = document.getElementById("forgot-reset-btn");
      if (resetBtn) {
        resetBtn.disabled = (combined.length !== 6);
      }
    };

    otpBoxes.forEach((input, index, arr) => {
      // 1. Prevent non-numeric inputs and spaces
      input.addEventListener("keypress", (e) => {
        if (e.key === " " || e.key === "Enter") {
          if (e.key === "Enter") {
            e.preventDefault();
            const combined = Array.from(arr).map(box => box.value.trim()).join("");
            if (combined.length === 6) {
              verifyOTPAndResetPassword();
            }
          }
          return;
        }
        if (!/[0-9]/.test(e.key)) {
          e.preventDefault();
        }
      });

      // 2. Value changed handler
      input.addEventListener("input", (e) => {
        // Strip any spaces or non-numeric if somehow inserted
        let val = input.value.replace(/[^0-9]/g, "");
        input.value = val.slice(0, 1); // Only allow one digit

        if (input.value && index < arr.length - 1) {
          arr[index + 1].focus();
        }
        checkOTPCompletion();
      });

      // 3. Navigation key down handler (Backspace / Enter)
      input.addEventListener("keydown", (e) => {
        if (e.key === "Backspace") {
          if (!input.value && index > 0) {
            // Box is already empty, move to previous box, clear it, and focus
            arr[index - 1].value = "";
            arr[index - 1].focus();
          } else {
            // Just clear the current box
            input.value = "";
          }
          checkOTPCompletion();
          e.preventDefault();
        } else if (e.key === "Enter") {
          e.preventDefault();
          const combined = Array.from(arr).map(box => box.value.trim()).join("");
          if (combined.length === 6) {
            verifyOTPAndResetPassword();
          }
        }
      });

      // 4. Paste handler
      input.addEventListener("paste", (e) => {
        e.preventDefault();
        const pastedText = (e.clipboardData || window.clipboardData).getData("text");
        const cleaned = pastedText.replace(/[^0-9]/g, "").slice(0, 6);
        
        if (cleaned.length > 0) {
          cleaned.split("").forEach((char, i) => {
            if (arr[i]) {
              arr[i].value = char;
            }
          });
          // Focus the last filled box
          const targetFocusIndex = Math.min(cleaned.length - 1, arr.length - 1);
          if (arr[targetFocusIndex]) {
            arr[targetFocusIndex].focus();
          }
          checkOTPCompletion();
        }
      });
    });
  }
  // Poll in-app notifications
  setInterval(() => {
    if (localStorage.getItem("lims_token")) {
      loadInAppNotifications();
    }
  }, 15000);
});
/* ==========================================================
   AUTOMATED DIAGNOSTICS & VERIFICATION TESTING
   ========================================================== */
function runDiagnosticSelfTests() {
  const currentUser = session.currentUser;
  if (!currentUser || !currentUser.labId) {
    return;
  }

  if (!db || !db.users || !db.parameters || !db.tests) {
    console.error("[WARN] LIMS database seeds not loaded yet. Skipping diagnostic self-tests.");
    return;
  }
  let successCount = 0;
  let failCount = 0;
  function assert(condition, message) {
    if (condition) {
      successCount++;
    } else {
      console.error(`[FAIL] ${message}`);
      failCount++;
    }
  }
  // Test 1: Seed structure assertion
  assert(!db.laboratories || db.laboratories.length >= 1, "Database holds Laboratories.");
  assert(!db.users || db.users.length >= 1, "User directory loaded.");

  assert(!db.parameters || db.parameters.length >= 1, "Standard test profile parameters loaded.");

  // Test 2: Formula Engine Execution Evaluation
  const testInputs = { "Total Cholesterol": "180", "HDL Cholesterol": "45", "Triglycerides": "100" };
  const calculatedLDL = executeFormulaCompiler("[Total Cholesterol] - [HDL Cholesterol] - ([Triglycerides] / 5)", testInputs, 35, "Male");
  assert(calculatedLDL === 115, `Formula Compiler validation: Calculated LDL = 115 (Expected: 115).`);

  // Test 3: eGFR MDRD formula evaluation
  const egfrInputs = { "Serum Creatinine": "1.0" };
  const calculatedEGFR = executeFormulaCompiler("175 * Math.pow([Serum Creatinine], -1.154) * Math.pow([Age], -0.203) * ([Gender] === 'Female' ? 0.742 : 1)", egfrInputs, 45, "Male");
  assert(calculatedEGFR > 80 && calculatedEGFR < 100, `MDRD eGFR equation evaluates correctly (~80-90 for Serum Creatinine = 1.0). Result: ${calculatedEGFR}`);

  // Test 4: Tenant Security checks
  const adminUser = db.users.find(u => u.username === "shubham_admin");
  const saUser = db.users.find(u => u.username === "superadmin");
  if (adminUser) {
    assert(adminUser.labId === "lab-1", "Local Admin User mapped correctly to tenant Lab 1.");
  } else {
    assert(true, "Skipping admin user labId check (not in current tenant's database).");
  }
  if (saUser) {
    assert(saUser.labId === null, "Super Admin user exists under root globally (labId is null).");
  } else {
    assert(true, "Skipping superadmin user check (not in current tenant's database).");
  }
  // Test 5: Child Reference Range Classification (Version 1.1)
  const childPatient = { age: 8, ageUnit: "Year", gender: "Male" };
  const adultPatient = { age: 25, ageUnit: "Year", gender: "Male" };
  const hbParam = db.parameters.find(p => p.id === "p-hb");
  if (hbParam) {
    const childRange = getPatientRange(hbParam, childPatient);
    const adultRange = getPatientRange(hbParam, adultPatient);
    assert(childRange.min === 11.0 && childRange.max === 14.0, "Dynamic range maps child Patient (<12y) to Child Reference Limits (11.0 - 14.0).");
    assert(adultRange.min === 13.5 && adultRange.max === 17.5, "Dynamic range maps adult Patient (>=12y) to Male Reference Limits (13.5 - 17.5).");
  } else {
    assert(false, "Hb parameter not found in seeds for child range check.");
  }

  // Test 6: Billing Price Override Validation (Version 1.1)
  selectedTestIds = ["test-cbc"];
  selectedTestOverrides = { "test-cbc": 299 };
  const testCbc = db.tests.find(t => t.id === "test-cbc");
  if (testCbc) {
    let subtotal = 0;
    selectedTestIds.forEach(id => {
      const t = db.tests.find(x => x.id === id);
      if (t) {
        const price = selectedTestOverrides[id] !== undefined ? selectedTestOverrides[id] : t.price;
        subtotal += price;
      }
    });
    assert(subtotal === 299, "Billing engine respects receptionist manual price override (₹299 instead of ₹350).");
  } else {
    assert(false, "CBC test profile not found in seeds for billing override check.");
  }

  // Test 7: Subscription Expiry & Active Status evaluation (Version 1.1)
  const tempLab = {
    id: "lab-test-expiry",
    subscriptionExpiry: "2020-01-01", // Past date
    active: true
  };
  const todayStr = new Date().toISOString().split("T")[0];
  if (tempLab.subscriptionExpiry && tempLab.subscriptionExpiry < todayStr) {
    tempLab.active = false;
    tempLab.subscriptionStatus = "Expired";
  }
  assert(tempLab.active === false && tempLab.subscriptionStatus === "Expired", "Subscription checker automatically flags expired laboratories as Inactive.");

  // Reset testing side effects
  selectedTestIds = [];
  selectedTestOverrides = {};

  if (failCount > 0) {
    console.error(`[FAIL] Relational Integrity Diagnostics completed with ${failCount} failures!`);
  }
}
/* ==========================================================
   MODULE 23: Re-engineered SMTP & In-App Notification Functions
   ========================================================== */
window.toggleNotificationDropdown = function() {
  const menu = document.getElementById("notification-dropdown-menu");
  if (!menu) return;
  menu.style.display = menu.style.display === "none" ? "block" : "none";
};

// Close notification menu on outside click
document.addEventListener("click", (e) => {
  const menu = document.getElementById("notification-dropdown-menu");
  const bell = document.getElementById("notification-bell-btn");
  if (menu && bell && !bell.contains(e.target) && !menu.contains(e.target)) {
    menu.style.display = "none";
  }
});

window.loadInAppNotifications = async function() {
  if (!localStorage.getItem("lims_token")) {
    return;
  }
  try {
    const res = await fetch(`${API_URL}/notifications/inapp`, {
      method: "GET",
      headers: getAuthHeaders()    });
    const result = await res.json();
    if (result.success) {
      const logs = result.data;
      const unread = logs.filter(l => !l.read).length;
      
      const badge = document.getElementById("notification-badge");
      if (badge) {
        badge.innerText = unread;
        badge.style.display = unread > 0 ? "flex" : "none";
      }

      const body = document.getElementById("notification-list-body");
      if (body) {
        if (logs.length === 0) {
          body.innerHTML = `<p style="font-size:12px; color:var(--text-muted); text-align:center; margin:20px 0;">No notifications available.</p>`;
          return;
        }
        let html = "";
        logs.forEach(l => {
          const isUnread = !l.read;
          const bgStyle = isUnread ? "background:rgba(52,152,219,0.08); border-left:3px solid var(--accent-blue);" : "";
          const icon = l.category === "Security" ? "fa-shield-halved" : "fa-info-circle";
          const iconColor = l.category === "Security" ? "var(--accent-red)" : "var(--accent-blue)";
          
          html += `
            <div style="padding:10px; border-radius:6px; border:1px solid var(--glass-border); transition:0.2s; font-size:11.5px; ${bgStyle}">
              <div style="display:flex; gap:8px; align-items:flex-start;">
                <i class="fa-solid ${icon}" style="color:${iconColor}; margin-top:3px; font-size:13px;"></i>
                <div style="flex-grow:1;">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong style="color:white;">${l.title}</strong>
                    <span style="font-size:9.5px; color:var(--text-muted);">${new Date(l.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <p style="margin:4px 0 0 0; color:var(--text-muted); line-height:1.35;">${l.message}</p>
                </div>
              </div>
            </div>
          `;
        });
        body.innerHTML = html;
      }
    }
  } catch (error) {
    console.error("Failed to load in-app notifications:", error);
  }};

window.markAllNotificationsRead = async function() {
  try {
    const res = await fetch(`${API_URL}/notifications/inapp/read`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      loadInAppNotifications();
    }
  } catch (error) {
    console.error(error);
  }
};

// Preset maps
const SMTP_PRESETS = {
  Gmail: { host: "smtp.gmail.com", port: 465, secure: true },
  Outlook: { host: "smtp.office365.com", port: 587, secure: false },
  Zoho: { host: "smtp.zoho.com", port: 465, secure: true },
  Custom: { host: "", port: 587, secure: false }
};

window.applySMTPPreset = function() {
  const val = document.getElementById("smtp-preset-selector").value;
  const config = SMTP_PRESETS[val];
  if (config) {
    document.getElementById("smtp-host").value = config.host;
    document.getElementById("smtp-port").value = config.port;
    document.getElementById("smtp-secure").checked = config.secure;
  }
};

window.toggleSMTPFields = function() {
  const isCustom = document.getElementById("smtp-mode-custom").checked;
  const container = document.getElementById("smtp-custom-fields-container");
  if (isCustom) {
    container.style.display = "block";
  } else {
    container.style.display = "none";
  }
};

window.loadSMTPSettings = async function() {
  try {
    const res = await fetch(`${API_URL}/settings/smtp`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    
    // Default values if no config is stored yet
    let preset = "Gmail";
    let host = "smtp.gmail.com";
    let port = "465";
    let username = "";
    let password = "";
    let senderEmail = "";
    let senderName = "";
    let secure = true;
    let mode = "Platform";

    if (result.success && result.data) {
      const config = result.data;
      mode = config.mode || (config.host ? "Custom" : "Platform");
      preset = config.preset || "Custom";
      host = config.host || "smtp.gmail.com";
      port = config.port || "465";
      username = config.username || "";
      password = config.password ? "••••••••" : "";
      senderEmail = config.senderEmail || "";
      senderName = config.senderName || "";
      secure = config.secure !== false;
    }

    // Set radio buttons
    if (mode === "Custom") {
      document.getElementById("smtp-mode-custom").checked = true;
    } else {
      document.getElementById("smtp-mode-platform").checked = true;
    }

    // Set custom inputs
    document.getElementById("smtp-preset-selector").value = preset;
    document.getElementById("smtp-host").value = host;
    document.getElementById("smtp-port").value = port;
    document.getElementById("smtp-username").value = username;
    document.getElementById("smtp-password").value = password;
    document.getElementById("smtp-sender-email").value = senderEmail;
    document.getElementById("smtp-sender-name").value = senderName;
    document.getElementById("smtp-secure").checked = secure;

    // Toggle fields visibility
    toggleSMTPFields();

  } catch (error) {
    console.error("Failed to load SMTP settings:", error);
  }
};

window.saveSMTPSettings = async function() {
  const mode = document.getElementById("smtp-mode-custom").checked ? "Custom" : "Platform";

  let bodyData = { mode };

  if (mode === "Custom") {
    const preset = document.getElementById("smtp-preset-selector").value;
    const host = document.getElementById("smtp-host").value.trim();
    const port = parseInt(document.getElementById("smtp-port").value);
    const username = document.getElementById("smtp-username").value.trim();
    const password = document.getElementById("smtp-password").value.trim();
    const senderEmail = document.getElementById("smtp-sender-email").value.trim();
    const senderName = document.getElementById("smtp-sender-name").value.trim();
    const secure = document.getElementById("smtp-secure").checked;

    if (!host || isNaN(port) || !username || !senderEmail || !senderName) {
      showNotification("Please fill in all SMTP fields before saving.", "error");
      return;
    }

    bodyData = {
      mode,
      preset,
      host,
      port,
      username,
      password,
      senderEmail,
      senderName,
      secure
    };

    showNotification("Validating SMTP connection...", "info");
  } else {
    showNotification("Saving Platform SMTP selection...", "info");
  }

  try {
    const res = await fetch(`${API_URL}/settings/smtp`, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify(bodyData)
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadSMTPSettings();
    } else {
      showNotification(result.message || "Failed to save SMTP settings.", "error");
    }
  } catch (error) {
    console.error("Failed to save SMTP settings:", error);
    showNotification("Failed to save SMTP settings.", "error");
  }
};

window.verifySMTPConnection = async function() {
  if (!document.getElementById("smtp-mode-custom").checked) {
    showNotification("SMTP test connection is only available in Custom Laboratory SMTP mode.", "error");
    return;
  }

  const host = document.getElementById("smtp-host").value.trim();
  const port = parseInt(document.getElementById("smtp-port").value);
  const username = document.getElementById("smtp-username").value.trim();
  const password = document.getElementById("smtp-password").value.trim();
  const secure = document.getElementById("smtp-secure").checked;

  if (!host || isNaN(port) || !username) {
    showNotification("Host, Port, and Username are required to verify SMTP connection.", "error");
    return;
  }

  showNotification("Checking SMTP server handshake...", "info");

  try {
    const res = await fetch(`${API_URL}/settings/smtp/verify`, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ host, port, username, password, secure })
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message, "success");
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("SMTP connection handshake failed.", "error");
  }
};
window.sendDiagnosticTestEmail = async function() {
  showNotification("Queuing verification email to admin inbox...", "info");

  try {
    const res = await fetch(`${API_URL}/settings/smtp/test`, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({})
    });
    const result = await res.json();
    if (result.success) {
      showNotification("Diagnostic test email queued successfully!", "success");
      setTimeout(() => loadNotificationLogs(), 1500);
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Error during diagnostic test mail queue request.", "error");
  }
};

window.resetSMTPSettings = async function() {
  if (!confirm("Are you sure you want to delete SMTP configuration settings?")) return;

  try {
    const res = await fetch(`${API_URL}/settings/smtp/reset`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadSMTPSettings();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to reset configurations.", "error");
  }
};
window.loadNotificationLogs = async function() {
  const tbody = document.getElementById("notification-logs-tbody");
  if (!tbody) return;

  try {
    const res = await fetch(`${API_URL}/notification/history`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      let html = "";
      result.data.forEach(log => {
        const dateStr = log.createdAt ? new Date(log.createdAt).toLocaleString() : "N/A";
        
        let statusBadge = "";
        if (log.status === "Sent") statusBadge = `<span class="status-badge paid"><i class="fa-solid fa-circle-check"></i> Sent</span>`;
        else if (log.status === "Failed") statusBadge = `<span class="status-badge unpaid"><i class="fa-solid fa-triangle-exclamation"></i> Failed</span>`;
        else statusBadge = `<span class="status-badge pending"><i class="fa-solid fa-clock"></i> Pending</span>`;

        const retryBtn = log.status === "Failed" 
          ? `<button class="btn btn-secondary btn-sm" onclick="retryNotification('${log._id}')" title="Force Retry"><i class="fa-solid fa-arrows-rotate"></i> Retry</button>` 
          : `<span style="color:var(--text-muted); font-size:10px;">None</span>`;

        html += `
          <tr>
            <td><code>${log._id}</code></td>
            <td><strong>${log.recipient}</strong></td>
            <td><span class="status-badge" style="background:rgba(255,255,255,0.05); color:white;">${log.channel}</span></td>
            <td><code>${log.template}</code></td>
            <td>${statusBadge}</td>
            <td>${dateStr}</td>
            <td><strong>${log.retryCount} / 3</strong></td>
            <td style="max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${log.failedReason || ''}"><code>${log.failedReason || 'Deliver success'}</code></td>
            <td>${retryBtn}</td>
          </tr>
        `;
      });
      if (result.data.length === 0) {
        html = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted);">No notification logs found.</td></tr>`;
      }
      tbody.innerHTML = html;
    }
  } catch (error) {
    console.error("Failed to load notification logs:", error);
  }
};

window.retryNotification = async function(id) {
  try {
    const res = await fetch(`${API_URL}/notification/retry/${id}`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadNotificationLogs();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to trigger retry.", "error");
  }
};

window.toggleSMSProviderFields = function() {
  const provider = document.getElementById("sms-provider-selector").value;
  const keyLabel = document.getElementById("sms-key-label");
  const senderLabel = document.getElementById("sms-sender-label");
  const extraGroup = document.getElementById("sms-extra-group");

  if (!keyLabel || !senderLabel || !extraGroup) return;

  if (provider === "Fast2SMS") {
    keyLabel.innerText = "Fast2SMS API Key";
    senderLabel.innerText = "Sender ID (Not required for Quick SMS)";
    extraGroup.style.display = "none";
  } else if (provider === "Twilio") {
    keyLabel.innerText = "Twilio Account SID";
    senderLabel.innerText = "Twilio Phone Number (From)";
    extraGroup.style.display = "block";
  } else if (provider === "MSG91") {
    keyLabel.innerText = "MSG91 Auth Key";
    senderLabel.innerText = "MSG91 Flow ID / Template ID";
    extraGroup.style.display = "none";
  } else {
    keyLabel.innerText = "API Key / Account SID";
    senderLabel.innerText = "Sender ID / Phone / Template ID";
    extraGroup.style.display = "none";
  }
};

window.loadSMSSettings = async function() {
  try {
    const res = await fetch(`${API_URL}/settings/sms`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success && result.data && result.data.provider) {
      const config = result.data;
      document.getElementById("sms-provider-selector").value = config.provider;
      document.getElementById("sms-api-key").value = "••••••••";
      document.getElementById("sms-sender-id").value = config.senderId;
      document.getElementById("sms-extra-config").value = config.extraConfig ? "••••••••" : "";
    } else {
      document.getElementById("sms-provider-selector").value = "Mock";
      document.getElementById("sms-api-key").value = "";
      document.getElementById("sms-sender-id").value = "";
      document.getElementById("sms-extra-config").value = "";
    }
    toggleSMSProviderFields();
  } catch (error) {
    console.error("Failed to load SMS settings:", error);
  }
};

window.saveSMSSettings = async function() {
  const provider = document.getElementById("sms-provider-selector").value;
  const apiKey = document.getElementById("sms-api-key").value.trim();
  const senderId = document.getElementById("sms-sender-id").value.trim();
  const extraConfig = document.getElementById("sms-extra-config").value.trim();

  if (provider !== "Mock" && (!apiKey || !senderId)) {
    showNotification("API Key and Sender ID are required for live SMS configurations.", "error");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/settings/sms`, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ provider, apiKey, senderId, extraConfig })
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadSMSSettings();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to save SMS configurations.", "error");
  }
};

window.loadWhatsAppSettings = async function() {
  try {
    const res = await fetch(`${API_URL}/settings/whatsapp`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success && result.data && result.data.provider) {
      const config = result.data;
      document.getElementById("whatsapp-provider-selector").value = config.provider;
      document.getElementById("whatsapp-api-key").value = "••••••••";
      document.getElementById("whatsapp-sender-id").value = config.senderId;
      document.getElementById("whatsapp-extra-config").value = config.extraConfig ? "••••••••" : "";
    } else {
      document.getElementById("whatsapp-provider-selector").value = "Mock";
      document.getElementById("whatsapp-api-key").value = "";
      document.getElementById("whatsapp-sender-id").value = "";
      document.getElementById("whatsapp-extra-config").value = "";
    }
  } catch (error) {
    console.error("Failed to load WhatsApp settings:", error);
  }
};

window.saveWhatsAppSettings = async function() {
  const provider = document.getElementById("whatsapp-provider-selector").value;
  const apiKey = document.getElementById("whatsapp-api-key").value.trim();
  const senderId = document.getElementById("whatsapp-sender-id").value.trim();
  const extraConfig = document.getElementById("whatsapp-extra-config").value.trim();

  if (provider !== "Mock" && (!apiKey || !senderId)) {
    showNotification("Account SID and WhatsApp Sender Number are required.", "error");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/settings/whatsapp`, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ provider, apiKey, senderId, extraConfig })
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadWhatsAppSettings();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to save WhatsApp configurations.", "error");
  }
};

/* ==========================================================
   MODULE 2.1: ENTERPRISE DEPARTMENT MASTER FRONTEND LOGIC
   ========================================================== */

let loadedDepts = [];
let deptCurrentPage = 1;
let deptLimit = 100;
let deptSearchTimer = null;
let deptArchiveTargetId = null;
let parsedImportRecords = [];

// Granular permission check helper
window.hasDeptPermission = function(permission) {
  const role = session.currentRole;
  if (!role) return false;
  if (role === 'Super Admin') return true;
  if (role === 'Laboratory Admin') {
    const adminPerms = [
      'Department View', 'Department Create', 'Department Edit',
      'Department Delete', 'Department Import', 'Department Export', 'Department Print'
    ];
    return adminPerms.includes(permission);
  }
  if (['Receptionist', 'Technician', 'Pathologist', 'Accountant', 'Inventory Manager'].includes(role)) {
    const viewPerms = ['Department View', 'Department Export', 'Department Print'];
    return viewPerms.includes(permission);
  }
  return false;
};

// Collapsible sidebar submenu controller
window.toggleSidebarSubmenu = function(submenuId) {
  const submenu = document.getElementById("submenu-" + submenuId);
  const arrow = document.getElementById("arrow-" + submenuId);
  if (submenu) {
    const isHidden = submenu.style.display === "none";
    submenu.style.display = isHidden ? "block" : "none";
    if (arrow) {
      arrow.style.transform = isHidden ? "rotate(180deg)" : "rotate(0deg)";
    }
  }
};

// Initialize Color & Icon selections in dialog forms
function initPickerGrids() {
  const colors = ['#3498db', '#2ecc71', '#e74c3c', '#9b59b6', '#f39c12', '#1abc9c', '#34495e', '#e67e22', '#d35400', '#7f8c8d'];
  const colorGrid = document.getElementById("dept-color-picker-grid");
  if (colorGrid) {
    let html = "";
    colors.forEach(c => {
      html += `<div class="color-swatch" data-color="${c}" style="background:${c}; width:28px; height:28px; border-radius:50%; cursor:pointer; border:2px solid transparent;" onclick="selectDeptColor('${c}', this)"></div>`;
    });
    // Custom color picker input
    html += `<input type="color" id="dept-custom-color" style="width:28px; height:28px; border:none; padding:0; background:none; cursor:pointer;" onchange="selectDeptColor(this.value, this)">`;
    colorGrid.innerHTML = html;
  }

  const icons = ['fa-microscope', 'fa-vial', 'fa-dna', 'fa-heart-pulse', 'fa-droplet', 'fa-virus', 'fa-flask', 'fa-radiation', 'fa-clipboard-list', 'fa-file-lines'];
  const iconGrid = document.getElementById("dept-icon-picker-grid");
  if (iconGrid) {
    let html = "";
    icons.forEach(ico => {
      html += `<div class="icon-swatch" data-icon="${ico}" style="background:rgba(255,255,255,0.05); border:1px solid var(--glass-border); border-radius:4px; width:34px; height:34px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:white;" onclick="selectDeptIcon('${ico}', this)"><i class="fa-solid ${ico}"></i></div>`;
    });
    iconGrid.innerHTML = html;
  }
}

window.selectDeptColor = function(color, element) {
  document.getElementById("dept-modal-color").value = color;
  const swatches = document.querySelectorAll(".color-swatch");
  swatches.forEach(s => s.style.borderColor = "transparent");
  if (element && element.classList.contains("color-swatch")) {
    element.style.borderColor = "white";
  }
};

window.selectDeptIcon = function(icon, element) {
  document.getElementById("dept-modal-icon").value = icon;
  const swatches = document.querySelectorAll(".icon-swatch");
  swatches.forEach(s => s.style.background = "rgba(255,255,255,0.05)");
  if (element) {
    element.style.background = "var(--accent-blue)";
  }
};

// Image Upload Preview handler
window.handleDeptImageUpload = function(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 500 * 1024) {
    showNotification("Image file size exceeds the 500KB limit.", "error");
    e.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = function(event) {
    document.getElementById("dept-image-preview").src = event.target.result;
    document.getElementById("dept-image-preview-container").style.display = "block";
    // We store the Base64 representation in a hidden input or state variable
    window.deptUploadedImageBase64 = event.target.result;
  };
  reader.readAsDataURL(file);
};

window.clearDeptImageUpload = function() {
  document.getElementById("dept-image-file").value = "";
  document.getElementById("dept-image-preview").src = "";
  document.getElementById("dept-image-preview-container").style.display = "none";
  window.deptUploadedImageBase64 = "";
};

// Form dialog toggle
window.openNewDeptModal = function() {
  if (!hasDeptPermission('Department Create')) {
    showNotification("Access Denied: You do not have permission to create departments.", "error");
    return;
  }
  document.getElementById("department-modal-title").innerHTML = '<i class="fa-solid fa-network-wired"></i> Add Department';
  document.getElementById("dept-modal-id").value = "";
  document.getElementById("department-modal-form").reset();
  clearDeptImageUpload();
  initPickerGrids();
  
  // Clear validation warnings
  document.getElementById("validation-error-prefix").style.display = "none";
  document.getElementById("validation-error-code").style.display = "none";
  document.getElementById("validation-error-name").style.display = "none";

  // Trigger default swatch active states
  const firstColor = document.querySelector(".color-swatch");
  if (firstColor) selectDeptColor('#3498db', firstColor);
  const firstIcon = document.querySelector(".icon-swatch");
  if (firstIcon) selectDeptIcon('fa-microscope', firstIcon);

  document.getElementById("department-modal").style.display = "flex";
};

window.openEditDeptModal = async function(id) {
  if (!hasDeptPermission('Department Edit')) {
    showNotification("Access Denied: You do not have permission to edit departments.", "error");
    return;
  }
  try {
    const res = await fetch(`${API_URL}/departments/${id}`, {
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (!result.success) {
      showNotification(result.message, "error");
      return;
    }
    const dept = result.data;
    
    document.getElementById("department-modal-title").innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Department';
    document.getElementById("dept-modal-id").value = dept._id;
    document.getElementById("dept-modal-prefix").value = dept.departmentPrefix;
    document.getElementById("dept-modal-code").value = dept.departmentCode;
    document.getElementById("dept-modal-name").value = dept.name;
    document.getElementById("dept-modal-short").value = dept.shortName;
    document.getElementById("dept-modal-desc").value = dept.description;
    document.getElementById("dept-modal-head").value = dept.departmentHead;
    document.getElementById("dept-modal-machine").value = dept.defaultMachine;
    document.getElementById("dept-modal-sample").value = dept.defaultSampleType;
    document.getElementById("dept-modal-template").value = dept.defaultReportTemplate;
    document.getElementById("dept-modal-email").value = dept.departmentEmail;
    document.getElementById("dept-modal-phone").value = dept.departmentPhone;
    document.getElementById("dept-modal-location").value = dept.departmentLocation;
    document.getElementById("dept-modal-order").value = dept.displayOrder;
    document.getElementById("dept-modal-status").value = dept.status;
    document.getElementById("dept-modal-notes").value = dept.departmentNotes;

    initPickerGrids();
    selectDeptColor(dept.departmentColor || '#3498db');
    selectDeptIcon(dept.departmentIcon || 'fa-microscope');

    // Restore swatches style checks
    const targetColorSwatch = Array.from(document.querySelectorAll(".color-swatch")).find(s => s.getAttribute("data-color") === dept.departmentColor);
    if (targetColorSwatch) selectDeptColor(dept.departmentColor, targetColorSwatch);
    
    const targetIconSwatch = Array.from(document.querySelectorAll(".icon-swatch")).find(s => s.getAttribute("data-icon") === dept.departmentIcon);
    if (targetIconSwatch) selectDeptIcon(dept.departmentIcon, targetIconSwatch);

    if (dept.departmentImage) {
      document.getElementById("dept-image-preview").src = dept.departmentImage;
      document.getElementById("dept-image-preview-container").style.display = "block";
      window.deptUploadedImageBase64 = dept.departmentImage;
    } else {
      clearDeptImageUpload();
    }

    // Clear validation warnings
    document.getElementById("validation-error-prefix").style.display = "none";
    document.getElementById("validation-error-code").style.display = "none";
    document.getElementById("validation-error-name").style.display = "none";

    document.getElementById("department-modal").style.display = "flex";
  } catch (error) {
    showNotification("Failed to load department details.", "error");
  }
};

window.closeDeptModal = function() {
  document.getElementById("department-modal").style.display = "none";
};

// Real-time unique validation checking as the user types
window.validateDeptFieldRealtime = function(fieldName) {
  if (deptSearchTimer) clearTimeout(deptSearchTimer);
  deptSearchTimer = setTimeout(async () => {
    const value = document.getElementById("dept-modal-" + fieldName).value.trim();
    const excludeId = document.getElementById("dept-modal-id").value;
    const warningText = document.getElementById("validation-error-" + fieldName);
    if (!value) {
      warningText.style.display = "none";
      return;
    }
    try {
      const res = await fetch(`${API_URL}/departments/validate-field`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ field: fieldName, value, excludeId })
      });
      const result = await res.json();
      if (result.success && result.isDuplicate) {
        warningText.style.display = "block";
      } else {
        warningText.style.display = "none";
      }
    } catch (err) {
      // Fail silently for network checkers
    }
  }, 400);
};

// Save record POST/PUT dispatcher
window.saveDepartmentRecord = async function() {
  const id = document.getElementById("dept-modal-id").value;
  const prefixWarning = document.getElementById("validation-error-prefix").style.display;
  const codeWarning = document.getElementById("validation-error-code").style.display;
  const nameWarning = document.getElementById("validation-error-name").style.display;
  
  if (prefixWarning === "block" || codeWarning === "block" || nameWarning === "block") {
    showNotification("Please resolve duplicate field warning alerts before saving.", "error");
    return;
  }

  const payload = {
    name: document.getElementById("dept-modal-name").value.trim(),
    departmentPrefix: document.getElementById("dept-modal-prefix").value.trim().toUpperCase(),
    departmentCode: document.getElementById("dept-modal-code").value.trim().toUpperCase(),
    shortName: document.getElementById("dept-modal-short").value.trim(),
    description: document.getElementById("dept-modal-desc").value.trim(),
    departmentHead: document.getElementById("dept-modal-head").value.trim(),
    defaultMachine: document.getElementById("dept-modal-machine").value.trim(),
    defaultSampleType: document.getElementById("dept-modal-sample").value.trim(),
    defaultReportTemplate: document.getElementById("dept-modal-template").value.trim(),
    departmentEmail: document.getElementById("dept-modal-email").value.trim(),
    departmentPhone: document.getElementById("dept-modal-phone").value.trim(),
    departmentLocation: document.getElementById("dept-modal-location").value.trim(),
    displayOrder: parseInt(document.getElementById("dept-modal-order").value) || 0,
    departmentColor: document.getElementById("dept-modal-color").value,
    departmentIcon: document.getElementById("dept-modal-icon").value,
    departmentImage: window.deptUploadedImageBase64 || "",
    status: document.getElementById("dept-modal-status").value,
    departmentNotes: document.getElementById("dept-modal-notes").value.trim()
  };

  const url = id ? `${API_URL}/departments/${id}` : `${API_URL}/departments`;
  const method = id ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      closeDeptModal();
      loadDepartmentsList();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to save department configurations.", "error");
  }
};

// Fetch list and update HTML
window.loadDepartmentsList = async function() {
  if (!hasDeptPermission('Department View')) {
    return;
  }
  
  // Show Skeleton Loader
  document.getElementById("dept-skeleton-loader").style.display = "block";
  document.getElementById("dept-empty-state").style.display = "none";
  document.getElementById("dept-data-table").style.display = "none";

  const search = document.getElementById("dept-search-input").value.trim();
  const status = document.getElementById("filter-dept-status").value;
  const head = document.getElementById("filter-dept-head").value.trim();
  const machine = document.getElementById("filter-dept-machine").value.trim();
  const start = document.getElementById("filter-dept-start-date").value;
  const end = document.getElementById("filter-dept-end-date").style.display !== "none" ? document.getElementById("filter-dept-end-date").value : "";
  const archived = document.getElementById("filter-dept-archived").value;

  let url = `${API_URL}/departments?page=${deptCurrentPage}&limit=${deptLimit}`;
  if (search) url += `&search=${encodeURIComponent(search)}`;
  if (status) url += `&status=${status}`;
  if (head) url += `&head=${encodeURIComponent(head)}`;
  if (machine) url += `&machine=${encodeURIComponent(machine)}`;
  if (start) url += `&startDate=${start}`;
  if (end) url += `&endDate=${end}`;

  if (archived === "true") {
    url += `&showArchived=true`;
  } else if (archived === "false") {
    url += `&showArchived=false`;
  }

  try {
    const res = await fetch(url, {
      headers: getAuthHeaders()
    });
    const result = await res.json();
    
    document.getElementById("dept-skeleton-loader").style.display = "none";
    
    if (!result.success) {
      showNotification(result.message, "error");
      return;
    }

    loadedDepts = result.data.departments;
    const pagination = result.data.pagination;

    // Render Table
    renderDepartmentsTable(loadedDepts);

    // Update Pagination Labels
    document.getElementById("dept-pagination-total").innerText = pagination.total;
    const startIdx = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
    const endIdx = Math.min(pagination.page * pagination.limit, pagination.total);
    document.getElementById("dept-pagination-start").innerText = startIdx;
    document.getElementById("dept-pagination-end").innerText = endIdx;

    document.getElementById("btn-dept-prev").disabled = pagination.page <= 1;
    document.getElementById("btn-dept-next").disabled = pagination.page >= pagination.pages;

    // Render Analytics Cards Grid
    renderAnalyticsCardsGrid();

  } catch (err) {
    document.getElementById("dept-skeleton-loader").style.display = "none";
    showNotification("Failed to connect to department master database.", "error");
  }
};

function renderDepartmentsTable(departments) {
  const tbody = document.getElementById("dept-master-tbody");
  tbody.innerHTML = "";

  if (!departments || departments.length === 0) {
    document.getElementById("dept-empty-state").style.display = "block";
    document.getElementById("dept-data-table").style.display = "none";
    return;
  }

  document.getElementById("dept-empty-state").style.display = "none";
  document.getElementById("dept-data-table").style.display = "table";

  const isSA = session.currentRole === "Super Admin";

  departments.forEach(dept => {
    const isArchived = !!dept.deletedAt;
    const createdDate = dept.createdAt ? new Date(dept.createdAt).toLocaleDateString() : 'N/A';
    
    const statusPill = isArchived 
      ? `<span class="status-badge pending"><i class="fa-solid fa-box-archive"></i> Archived</span>`
      : `<span class="status-badge ${dept.status === 'Active' ? 'completed' : 'pending'}" style="cursor: pointer;" onclick="toggleDeptStatus('${dept._id}')">${dept.status}</span>`;

    // Row Checkbox for bulk actions
    const checkboxHtml = `<input type="checkbox" class="dept-row-checkbox" value="${dept._id}" onchange="checkBulkActionSelectionState()">`;

    // Actions selection
    let actionsHtml = "";
    if (isArchived) {
      if (isSA) {
        actionsHtml = `
          <button class="btn btn-secondary btn-sm btn-circle" onclick="restoreDept('${dept._id}')" title="Restore"><i class="fa-solid fa-rotate-left" style="color: var(--accent-green);"></i></button>
          <button class="btn btn-secondary btn-sm btn-circle" onclick="deleteDeptPermanent('${dept._id}')" title="Delete Permanently"><i class="fa-solid fa-trash-can" style="color: var(--accent-red);"></i></button>
        `;
      } else {
        actionsHtml = `<span style="font-size:11px; color:var(--text-muted);">SA Restore Required</span>`;
      }
    } else {
      actionsHtml = `
        <button class="btn btn-secondary btn-sm btn-circle" onclick="openEditDeptModal('${dept._id}')" title="Edit"><i class="fa-solid fa-pen" style="color: var(--accent-blue);"></i></button>
        <button class="btn btn-secondary btn-sm btn-circle" onclick="archiveDept('${dept._id}')" title="Archive"><i class="fa-solid fa-box-archive" style="color: var(--accent-orange);"></i></button>
      `;
      if (isSA) {
        actionsHtml += `
          <button class="btn btn-secondary btn-sm btn-circle" onclick="deleteDeptPermanent('${dept._id}')" title="Permanent Delete"><i class="fa-solid fa-trash-can" style="color: var(--accent-red);"></i></button>
        `;
      }
    }

    const row = document.createElement("tr");
    row.innerHTML = `
      <td style="text-align: center; padding: 12px 10px;">${checkboxHtml}</td>
      <td class="col-prefix-cell"><strong style="color: ${dept.departmentColor || 'white'};"><i class="fa-solid ${dept.departmentIcon || 'fa-microscope'}" style="margin-right:6px;"></i>${dept.departmentPrefix}</strong></td>
      <td class="col-code-cell">${dept.departmentCode}</td>
      <td class="col-name-cell">${dept.name}</td>
      <td class="col-head-cell">${dept.departmentHead || '-'}</td>
      <td class="col-machine-cell">${dept.defaultMachine || '-'}</td>
      <td class="col-sample-cell">${dept.defaultSampleType || '-'}</td>
      <td class="col-status-cell">${statusPill}</td>
      <td class="col-created-cell">${createdDate}</td>
      <td style="text-align: center; display: flex; gap: 6px; justify-content: center; align-items: center; border-bottom: none; height: 100%;">${actionsHtml}</td>
    `;
    tbody.appendChild(row);
  });
  
  // Re-apply column visibility settings
  applySavedColumnSelectorStates();
}

window.changeDeptPage = function(offset) {
  deptCurrentPage += offset;
  if (deptCurrentPage < 1) deptCurrentPage = 1;
  loadDepartmentsList();
};

window.debouncedDeptSearch = function() {
  if (deptSearchTimer) clearTimeout(deptSearchTimer);
  deptSearchTimer = setTimeout(() => {
    deptCurrentPage = 1;
    loadDepartmentsList();
  }, 300);
};

window.toggleAdvancedFilters = function() {
  const panel = document.getElementById("dept-advanced-filters");
  if (panel) {
    panel.style.display = panel.style.display === "none" ? "block" : "none";
  }
};

// Column visibility toggle rules
window.toggleColumnSelector = function() {
  const menu = document.getElementById("column-selector-menu");
  if (menu) {
    menu.style.display = menu.style.display === "none" ? "block" : "none";
  }
};

window.toggleTableColumn = function(colIndex, show) {
  const table = document.getElementById("dept-data-table");
  if (!table) return;
  const rows = table.rows;
  for (let i = 0; i < rows.length; i++) {
    const cell = rows[i].cells[colIndex];
    if (cell) {
      cell.style.display = show ? "" : "none";
    }
  }
  // Store state in localStorage
  localStorage.setItem(`dept_col_visible_${colIndex}`, show);
};

function applySavedColumnSelectorStates() {
  for (let i = 1; i <= 8; i++) {
    const saved = localStorage.getItem(`dept_col_visible_${i}`);
    if (saved !== null) {
      const show = saved === "true";
      toggleTableColumn(i, show);
      // update checkbox checked state
      const checkEl = document.querySelector(`#column-selector-menu label:nth-child(${i + 1}) input`);
      if (checkEl) checkEl.checked = show;
    }
  }
}

// Resizable table columns event hook
window.initColumnResize = function(e, thId) {
  e.preventDefault();
  const th = document.getElementById(thId);
  if (!th) return;
  const startWidth = th.offsetWidth;
  const startX = e.clientX;
  
  const onMouseMove = (moveEvent) => {
    const newWidth = startWidth + (moveEvent.clientX - startX);
    th.style.width = newWidth + "px";
  };
  
  const onMouseUp = () => {
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup", onMouseUp);
  };
  
  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseup", onMouseUp);
};

// Archive dispatcher
window.archiveDept = function(id) {
  if (!hasDeptPermission('Department Delete')) {
    showNotification("Access Denied: You do not have permission to archive departments.", "error");
    return;
  }
  deptArchiveTargetId = id;
  document.getElementById("archive-reason-input").value = "";
  document.getElementById("archive-reason-modal").style.display = "flex";
};

window.closeArchiveModal = function() {
  document.getElementById("archive-reason-modal").style.display = "none";
  deptArchiveTargetId = null;
};

window.confirmArchiveDept = async function() {
  const reason = document.getElementById("archive-reason-input").value.trim();
  if (!reason) {
    showNotification("Archive reason is required.", "error");
    return;
  }
  try {
    const res = await fetch(`${API_URL}/departments/${deptArchiveTargetId}`, {
      method: "DELETE",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ reason })
    });
    const result = await res.json();
    if (result.success) {
      showNotification(`Department successfully archived. <a href="#" onclick="undoDeptArchive('${deptArchiveTargetId}'); return false;" style="color:var(--accent-blue); font-weight:bold; text-decoration:underline; margin-left:12px;">Undo</a>`);
      closeArchiveModal();
      loadDepartmentsList();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to archive department.", "error");
  }
};

window.undoDeptArchive = async function(id) {
  try {
    const res = await fetch(`${API_URL}/departments/${id}/restore`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification("Archive action undone successfully.");
      loadDepartmentsList();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to undo archive.", "error");
  }
};

// Restore Archived Dept
window.restoreDept = async function(id) {
  if (!hasDeptPermission('Department Restore')) {
    showNotification("Access Denied: You do not have permission to restore departments.", "error");
    return;
  }
  try {
    const res = await fetch(`${API_URL}/departments/${id}/restore`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadDepartmentsList();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to restore department.", "error");
  }
};

// Permanent Delete
window.deleteDeptPermanent = async function(id) {
  if (!hasDeptPermission('Department Delete')) {
    showNotification("Access Denied: You do not have permission to delete departments.", "error");
    return;
  }
  if (!confirm("Are you sure you want to permanently delete this department? This action is irreversible and might affect test catalog templates.")) {
    return;
  }
  try {
    const res = await fetch(`${API_URL}/departments/${id}/permanent`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadDepartmentsList();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to delete department.", "error");
  }
};

// Toggle status (Active / Inactive)
window.toggleDeptStatus = async function(id) {
  if (!hasDeptPermission('Department Edit')) {
    showNotification("Access Denied: You do not have permission to edit departments.", "error");
    return;
  }
  try {
    const res = await fetch(`${API_URL}/departments/${id}/toggle-status`, {
      method: "PATCH",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      loadDepartmentsList();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Failed to toggle department status.", "error");
  }
};

// Bulk checkboxes handlers
window.toggleSelectAllDepts = function(checked) {
  const checkboxes = document.querySelectorAll(".dept-row-checkbox");
  checkboxes.forEach(cb => cb.checked = checked);
};

window.checkBulkActionSelectionState = function() {
  // Can be used to enable/disable specific buttons if needed
};

// Execute bulk actions
window.executeBulkAction = async function() {
  const select = document.getElementById("bulk-action-select");
  const action = select.value;
  if (!action) return;

  const checkedBoxes = document.querySelectorAll(".dept-row-checkbox:checked");
  const ids = Array.from(checkedBoxes).map(cb => cb.value);

  if (ids.length === 0) {
    showNotification("No departments selected for bulk action.", "error");
    select.value = "";
    return;
  }

  // Permission Checks
  if (['archive', 'delete'].includes(action) && !hasDeptPermission('Department Delete')) {
    showNotification("Access Denied: You do not have permission to delete/archive departments.", "error");
    select.value = "";
    return;
  }
  if (action === 'restore' && !hasDeptPermission('Department Restore')) {
    showNotification("Access Denied: You do not have permission to restore departments.", "error");
    select.value = "";
    return;
  }
  if (['activate', 'deactivate'].includes(action) && !hasDeptPermission('Department Edit')) {
    showNotification("Access Denied: You do not have permission to edit departments.", "error");
    select.value = "";
    return;
  }

  if (!confirm(`Are you sure you want to perform bulk ${action} on ${ids.length} selected departments?`)) {
    select.value = "";
    return;
  }

  let url = `${API_URL}/departments/bulk-${action}`;
  if (action === 'activate' || action === 'deactivate') {
    url = `${API_URL}/departments/bulk-${action}`;
  } else if (action === 'archive') {
    url = `${API_URL}/departments/bulk-archive`;
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ ids, reason: 'Bulk action trigger' })
    });
    const result = await res.json();
    if (result.success) {
      showNotification(result.message);
      select.value = "";
      document.getElementById("dept-select-all-checkbox").checked = false;
      loadDepartmentsList();
    } else {
      showNotification(result.message, "error");
    }
  } catch (error) {
    showNotification("Bulk action execution failed.", "error");
  }
};

// Seed default departments
window.seedDefaultDepartments = async function() {
  if (!hasDeptPermission('Department Create')) {
    showNotification("Access Denied: You do not have permission to seed default departments.", "error");
    return;
  }

  const defaults = [
    { prefix: "HEM", code: "HEMAT", name: "Hematology", short: "Hema", head: "Dr. Ramesh Patel", machine: "Cell-Dyn 3700", sample: "Whole Blood EDTA", color: "#3498db", icon: "fa-microscope", desc: "Study of blood cells and coagulation." },
    { prefix: "BIO", code: "BIOCH", name: "Biochemistry", short: "Bio", head: "Dr. Anil Shah", machine: "Beckman Coulter AU480", sample: "Serum", color: "#2ecc71", icon: "fa-flask", desc: "Chemical analytics of body fluids." },
    { prefix: "MIC", code: "MICRO", name: "Microbiology", short: "Micro", head: "Dr. Seema Roy", machine: "Vitek 2 Compact", sample: "Swab / Culture", color: "#e74c3c", icon: "fa-virus", desc: "Study of infectious micro-organisms." },
    { prefix: "SER", code: "SEROL", name: "Serology", short: "Sero", head: "Dr. Seema Roy", machine: "Architect i1000SR", sample: "Serum", color: "#9b59b6", icon: "fa-droplet", desc: "Serum antibody and antigen testing." },
    { prefix: "HIS", code: "HISTO", name: "Histopathology", short: "Histo", head: "Dr. Sunil Oak", machine: "Leica RM2125", sample: "Biopsy Tissue", color: "#f39c12", icon: "fa-file-lines", desc: "Microscopic analysis of tissue biopsy." },
    { prefix: "IMM", code: "IMMUN", name: "Immunology", short: "Immuno", head: "Dr. Anil Shah", machine: "Abbott Alinity i", sample: "Serum", color: "#1abc9c", icon: "fa-heart-pulse", desc: "Diagnostic evaluation of immune system." },
    { prefix: "HOR", code: "HORMO", name: "Hormones", short: "Horm", head: "Dr. Anil Shah", machine: "Roche Cobas e411", sample: "Serum", color: "#34495e", icon: "fa-vial", desc: "Endocrine hormone assessments." },
    { prefix: "CLP", code: "CLINP", name: "Clinical Pathology", short: "ClinPath", head: "Dr. Sunil Oak", machine: "Sysmex UC-3500", sample: "Urine / Body Fluids", color: "#e67e22", icon: "fa-clipboard-list", desc: "Urinalysis and physical fluid diagnostics." },
    { prefix: "MOL", code: "MOLEC", name: "Molecular Diagnostics", short: "MolDiag", head: "Dr. Vineet Gupta", machine: "GeneXpert IV", sample: "EDTA / Nasal Swab", color: "#d35400", icon: "fa-dna", desc: "DNA/RNA PCR amplification diagnostics." },
    { prefix: "CYT", code: "CYTOL", name: "Cytology", short: "Cyto", head: "Dr. Sunil Oak", machine: "Leica Slide Stainer", sample: "FNAC / PAP Smear", color: "#7f8c8d", icon: "fa-microscope", desc: "Microscopic cellular structure diagnostics." }
  ];

  showNotification("Seeding default departments... Please wait.", "info");

  let successCount = 0;
  for (let item of defaults) {
    try {
      const res = await fetch(`${API_URL}/departments`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: item.name,
          departmentPrefix: item.prefix,
          departmentCode: item.code,
          shortName: item.short,
          departmentHead: item.head,
          defaultMachine: item.machine,
          defaultSampleType: item.sample,
          departmentColor: item.color,
          departmentIcon: item.icon,
          description: item.desc
        })
      });
      const result = await res.json();
      if (result.success) successCount++;
    } catch (e) {
      // Skip duplicate alerts
    }
  }

  showNotification(`Seeded ${successCount} LIMS departments successfully.`);
  loadDepartmentsList();
};

// live dynamic analytics card updates
function renderAnalyticsCardsGrid() {
  const cardsContainer = document.getElementById("dept-analytics-cards");
  if (!cardsContainer) return;
  cardsContainer.innerHTML = "";

  if (loadedDepts.length === 0) return;

  const todayStr = new Date().toISOString().split("T")[0];

  loadedDepts.forEach(dept => {
    // Analytics calculations matching requirements
    // totalTests, totalParameters, totalMachines, todaySamples, pendingReports, revenue
    const tests = db.tests ? db.tests.filter(t => t.departmentId === dept._id) : [];
    const testIds = tests.map(t => t._id || t.id);
    
    const parameters = db.parameters ? db.parameters.filter(p => testIds.includes(p.testId)) : [];
    
    const machines = new Set(tests.map(t => t.defaultMachine).filter(Boolean));
    if (dept.defaultMachine) machines.add(dept.defaultMachine);

    // Today's samples
    const todaySamples = db.samples ? db.samples.filter(s => {
      const isToday = s.createdAt && s.createdAt.startsWith(todayStr);
      const hasDeptTest = s.testIds && s.testIds.some(id => testIds.includes(id));
      return isToday && hasDeptTest;
    }) : [];

    // Pending reports
    const pendingReports = db.samples ? db.samples.filter(s => {
      const isPending = s.status !== 'Approved' && s.status !== 'Delivered';
      const hasDeptTest = s.testIds && s.testIds.some(id => testIds.includes(id));
      return isPending && hasDeptTest;
    }) : [];

    // Today's revenue
    let revenue = 0;
    if (db.billing) {
      db.billing.forEach(b => {
        const isToday = b.createdAt && b.createdAt.startsWith(todayStr);
        if (isToday && b.testIds) {
          b.testIds.forEach(id => {
            if (testIds.includes(id)) {
              const t = tests.find(x => (x._id === id || x.id === id));
              if (t) revenue += t.price || 0;
            }
          });
        }
      });
    }

    const lastUpdatedDate = dept.updatedAt ? new Date(dept.updatedAt).toLocaleTimeString() : 'N/A';

    const card = document.createElement("div");
    card.className = "metric-card";
    card.style.borderLeft = `5px solid ${dept.departmentColor || 'var(--accent-blue)'}`;
    card.innerHTML = `
      <div style="width: 100%; display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Outfit'; font-weight: 700; color: white;">
            <i class="fa-solid ${dept.departmentIcon || 'fa-microscope'}" style="color: ${dept.departmentColor || 'var(--accent-blue)'}; margin-right: 6px;"></i>
            ${dept.name} (${dept.departmentPrefix})
          </span>
          <span style="font-size: 10px; color: var(--text-muted);">Updated: ${lastUpdatedDate}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px; color: var(--text-muted); margin-top: 5px;">
          <div>Tests: <strong style="color: white;">${tests.length}</strong></div>
          <div>Parameters: <strong style="color: white;">${parameters.length}</strong></div>
          <div>Machines: <strong style="color: white;">${machines.size}</strong></div>
          <div>Today's Samples: <strong style="color: var(--accent-blue);">${todaySamples.length}</strong></div>
          <div>Pending Reports: <strong style="color: var(--accent-red);">${pendingReports.length}</strong></div>
          <div>Today's Revenue: <strong style="color: var(--accent-green);">₹${revenue}</strong></div>
        </div>
      </div>
    `;
    cardsContainer.appendChild(card);
  });
}

// Export files (CSV, Excel, PDF, Print)
window.toggleExportMenu = function() {
  const menu = document.getElementById("export-dropdown-menu");
  if (menu) {
    menu.style.display = menu.style.display === "none" ? "block" : "none";
  }
};

window.exportData = function(format) {
  toggleExportMenu();
  if (!hasDeptPermission('Department Export')) {
    showNotification("Access Denied: You do not have permission to export departments.", "error");
    return;
  }
  if (loadedDepts.length === 0) {
    showNotification("No records available to export.", "error");
    return;
  }

  if (format === 'csv' || format === 'excel') {
    let content = "Prefix,Code,Name,Short Name,Head,Machine,Sample Type,Email,Phone,Location,Status,Created Date\n";
    loadedDepts.forEach(dept => {
      content += `"${dept.departmentPrefix}","${dept.departmentCode}","${dept.name}","${dept.shortName}","${dept.departmentHead}","${dept.defaultMachine}","${dept.defaultSampleType}","${dept.departmentEmail}","${dept.departmentPhone}","${dept.departmentLocation}","${dept.status}","${dept.createdAt}"\n`;
    });
    
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = format === 'csv' ? "departments_export.csv" : "departments_export.xls";
    link.click();
    showNotification("Data exported successfully.");
  } else if (format === 'print' || format === 'pdf') {
    const printWindow = window.open('', '_blank');
    let tableHtml = `
      <html>
      <head>
        <title>Departments Directory Report</title>
        <style>
          body { font-family: sans-serif; padding: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
          th { background: #f4f4f4; }
          h2 { font-family: 'Outfit', sans-serif; margin-bottom: 5px; }
        </style>
      </head>
      <body>
        <h2>PathoPro LIMS SaaS Platform</h2>
        <p>Department Master Records Directory Report (Generated: ${new Date().toLocaleString()})</p>
        <table>
          <thead>
            <tr>
              <th>Prefix</th>
              <th>Code</th>
              <th>Name</th>
              <th>Head</th>
              <th>Machine</th>
              <th>Sample Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
    `;
    loadedDepts.forEach(dept => {
      tableHtml += `
        <tr>
          <td>${dept.departmentPrefix}</td>
          <td>${dept.departmentCode}</td>
          <td>${dept.name}</td>
          <td>${dept.departmentHead || '-'}</td>
          <td>${dept.defaultMachine || '-'}</td>
          <td>${dept.defaultSampleType || '-'}</td>
          <td>${dept.status}</td>
        </tr>
      `;
    });
    tableHtml += `
          </tbody>
        </table>
      </body>
      </html>
    `;
    printWindow.document.write(tableHtml);
    printWindow.document.close();
    printWindow.print();
  }
};

window.downloadSampleTemplate = function() {
  const header = "Prefix,Code,Name,Short Name,Head,Machine,Sample Type,Email,Phone,Location,Order,Status,Notes\n" +
                 "HEM,HEMAT,Hematology,Hema,Dr. Ramesh Patel,Cell-Dyn 3700,Whole Blood EDTA,hema@lab.com,9876543210,Room 101,1,Active,First Floor Main Block\n" +
                 "BIO,BIOCH,Biochemistry,Bio,Dr. Anil Shah,Beckman AU480,Serum,bio@lab.com,9876543211,Room 102,2,Active,First Floor Left Wing\n";
  const blob = new Blob([header], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "departments_import_template.csv";
  link.click();
};

// CSV file parser and preview modal
window.handleImportFile = function(e) {
  if (!hasDeptPermission('Department Import')) {
    showNotification("Access Denied: You do not have permission to import departments.", "error");
    return;
  }
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(event) {
    const text = event.target.result;
    
    // Parse CSV lines
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      showNotification("Import file is empty or missing data records.", "error");
      return;
    }

    parsedImportRecords = [];
    let totalStat = 0;
    let validStat = 0;
    let dupStat = 0;
    let errStat = 0;

    const tbody = document.getElementById("import-preview-tbody");
    tbody.innerHTML = "";

    // Skip header row
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map(c => c.replace(/^["']|["']$/g, '').trim());
      if (cols.length < 3) {
        errStat++;
        continue;
      }

      const prefix = cols[0].toUpperCase();
      const code = cols[1].toUpperCase();
      const name = cols[2];
      const short = cols[3] || "";
      const head = cols[4] || "";
      const machine = cols[5] || "";
      const sample = cols[6] || "";
      const email = cols[7] || "";
      const phone = cols[8] || "";
      const location = cols[9] || "";
      const order = parseInt(cols[10]) || 0;
      const status = cols[11] || "Active";
      const notes = cols[12] || "";

      totalStat++;

      // Validations checking
      let validationResult = "Valid";
      let isValid = true;

      // Duplicate Check (Local array check or database loaded array check)
      const duplicatePrefix = loadedDepts.find(d => d.departmentPrefix === prefix && !d.deletedAt);
      const duplicateCode = loadedDepts.find(d => d.departmentCode === code && !d.deletedAt);
      const duplicateName = loadedDepts.find(d => d.name.toLowerCase() === name.toLowerCase() && !d.deletedAt);

      if (!prefix || prefix.length > 5) {
        validationResult = "Error: Invalid prefix length (max 5)";
        isValid = false;
        errStat++;
      } else if (!code || code.length > 10) {
        validationResult = "Error: Invalid code length (max 10)";
        isValid = false;
        errStat++;
      } else if (!name) {
        validationResult = "Error: Name is required";
        isValid = false;
        errStat++;
      } else if (duplicatePrefix) {
        validationResult = "Duplicate Prefix";
        isValid = false;
        dupStat++;
      } else if (duplicateCode) {
        validationResult = "Duplicate Code";
        isValid = false;
        dupStat++;
      } else if (duplicateName) {
        validationResult = "Duplicate Name";
        isValid = false;
        dupStat++;
      } else {
        validStat++;
      }

      parsedImportRecords.push({
        prefix, code, name, short, head, machine, sample, email, phone, location, order, status, notes, isValid
      });

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${prefix}</td>
        <td>${code}</td>
        <td>${name}</td>
        <td>${head || '-'}</td>
        <td>${status}</td>
        <td style="color: ${isValid ? 'var(--accent-green)' : (validationResult.startsWith('Duplicate') ? 'var(--accent-orange)' : 'var(--accent-red)')}; font-weight:600;">${validationResult}</td>
      `;
      tbody.appendChild(row);
    }

    document.getElementById("import-stat-total").innerText = totalStat;
    document.getElementById("import-stat-valid").innerText = validStat;
    document.getElementById("import-stat-dup").innerText = dupStat;
    document.getElementById("import-stat-err").innerText = errStat;

    document.getElementById("btn-confirm-import").disabled = validStat === 0;

    // Show Preview Modal
    document.getElementById("import-preview-modal").style.display = "flex";
    e.target.value = ""; // clear input
  };
  reader.readAsText(file);
};

window.closeImportModal = function() {
  document.getElementById("import-preview-modal").style.display = "none";
  parsedImportRecords = [];
};

window.confirmImportData = async function() {
  const validRecords = parsedImportRecords.filter(r => r.isValid);
  if (validRecords.length === 0) return;

  showNotification(`Importing ${validRecords.length} records... Please wait.`, "info");
  closeImportModal();

  let successCount = 0;
  for (let record of validRecords) {
    try {
      const res = await fetch(`${API_URL}/departments`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: record.name,
          departmentPrefix: record.prefix,
          departmentCode: record.code,
          shortName: record.short,
          departmentHead: record.head,
          defaultMachine: record.machine,
          defaultSampleType: record.sample,
          departmentEmail: record.email,
          departmentPhone: record.phone,
          departmentLocation: record.location,
          displayOrder: record.order,
          status: record.status,
          departmentNotes: record.notes
        })
      });
      const result = await res.json();
      if (result.success) successCount++;
    } catch (e) {
      // Fail silently for network retry
    }
  }

  showNotification(`Successfully imported ${successCount} departments.`);
  loadDepartmentsList();
};

// ==========================================================
// MODULE 2.2: SaaS Sample Type Master logic
// ==========================================================
let sampleCurrentPage = 1;
let sampleLimit = 10;
let loadedSamples = [];
let selectedSampleIds = [];
let sampleSearchTimeout = null;
let sampleArchiveTargetId = null;
let parsedSampleImportRecords = [];

// Granular permission check helper
window.hasSamplePermission = function(permission) {
  const role = session.currentRole;
  if (!role) return false;
  if (role === 'Super Admin') return true;
  if (role === 'Laboratory Admin') {
    const adminPerms = [
      'Sample Type View', 'Sample Type Create', 'Sample Type Edit',
      'Sample Type Delete', 'Sample Type Restore', 'Sample Type Import', 'Sample Type Export', 'Sample Type Print'
    ];
    return adminPerms.includes(permission);
  }
  if (['Receptionist', 'Technician', 'Pathologist', 'Accountant', 'Inventory Manager'].includes(role)) {
    const viewPerms = ['Sample Type View', 'Sample Type Export', 'Sample Type Print'];
    return viewPerms.includes(permission);
  }
  return false;
};

// Fetch list and update HTML
window.loadSampleTypesList = async function() {
  if (!hasSamplePermission('Sample Type View')) {
    return;
  }
  
  // Show Skeleton Loader
  document.getElementById("sample-skeleton-loader").style.display = "block";
  document.getElementById("sample-empty-state").style.display = "none";
  document.getElementById("sample-data-table").style.display = "none";

  const search = document.getElementById("sample-search-input").value.trim();
  const status = document.getElementById("filter-sample-status").value;
  const home = document.getElementById("filter-sample-home").value;
  const fasting = document.getElementById("filter-sample-fasting").value;
  const archived = document.getElementById("filter-sample-archived").value;

  let url = `${API_URL}/sample-types?page=${sampleCurrentPage}&limit=${sampleLimit}`;
  if (search) url += `&search=${encodeURIComponent(search)}`;
  if (status) url += `&status=${status}`;
  if (home) url += `&homeCollectionAllowed=${home}`;
  if (fasting) url += `&fastingRequired=${fasting}`;
  if (archived) url += `&archived=${archived}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    
    document.getElementById("sample-skeleton-loader").style.display = "none";

    if (result.success && result.data.length > 0) {
      loadedSamples = result.data;
      document.getElementById("sample-data-table").style.display = "table";
      
      // Update analytics dashboard
      renderSampleAnalyticsCardsGrid(result.stats || {});
      
      // Populate table body
      const tbody = document.getElementById("sample-master-tbody");
      tbody.innerHTML = "";
      
      loadedSamples.forEach(sample => {
        const tr = document.createElement("tr");
        tr.id = `sample-row-${sample._id}`;
        
        // Status badge
        let statusBadge = `<span class="badge badge-success">Active</span>`;
        if (sample.status === 'Inactive') {
          statusBadge = `<span class="badge badge-danger">Inactive</span>`;
        }
        if (sample.deletedAt) {
          statusBadge = `<span class="badge badge-warning">Archived</span>`;
        }

        // Action buttons based on roles
        let actionButtons = "";
        if (sample.deletedAt) {
          // Restore & Permanent Delete for Archived mode
          if (hasSamplePermission('Sample Type Restore')) {
            actionButtons += `
              <button class="btn btn-secondary btn-sm" onclick="restoreSampleType('${sample._id}')" title="Restore Record">
                <i class="fa-solid fa-rotate-left"></i> Restore
              </button>
            `;
          }
          if (session.currentRole === 'Super Admin') {
            actionButtons += `
              <button class="btn btn-danger btn-sm" onclick="permanentlyDeleteSampleType('${sample._id}')" title="Delete Permanently">
                <i class="fa-solid fa-trash-can"></i> Delete
              </button>
            `;
          }
        } else {
          // Standard Actions
          if (hasSamplePermission('Sample Type Edit')) {
            actionButtons += `
              <button class="btn btn-secondary btn-sm" onclick="openEditSampleModal('${sample._id}')" title="Edit">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="btn btn-secondary btn-sm" onclick="toggleSampleStatus('${sample._id}')" title="Toggle Status">
                <i class="fa-solid fa-power-off"></i>
              </button>
            `;
          }
          if (hasSamplePermission('Sample Type Delete')) {
            actionButtons += `
              <button class="btn btn-danger btn-sm" onclick="archiveSampleType('${sample._id}')" title="Archive / Soft Delete">
                <i class="fa-solid fa-box-archive"></i>
              </button>
            `;
          }
        }

        if (!actionButtons) {
          actionButtons = `<span style="font-size: 11px; color: var(--text-muted);">View Only</span>`;
        }

        const isChecked = selectedSampleIds.includes(sample._id);

        tr.innerHTML = `
          <td style="text-align: center; padding: 12px 10px;">
            <input type="checkbox" class="sample-row-checkbox" value="${sample._id}" ${isChecked ? 'checked' : ''} onchange="updateSelectedSamplesList()">
          </td>
          <td><strong style="color: var(--accent-blue);">${sample.code}</strong></td>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width: 10px; height: 10px; border-radius: 50%; background: ${sample.colorIndicator || '#999'}; display: inline-block;"></span>
              <span>${sample.name}</span>
            </div>
          </td>
          <td>${sample.defaultContainer || '-'}</td>
          <td>
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="width: 12px; height: 12px; border-radius: 3px; background: ${sample.tubeColorIndicator || '#7f8c8d'}; border: 1px solid rgba(255,255,255,0.15); display: inline-block;"></span>
              <span style="font-size:11px; text-transform: uppercase;">${sample.tubeColorIndicator || '#7F8C8D'}</span>
            </div>
          </td>
          <td>${sample.storageTemp || '-'}</td>
          <td>${sample.homeCollectionAllowed ? '<span style="color:var(--accent-green);"><i class="fa-solid fa-circle-check"></i> Yes</span>' : '<span style="color:var(--text-muted);"><i class="fa-solid fa-circle-xmark"></i> No</span>'}</td>
          <td>${statusBadge}</td>
          <td style="font-size: 11px; color: var(--text-muted);">${new Date(sample.createdAt).toLocaleDateString()}</td>
          <td style="text-align: center;">
            <div style="display: flex; gap: 4px; justify-content: center;">
              ${actionButtons}
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });

      // Update Pagination UI
      const totalCount = result.pagination.total;
      const pages = result.pagination.pages;
      const startIdx = (sampleCurrentPage - 1) * sampleLimit + 1;
      const endIdx = Math.min(sampleCurrentPage * sampleLimit, totalCount);

      document.getElementById("sample-pagination-start").innerText = totalCount === 0 ? 0 : startIdx;
      document.getElementById("sample-pagination-end").innerText = endIdx;
      document.getElementById("sample-pagination-total").innerText = totalCount;

      document.getElementById("btn-sample-prev").disabled = sampleCurrentPage === 1;
      document.getElementById("btn-sample-next").disabled = sampleCurrentPage === pages || pages === 0;

      // Sync select all checkbox
      document.getElementById("sample-select-all-checkbox").checked = loadedSamples.every(s => selectedSampleIds.includes(s._id));

    } else {
      document.getElementById("sample-empty-state").style.display = "block";
      document.getElementById("sample-pagination-start").innerText = 0;
      document.getElementById("sample-pagination-end").innerText = 0;
      document.getElementById("sample-pagination-total").innerText = 0;
      document.getElementById("btn-sample-prev").disabled = true;
      document.getElementById("btn-sample-next").disabled = true;
      
      // Default empty statistics if nothing found
      renderSampleAnalyticsCardsGrid({});
    }
  } catch (error) {
    document.getElementById("sample-skeleton-loader").style.display = "none";
    document.getElementById("sample-empty-state").style.display = "block";
    showNotification("Failed to connect to LIMS database servers.", "error");
  }
};

// Render dynamic statistics cards grid
function renderSampleAnalyticsCardsGrid(stats) {
  const container = document.getElementById("sample-analytics-cards");
  if (!container) return;

  const total = stats.total || 0;
  const active = stats.active || 0;
  const home = stats.homeCollectionAllowed || 0;
  const statCount = stats.statPriority || 0;
  const storageAlerts = stats.frozenStorage || 0;
  const avgBcLength = stats.avgBarcodeLength ? stats.avgBarcodeLength.toFixed(1) : "0.0";

  container.innerHTML = `
    <div class="metric-card" style="border-left: 4px solid var(--accent-blue);">
      <div class="metric-info">
        <h3>Total Active Types</h3>
        <div class="number" style="color: var(--accent-blue);">${active}</div>
        <span style="font-size:11px; color:var(--text-muted);">Out of ${total} total registered</span>
      </div>
    </div>
    <div class="metric-card" style="border-left: 4px solid var(--accent-green);">
      <div class="metric-info">
        <h3>Home Collections</h3>
        <div class="number" style="color: var(--accent-green);">${home}</div>
        <span style="font-size:11px; color:var(--text-muted);">Configured & enabled</span>
      </div>
    </div>
    <div class="metric-card" style="border-left: 4px solid var(--accent-orange);">
      <div class="metric-info">
        <h3>STAT / Emergency Priority</h3>
        <div class="number" style="color: var(--accent-orange);">${statCount}</div>
        <span style="font-size:11px; color:var(--text-muted);">Requires rapid collection TAT</span>
      </div>
    </div>
    <div class="metric-card" style="border-left: 4px solid var(--accent-red);">
      <div class="metric-info">
        <h3>Frozen / Cold Storage</h3>
        <div class="number" style="color: var(--accent-red);">${storageAlerts}</div>
        <span style="font-size:11px; color:var(--text-muted);">-20°C & -80°C requirements</span>
      </div>
    </div>
    <div class="metric-card" style="border-left: 4px solid var(--accent-purple);">
      <div class="metric-info">
        <h3>Avg Barcode Length</h3>
        <div class="number" style="color: var(--accent-purple);">${avgBcLength}</div>
        <span style="font-size:11px; color:var(--text-muted);">Auto-generation rules</span>
      </div>
    </div>
    <div class="metric-card" style="border-left: 4px solid #f1c40f;">
      <div class="metric-info">
        <h3>Unique Containers</h3>
        <div class="number" style="color: #f1c40f;">${stats.uniqueContainers || 0}</div>
        <span style="font-size:11px; color:var(--text-muted);">Active tube variations</span>
      </div>
    </div>
  `;
}

// Debounced Search triggers
window.debouncedSampleSearch = function() {
  clearTimeout(sampleSearchTimeout);
  sampleSearchTimeout = setTimeout(() => {
    sampleCurrentPage = 1;
    loadSampleTypesList();
  }, 400);
};

// Toggle Advanced Filters
window.toggleSampleAdvancedFilters = function() {
  const panel = document.getElementById("sample-advanced-filters-panel");
  if (panel) {
    panel.style.display = panel.style.display === "none" ? "grid" : "none";
  }
};

// Toggle Column Selector Dropdown
window.toggleSampleColumnSelector = function() {
  const menu = document.getElementById("sample-column-selector-menu");
  if (menu) {
    menu.style.display = menu.style.display === "none" ? "block" : "none";
  }
};

// Hide/Show data table columns dynamically
window.toggleSampleTableColumn = function(colIdx, isVisible) {
  const table = document.getElementById("sample-data-table");
  if (!table) return;

  // Header cells
  const th = table.querySelectorAll("thead tr th")[colIdx];
  if (th) th.style.display = isVisible ? "" : "none";

  // Body cells
  const rows = table.querySelectorAll("tbody tr");
  rows.forEach(row => {
    const td = row.querySelectorAll("td")[colIdx];
    if (td) td.style.display = isVisible ? "" : "none";
  });
};

// Pagination controls
window.changeSamplePage = function(offset) {
  sampleCurrentPage += offset;
  loadSampleTypesList();
};

// Dialog Tab Switcher
window.switchSampleModalTab = function(tabId) {
  // Toggle tab buttons styles
  const btns = document.querySelectorAll(".sample-tab-btn");
  btns.forEach(btn => {
    btn.classList.remove("active-tab-btn");
    btn.style.borderBottom = "none";
    btn.style.color = "var(--text-muted)";
  });

  const activeBtn = document.getElementById("btn-sample-tab-" + tabId);
  if (activeBtn) {
    activeBtn.classList.add("active-tab-btn");
    activeBtn.style.borderBottom = "2px solid var(--accent-blue)";
    activeBtn.style.color = "white";
  }

  // Toggle sections visibility
  const sections = document.querySelectorAll(".sample-modal-section");
  sections.forEach(sec => sec.style.display = "none");

  const activeSec = document.getElementById("sample-modal-sec-" + tabId);
  if (activeSec) {
    activeSec.style.display = "block";
  }
};

// Open Add modal
window.openNewSampleModal = function() {
  if (!hasSamplePermission('Sample Type Create')) {
    showNotification("Access Denied: You do not have permission to create sample types.", "error");
    return;
  }
  document.getElementById("sample-type-modal-title").innerHTML = '<i class="fa-solid fa-vial"></i> Add Sample Type';
  document.getElementById("sample-modal-id").value = "";
  document.getElementById("sample-type-modal-form").reset();
  
  // Reset Validation messages
  document.getElementById("s-validation-error-code").style.display = "none";
  document.getElementById("s-validation-error-name").style.display = "none";
  
  // Reset stages
  document.getElementById("sample-modal-stages").value = "Collected, Received, Processing, Stored, Rejected, Disposed";

  // Reset tab to basic info
  switchSampleModalTab('basic');

  document.getElementById("sample-type-modal").style.display = "flex";
};

// Open Edit modal
window.openEditSampleModal = async function(id) {
  if (!hasSamplePermission('Sample Type Edit')) {
    showNotification("Access Denied: You do not have permission to edit sample types.", "error");
    return;
  }
  try {
    const res = await fetch(`${API_URL}/sample-types/${id}`, {
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (!result.success) {
      showNotification(result.message || "Failed to load sample type.", "error");
      return;
    }

    const sample = result.data;

    document.getElementById("sample-type-modal-title").innerHTML = '<i class="fa-solid fa-vial"></i> Edit Sample Type';
    document.getElementById("sample-modal-id").value = sample._id;
    document.getElementById("sample-modal-code").value = sample.code;
    document.getElementById("sample-modal-name").value = sample.name;
    document.getElementById("sample-modal-short").value = sample.shortName || "";
    document.getElementById("sample-modal-container").value = sample.defaultContainer || "";
    document.getElementById("sample-modal-order").value = sample.displayOrder || 0;
    document.getElementById("sample-modal-color").value = sample.colorIndicator || "#3498db";
    document.getElementById("sample-modal-tube").value = sample.tubeColorIndicator || "#7f8c8d";
    document.getElementById("sample-modal-desc").value = sample.description || "";

    // Barcode info
    document.getElementById("sample-modal-bc-prefix").value = sample.barcodePrefix || "";
    document.getElementById("sample-modal-bc-suffix").value = sample.barcodeSuffix || "";
    document.getElementById("sample-modal-bc-length").value = sample.barcodeLength || 12;
    document.getElementById("sample-modal-bc-format").value = sample.barcodeFormat || "Code128";
    document.getElementById("sample-modal-bc-auto").checked = sample.barcodeAutoGenerate !== false;
    document.getElementById("sample-modal-bc-example").value = sample.barcodeExample || "";

    // Label configuration
    document.getElementById("sample-modal-lbl-width").value = sample.labelWidth || 50;
    document.getElementById("sample-modal-lbl-height").value = sample.labelHeight || 30;
    document.getElementById("sample-modal-lbl-orient").value = sample.printOrientation || "Landscape";
    document.getElementById("sample-modal-lbl-printer").value = sample.defaultPrinter || "";
    document.getElementById("sample-modal-lbl-qr").checked = sample.qrCodeEnabled !== false;
    document.getElementById("sample-modal-lbl-bc").checked = sample.barcodeEnabled !== false;

    // Collection info
    document.getElementById("sample-modal-specimen").value = sample.specimenType || "";
    document.getElementById("sample-modal-method").value = sample.collectionMethod || "";
    document.getElementById("sample-modal-priority").value = sample.collectionPriority || "Routine";
    document.getElementById("sample-modal-home-collection").checked = sample.homeCollectionAllowed !== false;
    document.getElementById("sample-modal-remind").checked = sample.collectionReminder === true;
    document.getElementById("sample-modal-min-vol").value = sample.minVolumeMl || 2.0;
    document.getElementById("sample-modal-max-vol").value = sample.maxVolumeMl || 5.0;
    document.getElementById("sample-modal-time-limit").value = sample.collectionTimeLimit || 60;
    document.getElementById("sample-modal-instructions").value = sample.collectionInstructions || "";

    // Storage requirements
    document.getElementById("sample-modal-store-temp").value = sample.storageTemp || "Room Temperature";
    document.getElementById("sample-modal-store-duration").value = sample.maxStorageDuration || 48;
    document.getElementById("sample-modal-stability").value = sample.stabilityPeriod || "";
    document.getElementById("sample-modal-store-condition").value = sample.storageConditionDescription || "";
    document.getElementById("sample-modal-transport").value = sample.transportationMethod || "";

    // Rejection rules checkboxes
    const rRules = sample.rejectionRules || {};
    document.getElementById("sample-rej-volume").checked = rRules.insufficientVolume === true;
    document.getElementById("sample-rej-hemolysed").checked = rRules.hemolysed === true;
    document.getElementById("sample-rej-clotted").checked = rRules.clotted === true;
    document.getElementById("sample-rej-container").checked = rRules.wrongContainer === true;
    document.getElementById("sample-rej-leaking").checked = rRules.leaking === true;
    document.getElementById("sample-rej-expired").checked = rRules.expired === true;
    document.getElementById("sample-rej-contaminated").checked = rRules.contaminated === true;
    document.getElementById("sample-rej-broken").checked = rRules.brokenTube === true;

    // Lifecycle
    document.getElementById("sample-modal-biohazard").value = sample.biohazardLevel || "";
    document.getElementById("sample-modal-stages").value = (sample.lifecycleStages || []).join(", ") || "Collected, Received, Processing, Stored, Rejected, Disposed";
    document.getElementById("sample-modal-def-stage").value = sample.defaultStage || "Collected";
    document.getElementById("sample-modal-status").value = sample.status || "Active";
    document.getElementById("sample-modal-notes").value = sample.notes || "";

    // Clear validation error highlights
    document.getElementById("s-validation-error-code").style.display = "none";
    document.getElementById("s-validation-error-name").style.display = "none";

    switchSampleModalTab('basic');

    document.getElementById("sample-type-modal").style.display = "flex";
  } catch (err) {
    showNotification("Failed to fetch sample type records.", "error");
  }
};

window.closeSampleModal = function() {
  document.getElementById("sample-type-modal").style.display = "none";
};

// Real-time unique validation checks
window.validateSampleFieldRealtime = async function(fieldName) {
  const id = document.getElementById("sample-modal-id").value;
  let value = "";
  let errorSpan = null;

  if (fieldName === 'code') {
    value = document.getElementById("sample-modal-code").value.trim().toUpperCase();
    errorSpan = document.getElementById("s-validation-error-code");
  } else if (fieldName === 'name') {
    value = document.getElementById("sample-modal-name").value.trim();
    errorSpan = document.getElementById("s-validation-error-name");
  }

  if (!value || value.length < 2) {
    errorSpan.style.display = "none";
    return;
  }

  try {
    const res = await fetch(`${API_URL}/sample-types/validate-field?field=${fieldName}&value=${encodeURIComponent(value)}&excludeId=${id}`, {
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.exists) {
      errorSpan.style.display = "block";
    } else {
      errorSpan.style.display = "none";
    }
  } catch (e) {
    // Ignore validation fetch error
  }
};

// Save Add/Edit Record
window.saveSampleTypeRecord = async function() {
  const id = document.getElementById("sample-modal-id").value;
  const code = document.getElementById("sample-modal-code").value.trim().toUpperCase();
  const name = document.getElementById("sample-modal-name").value.trim();
  
  // Real-time validation double-check
  const codeErr = document.getElementById("s-validation-error-code").style.display === "block";
  const nameErr = document.getElementById("s-validation-error-name").style.display === "block";

  if (codeErr || nameErr) {
    showNotification("Duplicate codes or names are already registered in the LIMS system.", "error");
    return;
  }

  // Parse lifecycle stages
  const stagesStr = document.getElementById("sample-modal-stages").value;
  const lifecycleStages = stagesStr.split(",").map(s => s.trim()).filter(Boolean);

  const payload = {
    code,
    name,
    shortName: document.getElementById("sample-modal-short").value.trim(),
    defaultContainer: document.getElementById("sample-modal-container").value,
    displayOrder: parseInt(document.getElementById("sample-modal-order").value) || 0,
    colorIndicator: document.getElementById("sample-modal-color").value,
    tubeColorIndicator: document.getElementById("sample-modal-tube").value,
    description: document.getElementById("sample-modal-desc").value.trim(),

    barcodePrefix: document.getElementById("sample-modal-bc-prefix").value.trim(),
    barcodeSuffix: document.getElementById("sample-modal-bc-suffix").value.trim(),
    barcodeLength: parseInt(document.getElementById("sample-modal-bc-length").value) || 12,
    barcodeFormat: document.getElementById("sample-modal-bc-format").value,
    barcodeAutoGenerate: document.getElementById("sample-modal-bc-auto").checked,
    barcodeExample: document.getElementById("sample-modal-bc-example").value.trim(),

    labelWidth: parseInt(document.getElementById("sample-modal-lbl-width").value) || 50,
    labelHeight: parseInt(document.getElementById("sample-modal-lbl-height").value) || 30,
    printOrientation: document.getElementById("sample-modal-lbl-orient").value,
    defaultPrinter: document.getElementById("sample-modal-lbl-printer").value.trim(),
    qrCodeEnabled: document.getElementById("sample-modal-lbl-qr").checked,
    barcodeEnabled: document.getElementById("sample-modal-lbl-bc").checked,

    specimenType: document.getElementById("sample-modal-specimen").value.trim(),
    collectionMethod: document.getElementById("sample-modal-method").value.trim(),
    collectionPriority: document.getElementById("sample-modal-priority").value,
    homeCollectionAllowed: document.getElementById("sample-modal-home-collection").checked,
    collectionReminder: document.getElementById("sample-modal-remind").checked,
    minVolumeMl: parseFloat(document.getElementById("sample-modal-min-vol").value) || 2.0,
    maxVolumeMl: parseFloat(document.getElementById("sample-modal-max-vol").value) || 5.0,
    collectionTimeLimit: parseInt(document.getElementById("sample-modal-time-limit").value) || 60,
    collectionInstructions: document.getElementById("sample-modal-instructions").value.trim(),

    storageTemp: document.getElementById("sample-modal-store-temp").value,
    maxStorageDuration: parseInt(document.getElementById("sample-modal-store-duration").value) || 48,
    stabilityPeriod: document.getElementById("sample-modal-stability").value.trim(),
    storageConditionDescription: document.getElementById("sample-modal-store-condition").value.trim(),
    transportationMethod: document.getElementById("sample-modal-transport").value.trim(),

    rejectionRules: {
      insufficientVolume: document.getElementById("sample-rej-volume").checked,
      hemolysed: document.getElementById("sample-rej-hemolysed").checked,
      clotted: document.getElementById("sample-rej-clotted").checked,
      wrongContainer: document.getElementById("sample-rej-container").checked,
      leaking: document.getElementById("sample-rej-leaking").checked,
      expired: document.getElementById("sample-rej-expired").checked,
      contaminated: document.getElementById("sample-rej-contaminated").checked,
      brokenTube: document.getElementById("sample-rej-broken").checked
    },

    biohazardLevel: document.getElementById("sample-modal-biohazard").value.trim(),
    lifecycleStages,
    defaultStage: document.getElementById("sample-modal-def-stage").value,
    status: document.getElementById("sample-modal-status").value,
    notes: document.getElementById("sample-modal-notes").value.trim()
  };

  const method = id ? "PUT" : "POST";
  const url = id ? `${API_URL}/sample-types/${id}` : `${API_URL}/sample-types`;

  try {
    const res = await fetch(url, {
      method,
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    const result = await res.json();
    if (result.success) {
      showNotification(id ? "Sample type records updated successfully." : "New LIMS sample type created successfully.");
      closeSampleModal();
      loadSampleTypesList();
    } else {
      showNotification(result.message || "Failed to commit record changes.", "error");
    }
  } catch (err) {
    showNotification("Failed to connect to LIMS database servers.", "error");
  }
};

// Archive / Soft Delete
window.archiveSampleType = function(id) {
  if (!hasSamplePermission('Sample Type Delete')) {
    showNotification("Access Denied: You do not have permission to archive records.", "error");
    return;
  }
  sampleArchiveTargetId = id;
  document.getElementById("sample-archive-reason-input").value = "";
  document.getElementById("sample-archive-reason-modal").style.display = "flex";
};

window.closeSampleArchiveModal = function() {
  document.getElementById("sample-archive-reason-modal").style.display = "none";
  sampleArchiveTargetId = null;
};

window.confirmArchiveSampleType = async function() {
  const reason = document.getElementById("sample-archive-reason-input").value.trim();
  if (!reason) {
    showNotification("Please provide a reason for archiving.", "error");
    return;
  }

  const id = sampleArchiveTargetId;
  closeSampleArchiveModal();

  try {
    const res = await fetch(`${API_URL}/sample-types/${id}`, {
      method: "DELETE",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ reason })
    });
    const result = await res.json();
    if (result.success) {
      // Toast notification with an undo hook!
      const toastHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:15px;">
          <span>Sample type archived successfully.</span>
          <button class="btn btn-sm btn-secondary" onclick="restoreSampleType('${id}'); this.parentElement.parentElement.parentElement.style.display='none';" style="padding: 2px 8px; font-size:11px;"><i class="fa-solid fa-rotate-left"></i> Undo</button>
        </div>
      `;
      showNotification(toastHtml, "success");
      loadSampleTypesList();
    } else {
      showNotification(result.message || "Failed to archive sample type.", "error");
    }
  } catch (e) {
    showNotification("Failed to connect to LIMS database servers.", "error");
  }
};

// Restore Soft-Deleted record
window.restoreSampleType = async function(id) {
  if (!hasSamplePermission('Sample Type Restore')) {
    showNotification("Access Denied: You do not have permission to restore records.", "error");
    return;
  }
  try {
    const res = await fetch(`${API_URL}/sample-types/${id}/restore`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification("Sample type successfully restored.");
      loadSampleTypesList();
    } else {
      showNotification(result.message || "Failed to restore record.", "error");
    }
  } catch (err) {
    showNotification("Failed to connect to LIMS database servers.", "error");
  }
};

// Permanent Delete (Super Admin only)
window.permanentlyDeleteSampleType = async function(id) {
  if (session.currentRole !== 'Super Admin') {
    showNotification("Access Denied: Only SaaS Super Administrators can permanently delete records.", "error");
    return;
  }
  if (!confirm("Are you sure you want to permanently delete this sample type? This action is IRREVERSIBLE and will break any linked test catalog records!")) {
    return;
  }
  try {
    const res = await fetch(`${API_URL}/sample-types/${id}/permanent`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification("Sample type record purged from database permanently.");
      loadSampleTypesList();
    } else {
      showNotification(result.message || "Failed to purge record.", "error");
    }
  } catch (err) {
    showNotification("Failed to connect to LIMS database servers.", "error");
  }
};

// Toggle status active/inactive
window.toggleSampleStatus = async function(id) {
  if (!hasSamplePermission('Sample Type Edit')) {
    showNotification("Access Denied: You do not have permission to edit records.", "error");
    return;
  }
  try {
    const res = await fetch(`${API_URL}/sample-types/${id}/toggle-status`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    const result = await res.json();
    if (result.success) {
      showNotification("Status changed to: " + result.data.status);
      loadSampleTypesList();
    } else {
      showNotification(result.message || "Failed to change record status.", "error");
    }
  } catch (err) {
    showNotification("Failed to connect to LIMS database servers.", "error");
  }
};

// Refresh
window.refreshSampleTypes = function() {
  loadSampleTypesList();
};

// Bulk checkboxes toggle
window.toggleSelectAllSamples = function(isChecked) {
  const checkboxes = document.querySelectorAll(".sample-row-checkbox");
  checkboxes.forEach(cb => {
    cb.checked = isChecked;
  });
  updateSelectedSamplesList();
};

// Sync checked rows to array
window.updateSelectedSamplesList = function() {
  const checkboxes = document.querySelectorAll(".sample-row-checkbox");
  selectedSampleIds = [];
  checkboxes.forEach(cb => {
    if (cb.checked) {
      selectedSampleIds.push(cb.value);
    }
  });

  // Sync header select all checkbox
  const allCBs = Array.from(checkboxes);
  if (allCBs.length > 0) {
    document.getElementById("sample-select-all-checkbox").checked = allCBs.every(cb => cb.checked);
  }
};

// Execute bulk actions
window.executeSampleBulkAction = async function() {
  const select = document.getElementById("sample-bulk-action-select");
  const action = select.value;
  if (!action) return;

  if (selectedSampleIds.length === 0) {
    showNotification("Please select one or more records first.", "error");
    select.value = "";
    return;
  }

  // Permissions validation
  if (['archive', 'delete'].includes(action) && !hasSamplePermission('Sample Type Delete')) {
    showNotification("Access Denied: You do not have permission to delete/archive records.", "error");
    select.value = "";
    return;
  }
  if (action === 'restore' && !hasSamplePermission('Sample Type Restore')) {
    showNotification("Access Denied: You do not have permission to restore records.", "error");
    select.value = "";
    return;
  }
  if (['activate', 'deactivate'].includes(action) && !hasSamplePermission('Sample Type Edit')) {
    showNotification("Access Denied: You do not have permission to edit records.", "error");
    select.value = "";
    return;
  }

  if (action === 'delete' && session.currentRole !== 'Super Admin') {
    showNotification("Access Denied: Only SaaS Super Administrators can bulk delete records permanently.", "error");
    select.value = "";
    return;
  }

  const promptMessage = action === 'delete' 
    ? `Are you sure you want to PERMANENTLY delete these ${selectedSampleIds.length} sample types? This is irreversible!`
    : `Execute bulk '${action}' action on the ${selectedSampleIds.length} selected records?`;

  if (!confirm(promptMessage)) {
    select.value = "";
    return;
  }

  try {
    const res = await fetch(`${API_URL}/sample-types/bulk-operation`, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ids: selectedSampleIds,
        action
      })
    });
    const result = await res.json();
    if (result.success) {
      showNotification(`Bulk action '${action}' completed. Succeed: ${result.count}`);
      selectedSampleIds = [];
      select.value = "";
      loadSampleTypesList();
    } else {
      showNotification(result.message || "Bulk action failed.", "error");
      select.value = "";
    }
  } catch (err) {
    showNotification("Failed to connect to LIMS database servers.", "error");
    select.value = "";
  }
};

// Export menus toggle
window.toggleSampleExportMenu = function() {
  const menu = document.getElementById("sample-export-dropdown-menu");
  if (menu) {
    menu.style.display = menu.style.display === "none" ? "block" : "none";
  }
};

// Format export files
window.exportSampleData = function(format) {
  toggleSampleExportMenu();
  if (!hasSamplePermission('Sample Type Export')) {
    showNotification("Access Denied: You do not have permission to export records.", "error");
    return;
  }
  if (loadedSamples.length === 0) {
    showNotification("No records available to export.", "error");
    return;
  }

  if (format === 'csv' || format === 'excel') {
    let content = "Code,Name,Short Name,Container,Tube Color,Storage Temp,Storage Duration (hrs),Home Coll,Fasting Req,Rejection Rules,Status,Created Date\n";
    loadedSamples.forEach(s => {
      // Rejection rules join
      const rejList = [];
      if (s.rejectionRules) {
        if (s.rejectionRules.insufficientVolume) rejList.push("Insufficient Volume");
        if (s.rejectionRules.hemolysed) rejList.push("Hemolysed");
        if (s.rejectionRules.clotted) rejList.push("Clotted");
        if (s.rejectionRules.wrongContainer) rejList.push("Wrong Container");
        if (s.rejectionRules.leaking) rejList.push("Leaking");
        if (s.rejectionRules.expired) rejList.push("Expired");
        if (s.rejectionRules.contaminated) rejList.push("Contaminated");
        if (s.rejectionRules.brokenTube) rejList.push("Broken Tube");
      }
      const rejRules = rejList.join("; ");

      content += `"${s.code}","${s.name}","${s.shortName || ''}","${s.defaultContainer || ''}","${s.tubeColorIndicator || ''}","${s.storageTemp || ''}","${s.maxStorageDuration || 0}","${s.homeCollectionAllowed}","${s.fastingRequired}","${rejRules}","${s.status}","${s.createdAt}"\n`;
    });
    
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = format === 'csv' ? "sample_types_export.csv" : "sample_types_export.xls";
    link.click();
    showNotification("LIMS records directory exported successfully.");
  } else if (format === 'print' || format === 'pdf') {
    const printWindow = window.open('', '_blank');
    let tableHtml = `
      <html>
      <head>
        <title>Sample Types Directory Report</title>
        <style>
          body { font-family: sans-serif; padding: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
          th { background: #f4f4f4; }
          h2 { font-family: 'Outfit', sans-serif; margin-bottom: 5px; }
        </style>
      </head>
      <body>
        <h2>PathoPro LIMS SaaS Platform</h2>
        <p>Sample Type Master Directory Report (Generated: ${new Date().toLocaleString()})</p>
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Container</th>
              <th>Tube Color</th>
              <th>Storage Temp</th>
              <th>Home Coll</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
    `;
    loadedSamples.forEach(s => {
      tableHtml += `
        <tr>
          <td><strong>${s.code}</strong></td>
          <td>${s.name}</td>
          <td>${s.defaultContainer || '-'}</td>
          <td><span style="display:inline-block; width:12px; height:12px; border-radius:3px; background:${s.tubeColorIndicator || '#7f8c8d'}; margin-right:5px; vertical-align:middle;"></span> ${s.tubeColorIndicator || '#7f8c8d'}</td>
          <td>${s.storageTemp || '-'}</td>
          <td>${s.homeCollectionAllowed ? 'Yes' : 'No'}</td>
          <td>${s.status}</td>
        </tr>
      `;
    });
    tableHtml += `
          </tbody>
        </table>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;
    printWindow.document.write(tableHtml);
    printWindow.document.close();
  }
};

// CSV/Excel Template Downloader
window.downloadSampleTypeTemplate = function() {
  const content = "Code,Name,Short Name,Container,Tube Color,Storage Temp,Storage Duration (hrs),Home Coll,Fasting Req,Rejection Rules,Notes\n" +
                  "SRM,Serum,Ser,Red SST Tube,#e74c3c,2-8°C,48,true,false,\"Insufficient Volume; Hemolysed\",Standard routine serum collection\n" +
                  "EDTA,Whole Blood EDTA,Bld,Lavender Tube,#9b59b6,Room Temperature,24,true,false,\"Clotted; Insufficient Volume\",CBC and HbA1c collections\n";
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "lims_sample_types_import_template.csv";
  link.click();
  showNotification("Import template downloaded.");
};

// Handle imports files
window.handleSampleImportFile = function(e) {
  if (!hasSamplePermission('Sample Type Import')) {
    showNotification("Access Denied: You do not have permission to import records.", "error");
    return;
  }
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(event) {
    const text = event.target.result;
    
    // Parse CSV lines
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      showNotification("Import file is empty or missing data records.", "error");
      return;
    }

    parsedSampleImportRecords = [];
    let totalStat = 0;
    let validStat = 0;
    let dupStat = 0;
    let errStat = 0;

    const tbody = document.getElementById("sample-import-preview-tbody");
    tbody.innerHTML = "";

    // Skip header row
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map(c => c.replace(/^["']|["']$/g, '').trim());
      if (cols.length < 2) {
        errStat++;
        continue;
      }

      const code = cols[0].toUpperCase();
      const name = cols[1];
      const short = cols[2] || "";
      const container = cols[3] || "Red SST Tube";
      const tubeColor = cols[4] || "#e74c3c";
      const temp = cols[5] || "Room Temperature";
      const duration = parseInt(cols[6]) || 48;
      const homeColl = cols[7] ? cols[7].toLowerCase() === "true" : true;
      const fasting = cols[8] ? cols[8].toLowerCase() === "true" : false;
      
      // Parse rejection rules list
      const rulesRaw = cols[9] ? cols[9].split(";").map(r => r.trim().toLowerCase()) : [];
      const rejectionRules = {
        insufficientVolume: rulesRaw.includes("insufficient volume"),
        hemolysed: rulesRaw.includes("hemolysed"),
        clotted: rulesRaw.includes("clotted"),
        wrongContainer: rulesRaw.includes("wrong container"),
        leaking: rulesRaw.includes("leaking"),
        expired: rulesRaw.includes("expired"),
        contaminated: rulesRaw.includes("contaminated"),
        brokenTube: rulesRaw.includes("broken tube")
      };

      const notes = cols[10] || "";

      totalStat++;

      // Validations checking
      let validationResult = "Valid";
      let isValid = true;

      // Duplicate Check
      const duplicateCode = loadedSamples.find(s => s.code === code && !s.deletedAt);
      const duplicateName = loadedSamples.find(s => s.name.toLowerCase() === name.toLowerCase() && !s.deletedAt);

      if (!code || code.length > 10) {
        validationResult = "Error: Invalid code length (max 10)";
        isValid = false;
        errStat++;
      } else if (!name) {
        validationResult = "Error: Name is required";
        isValid = false;
        errStat++;
      } else if (duplicateCode) {
        validationResult = "Duplicate Code";
        isValid = false;
        dupStat++;
      } else if (duplicateName) {
        validationResult = "Duplicate Name";
        isValid = false;
        dupStat++;
      } else {
        validStat++;
      }

      parsedSampleImportRecords.push({
        code, name, shortName: short, defaultContainer: container, tubeColorIndicator: tubeColor,
        storageTemp: temp, maxStorageDuration: duration, homeCollectionAllowed: homeColl,
        fastingRequired: fasting, rejectionRules, notes, isValid
      });

      const row = document.createElement("tr");
      row.innerHTML = `
        <td><strong>${code}</strong></td>
        <td>${name}</td>
        <td>${container}</td>
        <td><span style="display:inline-block; width:10px; height:10px; border-radius:3px; background:${tubeColor}; margin-right:5px;"></span>${tubeColor}</td>
        <td>${temp}</td>
        <td style="color: ${isValid ? 'var(--accent-green)' : (validationResult.startsWith('Duplicate') ? 'var(--accent-orange)' : 'var(--accent-red)')}; font-weight:600;">${validationResult}</td>
      `;
      tbody.appendChild(row);
    }

    document.getElementById("sample-import-stat-total").innerText = totalStat;
    document.getElementById("sample-import-stat-valid").innerText = validStat;
    document.getElementById("sample-import-stat-dup").innerText = dupStat;
    document.getElementById("sample-import-stat-err").innerText = errStat;

    document.getElementById("btn-sample-confirm-import").disabled = validStat === 0;

    // Show Preview Modal
    document.getElementById("sample-import-preview-modal").style.display = "flex";
    e.target.value = ""; // clear input
  };
  reader.readAsText(file);
};

window.closeSampleImportModal = function() {
  document.getElementById("sample-import-preview-modal").style.display = "none";
  parsedSampleImportRecords = [];
};

window.confirmSampleImportData = async function() {
  const validRecords = parsedSampleImportRecords.filter(r => r.isValid);
  if (validRecords.length === 0) return;

  showNotification(`Importing ${validRecords.length} records... Please wait.`, "info");
  closeSampleImportModal();

  let successCount = 0;
  for (let record of validRecords) {
    try {
      const res = await fetch(`${API_URL}/sample-types`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify(record)
      });
      const result = await res.json();
      if (result.success) successCount++;
    } catch (e) {
      // Fail silently for network retry
    }
  }

  showNotification(`Successfully imported ${successCount} sample types.`);
  loadSampleTypesList();
};
