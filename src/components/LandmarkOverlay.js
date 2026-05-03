// src/components/LandmarkOverlay.js
// ─────────────────────────────────────────────────────────────
// Draws the MediaPipe hand skeleton on top of the camera
// preview using react-native-svg — no canvas needed.
//
// Props:
//   landmarks  — array of 21 { x, y, z } (normalized 0–1)
//   width      — container width
//   height     — container height
//   color      — stroke color (default: cyan)
//   mirrored   — flip x for front camera (default: true)
// ─────────────────────────────────────────────────────────────
import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Line, G } from 'react-native-svg';
import { Colors } from '../styles/theme';

// MediaPipe hand skeleton connection pairs
const CONNECTIONS = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle
  [0, 9], [9, 10], [10, 11], [11, 12],
  // Ring
  [0, 13], [13, 14], [14, 15], [15, 16],
  // Pinky
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Palm arch
  [5, 9], [9, 13], [13, 17],
];

// Finger tip indices get larger dots
const TIP_INDICES    = new Set([4, 8, 12, 16, 20]);
const WRIST_INDEX    = 0;

export default function LandmarkOverlay({
  landmarks,
  width     = 400,
  height    = 600,
  color     = Colors.primary,
  mirrored  = true,
}) {
  const pts = useMemo(() => {
    if (!landmarks || landmarks.length !== 21) return null;
    return landmarks.map((lm) => ({
      x: mirrored ? (1 - lm.x) * width : lm.x * width,
      y: lm.y * height,
    }));
  }, [landmarks, width, height, mirrored]);

  if (!pts) return null;

  return (
    <Svg
      style={StyleSheet.absoluteFill}
      width={width}
      height={height}
      pointerEvents="none"
    >
      {/* ── Bones (connections) ── */}
      <G opacity={0.85}>
        {CONNECTIONS.map(([a, b], i) => (
          <Line
            key={i}
            x1={pts[a].x} y1={pts[a].y}
            x2={pts[b].x} y2={pts[b].y}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        ))}
      </G>

      {/* ── Joints (points) ── */}
      {pts.map((pt, i) => {
        const r = i === WRIST_INDEX ? 7 : TIP_INDICES.has(i) ? 6 : 4;
        return (
          <Circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={r}
            fill={i === WRIST_INDEX ? Colors.error : color}
            opacity={0.9}
          />
        );
      })}

      {/* ── Glow rings on finger tips ── */}
      {[...TIP_INDICES].map((i) => (
        <Circle
          key={`glow-${i}`}
          cx={pts[i].x}
          cy={pts[i].y}
          r={12}
          fill="none"
          stroke={color}
          strokeWidth={1}
          opacity={0.3}
        />
      ))}
    </Svg>
  );
}
