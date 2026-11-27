import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "#05070f",
          color: "#e2e8f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: 5, color: "#00f0ff" }}>CYBERRADAR</div>
        <div style={{ fontSize: 82, fontWeight: 800, marginTop: 16 }}>Live Cyber Attack Map</div>
        <div style={{ marginTop: 22, fontSize: 30, color: "#a5b4fc" }}>3D Globe • Live Arcs • SOC Command Center</div>
      </div>
    ),
    size,
  );
}
