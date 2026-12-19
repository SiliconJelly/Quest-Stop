// Drafted through Fireworks Nexus Auto. Edited and tested for Quest Stop.
const QuestPass = (() => {

  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

  function initial() {
    return { balance: 40, streak: 3, xp: 0, completed: [], pass: null, receipts: [] };
  }

  function finish(state, event) {
    const { id, day } = event;
    if (typeof id !== "string" || !id || typeof day !== "string" || !DAY_RE.test(day)) return state;
    if (state.completed.some((c) => c.id === id)) return state; // once per workout id
    const lastDay = state.completed.at(-1)?.day;
    if (lastDay && day < lastDay) return state;
    const consecutive = !lastDay || Date.parse(day) - Date.parse(lastDay) === 86400000;
    const streak = day === lastDay ? state.streak : (consecutive ? state.streak + 1 : 1);
    return {
      ...state,
      xp: state.xp + 20,
      balance: state.balance + 20,
      streak,
      completed: state.completed.concat({ id, day }),
    };
  }

  function issue(state, event) {
    const { code, now } = event;
    if (state.balance < 60 || !Number.isSafeInteger(now) || now < 0) return state;
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) return state; // six digits only
    if (state.receipts.some((r) => r.code === code)) return state; // never reuse consumed code
    if (state.pass && now < state.pass.expires) return state; // active pass; reissue allowed after expiry
    return { ...state, pass: { code, expires: now + 120000 } };
  }

  function cancel(state) {
    if (!state.pass) return state;
    return { ...state, pass: null };
  }

  function collect(state, event) {
    const { code, now } = event;
    const pass = state.pass;
    if (!Number.isSafeInteger(now) || !pass || now < pass.expires - 120000 || pass.code !== code || now >= pass.expires) return state; // exact match, before expiry
    if (state.balance < 60) return state; // cannot deduct
    return {
      ...state,
      balance: state.balance - 60,
      pass: null,
      receipts: state.receipts.concat({ code, now }),
    };
  }

  function reduce(state, event) {
    if (!state || !event || typeof event !== "object") return state;
    switch (event.type) {
      case "finish": return finish(state, event);
      case "issue": return issue(state, event);
      case "cancel": return cancel(state, event);
      case "collect": return collect(state, event);
      default: return state;
    }
  }

  return { initial, reduce };
})();

globalThis.QuestPass = QuestPass;
