# Multi-Branch Admin Dashboard - Backend Setup Guide

## 🚀 Quick Start

### Step 1: Prepare Google Sheets (Teeno Branches)

**Branch 1 - Karachi (Existing):**
- Use existing Google Sheet
- Copy Sheet ID from URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}`

**Branch 2 - Lahore:**
- Create new Google Sheet with identical structure to Branch 1
- Required sheets: Students, Staff, StudentPayments, AgentCommissions, SalaryPayments, DailyExpenses, MonthlyBills

**Branch 3 - Islamabad:**
- Create new Google Sheet with identical structure to Branch 1
- Same required sheets

---

## 📝 Step 2: Configure Backend

### Update BRANCH_CONFIG in Admin_Dashboard_Backend.js:

```javascript
const BRANCH_CONFIG = {
  'branch-1': {
    name: 'Beera Main - Karachi',
    sheetId: 'YOUR_BRANCH1_SHEET_ID',  // ← Replace
    email: 'branch1@beera.com.pk',
    hasTeams: true,
    teams: ['Team 1', 'Team 2', 'Team 3']
  },
  'branch-2': {
    name: 'Beera Lahore',
    sheetId: 'YOUR_BRANCH2_SHEET_ID',  // ← Replace
    email: 'branch2@beera.com.pk',
    hasTeams: false,
    teams: []
  },
  'branch-3': {
    name: 'Beera Islamabad',
    sheetId: 'YOUR_BRANCH3_SHEET_ID',  // ← Replace
    email: 'branch3@beera.com.pk',
    hasTeams: false,
    teams: []
  }
};
```

---

## 🔐 Step 3: Setup Admin Authentication

### Generate Password Hash:

1. In Google Apps Script console, run:
```javascript
function generatePasswordHash() {
  const password = 'YOUR_ADMIN_PASSWORD'; // Change this
  const hash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, 
    password
  );
  Logger.log('Hash: ' + hash);
}
```

2. Copy the hash and update ADMIN_CREDS:
```javascript
const ADMIN_CREDS = {
  username: 'admin@beera.com.pk',
  passwordHash: 'PASTE_HASH_HERE'  // ← Paste hash
};
```

---

## 📦 Step 4: Deploy to Google Apps Script

1. **Create new Google Apps Script project:**
   - Go to script.google.com
   - Create new project (name: "Beera Admin Dashboard")

2. **Copy code:**
   - Paste entire `Admin_Dashboard_Backend.js` into Code.gs

3. **Add HTML file:**
   - Create new HTML file (name: "Index")
   - Paste entire `Index.html` content

4. **Deploy as Web App:**
   - Menu → Deploy → New deployment
   - Type: Web app
   - Execute as: Your account
   - Who has access: Myself (or specific users)
   - Click Deploy
   - **Copy the deployment URL**

---

## 🌐 Step 5: Access Dashboard

1. Open deployment URL in browser
2. Login with:
   - Email: `admin@beera.com.pk`
   - Password: (the password you hashed)

3. Dashboard loads with real Google Sheets data!

---

## 📊 Data Integration

### What the backend fetches:

**From each branch Google Sheet:**
- Students → Consultancy cases
- TestStudents → Testing cases
- StudentPayments → Revenue (filtered by payment date)
- Staff → Total staff count
- SalaryPayments → Salary expenses
- DailyExpenses → Daily costs
- MonthlyBills → Monthly bills
- AgentCommissions → Commission tracking

### Calculations:

**Revenue:**
- Sum of StudentPayments.Amount

**Expenses:**
- Salaries + DailyExpenses + MonthlyBills

**Profit/Loss:**
- Revenue - Expenses

**Cases:**
- Students (Consultancy) + TestStudents (Testing)

---

## 🔄 Real-Time Data Sync

**Cache Duration:** 5 minutes
- Dashboard caches data to reduce API calls
- Data refreshes every 5 minutes automatically
- Manual refresh: Click "Refresh" button on dashboard

---

## 🛠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| "Sheet not found" | Verify Sheet IDs are correct |
| "Login fails" | Confirm password hash is correct |
| "No data showing" | Check if sheets have data, column names match |
| "Data is old" | Wait 5 minutes for cache to refresh |

---

## 📌 Next Steps

After deployment:

1. ✅ Test all 3 branches load data
2. ✅ Verify metrics calculations
3. ✅ Check branch drill-down shows correct data
4. ✅ Monitor performance (adjust cache if needed)
5. ✅ Share dashboard URL with team

---

## 🚀 Production Checklist

- [ ] All 3 branch Sheet IDs configured
- [ ] Admin password hashed and stored
- [ ] Dashboard deployed as Web App
- [ ] Test login works
- [ ] Real data loads correctly
- [ ] All charts display properly
- [ ] Email notifications setup (optional)
- [ ] Backup schedule configured

---

## 📞 Support

**Common Issues:**

**Q: How to change admin password?**
A: Regenerate hash, update ADMIN_CREDS, redeploy

**Q: How to add new branch?**
A: Add to BRANCH_CONFIG, deploy new version

**Q: Can multiple admins access?**
A: Implement role-based access in future phase

---

**Ready to deploy!** 🎉
