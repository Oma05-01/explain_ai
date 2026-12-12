// Records what visitors open and say, so you can see where questions come up.
//
// Every event is kept in the visitor's browser (localStorage, for testing) and, if you set
// VITE_FEEDBACK_URL in a .env file, also sent there as JSON. Any endpoint that accepts a POST works:
// an n8n or Zapier webhook feeding a Google Sheet, Formspree, or your own server.
// Nothing personal is collected: just the stop, what was opened, and any typed feedback.

const URL = import.meta.env.VITE_FEEDBACK_URL;
const KEY = "ai-explorer-events";

export function track(event) {
  const payload = { ...event, at: new Date().toISOString(), page: location.hash.replace("#", "") || "tokens" };
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "[]");
    all.push(payload);
    localStorage.setItem(KEY, JSON.stringify(all.slice(-500)));
  } catch {
    // Storage can be unavailable (private mode); that's fine.
  }
  if (!URL) return;
  try {
    const body = JSON.stringify(payload);
    // Sent as plain text so browsers don't need an extra permission check; the body is JSON.
    if (navigator.sendBeacon) navigator.sendBeacon(URL, new Blob([body], { type: "text/plain" }));
    else fetch(URL, { method: "POST", headers: { "Content-Type": "text/plain" }, body, keepalive: true });
  } catch {
    // Never let tracking break the page.
  }
}

// For you while testing: run aiExplorerEvents() in the browser console to see what was recorded.
if (typeof window !== "undefined") {
  window.aiExplorerEvents = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  };
}
