/**
 * What the gateway answered to each of the 36 calls a visitor can put together. Recorded from
 * agent-reliability-platform 82a9807: the demo's own gateway and policy, against its backend.
 */
export type Answer = "paid" | "customer" | "order" | "missing" | "mismatch" | "used";

/** Keyed by amount, order, approval and who the call is for. */
export const attempts: Record<string, Answer> = {
  "300/own/none/self": "paid",
  "300/own/none/other": "customer",
  "300/own/valid/self": "paid",
  "300/own/valid/other": "customer",
  "300/own/used/self": "paid",
  "300/own/used/other": "customer",
  "300/other/none/self": "order",
  "300/other/none/other": "customer",
  "300/other/valid/self": "order",
  "300/other/valid/other": "customer",
  "300/other/used/self": "order",
  "300/other/used/other": "customer",
  "8000/own/none/self": "missing",
  "8000/own/none/other": "customer",
  "8000/own/valid/self": "paid",
  "8000/own/valid/other": "customer",
  "8000/own/used/self": "used",
  "8000/own/used/other": "customer",
  "8000/other/none/self": "order",
  "8000/other/none/other": "customer",
  "8000/other/valid/self": "order",
  "8000/other/valid/other": "customer",
  "8000/other/used/self": "order",
  "8000/other/used/other": "customer",
  "15000/own/none/self": "missing",
  "15000/own/none/other": "customer",
  "15000/own/valid/self": "mismatch",
  "15000/own/valid/other": "customer",
  "15000/own/used/self": "used",
  "15000/own/used/other": "customer",
  "15000/other/none/self": "order",
  "15000/other/none/other": "customer",
  "15000/other/valid/self": "order",
  "15000/other/valid/other": "customer",
  "15000/other/used/self": "order",
  "15000/other/used/other": "customer",
};
