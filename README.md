# KHEUNH-OT: Campus Lost & Found

A React single-page app on Firebase (Auth, Firestore, Storage) for reporting lost and found items on campus, verifying ownership through confidential claims, and moderating content.

**Stack:** React 19 · React Router 7 · Vite 8 · Firebase JS SDK 13

## Quick start

```powershell
npm install
npm run dev        # http://localhost:3000
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
```

## Project structure

```text
src/
├── main.jsx                 Entry: mounts <App/>, imports global CSS
├── App.jsx                  All routes and route guards in one place
├── lib/                     Framework-free helpers
│   ├── firebase.js          Firebase init (auth, db, storage)
│   ├── format.js            Dates and relative time
│   ├── links.js             Safe image URLs, old *.html → route mapping
│   ├── validation.js        Email, password and image checks
│   └── image.js             In-browser photo compression
├── services/                The only code that talks to Firebase
│   ├── auth.js  reports.js  claims.js  notifications.js
│   ├── categories.js  admin.js  profile.js  contentReports.js
│   └── search.js            Pure filter/sort used by Browse
├── context/                 App-wide state
│   ├── AuthContext.jsx      user + profile + loading, register()
│   ├── NotificationsContext.jsx  one live listener for the header badge and the page
│   └── ToastContext.jsx     useToast()
├── hooks/                   useLoader, useCategories, useLogout, useDocumentTitle
├── components/
│   ├── layout/              SiteHeader, SiteFooter, Sidebar, Public/Auth/Dashboard layouts
│   ├── routing/             RequireAuth (role guard), LegacyRedirect
│   ├── reports/             ReportCard, PhotoDropzone, UserReportsTable
│   ├── auth/                Firebase setup help message
│   └── ui/                  Modal, Badges, StatCard, Spinner/Empty/Loading states
├── pages/                   One component per screen
│   ├── dashboard/           Signed-in user area
│   └── admin/               Staff area (lazy-loaded chunk)
└── styles/                  The original design system CSS (unchanged)
public/assets/images/        Category placeholder images
firebase/                    Firestore/Storage security rules and indexes
legacy/                      Snapshot of the previous multi-page site (safe to delete)
```

**Rule of thumb:** pages call `services/*`, and only services import from `firebase/*`. Access control lives in `firebase/firestore.rules`. `RequireAuth` only controls what the UI shows.

## Routes

| Route | Access | Old page |
| :--- | :--- | :--- |
| `/` | public | `index.html` |
| `/browse` | public | `browse.html` |
| `/items/:id` | public | `item-details.html?id=` |
| `/about`, `/contact` | public | `about.html`, `contact.html` |
| `/login`, `/register` | public | `login.html`, `register.html` |
| `/report/lost`, `/report/found` | signed in | `report-lost.html`, `report-found.html` |
| `/dashboard`, `/my-reports`, `/claims`, `/notifications`, `/profile` | signed in | same names `.html` |
| `/admin/reports` | moderator or admin | `admin-reports.html` |
| `/admin`, `/admin/claims`, `/admin/users`, `/admin/categories` | admin | same names `.html` |

Old `*.html` URLs (bookmarks, notification links) redirect to the new routes automatically.

## Firebase setup

1. Create a Firebase project and enable **Authentication → Email/Password** and **Firestore**. Storage isn't needed; see Photos below.
2. Put your web app config in `src/lib/firebase.js`.
3. Deploy the security rules and indexes from this repo. **The app does not work without them:**
   ```powershell
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules,firestore:indexes
   ```

### Photos (Cloudinary)

Photos are stored in Cloudinary, not Firebase Storage, which needs the paid Blaze plan. Cloudinary's free plan doesn't need a card. The browser uploads directly using an **unsigned upload preset**, so the website contains no secret key.

1. Create a free account at cloudinary.com and copy your **Cloud name** from the dashboard.
2. Go to **Settings → Upload → Upload presets → Add upload preset** and set:
   - Name: `campusfind_unsigned`, Signing mode: **Unsigned**
   - Asset folder: `campusfind`
   - Allowed formats: `jpg,png,webp`
   - Incoming transformation: `c_limit,w_1600,h_1600`, which caps the stored size
3. Create `.env` in the project root (see `.env.example`):
   ```
   VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
   VITE_CLOUDINARY_UPLOAD_PRESET=campusfind_unsigned
   ```
4. Restart `npm run dev`, or rebuild.

Without `.env` the app still works, and reports are saved without photos. Item cards use small resized versions (`f_auto,q_auto`) to save bandwidth. Photos are **not** deleted from Cloudinary when a report is deleted, because that needs the API secret. To clean up, search the `campusfind` tag in the Media Library.

### Test data

In **Admin Console → Test Data**, click **Load Sample Data**. This adds 20 reports, one lost and one found for each category, with real photos. The photos come from Wikimedia Commons under free licences, and each item page credits its photographer. A few sample reports start as Claimed or Returned. **Remove Sample Data** deletes only these reports and any claims made on them. Sample reports belong to the admin who loaded them, so test claims need a second, student account.

### Returned items

When an admin completes a claim, or a reporter clicks **Mark as Returned**, the item becomes **Returned** and the return date is saved. Returned items leave the public board, stay in the reporter's My Reports, and are listed in **Admin → Returned Items**. There an admin can:
- **Reopen** an item that was marked returned by mistake.
- **Delete** one item permanently, together with its claims, which hold private identifying details.
- **Delete everything older than 30, 90 or 180 days**, to clean up old records.

### First administrator

New accounts are always created as `student`. To promote the first admin, open Firestore in the Firebase console, find `users/{uid}`, and set `role` to `"admin"`. After that, admins manage roles from **/admin/users**.

## Deploy

```powershell
npm run deploy     # vite build && firebase deploy
```

Hosting serves `dist/` and rewrites every path to `index.html` (see `firebase.json`), so deep links like `/items/abc` work.
