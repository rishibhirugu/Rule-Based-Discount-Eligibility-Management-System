import React, { useState } from "react";
import { api } from "./api";
import { CustomerView } from "./CustomerView";
import { AdminView } from "./AdminView";

export default function App() {
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem("fsd49_auth") || "null"));
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "CUSTOMER", category: "REGULAR" });
  const [err, setErr] = useState("");

  const submitAuth = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const data = await api(`/auth/${mode}`, { method: "POST", body: form });
      localStorage.setItem("fsd49_auth", JSON.stringify(data));
      setAuth(data);
    } catch (error) {
      setErr(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("fsd49_auth");
    setAuth(null);
  };

  if (!auth) {
    return (
      <div style={{ maxWidth: 420, margin: "40px auto", fontFamily: "sans-serif" }}>
        <h2>FSD-49 {mode === "login" ? "Login" : "Register"}</h2>
        {err && <p style={{ color: "red" }}>{err}</p>}
        <form onSubmit={submitAuth}>
          {mode === "register" && (
            <>
              <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /><br /><br />
            </>
          )}
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /><br /><br />
          <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /><br /><br />
          {mode === "register" && (
            <>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="CUSTOMER">CUSTOMER</option>
                <option value="ADMIN">ADMIN</option>
              </select>{" "}
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="REGULAR">REGULAR</option>
                <option value="VIP">VIP</option>
                <option value="STUDENT">STUDENT</option>
              </select><br /><br />
            </>
          )}
          <button type="submit">{mode === "login" ? "Login" : "Register"}</button>
        </form>
        <br />
        <button onClick={() => setMode(mode === "login" ? "register" : "login")}>
          Switch to {mode === "login" ? "Register" : "Login"}
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "24px auto", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span><strong>{auth.user.name}</strong> ({auth.user.role})</span>
        <button onClick={logout}>Logout</button>
      </div>
      <hr />
      {auth.user.role === "ADMIN" ? (
        <AdminView token={auth.token} />
      ) : (
        <CustomerView token={auth.token} user={auth.user} />
      )}
    </div>
  );
}
