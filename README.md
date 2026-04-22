# Employee Benefits Management Portal

A modern, responsive, role-based Employee Benefits Management Portal. This application operates entirely as a static Single Page Application (SPA) on the frontend, utilizing **Google Sheets** and **Google Apps Script** as a free, serverless backend database.

## Features

- **Role-Based Access Control (RBAC):** Distinct views and permissions for standard Users, Sub-Admins, and full Admins.
- **Personalized Dashboards:** Standard users only see their own data, dependents, and claims.
- **Employee Directory:** View staff members, organize by department, and track dependents grouped under primary employees.
- **Claims Management:** Submit, track, and review reimbursement claims.
- **Benefit Packages:** Interactive visualizations of available OPD/Dental/Optical packages and their utilization limits.
- **Admin Tools:** Admins can add, edit, and manage staff directly from the web interface, as well as approve/reject claims.
- **Google Drive Integration:** Seamlessly upload receipt files (PDFs/Images) directly from the browser to a designated Google Drive folder during claim submission.
- **In-App Previews:** View attached receipts directly within the portal via embedded iframes, eliminating the need to constantly switch tabs.

## Technology Stack

- **Frontend:** Vanilla HTML5, CSS3 (Custom Properties, Flexbox, CSS Grid), and JavaScript (ES6+). No heavy frameworks required.
- **Backend/Database:** Google Sheets
- **API Gateway:** Google Apps Script (`doGet` and `doPost` Web Apps)
- **File Storage:** Google Drive

## Setup & Installation

Since this project uses Google Sheets as a backend, there is a specific setup process required to link your code to your own Google account.

### 1. Setup the Google Sheets Backend
1. Go to [Google Sheets](https://sheets.google.com) and create a new blank spreadsheet.
2. In the menu, click **Extensions > Apps Script**.
3. Clear the default code and paste the entire contents of the `google-apps-script/Code.gs` file from this repository.
4. Near the top of the editor, select the `setupSheets` function from the dropdown and click **Run**. This will automatically generate the required sheets (`StaffList`, `Claims`, `Users`) with the correct column headers.
5. *(Optional)* To enable file uploads, replace the folder ID in the `uploadFile` function inside `Code.gs` with the ID of a folder from your Google Drive. Then, run the `uploadFile` function once manually to grant the script Drive permissions.

### 2. Deploy the Web App
1. In the Apps Script editor, click the blue **Deploy** button > **New Deployment**.
2. Select **Web app** as the type.
3. Execute as: **Me**.
4. Who has access: **Anyone**.
5. Click **Deploy** and copy the **Web App URL** provided.

### 3. Connect the Frontend
1. Open the `data.js` file in your code editor.
2. Find the `scriptUrl` variable at the top of the `API` object.
3. Paste the Web App URL you copied from Google Apps Script.
   ```javascript
   const API = {
     scriptUrl: 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE',
     // ...
   }
   ```

### 4. Run Locally or Host
- **Local:** You can simply open `Index.html` in your browser, or use an extension like VS Code Live Server.
- **Online:** Since this is a static site, you can host it for free on [GitHub Pages](https://pages.github.com/), [Netlify](https://www.netlify.com/), or [Vercel](https://vercel.com/).

## Default Login Credentials
*(If using the provided demo data before connecting the sheet)*
- **Admin:** `admin` / `admin`
- **Sub-Admin:** `subadmin` / `subadmin`
- **Standard User:** `user1` / `password`

## Security Note
This application utilizes basic client-side authentication and a serverless Google Apps Script backend. While sufficient for internal company tooling, sensitive medical or financial data should be secured behind strict Google Workspace permissions or migrated to a traditional encrypted backend infrastructure for public-facing deployments.
