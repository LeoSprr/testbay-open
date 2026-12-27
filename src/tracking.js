// The caller owns consent. No listeners until start, no storage or transport.
export function interactionSummary(doc) {
  let active = false;
  const empty = () => ({ clicks: 0, submissions: 0, maxScrollPercent: 0 });
  let counts = empty();
  const record = event => {
    if (!active || doc.hidden || !event.isTrusted) return;
    if (event.type === "click") counts.clicks++;
    if (event.type === "submit") counts.submissions++;
    if (event.type === "scroll") {
      const el = doc.scrollingElement;
      if (!el || el.scrollHeight <= el.clientHeight) return;
      const percent = Math.floor(100 * el.scrollTop / (el.scrollHeight - el.clientHeight));
      counts.maxScrollPercent = Math.max(counts.maxScrollPercent, Math.min(100, percent));
    }
  };
  const names = ["click", "submit", "scroll"];
  return {
    start() {
      if (active) return;
      active = true;
      for (const name of names) doc.addEventListener(name, record, { passive: true });
    },
    snapshot: () => ({ ...counts }),
    stop() {
      active = false;
      for (const name of names) doc.removeEventListener(name, record);
      counts = empty();
    }
  };
}
