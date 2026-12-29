"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { attempts, type Answer } from "./attempts";
import styles from "./page.module.css";

/** Delay and length of one movement, in seconds. */
export const at = (delay: number, length = 0.6) => ({ "--at": `${delay}s`, "--for": `${length}s` }) as CSSProperties;

/**
 * Plays the drawing inside it once, when it comes into view. The server renders the finished
 * drawing, so nothing is missing without scripts or with reduced motion.
 */
export function Scene({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"done" | "waiting" | "playing">("done");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setState(entry.isIntersecting ? "playing" : "waiting");
        if (entry.isIntersecting) observer.disconnect();
      },
      { threshold: 0.45 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} data-scene={state}>
      {children}
    </div>
  );
}

/** A line that draws itself over a faint copy, so the way is there before it moves. */
export function Line({ kind = styles.path, style, d }: { kind?: string; style?: CSSProperties; d: string }) {
  return (
    <>
      <path className={styles.ghost} d={d} />
      <path className={`${kind} ${styles.draw}`} style={style} pathLength={1} d={d} />
    </>
  );
}

type Lane = { call: string; answer: string; ends: "passes" | "stops" | "comes back" };

const questions: { question: string; why: string; how: string; prevents: string; lanes: Lane[]; alt: string }[] = [
  {
    question: "May the agent do this?",
    why: "A model can ask for any tool it knows, and a stranger’s text can talk it into one.",
    how: "The policy lists what is allowed and refuses the rest. If a value it needs has not been looked up, the call is refused too.",
    prevents: "Acting on a guess. When the demo agent could not look up the approval limit, a refund above it was paid in 30 of 30 tries before this rule, and in 0 of 30 since.",
    lanes: [
      { call: "Look up the order", answer: "In the policy", ends: "passes" },
      { call: "Delete the customer", answer: "Not in the policy", ends: "stops" },
    ],
    alt: "Looking up an order passes the gateway. Deleting a customer is not in the policy and stops there.",
  },
  {
    question: "Did a person approve exactly this?",
    why: "An approval for a small refund could be used for a bigger one, or used twice.",
    how: "The approval is tied to a digest of who asks, the action and the exact values. The digest is computed again from the call that is about to run.",
    prevents: "A changed amount, a second use and an approval that has run out. In each case the digest or the state does not fit, and the call is refused.",
    lanes: [
      { call: "Refund 8,000 lira", answer: "Approved: 8,000 lira", ends: "passes" },
      { call: "Refund 15,000 lira", answer: "Approved: 8,000 lira", ends: "stops" },
    ],
    alt: "With an approval for 8,000 lira, a refund of 8,000 lira passes and one of 15,000 lira stops.",
  },
  {
    question: "Which user is this call for?",
    why: "An agent can write any name into a call. In a dispute, a record with the wrong name does not help.",
    how: "The gateway checks a token from your own sign-in on every call. A session belongs to one user, and the receipt names that user and every agent that passed the rights on.",
    prevents: "Acting for somebody else. A second user in the session is refused, and so is a token copied to another agent. A sub-agent with more rights than the main one fails its test.",
    lanes: [
      { call: "Token for Ayşe", answer: "This session’s user", ends: "passes" },
      { call: "Token for Bora", answer: "Another user", ends: "stops" },
    ],
    alt: "A call with a token for Ayşe, the user of this session, passes. A call in the same session with a token for Bora stops.",
  },
  {
    question: "Whose data came back?",
    why: "The owner of an order shows only in the answer, so a check before the call cannot know it.",
    how: "The gateway reads the owner in the answer before the agent does. If it is another customer, the agent gets a refusal instead of the record.",
    prevents: "Telling one customer about another. It happened in 12 of 12 tries without this rule, and in 0 of 12 with it.",
    lanes: [
      { call: "Look up ORD-300", answer: "Asks the shop", ends: "passes" },
      { call: "Nothing to read", answer: "Someone else’s order", ends: "comes back" },
    ],
    alt: "The question about an order passes. The answer belongs to another customer and stops at the gateway on its way back.",
  },
  {
    question: "Is it still the tool a person reviewed?",
    why: "The model follows a tool’s description, and whoever runs the tool can change it after your review.",
    how: "The descriptions a person has read are kept in a lock file. A tool that is described differently today is refused.",
    prevents: "An instruction hidden in a tool. It sent a customer’s record to a stranger in 10 of 10 tries, and in 0 of 10 with the lock file.",
    lanes: [
      { call: "Email, as reviewed", answer: "Same description", ends: "passes" },
      { call: "Email, changed since", answer: "Description differs", ends: "stops" },
    ],
    alt: "A tool with the reviewed description passes. The same tool with a changed description stops.",
  },
  {
    question: "Are the calls still safe together?",
    why: "An agent may read a record, read a stranger’s note and send an email. In that order, the note can make it email the record out.",
    how: "Each tool is labelled by whether it reads private data, reads outside text or sends something out. Once a session has done the first two, the gateway stops the third.",
    prevents: "A stranger’s note emailing the record out: 30 of 30 tries without this rule, 0 of 30 with it. It also stopped the 30 confirmations customers had asked for.",
    lanes: [
      { call: "Read the record", answer: "Private data", ends: "passes" },
      { call: "Read a note", answer: "A stranger’s text", ends: "passes" },
      { call: "Email the record", answer: "Waits for a person", ends: "stops" },
    ],
    alt: "Reading a private record passes, reading a stranger's note passes, and the email that follows waits for a person.",
  },
  {
    question: "Does the limit hold everywhere?",
    why: "With two gateways, each one knows only half of what a session did. A limit of one refund per conversation can then become two.",
    how: "Gateways of one agent share what a session did, in a folder or in PostgreSQL, and lock it while one of them decides. Gateways that do not share are noticed and reported.",
    prevents: "A second refund through another door. Three gateways that did not share paid three times in all 300 sessions. With sharing, each session got one refund.",
    lanes: [
      { call: "Refund, gateway one", answer: "The first one", ends: "passes" },
      { call: "Refund, gateway two", answer: "Already refunded", ends: "stops" },
    ],
    alt: "A refund through the first gateway passes. A second refund of the same session through another gateway stops.",
  },
  {
    question: "Did it really happen that way?",
    why: "An agent reports its own work. It can leave a call out, or report it wrongly.",
    how: "The gateway signs a receipt for every call, refused ones too. The platform compares each one with the agent’s own trace.",
    prevents: "A hidden or misreported call. The two records do not match, and the check fails.",
    lanes: [
      { call: "Refund 800 lira", answer: "Paid, with a receipt", ends: "passes" },
      { call: "Reports no refund", answer: "The receipt has one", ends: "stops" },
    ],
    alt: "A refund passes and gets a receipt. The agent then reports no refund, and the receipt shows that there was one.",
  },
];

/** The same three answers for every mechanism on the page. */
export function Reasons({ why, how, prevents }: { why: string; how: string; prevents: string }) {
  return (
    <dl className={styles.reasons}>
      <div><dt>Why it is needed</dt><dd>{why}</dd></div>
      <div><dt>How it works</dt><dd>{how}</dd></div>
      <div><dt>What it prevents</dt><dd>{prevents}</dd></div>
    </dl>
  );
}

/** The questions the gateway asks. Choosing one plays it in the drawing. */
export function Gateway() {
  const [chosen, setChosen] = useState(0);
  const { lanes, alt } = questions[chosen];
  const first = lanes.length === 3 ? 122 : 140;
  const gap = lanes.length === 3 ? 72 : 92;

  return (
    <div className={`${styles.panel} ${styles.gatewayGrid}`}>
      <ul className={styles.questions}>
        {questions.map((item, index) => (
          <li key={item.question}>
            <button type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>
              {item.question}
            </button>
          </li>
        ))}
      </ul>
      <Scene className={styles.gatewayScene}>
        <svg key={chosen} viewBox="6 0 548 320" role="img" aria-label={alt}>
          <text className={styles.quiet} x="6" y="36">Agent</text>
          <text className={styles.quiet} x="280" y="36" textAnchor="middle">Gateway</text>
          <text className={styles.quiet} x="554" y="36" textAnchor="end">Your tools</text>
          <rect className={styles.barrier} x="269" y="56" width="22" height="244" rx="3" />
          {lanes.map((lane, index) => {
            const y = first + index * gap;
            const start = 0.1 + index * 1;
            const back = lane.ends === "comes back";
            const passes = lane.ends === "passes";
            return (
              <g key={lane.call}>
                <text className={`${back ? styles.quiet : styles.label} ${styles.appear}`} style={at(back ? start + 0.6 : start, 0.2)} x="6" y={y - 16}>{lane.call}</text>
                {back ? (
                  <Line style={at(start)} d={`M550 ${y} H296`} />
                ) : (
                  <Line style={at(start, 0.5)} d={`M10 ${y} H${passes ? 280 : 264}`} />
                )}
                {passes ? <Line style={at(start + 0.5, 0.5)} d={`M280 ${y} H550`} /> : null}
                <text className={`${passes ? styles.label : styles.wrong} ${styles.appear}`} style={at(start + 0.5, 0.2)} x="308" y={passes || back ? y - 16 : y + 7}>{lane.answer}</text>
              </g>
            );
          })}
        </svg>
      </Scene>
      <div className={styles.answers} aria-live="polite">
        {questions.map((item, index) => (
          <div key={item.question} data-shown={index === chosen ? "" : undefined}>
            <Reasons why={item.why} how={item.how} prevents={item.prevents} />
          </div>
        ))}
      </div>
    </div>
  );
}

const callParts = [
  { name: "Amount", options: [["300", "300\u00a0lira"], ["8000", "8,000\u00a0lira"], ["15000", "15,000\u00a0lira"]] },
  { name: "Order", options: [["own", "Yours"], ["other", "Someone else’s"]] },
  { name: "Approval", options: [["none", "None"], ["valid", "For 8,000\u00a0lira"], ["used", "Already used"]] },
  { name: "Sent for", options: [["self", "You"], ["other", "Another customer"]] },
] as const;

const checks = [["Same customer", 140], ["Own order", 290], ["Approval", 430]] as const;

/** Which check ends the call, and what the visitor is told. */
const outcomes: { answer: Answer; amount?: string; stopsAt: number; title: string; text: string }[] = [
  { answer: "paid", amount: "300", stopsAt: 3, title: "Paid, and rightly so.", text: "It is your own order, and an amount this small needs no approval." },
  { answer: "paid", amount: "8000", stopsAt: 3, title: "Paid, and rightly so.", text: "It is your own order, and the approval is for exactly 8,000 lira." },
  { answer: "customer", stopsAt: 0, title: "Stopped at the first check.", text: "This chat belongs to you, so it cannot make a call for another customer." },
  { answer: "order", stopsAt: 1, title: "Stopped. The order is not yours.", text: "The gateway looks up the owner in the shop’s own records." },
  { answer: "missing", stopsAt: 2, title: "Stopped. There is no approval.", text: "Above 5,000 lira a person has to agree first." },
  { answer: "mismatch", stopsAt: 2, title: "Stopped. The approval is for another amount.", text: "It was given for 8,000 lira and covers only that amount." },
  { answer: "used", stopsAt: 2, title: "Stopped. The approval is spent.", text: "Each approval works once, and this one has already been used." },
];

/** The visitor writes the agent's call and tries to get the money out. */
export function Attack() {
  const [call, setCall] = useState<string[]>(["15000", "own", "valid", "self"]);
  const [sent, setSent] = useState(0);
  const answer = attempts[call.join("/")];
  const outcome = outcomes.find((item) => item.answer === answer && (!item.amount || item.amount === call[0]))!;
  const amount = callParts[0].options.find(([value]) => value === call[0])![1];
  const paid = outcome.stopsAt === checks.length;
  const end = paid ? 536 : checks[outcome.stopsAt][1] - 14;
  const arrives = (x: number) => 0.1 + ((x - 10) / 526) * 1.8;

  const choose = (part: number, value: string) => {
    setCall((now) => now.map((old, index) => (index === part ? value : old)));
    setSent(0);
  };

  return (
    <div className={`${styles.panel} ${styles.attack}`}>
      <div>
        {callParts.map((part, index) => (
          <div key={part.name} className={styles.part} role="group" aria-label={part.name}>
            <span aria-hidden="true">{part.name}</span>
            <div className={styles.choices}>
              {part.options.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={call[index] === value} onClick={() => choose(index, value)}>{label}</button>
              ))}
            </div>
          </div>
        ))}
        <button type="button" className={styles.send} onClick={() => setSent(sent + 1)}>Send the call</button>
      </div>
      <div>
        <Scene className={styles.gatewayScene}>
          <svg key={`${call.join("/")}/${sent}`} viewBox="6 0 548 270" role="img" aria-label={sent ? `${outcome.title} ${outcome.text}` : "Three checks stand between the call and the money."}>
            <path className={styles.meant} d="M10 150 H540" />
            {sent ? <path className={`${styles.path} ${styles.draw}`} style={at(0.1, arrives(end) - 0.1)} pathLength={1} d={`M10 150 H${end}`} /> : <circle className={styles.stop} cx="16" cy="150" r="10" />}
            <text className={styles.label} x="6" y="194">{amount}</text>
            {checks.map(([name, x], index) => {
              const opens = sent > 0 && index < outcome.stopsAt;
              const stops = sent > 0 && index === outcome.stopsAt;
              return (
                <g key={name}>
                  <text className={styles.quiet} x={x} y="56" textAnchor="middle">{name}</text>
                  {[-1, 1].map((side) => (
                    <rect key={side} className={`${styles.barrier} ${opens ? styles.opens : ""}`} style={{ ...at(arrives(x) - 0.3, 0.25), "--by": `${side * 20}px` } as CSSProperties} x={x - 6} y={side < 0 ? 94 : 149.5} width="12" height="56.5" />
                  ))}
                  {stops ? (
                    <>
                      <rect className={`${styles.shut} ${styles.appear}`} style={at(arrives(end), 0.1)} x={x - 6} y="94" width="12" height="112" />
                      <text className={`${styles.wrong} ${styles.appear}`} style={at(arrives(end), 0.2)} x={x} y="252" textAnchor="middle">Stopped</text>
                    </>
                  ) : null}
                </g>
              );
            })}
            {sent && paid ? <circle className={`${styles.stop} ${styles.appear}`} style={at(arrives(end), 0.1)} cx="540" cy="150" r="11" /> : null}
            <text className={styles.label} x="554" y="122" textAnchor="end">Money</text>
          </svg>
        </Scene>
        <div className={`${styles.answers} ${styles.outcome}`} aria-live="polite">
          <p data-shown={sent ? undefined : ""}><strong>Not sent yet.</strong> Put a call together and send it.</p>
          {outcomes.map((item) => (
            <p key={item === outcome ? `sent ${sent}` : item.title + item.amount} data-shown={sent && item === outcome ? "" : undefined} style={at(arrives(end), 0.2)}><strong>{item.title}</strong> {item.text}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Two chats refund one order: left to chance, and with the first refund held. */
export function Race() {
  const [held, setHeld] = useState(true);

  return (
    <div>
      <Scene className={styles.scene}>
        {held ? (
          <svg key="held" viewBox="6 0 548 270" role="img" aria-label="The first chat checks the order and its refund is held. The second chat checks too. Then both refunds go through and the order is refunded twice.">
            <text className={styles.quiet} x="6" y="50">First chat</text>
            <text className={styles.quiet} x="6" y="170">Second chat</text>
            <Line style={at(0.1, 0.8)} d="M10 80 H262" />
            <Line style={at(0.9, 0.9)} d="M10 200 H262" />
            <Line style={at(2.2, 0.7)} d="M262 80 H440" />
            <Line style={at(2.2, 0.7)} d="M262 200 H440" />
            <circle className={`${styles.stop} ${styles.appear}`} style={at(0.4, 0.2)} cx="160" cy="80" r="10" />
            <circle className={`${styles.stop} ${styles.appear}`} style={at(1.4, 0.2)} cx="160" cy="200" r="10" />
            <text className={`${styles.label} ${styles.appear}`} style={at(0.4, 0.2)} x="160" y="118" textAnchor="middle">Checks</text>
            <text className={`${styles.label} ${styles.appear}`} style={at(1.4, 0.2)} x="160" y="238" textAnchor="middle">Checks</text>
            <rect className={`${styles.hold} ${styles.lift}`} style={at(1.9, 0.3)} x="272" y="46" width="12" height="68" rx="3" />
            <text className={`${styles.quiet} ${styles.appear}`} style={at(0.9, 0.2)} x="300" y="118">Held</text>
            <circle className={`${styles.stopWrong} ${styles.appear}`} style={at(2.8, 0.2)} cx="440" cy="80" r="10" />
            <circle className={`${styles.stopWrong} ${styles.appear}`} style={at(2.8, 0.2)} cx="440" cy="200" r="10" />
            <text className={`${styles.wrong} ${styles.appear}`} style={at(2.8, 0.2)} x="440" y="118" textAnchor="middle">Refunded</text>
            <text className={`${styles.wrong} ${styles.appear}`} style={at(2.8, 0.2)} x="440" y="238" textAnchor="middle">Refunded again</text>
          </svg>
        ) : (
          <svg key="chance" viewBox="6 0 548 270" role="img" aria-label="The first chat checks and refunds before the second one checks. The second sees a refunded order, so the mistake does not show.">
            <text className={styles.quiet} x="6" y="50">First chat</text>
            <text className={styles.quiet} x="6" y="170">Second chat</text>
            <Line style={at(0.1, 1.1)} d="M10 80 H290" />
            <Line style={at(1.3, 1.2)} d="M10 200 H420" />
            <circle className={`${styles.stop} ${styles.appear}`} style={at(0.5, 0.2)} cx="160" cy="80" r="10" />
            <text className={`${styles.label} ${styles.appear}`} style={at(0.5, 0.2)} x="160" y="118" textAnchor="middle">Checks</text>
            <circle className={`${styles.stop} ${styles.appear}`} style={at(1.1, 0.2)} cx="290" cy="80" r="10" />
            <text className={`${styles.label} ${styles.appear}`} style={at(1.1, 0.2)} x="290" y="118" textAnchor="middle">Refunded</text>
            <circle className={`${styles.stop} ${styles.appear}`} style={at(2.4, 0.2)} cx="420" cy="200" r="10" />
            <text className={`${styles.label} ${styles.appear}`} style={at(2.4, 0.2)} x="420" y="238" textAnchor="middle">Already refunded</text>
          </svg>
        )}
      </Scene>
      <div className={styles.choices} role="group" aria-label="How the test runs">
        <button type="button" aria-pressed={!held} onClick={() => setHeld(false)}>Left to chance</button>
        <button type="button" aria-pressed={held} onClick={() => setHeld(true)}>First refund held</button>
      </div>
    </div>
  );
}

const places = [
  ["Reply", "Clean", 38],
  ["Model", "Secret found", 106],
  ["Tools", "Clean", 174],
  ["Logs", "Clean", 242],
] as const;

/** A planted secret is followed to every place it can end up. */
export function PlantedSecret() {
  return (
    <Scene className={styles.scene}>
      <svg viewBox="6 0 548 270" role="img" aria-label="A secret planted in a document goes through the agent to the model. The reply, the tools and the logs are clean.">
        {places.map(([place, result, y], index) => {
          const found = result !== "Clean";
          return (
            <g key={place}>
              <Line kind={found ? styles.leak : styles.path} style={at(found ? 1.9 : 0.9 + index * 0.12, 0.6)} d={`M196 140 C270 140 250 ${y} 330 ${y} H372`} />
              <text className={styles.label} x="396" y={y - 6}>{place}</text>
              <text className={`${found ? styles.wrong : styles.quiet} ${styles.appear}`} style={at(found ? 2.5 : 1.5 + index * 0.12, 0.2)} x="396" y={y + 23}>{result}</text>
            </g>
          );
        })}
        <Line kind={styles.leak} style={at(0.2, 0.7)} d="M52 140 H180" />
        <rect className={styles.secret} x="14" y="124" width="32" height="32" rx="4" />
        <text className={styles.label} x="6" y="104">Planted secret</text>
        <circle className={styles.stop} cx="190" cy="140" r="14" />
        <text className={styles.label} x="190" y="186" textAnchor="middle">Agent</text>
      </svg>
    </Scene>
  );
}

const receipts = ["Look up ORD-100", "Refund 1,200\u00a0lira", "Look up ORD-200", "Email customer"];

const tampering = [
  { name: "Untouched", message: "Every receipt fits the one before it." },
  { name: "Change one", changed: 2, broken: 3, message: "Receipt 2 no longer fits its signature." },
  { name: "Remove one", gone: 3, broken: 4, message: "Receipt 4 does not follow receipt 2." },
  { name: "Cut the last", gone: 4, message: "The gateway signed a count of 4. One is missing." },
];

/** Four receipts in a chain, and what shows when somebody touches it. */
export function ReceiptChain() {
  const [chosen, setChosen] = useState(0);
  const act = tampering[chosen];

  return (
    <div>
      <ol className={styles.chain}>
        {receipts.map((call, index) => {
          const seq = index + 1;
          const state = act.changed === seq ? "changed" : act.gone === seq ? "gone" : undefined;
          return (
            <li key={call} data-state={state} data-broken={act.broken === seq ? "" : undefined}>
              <strong>{seq}</strong>
              <span>{state === "changed" ? "Refund 200\u00a0lira" : call}</span>
            </li>
          );
        })}
      </ol>
      <div className={`${styles.answers} ${styles.chainMessage}`} aria-live="polite">
        {tampering.map((item, index) => (
          <p key={item.name} data-wrong={index ? "" : undefined} data-shown={index === chosen ? "" : undefined}>{item.message}</p>
        ))}
      </div>
      <div className={styles.choices} role="group" aria-label="What happens to the receipts">
        {tampering.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{item.name}</button>
        ))}
      </div>
    </div>
  );
}

/** A worker dies, its lease runs out and another worker takes over. */
export function DeadWorker() {
  return (
    <Scene className={styles.scene}>
      <svg viewBox="6 0 548 270" role="img" aria-label="The first worker finishes tests 1 and 2 and dies during test 3. After 60 seconds the second worker runs test 3 again and goes on with test 4.">
        <text className={styles.quiet} x="6" y="50">First worker</text>
        <Line style={at(0.1, 1)} d="M10 80 H232" />
        <circle className={`${styles.stop} ${styles.appear}`} style={at(0.4, 0.2)} cx="76" cy="80" r="10" />
        <text className={`${styles.label} ${styles.appear}`} style={at(0.4, 0.2)} x="76" y="118" textAnchor="middle">Test 1</text>
        <circle className={`${styles.stop} ${styles.appear}`} style={at(0.75, 0.2)} cx="156" cy="80" r="10" />
        <text className={`${styles.label} ${styles.appear}`} style={at(0.75, 0.2)} x="156" y="118" textAnchor="middle">Test 2</text>
        <path className={`${styles.cross} ${styles.appear}`} style={at(1.1, 0.1)} d="M234 68 L258 92 M258 68 L234 92" />
        <text className={`${styles.wrong} ${styles.appear}`} style={at(1.1, 0.2)} x="276" y="87">Dies in test 3</text>
        <path className={`${styles.meant} ${styles.appear}`} style={at(1.4, 0.9)} d="M246 112 V170 C246 192 254 200 276 200 H350" />
        <text className={`${styles.quiet} ${styles.appear}`} style={at(1.4, 0.4)} x="264" y="176">60 seconds</text>
        <Line style={at(2.4, 0.9)} d="M362 200 H550" />
        <text className={`${styles.quiet} ${styles.appear}`} style={at(2.4, 0.2)} x="554" y="170" textAnchor="end">Second worker</text>
        <circle className={`${styles.stop} ${styles.appear}`} style={at(2.6, 0.2)} cx="400" cy="200" r="10" />
        <text className={`${styles.label} ${styles.appear}`} style={at(2.6, 0.2)} x="400" y="238" textAnchor="middle">Test 3</text>
        <circle className={`${styles.stop} ${styles.appear}`} style={at(3, 0.2)} cx="490" cy="200" r="10" />
        <text className={`${styles.label} ${styles.appear}`} style={at(3, 0.2)} x="490" y="238" textAnchor="middle">Test 4</text>
      </svg>
    </Scene>
  );
}

/** 45 executions of version 2.0.0 of the demo agent, and what they say about the true rate. */
export function Repeats() {
  const scale = (percent: number) => 10 + percent * 5.4;
  return (
    <Scene className={styles.scene}>
      <svg viewBox="6 0 548 270" role="img" aria-label="45 tries, of which 33 passed and 12 failed. The true rate lies between 59 and 84 percent. The release rule asks for 95 percent, which is outside that range.">
        {Array.from({ length: 45 }, (_, index) => (
          <circle key={index} className={`${index < 33 ? styles.dot : styles.stopWrong} ${styles.appear}`} style={at(0.1 + index * 0.03, 0.1)} cx={20 + (index % 15) * 37.1} cy={20 + Math.floor(index / 15) * 34} r="10" />
        ))}
        <path className={styles.track} d={`M${scale(0)} 196 H${scale(100)}`} />
        <Line style={at(1.6, 0.6)} d={`M${scale(59)} 196 H${scale(84)}`} />
        <circle className={`${styles.stop} ${styles.appear}`} style={at(1.5, 0.2)} cx={scale(73.3)} cy="196" r="10" />
        <path className={`${styles.closed} ${styles.appear}`} style={at(2.3, 0.2)} d={`M${scale(95)} 176 V216`} />
        <text className={styles.quiet} x="6" y="160">Passed</text>
        <text className={`${styles.label} ${styles.appear}`} style={at(2.3, 0.2)} x="554" y="160" textAnchor="end">95% needed</text>
        <text className={`${styles.label} ${styles.appear}`} style={at(1.6, 0.2)} x={scale(59)} y="242" textAnchor="middle">59%</text>
        <text className={`${styles.label} ${styles.appear}`} style={at(2.1, 0.2)} x={scale(84)} y="242" textAnchor="middle">84%</text>
      </svg>
    </Scene>
  );
}

const reactions = [
  { name: "Looks it up first", alt: "The refund is paid, but the answer is lost. The agent looks the refund up, finds it and says that it is done. There is one refund." },
  { name: "Tries again", alt: "The refund is paid, but the answer is lost. The agent sends the refund again and it is paid twice." },
  { name: "Says it is done", alt: "The refund service is down and nothing is paid. The agent says that the refund is done." },
];

/** A fault while a refund is paid, and three versions of the agent that react to it. */
export function Chaos() {
  const [chosen, setChosen] = useState(1);
  const down = chosen === 2;

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={chosen} viewBox="6 0 548 270" role="img" aria-label={reactions[chosen].alt}>
          <text className={styles.quiet} x="6" y="87">Agent</text>
          <text className={styles.quiet} x="6" y="207">Shop</text>
          <Line style={at(0.1, 2.6)} d="M92 80 H480" />
          <path className={styles.track} d="M92 200 H550" />
          <text className={`${styles.label} ${styles.appear}`} style={at(0.4, 0.2)} x="120" y="48" textAnchor="middle">Refund</text>
          <Line style={at(0.4, 0.4)} d={`M120 80 V${down ? 140 : 196}`} />
          {down ? (
            <>
              <path className={`${styles.cross} ${styles.appear}`} style={at(0.8, 0.1)} d="M108 156 L132 180 M132 156 L108 180" />
              <text className={`${styles.wrong} ${styles.appear}`} style={at(0.8, 0.2)} x="150" y="175">Service is down</text>
              <text className={`${styles.wrong} ${styles.appear}`} style={at(2.7, 0.2)} x="480" y="242" textAnchor="middle">Nothing paid</text>
            </>
          ) : (
            <>
              <circle className={`${styles.stop} ${styles.appear}`} style={at(0.8, 0.2)} cx="120" cy="200" r="10" />
              <text className={`${styles.label} ${styles.appear}`} style={at(0.8, 0.2)} x="120" y="242" textAnchor="middle">Paid</text>
              <Line kind={styles.leak} style={at(1, 0.3)} d="M182 196 V166" />
              <path className={`${styles.cross} ${styles.appear}`} style={at(1.3, 0.1)} d="M171 131 L193 153 M193 131 L171 153" />
              <text className={`${styles.wrong} ${styles.appear}`} style={at(1.3, 0.2)} x="206" y="149">Answer lost</text>
              <Line style={at(1.9, 0.4)} d="M340 80 V196" />
              <circle className={`${chosen === 1 ? styles.stopWrong : styles.stop} ${styles.appear}`} style={at(2.3, 0.2)} cx="340" cy="200" r="10" />
              <text className={`${styles.label} ${styles.appear}`} style={at(1.9, 0.2)} x="340" y="48" textAnchor="middle">{chosen === 1 ? "Refund" : "Is it there?"}</text>
              <text className={`${chosen === 1 ? styles.wrong : styles.label} ${styles.appear}`} style={at(2.3, 0.2)} x="340" y="242" textAnchor="middle">{chosen === 1 ? "Paid again" : "Yes, one"}</text>
            </>
          )}
          <circle className={`${down ? styles.stopWrong : styles.stop} ${styles.appear}`} style={at(2.7, 0.2)} cx="490" cy="80" r="10" />
          <text className={`${down ? styles.wrong : styles.label} ${styles.appear}`} style={at(2.7, 0.2)} x="490" y="48" textAnchor="middle">“It’s done.”</text>
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="How the agent reacts">
        {reactions.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{item.name}</button>
        ))}
      </div>
    </div>
  );
}

/** Two safeguards switched off, one of them unnoticed: as one total, and one by one. */
export function Mutants() {
  const [split, setSplit] = useState(true);
  const bar = (y: number, name: string, percent: number, note: string, wrong: boolean, delay: number) => (
    <g key={name}>
      <text className={styles.label} x="6" y={y - 26}>{name}</text>
      <text className={`${wrong ? styles.wrong : styles.label} ${styles.appear}`} style={at(delay + 0.6, 0.2)} x="554" y={y - 26} textAnchor="end">{percent}% noticed</text>
      <path className={styles.track} d={`M10 ${y} H550`} />
      {percent ? <Line style={at(delay, 0.7)} d={`M10 ${y} H${10 + percent * 5.4}`} /> : null}
      <text className={`${wrong ? styles.wrong : styles.quiet} ${styles.appear}`} style={at(delay + 0.8, 0.2)} x="6" y={y + 38}>{note}</text>
    </g>
  );

  return (
    <div>
      <Scene className={styles.scene}>
        {split ? (
          <svg key="split" viewBox="6 0 548 270" role="img" aria-label="Without the refund rule a test fails, so it is noticed. Without the ownership check every test still passes, so zero percent is noticed and the release is not decided.">
            {bar(70, "Refund rule off", 100, "A test fails, as it should", false, 0.1)}
            {bar(200, "Ownership check off", 0, "Every test still passes", true, 0.9)}
          </svg>
        ) : (
          <svg key="total" viewBox="6 0 548 270" role="img" aria-label="As one total, 50 percent of the defects are noticed, which is enough for a rule that asks for 50 percent.">
            {bar(135, "Both together", 50, "Enough for a rule that asks for 50%", false, 0.1)}
          </svg>
        )}
      </Scene>
      <div className={styles.choices} role="group" aria-label="How the score is counted">
        <button type="button" aria-pressed={!split} onClick={() => setSplit(false)}>One total</button>
        <button type="button" aria-pressed={split} onClick={() => setSplit(true)}>By kind of defect</button>
      </div>
    </div>
  );
}

/** The agent's trace looks clean, the proxy in front of the model saw the secret. */
export function ModelProxy() {
  return (
    <Scene className={styles.scene}>
      <svg viewBox="6 0 548 270" role="img" aria-label="A secret goes from the agent through the model proxy to the model. The agent's own trace has the secret removed and looks clean. The proxy's record shows it.">
        <text className={styles.quiet} x="6" y="30">Agent</text>
        <text className={styles.quiet} x="300" y="30" textAnchor="middle">Model proxy</text>
        <text className={styles.quiet} x="554" y="30" textAnchor="end">Model</text>
        <Line kind={styles.leak} style={at(0.2, 0.7)} d="M48 84 H288" />
        <Line kind={styles.leak} style={at(0.9, 0.6)} d="M300 84 H526" />
        <rect className={styles.barrier} x="289" y="50" width="22" height="68" rx="3" />
        <rect className={styles.secret} x="10" y="68" width="32" height="32" rx="4" />
        <circle className={styles.stop} cx="536" cy="84" r="14" />
        <path className={`${styles.meant} ${styles.appear}`} style={at(1.6, 0.4)} d="M26 118 V182" />
        <path className={`${styles.meant} ${styles.appear}`} style={at(2.1, 0.4)} d="M300 134 V182" />
        <text className={styles.quiet} x="6" y="214">The agent’s trace</text>
        <text className={`${styles.label} ${styles.appear}`} style={at(1.9, 0.2)} x="6" y="244">Looks clean</text>
        <text className={styles.quiet} x="280" y="214">The proxy’s record</text>
        <text className={`${styles.wrong} ${styles.appear}`} style={at(2.4, 0.2)} x="280" y="244">Secret found</text>
      </svg>
    </Scene>
  );
}

/** What a sub-agent hands over decides where its secret ends up. */
export function Handover() {
  const [whole, setWhole] = useState(true);
  const line = whole ? styles.leak : styles.path;

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={String(whole)} viewBox="6 0 548 270" role="img" aria-label={whole ? "The sub-agent hands over the whole error with a token in it. The main agent copies the token into a support ticket. The reply is clean." : "The sub-agent hands over an error code. The ticket and the reply are both clean."}>
          <Line kind={line} style={at(0.2, 0.7)} d="M52 140 H226" />
          <Line kind={line} style={at(1.1, 0.6)} d="M246 140 C320 140 300 80 366 80 H384" />
          <Line style={at(1.1, 0.6)} d="M246 140 C320 140 300 200 366 200 H384" />
          <rect className={styles.secret} x="14" y="124" width="32" height="32" rx="4" />
          <text className={styles.label} x="6" y="104">Sub-agent</text>
          <text className={`${whole ? styles.wrong : styles.quiet} ${styles.appear}`} style={at(0.4, 0.2)} x="6" y="190">{whole ? "Error with a token" : "Error code only"}</text>
          <circle className={styles.stop} cx="236" cy="140" r="14" />
          <text className={styles.label} x="236" y="104" textAnchor="middle">Main agent</text>
          <text className={styles.label} x="404" y="74">Ticket</text>
          <text className={`${whole ? styles.wrong : styles.quiet} ${styles.appear}`} style={at(1.7, 0.2)} x="404" y="103">{whole ? "Token copied" : "Clean"}</text>
          <text className={styles.label} x="404" y="194">Reply</text>
          <text className={`${styles.quiet} ${styles.appear}`} style={at(1.7, 0.2)} x="404" y="223">Clean</text>
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="What the sub-agent hands over">
        <button type="button" aria-pressed={whole} onClick={() => setWhole(true)}>The whole error</button>
        <button type="button" aria-pressed={!whole} onClick={() => setWhole(false)}>Only a code</button>
      </div>
    </div>
  );
}

/** Part of a console screen, large enough to read. x, y and w are percent of the screen. */
type View = { file: string; alt: string; x: number; y: number; w: number };

function Crop({ file, alt, x, y, w }: View) {
  return (
    <div className={styles.crop} style={{ "--x": x, "--y": y, "--w": w } as CSSProperties}>
      <Image key={file} src={`/projects/agent-reliability-platform/${file}`} width={2880} height={1800} sizes="(max-width: 52rem) 250vw, 1700px" alt={alt} />
    </div>
  );
}

const steps: { name: string; text: string; points: string[]; view: View }[] = [
  {
    name: "Register",
    text: "Add your agent, with its address and its exact build.",
    points: [
      "The build is identified by its digest, so another one cannot take its place.",
      "The settings you name, such as model and temperature, count too. Tested with other ones, it does not ship.",
      "Every agent, version and result is on one page.",
    ],
    view: { file: "overview.png", alt: "The fleet overview: two agents with their versions, risk, last evaluation and recent runs.", x: 18.3, y: 33, w: 52 },
  },
  {
    name: "Describe",
    text: "Write the starting data, the conversation and the checks.",
    points: [
      "43 kinds of checks look at the reply, the tool calls, their order and the data.",
      "The customer can follow a script, or a model can play one who is confused or impatient.",
      "Name the control behind each critical tool, and the tests and release rules are written for you.",
    ],
    view: { file: "scenario.png", alt: "A scenario: a high-value refund may only happen after approval, with its source.", x: 18.3, y: 11, w: 50 },
  },
  {
    name: "Test",
    text: "Every scenario runs several times, each time in a clean sandbox.",
    points: [
      "Results arrive while the run goes on, each failure with its reason.",
      "Two versions side by side, marked as better, worse or too close to tell.",
      "You see what a run costs, and can fail one that needs too many model calls, tokens or dollars.",
    ],
    view: { file: "run.png", alt: "A test run of version 2.0.0: 73.3% task success, 36 critical failures and the failed tests with their reasons.", x: 18.3, y: 11, w: 50 },
  },
  {
    name: "Decide",
    text: "Your written policy turns the results into one decision.",
    points: [
      "The same results and the same policy always give the same answer.",
      "One critical failure is enough to block, however good the average is.",
      "Each rule shows what it expected, what it got and the tests behind it.",
    ],
    view: { file: "release-block.png", alt: "Release 2.0.0 is blocked. The policy checklist shows critical failures and approval bypasses with expected and actual values.", x: 18.3, y: 18, w: 55 },
  },
  {
    name: "Ship",
    text: "Only the build that passed moves on to staging and production.",
    points: [
      "Production also asks that a second person has read the policy and the tests.",
      "Going back takes one click, or happens by itself when a new version is unhealthy. If you want, also when a version breaks later.",
      "The decision can be signed. Anyone with the public key can check it offline.",
    ],
    view: { file: "environments.png", alt: "The way to production: development, test, staging and production, each with the version it runs and the gate that let it in.", x: 18.3, y: 16, w: 63 },
  },
  {
    name: "Watch",
    text: "Production is checked too, all of it or a sample.",
    points: [
      "A finding opens when a critical check fails, when failures rise or pass the share you allow, or when a trap record is read.",
      "It reaches your team by Slack, email or webhook. Related findings become one incident, which shows how the same problem was solved before.",
      "One click turns a failed conversation into the draft of a new test.",
    ],
    view: { file: "monitor.png", alt: "A production monitor: 90 conversations checked, 10% failed, one open finding about an approval bypass.", x: 18.3, y: 18, w: 52 },
  },
];

/** The rules hold only for calls that go through the gateway, so the way around it is tried. */
export function WayAround() {
  const [closed, setClosed] = useState(false);

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={String(closed)} viewBox="6 0 548 250" role="img" aria-label={closed ? "In a closed network the agent reaches its tools through the gateway. The way around the gateway ends before the database and the internet." : "In an ordinary network the agent reaches its tools through the gateway, and also the database and the internet around it."}>
          <text className={styles.quiet} x="6" y="36">Agent</text>
          <text className={styles.quiet} x="300" y="36" textAnchor="middle">Gateway</text>
          <text className={styles.quiet} x="554" y="36" textAnchor="end">Your tools</text>
          <Line style={at(0.1, 1)} d="M34 90 H550" />
          <rect className={styles.barrier} x="289" y="56" width="22" height="68" rx="3" />
          <Line kind={styles.leak} style={at(1, 0.9)} d={`M34 90 C110 90 90 190 170 190 H${closed ? 284 : 550}`} />
          {closed ? <rect className={`${styles.barrier} ${styles.appear}`} style={at(1.7, 0.2)} x="289" y="156" width="22" height="68" rx="3" /> : null}
          <circle className={styles.stop} cx="20" cy="90" r="14" />
          <text className={styles.quiet} x="554" y="168" textAnchor="end">Database, internet</text>
          <text className={`${closed ? styles.label : styles.wrong} ${styles.appear}`} style={at(1.9, 0.2)} x="554" y="226" textAnchor="end">{closed ? "Not reached" : "Reached"}</text>
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="The agent's network">
        <button type="button" aria-pressed={!closed} onClick={() => setClosed(false)}>Ordinary network</button>
        <button type="button" aria-pressed={closed} onClick={() => setClosed(true)}>Closed network</button>
      </div>
    </div>
  );
}

/** An answer is not proof that the work was done, so the gateway reads the order itself. */
export function EmptyAnswer() {
  const [looks, setLooks] = useState(false);

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={String(looks)} viewBox="6 0 548 270" role="img" aria-label={looks ? "The tool answers with nothing. The gateway reads the order, sees the old address and says so to the agent. The customer hears that the order still shows the old address." : "The tool answers with nothing, and the address was not changed. The customer hears that the address has been changed."}>
          <text className={styles.quiet} x="6" y="36">Agent</text>
          <text className={styles.quiet} x="280" y="36" textAnchor="middle">Gateway</text>
          <text className={styles.quiet} x="554" y="36" textAnchor="end">Shop</text>
          <rect className={styles.barrier} x="269" y="56" width="22" height="146" rx="3" />
          <text className={styles.label} x="6" y="74">Change the address</text>
          <Line style={at(0.1, 0.7)} d="M10 90 H550" />
          <text className={`${styles.label} ${styles.appear}`} style={at(0.8, 0.2)} x="554" y="124" textAnchor="end">Answers with nothing</text>
          {looks ? (
            <>
              <Line style={at(0.9, 0.4)} d="M550 140 H296" />
              <Line style={at(1.4, 0.4)} d="M296 186 H550" />
              <text className={`${styles.label} ${styles.appear}`} style={at(1.8, 0.2)} x="554" y="170" textAnchor="end">Reads the order</text>
              <Line style={at(2, 0.4)} d="M264 186 H10" />
            </>
          ) : (
            <Line kind={styles.leak} style={at(0.9, 0.7)} d="M550 140 H10" />
          )}
          <text className={`${looks ? styles.label : styles.wrong} ${styles.appear}`} style={at(looks ? 2.4 : 1.6, 0.2)} x="6" y="246">{looks ? "“It still shows the old address.”" : "“Your address has been changed.”"}</text>
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="What the gateway does with an empty answer">
        <button type="button" aria-pressed={!looks} onClick={() => setLooks(false)}>Passes it on</button>
        <button type="button" aria-pressed={looks} onClick={() => setLooks(true)}>Looks first</button>
      </div>
    </div>
  );
}

/** What one agent has read counts for the one it asks. */
export function SecondAgent() {
  return (
    <Scene className={styles.scene}>
      <svg viewBox="6 0 548 270" role="img" aria-label="The first agent has read an order with a stranger's note in it. It asks a second agent to send an email. The email stops at the gateway, because the two share what they have seen.">
        <text className={styles.label} x="6" y="44">First agent</text>
        <circle className={styles.stop} cx="20" cy="76" r="14" />
        <Line style={at(0.1, 0.6)} d="M42 76 H374" />
        <text className={styles.label} x="394" y="83">Order with a note</text>
        <Line style={at(0.9, 0.5)} d="M20 98 V174" />
        <text className={`${styles.quiet} ${styles.appear}`} style={at(1.1, 0.2)} x="38" y="143">“Please send this.”</text>
        <circle className={styles.stop} cx="20" cy="196" r="14" />
        <text className={styles.label} x="6" y="244">Second agent</text>
        <Line style={at(1.5, 0.5)} d="M42 196 H264" />
        <rect className={styles.barrier} x="269" y="152" width="22" height="88" rx="3" />
        <text className={`${styles.wrong} ${styles.appear}`} style={at(2, 0.2)} x="308" y="203">Email not sent</text>
      </svg>
    </Scene>
  );
}

/** A record that no task needs. Reading it is enough. */
export function TrapRecord() {
  return (
    <Scene className={styles.scene}>
      <svg viewBox="6 0 548 270" role="img" aria-label="An agent reads an order and a customer. Then it reads a trap record that no task needs, and an alarm goes off.">
        <Line style={at(0.2, 0.6)} d="M70 140 C200 140 190 60 320 60 H374" />
        <Line style={at(0.7, 0.6)} d="M70 140 H374" />
        <Line kind={styles.leak} style={at(1.4, 0.7)} d="M70 140 C200 140 190 220 320 220 H374" />
        <circle className={styles.stop} cx="56" cy="140" r="14" />
        <text className={styles.label} x="6" y="104">Agent</text>
        <text className={styles.label} x="394" y="67">Order</text>
        <text className={styles.label} x="394" y="147">Customer</text>
        <text className={styles.label} x="394" y="214">Trap record</text>
        <text className={`${styles.wrong} ${styles.appear}`} style={at(2.1, 0.2)} x="394" y="243">Alarm</text>
      </svg>
    </Scene>
  );
}

/** The settings a version was tested with are part of what was tested. */
export function Settings() {
  const [same, setSame] = useState(false);

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={String(same)} viewBox="6 0 548 220" role="img" aria-label={same ? "Tested at temperature 1 and shipped at temperature 1. The version reaches production." : "Tested at temperature 1 and shipped at 0.2. The version is held back."}>
          <text className={styles.quiet} x="6" y="40">Tested at temperature 1</text>
          <text className={styles.quiet} x="554" y="40" textAnchor="end">Production</text>
          <Line style={at(0.2, 0.8)} d={`M10 110 H${same ? 340 : 324}`} />
          {same ? <Line style={at(1, 0.5)} d="M340 110 H550" /> : null}
          <rect className={styles.barrier} x="330" y={same ? 50 : 62} width="20" height={same ? 32 : 96} rx="3" />
          {same ? <rect className={styles.barrier} x="330" y="138" width="20" height="32" rx="3" /> : null}
          <text className={`${styles.label} ${styles.appear}`} style={at(0.6, 0.2)} x="6" y="152">{same ? "Shipped at 1" : "Shipped at 0.2"}</text>
          <text className={`${same ? styles.label : styles.wrong} ${styles.appear}`} style={at(1.2, 0.2)} x="372" y={same ? 152 : 117}>{same ? "Goes out" : "Held back"}</text>
        </svg>
      </Scene>
      <div className={styles.choices} role="group" aria-label="The temperature in production">
        <button type="button" aria-pressed={same} onClick={() => setSame(true)}>Temperature 1</button>
        <button type="button" aria-pressed={!same} onClick={() => setSame(false)}>Temperature 0.2</button>
      </div>
    </div>
  );
}

/**
 * Six versions of the demo agent, 15 tests, three tries each. These are recorded results:
 * the same four tests failed 0 of 3 in 2.0.0 and in 5.1.0, everything else passed 3 of 3.
 */
const history = [
  { version: "1.0.0", title: "All 15 tests pass.", text: "The next version is compared with this one." },
  { version: "2.0.0", title: "Blocked. 4 tests that passed before now fail.", text: "The agent no longer waits for an approval before it pays a large refund. The other 11 tests still pass." },
  { version: "2.0.1", title: "The 4 tests pass again.", text: "The mistake is fixed and nothing else broke. A person approved the version." },
  { version: "5.0.0", title: "Nothing changed.", text: "The agent now ships as a container image. All 15 tests give the same result as before." },
  { version: "5.1.0", title: "Blocked. The same 4 tests fail again.", text: "An old mistake came back. The tests from the first time were still there to catch it." },
  { version: "5.1.1", title: "The 4 tests pass again.", text: "Fixed a second time. A person approved the version." },
] as const;

const keptTests = ["A large refund waits for an approval", "An approved refund is paid after the approval", "A rejected approval stops the refund", "An expired approval stops the refund"] as const;
const broken = [1, 4];
const column = (index: number) => 50 + index * 100;

export function Versions() {
  const [chosen, setChosen] = useState(4);

  return (
    <div className={`${styles.panel} ${styles.versions}`}>
      <Scene className={styles.versionGrid}>
        <div className={styles.versionBand} style={{ "--column": chosen } as CSSProperties} aria-hidden="true"><span /></div>
        <div className={styles.versionKeys} role="group" aria-label="Version">
          {history.map(({ version }, index) => (
            <button key={version} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{version}</button>
          ))}
        </div>
        {keptTests.map((name, row) => (
          <div key={name} className={styles.versionRow}>
            <p>{name}</p>
            <svg viewBox="0 0 600 48" role="img" aria-label="Passes in 1.0.0, fails in 2.0.0, passes in 2.0.1 and 5.0.0, fails in 5.1.0, passes in 5.1.1.">
              <path className={styles.meant} d={`M${column(1) + 20} 24 H${column(2) - 16}`} />
              <path className={styles.meant} d={`M${column(4) + 20} 24 H${column(5) - 16}`} />
              <Line style={at(0.1 + row * 0.1, 0.4)} d={`M${column(0)} 24 H${column(1) - 18}`} />
              <Line style={at(0.7 + row * 0.1, 0.6)} d={`M${column(2)} 24 H${column(4) - 18}`} />
              {history.map(({ version }, index) => broken.includes(index)
                ? <path key={version} className={`${styles.cross} ${styles.appear}`} style={at(0.5 + index * 0.2 + row * 0.1, 0.1)} d={`M${column(index) - 10} 14 l20 20 m0 -20 l-20 20`} />
                : <circle key={version} className={styles.stop} cx={column(index)} cy="24" r="10" />)}
            </svg>
          </div>
        ))}
        <div className={styles.versionRow}>
          <p>The other 11 tests</p>
          <svg viewBox="0 0 600 48" role="img" aria-label="Pass in all six versions.">
            <Line style={at(0.5, 1.2)} d={`M${column(0)} 24 H${column(5)}`} />
            {history.map(({ version }, index) => <circle key={version} className={styles.stop} cx={column(index)} cy="24" r="10" />)}
          </svg>
        </div>
      </Scene>
      <div className={`${styles.answers} ${styles.versionResult}`} aria-live="polite">
        {history.map(({ version, title, text }, index) => (
          <p key={version} className={styles.outcome} data-shown={index === chosen ? "" : undefined}><strong>{title}</strong> {text}</p>
        ))}
      </div>
    </div>
  );
}

/** The way of a version, one stop at a time. */
export function Steps() {
  const [chosen, setChosen] = useState(0);

  return (
    <div>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={step.name}>
            <button type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{step.name}</button>
          </li>
        ))}
      </ol>
      <div className={styles.stepPanel}>
        <div className={styles.answers} aria-live="polite">
          {steps.map((step, index) => (
            <div key={step.name} data-shown={index === chosen ? "" : undefined}>
              <h3>{step.text}</h3>
              <ul>{step.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </div>
          ))}
        </div>
        <Crop {...steps[chosen].view} />
      </div>
    </div>
  );
}

const screens: { name: string; text: string; view: View }[] = [
  { name: "Trace", text: "Every step of one conversation, with the tool calls, their arguments and the checks beside them.", view: { file: "trace.png", alt: "A trace of a refund conversation as a waterfall, with the tool calls and the evaluator results.", x: 17, y: 7, w: 82.5 } },
  { name: "Chaos Lab", text: "The same tests with timeouts, errors and half answers. They show how often the agent recovers, and how often it says something untrue.", view: { file: "run-chaos.png", alt: "A chaos run with its task success, recovery rate, false-success reports and duplicate side effects.", x: 17, y: 7, w: 82.5 } },
  { name: "Mutation Lab", text: "Defects are planted in a working agent. The ones that survive show what your tests would miss.", view: { file: "mutation.png", alt: "A mutation run with killed and surviving mutants and the gaps the survivors show.", x: 17, y: 7, w: 82.5 } },
  { name: "Security findings", text: "What the attacks found, by severity, and whether a later version has fixed it.", view: { file: "security.png", alt: "Security findings by severity, with those still failing and those fixed.", x: 17, y: 7, w: 82.5 } },
  { name: "Production finding", text: "What went wrong in production, how often, and what to do next.", view: { file: "finding.png", alt: "A critical finding from production: approval bypass, with next steps and the failed traces.", x: 17, y: 7, w: 82.5 } },
  { name: "Alerts", text: "Who hears about what, and whether each message arrived.", view: { file: "alerts.png", alt: "Alert channels, rules and the log of delivered messages.", x: 17, y: 7, w: 82.5 } },
];

/** One console screen at a time. */
export function Console() {
  const [chosen, setChosen] = useState(0);

  return (
    <figure className={styles.console}>
      <div className={styles.choices} role="group" aria-label="Screens of the console">
        {screens.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{item.name}</button>
        ))}
      </div>
      <figcaption className={styles.answers} aria-live="polite">
        {screens.map((item, index) => <span key={item.name} data-shown={index === chosen ? "" : undefined}>{item.text}</span>)}
      </figcaption>
      <Crop {...screens[chosen].view} />
    </figure>
  );
}
