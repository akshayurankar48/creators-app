import { ImageResponse } from "next/og";

export const alt = "Creators.app: sign in and manage 1:1 call bookings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#F5F6F9",
          color: "#18171D",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: "#18171D" }} />
          <div style={{ fontSize: 36, fontWeight: 600 }}>Creators.app</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>
            Get paid for your time, and let brands come to you
          </div>
          <div style={{ fontSize: 30, color: "#5F5F69" }}>Creator sign-in, onboarding and 1:1 call bookings</div>
        </div>
      </div>
    ),
    size,
  );
}
