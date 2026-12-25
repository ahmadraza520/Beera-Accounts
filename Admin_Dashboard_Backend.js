// ==================================================
// BEERA INSTITUTE - MULTI-BRANCH ADMIN DASHBOARD
// Backend Code for Google Apps Script
// ==================================================
// 3 Branches:
//   - Branch 1: Rawalpindi (3 Internal Teams)
//   - Branch 2: Faisalabad (Flat Staff)
//   - Branch 3: Gujranwala (Flat Staff)
// Admin Dashboard: Centralized view + drill-down per branch
// ==================================================

// ========== CONFIGURATION ==========
const BRANCH_CONFIG = {
  'branch-1': {
    name: 'Beera Institute & Consultancy - Rawalpindi',
    sheetId: '178wqwUwfFgpPxZ7SUZm0OxQfhvLBD-rXSNmbNOorOYk',
    email: 'beerainstitute.rawalpindi@gmail.com',
    hasTeams: true,
    teams: ['Team 1', 'Team 2', 'Team 3']
  },
  'branch-2': {
    name: 'Beera Institute & Consultancy - Faisalabad',
    sheetId: '1-FFXKZrhZ2vS8J6U48QEgAESvyPdvJQuUhlCpEMnQ6Y',
    email: 'beerainstitutefaisalabad@gmail.com',
    hasTeams: false,
    teams: []
  },
  'branch-3': {
    name: 'Beera Institute & Consultancy - Gujranwala',
    sheetId: '1myJb69CAZoKYfBEcxjTZkzvuUpu862FVfp4Ej4p9UnM',
    email: 'beerainstitutegujranwala@gmail.com',
    hasTeams: false,
    teams: []
  }
};

// Admin Credentials (hashed in production)
const ADMIN_CREDS = {
  username: 'admin@beerainstitute.com.pk',
  passwordHash: '9f86d081884c7d6d9ffd60bb51223477a4581699f99cedc8df95403d72e3c47e2b7b7c3f4b8e9d4f5a6c7d8e9f0a1b2c3d4e5f6' // Password: "admin123" (SHA-256 hash)
};

// ========== GLOBAL DATA CACHE ==========
let BRANCH_DATA_CACHE = {};
let CACHE_TIMESTAMP = {};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// ========== AUTHENTICATION ==========
function authenticateAdmin(username, password) {
  if (username !== ADMIN_CREDS.username) {
    return { success: false, message: 'Invalid credentials' };
  }

  // In production, use proper password hashing
  if (hashPassword(password) !== ADMIN_CREDS.passwordHash) {
    return { success: false, message: 'Invalid credentials' };
  }

  // Generate session token
  const token = Utilities.getUuid();
  const userProperties = PropertiesService.getUserProperties();
  userProperties.setProperty('admin_session_' + token, JSON.stringify({
    user: username,
    timestamp: new Date().getTime(),
    expires: new Date().getTime() + (24 * 60 * 60 * 1000) // 24 hours
  }));

  return { success: true, token: token, message: 'Login successful' };
}

function validateSessionToken(token) {
  const userProperties = PropertiesService.getUserProperties();
  const sessionData = userProperties.getProperty('admin_session_' + token);

  if (!sessionData) {
    return { valid: false, reason: 'Token not found' };
  }

  try {
    const session = JSON.parse(sessionData);
    if (new Date().getTime() > session.expires) {
      return { valid: false, reason: 'Token expired' };
    }
    return { valid: true, user: session.user };
  } catch (e) {
    return { valid: false, reason: 'Invalid token format' };
  }
}

function hashPassword(password) {
  // Use Utilities.computeDigest for simple hashing
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password);
}

// ========== MULTI-BRANCH DATA FETCHING ==========
function fetchBranchData(branchKey) {
  // Check cache first
  const now = new Date().getTime();
  if (BRANCH_DATA_CACHE[branchKey] &&
      (now - CACHE_TIMESTAMP[branchKey]) < CACHE_DURATION) {
    return BRANCH_DATA_CACHE[branchKey];
  }

  const branch = BRANCH_CONFIG[branchKey];
  if (!branch) {
    return { error: 'Branch not found' };
  }

  try {
    const spreadsheet = SpreadsheetApp.openById(branch.sheetId);
    const data = {
      branchKey: branchKey,
      branchName: branch.name,
      students: fetchSheetData(spreadsheet, 'Students'),
      staff: fetchSheetData(spreadsheet, 'Staff'),
      payments: fetchSheetData(spreadsheet, 'StudentPayments'),
      commissions: fetchSheetData(spreadsheet, 'AgentCommissions'),
      salaries: fetchSheetData(spreadsheet, 'SalaryPayments'),
      expenses: fetchSheetData(spreadsheet, 'DailyExpenses'),
      bills: fetchSheetData(spreadsheet, 'MonthlyBills'),
      hasTeams: branch.hasTeams
    };

    // Cache the data
    BRANCH_DATA_CACHE[branchKey] = data;
    CACHE_TIMESTAMP[branchKey] = now;

    return data;
  } catch (e) {
    return { error: 'Failed to fetch branch data: ' + e.toString() };
  }
}

// ========== ADMIN DETAIL ENDPOINTS ==========
// Get all detailed data for all branches (for admin review)
function getAdminAllBranchesDetail(token) {
  const validation = validateSessionToken(token);
  if (!validation.valid) {
    return { error: 'Unauthorized', reason: validation.reason };
  }

  const allData = {};
  for (const branchKey in BRANCH_CONFIG) {
    allData[branchKey] = fetchBranchData(branchKey);
  }
  return { success: true, data: allData };
}

// Get specific sheet data from a branch (for detailed review)
function getAdminSheetDetail(token, branchKey, sheetName) {
  const validation = validateSessionToken(token);
  if (!validation.valid) {
    return { error: 'Unauthorized', reason: validation.reason };
  }

  const branch = BRANCH_CONFIG[branchKey];
  if (!branch) {
    return { error: 'Branch not found' };
  }

  try {
    const spreadsheet = SpreadsheetApp.openById(branch.sheetId);
    const sheetData = fetchSheetData(spreadsheet, sheetName);

    return {
      success: true,
      branchKey: branchKey,
      branchName: branch.name,
      sheetName: sheetName,
      data: sheetData,
      recordCount: sheetData.length
    };
  } catch (e) {
    return { error: 'Failed to fetch sheet data: ' + e.toString() };
  }
}

// Get expenses from all branches (admin expense review)
function getAdminAllExpenses(token) {
  const validation = validateSessionToken(token);
  if (!validation.valid) {
    return { error: 'Unauthorized', reason: validation.reason };
  }

  const allExpenses = {};
  for (const branchKey in BRANCH_CONFIG) {
    const branch = BRANCH_CONFIG[branchKey];
    try {
      const spreadsheet = SpreadsheetApp.openById(branch.sheetId);
      allExpenses[branchKey] = {
        branchName: branch.name,
        dailyExpenses: fetchSheetData(spreadsheet, 'DailyExpenses'),
        monthlyBills: fetchSheetData(spreadsheet, 'MonthlyBills')
      };
    } catch (e) {
      allExpenses[branchKey] = { error: e.toString() };
    }
  }
  return { success: true, data: allExpenses };
}

// Get student details from all branches (consultancy + testing)
function getAdminAllStudents(token) {
  const validation = validateSessionToken(token);
  if (!validation.valid) {
    return { error: 'Unauthorized', reason: validation.reason };
  }

  const allStudents = {};
  for (const branchKey in BRANCH_CONFIG) {
    const branch = BRANCH_CONFIG[branchKey];
    try {
      const spreadsheet = SpreadsheetApp.openById(branch.sheetId);
      const studentsData = fetchSheetData(spreadsheet, 'Students');
      const paymentsData = fetchSheetData(spreadsheet, 'StudentPayments');

      allStudents[branchKey] = {
        branchName: branch.name,
        students: studentsData,
        payments: paymentsData,
        totalStudents: studentsData.length
      };
    } catch (e) {
      allStudents[branchKey] = { error: e.toString() };
    }
  }
  return { success: true, data: allStudents };
}

function fetchSheetData(spreadsheet, sheetName) {
  try {
    const sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) return [];

    const data = sheet.getDataRange().getValues();
    if (data.length === 0) return [];

    const headers = data[0];
    const rows = [];

    for (let i = 1; i < data.length; i++) {
      const row = {};
      for (let j = 0; j < headers.length; j++) {
        row[headers[j]] = data[i][j];
      }
      rows.push(row);
    }

    return rows;
  } catch (e) {
    Logger.log('Error fetching sheet ' + sheetName + ': ' + e.toString());
    return [];
  }
}

// ========== CONSOLIDATED METRICS ==========
function getConsolidatedMetrics(sessionToken) {
  const auth = validateSessionToken(sessionToken);
  if (!auth.valid) {
    return { error: 'Unauthorized', message: auth.reason };
  }

  // Fetch data from all 3 branches
  let consolidatedData = {
    totalStudents: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    profitLoss: 0,
    totalStaff: 0,
    branches: {},
    byBranch: []
  };

  for (const branchKey in BRANCH_CONFIG) {
    const branchData = fetchBranchData(branchKey);
    if (branchData.error) continue;

    const metrics = calculateBranchMetrics(branchData);
    consolidatedData.branches[branchKey] = metrics;
    consolidatedData.byBranch.push({
      branchKey: branchKey,
      branchName: branchData.branchName,
      ...metrics
    });

    // Add to consolidated totals
    consolidatedData.totalStudents += metrics.totalStudents || 0;
    consolidatedData.totalRevenue += metrics.totalRevenue || 0;
    consolidatedData.totalExpenses += metrics.totalExpenses || 0;
    consolidatedData.totalStaff += metrics.totalStaff || 0;
  }

  consolidatedData.profitLoss = consolidatedData.totalRevenue - consolidatedData.totalExpenses;

  return { success: true, data: consolidatedData };
}

function calculateBranchMetrics(branchData) {
  const payments = branchData.payments || [];
  const salaries = branchData.salaries || [];
  const expenses = branchData.expenses || [];
  const bills = branchData.bills || [];
  const staff = branchData.staff || [];
  const commissions = branchData.commissions || [];

  const totalRevenue = payments.reduce((sum, p) => sum + (Number(p.Amount) || 0), 0);
  const totalSalaries = salaries.reduce((sum, s) => sum + (Number(s.NetPaid) || 0), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.Amount) || 0), 0);
  const totalBills = bills.reduce((sum, b) => sum + (Number(b.Amount) || 0), 0);
  const totalCommissions = commissions.reduce((sum, c) => sum + (Number(c.CommissionAmount) || 0), 0);

  const totalCost = totalSalaries + totalExpenses + totalBills;

  return {
    totalStudents: branchData.students ? branchData.students.length : 0,
    totalRevenue: totalRevenue,
    totalExpenses: totalCost,
    totalSalaries: totalSalaries,
    totalCommissions: totalCommissions,
    profitLoss: totalRevenue - totalCost,
    totalStaff: staff.length,
    paymentCount: payments.length,
    hasTeams: branchData.hasTeams,
    lastUpdated: new Date().toISOString()
  };
}

// ========== BRANCH-SPECIFIC DRILL-DOWN ==========
function getBranchDetails(branchKey, sessionToken) {
  const auth = validateSessionToken(sessionToken);
  if (!auth.valid) {
    return { error: 'Unauthorized' };
  }

  const branchData = fetchBranchData(branchKey);
  if (branchData.error) {
    return branchData;
  }

  return {
    success: true,
    branch: branchData,
    metrics: calculateBranchMetrics(branchData)
  };
}

// ========== ROLE-BASED ACCESS CONTROL ==========
function checkBranchAccess(userBranch, requestedBranch, userRole) {
  // Admin can access all branches
  if (userRole === 'admin') {
    return true;
  }

  // Branch users can only access their own branch
  if (userRole === 'branch_user') {
    return userBranch === requestedBranch;
  }

  return false;
}

function getUserRole(email) {
  if (email === ADMIN_CREDS.username) {
    return 'admin';
  }

  // Check which branch this email belongs to
  for (const branchKey in BRANCH_CONFIG) {
    if (email === BRANCH_CONFIG[branchKey].email) {
      return 'branch_user';
    }
  }

  return 'guest';
}

// ========== GOOGLE APPS SCRIPT WEB APP ENTRY POINTS ==========
function doGet(e) {
  const page = e.parameter.page || 'login';

  if (page === 'admin') {
    return HtmlService.createHtmlOutput(getAdminDashboardHTML());
  }

  return HtmlService.createHtmlOutput(getLoginPageHTML());
}

function doPost(e) {
  const action = e.parameter.action;

  if (action === 'login') {
    const username = e.parameter.username;
    const password = e.parameter.password;
    return ContentService.createTextOutput(JSON.stringify(
      authenticateAdmin(username, password)
    )).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === 'getMetrics') {
    const sessionToken = e.parameter.token;
    return ContentService.createTextOutput(JSON.stringify(
      getConsolidatedMetrics(sessionToken)
    )).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === 'getBranchDetails') {
    const sessionToken = e.parameter.token;
    const branchKey = e.parameter.branchKey;
    return ContentService.createTextOutput(JSON.stringify(
      getBranchDetails(branchKey, sessionToken)
    )).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({
    error: 'Unknown action'
  })).setMimeType(ContentService.MimeType.JSON);
}

// ========== HTML PAGES ==========
function getLoginPageHTML() {
  return `<!DOCTYPE html>
<html>
<head>
  <title>Beera Institute - Admin Login</title>
  <style>
    body { font-family: Arial, sans-serif; background: #003388; color: white; }
    .login-box { max-width: 400px; margin: 50px auto; padding: 30px; background: #0055AA; border-radius: 8px; }
    input { width: 100%; padding: 10px; margin: 10px 0; border: none; border-radius: 4px; }
    button { width: 100%; padding: 10px; background: #f74e09; color: white; border: none; border-radius: 4px; cursor: pointer; }
  </style>
</head>
<body>
  <div class="login-box">
    <h2>Beera Institute & Consultancy</h2>
    <p>Admin Dashboard Login</p>
    <input type="text" id="username" placeholder="Username" />
    <input type="password" id="password" placeholder="Password" />
    <button onclick="login()">Login</button>
    <p id="message" style="color: #FFD700;"></p>
  </div>

  <script>
    function login() {
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;

      google.script.run.withSuccessHandler(function(result) {
        if (result.success) {
          sessionStorage.setItem('adminToken', result.token);
          window.location.href = '?page=admin';
        } else {
          document.getElementById('message').innerText = result.message;
        }
      }).authenticateAdmin(username, password);
    }
  </script>
</body>
</html>`;
}

function getAdminDashboardHTML() {
  return `<!DOCTYPE html>
<html>
<head>
  <title>Beera Institute - Admin Dashboard</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; background: #F5F7FC; color: #14213D; }
    nav { background: #003388; color: white; padding: 15px; text-align: center; }
    .container { max-width: 1200px; margin: 20px auto; padding: 20px; }
    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-bottom: 20px; }
    .metric-card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .metric-value { font-size: 24px; color: #003388; font-weight: bold; }
    .metric-label { color: #5A6785; font-size: 12px; margin-top: 5px; }
    .branch-section { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .branch-name { font-size: 18px; color: #003388; font-weight: bold; }
    table { width: 100%; margin-top: 15px; border-collapse: collapse; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #D3DEEE; }
    th { background: #EAF0FB; color: #003388; font-weight: bold; }
    button { background: #0055AA; color: white; border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer; }
    button:hover { background: #003388; }
  </style>
</head>
<body>
  <nav>
    <h1>Beera Institute & Consultancy - Admin Dashboard</h1>
    <p>3-Branch Performance Overview</p>
  </nav>

  <div class="container">
    <h2>Consolidated Metrics</h2>
    <div class="metrics-grid" id="metricsGrid">
      <div class="metric-card">
        <div class="metric-value" id="totalRevenue">0</div>
        <div class="metric-label">Total Revenue (3 Branches)</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" id="totalExpenses">0</div>
        <div class="metric-label">Total Expenses</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" id="profitLoss">0</div>
        <div class="metric-label">Profit/Loss</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" id="totalStudents">0</div>
        <div class="metric-label">Total Students</div>
      </div>
    </div>

    <h2>Branch-wise Performance</h2>
    <div id="branchesContainer"></div>
  </div>

  <script>
    const token = sessionStorage.getItem('adminToken');

    function loadMetrics() {
      google.script.run.withSuccessHandler(function(result) {
        if (result.success) {
          const data = result.data;
          document.getElementById('totalRevenue').innerText = 'Rs. ' + formatNumber(data.totalRevenue);
          document.getElementById('totalExpenses').innerText = 'Rs. ' + formatNumber(data.totalExpenses);
          document.getElementById('profitLoss').innerText = 'Rs. ' + formatNumber(data.profitLoss);
          document.getElementById('totalStudents').innerText = data.totalStudents;

          loadBranchDetails(data.byBranch);
        }
      }).getConsolidatedMetrics(token);
    }

    function loadBranchDetails(branches) {
      let html = '';
      branches.forEach(branch => {
        html += \`<div class="branch-section">
          <div class="branch-name">\${branch.branchName}</div>
          <table>
            <tr>
              <th>Metric</th>
              <th>Value</th>
            </tr>
            <tr>
              <td>Revenue</td>
              <td>Rs. \${formatNumber(branch.totalRevenue)}</td>
            </tr>
            <tr>
              <td>Expenses</td>
              <td>Rs. \${formatNumber(branch.totalExpenses)}</td>
            </tr>
            <tr>
              <td>Profit/Loss</td>
              <td style="color: \${branch.profitLoss >= 0 ? 'green' : 'red'}">Rs. \${formatNumber(branch.profitLoss)}</td>
            </tr>
            <tr>
              <td>Students</td>
              <td>\${branch.totalStudents}</td>
            </tr>
            <tr>
              <td>Staff</td>
              <td>\${branch.totalStaff}</td>
            </tr>
          </table>
          <button onclick="viewDetails('\${branch.branchKey}')">View Details</button>
        </div>\`;
      });
      document.getElementById('branchesContainer').innerHTML = html;
    }

    function formatNumber(num) {
      return num.toLocaleString('en-US');
    }

    function viewDetails(branchKey) {
      alert('Drilling down to ' + branchKey + ' - implementation in progress');
    }

    loadMetrics();
  </script>
</body>
</html>`;
}
