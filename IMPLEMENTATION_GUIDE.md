# Multi-Branch Admin Dashboard - Implementation Guide

## Overview

Beera Institute & Consultancy ke liye ek centralized Admin Dashboard jo teeno branches (Karachi, Lahore, Islamabad) ke data ko manage karta hai.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│          Admin Dashboard (Central)                   │
│          - Consolidated Metrics                      │
│          - Branch Performance Comparison             │
│          - Role-based Access Control                 │
└──────────┬──────────────┬──────────────┬─────────────┘
           │              │              │
     ┌─────▼──────┐  ┌────▼──────┐  ┌───▼──────┐
     │  Branch 1  │  │  Branch 2  │  │ Branch 3 │
     │  (Karachi) │  │  (Lahore)  │  │(Islamabad)
     │            │  │            │  │          │
     │ Teams:     │  │ Flat Staff │  │ Flat     │
     │ 3 Teams    │  │ No Teams   │  │ Staff    │
     │            │  │            │  │ No Teams │
     └────────────┘  └────────────┘  └──────────┘
     Own Google     Own Google       Own Google
     Sheet +        Sheet +          Sheet +
     Account        Account          Account
```

---

## Setup Instructions

### 1. Create Separate Google Sheets

**For Each Branch:**
- Create a new Google Account (branch1@, branch2@, branch3@)
- Create a Google Sheet with identical structure to current Branch 1 setup
- Share the Sheet ID with admin

**Branch 1 (Karachi):** 3 Teams (Team 1, Team 2, Team 3)
**Branch 2 (Lahore):** Flat staff structure (no teams)
**Branch 3 (Islamabad):** Flat staff structure (no teams)

### 2. Deploy Admin Dashboard

**Step 1: Create New Google Apps Script Project**
```
1. Go to script.google.com
2. Create new project (name: "Beera Admin Dashboard")
3. Copy Admin_Dashboard_Backend.js code
4. Update BRANCH_CONFIG with actual Sheet IDs
```

**Step 2: Configure Sheet IDs**
```javascript
const BRANCH_CONFIG = {
  'branch-1': {
    name: 'Beera Main - Karachi',
    sheetId: 'ACTUAL_SHEET_ID_1_HERE',  // Replace
    email: 'branch1@beera.com.pk',
    hasTeams: true
  },
  'branch-2': {
    name: 'Beera Lahore',
    sheetId: 'ACTUAL_SHEET_ID_2_HERE',  // Replace
    email: 'branch2@beera.com.pk',
    hasTeams: false
  },
  'branch-3': {
    name: 'Beera Islamabad',
    sheetId: 'ACTUAL_SHEET_ID_3_HERE',  // Replace
    email: 'branch3@beera.com.pk',
    hasTeams: false
  }
};
```

**Step 3: Set Admin Credentials**
```javascript
const ADMIN_CREDS = {
  username: 'admin@beera.com.pk',
  passwordHash: 'HASH_VALUE_HERE'  // Generate hash of password
};
```

**Step 4: Create HTML Files**
- Create new HTML file with Index.html code
- Save as `Index.html` in the script project

**Step 5: Deploy as Web App**
```
1. Click Deploy → New deployment
2. Type: Web app
3. Execute as: User deploying the app
4. Who has access: Myself (or specific users)
5. Click Deploy
6. Copy the deployment URL
```

---

## Features

### 1. Consolidated Metrics (Overview)
- **Total Revenue** (all 3 branches combined)
- **Total Expenses** (salaries + daily expenses + bills)
- **Profit/Loss** (revenue - expenses)
- **Total Students** (across all branches)
- **Total Staff** (across all branches)

### 2. Branch Performance Cards
Har branch ke liye:
- Revenue
- Expenses
- Students
- Staff
- Profit/Loss (highlighted in green/red)

### 3. Branch Drill-Down
- Click any branch card to see detailed metrics
- Access individual branch data
- View team-wise performance (Branch 1 only)

### 4. Analytics & Reports
- **Payment Trends:** Cash vs Online breakdown
- **Staff Overview:** Salary expenses and commissions
- **Performance Comparison:** Side-by-side branch metrics

### 5. Access Control

**Admin User:**
- Can access all branches
- Can view consolidated metrics
- Can drill down into any branch

**Branch User (Future):**
- Can only access their own branch
- Cannot see other branches' data
- Limited to their branch's features

---

## Data Flow

```
Branch 1 Google Sheet ─┐
                       ├─→ Admin Dashboard Backend ─→ Authentication
Branch 2 Google Sheet ─┤                                ↓
                       ├─→ Data Fetching & Caching ─→ Consolidated
Branch 3 Google Sheet ─┘                                Metrics
                                                        ↓
                                                    Admin UI
                                                    - Overview
                                                    - Branches
                                                    - Analytics
                                                    - Settings
```

---

## Key Functions

### Authentication
```javascript
authenticateAdmin(username, password)
// Returns: { success, token, message }

validateSessionToken(token)
// Returns: { valid, user/reason }
```

### Data Fetching
```javascript
fetchBranchData(branchKey)
// Returns: Branch data (cached for 5 minutes)
// {
//   students, staff, payments, 
//   commissions, salaries, expenses, bills
// }

fetchSheetData(spreadsheet, sheetName)
// Returns: Array of row objects with headers as keys
```

### Metrics Calculation
```javascript
getConsolidatedMetrics(sessionToken)
// Returns: {
//   totalStudents, totalRevenue, totalExpenses,
//   profitLoss, totalStaff, branches, byBranch
// }

calculateBranchMetrics(branchData)
// Returns: Individual branch metrics
```

### Access Control
```javascript
checkBranchAccess(userBranch, requestedBranch, userRole)
// Admin: access all
// Branch user: access own only

getUserRole(email)
// Returns: admin / branch_user / guest
```

---

## API Endpoints (doPost)

### 1. Login
```
POST: action=login&username=...&password=...
Returns: { success, token, message }
```

### 2. Get Consolidated Metrics
```
POST: action=getMetrics&token=...
Returns: { success, data: {...} }
```

### 3. Get Branch Details
```
POST: action=getBranchDetails&token=...&branchKey=branch-1
Returns: { success, branch: {...}, metrics: {...} }
```

---

## Sheets Structure (All 3 Branches)

### Required Sheets:
1. **Students** - Student records
2. **Staff** - Staff members
3. **StudentPayments** - Payment records
4. **AgentCommissions** - Commission tracking
5. **SalaryPayments** - Salary slips
6. **DailyExpenses** - Daily expenses
7. **MonthlyBills** - Monthly bills
8. **TestStudents** - Test records
9. **TestPayments** - Test payment records

**Branch 1 Specific:**
- Staff sheet has "Team" column (Team 1, Team 2, Team 3)

**Branch 2 & 3:**
- Staff sheet has "Team" column but all marked as empty/Office

---

## Security Considerations

1. **Session Management**
   - Tokens expire after 24 hours
   - Stored in PropertiesService (private to user)

2. **Access Control**
   - Role-based (admin vs branch user)
   - Branch isolation for non-admin users

3. **Data Caching**
   - 5-minute cache to reduce API calls
   - Automatic cache invalidation

4. **Password Handling**
   - Use SHA256 hashing
   - Never store plain passwords
   - Use secure password manager for credentials

---

## Customization

### Add New Metric
```javascript
// In calculateBranchMetrics():
const newMetric = data.array.reduce((sum, item) => sum + (Number(item.field) || 0), 0);
return { ...existing, newMetric };
```

### Add New Branch
```javascript
// In BRANCH_CONFIG:
'branch-4': {
  name: 'New Branch',
  sheetId: 'SHEET_ID_HERE',
  email: 'branch4@beera.com.pk',
  hasTeams: false,
  teams: []
}
```

### Modify UI Colors
```javascript
:root {
  --navy: #003388;    /* Primary navy blue */
  --blue: #0055AA;    /* Secondary blue */
  --red: #f74e09;     /* Accent red */
  --ok: #1B7F4B;      /* Success green */
  --bad: #B3261E;     /* Error red */
}
```

---

## Troubleshooting

### "Sheet not found"
- Verify Sheet ID is correct
- Ensure admin has access to all branch sheets
- Check sheet names match exactly

### "Token expired"
- Clear sessionStorage
- Login again

### "Data not loading"
- Check internet connection
- Verify Google Sheets API is enabled
- Check if sheets have data

### "Blank metrics"
- Ensure column names match exactly
- Check if data exists in sheets
- Verify date formats are consistent

---

## Future Enhancements

### Phase 2 (UI Improvements):
- Dashboard charts and graphs
- Advanced filtering options
- Export to PDF/Excel
- Monthly reports generation

### Phase 3 (Advanced Features):
- Real-time notifications
- Budget vs actual comparison
- Forecasting and trends
- Email reports scheduling

### Phase 4 (Full Multi-User):
- Branch staff login
- Role-based feature access
- Audit logs
- Data validation rules

---

## Support & Maintenance

### Weekly Tasks:
- Monitor dashboard performance
- Check if all branches are syncing data
- Verify no errors in logs

### Monthly Tasks:
- Review metrics accuracy
- Archive old data if needed
- Update branch information

### Quarterly Tasks:
- Security audit
- Performance optimization
- User access review

---

## Roman Urdu Notes

**Key Terms:**
- Dashboard = ڈیش بورڈ
- Metrics = میٹرکس (پیمائیں)
- Revenue = آمدن
- Expenses = اخراجات
- Profit = منافع
- Loss = نقصان
- Branch = برانچ / شاخ
- Staff = عملے
- Authentication = تصدیق
- Authorization = اختیار

---

## Questions?

Kuch bhi confusion ho toh poocho! 🚀
