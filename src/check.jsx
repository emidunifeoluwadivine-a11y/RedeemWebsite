import { useState } from "react";
import { supabase } from "./supabase";

export default function Check() {
  const [id, setId] = useState("");
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function look(e) {
    e.preventDefault();
    setMsg("");
    setResult(null);
    setLoading(true);
    const { data, error } = await supabase.rpc("check_registration", {
      p_tracking: id,
    });
    setLoading(false);
    if (error) {
      setMsg("Something went wrong. Please try again.");
      return;
    }
    if (!data || data.length === 0) {
      setMsg("No registration found. Please check your Tracking ID.");
      return;
    }
    setResult(data[0]);
  }

  const paid =
    result &&
    (result.payment_status === "paid" || result.payment_status === "confirmed");
  const rejected = result && result.payment_status === "rejected";
  const hasNumber = result && result.registration_number && !rejected;

  const box = {
    maxWidth: 440,
    margin: "0 auto",
    padding: 24,
    borderRadius: 20,
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.15)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b0b12",
        color: "#fff",
        padding: "40px 16px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={box}>
        <p style={{ letterSpacing: 2, fontSize: 12, color: "#8b9bff", margin: 0 }}>
          RCCG RIVERS PROVINCE 25 · DECEMBER CAMPOUT 2026
        </p>
        <h1 style={{ margin: "8px 0 4px" }}>Check my registration</h1>
        <p style={{ opacity: 0.7, marginTop: 0 }}>
          Enter the Tracking ID you received after registering.
        </p>

        <form onSubmit={look}>
          <input
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="e.g. BG-1FE725"
            required
            style={{
              width: "100%",
              padding: 14,
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(0,0,0,0.3)",
              color: "#fff",
              fontSize: 16,
              boxSizing: "border-box",
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              marginTop: 12,
              padding: 14,
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(90deg,#6a5cff,#3f7cff)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            {loading ? "Checking..." : "Check status"}
          </button>
        </form>

        {msg && <p style={{ color: "#ff7b8a", marginTop: 16 }}>{msg}</p>}

        {result && hasNumber && (
          <div style={{ marginTop: 20, textAlign: "center" }}>
            <p style={{ margin: 0 }}>{result.full_name}</p>
            <p style={{ color: paid ? "#4ade80" : "#fbbf24", fontWeight: 700 }}>
              {paid ? "PAYMENT CONFIRMED ✓" : "PAYMENT UNDER REVIEW"}
            </p>
            <p style={{ margin: 0, opacity: 0.7 }}>YOUR CAMP REG NUMBER</p>
            <p style={{ fontSize: 36, fontWeight: 800, margin: "4px 0" }}>
              {result.registration_number}
            </p>
            {result.group_number && (
              <p style={{ opacity: 0.8 }}>Group {result.group_number}</p>
            )}
            <p style={{ opacity: 0.6, fontSize: 13 }}>
              Please keep this number safe and bring it to camp.
            </p>
          </div>
        )}

        {result && rejected && (
          <p style={{ marginTop: 20, color: "#ff7b8a" }}>
            {result.full_name}, your payment could not be verified. Please
            contact your coordinator.
          </p>
        )}

        {result && !hasNumber && !rejected && (
          <p style={{ marginTop: 20, color: "#fbbf24" }}>
            {result.full_name}, your payment is still under review. Please
            check again later.
          </p>
        )}
      </div>
    </div>
  );
}