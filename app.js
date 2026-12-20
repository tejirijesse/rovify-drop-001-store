(() => {
const $ = s => document.querySelector(s), app = $("#app"), menu = $("#menu"), menuBtn = $("#menuBtn");
const { OPEN, SEALED, UNSEALED } = window;

// Builds an element. Text always goes in as text, never as HTML.
function el(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split("."), n = document.createElement(name || "div");
  if (cls.length) n.className = cls.join(" ");
  for (const [k, v] of Object.entries(props)) if (v != null && v !== false) n.setAttribute(k, v === true ? "" : v);
  n.append(...kids.flat().filter(k => k != null && k !== false));
  return n;
}

// ---------- Numbers, prices and dates
const kes = n => "KES\u00a0" + n.toLocaleString("en-KE");
const pad = (n, w) => String(n).padStart(w, "0");
const day = (d, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", ...o }).format(d);
const nights = OPEN.nights.map(n => {
  const start = new Date(n.start), sold = Math.min(Math.max(n.sold, 0), OPEN.perNight);
  return { ...n, start, end: new Date(+start + OPEN.hours * 36e5), left: OPEN.perNight - sold, sold,
    short: "Fri " + day(start, { day: "2-digit" }), long: "Friday " + day(start, { day: "numeric", month: "long" }) };
});
const wave = n => { const i = OPEN.waves.findIndex(w => n.sold < w); return i < 0 ? OPEN.waves.length - 1 : i; };
const upcoming = () => nights.find(n => n.start > Date.now());
const live = () => nights.find(n => n.start <= Date.now() && Date.now() < n.end);
const selling = () => nights.find(n => n.start > Date.now() && n.left > 0); // the Friday the prices and counts are for
const priceOf = (p, n) => !p.price ? null : p.season || !n ? p.price[0] : p.price[wave(n)];
const linked = p => p.price != null && /^https:\/\//.test(p.link); // no price, no sale
const available = p => !p.soldOut && !!(p.season ? upcoming() : selling());
const range = i => pad(i ? OPEN.waves[i - 1] + 1 : 1, 3) + "\u2013" + pad(OPEN.waves[i], 3);

// ---------- Shared pieces
const photo = (p, view) => el("img.photo", { src: `img/worn/${p.photo}-${view}.webp`, alt: p.name + (view === "both" ? ", front and back" : ", front"), width: view === "both" ? 1536 : 768, height: 1024, loading: "lazy" });
const tag = big => el("div.tag" + (big ? ".big" : ""), { role: "img", "aria-label": "Seal tag. Sealed. No. 038. Break at gate." },
  el("i"), el("img", { src: "symbol.svg", alt: "" }), el("b", {}, "SEALED"), el("span", {}, "No. 038"), el("small", {}, "BREAK AT GATE"));
function claim(p, cls = "btn") {
  if (!available(p)) return el("span." + cls + ".off", {}, "Final whistle");
  return linked(p) ? el("a." + cls, { href: p.link, "aria-label": `Claim your number: ${p.name}` }, "Claim your number") : el("span." + cls + ".off", {}, "Claims open soon");
}

// ---------- Store page
function store() {
  const n = selling();
  const sealed = SEALED.map(p => {
    const bits = !available(p) ? ["SEALED", "FINAL WHISTLE"] : p.season ? ["SEALED", "ALL FOUR QUARTERS", kes(p.price[0])] : ["SEALED", n.short.toUpperCase(), n.left + " LEFT", p.price && kes(priceOf(p, n))].filter(Boolean);
    return el("a.card", { href: available(p) && linked(p) ? p.link : "#/open/lineup" }, photo(p, "front"), el("b", {}, p.name), p.includes && el("span", {}, p.includes), el("span", {}, bits.join(" · ")));
  });
  const unsealed = UNSEALED.map(p => {
    const on = p.price != null && linked(p);
    return el(on ? "a.card" : "div.card", on ? { href: p.link } : {}, el("img.photo", { src: `img/${p.img}.webp`, alt: p.name, loading: "lazy" }), el("b", {}, p.name), el("span", {}, ["UNSEALED", p.price != null && kes(p.price)].filter(Boolean).join(" · ")));
  });
  app.replaceChildren(el("div.intro", {}, el("h1", {}, "The piece is the pass."), el("p", {}, "Fridays 8, 15, 22 and 29 January, 6pm")), el("div.grid", {}, sealed, unsealed));
  $("#foot").replaceChildren(el("p", {}, "Only the named pieces are included. Images are concepts. Final products may differ."));
}

// ---------- ROVIFY OPEN page
const section = (id, cls, ...kids) => el("section" + cls, { id }, el("div.in", {}, kids));
const LINKS = [["seal", "The seal"], ["drop", "The drop"], ["lineup", "Lineup"], ["clock", "Shot clock"], ["box", "The box"]];
let seen, heroSeen;
function open() {
  const n = selling(), from = n ? Math.min(...SEALED.filter(p => !p.season && p.price).map(p => priceOf(p, n))) : null, now = n ? wave(n) : -1;
  const anyLink = SEALED.some(linked);

  const hero = section("hero", ".white", el("div.split", {},
    el("div", {}, el("p.mute", {}, "ROVIFY OPEN · January Series"), el("h1", {}, "Sealed."), el("p.lead", {}, "The piece is the pass. Wear it in."),
      el("p.acts", {}, el("a.btn", { href: "#/open/lineup" }, "Claim your number"), el("a.txt", { href: "#/open/seal" }, "How it works ›")),
      from && el("p.mute", {}, `From ${kes(from)}. Includes one Friday.`)),
    el("div.worn", {}, photo(SEALED[0], "front"), tag())));

  const seal = section("seal", ".black", el("div.split", {},
    el("div", {}, el("h2", {}, "One seal. One entry."), el("p.lead", {}, "Every sealed piece carries a numbered tag. It\u2019s checked at the gate and broken once. After that, the piece is yours and the number is on the record.")),
    el("div.hang", {}, tag(true))));

  const drop = section("drop", ".grey", el("h2", {}, "From claim to court."), el("ol.three", {}, [
    ["01", "Claim your number.", "Pick a piece, a size and a Friday. You get the next number in the run."],
    ["02", "The drop.", "It lands at your door in Nairobi before Thursday, boxed and sealed."],
    ["03", "Seal on. You\u2019re in.", "Wear it or bring it to the gate. We break the seal. Nobody else can use it."],
  ].map(([k, t, d]) => el("li", {}, el("span.mute", {}, k), el("h3", {}, t), el("p", {}, d)))));

  const piece = p => el("li" + (p.season ? ".season" : ""), {}, photo(p, "both"), el("div.txts", {},
    el("p.pill", {}, p.season ? "SEASON SEAL" : "SEALED"), el("p.mute", {}, p.code), el("h3", {}, p.season ? p.name + ". All four quarters." : p.name),
    p.includes && el("p", {}, p.includes), el("p.deal", {}, [p.season ? "Every Friday" : "1 Friday", p.made && p.made + " made", p.price && kes(priceOf(p, n))].filter(Boolean).join(" · ")), claim(p)));
  const lineup = section("lineup", ".white", el("h2", {}, (["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][SEALED.length - 1] || SEALED.length) + " pieces. All sealed."), el("ul.line", {}, SEALED.map(piece)),
    UNSEALED.length > 0 && el("p.after", {}, "Unsealed: " + UNSEALED.map(p => p.name.toLowerCase()).join(", ") + "."), el("p.mute.after", {}, "On the bench: capri, bra, track pants and more."));

  const cols = SEALED.filter(p => !p.season && p.price);
  const clock = section("clock", ".grey", el("h2", {}, "Early is cheaper."), el("p.lead", {}, `Each Friday has ${OPEN.perNight} numbers. The price moves twice, and only up.`),
    el("table", {}, el("caption.mute", {}, n ? `Prices in KES. Marked for ${n.long}.` : "Prices in KES."),
      el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Number"), cols.map(p => el("th", { scope: "col" }, p.name)))),
      el("tbody", {}, OPEN.waves.map((w, i) => el("tr" + (i === now ? ".now" : ""), {},
        el("th", { scope: "row" }, range(i), el("small", {}, i < now || now < 0 ? "Gone" : i > now ? (i === OPEN.waves.length - 1 ? "Last call" : "Next") : i === OPEN.waves.length - 1 ? "Last call" : anyLink ? "Open now" : "Opens first")),
        cols.map(p => el("td", {}, p.price[i].toLocaleString("en-KE"))))))));

  const fridays = section("fridays", ".black", el("h2", {}, "Numbers left."), el("ul.four", {}, nights.map((x, i) => {
    const out = !x.left || x.start <= Date.now(), isLive = x === live();
    return el("li" + (i === nights.length - 1 ? ".final" : ""), {}, el("h3", {}, x.short + " January"), el("p.mute", {}, x.label),
      out ? el("p.num.word", {}, isLive ? "Live now" : "Final whistle") : el("p.num", {}, String(x.left)),
      el("p.mute", {}, out ? "\u00a0" : `of ${OPEN.perNight} left`),
      el("div.prog", { "aria-hidden": "true" }, el("i", { style: `width:${out ? 0 : x.left / OPEN.perNight * 100}%` })));
  })));

  const box = section("box", ".white", el("div.split", {}, el("div.boxart", { role: "img", "aria-label": "A black Rovify box, closed with a numbered seal" },
      el("div.lid"), el("div.base", {}, el("img", { src: "wordmark.svg", alt: "" })), tag()),
    el("div", {}, el("h2", {}, "Don\u2019t break it. We will."), el("dl", {}, [
      ["Outside", "ROVIFY. Sealed. Your number."], ["Inside the lid", "Don\u2019t break it. We will."],
      ["The card", "Wear it in. Seal on. One seal. One entry."], ["After the final", "No. 038 was there."],
    ].map(([a, b]) => el("div", {}, el("dt.mute", {}, a), el("dd", {}, b)))))));

  const count = section("count", ".black.mid", el("h2", { id: "cdTitle" }), el("div.cd", { id: "cd", role: "timer" },
      ["days", "hours", "minutes", "seconds"].map(u => el("p", {}, el("b", { "data-u": u }, "00"), el("span.mute", {}, u)))),
    el("a.btn", { href: "#/open/lineup" }, "Claim your number"), el("p.lead", {}, "Now it counts."));

  const sub = el("nav.sub", { "aria-label": "ROVIFY OPEN" }, el("a.name", { href: "#/open" }, "ROVIFY OPEN"),
    el("div", {}, LINKS.map(([id, t]) => el("a", { href: "#/open/" + id }, t))), el("a.pillbtn", { href: "#/open/lineup" }, "Claim"));
  const bar = el("div.bar", { hidden: true }, el("p", {}, el("span.nm", {}, "ROVIFY OPEN · "), n ? `${n.short} · ${n.left} numbers left · from ${kes(from)}` : "Final whistle"),
    n && el("a.pillbtn", { href: "#/open/lineup" }, "Claim"));
  app.replaceChildren(sub, hero, seal, drop, lineup, clock, fridays, box, count, bar);

  $("#foot").replaceChildren(...["Delivery is within Nairobi only.", "Venue to be confirmed.", "If a date moves, your seal carries over or you get a full refund.",
    "Under-18s need consent from a parent or guardian.", "Only the named pieces are included. Images are concepts. Final products may differ."].map(t => el("p", {}, t)));

  if ("IntersectionObserver" in window) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove("wait"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
      app.querySelectorAll("section:not(#hero) .in").forEach(x => { x.classList.add("wait"); seen.observe(x); });
    }
    heroSeen = new IntersectionObserver(([e]) => { bar.hidden = e.isIntersecting || e.boundingClientRect.top > 0; });
    heroSeen.observe(hero);
  }
  tick();
}

// ---------- Banner, countdown
const phase = () => [upcoming(), live(), selling()].map(x => nights.indexOf(x)).join();
let last = phase();
function banner() {
  const n = selling(), l = live();
  const next = n && OPEN.waves[wave(n)] < OPEN.perNight ? "SHOT CLOCK AT " + pad(OPEN.waves[wave(n)] + 1, 3) : "LAST CALL";
  $("#banner").textContent = l ? `${l.short.toUpperCase()} · LIVE NOW` : n ? `${n.short.toUpperCase()} · ${n.left} NUMBERS LEFT · ${next}` : "ROVIFY OPEN · FINAL WHISTLE";
}
function tick() {
  if (phase() !== last) { last = phase(); banner(); return draw(); } // a night has started or ended
  const cd = $("#cd"); if (!cd) return;
  const l = live(), n = upcoming();
  cd.hidden = !!l || !n;
  $("#cdTitle").textContent = l ? "Live now." : n ? n.long + "." : "Final whistle.";
  if (cd.hidden) return;
  const s = Math.max(0, Math.floor((n.start - Date.now()) / 1000));
  const v = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  cd.querySelectorAll("[data-u]").forEach(b => b.textContent = pad(v[b.dataset.u], 2));
}

// ---------- Menu and routes: #/, #/open, #/open/<section>
function toggle(on) { menu.hidden = !on; menuBtn.setAttribute("aria-expanded", on); menuBtn.textContent = on ? "Close" : "Menu"; }
menuBtn.onclick = () => toggle(menu.hidden);
document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { toggle(false); menuBtn.focus(); } });
let page;
function draw() {
  seen?.disconnect(); heroSeen?.disconnect();
  document.body.classList.toggle("open", page === "open");
  document.title = page === "open" ? "Sealed | ROVIFY OPEN" : "ROVIFY OPEN";
  page === "open" ? open() : store();
}
function route() {
  const [, to, id] = location.hash.split("/"), next = to === "open" ? "open" : "store";
  toggle(false);
  const fresh = next !== page;
  if (fresh) { page = next; draw(); scrollTo({ top: 0, behavior: "instant" }); }
  const target = page === "open" && LINKS.some(l => l[0] === id) && document.getElementById(id);
  if (target) { const x = target.querySelector(".in"); x.style.transition = "none"; x.classList.remove("wait"); } // no fade on the section you jump to
  if (target) target.scrollIntoView({ behavior: fresh ? "instant" : "auto" }); else scrollTo({ top: 0 });
}
// Tapping the same link twice should still scroll.
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); route(); } });
addEventListener("hashchange", route);
// A shared link to a section: go there again once the page has settled, unless the visitor already scrolled.
addEventListener("load", () => setTimeout(() => { if (scrollY < 5 && location.hash.split("/").length > 2) { page = null; route(); } }));
banner(); route(); setInterval(tick, 1000);
})();
