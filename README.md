# Familien Viera Kaspersen — Family App 🏠

A fun family task management and shopping list app for the Viera Kaspersen family.

## Features
- ✅ **Task Library** — Create reusable tasks with frequency, assignment, and reminders
- 🛒 **Shopping Lists** — Shared lists with notifications and autocomplete
- 🦸 **Fun Messages** — Encouraging hero-themed messages for the family
- 🌗 **Dark/Light Theme** — Switch between themes
- 🇩🇰🇪🇸 **Bilingual** — Danish and Spanish

## Family Members
- Alio (alioviera@gmail.com)
- Lea (lea.kaspersen@gmail.com)
- Liva (liva.kaspersen@gmail.com)
- Axel (axel.kaspersen@gmail.com)

---

## 🚀 SETUP GUIDE (Step by Step)

### Prerequisites
- A computer (Windows, Mac, or Linux)
- A smartphone (Android or iPhone)
- A Google account (for Firebase)

---

### STEP 1: Install Node.js
1. Go to https://nodejs.org
2. Download the **LTS** version
3. Install it (just click Next, Next, Next...)
4. Open a terminal/PowerShell and verify: `node --version`

### STEP 2: Install Expo CLI
```bash
npm install -g @expo/cli eas-cli
```

### STEP 3: Create an Expo Account
1. Go to https://expo.dev/signup
2. Create a free account
3. In your terminal, log in:
```bash
npx expo login
```

### STEP 4: Set Up Firebase (Free)
1. Go to https://console.firebase.google.com
2. Click **"Create a project"** → name it `familia-viera-kaspersen`
3. Disable Google Analytics (not needed) → Create
4. Once created, click the **web icon** `</>` to add a web app
5. Name it "familia-app" → Register
6. **Copy the config values** (apiKey, authDomain, etc.)
7. Open `services/firebase.ts` in this project and paste your values

#### Enable Authentication:
1. In Firebase Console → **Authentication** → Get Started
2. Click **Email/Password** → Enable → Save
3. Go to the **Users** tab → **Add User** for each family member:
   - `alioviera@gmail.com` (choose a password)
   - `lea.kaspersen@gmail.com` (choose a password)
   - `liva.kaspersen@gmail.com` (choose a password)
   - `axel.kaspersen@gmail.com` (choose a password)

#### Enable Firestore Database:
1. In Firebase Console → **Firestore Database** → Create Database
2. Choose **Start in test mode** (for now) → Next
3. Select a location close to you (e.g., `europe-west1`) → Enable

#### Firestore Security Rules (set these after testing):
Go to Firestore → Rules and paste:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated family members can read/write
    match /{document=**} {
      allow read, write: if request.auth != null && 
        request.auth.token.email in [
          'alioviera@gmail.com',
          'lea.kaspersen@gmail.com', 
          'liva.kaspersen@gmail.com',
          'axel.kaspersen@gmail.com'
        ];
    }
  }
}
```

### STEP 5: Install Dependencies
```bash
cd familia-app
npm install
```

### STEP 6: Run the App (Development)
```bash
npx expo start
```
This shows a QR code in the terminal.

---

## 📱 INSTALLING ON YOUR PHONES

### Option A: Expo Go (Easiest — for testing)
1. Install **"Expo Go"** from App Store (iPhone) or Google Play (Android)
2. Open Expo Go on your phone
3. Scan the QR code from Step 6
4. The app loads on your phone! 🎉

> ⚠️ Everyone needs to be on the same Wi-Fi as the computer running the app.

### Option B: Build a Standalone App (For permanent install — no computer needed)

#### For Android (APK file):
```bash
# First time only — configure the project
eas build:configure

# Build the APK
eas build --platform android --profile preview
```
This takes ~15 minutes. When done, you get a download link.
1. Download the APK on your Android phone
2. Open it → "Install from unknown sources" → Allow → Install
3. Done! The app is on your phone permanently.

#### For iPhone (TestFlight):
```bash
# You need a free Apple ID
eas build --platform ios --profile preview
```
1. After the build, EAS will guide you through Apple's process
2. Install **TestFlight** from the App Store
3. You'll get a link to install the app via TestFlight

> Note: Free Apple accounts allow installing on your own devices for 7 days at a time. For permanent install, you'd need an Apple Developer account ($99/year) — but TestFlight is fine for family use with periodic renewal.

---

### STEP 7: Push to GitHub
```bash
cd familia-app
git init
git add .
git commit -m "🏠 Familien Viera Kaspersen app - initial commit"
git remote add origin https://github.com/setiss/familia-app.git
git push -u origin main
```

> First create the repo on GitHub: go to https://github.com/new, name it `familia-app`, leave it empty (no README), and create it.

---

## 📂 Project Structure
```
familia-app/
├── app/                    # Screens (Expo Router)
│   ├── _layout.tsx        # Root layout (providers)
│   ├── index.tsx          # Entry point (redirect)
│   ├── login.tsx          # Login screen
│   ├── task-form.tsx      # Create/edit task
│   ├── shopping-form.tsx  # Create shopping list
│   └── (tabs)/           # Tab navigation
│       ├── tasks.tsx      # Tasks list
│       ├── shopping.tsx   # Shopping lists
│       └── settings.tsx   # Settings
├── contexts/              # React contexts
├── constants/             # Theme, encouragements
├── i18n/                  # Translations (DA/ES)
├── services/              # Firebase, notifications
└── assets/               # Icons, splash screen
```

## 🎨 Customization
- **Theme colors**: Edit `constants/theme.ts`
- **Encouragement messages**: Edit `constants/encouragements.ts` and `i18n/da.ts` / `i18n/es.ts`
- **Family members**: Edit `contexts/AuthContext.tsx` (FAMILY_MEMBERS)

## 🐛 Troubleshooting
- **"Network error"**: Make sure your phone and computer are on the same Wi-Fi
- **"Permission denied"**: The app needs notification permissions — go to phone Settings → Apps → Familia
- **Firebase errors**: Double-check your config in `services/firebase.ts`
- **Build fails**: Run `npx expo doctor` to check for issues

---

Made with ❤️ for **Familien Viera Kaspersen**
