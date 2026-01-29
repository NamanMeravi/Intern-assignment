import { WebSocketServer } from "ws";
import { SourceMessage } from "./types";

const BASE_PORT = 4000;
const TOTAL_SOURCES = 32;

export function startSimulator() {
  for (let i = 1; i <= TOTAL_SOURCES; i++) {
    const port = BASE_PORT + i;
    const wss = new WebSocketServer({ port });

    console.log(`🟢 Source ${i} running on ws://localhost:${port}`);

    wss.on("connection", (ws) => {
      const sendRandomMessage = () => {
        // 🔌 Random disconnect (~1%)
        if (Math.random() < 0.01) {
          console.log(`🔴 Source ${i} randomly disconnected`);
          ws.close();
          return;
        }

        // ❌ Error message (~2%)
        if (Math.random() < 0.02) {
          ws.send(
            JSON.stringify({
              sourceId: i,
              timestamp: Date.now(),
              value: 0,
              latencyMs: 0,
              isError: true
            } as SourceMessage)
          );
          return;
        }

        // ✅ Normal message
        ws.send(
          JSON.stringify({
            sourceId: i,
            timestamp: Date.now(),
            value: Math.random() * 100,
            latencyMs: Math.floor(Math.random() * 800),
            isError: false
          } as SourceMessage)
        );
      };

      const interval = setInterval(
        sendRandomMessage,
        1000 + Math.random() * 9000
      );

      ws.on("close", () => clearInterval(interval));
    });
  }
}
