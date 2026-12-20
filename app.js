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
const priceOf = (p, n) => !p.price ? null : p.season || !n ? p.price[0] : p.price[wave(n)] ?? p.price[0];
const linked = p => p.price != null && /^https:\/\//.test(p.link); // no price, no sale
const available = p => !p.soldOut && !!(p.season ? upcoming() : selling());
const range = i => pad(i ? OPEN.waves[i - 1] + 1 : 1, 3) + "\u2013" + pad(OPEN.waves[i], 3);

// ---------- Shared pieces
const COLOURS = { black: "Black", sage: "Sage" };
let colour = "black"; // the colour on show, on both pages
const pic = (photo, side) => `img/sealed/${photo}${colour === "black" ? "" : "-" + colour}-${side}.webp`;
const art = (p, side) => el("img.art", { src: pic(p.photo, side), "data-photo": p.photo, "data-side": side, alt: `${p.name}, ${side}`, width: 1000, height: 1200, loading: "lazy" });
const tag = big => el("div.tag" + (big ? ".big" : ""), { role: "img", "aria-label": "Seal tag. Sealed. No. 038. Break at gate." },
  el("i"), el("img", { src: "symbol.svg", alt: "" }), el("b", {}, "SEALED"), el("span", {}, "No. 038"), el("small", {}, "BREAK AT GATE"));
const swatches = () => {
  const box = el("div.swatches", { role: "group", "aria-label": "Colour" }, Object.entries(COLOURS).map(([id, name]) =>
    el("button", { type: "button", "data-colour": id, "aria-pressed": String(id === colour) }, el("i." + id), name)));
  box.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    colour = b.dataset.colour;
    app.querySelectorAll("[data-colour]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.colour === colour)));
    app.querySelectorAll("[data-photo]").forEach(x => { x.src = pic(x.dataset.photo, x.dataset.side); });
  };
  return box;
};
function claim(p, cls = "btn") {
  if (!available(p)) return el("span." + cls + ".off", {}, "Final whistle");
  return linked(p) ? el("a." + cls, { href: p.link, "aria-label": `Claim your number: ${p.name}` }, "Claim") : el("span." + cls + ".off", {}, "Soon");
}

// ---------- Store page
function store() {
  const n = selling();
  const sealed = SEALED.map(p => {
    const bits = !available(p) ? ["Final whistle"] : [p.price ? kes(priceOf(p, n)) : "Soon"];
    return el("a.card", { href: available(p) && linked(p) ? p.link : "#/open/lineup" }, art(p, "front"), el("b", {}, p.name), el("span", {}, bits[0]));
  });
  const unsealed = UNSEALED.map(p => {
    const on = p.price != null && linked(p);
    return el(on ? "a.card" : "div.card", on ? { href: p.link } : {}, el("img.art", { src: `img/${p.img}.webp`, alt: p.name, loading: "lazy" }), el("b", {}, p.name), el("span", {}, p.price != null ? kes(p.price) : "Soon"));
  });
  app.replaceChildren(el("div.intro", {}, el("h1", {}, "The piece is the pass."), el("p", {}, "Fridays 8, 15, 22 and 29 January, 6pm"), el("p", {}, OPEN.venue), swatches()), el("div.grid", {}, sealed, unsealed));
  $("#foot").replaceChildren(el("p", {}, "Images are concepts. Final products may differ."));
}

// ---------- ROVIFY OPEN page
const section = (id, cls, ...kids) => el("section" + cls, { id }, el("div.in", {}, kids));
const rising = SEALED.some(p => p.price?.length > 1); // the price table only shows when prices rise
const LINKS = [["drop", "How it works"], ["lineup", "Lineup"], rising && ["clock", "Prices"]].filter(Boolean);
let seen, heroSeen;
function open() {
  const n = selling(), from = n ? Math.min(...SEALED.filter(p => !p.season && p.price).map(p => priceOf(p, n))) : null, now = n ? wave(n) : -1;
  
  const hero = section("hero", ".white", el("div.split", {},
    el("div", {}, el("h1", {}, "Sealed."), el("p.lead", {}, "The piece is the pass."),
      el("p.acts", {}, el("a.btn", { href: "#/open/lineup" }, "Claim")),
      from && el("p.mute", {}, `From ${kes(from)}. One Friday.`)),
    el("div.worn", {}, art(SEALED[0], "front"), tag())));

  const seal = section("seal", ".black", el("div.split", {},
    el("div", {}, el("h2", {}, "One seal. One entry."), el("p.lead", {}, "Don\u2019t break it. We will.")),
    el("div.hang", {}, tag(true))));

  const drop = section("drop", ".grey", el("ol.three", {}, ["Pick a piece and a Friday.", "It lands before Thursday.", "Seal on. You\u2019re in."]
    .map((t, i) => el("li", {}, el("span.mute", {}, pad(i + 1, 2)), el("h2", {}, t)))));

  const piece = p => el("li" + (p.season ? ".season" : ""), {}, el("div.pair", {}, art(p, "front"), art(p, "back")), el("div.txts", {},
    el("h3", {}, p.name), p.includes && el("p", {}, p.includes),
    el("p.deal", {}, [p.season && "All four Fridays", p.price && kes(priceOf(p, n)), p.made && p.made + " made"].filter(Boolean).join(" · ") || "\u00a0"), claim(p)));
  const lineup = section("lineup", ".white", el("h2", {}, "All sealed."), swatches(), el("ul.line", {}, SEALED.map(piece)),
    UNSEALED.length > 0 && el("p.after", {}, "Unsealed: " + UNSEALED.map(p => p.name.toLowerCase()).join(", ") + "."));

  const cols = SEALED.filter(p => !p.season && p.price);
  const clock = rising && section("clock", ".grey", el("h2", {}, "Early is cheaper."),
    el("table", {}, el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Number"), cols.map(p => el("th", { scope: "col" }, p.name)))),
      el("tbody", {}, OPEN.waves.map((w, i) => el("tr" + (i === now ? ".now" : ""), {},
        el("th", { scope: "row" }, range(i), (i < now || now < 0) && el("small", {}, "Gone")),
        cols.map(p => el("td", {}, (p.price[i] ?? p.price[0]).toLocaleString("en-KE"))))))));

  const fridays = section("fridays", ".black", el("h2", {}, "Numbers left."), el("ul.four", {}, nights.map((x, i) => {
    const out = !x.left || x.start <= Date.now(), isLive = x === live();
    return el("li" + (i === nights.length - 1 ? ".final" : ""), {}, el("h3", {}, x.short + " January"), 
      out ? el("p.num.word", {}, isLive ? "Live now" : "Final whistle") : el("p.num", {}, String(x.left)),
      el("p.mute", {}, out ? "\u00a0" : x.label),
      el("div.prog", { "aria-hidden": "true" }, el("i", { style: `width:${out ? 0 : x.left / OPEN.perNight * 100}%` })));
  })));

  const count = section("count", ".black.mid", el("h2", { id: "cdTitle" }), el("p.lead", {}, OPEN.venue), el("div.cd", { id: "cd", role: "timer" },
      ["days", "hours", "minutes", "seconds"].map(u => el("p", {}, el("b", { "data-u": u }, "00"), el("span.mute", {}, u)))),
    el("a.btn", { href: "#/open/lineup" }, "Claim"));

  const sub = el("nav.sub", { "aria-label": "ROVIFY OPEN" }, el("a.name", { href: "#/open" }, "ROVIFY OPEN"),
    el("div", {}, LINKS.map(([id, t]) => el("a", { href: "#/open/" + id }, t))), el("a.pillbtn", { href: "#/open/lineup" }, "Claim"));
  const bar = el("div.bar", { hidden: true }, el("p", {}, n ? `From ${kes(from)}` : "Final whistle"),
    n && el("a.pillbtn", { href: "#/open/lineup" }, "Claim"));
  app.replaceChildren(...[sub, hero, seal, drop, lineup, clock, fridays, count, bar].filter(Boolean));

  $("#foot").replaceChildren(...["Nairobi delivery only.", "If a date moves: your seal carries over, or a full refund.", "Under 18? A parent or guardian must agree.", "Images are concepts. Final products may differ."].map(t => el("p", {}, t)));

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
  $("#banner").textContent = l ? `${l.short.toUpperCase()} · LIVE NOW` : n ? `${n.short.toUpperCase()} · ${n.left} LEFT` : "ROVIFY OPEN · FINAL WHISTLE";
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
