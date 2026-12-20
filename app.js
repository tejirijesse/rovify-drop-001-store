(() => {
const $ = s => document.querySelector(s), app = $("#app"), bagEl = $("#bag"), menu = $("#menu");
const all = window.PRODUCTS, by = Object.fromEntries(all.map(p => [p.slug, p]));
const src = p => window.PHOTOS.includes(p.slug) ? `img/${p.slug}.webp` : `art/${p.slug}.svg`;
const price = p => p.price == null ? "Price to be confirmed" : "KES " + p.price.toLocaleString("en-KE");
const note = p => p.status === "dev" ? "In development" : p.status === "later" ? "Later release" : price(p);
let bag = [];
try { bag = JSON.parse(localStorage.getItem("rovify-bag") || "[]").filter(l => by[l.slug] && by[l.slug].status === "drop" && by[l.slug].sizes.includes(l.size) && l.n > 0); } catch {}
const save = () => { try { localStorage.setItem("rovify-bag", JSON.stringify(bag)); } catch {} $("#count").textContent = bag.reduce((a, l) => a + l.n, 0); };
const say = t => $("#live").textContent = t;

menu.innerHTML = `<a href="#/">All</a>` + window.GROUPS.map(g => `<a href="#/c/${g[0]}">${g[1]}</a>`).join("");
const toggleMenu = on => { menu.hidden = !on; $("#menuBtn").setAttribute("aria-expanded", on); $("#menuBtn").textContent = on ? "Close" : "Menu"; };
$("#menuBtn").onclick = () => toggleMenu(menu.hidden);
menu.onclick = e => e.target.closest("a") && toggleMenu(false);

function grid(list, title) {
  document.title = (title ? title + " | " : "") + "ROVIFY Drop 001";
  app.innerHTML = `<h1 class="sr">${title || "Rovify Drop 001"}</h1><div class="grid">` + list.map((p, i) =>
    `<a class="card" href="#/p/${p.slug}"><img class="shot" src="${src(p)}" alt="" width="800" height="800" ${i > 7 ? 'loading="lazy"' : ""}><b>${p.name.replace("T-shirt", "<span class=\"nw\">T-shirt</span>")}</b><i>${note(p)}</i></a>`).join("") +
    `</div><footer>Images are concepts. Final products may differ.</footer>`;
}
function product(p) {
  const g = window.GROUPS.find(g => g[0] === p.group), i = all.indexOf(p), at = k => all[(i + k + all.length) % all.length].slug;
  const open = p.status === "drop"; let size = p.sizes.length === 1 ? p.sizes[0] : null;
  document.title = p.name + " | ROVIFY Drop 001";
  app.innerHTML = `<div class="pdp"><img class="shot" src="${src(p)}" alt="${p.name} in black" width="800" height="800"><div class="info">
    <p class="mute">${g[2] || g[1]}</p><h1>${p.name}</h1><p>${note(p)}</p>
    ${open ? `<div class="sizes" role="group" aria-label="Size">${p.sizes.map(s => `<button data-s="${s}" aria-pressed="${s === size}">${s}</button>`).join("")}</div>` : "<br>"}
    <button class="add" ${open && size ? "" : "disabled"}>${!open ? note(p) : size ? "Add to bag" : "Choose a size"}</button>
    <p class="note">Concept image. The final product may differ.</p>
    <a class="ctl" href="#/p/${at(-1)}">Previous</a><a class="ctl" href="#/p/${at(1)}">Next</a><a class="ctl" href="#/">All</a></div></div>`;
  const add = app.querySelector(".add");
  app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    size = b.dataset.s; app.querySelectorAll("[data-s]").forEach(x => x.setAttribute("aria-pressed", x === b)); add.disabled = false; add.textContent = "Add to bag"; });
  add.onclick = () => { const l = bag.find(l => l.slug === p.slug && l.size === size); l ? l.n++ : bag.push({ slug: p.slug, size, n: 1 }); save(); say(p.name + " added to bag"); openBag(); };
}
let last;
function drawBag() {
  const priced = bag.every(l => by[l.slug].price != null);
  bagEl.innerHTML = `<div class="top"><h2>Bag</h2><button class="ctl" data-x style="margin:0">Close</button></div>` + (bag.length ?
    `<ul>${bag.map((l, i) => { const p = by[l.slug]; return `<li><img src="${src(p)}" alt=""><div><b>${p.name}</b><p class="mute">${l.size}, ${price(p)}</p><div class="qty"><button data-d="${i}" aria-label="Remove one ${p.name}">−</button>${l.n}<button data-u="${i}" aria-label="Add one ${p.name}">+</button></div></div></li>`; }).join("")}</ul>
     <p><b>Total</b> ${priced ? "KES " + bag.reduce((a, l) => a + l.n * by[l.slug].price, 0).toLocaleString("en-KE") : "to be confirmed"}</p><br><button class="add" disabled>Checkout is not open yet</button>` : `<p class="mute">Your bag is empty.</p>`);
}
const behind = [document.querySelector("header"), app];
function openBag() { last = document.activeElement; toggleMenu(false); drawBag(); bagEl.hidden = false; behind.forEach(e => e.inert = true); document.body.style.overflow = "hidden"; bagEl.querySelector("[data-x]").focus(); }
function closeBag() { if (bagEl.hidden) return; bagEl.hidden = true; behind.forEach(e => e.inert = false); document.body.style.overflow = ""; last && last.isConnected && last.focus(); }
$("#bagBtn").onclick = openBag;
bagEl.onclick = e => { const b = e.target.closest("button"); if (!b) return; if ("x" in b.dataset) return closeBag();
  const k = b.dataset.u ?? b.dataset.d; if (k == null) return; const up = "u" in b.dataset; bag[k].n += up ? 1 : -1; if (!bag[k].n) bag.splice(k, 1); save(); drawBag(); (bagEl.querySelector(`[data-${up ? "u" : "d"}="${k}"]`) || bagEl.querySelector("[data-x]")).focus(); };
document.addEventListener("click", e => { if (!bagEl.hidden && e.target === document.documentElement) closeBag(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") return bagEl.hidden ? menu.hidden ? location.hash.startsWith("#/p/") && (location.hash = "#/") : toggleMenu(false) : closeBag();
  const m = location.hash.match(/^#\/p\/(.+)/), k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (m && k && by[m[1]] && bagEl.hidden && menu.hidden) location.hash = "#/p/" + all[(all.indexOf(by[m[1]]) + k + all.length) % all.length].slug; });
let y = 0;
function route(e) {
  const [, kind, id] = location.hash.split("/"), from = e && e.oldURL ? new URL(e.oldURL).hash : "";
  if (kind === "p" && by[id]) { if (!from.startsWith("#/p/")) y = scrollY; product(by[id]); scrollTo(0, 0); }
  else { const g = kind === "c" && window.GROUPS.find(g => g[0] === id); grid(g ? all.filter(p => p.group === id) : all, g && g[1]); scrollTo(0, from.startsWith("#/p/") ? y : 0); }
}
addEventListener("hashchange", route); save(); route();
})();
