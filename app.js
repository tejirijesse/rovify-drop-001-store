(() => {
const $ = s => document.querySelector(s), app = $("#app"), foot = $("#foot"), menu = $("#menu"), menuBtn = $("#menuBtn");
const { OPEN, PIECES } = window;

// Builds an element. Text always goes in as text, never as HTML.
function el(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split("."), n = document.createElement(name || "div");
  if (cls.length) n.className = cls.join(" ");
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === "function") n[k] = v;
    else if (v != null && v !== false) n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat().filter(k => k != null && k !== false));
  return n;
}

// ---------- Prices, dates and tickets left
const kes = n => "KES\u00a0" + n.toLocaleString("en-KE");
const pad = (n, w) => String(n).padStart(w, "0");
const day = (d, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", ...o }).format(d);
const nights = OPEN.nights.map(n => {
  const start = new Date(n.start);
  return { start, end: new Date(+start + OPEN.hours * 36e5), left: Math.max(0, OPEN.perNight - n.sold),
    short: day(start, { day: "numeric", month: "short" }), long: "Friday " + day(start, { day: "numeric", month: "long" }) };
});
const onSale = n => n.start > Date.now() && n.left > 0;
const upcoming = () => nights.find(n => n.start > Date.now());
const live = () => nights.find(n => n.start <= Date.now() && Date.now() < n.end);
const available = p => !p.soldOut && !!(p.season ? upcoming() : nights.find(onSale));

// ---------- Pictures and colours
const COLOURS = { black: "Black", sage: "Sage" };
let colour = "black"; // the colour on show, on every page
const pic = (photo, side) => `img/sealed/${photo}${colour === "black" ? "" : "-" + colour}-${side}.webp`;
const art = (p, side) => el("img.art", { src: pic(p.photo, side), "data-photo": p.photo, "data-side": side, alt: `${p.name}, ${side}`, width: 1000, height: 1200 });
const swatches = () => el("div.swatches", { role: "group", "aria-label": "Colour", onclick: e => {
  const b = e.target.closest("button"); if (!b) return;
  colour = b.dataset.colour;
  app.querySelectorAll("[data-colour]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.colour === colour)));
  app.querySelectorAll("[data-photo]").forEach(x => { x.src = pic(x.dataset.photo, x.dataset.side); });
} }, Object.entries(COLOURS).map(([id, name]) =>
  el("button", { type: "button", "data-colour": id, "aria-pressed": String(id === colour) }, el("i." + id), name)));

// One piece you can turn: drag or swipe, tap, or use the arrow keys.
function turner(p) {
  let angle = 0, from = 0, x0 = null, dragged = false;
  const body = el("span.body", {}, art(p, "front"), art(p, "back"));
  const set = a => { angle = a; body.style.transform = `rotateY(${a}deg)`; };
  const settle = a => {
    set(a);
    box.setAttribute("aria-label", `${p.name}, ${a / 180 % 2 ? "back" : "front"}. Turn around`);
  };
  const end = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null; box.classList.remove("drag");
    if (dragged) setTimeout(() => { dragged = false; }); // the click that ends a drag is not a tap
    if (dragged) settle(from + (e.type === "pointerup" && Math.abs(dx) > 30 ? Math.max(1, Math.round(Math.abs(angle - from) / 180)) * 180 * Math.sign(dx) : 0));
  };
  const box = el("button.turn", { type: "button",
    onpointerdown: e => { if (e.button) return; x0 = e.clientX; from = Math.round(angle / 180) * 180; dragged = false; },
    onpointermove: e => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (!dragged && Math.abs(dx) < 6) return;
      if (!dragged) { dragged = true; box.classList.add("drag"); box.setPointerCapture(e.pointerId); }
      set(from + dx / box.clientWidth * 270);
    },
    onpointerup: end, onpointercancel: end,
    onclick: () => { if (!dragged) settle(Math.round(angle / 180) * 180 + 180); },
    onkeydown: e => { const d = { ArrowRight: 180, ArrowLeft: -180 }[e.key]; if (d) { e.preventDefault(); settle(Math.round(angle / 180) * 180 + d); } },
    ondragstart: () => false,
  }, body, el("span.hint", { "aria-hidden": "true" }, "\u2194 Turn"));
  settle(0);
  return box;
}

// ---------- Store
function store() {
  app.replaceChildren(
    el("div.intro", {}, el("p.kick", {}, "Rovify Open \u00b7 Basketball and football"), el("h1", {}, "Legacy Tickets"),
      el("p.lead", {}, "For the legacy fans. Every ticket comes with Rovify merch. Wear it to get in."),
      el("p.mute", {}, "Fridays 8, 15, 22, 29 January, 6pm"), el("p.mute", {}, OPEN.venue), swatches()),
    el("div.grid", {}, PIECES.map(p => el("a.card", { href: "#/buy/" + p.photo }, art(p, "front"), el("b", {}, p.name), el("span", {}, available(p) ? kes(p.price) : "Sold out")))));
  foot.textContent = "";
}

// ---------- How it works
function how() {
  app.replaceChildren(
    el("div.how", {}, el("p.kick", {}, "Every ticket comes with Rovify merch"), el("h1", {}, "How your ticket works."),
      el("ol", {}, ["Pick your piece and your Friday.", "We email your pick-up date.", "Wear it to the game. That\u2019s your ticket."].map((t, i) => el("li", {}, el("span", {}, String(i + 1)), t))),
      el("h2", { id: "cdTitle" }),
      el("div.cd", { id: "cd", role: "timer" }, ["days", "hours", "minutes", "seconds"].map(u => el("p", {}, el("b", { "data-u": u }, "00"), u))),
      el("a.btn", { href: "#/" }, "Get yours")));
  foot.textContent = "If a date moves, your ticket carries over or you get a full refund.";
  tick();
}

// ---------- Buy: colour, size, Friday, details, pay
const pills = (name, label, items) => el("fieldset", {}, el("legend", {}, label), el("div.pills", {}, items.map(x =>
  el("label", {}, el("input", { type: "radio", name, value: x.value, required: true, disabled: x.off, checked: x.on }), el("span", {}, x.value, x.note && el("small", {}, x.note))))));
const field = (name, label, props) => el("label.field", {}, label, el("input", { name, required: true, ...props }));
let draft = {}; // what the buyer typed, kept while they look around, gone when the page closes
const back = () => el("a.back", { href: "#/" }, "\u2190 All pieces");
function buy(p) {
  const first = nights.find(onSale);
  const form = el("form", { oninput: () => { draft = { ...draft, ...Object.fromEntries(new FormData(form)) }; }, onsubmit: e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    pay({ ...d, piece: p, colour: COLOURS[colour], night: p.season ? "All four Fridays" : nights.find(n => n.short === d.friday).long });
  } },
    el("h1", {}, p.name), el("p.price", {}, kes(p.price)), el("p.lead", {}, p.about), p.includes && el("p.mute", {}, p.includes), swatches(),
    available(p) ? [
      pills("size", "Size", OPEN.sizes.map(value => ({ value, on: value === draft.size }))),
      !p.season && pills("friday", "Friday", nights.map(n => ({ value: n.short, note: !onSale(n) && "Closed", off: !onSale(n), on: onSale(n) && (draft.friday ? n.short === draft.friday : n === first) }))),
      field("name", "Name", { autocomplete: "name", value: draft.name }),
      field("email", "Email, for your pick-up date", { type: "email", autocomplete: "email", value: draft.email }),
      field("phone", "Phone", { type: "tel", autocomplete: "tel", value: draft.phone, pattern: "[+0-9 ]{9,16}", title: "Your phone number" }),
      el("button.btn", {}, "Pay " + kes(p.price)),
    ] : el("span.btn.off", {}, "Sold out"));
  app.replaceChildren(el("div.buy", {}, back(), turner(p), form));
  foot.textContent = "If a date moves, your ticket carries over or you get a full refund. Under 18? A parent or guardian must agree.";
}

// ---------- Pay: Paystack when there is a key, a pretend checkout when there is not
let sdk;
const loadPaystack = () => sdk ??= new Promise((ok, no) => {
  document.head.append(el("script", { src: "https://js.paystack.co/v2/inline.js", onload: ok, onerror: () => { sdk = null; no(); } }));
});
async function pay(o) {
  if (!OPEN.paystackKey) return pretend(o);
  try { await loadPaystack(); } catch { return alert("Paystack did not open. Check your connection and try again."); }
  const row = (display_name, value) => ({ display_name, variable_name: display_name.toLowerCase(), value });
  new window.PaystackPop().newTransaction({
    key: OPEN.paystackKey, email: o.email, amount: o.piece.price * 100, currency: "KES",
    metadata: { custom_fields: [row("Piece", `${o.piece.code} ${o.piece.name}`), row("Colour", o.colour), row("Size", o.size), row("Friday", o.night), row("Name", o.name), row("Phone", o.phone)] },
    onSuccess: t => ticket(o, t.reference, OPEN.paystackKey.startsWith("pk_test_")),
  });
}
function pretend(o) {
  const body = el("div.step", { "aria-live": "polite" });
  const show = (...kids) => body.replaceChildren(...kids);
  const btn = (text, onclick, cls = "") => el("button.btn" + cls, { type: "button", onclick }, text);
  const work = () => { show(el("p", {}, "Processing\u2026")); setTimeout(() => {
    if (!box.open) return;
    box.close(); ticket(o, "TEST-" + Date.now().toString(36).toUpperCase(), true);
  }, 1200); };
  const declined = () => show(el("p", {}, "Payment declined."), btn("Try again", choose));
  const ask = (title, note, yes) => show(el("p", {}, title), el("p.mute", {}, note), btn(yes, work), btn("Decline", declined, ".line"));
  const choose = () => show(
    btn("M-PESA", () => ask("Check your phone.", o.phone, "Approve")),
    btn("Card", () => ask("Test card", "4084 0840 8408 4081", "Pay " + kes(o.piece.price)), ".line"));
  const box = el("dialog", { "aria-label": "Paystack test checkout", onclose: () => box.remove() },
    el("div.top", {}, el("b", {}, "Paystack"), el("span.test", {}, "TEST"), el("button", { type: "button", "aria-label": "Close", onclick: () => box.close() }, "\u00d7")),
    el("h2", {}, kes(o.piece.price)), body, el("p.mute", {}, "No money moves. Nothing is saved."));
  choose(); document.body.append(box); box.showModal();
}
function ticket(o, ref, test) {
  draft = {};
  app.replaceChildren(el("div.done", {}, el("h1", { tabindex: "-1" }, "You\u2019re legacy."),
    el("div.ticket", {}, el("img", { src: "symbol.svg", alt: "" }), el("b", {}, "Legacy Ticket"), el("div.shot", {}, art(o.piece, "front")),
      el("p", {}, [o.piece.name, o.colour, o.size].join(" \u00b7 ")), el("p", {}, o.night + ", 6pm"), el("p", {}, OPEN.venue),
      el("p.mute", {}, ref), test && el("span.test", {}, "TEST, NOT VALID")),
    el("p.next", {}, "We\u2019ll email your pick-up date. Wear it to get in. Now it counts."),
    el("a.btn", { href: "#/" }, "Done")));
  foot.textContent = "";
  scrollTo({ top: 0, behavior: "instant" }); app.querySelector("h1").focus({ preventScroll: true });
}

// ---------- Banner and countdown
const phase = () => [upcoming(), live(), nights.find(onSale)].map(x => nights.indexOf(x)).join();
let last = phase();
function banner() {
  const n = nights.find(onSale), l = live();
  $("#banner").textContent = l ? "Live now" : n ? `Next: ${n.long}, 6pm` : "Sold out";
}
function tick() {
  if (phase() !== last) { last = phase(); banner(); if (page[0] !== "buy") return draw(); } // never wipe a half-filled form
  const cd = $("#cd"); if (!cd) return;
  const l = live(), n = upcoming();
  cd.hidden = !!l || !n;
  $("#cdTitle").textContent = l ? "Live now" : n ? n.long : "Final whistle";
  if (cd.hidden) return;
  const s = Math.max(0, Math.floor((n.start - Date.now()) / 1000));
  const v = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  cd.querySelectorAll("[data-u]").forEach(b => b.textContent = pad(v[b.dataset.u], 2));
}

// ---------- Newsletter: slides up once on the store page, and opens again from the footer
const news = $("#news"), newsBtn = $("#newsBtn"), { url: newsUrl, field: newsField } = OPEN.newsletter;
const newsKey = newsUrl ? "news" : "news-demo"; // trying the demo does not hide the real sign-up later
const remember = v => { try { if (v) localStorage.setItem(newsKey, v); return localStorage.getItem(newsKey); } catch { return v; } };
let newsDone = !!remember();
function showNews(asked) {
  const close = () => { news.hidden = true; newsDone = true; remember("done"); };
  const input = el("input", { type: "email", name: newsField, required: true, autocomplete: "email", placeholder: "Email address", "aria-label": "Email address" });
  news.replaceChildren(
    el("form", { action: newsUrl || null, method: "post", target: "_blank", onsubmit: e => {
      if (!newsUrl) e.preventDefault();
      setTimeout(() => news.replaceChildren(el("p", { role: "status" }, newsUrl ? "One last step in the new tab." : "Demo only. Your email was not saved."), shut(close)));
      newsDone = true; remember("done");
    } }, el("b", {}, newsUrl ? "Be first. Get Rovify updates." : "Be first. Get Rovify updates. (Demo)"), el("div", {}, input, el("button.btn", {}, "Join"))),
    shut(close));
  news.hidden = false;
  if (asked) input.focus();
}
const shut = onclick => el("button.shut", { type: "button", "aria-label": "Close newsletter", onclick }, "\u00d7");
newsBtn.onclick = () => showNews(true);
addEventListener("scroll", () => { if (!newsDone && !page.length && news.hidden && scrollY > 300) showNews(); }, { passive: true });

// ---------- Menu and pages: #/, #/open, #/buy/<photo>
function toggle(on) { menu.hidden = !on; menuBtn.setAttribute("aria-expanded", on); menuBtn.textContent = on ? "Close" : "Menu"; }
menuBtn.onclick = () => toggle(menu.hidden);
document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { toggle(false); menuBtn.focus(); } });
menu.onclick = e => { if (e.target.closest("a")) toggle(false); };
let page = [];
function draw() {
  const p = page[0] === "buy" && PIECES.find(x => x.photo === page[1]);
  document.title = (p ? p.name : page[0] === "open" ? "How it works" : "Legacy Tickets") + " | Rovify Open";
  p ? buy(p) : page[0] === "open" ? how() : store();
}
// Moving between pages: the tapped piece glides into place, and the store reopens where the buyer left it.
let storeY = 0;
history.scrollRestoration = "manual";
addEventListener("scroll", () => { if (!page.length) storeY = scrollY; }, { passive: true });
const cardOf = photo => app.querySelector(`.card [data-photo="${photo}"]`);
function route() {
  const was = page;
  let next = location.hash.split("/").slice(1).filter(Boolean);
  if (next[0] === "open" && next[1] === "lineup") next = []; // old shared links
  if (next[0] !== "open" && !PIECES.some(p => next[0] === "buy" && p.photo === next[1])) next = [];
  $("dialog")?.close(); toggle(false);
  const swap = () => { page = next; news.hidden = true; draw(); scrollTo({ top: next.length ? 0 : storeY, behavior: "instant" }); };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
  const name = x => { if (x) x.style.viewTransitionName = "piece"; return x; };
  let img = next[0] === "buy" && !was.length ? name(cardOf(next[1])) : null;
  const t = document.startViewTransition(() => { swap(); if (!next.length && was[0] === "buy") img = name(cardOf(was[1])); });
  t.ready.catch(() => {}); t.finished.finally(() => { if (img) img.style.viewTransitionName = ""; });
}
addEventListener("hashchange", route);
page = ["start"]; route(); banner(); setInterval(tick, 1000);
})();
