import React, { useEffect, useState } from "react";
import { api } from "./api";

export function AdminView({ token }) {
  const [form, setForm] = useState({
    code: "",
    title: "",
    discountType: "PERCENTAGE",
    discountValue: "10",
    minOrderValue: "500",
    allowedCategories: "REGULAR,VIP,STUDENT",
    maxTotalUsage: "20",
  });
  const [rules, setRules] = useState([]);
  const [report, setReport] = useState(null);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [r, rep] = await Promise.all([
      api("/admin/rules", { token }),
      api("/admin/report", { token }),
    ]);
    setRules(r.rules || []);
    setReport(rep);
  };

  useEffect(() => {
    load().catch((e) => setMsg(e.message));
  }, []);

  const createRule = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api("/admin/rules", {
        method: "POST",
        token,
        body: {
          ...form,
          allowedCategories: form.allowedCategories
            .split(",")
            .map((s) => s.trim().toUpperCase())
            .filter(Boolean),
        },
      });
      setMsg("Rule created");
      setForm({ ...form, code: "", title: "" });
      await load();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {msg && <p><strong>{msg}</strong></p>}

      <form onSubmit={createRule} style={{ border: "1px solid #ccc", padding: 10, marginBottom: 16 }}>
        <h3>Create Discount Rule</h3>
        <input placeholder="Code (e.g. SAVE10)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />{" "}
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />{" "}
        <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
          <option value="PERCENTAGE">PERCENTAGE</option>
          <option value="FIXED">FIXED</option>
        </select>{" "}
        <input type="number" placeholder="Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} required />{" "}
        <input type="number" placeholder="Min Order" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} required />{" "}
        <input placeholder="Categories (REGULAR,VIP,STUDENT)" value={form.allowedCategories} onChange={(e) => setForm({ ...form, allowedCategories: e.target.value })} />{" "}
        <input type="number" placeholder="Max Usage" value={form.maxTotalUsage} onChange={(e) => setForm({ ...form, maxTotalUsage: e.target.value })} required />{" "}
        <button type="submit">Add Rule</button>
      </form>

      <h3>Rules</h3>
      <ul>
        {rules.map((r) => (
          <li key={r._id}>
            <strong>{r.code}</strong> ({r.title}) — {r.discountType === "PERCENTAGE" ? `${r.discountValue}%` : `$${r.discountValue}`}, Min ${r.minOrderValue}, Used {r.currentTotalUsage}/{r.maxTotalUsage}
          </li>
        ))}
      </ul>

      {report && (
        <div>
          <h3>Usage Report</h3>
          <p>
            Applications: {report.totalApplications} | Total Discount Given: ${report.totalDiscount} | Evaluations: {report.totalEvaluations}
          </p>
          <ul>
            {report.usages.map((u) => (
              <li key={u._id}>
                {u.code} by {u.userId?.email || "user"} ({u.userId?.category || "-"}) — Final ${u.finalAmount}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
