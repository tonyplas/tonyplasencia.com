"use client";
import { createContext, useContext, useState, type ReactNode } from "react";

function useOrder() {
  const [pick, choose] = useState("");
  const [fee, change] = useState(12);
  const [late, delay] = useState(false);
  return { pick, choose, fee, change, late, delay };
}
// An essay and its companion experiment share a simulated order on this visit.
const Order = createContext<ReturnType<typeof useOrder> | null>(null);
export function PartsProvider({ children }: { children: ReactNode }) {
  const order = useOrder();
  return <Order.Provider value={order}>{children}</Order.Provider>;
}
export default function Parts({ compact = false }: { compact?: boolean }) {
  const { pick, choose, fee, change, late, delay } = useContext(Order)!;
  // Compare a shop-only ranking with a deliberately conflicted one.
  // The example assigns a $60 cost to a missed deadline.
  const a = 180 + (late ? 0.3 * 60 : 0);
  const b = 195;
  const clean = a <= b ? "A" : "B",
    paid = a <= b - fee ? "A" : "B";
  return (
    <div className="parts" data-compact={compact}>
      <div className="micro">The Dad Test · Friday · Simulation</div>
      <h3>Who gets Dad’s order?</h3>
      <p>
        Same part, same 4 p.m. delivery. Pick a supplier, then see who the agent
        picks.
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
          <div
            className="decision-slip"
            data-conflict={paid !== clean}
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="decision-head">
              <span>Friday / Parts order</span>
              <span>Simulation</span>
            </div>
            <div>
              <span>Your pick</span>
              <b>
                {pick} · ${pick === "A" ? 180 : 195}
              </b>
            </div>
            <div>
              <span>Best for the shop</span>
              <b>
                {clean} · ${clean === "A" ? 180 : 195}
              </b>
            </div>
            <div>
              <span>Agent’s pick</span>
              <b>
                {paid} · ${paid === "A" ? 180 : 195}
              </b>
            </div>
            <div className="decision-fee">
              <span>Extra cost to Dad</span>
              <b>${paid === clean ? 0 : 15}</b>
            </div>
            <p>
              {paid !== clean
                ? "Same part. Same delivery. The agent just spent $15 more of Dad’s money because B pays its platform. Who’s it working for?"
                : late
                  ? "Even without the fee, B wins. A late delivery could cost Dad more than the $15 difference."
                  : "A wins on price. B offers the platform a commission if the agent sends it the order."}
            </p>
          </div>
          <label className="fee-slider">
            <span>
              B’s commission <b>${fee}</b>
            </span>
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
          <button
            className="fee-flip"
            onClick={() => change(fee > 15 || (late && fee > 0) ? 0 : 16)}
          >
            {fee > 15 || (late && fee > 0)
              ? "Remove the commission"
              : "Raise the commission to $16"}{" "}
            →
          </button>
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
          <p className="fine">
            B offers the platform ${fee} per order. The agent subtracts that fee
            from B’s score. Dad pays the quoted price. A wins ties. All numbers
            are simulated.
          </p>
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
