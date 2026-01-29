# WebSocket Real-Time Metrics Dashboard

A full-stack real-time monitoring system that collects, aggregates, and visualizes metrics from 32 distributed WebSocket data sources. Built with Node.js, Express, React, TypeScript, and Recharts.

## 📋 Table of Contents

- [System Architecture](#system-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [How It Works](#how-it-works)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

---

## 🏗️ System Architecture

The application follows a **three-tier architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                  │
│              Real-time Dashboard with Live Charts           │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP Polling
                     │ (Every 1-2 seconds)
┌────────────────────▼────────────────────────────────────────┐
│                  BACKEND (Node.js + Express)                │
│                                                             │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │  API Server  │  │  Collector  │  │    Simulator     │   │
│  │  :3000       │  │             │  │   :4001-:4032    │   │
│  └──────────────┘  └─────────────┘  └──────────────────┘   │
│                          ▲                    │             │
│                          │                    │             │
│                    WebSocket Clients      WebSocket         │
│                                          Servers           │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│            DATA SOURCES (WebSocket Streams)                 │
│  32 simulated data sources streaming metrics every 1-10s    │
└─────────────────────────────────────────────────────────────┘
```

### Architecture Components

#### 1. **Data Sources (WebSocket Servers)**
- **32 independent WebSocket servers** running on ports `4001` to `4032`
- Each source simulates a real-world data stream
- Streams include:
  - Message value (0-100)
  - Latency (0-800ms)
  - Connection status
  - Error states (~2% error rate)
  - Random disconnections (~1%)

#### 2. **Collector (WebSocket Client + Aggregator)**
- **Connects to all 32 data sources** as a WebSocket client
- **Collects and aggregates metrics** in real-time
- **Auto-reconnects** when sources disconnect (5s delay)
- **Maintains in-memory state** of all sources
- **Computes alerts** based on latency and error thresholds
- **Tracks time series data** (last 60 minutes in 1-minute buckets)

#### 3. **API Server (Express HTTP Server)**
- Listens on port `3000`
- Provides `/api/metrics` endpoint
- Returns aggregated metrics every request:
  - Active connections count
  - Total messages per minute
  - Average latency
  - Error rate percentage
  - Per-source details
  - Alert flags
  - Time series history

#### 4. **Frontend Dashboard (React + Vite)**
- Runs on port `5173` (dev) or as static build
- Polls `/api/metrics` API every 2 seconds
- Displays:
  - Status grid (connection status per source)
  - Real-time metrics cards (connections, messages, latency, errors)
  - Messages per source bar chart
  - Time series line chart
  - Alert banner
  - Metric cards with visual indicators

---

## ✨ Features

- **Real-Time Monitoring**: Live updates from 32 data sources
- **Auto-Reconnection**: Automatic recovery on connection loss
- **Alert System**: Triggers on high latency or error rates
- **Time Series Tracking**: Historical data for trend analysis
- **Responsive UI**: Mobile-friendly dashboard with Tailwind CSS
- **Type-Safe**: Full TypeScript implementation
- **Error Handling**: Graceful degradation and error recovery
- **Metrics Aggregation**: Per-source and system-wide metrics

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **HTTP Framework**: Express 5.2.1
- **WebSocket**: ws 8.19.0
- **Language**: TypeScript 5.9.3
- **Dev Tools**: Nodemon, ts-node, tsx
- **CORS**: cors 2.8.6

### Frontend
- **Library**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **Language**: TypeScript ~5.9.3
- **Styling**: Tailwind CSS 4.1.18
- **Charts**: Recharts 3.7.0
- **Linting**: ESLint 9.39.1

---

## 📁 Project Structure

```
Websocket/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Entry point - starts all services
│   │   ├── types.ts          # TypeScript type definitions
│   │   ├── api.ts            # Express API server (port 3000)
│   │   ├── collector.ts      # WebSocket client & aggregator
│   │   └── simulator.ts      # WebSocket servers (ports 4001-4032)
│   ├── package.json
│   ├── tsconfig.json
│   ├── nodemon.json          # Auto-reload configuration
│   └── dist/                 # Compiled JavaScript (generated)
│
├── frontend/
│   ├── src/
│   │   ├── main.tsx          # React entry point
│   │   ├── App.tsx           # Main App component
│   │   ├── App.css           # Global styles
│   │   ├── index.css         # Base styles
│   │   ├── types.ts          # Type definitions
│   │   ├── hooks/
│   │   │   └── useMetrics.ts # Custom hook for API polling
│   │   └── components/
│   │       ├── AlertBanner.tsx
│   │       ├── MetricCard.tsx
│   │       ├── SourceBarChart.tsx
│   │       ├── StatusGrid.tsx
│   │       └── TimeSeriesChart.tsx
│   ├── public/               # Static assets
│   ├── index.html            # HTML template
│   ├── package.json
│   ├── vite.config.ts        # Vite configuration
│   ├── tsconfig.json
│   └── dist/                 # Production build (generated)
│
└── README.md                 # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.x or higher
- **npm** 9.x or higher

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Websocket
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

---

## ▶️ Running the Application

### Option 1: Run Backend and Frontend Separately (Recommended for Development)

#### Terminal 1 - Start Backend
```bash
cd backend
npm run dev
```

Expected output:
```
🟢 Source 1 running on ws://localhost:4001
🟢 Source 2 running on ws://localhost:4002
...
🟢 Source 32 running on ws://localhost:4032
🚀 API running on http://localhost:3000
```

#### Terminal 2 - Start Frontend
```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v7.2.4  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

#### Access the Application
Open your browser and navigate to: **http://localhost:5173**

### Option 2: Production Build

#### Build the Frontend
```bash
cd frontend
npm run build
```

This creates an optimized build in `frontend/dist/`

#### Run Backend in Production
```bash
cd backend
npm run build  # If not already compiled
node dist/index.js
```

Serve the frontend build using your preferred static server (Nginx, Apache, etc.) or as part of the backend.

---

## 📡 API Documentation

### GET `/api/metrics`

Returns all current metrics and alerts.

**Response:**
```json
{
  "timestamp": 1704067200000,
  "summary": {
    "activeConnections": 28,
    "totalMessagesPerMinute": 156,
    "avgLatencyMs": 425.3,
    "errorRatePercent": 1.8
  },
  "alerts": {
    "highLatency": false,
    "highErrorRate": false
  },
  "sources": [
    {
      "sourceId": 1,
      "status": "connected",
      "messagesTotal": 1240,
      "messagesPerMinute": 5,
      "avgLatencyMs": 412,
      "errorCount": 24,
      "lastMessageAt": 1704067199500
    },
    ...
  ],
  "timeSeries": [
    {
      "bucketTime": 1704067140000,
      "connections": 30,
      "messagesPerMinute": 158,
      "avgLatencyMs": 420,
      "errorRate": 1.9
    },
    ...
  ]
}
```

**Response Fields:**
- `timestamp`: Current server timestamp (ms)
- `summary.activeConnections`: Number of currently connected sources
- `summary.totalMessagesPerMinute`: Aggregate message rate
- `summary.avgLatencyMs`: Average latency across all sources
- `summary.errorRatePercent`: Percentage of messages with errors
- `alerts`: Boolean flags for system-wide conditions
- `sources`: Array of per-source metrics
- `timeSeries`: Historical data for last 60 minutes (1-minute buckets)

---

## 🔄 How It Works

### 1. **Data Flow**

```
WebSocket Sources (Simulators)
         ↓
    [Message Stream]
    (every 1-10 seconds)
         ↓
    Collector WebSocket Clients
         ↓
    [Aggregate & Store]
         ↓
    In-Memory Metrics State
         ↓
    Express API (/api/metrics)
         ↓
    Frontend React Components
         ↓
    Dashboard Charts & Visualizations
```

### 2. **Metrics Collection Process**

1. **Simulator** generates message every 1-10 seconds:
   ```typescript
   {
     sourceId: 5,
     timestamp: 1704067200000,
     value: 45.3,
     latencyMs: 234,
     isError: false
   }
   ```

2. **Collector** receives message and updates state:
   - Increments message counter
   - Adds to latency sum for average calculation
   - Updates last message timestamp
   - Flags error status if `isError: true`

3. **Every minute**, collector computes:
   - Messages per minute
   - Average latency
   - Error rate
   - Creates time series bucket
   - Evaluates alerts

4. **Frontend** polls every 2 seconds for latest metrics

### 3. **Connection Handling**

```
Source Connection States:
  "connected"   → Actively receiving messages
  "disconnected" → No active connection (auto-reconnecting)
  "error"       → Received error message (recovers automatically)

Auto-Reconnect Logic:
  1. Source disconnects
  2. Status → "disconnected"
  3. Wait 5 seconds (RECONNECT_DELAY_MS)
  4. Attempt new WebSocket connection
  5. Repeat until connected
```

### 4. **Alert Logic**

Alerts trigger based on system-wide thresholds:
- `highLatency`: Average latency > threshold
- `highErrorRate`: Error rate > threshold

(Thresholds configurable in `collector.ts`)

---

## ⚙️ Configuration

### Backend Configuration

Edit `backend/src/collector.ts`:

```typescript
const BASE_PORT = 4000;              // Starting port for sources
const TOTAL_SOURCES = 32;            // Number of data sources
const DISCONNECT_THRESHOLD_MS = 30_000; // Before marking disconnected
const RECONNECT_DELAY_MS = 5_000;    // Reconnection attempt delay
```

### Simulator Behavior

Edit `backend/src/simulator.ts`:

```typescript
// Random disconnection probability (1%)
if (Math.random() < 0.01) { ws.close(); }

// Error message probability (2%)
if (Math.random() < 0.02) { /* send error */ }

// Message interval (1-10 seconds)
const interval = setInterval(sendRandomMessage, 1000 + Math.random() * 9000);
```

### Frontend Configuration

Edit `frontend/src/hooks/useMetrics.ts` for polling interval:

```typescript
const POLL_INTERVAL = 2000; // milliseconds
```

---

## 🐛 Troubleshooting

### Backend won't start

**Error**: `EADDRINUSE: address already in use :::3000`

**Solution**: 
```bash
# Find and kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port (edit api.ts)
```

### WebSocket connection errors

**Problem**: Sources show "disconnected" status

**Check**:
1. Backend is running (`npm run dev`)
2. Check firewall isn't blocking ports 4001-4032
3. Verify no port conflicts

### Frontend shows no data

**Solutions**:
1. Ensure backend is running on `http://localhost:3000`
2. Check browser console for CORS errors
3. Verify network tab shows successful API calls

### High CPU usage

**Causes**: Normal for monitoring 32 concurrent connections

**Optimization**:
- Reduce `TOTAL_SOURCES` in collector.ts
- Increase frontend polling interval
- Reduce time series retention

---

## 📊 Dashboard Components

### Alert Banner
- Displays high latency or error rate warnings
- Automatically hides when conditions normalize

### Metric Cards
- **Active Connections**: Real-time connection count
- **Total Messages/Min**: Aggregate message rate
- **Avg Latency**: Average response time
- **Error Rate**: Percentage of failed messages

### Status Grid
- 8×4 grid showing per-source status
- Green: Connected, Red: Error, Gray: Disconnected
- Click for detailed per-source metrics

### Messages Bar Chart
- Messages per source for last minute
- Color-coded by connection status
- Identifies busy sources

### Time Series Line Chart
- Historical trends (last 60 minutes)
- Tracks 4 metrics over time
- Helps identify patterns

---

 

 
 

**Last Updated**: January 2026
 