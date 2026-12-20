/* Optional cloud save. The app is local-first: everything works without an account.
   When signed in, events are also written to Supabase (queued offline, flushed when possible). */
(function () {
  "use strict";
  const cfg = window.GYM_CONFIG || {};
  const QKEY = "analyst-gym-queue-v1";
  const listeners = [];
  let sb = null, session = null;

  const enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase && window.supabase.createClient);
  if (enabled) {
    sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  }

  const readQ = () => { try { return JSON.parse(localStorage.getItem(QKEY) || "[]"); } catch (e) { return []; } };
  const writeQ = (q) => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-2000))); } catch (e) { /* ignore */ } };
  const emit = () => listeners.forEach((f) => { try { f(); } catch (e) { /* ignore */ } });

  const ready = (async () => {
    if (!enabled) return;
    try { const r = await sb.auth.getSession(); session = r.data.session; } catch (e) { session = null; }
    let prev = session && session.user ? session.user.id : null;
    sb.auth.onAuthStateChange((ev, s) => { session = s; const id = s && s.user ? s.user.id : null; if (s) flush(); if (id !== prev) { prev = id; emit(); } });
    if (session) flush();
  })();

  async function flush() {
    if (!enabled || !session || flush.busy) return;
    flush.busy = true;
    try {
      let q = readQ();
      while (q.length) {
        const batch = q.slice(0, 50);
        const attempts = batch.filter((x) => x.t === "attempt").map((x) => x.row);
        const checks = batch.filter((x) => x.t === "check").map((x) => x.row);
        const unchecks = batch.filter((x) => x.t === "uncheck").map((x) => x.row.item_id);
        if (attempts.length) { const { error } = await sb.from("attempts").insert(attempts); if (error) throw error; }
        if (checks.length) { const { error } = await sb.from("checklist").upsert(checks, { onConflict: "user_id,item_id" }); if (error) throw error; }
        if (unchecks.length) { const { error } = await sb.from("checklist").delete().in("item_id", unchecks); if (error) throw error; }
        q = q.slice(batch.length); writeQ(q);
      }
    } catch (e) { /* keep the queue and retry later */ }
    flush.busy = false;
  }
  window.addEventListener("online", flush);

  function enqueue(item) {
    if (!enabled || !session) return;
    const q = readQ(); q.push(item); writeQ(q); flush();
  }

  const api = {
    enabled, ready,
    user: () => (session && session.user) || null,
    onChange: (f) => listeners.push(f),
    redirect: () => location.origin + location.pathname,

    async signInEmail(email) {
      if (!enabled) return { error: { message: "Cloud save is not configured." } };
      return sb.auth.signInWithOtp({ email, options: { emailRedirectTo: api.redirect(), shouldCreateUser: true } });
    },
    async verifyCode(email, token) {
      if (!enabled) return { error: { message: "Cloud save is not configured." } };
      return sb.auth.verifyOtp({ email, token, type: "email" });
    },
    async signInOAuth(provider) {
      if (!enabled) return { error: { message: "Cloud save is not configured." } };
      return sb.auth.signInWithOAuth({ provider, options: { redirectTo: api.redirect() } });
    },
    async signOut() { if (enabled) await sb.auth.signOut(); session = null; emit(); },

    logAttempt(topic, correct, questionId, src) {
      enqueue({ t: "attempt", row: { topic, correct: !!correct, question_id: questionId == null ? null : String(questionId), src: src || "drill", at: new Date().toISOString() } });
    },
    setChecklist(itemId, done) {
      if (!session) return;
      enqueue(done ? { t: "check", row: { user_id: session.user.id, item_id: itemId, done_at: new Date().toISOString() } } : { t: "uncheck", row: { item_id: itemId } });
    },

    async pull(sinceDays) {
      if (!enabled || !session) return null;
      await flush();
      const since = new Date(Date.now() - (sinceDays || 120) * 86400000).toISOString();
      const [a, c, s, r, st] = await Promise.all([
        sb.from("attempts").select("topic,question_id,correct,src,at").gte("at", since).order("at", { ascending: true }).limit(20000),
        sb.from("checklist").select("item_id,done_at"),
        sb.from("sessions").select("id,kind,score,note,at").order("at", { ascending: false }).limit(200),
        sb.from("weekly_reviews").select("week_start,wins,fix,if_then").order("week_start", { ascending: false }).limit(52),
        sb.from("settings").select("weekly_goal").maybeSingle()
      ]);
      const err = [a, c, s, r, st].find((x) => x.error);
      if (err) throw new Error(err.error.message);
      return { attempts: a.data || [], checklist: c.data || [], sessions: s.data || [], reviews: r.data || [], goal: st.data ? st.data.weekly_goal : 5 };
    },

    async migrateLocal(stats, done) {
      /* One-time upload of pre-sign-in progress. Flagged src='migrated' so weekly charts ignore it. */
      if (!enabled || !session) return;
      const rows = [];
      Object.keys(stats || {}).forEach((d) => { const s = stats[d]; for (let i = 0; i < Math.min(s.r, 250); i++) rows.push({ topic: d, correct: true, src: "migrated" }); for (let i = 0; i < Math.min(s.w, 250); i++) rows.push({ topic: d, correct: false, src: "migrated" }); });
      if (rows.length) { const { error } = await sb.from("attempts").insert(rows); if (error) throw error; }
      const checks = Object.keys(done || {}).map((id) => ({ user_id: session.user.id, item_id: id }));
      if (checks.length) { const { error } = await sb.from("checklist").upsert(checks, { onConflict: "user_id,item_id" }); if (error) throw error; }
    },

    async saveReview(weekStart, v) {
      const { error } = await sb.from("weekly_reviews").upsert({ user_id: session.user.id, week_start: weekStart, wins: v.wins || null, fix: v.fix || null, if_then: v.if_then || null, updated_at: new Date().toISOString() }, { onConflict: "user_id,week_start" });
      if (error) throw new Error(error.message);
    },
    async addSession(v) {
      const { error } = await sb.from("sessions").insert({ kind: v.kind, score: v.score || null, note: v.note || null });
      if (error) throw new Error(error.message);
    },
    async saveGoal(n) {
      const { error } = await sb.from("settings").upsert({ user_id: session.user.id, weekly_goal: n }, { onConflict: "user_id" });
      if (error) throw new Error(error.message);
    },
    async deleteAccount() {
      const { error } = await sb.rpc("delete_my_account");
      if (error) throw new Error(error.message);
      writeQ([]); await api.signOut();
    }
  };
  window.Sync = api;
})();
