// src/components/LandmarkDetector.js
// ─────────────────────────────────────────────────────────────
// MediaPipe Hands integration via a hidden WebView.
//
// Architecture:
//  • expo-camera (CameraView) renders the live camera in the parent screen.
//  • This WebView loads MediaPipe Hands JS and waits for frames.
//  • The parent screen captures frames from expo-camera and sends them
//    to the WebView via injectedJavaScript / postMessage.
//  • Detected landmarks are posted back to RN via window.ReactNativeWebView.postMessage.
//
// WHY no getUserMedia in the WebView:
//  Android WebViews loaded from an inline HTML string (source={{ html: ... }})
//  run under a file:// / about:blank origin, which is NOT a secure context.
//  getUserMedia requires a secure context (HTTPS or localhost) and is therefore
//  always undefined in this situation — causing the "getUserMedia not available"
//  error. The solution is to let expo-camera own the camera and feed frames
//  to MediaPipe ourselves.
// ─────────────────────────────────────────────────────────────
import React, { useRef, useCallback, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

// ── MediaPipe HTML ────────────────────────────────────────────
// The WebView only does ML inference. It exposes processFrame(dataUrl)
// which accepts a JPEG/PNG data-URL and runs MediaPipe Hands on it.
const MEDIAPIPE_HTML = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background:#000; overflow:hidden; }
  canvas { display:none; }
</style>
</head>
<body>
<canvas id="canvas"></canvas>
<script>
const HANDS_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.min.js';

function postMsg(data) {
  if (window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify(data));
  }
}

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

let hands = null;
let isProcessing = false;
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Called by React Native with a base64 image data URL
window.processFrame = async function(dataUrl) {
  if (!hands || isProcessing) return;
  isProcessing = true;
  try {
    const img = new Image();
    img.onload = async () => {
      canvas.width  = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      await hands.send({ image: canvas });
      isProcessing = false;
    };
    img.onerror = () => { isProcessing = false; };
    img.src = dataUrl;
  } catch(e) {
    isProcessing = false;
    postMsg({ type: 'error', message: 'processFrame error: ' + e.message });
  }
};

async function init() {
  try {
    await loadScript(HANDS_CDN);

    hands = new Hands({ locateFile: (f) =>
      'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/' + f
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.5,
    });

    hands.onResults((results) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        postMsg({ type: 'landmarks', data: results.multiHandLandmarks[0] });
      } else {
        postMsg({ type: 'no_hand' });
      }
    });

    await hands.initialize();
    postMsg({ type: 'ready' });

  } catch(e) {
    postMsg({ type: 'error', message: 'MediaPipe init failed: ' + e.message });
  }
}

init();
</script>
</body>
</html>`;

// ── Simulation mode landmarks ─────────────────────────────────
function generateSimulatedLandmarks() {
  const base = [
    [0.50, 0.85, 0.00],
    [0.48, 0.72, 0.02], [0.44, 0.60, 0.03], [0.42, 0.50, 0.03], [0.41, 0.40, 0.03],
    [0.52, 0.62, 0.00], [0.53, 0.48, 0.00], [0.54, 0.37, 0.00], [0.54, 0.28, 0.00],
    [0.50, 0.60, 0.00], [0.50, 0.46, 0.00], [0.50, 0.35, 0.00], [0.50, 0.25, 0.00],
    [0.46, 0.62, 0.00], [0.45, 0.48, 0.00], [0.45, 0.37, 0.00], [0.45, 0.28, 0.00],
    [0.41, 0.65, 0.00], [0.40, 0.52, 0.00], [0.40, 0.42, 0.00], [0.40, 0.34, 0.00],
  ];
  return base.map(([x, y, z]) => ({
    x: x + (Math.random() - 0.5) * 0.015,
    y: y + (Math.random() - 0.5) * 0.015,
    z,
  }));
}

// ── Component ─────────────────────────────────────────────────
// Props:
//   onLandmarks(landmarks|null)  – called with 21-point array or null
//   active (bool)                – pause processing when false
//   simulationMode (bool)        – use synthetic data (no camera needed)
//   cameraRef (ref)              – ref to expo-camera's CameraView (optional,
//                                  used to capture frames for MediaPipe)
export default function LandmarkDetector({
  onLandmarks,
  active = true,
  simulationMode = false,
  cameraRef = null,
}) {
  const webviewRef = useRef(null);
  const simTimerRef = useRef(null);
  const frameLoopRef = useRef(null);
  const webviewReadyRef = useRef(false);

  // ── Simulation mode ─────────────────────────────────────────
  useEffect(() => {
    if (!simulationMode) return;
    if (!active) { clearInterval(simTimerRef.current); return; }
    simTimerRef.current = setInterval(() => {
      onLandmarks?.(generateSimulatedLandmarks());
    }, 100);
    return () => clearInterval(simTimerRef.current);
  }, [simulationMode, active, onLandmarks]);

  // ── Frame capture loop ───────────────────────────────────────
  // When cameraRef is provided, capture a JPEG frame every ~200ms and
  // inject it into the WebView for MediaPipe to process.
  useEffect(() => {
    if (simulationMode || !active || !cameraRef) return;

    const captureLoop = async () => {
      if (!webviewReadyRef.current || !webviewRef.current) return;
      try {
        if (cameraRef.current && typeof cameraRef.current.takePictureAsync === 'function') {
          const photo = await cameraRef.current.takePictureAsync({
            base64: true,
            quality: 0.3,       // low quality is fine for ML
            skipProcessing: true,
            exif: false,
          });
          if (photo?.base64 && webviewRef.current) {
            const dataUrl = `data:image/jpeg;base64,${photo.base64}`;
            // Inject frame into the WebView
            webviewRef.current.injectJavaScript(
              `window.processFrame(${JSON.stringify(dataUrl)}); true;`
            );
          }
        }
      } catch (_) {
        // Silently ignore frame capture errors (camera may not be ready yet)
      }
    };

    frameLoopRef.current = setInterval(captureLoop, 200);
    return () => clearInterval(frameLoopRef.current);
  }, [simulationMode, active, cameraRef]);

  // ── WebView message handler ──────────────────────────────────
  const handleMessage = useCallback((event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      switch (msg.type) {
        case 'ready':
          webviewReadyRef.current = true;
          console.log('LandmarkDetector: MediaPipe ready');
          break;
        case 'landmarks':
          if (active) onLandmarks?.(msg.data);
          break;
        case 'no_hand':
          onLandmarks?.(null);
          break;
        case 'error':
          console.warn('LandmarkDetector error:', msg.message);
          break;
        default:
          break;
      }
    } catch (_) { }
  }, [onLandmarks, active]);

  if (simulationMode) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      <WebView
        ref={webviewRef}
        source={{ html: MEDIAPIPE_HTML }}
        style={styles.webview}
        onMessage={handleMessage}
        // No camera inside WebView — no permission handler needed
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={['*']}
        mixedContentMode="always"
        allowFileAccess={true}
        allowFileAccessFromFileURLs={true}
        allowUniversalAccessFromFileURLs={true}
        androidLayerType="hardware"
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0, left: 0,
    width: '100%',
    height: '100%',
    opacity: 0,           // fully hidden — expo-camera shows the real preview
    pointerEvents: 'none',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});