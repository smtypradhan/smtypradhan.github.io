/* Analyst Interview Gym: app logic. Data lives in data.js. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  /* ---------- progress ---------- */
  const KEY = "analyst-gym-v1";
  let S = { done: {}, stats: {}, missed: [], xp: 0, streak: 0, best: {} };
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* no storage */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } renderScore(); }
  function renderScore() {
    const tot = Object.values(S.stats).reduce((a, s) => a + s.r + s.w, 0);
    const ok = Object.values(S.stats).reduce((a, s) => a + s.r, 0);
    $("#sx").textContent = S.xp;
    $("#ss").textContent = S.streak;
    $("#sa").textContent = tot ? Math.round((ok / tot) * 100) + "%" : "--";
  }
  function record(dom, right, id, src) {
    if (window.Sync) Sync.logAttempt(dom, right, id, src || "drill");
    const s = S.stats[dom] || (S.stats[dom] = { r: 0, w: 0 });
    if (right) { s.r++; S.xp += 10; S.streak++; S.missed = S.missed.filter((x) => x !== id); }
    else { s.w++; S.streak = 0; if (id != null && !S.missed.includes(id)) S.missed.push(id); }
    save();
  }
  const tagEl = (d) => h("span", { class: "tag", style: "background:" + DOMAINS[d].hue }, DOMAINS[d].short);

  /* ---------- tabs ---------- */
  const TABS = [["roadmap", "Roadmap"], ["weekly", "Weekly"], ["drill", "Drill"], ["games", "Games"], ["cases", "Cases"], ["guides", "Talking guides"], ["coach", "AI coaches"]];
  const views = { roadmap, weekly, drill, games, cases, guides, coach };
  let cur = "roadmap";
  function show(name) {
    if (!views[name]) name = "roadmap";
    cur = name;
    document.querySelectorAll("nav.tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.t === name)));
    const m = clear($("#main"));
    views[name](m);
    if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
  }
  function buildTabs() {
    const nav = $("nav.tabs");
    TABS.forEach(([k, label]) => nav.append(h("button", { role: "tab", "data-t": k, "aria-selected": "false", onclick: () => show(k) }, label)));
  }

  /* ---------- roadmap ---------- */
  function domainPct(d) {
    const s = S.stats[d]; const acc = s && s.r + s.w ? s.r / (s.r + s.w) : 0;
    const n = (S.stats[d] ? S.stats[d].r + S.stats[d].w : 0);
    const conf = Math.min(1, n / 8);
    const list = CHECKLIST[d]; const dn = list.filter((_, i) => S.done[d + i]).length / list.length;
    return Math.round((acc * conf * 0.6 + dn * 0.4) * 100);
  }
  function roadmap(m) {
    m.append(h("div", { class: "stack" },
      h("div", { class: "card" },
        h("h2", { class: "sec" }, "The interview loop"),
        h("p", { class: "lede" }, "Typical data analyst loop, adapted from DataCamp's prep guide. Stage 3 is where SQL and Python get graded on logic and communication, not only a running query."),
        h("div", { class: "tw" }, h("table", null,
          h("thead", null, h("tr", null, ["Stage", "What they test", "Your prep"].map((t) => h("th", null, t)))),
          h("tbody", null, STAGES.map((r) => h("tr", null, h("td", null, r.stage), h("td", null, r.focus), h("td", null, r.prep))))))),
      h("div", { class: "card" },
        h("h2", { class: "sec" }, "Readiness by topic"),
        h("p", { class: "lede" }, "Blends drill accuracy (60%) with checklist completion (40%). Answer at least 8 questions in a topic to unlock full weight."),
        h("div", { class: "stack" }, Object.keys(DOMAINS).map((d) => {
          const p = domainPct(d);
          return h("div", null, h("div", { class: "row", style: "justify-content:space-between" }, h("span", null, tagEl(d), " ", h("b", null, DOMAINS[d].name)), h("span", { class: "mono" }, p + "%")),
            h("div", { class: "meter", role: "img", "aria-label": DOMAINS[d].name + " readiness " + p + " percent" }, h("i", { style: "width:" + p + "%" })));
        }))),
      h("div", { class: "grid2" }, Object.keys(DOMAINS).map((d) =>
        h("div", { class: "card" }, h("h3", { style: "margin-bottom:6px" }, tagEl(d), " ", DOMAINS[d].name),
          CHECKLIST[d].map((t, i) => {
            const id = d + i;
            return h("label", { class: "check" }, h("input", { type: "checkbox", id: "ck-" + id, checked: !!S.done[id], onchange: (e) => { if (e.target.checked) S.done[id] = true; else delete S.done[id]; save(); if (window.Sync) Sync.setChecklist(id, e.target.checked); } }), h("span", null, t));
          })))),
      h("div", { class: "card" },
        h("h2", { class: "sec" }, "Two-week sprint"),
        h("div", { class: "tw" }, h("table", null,
          h("thead", null, h("tr", null, ["Days", "Focus", "Daily routine"].map((t) => h("th", null, t)))),
          h("tbody", null, [
            ["1-3", "SQL fundamentals and windows", "8 drill questions, 2 live problems with the SQL Interviewer"],
            ["4-6", "Stats and experimentation", "Test Picker game, one full A/B design out loud"],
            ["7-8", "Python and spreadsheets", "One messy dataset cleaned in pandas and in Excel"],
            ["9-10", "BI and storytelling", "Critique 3 dashboards, write 3 claim-style chart titles"],
            ["11-12", "Cases and behavioral", "2 industry cases, 6 STAR stories rehearsed"],
            ["13-14", "Full mock loop", "Run every coach once, review the missed list"]
          ].map((r) => h("tr", null, h("td", null, r[0]), h("td", null, r[1]), h("td", null, r[2]))))))),
      h("div", { class: "card muted" }, "Source for the loop and question groups: ", h("a", { href: "https://www.datacamp.com/blog/how-to-prepare-for-a-data-analyst-interview", target: "_blank", rel: "noopener" }, "DataCamp, How to prepare for a data analyst interview"), ". Spreadsheet, experimentation and storytelling drills are added here because the guide covers them only briefly.")));
  }

  /* ---------- drill ---------- */
  let drillSel = "all";
  function drill(m) {
    const chips = h("div", { class: "row" });
    const opts = [["all", "All topics"], ...Object.keys(DOMAINS).map((d) => [d, DOMAINS[d].name]), ["missed", "Missed (" + S.missed.length + ")"]];
    opts.forEach(([k, label]) => chips.append(h("button", { class: "chip", "aria-pressed": String(drillSel === k), onclick: () => { drillSel = k; show("drill"); } }, label)));
    const area = h("div");
    m.append(h("div", { class: "stack" }, h("div", { class: "card" }, h("h2", { class: "sec" }, "Quiz drill"), h("p", { class: "lede" }, "Rounds of 8 shuffled questions. Each answer explains the reasoning you should say out loud. +10 XP per correct answer."), chips, h("div", { style: "margin-top:14px" }, h("button", { class: "btn", id: "go", onclick: () => startRound(area) }, "Start a round"))), area));
  }
  function startRound(area) {
    let pool = QUESTIONS.map((q, i) => Object.assign({ id: i }, q));
    if (drillSel === "missed") pool = pool.filter((q) => S.missed.includes(q.id));
    else if (drillSel !== "all") pool = pool.filter((q) => q.d === drillSel);
    if (!pool.length) { clear(area).append(h("div", { class: "card" }, "No questions here yet. Pick another topic or answer some questions first.")); return; }
    const set = shuffle(pool).slice(0, 8);
    let i = 0, right = 0; const log = [];
    const next = () => {
      clear(area);
      if (i >= set.length) {
        const by = {}; log.forEach((l) => { by[l.d] = by[l.d] || [0, 0]; by[l.d][1]++; if (l.ok) by[l.d][0]++; });
        area.append(h("div", { class: "card" }, h("div", { class: "big" }, right + " / " + set.length),
          h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Topic", "Correct"].map((t) => h("th", null, t)))), h("tbody", null, Object.keys(by).map((d) => h("tr", null, h("td", null, DOMAINS[d].name), h("td", null, by[d][0] + " of " + by[d][1])))))),
          h("p", { class: "muted" }, right >= 7 ? "Interview-ready on this set. Raise difficulty by switching topics." : "Review the missed list, then talk each explanation out loud before retrying."),
          h("div", { class: "row" }, h("button", { class: "btn", onclick: () => show("drill") }, "New round"), h("button", { class: "btn ghost", onclick: () => { drillSel = "missed"; show("drill"); } }, "Review missed"))));
        return;
      }
      const q = set[i];
      const order = shuffle(q.o.map((t, k) => ({ t, k })));
      const box = h("div", { class: "opts" });
      const fb = h("div");
      order.forEach((o) => {
        const b = h("button", { class: "opt", onclick: () => {
          const ok = o.k === q.a;
          box.querySelectorAll("button").forEach((x) => (x.disabled = true));
          b.classList.add(ok ? "right" : "wrong");
          if (!ok) box.querySelectorAll("button")[order.findIndex((z) => z.k === q.a)].classList.add("right");
          if (ok) right++;
          log.push({ d: q.d, ok }); record(q.d, ok, q.id);
          fb.append(h("div", { class: "why" }, h("b", null, ok ? "Correct. " : "Not quite. "), q.why),
            h("div", { style: "margin-top:12px" }, h("button", { class: "btn", onclick: () => { i++; next(); } }, i + 1 === set.length ? "See results" : "Next question")));
        } }, o.t);
        box.append(b);
      });
      area.append(h("div", { class: "card" }, h("div", { class: "row", style: "justify-content:space-between" }, h("span", null, tagEl(q.d), " ", h("span", { class: "muted mono" }, "Level " + q.lvl)), h("span", { class: "mono muted" }, (i + 1) + " / " + set.length)), h("div", { class: "qtext" }, q.q), box, fb));
    };
    next();
  }

  /* ---------- games ---------- */
  function games(m) {
    const area = h("div", { style: "margin-top:16px" });
    const items = [
      ["Speed Round", "60 seconds, true or false. Build a streak and bust myths.", () => speed(area)],
      ["Test Picker", TESTPICK.blurb, () => match(area, TESTPICK)],
      ["Chart Match", CHARTPICK.blurb, () => match(area, CHARTPICK)],
      ["Query Order", "Arrange SQL clauses in logical execution order.", () => order(area)]
    ];
    m.append(h("h2", { class: "sec" }, "Games"), h("div", { class: "grid2" }, items.map(([t, d, fn]) => h("button", { class: "gcard", onclick: fn }, h("h3", null, t), h("span", { class: "muted" }, d)))), area);
  }
  function speed(area) {
    clear(area);
    const set = shuffle(SPEED); let i = 0, score = 0, t = 60, run = 0, bestRun = 0, timer;
    const clock = h("div", { class: "timer" }, "60");
    const body = h("div");
    const end = () => {
      clearInterval(timer);
      const prev = S.best.speed || 0; if (score > prev) S.best.speed = score; S.xp += score * 2; save();
      clear(body).append(h("div", { class: "big" }, score + " points"), h("p", { class: "muted" }, "Best streak " + bestRun + ". Personal best " + S.best.speed + "."), h("button", { class: "btn", onclick: () => speed(area) }, "Play again"));
    };
    const ask = () => {
      if (i >= set.length) return end();
      const [txt, ans, why] = set[i];
      clear(body).append(h("div", { class: "qtext" }, txt), h("div", { class: "row" },
        [true, false].map((v) => h("button", { class: "btn" + (v ? "" : " ghost"), onclick: () => {
          const ok = v === ans; if (ok) { score++; run++; bestRun = Math.max(bestRun, run); } else run = 0;
          record("stat", ok, null, "speed"); i++;
          clear(body).append(h("div", { class: "why" }, h("b", null, ok ? "Yes. " : "Nope. "), why));
          setTimeout(ask, ok ? 450 : 1400);
        } }, v ? "True" : "False"))));
    };
    area.append(h("div", { class: "card" }, h("div", { class: "row", style: "justify-content:space-between" }, h("h3", null, "Speed Round"), clock), body));
    ask();
    timer = setInterval(() => { t--; clock.textContent = t; if (t <= 0) end(); }, 1000);
  }
  function match(area, G) {
    clear(area);
    const set = shuffle(G.items); let i = 0, ok = 0;
    const holder = h("div");
    const step = () => {
      clear(holder);
      if (i >= set.length) { S.xp += ok * 5; save(); holder.append(h("div", { class: "big" }, ok + " / " + set.length), h("button", { class: "btn", onclick: () => match(area, G) }, "Play again")); return; }
      const [sc, a, why] = set[i]; const fb = h("div");
      const grid = h("div", { class: "row" });
      G.opts.forEach((o, k) => grid.append(h("button", { class: "chip", onclick: () => {
        const good = k === a; if (good) ok++;
        grid.querySelectorAll("button").forEach((b, kk) => { b.disabled = true; if (kk === a) b.style.cssText = "background:var(--good);color:#fff;border-color:var(--good)"; });
        if (!good) grid.querySelectorAll("button")[k].style.cssText = "background:var(--bad);color:#fff;border-color:var(--bad)";
        record("stat", good, null, "match");
        fb.append(h("div", { class: "why" }, h("b", null, good ? "Correct. " : "Answer: " + G.opts[a] + ". "), why), h("div", { style: "margin-top:10px" }, h("button", { class: "btn", onclick: () => { i++; step(); } }, "Next")));
      } }, o)));
      holder.append(h("div", { class: "muted mono" }, (i + 1) + " / " + set.length), h("div", { class: "qtext" }, sc), grid, fb);
    };
    area.append(h("div", { class: "card" }, h("h3", null, G.title), holder)); step();
  }
  function order(area) {
    clear(area);
    let n = 0;
    const go = () => {
      const g = ORDERGAME[n % ORDERGAME.length]; n++;
      const picked = []; const slot = h("div", { class: "slot", "aria-label": "Your order" }); const pool = h("div", { class: "row" }); const fb = h("div");
      shuffle(g.sql).forEach((c) => pool.append(h("button", { class: "tile", onclick: (e) => { picked.push(c); e.target.disabled = true; e.target.style.opacity = .3; slot.append(h("span", { class: "tile" }, picked.length + ". " + c)); } }, c)));
      const check = h("button", { class: "btn", onclick: () => {
        const good = picked.length === g.sql.length && picked.every((c, i) => c === g.sql[i]);
        record("sql", good, null, "order");
        clear(fb).append(h("div", { class: "why" }, h("b", null, good ? "Correct. " : "Not yet. Correct order: " + g.sql.join(" > ") + ". "), g.tip), h("div", { style: "margin-top:10px" }, h("button", { class: "btn", onclick: go }, "Next puzzle")));
      } }, "Check order");
      clear(area).append(h("div", { class: "card stack" }, h("h3", null, "Query Order"), h("p", { class: "lede" }, "Tap the clauses in the order the database logically evaluates them."), slot, pool, h("div", { class: "row" }, check, h("button", { class: "btn ghost", onclick: () => { n--; go(); } }, "Reset")), fb));
    };
    go();
  }

  /* ---------- cases ---------- */
  function cases(m) {
    const area = h("div", { style: "margin-top:16px" });
    m.append(h("h2", { class: "sec" }, "Industry case drills"), h("p", { class: "lede" }, "Read the scenario, plan your approach out loud for two minutes, then reveal the framework and compare."),
      h("div", { class: "grid2" }, CASES.map((c) => h("button", { class: "gcard", onclick: () => openCase(area, c) }, h("span", { class: "tag", style: "background:var(--ink)" }, c.industry), h("h3", { style: "margin-top:8px" }, c.title)))), area);
  }
  function openCase(area, c) {
    const reveal = h("div");
    const list = (a) => h("ul", { class: "tight" }, a.map((x) => h("li", null, x)));
    clear(area).append(h("div", { class: "card stack" },
      h("h3", null, c.title), h("div", { class: "why", style: "margin-top:0" }, h("b", null, "Market context. "), c.trend),
      h("p", null, h("b", null, "Scenario. "), c.scenario),
      h("label", { for: "plan", class: "muted" }, "Your approach (stays on this page)"), h("textarea", { id: "plan", placeholder: "Clarify, structure, segment, hypothesize, recommend..." }),
      h("div", { class: "row" }, h("button", { class: "btn", onclick: () => {
        clear(reveal).append(h("div", { class: "stack" },
          h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, h("th", null, "Step"), h("th", null, "What to say"))), h("tbody", null, c.steps.map((s, i) => h("tr", null, h("td", null, String(i + 1)), h("td", null, s)))))),
          h("div", { class: "grid2" }, h("div", null, h("b", null, "Metrics to name"), list(c.metrics)), h("div", null, h("b", null, "Pitfalls"), list(c.pitfalls))),
          h("div", null, h("b", null, "Expect these follow-ups"), list(c.follow))));
        S.xp += 15; save();
      } }, "Reveal framework"), h("button", { class: "btn ghost", onclick: () => { coachSel = "case"; show("coach"); } }, "Rehearse with the Case Interviewer")), reveal));
    area.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- guides ---------- */
  function copy(text, btn) {
    const done = () => { const o = btn.textContent; btn.textContent = "Copied"; setTimeout(() => (btn.textContent = o), 1200); };
    try { navigator.clipboard.writeText(text).then(done, () => { btn.textContent = "Select and copy manually"; }); } catch (e) { btn.textContent = "Select and copy manually"; }
  }
  function guides(m) {
    m.append(h("h2", { class: "sec" }, "Interview talking guides"), h("p", { class: "lede" }, "Scripts and structures to rehearse. Replace the brackets with your own proof points, then say them out loud."));
    GUIDES.forEach((g, i) => {
      const cb = h("button", { class: "btn ghost", onclick: (e) => copy(g.say, e.target) }, "Copy script");
      m.append(h("details", { class: "g", open: i === 0 }, h("summary", null, h("span", { class: "tag", style: "background:var(--ink)" }, g.tag), g.title),
        h("div", { class: "in" },
          h("div", { class: "tw" }, h("table", null, h("tbody", null, g.rows.map((r) => h("tr", null, h("td", null, r[0]), h("td", null, r[1])))))),
          h("div", { class: "say" }, g.say), h("div", { class: "muted" }, g.example),
          h("div", null, h("b", null, "Avoid"), h("ul", { class: "tight" }, g.avoid.map((x) => h("li", null, x)))), h("div", null, cb))));
    });
  }

  /* ---------- AI coaches ---------- */
  let coachSel = "sql"; const chats = {}; let sample = null, sampleChecked = false, busy = false;
  function snapshotChats() { try { window.claude && window.claude.hot && window.claude.hot.snapshot(() => ({ chats })); } catch (e) { /* ignore */ } }
  function coach(m) {
    const a = AGENTS.find((x) => x.id === coachSel) || AGENTS[0];
    const chat = chats[a.id] || (chats[a.id] = []);
    const list = h("div", { class: "stack" }, AGENTS.map((x) => h("button", { class: "agent", "aria-pressed": String(x.id === a.id), onclick: () => { coachSel = x.id; show("coach"); } }, tagEl(x.d), " ", h("b", null, x.name), h("div", { class: "muted", style: "font-size:.85rem" }, x.intro))));
    const log = h("div", { class: "log", "aria-live": "polite" });
    const input = h("textarea", { id: "ans", placeholder: "Type your answer. Think out loud like you would in the room." });
    const status = h("div", { class: "muted", style: "font-size:.85rem" });
    const sendBtn = h("button", { class: "btn", id: "send" }, "Send");
    const startBtn = h("button", { class: "btn" }, "Start session");
    const draw = () => {
      clear(log);
      if (!chat.length) log.append(h("div", { class: "msg ai" }, a.name + ": " + a.intro + " Press Start session. The coach runs on your own Claude, replies take a few seconds, and it ends each session with a scorecard."));
      chat.slice(1).forEach((c) => log.append(h("div", { class: "msg " + (c.role === "user" ? "me" : "ai") }, c.content)));
      log.scrollTop = log.scrollHeight;
      const live = !!sample;
      startBtn.style.display = chat.length ? "none" : "";
      sendBtn.disabled = !live || busy || !chat.length; startBtn.disabled = !live || busy; input.disabled = !chat.length;
      status.textContent = !sampleChecked ? "Connecting the live coach..." : live ? "" : "Live coaching is unavailable in this view. Copy the agent prompt below and paste it into a Claude chat or project to run the same coach there.";
    };
    async function call() {
      busy = true; draw();
      const reply = h("div", { class: "msg ai" }, "Thinking..."); log.append(reply);
      const input2 = chat.map((c, i) => (i === 0 ? { role: "user", content: a.prompt + "\n\nCandidate message: " + c.content } : c));
      try {
        const r = await sample(input2, { modelTier: "default", cache: false, onText: (t) => { reply.textContent = t.text; log.scrollTop = log.scrollHeight; } });
        chat.push({ role: "assistant", content: r.text });
      } catch (e) {
        if (e && e.code === "not_granted") status.textContent = "Live coaching needs permission to ask Claude. Reload and accept the prompt.";
        else status.textContent = "The coach hit a limit (" + ((e && e.message) || "unknown") + "). Wait a moment and send again.";
        if (chat.length && chat[chat.length - 1].role === "user") chat.pop();
      }
      busy = false; snapshotChats(); draw();
    }
    startBtn.addEventListener("click", () => { chat.push({ role: "user", content: a.start }); call(); });
    sendBtn.addEventListener("click", () => { const v = input.value.trim(); if (!v || busy) return; input.value = ""; chat.push({ role: "user", content: v }); call(); });
    const reset = h("button", { class: "btn ghost", onclick: () => { chats[a.id] = []; show("coach"); } }, "Reset session");
    const cp = h("button", { class: "btn ghost", onclick: (e) => copy(a.prompt, e.target) }, "Copy agent prompt");
    m.append(h("div", { class: "coachgrid" }, h("div", null, h("h2", { class: "sec" }, "AI coaches"), list),
      h("div", { class: "card chat" }, h("div", null, h("div", { class: "row", style: "justify-content:space-between" }, h("h3", null, a.name), h("div", { class: "row" }, cp, reset)), status, log),
        h("div", { class: "stack", style: "margin-top:10px" }, input, h("div", { class: "row" }, startBtn, sendBtn)))));
    draw();
    if (!sampleChecked) resolveSample().then(() => { if (cur === "coach") draw(); });
  }
  async function resolveSample() {
    try { sample = window.claude && window.claude.use ? await window.claude.use("sample") : null; } catch (e) { sample = null; }
    sampleChecked = true;
  }


  /* ---------- account, cloud sync and weekly view ---------- */
  const CLOUD = () => !!(window.Sync && Sync.enabled);
  let cloud = null, cloudErr = "";
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  function weekStart(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  const fmtDay = (iso) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  async function syncDown() {
    if (!CLOUD() || !Sync.user()) { cloud = null; return; }
    try {
      let d = await Sync.pull(365);
      if (!d.attempts.length && !d.checklist.length && (Object.keys(S.stats).length || Object.keys(S.done).length)) {
        await Sync.migrateLocal(S.stats, S.done); d = await Sync.pull(365);
      }
      const stats = {}, last = {}; let ok = 0;
      d.attempts.forEach((a) => { const t = stats[a.topic] || (stats[a.topic] = { r: 0, w: 0 }); if (a.correct) { t.r++; ok++; } else t.w++; if (a.src === "drill" && a.question_id != null) last[a.question_id] = a.correct; });
      S.stats = stats; S.done = {}; d.checklist.forEach((c) => (S.done[c.item_id] = true));
      S.missed = Object.keys(last).filter((k) => !last[k]).map(Number);
      S.xp = Math.max(S.xp, ok * 10); cloud = d; cloudErr = ""; save();
    } catch (e) { cloudErr = "Could not load your saved progress (" + e.message + "). Your local progress is safe."; }
  }

  function weekStats() {
    const rows = {};
    ((cloud && cloud.attempts) || []).filter((a) => a.src !== "migrated").forEach((a) => {
      const d = new Date(a.at), k = ymd(weekStart(d)); const w = rows[k] || (rows[k] = { days: new Set(), n: 0, ok: 0, topics: {} });
      w.days.add(ymd(d)); w.n++; if (a.correct) w.ok++;
      const t = w.topics[a.topic] || (w.topics[a.topic] = { n: 0, ok: 0 }); t.n++; if (a.correct) t.ok++;
    });
    return rows;
  }

  function openAccount() {
    if (!CLOUD()) return;
    const dlg = h("dialog", { class: "dlg", "aria-label": "Account" });
    const msg = h("p", { class: "muted", role: "status" });
    const email = h("input", { id: "acct-email", type: "email", autocomplete: "email", placeholder: "you@example.com", class: "inp" });
    const code = h("input", { id: "acct-code", inputmode: "numeric", autocomplete: "one-time-code", placeholder: "6-digit code (if your email has one)", class: "inp", style: "display:none" });
    const send = h("button", { class: "btn" }, "Email me a sign-in link");
    const user = Sync.user();
    if (user) {
      dlg.append(h("h3", null, "Signed in"), h("p", null, user.email || "your account"), h("p", { class: "muted" }, "Your progress syncs to your account. Sign out clears nothing you saved in the cloud."),
        h("div", { class: "row" }, h("button", { class: "btn", onclick: async () => { await Sync.signOut(); dlg.close(); cloud = null; show(cur); } }, "Sign out"), h("button", { class: "btn ghost", onclick: () => dlg.close() }, "Close")));
    } else {
      send.addEventListener("click", async () => {
        const v = email.value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { msg.textContent = "Enter a valid email address."; return; }
        send.disabled = true; msg.textContent = "Sending...";
        const r = await Sync.signInEmail(v);
        if (r.error) { msg.textContent = "Could not send the link: " + r.error.message; send.disabled = false; return; }
        msg.textContent = "Check your inbox and open the link in this browser."; code.style.display = "";
        setTimeout(() => (send.disabled = false), 60000);
      });
      code.addEventListener("keydown", async (e) => { if (e.key !== "Enter") return; const r = await Sync.verifyCode(email.value.trim(), code.value.trim()); if (r.error) msg.textContent = "Code not accepted: " + r.error.message; else dlg.close(); });
      const oauth = (p, label) => h("button", { class: "btn ghost", onclick: async () => { const r = await Sync.signInOAuth(p); if (r && r.error) msg.textContent = label + " sign-in is not available: " + r.error.message; } }, "Continue with " + label);
      dlg.append(h("h3", null, "Save your progress"), h("p", { class: "muted" }, "Sign in with just your email. We store your email and your practice results, nothing else. You can export or delete everything any time."),
        h("label", { for: "acct-email" }, "Email"), email, send, code, (((window.GYM_CONFIG && window.GYM_CONFIG.oauth) || []).length ? h("div", { class: "row", style: "margin-top:10px" }, ((window.GYM_CONFIG.oauth) || []).map((p) => oauth(p, p === "github" ? "GitHub" : p === "google" ? "Google" : p))) : null), msg,
        h("button", { class: "btn ghost", style: "margin-top:10px", onclick: () => dlg.close() }, "Keep going without an account"));
    }
    dlg.addEventListener("close", () => dlg.remove());
    document.body.append(dlg); dlg.showModal();
  }
  function renderAccountBtn() {
    const b = $("#acct"); if (!b) return;
    if (!CLOUD()) { b.style.display = "none"; return; }
    b.style.display = ""; const u = Sync.user();
    b.textContent = u ? "Saved: " + (u.email || "account") : "Save progress";
  }

  function download(name, obj) {
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }));
      const a = h("a", { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) { /* ignore */ }
  }
  function exportData() { download("analyst-gym-progress.json", { exported: new Date().toISOString(), local: S, cloud: cloud ? { attempts: cloud.attempts, checklist: cloud.checklist, sessions: cloud.sessions, reviews: cloud.reviews, goal: cloud.goal } : null }); }
  function importData(file, done) {
    const fr = new FileReader();
    fr.onload = () => { try { const j = JSON.parse(String(fr.result)); const l = j.local || {}; if (l.stats) S.stats = l.stats; if (l.done) S.done = l.done; if (l.missed) S.missed = l.missed; if (l.xp) S.xp = l.xp; save(); done("Imported. Your local progress is restored."); } catch (e) { done("That file could not be read."); } };
    fr.readAsText(file);
  }

  function weekly(m) {
    const note = h("div", { class: "muted", role: "status" });
    const tools = h("div", { class: "row" },
      h("button", { class: "btn ghost", onclick: exportData }, "Export my data"),
      h("label", { class: "btn ghost", style: "cursor:pointer" }, "Import backup", h("input", { type: "file", accept: "application/json", style: "display:none", onchange: (e) => { if (e.target.files[0]) importData(e.target.files[0], (t) => { note.textContent = t; }); } })));
    const signed = CLOUD() && Sync.user();
    if (!signed) {
      m.append(h("div", { class: "stack" }, h("div", { class: "card" }, h("h2", { class: "sec" }, "Weekly progress"),
        h("p", { class: "lede" }, CLOUD() ? "Sign in to save results and see what you did each week. Your practice so far stays on this device until you do." : "Cloud save is not set up on this copy, so progress stays in this browser. Export a backup any time."),
        h("div", { class: "row" }, CLOUD() ? h("button", { class: "btn", onclick: openAccount }, "Save my progress") : null), h("div", { style: "margin-top:12px" }, tools), note),
        h("div", { class: "card" }, h("h3", null, "How the weekly view works"), h("ul", { class: "tight" }, ["Set a weekly goal in active days, not a fragile daily streak.", "One short session still counts: a minimum viable day keeps the week alive.", "End each week with a 3-line review: win, fix, and an if-then plan."].map((x) => h("li", null, x))))));
      return;
    }
    const area = h("div", { class: "stack" }, h("div", { class: "card muted" }, "Loading your week..."));
    m.append(area);
    (async () => { if (!cloud) await syncDown(); draw(); })();
    function draw() {
      clear(area);
      if (!cloud) { area.append(h("div", { class: "card" }, cloudErr || "No saved data yet.")); return; }
      const ws = weekStats(), now = new Date(), thisK = ymd(weekStart(now)), goal = cloud.goal || 5;
      const keys = []; for (let i = 0; i < 8; i++) { const d = weekStart(now); d.setDate(d.getDate() - 7 * i); keys.push(ymd(d)); }
      const cw = ws[thisK] || { days: new Set(), n: 0, ok: 0, topics: {} };
      const hit = (k) => ws[k] && ws[k].days.size >= goal;
      let run = 0; for (let i = hit(keys[0]) ? 0 : 1; i < keys.length && hit(keys[i]); i++) run++;
      const pct = Math.min(100, Math.round((cw.days.size / goal) * 100));
      const goalSel = h("select", { id: "goal", class: "inp", style: "width:auto", onchange: async (e) => { try { await Sync.saveGoal(Number(e.target.value)); cloud.goal = Number(e.target.value); draw(); } catch (er) { note.textContent = "Could not save the goal: " + er.message; } } }, [1, 2, 3, 4, 5, 6, 7].map((n) => h("option", { value: n, selected: n === goal }, n + " active days")));
      area.append(h("div", { class: "card" }, h("div", { class: "row", style: "justify-content:space-between" }, h("h2", { class: "sec", style: "margin:0" }, "This week"), h("div", { class: "row" }, h("label", { for: "goal", class: "muted" }, "Weekly goal"), goalSel)),
        h("div", { class: "big", style: "margin-top:8px" }, cw.days.size + " / " + goal + " days"),
        h("div", { class: "meter", role: "img", "aria-label": cw.days.size + " of " + goal + " active days" }, h("i", { style: "width:" + pct + "%" })),
        h("p", { class: "muted" }, cw.n + " answers, " + (cw.n ? Math.round((cw.ok / cw.n) * 100) + "% correct" : "no accuracy yet") + ". Weeks in a row at goal: " + run + ". A single quick round counts as an active day.")));
      area.append(h("div", { class: "card" }, h("h3", { class: "sec" }, "Last 8 weeks"), h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Week of", "Active days", "Answers", "Accuracy", "Goal"].map((t) => h("th", null, t)))),
        h("tbody", null, keys.map((k) => { const w = ws[k]; return h("tr", null, h("td", null, fmtDay(k + "T12:00:00")), h("td", null, String(w ? w.days.size : 0)), h("td", null, String(w ? w.n : 0)), h("td", null, w && w.n ? Math.round((w.ok / w.n) * 100) + "%" : "--"), h("td", null, hit(k) ? "Met" : "Not met")); }))))));
      const tk = Object.keys(DOMAINS);
      area.append(h("div", { class: "card" }, h("h3", { class: "sec" }, "Accuracy by topic, last 8 weeks"), h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Topic", "Answers", "Accuracy"].map((t) => h("th", null, t)))),
        h("tbody", null, tk.map((d) => { let n = 0, ok = 0; keys.forEach((k) => { const t = ws[k] && ws[k].topics[d]; if (t) { n += t.n; ok += t.ok; } }); return h("tr", null, h("td", null, DOMAINS[d].name), h("td", null, String(n)), h("td", null, n ? Math.round((ok / n) * 100) + "%" : "--")); }))))));
      // weekly review
      const cur = (cloud.reviews || []).find((r) => r.week_start === thisK) || {};
      const f = (id, label, val, ph) => [h("label", { for: id }, label), h("textarea", { id, placeholder: ph }, val || "")];
      const rvMsg = h("span", { class: "muted", role: "status" });
      area.append(h("div", { class: "card stack" }, h("h3", { class: "sec", style: "margin:0" }, "Weekly review"), ...f("rv-wins", "One win", cur.wins, "What went well?"), ...f("rv-fix", "One thing to fix", cur.fix, "What slowed you down?"), ...f("rv-ifthen", "If-then plan for next week", cur.if_then, "If it is 8:00 and coffee is ready, then I do one 8-question round."),
        h("div", { class: "row" }, h("button", { class: "btn", onclick: async () => { try { const v = { wins: $("#rv-wins").value.slice(0, 2000), fix: $("#rv-fix").value.slice(0, 2000), if_then: $("#rv-ifthen").value.slice(0, 1000) }; await Sync.saveReview(thisK, v); cloud.reviews = [Object.assign({ week_start: thisK }, v)].concat((cloud.reviews || []).filter((r) => r.week_start !== thisK)); rvMsg.textContent = "Saved."; } catch (e) { rvMsg.textContent = "Could not save: " + e.message; } } }, "Save review"), rvMsg)));
      // coach scorecards
      const sk = h("select", { id: "sc-kind", class: "inp" }, [["sql", "SQL"], ["stat", "Stats"], ["py", "Python and Excel"], ["bi", "BI and storytelling"], ["beh", "Behavioral"], ["case", "Case"], ["mock", "Full mock"]].map((x) => h("option", { value: x[0] }, x[1])));
      const ss = h("select", { id: "sc-score", class: "inp" }, [h("option", { value: "" }, "Score"), ...[1, 2, 3, 4, 5].map((n) => h("option", { value: n }, n + " / 5"))]);
      const sn = h("textarea", { id: "sc-note", placeholder: "Paste the scorecard or your top 3 fixes" });
      const scMsg = h("span", { class: "muted", role: "status" });
      area.append(h("div", { class: "card stack" }, h("h3", { class: "sec", style: "margin:0" }, "Log a coach session"), h("div", { class: "row" }, sk, ss), sn,
        h("div", { class: "row" }, h("button", { class: "btn", onclick: async () => { try { const v = { kind: sk.value, score: Number(ss.value) || null, note: sn.value.slice(0, 2000) }; await Sync.addSession(v); cloud.sessions.unshift(Object.assign({ at: new Date().toISOString() }, v)); sn.value = ""; draw(); } catch (e) { scMsg.textContent = "Could not save: " + e.message; } } }, "Save session"), scMsg),
        h("div", { class: "tw" }, h("table", null, h("tbody", null, (cloud.sessions || []).slice(0, 8).map((x) => h("tr", null, h("td", null, fmtDay(x.at)), h("td", null, x.kind + (x.score ? " " + x.score + "/5" : "")), h("td", { style: "font-weight:400;white-space:normal" }, (x.note || "").slice(0, 160)))))))));
      const rev = (cloud.reviews || []).filter((r) => r.week_start !== thisK).slice(0, 6);
      if (rev.length) area.append(h("div", { class: "card" }, h("h3", { class: "sec" }, "Past reviews"), rev.map((r) => h("div", { style: "margin-bottom:10px" }, h("b", null, "Week of " + fmtDay(r.week_start + "T12:00:00")), h("div", null, "Win: " + (r.wins || "--")), h("div", null, "Fix: " + (r.fix || "--")), h("div", null, "Plan: " + (r.if_then || "--"))))));
      // data control
      const delMsg = h("span", { class: "muted", role: "status" }); let armed = false;
      const delBtn = h("button", { class: "btn ghost", onclick: async () => { if (!armed) { armed = true; delBtn.textContent = "Press again to delete everything for good"; return; } try { await Sync.deleteAccount(); S = { done: {}, stats: {}, missed: [], xp: 0, streak: 0, best: {} }; save(); cloud = null; show("roadmap"); } catch (e) { delMsg.textContent = "Could not delete: " + e.message; } } }, "Delete my account and data");
      area.append(h("div", { class: "card stack" }, h("h3", { class: "sec", style: "margin:0" }, "Your data"), h("p", { class: "muted" }, "We keep your email and your practice results. Export a copy or delete everything at any time."), tools, note, h("div", { class: "row" }, delBtn, delMsg), cloudErr ? h("p", null, cloudErr) : null));
    }
  }

  /* ---------- boot ---------- */
  async function start(saved) {
    if (saved && saved.chats) Object.assign(chats, saved.chats);
    buildTabs(); renderScore();
    if (window.Sync) { try { await Sync.ready; } catch (e) { /* ignore */ } }
    renderAccountBtn();
    const ab = $("#acct"); if (ab) ab.addEventListener("click", openAccount);
    if (window.Sync) Sync.onChange(async () => { renderAccountBtn(); cloud = null; await syncDown(); renderScore(); show(cur); });
    window.addEventListener("hashchange", () => { const n = location.hash.slice(1); if (views[n] && n !== cur) show(n); });
    if (window.Sync && Sync.user()) syncDown().then(() => { renderScore(); if (cur === "roadmap") show(cur); });
    const first = location.hash.slice(1);
    show(views[first] ? first : "roadmap");
    resolveSample();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready((d) => start(d || {})); else start({});
})();
