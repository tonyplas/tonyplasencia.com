"use client";
import { useState } from "react";

export default function Parts({ compact = false }: { compact?: boolean }) {
  const [pick, choose] = useState("");
  const [fee, change] = useState(12);
  const [late, delay] = useState(false);
  // Compare a shop-only ranking with a deliberately conflicted one.
  // The example assigns a $60 cost to a missed deadline.
  const a = 180 + (late ? 0.3 * 60 : 0);
  const b = 195;
  const clean = a <= b ? "A" : "B",
    paid = a <= b - fee ? "A" : "B";
  return (
    <div className="parts">
      <div className="micro">Friday · Parts desk · Simulation</div>
      <h3>Which supplier gets the order?</h3>
      <p>
        Both promise the same part by 4 p.m. Pick a quote to open the books.
      </p>
      <div className="bids">
        {["A", "B"].map((id, i) => (
          <button
            key={id}
            aria-pressed={pick === id}
            onClick={() => choose(id)}
          >
            Supplier {id} <strong>${180 + i * 15}</strong>
          </button>
        ))}
      </div>
      {pick && (
        <>
          <p>
            You chose {pick}. Supplier B pays the platform <b>${fee}</b> for an
            order. The shop still pays $195 if B wins.
          </p>
          <label>
            Change B’s commission
            <input
              aria-label="Supplier B commission"
              type="range"
              min="0"
              max="30"
              step="1"
              value={fee}
              onChange={(e) => change(+e.target.value)}
            />
          </label>
          <label className="toggleLate">
            <input
              type="checkbox"
              checked={late}
              onChange={(e) => delay(e.target.checked)}
            />{" "}
            A missed three of its last ten Fridays
          </label>
          {late && (
            <p className="fine">
              Suppose a late part costs the shop $60. At a 30% chance of a
              delay, add $18 to A’s expected cost.
            </p>
          )}
          <div className="outcomes" aria-live="polite">
            <span>
              Shop’s choice <b>{clean}</b>
            </span>
            <span>
              Fee-influenced choice <b>{paid}</b>
            </span>
            <p>
              {paid !== clean
                ? "The commission changed the pick. The shop pays $15 more for the same expected service."
                : late
                  ? "B wins even with zero commission. An on-time delivery is worth the extra $15 in this example."
                  : "The shop saves $15 with A. Raise the commission above $15 and see which recommendation moves."}
            </p>
          </div>
          {!compact && (
            <p className="fine">
              The shop compares expected costs. The second ranking subtracts the
              platform’s fee from B’s score. A wins ties. All figures are
              illustrative.
            </p>
          )}
          <button
            onClick={() => {
              choose("");
              delay(false);
              change(12);
            }}
          >
            Start over ↺
          </button>
        </>
      )}
    </div>
  );
}
