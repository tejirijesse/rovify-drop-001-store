const open = p => p.price != null && window.PAYSTACK_URL.startsWith("https://");
document.querySelector("#grid").innerHTML = window.PRODUCTS.map(p => {
  const tag = open(p) ? "a" : "div";
  return `<${tag} class="card"${open(p) ? ` href="${window.PAYSTACK_URL}"` : ""}>
    <img src="img/${p.slug}.webp" alt="" width="800" height="800">
    <b>${p.name}</b><span>${p.entry}</span>${p.price == null ? "" : `<span>KES ${p.price.toLocaleString("en-KE")}</span>`}</${tag}>`;
}).join("");
document.querySelector("#soon").hidden = window.PRODUCTS.some(open);
