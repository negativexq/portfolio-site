"use client";

import { useState } from "react";
import { at, Line, Scene } from "./drawings";
import styles from "./page.module.css";

const rows = [["Refund", 92], ["Change the address", 155], ["New tool", 218]] as const;

/** One tool has forgotten the rule. It matters only where every tool has a rule of its own. */
export function ForgottenRule() {
  const [atOrder, setAtOrder] = useState(false);

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={String(atOrder)} viewBox="6 0 548 270" role="img" aria-label={atOrder ? "Three tools try to change another customer's order. One rule stands in front of the order and stops all three." : "Three tools try to change another customer's order. Two have a rule and are stopped. The new tool has none, and its call reaches the order."}>
          <text className={styles.quiet} x="6" y="36">Tools</text>
          <text className={styles.quiet} x="554" y="36" textAnchor="end">Someone else’s order</text>
          {atOrder ? <rect className={styles.barrier} x="269" y="70" width="22" height="170" rx="3" /> : null}
          {rows.map(([name, y], index) => {
            const forgotten = !atOrder && index === 2;
            const start = 0.1 + index * 0.6;
            return (
              <g key={name}>
                <text className={styles.label} x="6" y={y - 14}>{name}</text>
                {!atOrder && !forgotten ? <rect className={styles.barrier} x="269" y={y - 22} width="22" height="44" rx="3" /> : null}
                <Line kind={forgotten ? styles.leak : styles.path} style={at(start, forgotten ? 1 : 0.5)} d={`M10 ${y} H${forgotten ? 550 : 264}`} />
                <text className={`${forgotten ? styles.wrong : styles.label} ${styles.appear}`} style={at(start + (forgotten ? 1 : 0.5), 0.2)} x={forgotten ? 554 : 308} y={forgotten ? y + 38 : y + 7} textAnchor={forgotten ? "end" : "start"}>{forgotten ? "No rule, so it goes through" : "Stopped"}</text>
              </g>
            );
          })}
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="Where the rule stands">
        <button type="button" aria-pressed={!atOrder} onClick={() => setAtOrder(false)}>Rule at each tool</button>
        <button type="button" aria-pressed={atOrder} onClick={() => setAtOrder(true)}>Rule at the order</button>
      </div>
    </div>
  );
}

/** Every conversation keeps to its limit. Only the sum shows the loop. */
export function MailLoop() {
  const [total, setTotal] = useState(false);

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={String(total)} viewBox="6 0 548 270" role="img" aria-label={total ? "Each conversation is within its limit. All of them together stop at 50 mails." : "Each conversation is within its limit. All of them together have sent 915 mails, and it goes on."}>
          <text className={styles.quiet} x="6" y="36">Each conversation, within its limit</text>
          {Array.from({ length: 10 }, (_, index) => (
            <circle key={index} className={`${styles.stop} ${styles.appear}`} style={at(0.1 + index * 0.12, 0.2)} cx={20 + index * 58} cy="76" r="10" />
          ))}
          <text className={styles.quiet} x="6" y="148">All together</text>
          {total ? <rect className={styles.barrier} x="269" y="150" width="22" height="68" rx="3" /> : null}
          <Line kind={total ? styles.path : styles.leak} style={at(0.3, total ? 0.7 : 1.4)} d={`M10 184 H${total ? 264 : 550}`} />
          <text className={`${total ? styles.label : styles.wrong} ${styles.appear}`} style={at(total ? 1 : 1.6, 0.2)} x={total ? 308 : 554} y={total ? 191 : 226} textAnchor={total ? "start" : "end"}>{total ? "Stops at 50 mails" : "915 mails, and it goes on"}</text>
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="What the limit counts">
        <button type="button" aria-pressed={!total} onClick={() => setTotal(false)}>Limit per conversation</button>
        <button type="button" aria-pressed={total} onClick={() => setTotal(true)}>Limit for all together</button>
      </div>
    </div>
  );
}

/** A stop is about the agent, so every gateway of it closes. */
export function StopAgent() {
  const [stopped, setStopped] = useState(false);

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={String(stopped)} viewBox="6 0 548 270" role="img" aria-label={stopped ? "The agent is stopped. All three of its gateways are closed, and no call goes out." : "The agent runs. Its calls go through three gateways, and refunds nobody asked for go out."}>
          <text className={styles.quiet} x="6" y="36">Agent</text>
          <text className={styles.quiet} x="280" y="36" textAnchor="middle">Its gateways</text>
          <text className={styles.quiet} x="554" y="36" textAnchor="end">Your tools</text>
          {[82, 146, 210].map((y, index) => (
            <g key={y}>
              <Line kind={styles.leak} style={at(0.1 + index * 0.2, stopped ? 0.5 : 0.9)} d={`M34 146 C110 146 90 ${y} 170 ${y} H${stopped ? 264 : 550}`} />
              {stopped ? (
                <rect className={styles.barrier} x="269" y={y - 26} width="22" height="52" rx="3" />
              ) : (
                <>
                  <rect className={styles.barrier} x="269" y={y - 27} width="22" height="17" rx="3" />
                  <rect className={styles.barrier} x="269" y={y + 10} width="22" height="17" rx="3" />
                </>
              )}
            </g>
          ))}
          <circle className={styles.stop} cx="20" cy="146" r="14" />
          <text className={`${stopped ? styles.label : styles.wrong} ${styles.appear}`} style={at(stopped ? 1 : 1.4, 0.2)} x="554" y={stopped ? 153 : 254} textAnchor="end">{stopped ? "No call goes out" : "Refunds nobody asked for"}</text>
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="The agent">
        <button type="button" aria-pressed={!stopped} onClick={() => setStopped(false)}>Running</button>
        <button type="button" aria-pressed={stopped} onClick={() => setStopped(true)}>Stopped</button>
      </div>
    </div>
  );
}
