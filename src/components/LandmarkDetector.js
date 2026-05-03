// src/components/LandmarkDetector.js
// ─────────────────────────────────────────────────────────────
// MediaPipe Hands + Camera integration via a hidden/visible WebView.
//
// Architecture (v3 - Zero native code capture):
//  • Android blocks getUserMedia in local WebViews by default (needs secure context).
//  • We trick it by setting baseUrl: 'https://localhost'.
//  • The WebView uses its own <video> tag and getUserMedia to stream 60fps
//    directly into MediaPipe. 
//  • No more expo-camera! No more takePictureAsync shutter sounds!
// ─────────────────────────────────────────────────────────────
import React, { useRef, useCallback, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { Sentry } from '../utils/sentry';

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
  video { width: 100vw; height: 100vh; object-fit: cover; transform: scaleX(-1); }
</style>
</head>
<body>
<video id="video" autoplay playsinline muted></video>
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
const video = document.getElementById('video');
let isProcessing = false;

async function startCamera(facingMode) {
  try {
    if (video.srcObject) {
      video.srcObject.getTracks().forEach(track => track.stop());
      video.srcObject = null;
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: facingMode, width: { ideal: 640 }, height: { ideal: 480 } }
    });
    video.srcObject = stream;
    return new Promise(resolve => {
      video.onloadedmetadata = () => {
        video.play();
        resolve();
      };
    });
  } catch(e) {
    postMsg({ type: 'error', message: 'Camera error: ' + e.message });
  }
}

async function processVideo() {
  if (!hands || video.readyState < 2) {
    requestAnimationFrame(processVideo);
    return;
  }
  
  if (window.isActive) {
    await hands.send({ image: video });
  }
  requestAnimationFrame(processVideo);
}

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

window.isActive = true;

// React Native sends messages via injectedJavaScript postMessage to window
window.addEventListener('message', async (e) => {
  try {
    const msg = JSON.parse(e.data);
    if (msg.type === 'start_camera') {
      video.style.transform = msg.facing === 'back' ? 'scaleX(1)' : 'scaleX(-1)';
      await startCamera(msg.facing === 'back' ? 'environment' : 'user');
      processVideo();
    } else if (msg.type === 'set_active') {
      window.isActive = msg.active;
    }
  } catch(err) {}
});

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
//   facing ('front'|'back')      – which camera to use
export default function LandmarkDetector({
  onLandmarks,
  active = true,
  simulationMode = false,
  facing = 'front',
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

  // ── Start Camera when ready or facing changes ───────────────
  useEffect(() => {
    if (simulationMode || !webviewReadyRef.current || !webviewRef.current) return;
    
    const msg = JSON.stringify({ type: 'start_camera', facing });
    webviewRef.current.injectJavaScript(`window.postMessage('${msg}', '*'); true;`);
  }, [simulationMode, facing, webviewReadyRef.current]);

  // ── Sync active state ─────────────────────────────────────────
  useEffect(() => {
    if (simulationMode || !webviewReadyRef.current || !webviewRef.current) return;
    const msg = JSON.stringify({ type: 'set_active', active });
    webviewRef.current.injectJavaScript(`window.postMessage('${msg}', '*'); true;`);
  }, [active, simulationMode, webviewReadyRef.current]);

  // ── WebView message handler ──────────────────────────────────
  const handleMessage = useCallback((event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      switch (msg.type) {
        case 'ready':
          webviewReadyRef.current = true;
          console.log('LandmarkDetector: MediaPipe ready');
          Sentry.addBreadcrumb({
            category: 'webview',
            message: 'MediaPipe Hands loaded successfully',
            level: 'info',
          });
          // Start the camera as soon as it's ready
          if (!simulationMode && webviewRef.current) {
            const msg = JSON.stringify({ type: 'start_camera', facing });
            webviewRef.current.injectJavaScript(`window.postMessage('${msg}', '*'); true;`);
          }
          break;
        case 'landmarks':
          if (active) onLandmarks?.(msg.data);
          break;
        case 'no_hand':
          onLandmarks?.(null);
          break;
        case 'error':
          console.warn('LandmarkDetector error:', msg.message);
          Sentry.addBreadcrumb({
            category: 'webview',
            message: 'MediaPipe WebView error',
            level: 'error',
            data: { error: msg.message },
          });
          break;
        default:
          break;
      }
    } catch (_) { }
  }, [onLandmarks, active]);

  if (simulationMode) return null;

  return (
    <View style={styles.container}>
      <WebView
        ref={webviewRef}
        // The magical baseUrl that makes Android allow getUserMedia
        source={{ html: MEDIAPIPE_HTML, baseUrl: 'https://localhost' }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={['*']}
        mixedContentMode="always"
        allowFileAccess={true}
        allowFileAccessFromFileURLs={true}
        allowUniversalAccessFromFileURLs={true}
        // Required for getUserMedia permissions
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject, // Fills the parent exactly like expo-camera did
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});