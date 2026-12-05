# CampusFind — Cloud-Based Lost & Found Management System

**CampusFind** is an enterprise-grade, privacy-respecting, cloud-connected lost and found web application designed specifically for universities and colleges. It enables students, faculty, and campus staff to report missing belongings, verify ownership through confidential claim workflows, and facilitate safe returns at designated campus safety desks.

---

## 1. Project Architecture & Technologies

### Frontend
- **HTML5 & Semantic Markup**: 20 distinct, fully linked pages designed for university campus workflows.
- **CSS3 Design System**: Custom responsive design system (`css/styles.css`, `css/responsive.css`, `css/dashboard.css`) with color tokens, elevation shadows, data tables, and card grids.
- **Vanilla JavaScript (ES6+ Modules)**: Modern modular architecture with zero bundler or build-step dependencies required.
- **Font Awesome 6**: Rich icons across all forms, tables, badges, and action buttons.

### Backend & Cloud (Google Firebase)
- **Firebase Authentication**: Email and password authentication with profile synchronization and password resets.
- **Cloud Firestore**: Real-time cloud database managing reports, user roles, confidential claims, notifications, categories, content flags, and administrative audit logs.
- **Firebase Storage**: Cloud image uploads with file type restrictions (JPG, PNG, WebP) and size limits (< 2 MB).
- **Firebase Security Rules**: Comprehensive role-based access control protecting confidential ownership proof and private data.

---

## 2. Main Pages Overview (20 Pages)

| Page | Description |
| :--- | :--- |
| `index.html` | Public university homepage with hero search, live stats counters, and recent items. |
| `login.html` | Secure campus sign-in with password reset modal. |
| `register.html` | Campus student and staff account registration. |
| `dashboard.html` | Authenticated student portal with stats grid and recent activity. |
| `report-lost.html` | Comprehensive lost item reporting form with photo upload. |
| `report-found.html` | Found property report form with finder safety instructions. |
| `browse.html` | Multi-filter discovery page (keyword, category, type, status, and sorting). |
| `item-details.html` | Full item details with confidential ownership claim submission modal. |
| `my-reports.html` | Personal reports management, status updates (Resolve/Reopen), and deletion. |
| `claims.html` | Track submitted ownership claims, review decisions, and cancel requests. |
| `notifications.html`| In-app real-time notification feed with read/unread status. |
| `profile.html` | Update display name, change password, and account deletion workflow. |
| `admin.html` | Administrative dashboard with platform statistics and quick actions. |
| `admin-reports.html`| Campus-wide post moderation (approve, hide, reject, or remove). |
| `admin-claims.html` | Ownership claim verification console with staff instructions notes. |
| `admin-users.html` | Role assignment (Student, Moderator, Administrator) and status management. |
| `admin-categories.html` | Classification category management for lost & found items. |
| `about.html` | University mission, privacy-first explanation, and designated return desks. |
| `contact.html` | Campus Security desk hours, emergency hotline, and inquiry form. |
| `404.html` | Branded not-found error page with navigation shortcuts. |

---

## 3. Directory Structure

```text
CampusFind/
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── report-lost.html
├── report-found.html
├── browse.html
├── item-details.html
├── my-reports.html
├── claims.html
├── notifications.html
├── profile.html
├── admin.html
├── admin-reports.html
├── admin-claims.html
├── admin-users.html
├── admin-categories.html
├── about.html
├── contact.html
├── 404.html
├── css/
│   ├── styles.css           # Global design system & UI components
│   ├── responsive.css       # Mobile & tablet layout breakpoints
│   └── dashboard.css        # University portal & admin layout
├── js/
│   ├── firebase-config.js   # Modular Firebase SDK initialization
│   ├── auth.js              # Authentication engine & role guards
│   ├── app.js               # Homepage showcase & public initializers
│   ├── reports.js           # CRUD operations & image uploads
│   ├── search.js            # Multi-parameter filter & search engine
│   ├── claims.js            # Ownership claim workflow
│   ├── notifications.js     # In-app real-time notification feed
│   ├── profile.js           # User profile & credentials management
│   ├── admin.js             # Staff moderation & platform analytics
│   ├── validation.js        # Form input & image file validation
│   └── utils.js             # Toast alerts, modals, formatters
├── firebase/
│   ├── firestore.rules      # Role-based database security rules
│   ├── storage.rules        # Storage image upload constraints
│   └── firestore.indexes.json
├── assets/
│   ├── images/
│   └── icons/
├── .gitignore
└── README.md
```

---

## 4. Step-by-Step Firebase Setup Guide

### Step 1: Create a Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com/) in your browser.
2. Click **Create a project** (or **Add project**).
3. Name your project (e.g., `CampusFind-University`).
4. Disable Google Analytics (or keep default) and click **Create Project**.

### Step 2: Enable Firebase Authentication
1. In the left navigation menu, click **Build** &rarr; **Authentication**.
2. Click **Get Started**.
3. Under the **Sign-in method** tab, click **Email/Password**.
4. Enable the first toggle (**Email/Password**) and click **Save**.

### Step 3: Create Cloud Firestore Database
1. In the left sidebar, click **Build** &rarr; **Firestore Database**.
2. Click **Create database**.
3. Choose your database location (select one close to your region).
4. Select **Start in test mode** for development, then click **Create**.
5. Go to the **Rules** tab, paste the contents of `firebase/firestore.rules`, and click **Publish**.

### Step 4: Configure Firebase Storage (for Photos)
1. In the left sidebar, click **Build** &rarr; **Storage**.
2. Click **Get started**, choose **Start in test mode**, and accept the default bucket location.
3. Go to the **Rules** tab, paste the contents of `firebase/storage.rules`, and click **Publish**.

### Step 5: Register Web App & Add Keys
1. In the Firebase Console, click the ⚙️ **Gear Icon** (Project Settings) next to Project Overview.
2. Under the **General** tab, scroll down to **Your apps** and click the **Web icon (`</>`)**.
3. Enter `CampusFind Web` as the App nickname and click **Register app**.
4. Copy the `firebaseConfig` object and paste it into `js/firebase-config.js`:

```javascript
export const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "campusfind-xxxx.firebaseapp.com",
  projectId: "campusfind-xxxx",
  storageBucket: "campusfind-xxxx.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:..."
};
```

---

## 5. How to Create the First Administrator Securely

For security, user roles are stored in Firestore under the `users/{userId}` document. By default, every registration assigns the safe `role: "student"`.

To assign the first **Administrator**:
1. Open `register.html` in your browser and create your account (e.g. `admin@university.edu`).
2. Go to the [Firebase Console](https://console.firebase.google.com/) &rarr; **Firestore Database**.
3. Open the `users` collection and locate the document matching your `uid`.
4. Click on the `role` field, change its value from `"student"` to `"admin"`, and save.
5. Log in or refresh `dashboard.html` — the **Admin Console** link and administrative badges will now be active!
6. Once logged in as an administrator, you can promote other staff members directly from `admin-users.html`.

---

## 6. How to Run Locally on Windows in VS Code

Because the project uses standard ES6 JavaScript modules (`type="module"`), it must be served through an HTTP server rather than `file:///` to allow modules and assets to load without browser CORS restrictions.

### Method A: Using VS Code Live Server (Recommended)
1. Open Visual Studio Code.
2. Go to **File** &rarr; **Open Folder...** and select `CampusFind`.
3. If not already installed, install the **Live Server** extension by Ritwick Dey from the VS Code Extensions marketplace (`Ctrl+Shift+X`).
4. Right-click on `index.html` and click **Open with Live Server**.
5. Your browser will automatically open `http://127.0.0.1:5500/index.html`.

### Method B: Using Node.js / npx
Open PowerShell in the `CampusFind` folder and run:
```powershell
npx serve .
```
Then navigate to `http://localhost:3000`.

---

## 7. Deployment with Firebase Hosting

To publish CampusFind online for free:
1. Install the Firebase CLI in PowerShell:
   ```powershell
   npm install -g firebase-tools
   ```
2. Log in to your Firebase account:
   ```powershell
   firebase login
   ```
3. Initialize hosting in the `CampusFind` folder:
   ```powershell
   firebase init hosting
   ```
   - Select your Firebase Project.
   - For **What do you want to use as your public directory?**, enter `.` (the current directory).
   - For **Configure as a single-page app?**, enter `No` (since CampusFind uses multi-page semantic HTML).
   - For **Set up automatic builds and deploys with GitHub?**, enter `No`.
4. Deploy the site:
   ```powershell
   firebase deploy
   ```
5. Firebase will provide your live hosting URL (e.g., `https://campusfind-xxxx.web.app`).

---

## 8. Verification & Testing Checklist

- [x] **Registration**: Register a new student account (`register.html`).
- [x] **Login / Logout**: Sign in (`login.html`), verify session, and sign out.
- [x] **Password Reset**: Request a password reset link from the login screen.
- [x] **Report Lost Item**: Fill the form with location, date, and photo; verify submission in Firestore and Firebase Storage.
- [x] **Report Found Item**: Post a found item and confirm it appears on the public board.
- [x] **Multi-attribute Search**: Filter by keyword, category, status, and sorting on `browse.html`.
- [x] **Ownership Claim**: Click "Submit Ownership Claim" on a found item, submit proof, and verify claimant receives confirmation.
- [x] **Admin Verification**: Access `admin-claims.html`, review confidential proof, approve the claim, and add staff instructions.
- [x] **In-App Notifications**: Confirm the claimant receives real-time notification with admin instructions.
- [x] **Audit Trail**: Ensure administrative actions are logged in Firestore `auditLogs`.
- [x] **Security Constraints**: Verify that regular users cannot access `/admin.html` without administrator credentials.
