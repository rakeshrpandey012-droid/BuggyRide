# BuggyRide — Smart Campus Mobility & 15-Minute Parking Quick-Exit Platform
### Amrapali University • Haldwani, Uttarakhand

🔗 Vercel Project: [https://vercel.com/rakeshrpandey012-droids-projects/buggy-ride-q232](https://vercel.com/rakeshrpandey012-droids-projects/buggy-ride-q232)
🌐 Live App: [https://buggy-ride-q232.vercel.app/](https://buggy-ride-q232.vercel.app/)

> A zero-hassle, high-trust campus carpool, bike-pool, electric buggy tracker, and 15-minute geo-fenced parking quick-exit gate pass platform built for college students, staff, and gate security.

---

## 🌟 Key Features

1. **Smart Campus Rides (Carpool & Bike-Pool)**:
   - Book & offer rides between Amrapali University and Haldwani transit hubs (Tikonia Chouraha, Kathgodam Railway Station, Lamachaur Chowk, Kusumkhera Crossing, Haldwani Bus Stand).
   - Mandatory spare helmet verification for two-wheeler rides.
   - Built-in UPI fuel splitter (₹30–₹60 fair share calculator with instant QR generator).
   - AI Commute Analytics predicting peak gate clearance times, weather-based travel advisory, and carbon footprint reduction stats.

2. **15-Minute Parking Quick-Exit Gate Pass (`GP-XXXX`)**:
   - Dynamic animated 15-minute countdown timer (`15:00` / 900 seconds) for students stepping out to the outer two-wheeler or car parking lots.
   - Anti-abuse guardrails: Daily quota enforcement (max 2 passes/day), cooldown period, and Haversine-based 120-meter campus gate geo-fence verification.
   - Mandatory reason selection: *Forgot Helmet on Bike*, *Left Bag/Laptop in Parking*, *Vehicle Document Check*, or *Other*.
   - Overdue workflow with mandatory return photo proof upload and escalation to the Chief Security Supervisor.

3. **Real-time Synced Gate Security Guard Portal**:
   - Cross-tab synchronized state via React Context, `localStorage`, and `BroadcastChannel('buggyride_sync')`.
   - Real-time verification queue displaying active student passes, entry/exit timestamps, vehicle registration numbers (`UK-04-`), and photo proofs.
   - One-click pass validation and security incident escalation.

4. **Live Haldwani City & Campus Map**:
   - Interactive Leaflet-powered map centered at Amrapali University (`29.2225° N, 79.4395° E`).
   - Clean keyless OpenStreetMap vector tiles with adaptive Dark Mode tile inversion (`filter: invert(100%) hue-rotate(180deg)`), ensuring markers, routes, and geo-fence circles remain crisp and true-to-color.
   - Simulated live campus buggy transit routes and 120m gate geo-fence visualizer.

5. **Campus SOS & Distress Beacon**:
   - 1-tap emergency trigger broadcasting live GPS coordinates directly to Main Gate 1 Patrol.
   - Visual emergency banner across the top header with quick cancel capability.

6. **Ride Buddies & Campus Messaging**:
   - Real-time in-app chat between student riders and drivers.
   - Safety guidelines, live route sharing, and campus pickup coordination.

7. **3-Way Adaptive Theme Engine & PWA Support**:
   - Light Theme (`#F8FAFC`), Dark Obsidian (`#090D16`), and System auto-detection.
   - Offline Progressive Web App support (`manifest.json` + `sw.js` caching).
   - Evaluator / Viva Demo Controls drawer to test overdue penalties, proximity triggers, and weather conditions in real-time.

---

## 🛠 Tech Stack

- **Framework**: React 19 + TypeScript
- **Bundler & Tooling**: Vite + Rolldown
- **Styling**: Tailwind CSS v4 + Semantic CSS Variables
- **Icons**: Lucide React
- **Mapping**: Leaflet + React-Leaflet + OpenStreetMap
- **QR Engine**: `qrcode.react`
- **State Synchronization**: React Context + `localStorage` + `BroadcastChannel`
- **Cloud Data**: Supabase PostgreSQL, Row-Level Security, and Realtime

---

## 🚀 Quick Start (Local Development)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/rakeshrpandey012-droid/BuggyRide.git
cd BuggyRide
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Production Build
```bash
npm run build
npm run preview
```

## ☁️ Supabase Cloud Backend

Copy `.env.example` to `.env.local`, fill in the project URL and public anon key,
then apply [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL
editor. Authentication requires configured Supabase credentials; local demo
controls are available only when `VITE_ENABLE_DEMO_MODE=true` or `?demo=true` is
explicitly enabled. Never put a service-role key in the browser app.

Google sign-in requires enabling Google under Supabase Authentication →
Providers, entering the Google OAuth client ID/secret, and adding the Supabase
callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) to the
Google OAuth client's authorized redirect URIs. Add the deployed site and local
development URL to Supabase's allowed redirect URLs. If Google is disabled,
the sign-in page explains the setup and keeps email/password, magic-link, and
local demo access available.

### Authentication redirect URLs (required for login)

Add these values in Supabase → Authentication → URL Configuration:

- **Site URL**: `https://buggy-ride-q232.vercel.app`
- **Redirect URLs**:
  - `https://buggy-ride-q232.vercel.app/auth`
  - `https://buggy-ride-q232.vercel.app/reset-password`
  - `http://localhost:5173/auth`
  - `http://localhost:5173/reset-password`

Every email confirmation, magic link and OAuth return goes to `/auth`.
Password reset links go to `/reset-password`. Supabase rejects a link that is
not in this list, and the visitor stays signed out.

The schema enables RLS and limits student/guard data to authenticated campus
accounts. Provision each Supabase Auth user's `profiles` row with `id` equal to
that Auth user's UUID; assign `guard` or `admin` roles only from a trusted
administrative process. The SQL seed records are demo fixtures and their IDs
are not Auth user IDs.

With cloud credentials present, the sign-in and student registration forms use
Supabase Auth; the built-in evaluator demo identities remain local-only. New
student and driver Auth accounts receive a profile automatically, while guard
and admin roles must be assigned from a trusted administrative process. To
enable guard access, create the Auth account and assign its matching profile
the `guard` role from a trusted administrative process. Cloud writes require a
valid Auth session and profile. The connection pill reflects the Realtime
channel state, and existing local state remains available if the cloud is
unavailable.

Set `VITE_GOOGLE_MAPS_API_KEY` to use Google Maps JavaScript; enable the Maps
JavaScript API, attach billing, and restrict the key to the deployed site
referrers. Without this optional key the tracker uses CARTO/OpenStreetMap tiles
with visible attribution.

Razorpay checkout requires the `create-razorpay-order` and
`verify-razorpay-payment` Supabase Edge Functions. Deploy both functions and
configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `SUPABASE_ANON_KEY`, and
`SUPABASE_SERVICE_ROLE_KEY` as server-side function secrets. The service-role
key and Razorpay secret must never be added to Vercel or any `VITE_*` variable.
Use Razorpay test credentials before switching to live keys. If deploying
`razorpay-webhook`, also configure `RAZORPAY_WEBHOOK_SECRET`.

---

## 🌐 Production Deployment

### Deploy to Vercel
1. Install Vercel CLI or link your repository on [vercel.com](https://vercel.com):
```bash
npx vercel
```
2. Set the project framework to Vite, build command to `npm run build`, and
output directory to `dist`. Add these Production environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_GOOGLE_MAPS_API_KEY` (optional; uses the fallback map when omitted)
   - `VITE_RAZORPAY_KEY_ID` (if Razorpay checkout is enabled)
   - `VITE_ENABLE_DEMO_MODE=false`
3. Deploy the payment functions from the repository root after setting their
server-side secrets in Supabase:
```bash
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
```
4. The included `vercel.json` automatically configures SPA routing rewrites:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

The canonical site URL is <https://buggy-ride-q232.vercel.app/>. The Vercel
rewrite serves the React app for direct visits and refreshes on `/rides`,
`/gate-pass`, `/guard-portal`, `/live-tracker`, `/buddies`, `/profile`, and
`/auth`; each path opens its matching view. Share links to the root URL when a
canonical landing-page URL is needed.

### Deploy to Netlify
1. The included `public/_redirects` file handles single-page app routing:
```
/*    /index.html   200
```
2. Set build command to `npm run build` and publish directory to `dist`.

---

## 👥 Demo Logins

| Role | Name | Roll Number / ID | Access |
|---|---|---|---|
| Student | Aarav Sharma | `21041042` (B.Tech CSE) | Full Ride Booking, Gate Pass & Ride Buddies |
| Security Guard | Suraj Singh (Officer GD-09) | `GD-09` / `GUARD-GATE1` (Gate 1 Post) | Gate Verification Portal & Pass Audit |

---

## 👥 Project Team (B.Tech CSE — November 2026)

**Department of Computer Science & Engineering**  
**Amrapali Group of Institutes, Haldwani**

| Sr. No. | Team Member | Branch |
| :---: | :--- | :--- |
| 1 | **Kunal Bhist** | B.Tech CSE |
| 2 | **Rakesh Pandey** | B.Tech CSE |
| 3 | **Gaurav Joshi** | B.Tech CSE |
| 4 | **Mayank Danu** | B.Tech CSE |
| 5 | **Abishek Chamiyal** | B.Tech CSE |
