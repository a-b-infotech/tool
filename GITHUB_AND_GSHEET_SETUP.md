# Publishing on GitHub Pages + Google Sheets "Excel" Auth Database

## Part 1: Set Up Google Sheets Authentication & User Storage (5 minutes)
1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet (e.g., `AB Infotech Tools Users`).
2. Click **Extensions → Apps Script**.
3. Delete any existing code in `Code.gs` and paste the full contents of `google-apps-script/Code.gs` from this project.
4. Click **Save** (`Ctrl+S`).
5. Click **Deploy → New deployment**:
   - **Select type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Click **Deploy**, authorize permissions if prompted, and copy the **Web app URL** (it ends with `/exec`).
7. **Connect the URL to your site** (choose either way):
   - **Recommended for GitHub:** In your GitHub repo, go to **Settings → Secrets and variables → Actions → Variables → New repository variable**, name it `VITE_GSHEET_WEBAPP_URL`, and paste your `/exec` URL.
   - **Or directly in code:** Paste the URL into `gsheetWebAppUrl` in `src/data/brand.ts`.

### How Authentication Works in Google Sheets
- **Sign Up (`/signup`):** Sends user details + client-hashed password to `Code.gs`, which generates a unique per-user random `Salt`, computes salted `SHA-256` `PasswordHash`, and appends a row to the `Users` tab (`ID, CreatedAt, FullName, Email, Phone, FirmName, RegNo, City, Address, Designation, Salt, PasswordHash, LastLoginAt`).
- **Log In (`/login`):** Verifies the email and salted SHA-256 hash in Google Sheets and returns the user's profile, automatically syncing it to **Firm Profile** for template auto-fill.
- **Excel Export:** You can download the Google Sheet as `.xlsx` anytime via **File → Download → Microsoft Excel (.xlsx)**, or export local backups as `.csv` / `.json` on the `/account` page.

---

## Part 2: Publish on GitHub Pages
1. Open terminal in this project folder and push to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: A B Infotech Tools"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**:
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` will automatically build and publish your live website to:
   `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`
