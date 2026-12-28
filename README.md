# Smart Crowd Monitoring System

A modern, responsive, control-room web app that monitors crowd density across venue zones (Entrance, Main Hall, Food Court, Exit) using on-device AI person detection and alerts authorities before overcrowding becomes dangerous.

## Features

- **Home:** Project overview, problem statement, workflow (`Camera → AI Detection → Density Analysis → Alert`), and key features.
- **Dashboard:** KPI cards, color-coded zone cards (green `<60%`, yellow `60–85%`, red `>85%`), interactive SVG venue map, and live Recharts line chart.
- **Live Detection:** Browser-based person detection using **TensorFlow.js + COCO-SSD** via webcam or local video upload (feeds into the **Entrance** zone).
- **Alerts:** Real-time pop-up warning, Web Audio chime, alert history, filters, and acknowledge controls.
- **Settings:** Customizable capacity and warning/alert thresholds per zone, audio toggle, and simulation speed.
- **About:** Project objective, privacy commitments, technologies used, and team member placeholders.

## Privacy by Design

- No camera footage or uploaded videos are stored or sent to any server.
- No face recognition or identity tracking is used—only anonymous `person` bounding-box counts.

## Tech Stack

- React + Vite + Tailwind CSS
- Recharts
- TensorFlow.js (`@tensorflow/tfjs` + `@tensorflow-models/coco-ssd`)
- Lucide React icons & Web Audio API

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Backend Integration

All zone defaults, simulated telemetry, settings persistence, and alert storage live inside `src/services/crowdDataService.js` so a real backend API or WebSocket stream can be connected later without changing the UI.
