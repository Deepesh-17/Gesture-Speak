# GestureSpeak — Complete Setup & Run Guide

## What's in the Project

**42 source files · 7,400+ lines of code · 42 built-in gestures**

```
GestureSpeak/
├── App.js                               ← Entry point + provider tree
├── app.json                             ← Expo config (Firebase keys go here)
├── babel.config.js                      ← Babel + Reanimated plugin
├── metro.config.js                      ← Metro bundler config
├── eas.json                             ← Build profiles (dev / preview / prod)
├── package.json                         ← All 30 dependencies
├── tsconfig.json                        ← TypeScript + path aliases
├── setup.sh                             ← Auto-install script
├── .gitignore
│
└── src/
    ├── screens/          (13 screens)
    │   ├── SplashScreen.js              ← Animated logo intro
    │   ├── OnboardingScreen.js          ← 4-step first-run walkthrough
    │   ├── LoginScreen.js               ← Email + Google sign-in
    │   ├── SignupScreen.js              ← Account creation
    │   ├── ForgotPasswordScreen.js      ← Firebase password reset
    │   ├── HomeScreen.js                ← Dashboard with stats
    │   ├── CameraScreen.js              ← ★ Live gesture detection
    │   ├── GestureListScreen.js         ← Search + filter + sort library
    │   ├── GestureDetailScreen.js       ← Stats, live test panel
    │   ├── AddGestureScreen.js          ← Record custom gesture (3-step wizard)
    │   ├── EditGestureScreen.js         ← Edit label / emoji
    │   ├── SettingsScreen.js            ← Language, TTS, prefs, export
    │   └── AdminRecorderScreen.js       ← 🛠️ Developer tool: record + export gestures
    │
    ├── components/       (7 components)
    │   ├── UI.js                        ← Design system (Button, Card, Input…)
    │   ├── LandmarkDetector.js          ← MediaPipe Hands WebView bridge
    │   ├── LandmarkOverlay.js           ← SVG skeleton drawn on camera
    │   ├── ConfidenceMeter.js           ← Animated arc confidence gauge
    │   ├── GestureCard.js               ← Pressable gesture tile
    │   ├── Toast.js                     ← In-app snackbar notifications
    │   └── ErrorBoundary.js             ← React crash boundary
    │
    ├── navigation/       (3 navigators)
    │   ├── RootNavigator.js             ← Auth + onboarding gate
    │   ├── AuthNavigator.js             ← Splash → Login / Signup / ForgotPW
    │   └── AppNavigator.js              ← Bottom tabs + gesture stack + settings stack
    │
    ├── context/          (2 providers)
    │   ├── AuthContext.js               ← Firebase auth state
    │   └── GestureContext.js            ← Gesture CRUD + prefs + usage counts
    │
    ├── hooks/            (6 hooks)
    │   ├── useGestureDetection.js       ← Rule-based + landmark detection pipeline
    │   ├── useTTS.js                    ← Text-to-speech (EN + HI)
    │   ├── useHaptics.js                ← Tactile feedback
    │   ├── useOnboarding.js             ← First-run state
    │   ├── useSessionCount.js           ← Lifetime session counter
    │   └── useGestureLibrary.js         ← Search + sort + stats helper
    │
    ├── engine/           (2 files)
    │   ├── gestureEngine.js             ← Landmark similarity matching algorithm
    │   └── ruleBasedRecognizer.js       ← Finger-state rule engine (runs first)
    │
    ├── data/             (3 files)
    │   ├── defaultGestures.js           ← 8 core gestures + merge point
    │   ├── extendedGestures.js          ← 8 extra gestures (Peace, Call Me…)
    │   └── communityGestures.js         ← 26 community gestures (numbers, emergency…)
    │
    ├── styles/
    │   └── theme.js                     ← Colors, typography, spacing, shadows
    │
    └── utils/
        ├── firebase.js                  ← Firebase init + auth
        ├── storage.js                   ← Typed AsyncStorage wrapper
        ├── gestureValidator.js          ← Validates landmark data before saving
        └── gestureExport.js             ← Export / import gestures as JSON
```

---

## Built-in Gesture Library (42 total — available to all users on install)

### Core (8)
👍 Yes · 👎 No · ✋ Stop · ✊ Help · 🙏 Thank You · 👌 OK · 👋 Hello · 🤟 I Love You

### Extended (8)
✌️ Peace · 🤙 Call Me · ☝️ Point Up · 🍽️ Eat · 💧 Water · 🌟 Good · 👊 Bad · 🫵 Come Here

### Numbers (6)
1️⃣ One · 2️⃣ Two · 3️⃣ Three · 4️⃣ Four · 5️⃣ Five · 🔟 Ten

### Emergency (6)
😣 Pain · 🩺 Doctor · 🚔 Police · 🔥 Fire/Danger · 🚻 Toilet · 🚑 Ambulance

### Daily Life (6)
😴 Sleep · 🏠 Home · 💰 Money · 📱 Phone · 🤒 Sick · 😋 Hungry

### Emotions (4)
😊 Happy · 😢 Sad · 😡 Angry · 😩 Tired

### Directions (4)
👈 Left · 👉 Right · 👆 Up · 👇 Down

---

## Prerequisites

### Required Software
| Software | Version | Link |
|---|---|---|
| Node.js | 18 or 20 LTS | https://nodejs.org |
| npm | 9+ (comes with Node) | — |
| Android Studio | Latest | https://developer.android.com/studio |
| Xcode | 15+ (macOS only) | Mac App Store |

### Required Accounts
| Account | Cost | Link |
|---|---|---|
| Expo | Free | https://expo.dev |
| Firebase | Free tier | https://firebase.google.com |

### Required Hardware
- A **physical Android or iOS device** — camera is essential for gesture detection

---

## PHASE 1 — Project Setup

### Step 1: Install Node.js

Download and install from https://nodejs.org/en/download — choose the **LTS** version.

Verify it worked:
```
node --version   → v18.x.x or v20.x.x
npm --version    → 9.x.x or 10.x.x
```

---

### Step 2: Install Global Tools

```
npm install -g expo-cli
npm install -g eas-cli
```

Verify:
```
expo --version   → 6.x.x or higher
eas --version    → 10.x.x or higher
```

---

### Step 3: Create the Project Folder

```
mkdir GestureSpeak
cd GestureSpeak
npx create-expo-app@latest . --template blank
```

This scaffolds a minimal Expo project. You will now replace its files with the delivered source.

---

### Step 4: Replace All Project Files

Remove the auto-generated App.js:
```
rm App.js          (Mac / Linux)
del App.js         (Windows)
```

Copy ALL delivered files into the folder, preserving the exact directory structure:

```
GestureSpeak/
├── App.js                   ← replace the generated one
├── app.json                 ← replace the generated one
├── babel.config.js          ← replace the generated one
├── metro.config.js          ← new file (required for bundling)
├── eas.json                 ← new file (build profiles)
├── tsconfig.json            ← new file (TypeScript config)
├── package.json             ← replace the generated one
├── setup.sh                 ← new file (install helper)
├── .gitignore               ← new file
└── src/                     ← copy the entire folder
    ├── screens/             13 files
    ├── components/          7 files
    ├── navigation/          3 files
    ├── context/             2 files
    ├── hooks/               6 files
    ├── engine/              2 files   ← includes ruleBasedRecognizer.js
    ├── data/                3 files   ← includes communityGestures.js
    ├── styles/              1 file
    └── utils/               4 files
```

> **Important:** `metro.config.js` is a new required file — the Metro bundler will
> fail without it. Make sure it is copied to the root of the project.

---

### Step 5: Install All Dependencies

```
npm install
```

This installs all **30 packages** listed in `package.json`. Takes 2–5 minutes.

If you see peer-dependency errors:
```
npm install --legacy-peer-deps
```

Key packages being installed:
- `expo-camera` — live camera frames
- `react-native-webview` — hosts MediaPipe Hands JS engine
- `expo-speech` — text-to-speech (English + Hindi)
- `expo-haptics` — vibration feedback
- `expo-clipboard` — copy generated code in Admin Recorder
- `react-native-svg` — landmark skeleton overlay
- `firebase` — authentication
- `@react-native-google-signin/google-signin` — Google login
- `react-native-reanimated` — smooth animations
- `@react-navigation/native` + tabs + stack — navigation

---

### Step 6: Verify Installation

```
npx expo doctor
```

Fix any warnings it reports. The most common auto-fix:
```
npx expo install --fix
```

---

## PHASE 2 — Firebase Setup

### Step 7: Create a Firebase Project

1. Go to https://console.firebase.google.com
2. Click **"Add project"**
3. Name it `GestureSpeak`
4. Disable Google Analytics (not needed)
5. Click **"Create project"**

---

### Step 8: Enable Authentication

1. Left sidebar → **Build** → **Authentication**
2. Click **"Get started"**
3. **Sign-in method** tab → enable these two:
   - **Email/Password** → Enable → Save
   - **Google** → Enable → enter your support email → Save

---

### Step 9: Register Your Android App

1. Firebase Console → Project Overview → click the **Android icon**
2. Package name: `com.gesturespeak.app`
3. App nickname: `GestureSpeak Android`
4. Skip the SHA-1 field for now (added in Step 15)
5. Click **"Register app"**
6. Download **`google-services.json`** — save it, needed in Step 16

---

### Step 10: Register Your iOS App (macOS only)

1. Firebase Console → Project Overview → click **"Add app"** → iOS icon
2. Bundle ID: `com.gesturespeak.app`
3. Nickname: `GestureSpeak iOS`
4. Click **"Register app"**
5. Download **`GoogleService-Info.plist`** — save it, needed in Step 16

---

### Step 11: Get Your Web Config Keys

1. Firebase Console → **Project Settings** (gear icon, top-left)
2. Scroll to **"Your apps"** → click the **`</>`** Web icon
3. Register a web app named `GestureSpeak Web`
4. You will see a config block like this:

```javascript
const firebaseConfig = {
  apiKey:            "AIzaSyXXXXXXXXXXXXXXXX",
  authDomain:        "gesturespeak-12345.firebaseapp.com",
  projectId:         "gesturespeak-12345",
  storageBucket:     "gesturespeak-12345.appspot.com",
  messagingSenderId: "123456789012",
  appId:             "1:123456789012:web:abcdef123456"
};
```

Copy these six values — you need them in the next step.

---

### Step 12: Add Firebase Keys to app.json

Open `app.json` and find the `"extra"` block near the bottom. Replace every placeholder:

```json
"extra": {
  "firebaseApiKey":            "AIzaSyXXXXXXXXXXXXXXXX",
  "firebaseAuthDomain":        "gesturespeak-12345.firebaseapp.com",
  "firebaseProjectId":         "gesturespeak-12345",
  "firebaseStorageBucket":     "gesturespeak-12345.appspot.com",
  "firebaseMessagingSenderId": "123456789012",
  "firebaseAppId":             "1:123456789012:web:abcdef123456",
  "googleWebClientId":         "123456789012-xxxxxxxx.apps.googleusercontent.com",
  "eas": {
    "projectId": "your-eas-project-id"
  }
}
```

To find `googleWebClientId`:
1. Firebase Console → Authentication → Sign-in method → Google
2. Expand the Google entry
3. Copy the **"Web client ID"** shown there

---

## PHASE 3 — Android Device Setup

### Step 13: Enable Developer Mode on Your Phone

1. Open **Settings**
2. Tap **About phone**
3. Tap **Build number** exactly **7 times** rapidly
4. You'll see *"You are now a developer!"*
5. Go back → **Developer options**
6. Turn on **USB debugging**

---

### Step 14: Connect Your Phone to the Computer

1. Plug in via USB cable
2. Tap **"Allow USB debugging"** on the phone when prompted
3. Confirm the connection:

```
npx expo run:android --device
```

Your phone should appear in the list.

---

### Step 15: Get Your SHA-1 Fingerprint for Google Sign-In

This is required for Google login to work on Android.

First run prebuild to generate the android/ folder:
```
npx expo prebuild --clean
```

Then get the fingerprint:
```
cd android
./gradlew signingReport        (Mac / Linux)
gradlew signingReport          (Windows)
cd ..
```

Look for the **debug** variant in the output:
```
Variant: debug
Config: debug
SHA1: AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD
```

Copy the SHA1 value, then:
1. Firebase Console → Project Settings → Your Android app
2. Scroll to **"SHA certificate fingerprints"**
3. Click **"Add fingerprint"** → paste → Save

---

### Step 16: Place the Native Config Files

```
# google-services.json goes into android/app/
cp google-services.json android/app/google-services.json        (Mac / Linux)
copy google-services.json android\app\google-services.json      (Windows)

# GoogleService-Info.plist goes into ios/GestureSpeak/  (iOS only)
cp GoogleService-Info.plist ios/GestureSpeak/GoogleService-Info.plist
```

> After adding the SHA-1 in Step 15, always re-download `google-services.json`
> from Firebase — the old version does not include the fingerprint.

---

## PHASE 4 — Build & Run

### Step 17: Generate Native Projects

If you haven't already (from Step 15):
```
npx expo prebuild --clean
```

This creates the `android/` and `ios/` folders. If asked for an Apple Team ID and you are not building for iOS, press Enter to skip.

---

### Step 18: Run on Android

```
npx expo run:android
```

The first compile takes **5–10 minutes**. The app will install and launch on your phone automatically. Subsequent runs take under a minute.

If the device is not found automatically:
```
npx expo run:android --device
```
Select your phone from the list.

---

### Step 19: Run on iOS (macOS only)

```
npx expo run:ios --device
```

Requires Xcode 15+. First compile takes **10–15 minutes**.

If prompted for a signing team, open the workspace and set it in Xcode:
```
open ios/GestureSpeak.xcworkspace
```
Go to the project target → **Signing & Capabilities** → select your Apple ID team.

---

## PHASE 5 — Adding New Default Gestures (Developer Workflow)

This project ships 42 default gestures usable by every user. There are two ways to add more.

### Method A — Use the Admin Recorder (Recommended)

The Admin Recorder is a built-in developer tool that records real camera poses and generates copy-paste source code.

**How to access it:**
1. Launch the app and log in
2. Go to the **Settings** tab
3. Tap the **version number** (`GestureSpeak v1.0.0`) exactly **5 times**
4. The Admin Recorder screen opens

**How to record a new gesture:**
1. **Name it** — enter the English label, Hindi label, category, emoji, and description
2. **Record** — tap Capture while holding the hand pose; repeat 10–15 times from slightly different angles. The consistency score tells you how stable the samples are — aim for 80%+
3. **Export** — tap "Generate Code" to produce a ready-to-paste JS object, then tap "Copy to Clipboard"

**How to ship it to all users:**
1. Open `src/data/communityGestures.js`
2. Find the appropriate category array (e.g. `DAILY_GESTURES`, `EMERGENCY_GESTURES`)
3. Paste the copied code before the closing `]` of that array
4. Rebuild the app — every user gets the gesture automatically on the next install or update

---

### Method B — Write It Manually

Add a new entry directly to `src/data/communityGestures.js` following this exact template:

```javascript
{
  gesture_id:    'default_UNIQUEID',      // must be globally unique, start with "default_"
  label:         'Your Label',            // English name shown in the app
  emoji:         '✋',                    // any single emoji
  type:          'default',               // MUST be 'default' — prevents user deletion
  category:      'daily',                 // numbers | emergency | daily | emotions | directions
  hindi_label:   'हिंदी लेबल',           // Hindi translation
  description:   'Describe the pose',     // brief text description
  landmark_data: lm([
    // 21 rows × [x, y, z] — wrist at origin, palm-scale = 1.0
    // Index 0 = WRIST (always [0.50, y, 0.00] approximately)
    [0.50, 0.84, 0.00],   // WRIST
    // Thumb (indices 1–4):
    [0.52, 0.74, 0.02], [0.54, 0.70, 0.03], [0.55, 0.74, 0.04], [0.55, 0.78, 0.04],
    // Index finger (indices 5–8):
    [0.54, 0.64, 0.00], [0.56, 0.50, 0.00], [0.57, 0.38, 0.00], [0.57, 0.27, 0.00],
    // Middle finger (indices 9–12):
    [0.50, 0.62, 0.00], [0.50, 0.47, 0.00], [0.50, 0.36, 0.00], [0.50, 0.26, 0.00],
    // Ring finger (indices 13–16):
    [0.46, 0.63, 0.00], [0.45, 0.49, 0.00], [0.45, 0.38, 0.00], [0.45, 0.28, 0.00],
    // Pinky (indices 17–20):
    [0.41, 0.65, 0.00], [0.40, 0.52, 0.00], [0.40, 0.42, 0.00], [0.40, 0.34, 0.00],
  ]),
  usage_count: 0,
},
```

**Coordinate system:**
- `x`: 0.0 = left edge, 1.0 = right edge of camera frame
- `y`: 0.0 = top, 1.0 = bottom (so fingers pointing up have small y values)
- `z`: depth — use 0.00 for all points when writing manually
- The engine normalizes all landmarks relative to the wrist before matching, so absolute values only need to be roughly correct

**Tips for writing landmark data manually:**
- Copy the closest existing gesture from `communityGestures.js` as a starting point
- For a finger that is **extended upward**: tip y ≈ 0.25–0.35, pip y ≈ 0.40–0.50
- For a finger that is **curled**: tip y ≈ 0.70–0.80, close to wrist y
- The engine uses a **cosine + weighted Euclidean hybrid** — fingertip positions (indices 4,8,12,16,20) are weighted 3× so focus on getting those right

---

### Method C — Rule-Based (No Landmarks Needed)

For gestures that are purely about which fingers are extended, add a rule to `src/engine/ruleBasedRecognizer.js`. Rules run before landmark matching and work for every user regardless of hand size.

```javascript
// Add inside the RULES array in ruleBasedRecognizer.js
function ruleMyGesture(lm) {
  const s = getFingerStates(lm);
  // s = [thumb, index, middle, ring, pinky] — true = extended, false = curled
  if (!s[0] && s[1] && s[2] && !s[3] && !s[4]) {
    // Example: only index + middle extended
    return {
      label:       'My Gesture',
      hindi_label: 'मेरा इशारा',
      emoji:       '✌️',
      confidence:  88,   // 0–100
    };
  }
  return null;
},
```

Available helpers inside rules:
- `getFingerStates(lm)` → `[bool × 5]`
- `isExtended(lm, tipIdx, pipIdx)` → bool
- `isCurled(lm, tipIdx, pipIdx)` → bool
- `isThumbExtended(lm)` → bool
- `areTouching(lm, tipA, tipB, threshold)` → bool
- `dist(lm, indexA, indexB)` → number

---

## PHASE 6 — Common Errors & Fixes

### Error: "SDK location not found"
```
echo "sdk.dir=/Users/yourname/Library/Android/sdk" > android/local.properties
```
Find your exact SDK path in Android Studio → SDK Manager → copy the path shown at the top.

---

### Error: "Could not resolve react-native-webview"
```
npm install react-native-webview@13.8.6
npx expo prebuild --clean
```

---

### Error: "Could not resolve expo-clipboard"
```
npm install expo-clipboard@~6.0.0
npx expo prebuild --clean
```
expo-clipboard is used by the Admin Recorder screen to copy generated gesture code.

---

### Error: "Metro bundler: Unable to resolve module"
```
npx expo start --clear
```
If it persists, also delete node_modules and reinstall:
```
rm -rf node_modules
npm install
npx expo start --clear
```

---

### Error: "Google Sign-In failed"
1. Make sure the SHA-1 fingerprint is added to Firebase (Step 15)
2. Re-download `google-services.json` after adding the SHA-1
3. Replace `android/app/google-services.json` with the new download
4. Rebuild: `npx expo run:android`

---

### Error: "Camera permission denied"
On Android: Settings → Apps → GestureSpeak → Permissions → Camera → Allow

On iOS: Settings → Privacy & Security → Camera → GestureSpeak → Allow

---

### Error: "Reanimated: createAnimatedComponent"
Make sure `babel.config.js` has the reanimated plugin as the **last** entry:
```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```
Then clear the cache:
```
npx expo start --clear
```

---

### Error: "Firebase: API key not valid"
Open `app.json` and verify every value in the `"extra"` block exactly matches what the Firebase Console shows. Common mistakes: extra spaces, swapped `messagingSenderId` and `appId`, or copying from the wrong Firebase app.

---

### Error: "MediaPipe: Failed to load"
The LandmarkDetector loads MediaPipe from a CDN. The device must have internet access on first load. After that, the WebView caches the scripts. If detection never starts, check that `android/app/src/main/AndroidManifest.xml` has internet permission (added automatically by `expo-build-properties` in `app.json`).

---

### Error: "Admin Recorder clipboard does not work"
Make sure `expo-clipboard` is installed:
```
npm install expo-clipboard@~6.0.0
npx expo prebuild --clean
npx expo run:android
```

---

## PHASE 7 — Production Build

### Step 20: Login to Expo
```
eas login
```

---

### Step 21: Configure EAS Project ID
```
eas build:configure
```
Copy the project ID it prints and paste it into `app.json`:
```json
"eas": {
  "projectId": "the-uuid-shown-in-terminal"
}
```

---

### Step 22: Build Android APK (for direct install / testing)
```
eas build --platform android --profile preview
```
Builds in the cloud in ~10–15 minutes. Download the `.apk` and install it on any Android device.

---

### Step 23: Build Android Bundle (for Play Store)
```
eas build --platform android --profile production
```

---

### Step 24: Build for iOS App Store (macOS + Apple Developer account required)
```
eas build --platform ios --profile production
```

---

## Quick Reference Card

| Task | Command |
|------|---------|
| Install dependencies | `npm install` |
| Generate android/ and ios/ | `npx expo prebuild --clean` |
| Run on Android device | `npx expo run:android` |
| Run on iOS device | `npx expo run:ios --device` |
| Start Metro only (Expo Go) | `npx expo start` |
| Clear Metro cache | `npx expo start --clear` |
| Check environment health | `npx expo doctor` |
| Auto-fix version mismatches | `npx expo install --fix` |
| Build Android APK (test) | `eas build --platform android --profile preview` |
| Build Android AAB (store) | `eas build --platform android --profile production` |
| Build iOS (store) | `eas build --platform ios --profile production` |
| View Android logs | `npx react-native log-android` |
| View iOS logs | `npx react-native log-ios` |
| Add new default gesture | Edit `src/data/communityGestures.js` or use Admin Recorder |
| Add new rule-based gesture | Edit `src/engine/ruleBasedRecognizer.js` → RULES array |

---

## App Flow After Launch

```
FIRST LAUNCH
  Splash Screen (2 sec animated logo)
    └─→ Onboarding (4 slides — shown once only)
          └─→ Login / Sign Up
                └─→ Home Dashboard

RETURNING USER
  Splash Screen (2 sec)
    └─→ Home Dashboard (directly)

MAIN FEATURE
  Bottom tab → Camera (centre button)
    └─→ Point hand at camera
          ├─→ Rule-based recognizer checks finger states first (instant)
          └─→ Landmark matcher checks against 42 built-in + custom gestures
                └─→ Best match shown as overlay
                      ├─→ Spoken aloud (English or Hindi)
                      └─→ Haptic feedback

ADDING A CUSTOM GESTURE
  Gestures tab → + button → AddGestureScreen
    ├─→ Step 1: Name, emoji, Hindi label
    ├─→ Step 2: Live camera — Capture pose 5 times
    └─→ Step 3: Save → appears in library instantly

ADDING A DEFAULT GESTURE (developer)
  Settings tab → tap version 5 times → Admin Recorder
    ├─→ Fill in label, category, emoji
    ├─→ Capture 10–15 samples from camera
    └─→ Generate Code → Copy → paste into communityGestures.js → rebuild
```
