"use client";

import { useState, useEffect } from "react";

export default function AdminPage() {
  const [serverUrl, setServerUrl] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch current config on load
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch("/api/config");
        const data = await res.json();
        setServerUrl(data.serverUrl || "");
      } catch (error) {
        console.error("Failed to load config:", error);
      }
    };

    fetchConfig();
  }, []);

  const updateConfig = async () => {
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/config/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": password, // auth header
        },
        body: JSON.stringify({ serverUrl }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✔ Config updated successfully!");
      } else {
        setMessage(`❌ ${data.error || "Update failed"}`);
      }
    } catch (error) {
      setMessage("❌ Error updating config");
    }

    setLoading(false);
  };

  return (
    <div style={{
      maxWidth: "500px",
      margin: "60px auto",
      padding: "20px",
      border: "1px solid #ddd",
      borderRadius: "12px",
      fontFamily: "Arial"
    }}>
      <h2>Admin Config Panel</h2>

      <label>Admin Password</label>
      <input
        type="password"
        placeholder="Enter admin password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ width: "100%", padding: 10, marginBottom: 15 }}
      />

      <label>Game Server URL</label>
      <input
        type="text"
        value={serverUrl}
        placeholder="http://192.168.1.x:3005"
        onChange={(e) => setServerUrl(e.target.value)}
        style={{ width: "100%", padding: 10, marginBottom: 15 }}
      />

      <button
        onClick={updateConfig}
        disabled={loading}
        style={{
          width: "100%",
          padding: 12,
          background: "#0070f3",
          color: "#fff",
          fontWeight: "bold",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        {loading ? "Saving..." : "Save Config"}
      </button>

      {message && (
        <p style={{ marginTop: 15 }}>
          {message}
        </p>
      )}
    </div>
  );
}
