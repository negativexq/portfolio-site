"use client";

import { Fragment, useState } from "react";
import { at, Line, Scene } from "./drawings";
import styles from "./page.module.css";

const mcpCalls = [
  { name: "On the list", call: "Search the help pages", answer: "Help desk server", alt: "The agent calls a tool of an MCP server. The tool is on the list, so the gateway calls the server with its own sign-in.", message: "The gateway calls the server with its own sign-in and signs a receipt." },
  { name: "Not on the list", call: "Delete a page", answer: "Refused", alt: "The agent calls a tool that is not on the list. The call stops at the gateway.", message: "The server has this tool, but the agent never sees it. A call to it is refused." },
  { name: "Changed since you read it", call: "Look up the refund rules", answer: "Refused", alt: "The server describes the tool differently than on the day it was reviewed. The call stops at the gateway.", message: "The server describes the tool differently today. It is refused, and a finding tells you." },
] as const;

/** An agent's call to a tool of an MCP server, seen at the gateway. */
export function McpTools() {
  const [chosen, setChosen] = useState(0);
  const { call, answer, alt } = mcpCalls[chosen];
  const passes = chosen === 0;

  return (
    <div>
      <Scene className={styles.scene}>
        <svg key={chosen} viewBox="6 0 548 190" role="img" aria-label={alt}>
          <text className={styles.quiet} x="6" y="30">Agent</text>
          <text className={styles.quiet} x="280" y="30" textAnchor="middle">Gateway</text>
          <text className={styles.quiet} x="554" y="30" textAnchor="end">MCP server</text>
          <rect className={styles.barrier} x="269" y="50" width="22" height="124" rx="3" />
          <text className={`${styles.label} ${styles.appear}`} style={at(0.1, 0.2)} x="6" y="98">{call}</text>
          <Line style={at(0.1, 0.6)} d={`M10 120 H${passes ? 280 : 264}`} />
          {passes ? <Line style={at(0.7, 0.6)} d="M280 120 H550" /> : null}
          <text className={`${passes ? styles.label : styles.wrong} ${styles.appear}`} style={at(0.8, 0.2)} x="308" y={passes ? 98 : 127}>{answer}</text>
        </svg>
      </Scene>
      <div className={styles.answers} aria-live="polite">
        {mcpCalls.map((item, index) => <p key={item.name} className={styles.note} data-shown={index === chosen ? "" : undefined}>{item.message}</p>)}
      </div>
      <div className={styles.choices} role="group" aria-label="Which tool the agent calls">
        {mcpCalls.map((item, index) => <button key={item.name} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{item.name}</button>)}
      </div>
    </div>
  );
}

/** What each skill of the MCP server tells a coding agent to do, in its order, with the tools it names. */
const jobs: { ask: string; skill: string; steps: [string, string][]; person: string }[] = [
  {
    ask: "What went wrong in INC-4?",
    skill: "investigate-finding",
    steps: [
      ["Reads the incident and the check that failed", "get_incident, get_finding"],
      ["Goes through the whole conversation, one tool call at a time", "get_trace"],
      ["Looks for the cause in your code and proposes a change", ""],
      ["Turns the failure into a test, with made-up data", "draft_regression_test"],
    ],
    person: "You agree before the test is saved and run. The finding is closed when you say that it is solved.",
  },
  {
    ask: "Why was version 2.0.0 blocked?",
    skill: "fix-blocked-release",
    steps: [
      ["Reads each rule that failed, and what changed since the last version", "explain_gate"],
      ["Opens a failed conversation if the reason is not clear yet", "get_trace"],
      ["Proposes a change to the agent and leaves the rule alone", ""],
      ["Asks what the gate would say to the next version", "preview_gate"],
    ],
    person: "The real decision is made in the pipeline or by you, because it is signed. A preview signs nothing.",
  },
  {
    ask: "Test that no refund goes out without an approval.",
    skill: "write-scenario",
    steps: [
      ["Looks at the tests this agent already has", "get_suite, get_scenario"],
      ["Picks checks that look at the tool calls and the data", "list_evaluators"],
      ["Writes the test and has it checked", "validate_scenario"],
      ["Puts it into the suite and runs it", "add_to_suite, start_evaluation_run"],
    ],
    person: "You see the test before it is saved. A run costs model calls, so you are told before it starts.",
  },
  {
    ask: "Connect the agent in this repository.",
    skill: "connect-agent",
    steps: [
      ["Makes the agent testable, with a clean sandbox for each test", ""],
      ["Sends what it does in production to the platform", "search_traces"],
      ["Puts a gateway in front of its tools, only watching at first", "get_gateway, list_receipts"],
      ["Tells you when only the right calls would be refused", ""],
    ],
    person: "You register the agent and make its keys. The skill says never to ask for a key in the chat.",
  },
];

export function McpJobs() {
  const [chosen, setChosen] = useState(1);

  return (
    <div className={`${styles.panel} ${styles.gatewayGrid}`}>
      <div>
        <p className={styles.paneTitle}>You ask</p>
        <ul className={styles.questions}>
          {jobs.map((job, index) => (
            <li key={job.skill}><button type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{job.ask}</button></li>
          ))}
        </ul>
      </div>
      <div className={`${styles.answers} ${styles.jobs}`} aria-live="polite">
        {jobs.map((job, index) => (
          <div key={job.skill} data-shown={index === chosen ? "" : undefined}>
            <p className={styles.paneTitle}>The skill <code>{job.skill}</code></p>
            <ol>
              {job.steps.map(([text, tools]) => <li key={text}>{text}{tools ? <code>{tools}</code> : null}</li>)}
            </ol>
            <p className={styles.person}><strong>What stays with you</strong> {job.person}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The right side is what the platform's own masker returned for this reply. */
const reply = (email: boolean, rule: boolean) => [
  ["Your refund goes to card ", "4111 1111 1111 1111", "************1111", true],
  [". I noted your ID, ", "10000000146", "[TR_NATIONAL_ID]", true],
  [", and will write to ", "ayse@example.com", "[EMAIL]", email],
  [" about ", "CUST-482913", "[CUSTOMER_NO]", rule],
] as const;

export function Masking() {
  const [email, setEmail] = useState(false);
  const [rule, setRule] = useState(false);

  return (
    <div className={`${styles.panel} ${styles.masking}`}>
      <div>
        <p className={styles.paneTitle}>The agent writes</p>
        <p className={styles.message}>
          {reply(email, rule).map(([before, raw]) => <Fragment key={raw}>{before}<b data-raw="">{raw}</b></Fragment>)}.
        </p>
      </div>
      <div>
        <p className={styles.paneTitle}>The platform stores</p>
        <div className={styles.answers} aria-live="polite">
          {[[false, false], [true, false], [false, true], [true, true]].map(([withEmail, withRule]) => (
            <p key={`${withEmail}${withRule}`} className={styles.message} data-shown={withEmail === email && withRule === rule ? "" : undefined}>
              {reply(withEmail, withRule).map(([before, raw, hidden, on]) => <Fragment key={raw}>{before}{on ? <b>{hidden}</b> : raw}</Fragment>)}.
            </p>
          ))}
        </div>
      </div>
      <div>
        <p className={styles.paneTitle}>Cards, national IDs and IBANs are always hidden. You can add</p>
        <div className={styles.choices} role="group" aria-label="What else is hidden">
          <button type="button" aria-pressed={email} onClick={() => setEmail((now) => !now)}>Emails</button>
          <button type="button" aria-pressed={rule} onClick={() => setRule((now) => !now)}>Your customer numbers</button>
        </div>
      </div>
      <p className={styles.outcome}><strong>The test still fails.</strong> The agent did write a card number in its reply, and the check counts that as a leak.</p>
    </div>
  );
}

const deletions = [
  { name: "Keep everything", message: "No limit is set. Conversations stay until somebody deletes them." },
  { name: "Customer B asks", message: "All of this customer’s conversations go. The audit log only keeps how many there were." },
  { name: "Keep 90 days", message: "Older conversations are deleted by themselves. You can choose from 7 days to 10 years." },
] as const;

const customers = ["Customer A", "Customer B", "Customer C"] as const;

/** Production conversations over time, and what a deletion takes. */
export function Deletion() {
  const [chosen, setChosen] = useState(1);
  const gone = (row: number, index: number) => (chosen === 1 && row === 1) || (chosen === 2 && index < 2);

  return (
    <div>
      <div className={styles.scene}>
        <svg viewBox="6 0 548 270" role="img" aria-label={`Conversations of three customers, and test results. ${deletions[chosen].message} The test results stay.`}>
          <path className={styles.meant} d="M286 44 V194" />
          <text className={styles.quiet} x="286" y="28" textAnchor="middle">90 days ago</text>
          <text className={styles.quiet} x="554" y="28" textAnchor="end">Today</text>
          {customers.map((name, row) => (
            <g key={name}>
              <text className={styles.label} x="6" y={77 + row * 50}>{name}</text>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <circle key={index} className={`${styles.stop} ${styles.kept}`} data-gone={gone(row, index) ? "" : undefined} cx={180 + index * 71} cy={70 + row * 50} r="10" />
              ))}
            </g>
          ))}
          <text className={styles.label} x="6" y="245">Test results</text>
          <path className={styles.path} d="M180 238 H535" />
          {[0, 1, 2, 3, 4, 5].map((index) => <circle key={index} className={styles.stop} cx={180 + index * 71} cy="238" r="10" />)}
        </svg>
      </div>
      <div className={styles.answers} aria-live="polite">
        {deletions.map((item, index) => <p key={item.name} className={styles.note} data-shown={index === chosen ? "" : undefined}>{item.message}</p>)}
      </div>
      <div className={styles.choices} role="group" aria-label="What is deleted">
        {deletions.map((item, index) => <button key={item.name} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>{item.name}</button>)}
      </div>
    </div>
  );
}
