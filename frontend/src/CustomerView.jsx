import React, { useEffect, useState } from "react";
import { api } from "./api";

export function CustomerView({ token, user }) {
  const [orderAmount, setOrderAmount] = useState("1000");
  const [discounts, setDiscounts] = useState([]);
  const [checks, setChecks] = useState({});
  const [history, setHistory] = useState([]);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const q = Number(orderAmount) > 0 ? `?orderAmount=${Number(orderAmount)}` : "";
    const [d, h] = await Promise.all([
      api(`/discounts${q}`, { token }),
      api("/discounts/history", { token }),
    ]);
    setDiscounts(d.discounts || []);
    setHistory(h.history || []);
  };

  useEffect(() => {
    load().catch((e) => setMsg(e.message));
  }, [orderAmount]);

  const checkRule = async (ruleId) => {
    setMsg("");
    const res = await api("/discounts/check", {
      method: "POST",
      token,
      body: { ruleId, orderAmount: Number(orderAmount) },
    });
    setChecks((prev) => ({ ...prev, [ruleId]: res }));
  };

  const applyRule = async (ruleId) => {
    setMsg("");
    try {
      const res = await api("/discounts/apply", {
        method: "POST",
        token,
        body: { ruleId, orderAmount: Number(orderAmount) },
      });
      setMsg(`Applied ${res.usage.code}: Final amount $${res.usage.finalAmount}`);
      await load();
      await checkRule(ruleId);
    } catch (e) {
      setMsg(`Rejected: ${e.message}`);
    }
  };

  return (
    <div>
      <h2>Customer Dashboard ({user.category})</h2>
      {msg && <p><strong>{msg}</strong></p>}
      <label>
        Order Amount:{" "}
        <input type="number" value={orderAmount} onChange={(e) => setOrderAmount(e.target.value)} />
      </label>

      <h3>Available Discounts</h3>
      {discounts.map((r) => {
        const ev = checks[r._id] || r.evaluation;
        return (
          <div key={r._id} style={{ border: "1px solid #ccc", padding: 10, margin: "8px 0" }}>
            <strong>{r.code}</strong> - {r.title} ({r.discountType === "PERCENTAGE" ? `${r.discountValue}%` : `$${r.discountValue}`}) | Min: ${r.minOrderValue} | Categories: {r.allowedCategories.join(", ")} | Used: {r.usedCount}/{r.maxTotalUsage}
            <br />
            <button onClick={() => checkRule(r._id)}>Check Eligibility</button>{" "}
            <button onClick={() => applyRule(r._id)}>Apply Discount</button>
            {ev && (
              <div>
                Status: <strong>{ev.eligible ? "ELIGIBLE" : "NOT ELIGIBLE"}</strong>
                {ev.eligible
                  ? ` -> Discount: $${ev.discountAmount}, Final: $${ev.finalAmount}`
                  : ` -> Reasons: ${ev.reasons.join("; ")}`}
              </div>
            )}
          </div>
        );
      })}

      <h3>Applied History</h3>
      <ul>
        {history.map((h) => (
          <li key={h._id}>
            {h.code}: Order ${h.orderAmount} - Discount ${h.discountAmount} = Final ${h.finalAmount}
          </li>
        ))}
      </ul>
    </div>
  );
}
