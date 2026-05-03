# 🤟 GestureSpeak — Production-Ready Hand Gesture App

A complete React Native (Expo) app that detects hand gestures in real-time, converts them to text, and speaks them aloud in **English** and **Hindi**.

---

## 📁 Complete File Structure

```
GestureSpeak/
├── App.js                               ← Entry: providers + ErrorBoundary
├── app.json                             ← Expo config (camera, speech, Firebase)
├── babel.config.js                      ← Babel + Reanimated plugin
├── eas.json                             ← EAS Build profiles (dev/preview/prod)
├── package.json                         ← All dependencies
├── tsconfig.json                        ← TypeScript + path aliases
├── setup.sh                             ← One-shot install script
├── .gitignore
│
└── src/
    ├── screens/                         ── 10 screens
    │   ├── SplashScreen.js              ← Animated logo intro
    │   ├── OnboardingScreen.js          ← 4-step first-run tutorial
    │   ├── LoginScreen.js               ← Email + Google sign-in
    │   ├── SignupScreen.js              ← Account creation + strength meter
    │   ├── ForgotPasswordScreen.js      ← Firebase password reset
    │   ├── HomeScreen.js                ← Rich dashboard + stats
    │   ├── CameraScreen.js              ★ Live gesture detection (main feature)
    │   ├── GestureListScreen.js         ← Search + sort + filter library
    │   ├── GestureDetailScreen.js       ← Stats, live test, edit/delete
    │   ├── AddGestureScreen.js          ← 3-step gesture recording wizard
    │   ├── EditGestureScreen.js         ← Edit label + emoji
    │   └── SettingsScreen.js            ← Language, TTS, confidence, account
    │
    ├── components/                      ── 7 components
    │   ├── UI.js                        ← Design system (Button, Input, Card…)
    │   ├── LandmarkDetector.js          ← MediaPipe Hands WebView bridge
    │   ├── LandmarkOverlay.js           ← SVG hand skeleton on camera
    │   ├── ConfidenceMeter.js           ← Animated arc confidence gauge
    │   ├── GestureCard.js               ← Pressable gesture tile
    │   └── ErrorBoundary.js             ← React error boundary
    │
    ├── navigation/                      ── 3 navigators
    │   ├── RootNavigator.js             ← Auth + onboarding gate
    │   ├── AuthNavigator.js             ← Splash → Login / Signup / ForgotPW
    │   └── AppNavigator.js              ← Bottom tabs + gesture stack
    │
    ├── context/                         ── 2 context providers
    │   ├── AuthContext.js               ← Firebase auth state + signIn/signUp
    │   └── GestureContext.js            ← Gesture CRUD + prefs + usage counts
    │
    ├── hooks/                           ── 6 custom hooks
    │   ├── useGestureDetection.js       ← Debounced detection pipeline
    │   ├── useTTS.js                    ← Text-to-speech (EN + HI)
    │   ├── useHaptics.js                ← Tactile feedback abstraction
    │   ├── useOnboarding.js             ← First-run state + completion
    │   ├── useSessionCount.js           ← Lifetime session counter
    │   └── useHaptics.js
    │
    ├── engine/
    │   └── gestureEngine.js             ← Core matching algorithm
    │
    ├── data/
    │   └── defaultGestures.js           ← 8 built-in gestures with landmarks
    │
    ├── styles/
    │   └── theme.js                     ← Colors, typography, spacing, shadows
    │
    └── utils/
        ├── firebase.js                  ← Firebase init + auth export
        └── storage.js                   ← Typed AsyncStorage wrapper
```

---

## 🚀 Quick Start

```bash
# 1. Clone or copy this project into a directory
cd GestureSpeak

# 2. Auto-install everything
bash setup.sh

# 3. Add Firebase config to app.json → extra (see below)

# 4. Run on device
npx expo run:android   # physical Android (recommended)
npx expo run:ios       # macOS + Xcode
npx expo start         # Expo Go (limited camera support)
```

---

## 🔧 Firebase Setup (Required)

1. Go to [Firebase Console](https://console.firebase.google.com) → Create project
2. Enable **Authentication** → Sign-in methods → Email/Password ✅ + Google ✅
3. Project Settings → Add **Android app** (package: `com.gesturespeak.app`)
4. Project Settings → Add **iOS app** (bundle: `com.gesturespeak.app`)
5. Copy config values into `app.json`:

```json
"extra": {
  "firebaseApiKey":            "AIzaSy...",
  "firebaseAuthDomain":        "your-project.firebaseapp.com",
  "firebaseProjectId":         "your-project-id",
  "firebaseStorageBucket":     "your-project.appspot.com",
  "firebaseMessagingSenderId": "123456789",
  "firebaseAppId":             "1:123:web:abc",
  "googleWebClientId":         "123-abc.apps.googleusercontent.com"
}
```

### Android Google Sign-In
```bash
# Get SHA-1 fingerprint
cd android && ./gradlew signingReport

# Add SHA-1 in Firebase Console → Project Settings → Android App
# Download google-services.json → place at android/app/google-services.json
```

---

## 🧠 Detection Pipeline

```
Camera Frame (expo-camera)
    │
    ▼
LandmarkDetector.js
  └─ Hidden WebView running MediaPipe Hands JS (CDN)
  └─ postMessage → React Native: 21 keypoints [{x,y,z}]
    │
    ▼
useGestureDetection hook
  └─ normalizeLandmarks()    ← re-root at wrist, scale by palm
  └─ landmarksToVector()     ← 63-float array
  └─ computeSimilarity()     ← cosine (60%) + weighted Euclidean (40%)
  └─ auto-learning boost     ← usage_count increases priority
  └─ debounce (750ms)        ← no duplicate fires
    │
    ▼
Best match + confidence (0–100%)
    │
    ├─→ Text overlay (label + emoji + hindi)
    ├─→ Confidence bar + badge
    ├─→ useTTS.speakDetection()  ← expo-speech (EN/HI)
    └─→ useHaptics.medium()      ← expo-haptics
```

---

## 🎯 Default Gestures (8 built-in)

| Emoji | English     | Hindi                        | ID                    |
|-------|-------------|------------------------------|-----------------------|
| 👍    | Yes         | हाँ                          | default_yes           |
| 👎    | No          | नहीं                         | default_no            |
| ✋    | Stop        | रुको                         | default_stop          |
| ✊    | Help        | मदद                          | default_help          |
| 🙏    | Thank You   | धन्यवाद                      | default_thankyou      |
| 👌    | OK          | ठीक है                       | default_ok            |
| 👋    | Hello       | नमस्ते                       | default_hello         |
| 🤟    | I Love You  | मैं तुमसे प्यार करता हूँ    | default_iloveyou      |

Default gestures are **read-only** (cannot be deleted or edited by users).

---

## ⚙️ Key Settings

| Setting             | Default | Effect                                  |
|---------------------|---------|-----------------------------------------|
| Language            | English | TTS output language (EN / HI)           |
| TTS Enabled         | ✅ ON   | Speak detections aloud                  |
| Auto-Speak          | ✅ ON   | Fire TTS immediately on detection       |
| Haptic Feedback     | ✅ ON   | Vibrate on match                        |
| Min. Confidence     | 60%     | Suppress detections below this score    |

---

## 🏗️ Architecture Decisions

### Why AsyncStorage (not Firestore)?
- Fully offline — gestures work without internet
- Zero latency — no network round-trip before detection
- Simple — no Firestore setup, rules, or billing

### Why WebView for MediaPipe?
- MediaPipe Hands has no native React Native module
- The JS SDK runs well inside a WebView at 30–60fps
- `postMessage` bridge adds only ~1ms overhead per frame

### Why cosine + Euclidean hybrid?
- Cosine measures *shape* (rotation-invariant)
- Euclidean with tip weighting catches *finger extension* differences
- 60/40 blend gives the best accuracy on casual gesture recordings

---

## 📦 Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli && eas login

# Android APK (internal testing)
eas build --platform android --profile preview

# Android AAB (Play Store)
eas build --platform android --profile production

# iOS (App Store)
eas build --platform ios --profile production

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

---

## 🔒 Security Notes

- **Firebase API keys** in `app.json` are safe for mobile apps (they're public by design)
- Enable **Firebase App Check** in production to prevent API abuse
- AsyncStorage is **unencrypted** — do not store medical or sensitive labels
- Add `google-services.json` and `GoogleService-Info.plist` to `.gitignore` ✅

---

## 🛠️ Development Tips

### Test UI without a physical device
```jsx
// In CameraScreen.js, swap to simulation mode:
<LandmarkDetector
  onLandmarks={handleLandmarks}
  simulationMode={true}   // generates fake 21-point arrays
  active
/>
```

### Add a new default gesture
Edit `src/data/defaultGestures.js`, follow the existing pattern. Each gesture needs a 63-element `landmark_data` array (21 points × [x, y, z], normalized to wrist origin, palm-scale 1.0).

### Tune matching sensitivity
In `gestureEngine.js`:
- Raise `threshold` (default `0.60`) → fewer false positives
- Lower `threshold` → more sensitive but more mismatches
- Raise `usageBoostMax` → faster auto-learning convergence

### Multi-hand support
Currently detects one hand (`maxNumHands: 1` in MediaPipe config).
Change to `2` in `LandmarkDetector.js` and update the engine to process both hands.

---

## 📝 License

MIT © 2024 GestureSpeak — Built with Expo, MediaPipe, Firebase
