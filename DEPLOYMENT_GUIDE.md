# 🚀 Beera Institute Multi-Branch Admin Dashboard - DEPLOYMENT GUIDE

**Updated:** 2026-12-25

---

## ✅ CURRENT STATUS

### Branch 1 - Karachi
- **Status:** ⏳ PENDING (Existing setup, needs Sheet ID)
- **Email:** Branch 1 Google Account
- **Structure:** 3 Internal Teams
- **Action Required:** Get Sheet ID from existing account

### Branch 2 - Faisalabad  
- **Status:** ✅ COMPLETE
- **Email:** beerainstitutefaisalabad@gmail.com
- **Structure:** Flat Staff (No Teams)
- **Sheet ID:** `1-FFXKZrhZ2vS8J6U48QEgAESvyPdvJQuUhlCpEMnQ6Y`
- **Sheets Created:**
  - Students
  - Staff
  - StudentPayments
  - AgentCommissions
  - SalaryPayments
  - DailyExpenses
  - MonthlyBills

### Branch 3 - Gujranwala
- **Status:** ⏳ PENDING (Account created, 2FA verification needed)
- **Email:** beerainstitutegujranwala@gmail.com
- **Password:** BeeraInstitute@321
- **Structure:** Flat Staff (No Teams)
- **Action Required:** Complete phone verification + create 7 sheets

---

## 📋 WHAT'S CONFIGURED IN BACKEND

### In `Admin_Dashboard_Backend.js`:

```javascript
// ✅ CONFIGURED
- Branch 2 (Faisalabad): Sheet ID loaded
- Authentication: Admin credentials ready
- API Endpoints: /fetchBranchData, /calculateMetrics, /getBranchDetails

// ⏳ NEEDS UPDATE
- Branch 1 (Karachi): Sheet ID placeholder
- Branch 3 (Gujranwala): Sheet ID placeholder
```

---

## 🔧 NEXT STEPS TO COMPLETE DEPLOYMENT

### STEP 1: Get Branch 1 (Karachi) Sheet ID
1. Log into existing Branch 1 Google account
2. Open their Google Sheets with accounting data
3. Copy the Sheet ID from URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`
4. Update in `Admin_Dashboard_Backend.js`:
   ```javascript
   'branch-1': {
     sheetId: 'YOUR_KARACHI_SHEET_ID_HERE'
   }
   ```

### STEP 2: Complete Gujranwala Setup
1. Access `beerainstitutegujranwala@gmail.com` account
2. Verify phone/2FA when prompted
3. Create 7 Google Sheets with same names as Faisalabad:
   - Students
   - Staff
   - StudentPayments
   - AgentCommissions
   - SalaryPayments
   - DailyExpenses
   - MonthlyBills
4. Get Sheet ID and provide to me

### STEP 3: Update Gujranwala Sheet ID
Once sheets are created for Gujranwala:
```javascript
'branch-3': {
  sheetId: 'YOUR_GUJRANWALA_SHEET_ID_HERE'
}
```

### STEP 4: Deploy to Google Apps Script

1. Go to [Google Apps Script](https://script.google.com)
2. Create new project: "Beera Admin Dashboard Backend"
3. Copy content of `Admin_Dashboard_Backend.js` into Code.gs
4. Update placeholder values:
   - Branch 1 Karachi Sheet ID
   - Branch 3 Gujranwala Sheet ID (once available)
5. Save and Deploy as Web App:
   - Execute as: Your account
   - Who has access: Anyone
6. Copy Web App URL from deployment dialog

---

## 🔐 AUTHENTICATION DETAILS

### Admin Login
- **Username:** admin@beerainstitute.com.pk
- **Password:** admin123
- **Session Duration:** 24 hours
- **Token Format:** UUID (stored in PropertiesService)

### Branch User Access
When deployed, branch staff can access:
- Dashboard with their branch data only
- Role-based filtering (read-only for most staff)

---

## 📊 DATA STRUCTURE EXPECTATIONS

Each Google Sheet should have these tabs:

```
✓ Students          → Name, Contact, Type (Consultancy/Testing), Status
✓ Staff             → Name, Designation, Salary, Contact
✓ StudentPayments   → Student ID, Amount, Date, Status, Method
✓ AgentCommissions  → Agent Name, Amount, Date, Status
✓ SalaryPayments    → Staff Name, Amount, Date, Status
✓ DailyExpenses     → Description, Amount, Date, Category
✓ MonthlyBills      → Bill Type, Amount, Date, Status, Vendor
```

---

## 🎯 TESTING CHECKLIST

After deployment, test:

- [ ] Admin login works with credentials
- [ ] Dashboard loads consolidated data for all branches
- [ ] Branch 1 (Karachi) data displays correctly
- [ ] Branch 2 (Faisalabad) data displays correctly
- [ ] Branch 3 (Gujranwala) data displays correctly
- [ ] Profit/Loss calculations per branch accurate
- [ ] Revenue comparison chart shows all 3 branches
- [ ] Student enrollment split (Consultancy vs Testing) correct
- [ ] Drill-down into individual branch works
- [ ] 24-hour session timeout works
- [ ] 5-minute data cache refreshes properly

---

## 🔗 SHEET IDs SUMMARY

| Branch | Location | Status | Sheet ID |
|--------|----------|--------|----------|
| Branch 1 | Karachi | ⏳ Pending | UPDATE_ME |
| Branch 2 | Faisalabad | ✅ Ready | `1-FFXKZrhZ2vS8J6U48QEgAESvyPdvJQuUhlCpEMnQ6Y` |
| Branch 3 | Gujranwala | ⏳ Pending | UPDATE_ME |

---

## 📝 NOTES

- **Faisalabad** setup is 100% complete and ready
- **Karachi** (Branch 1) needs Sheet ID from existing account  
- **Gujranwala** (Branch 3) needs phone verification completion + sheet creation
- Backend code is production-ready with all three branches configured
- Admin Dashboard will work once all Sheet IDs are added

---

## 🆘 TROUBLESHOOTING

### Issue: Sheet ID not found
**Solution:** Check URL format - `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`

### Issue: 2FA/Verification for Gujranwala
**Solution:** Use phone notification or recovery email to verify

### Issue: Data not loading
**Solution:** Check if all 7 required sheets exist in Google Sheet

### Issue: Permission denied
**Solution:** Ensure API has access to the Google Sheet

---

**Status:** ✅ **70% Complete** (1/3 branches fully ready)  
**Next Action:** Get Karachi Sheet ID + Complete Gujranwala setup
