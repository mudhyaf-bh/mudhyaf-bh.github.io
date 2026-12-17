/* =========================================================
   مِضياف — shared script (wireframe for the exhibition)
   Cart lives in localStorage; nothing is sent anywhere.
   ========================================================= */
const IMG = "assets/img/";
/* browser storage can be missing in some viewers: fall back to memory */
const ss = { get(k) { try { return sessionStorage.getItem(k); } catch { return (ss.m || {})[k] ?? null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { (ss.m = ss.m || {})[k] = String(v); } } };

/* الأصناف: علبة التمر أول (أول الضيافة)، بعدها العلب، بعدها الأكياس بترتيب القعدة، وآخر شي البكجات.
   soon: الصنف ينتظر قرار الفريق (لون الحزام، جملة أبو حمزة، الصورة، الوزن)، فيبان بوسم «قريباً» وما ينطلب للحين.
   الأسعار كلها مقترحة لين يعتمدها الفريق. */
const PENDING = "ينتظر الفريق";
const TIN_PACK = "علبة معدن بنافذة شفافة في الغطاء، تبقى في البيت بعد ما يخلص اللي فيها.";
const POUCH_PACK = "كيس ورقي (كرافت) يتدوّر، ويتسكّر بعد الفتح بدون ما يخرب، وفي أعلاه نافذة شفافة تشوف منها اللي داخل.";
const PRODUCTS = [
  { id: "tin-round", name: "علبة التمر المدوّرة", short: "للقعدة", cat: "tin", kind: "علبة معدن", band: "قهوة بالجرين", hex: "#4A2C1D",
    line: "حيّاك.. وبيّاك", desc: "تمر في علبة معدن مدوّرة للقعدة، عليها «حيّاك.. وبيّاك». " + TIN_PACK,
    keep: "مكان بارد وجاف، وسكّر العلبة بعد الفتح.", price: 3.25, thumb: IMG + "photos/tin-round.jpg", photo: IMG + "photos/tin-round.jpg", tin: "round", fill: "dates" },
  { id: "saffron-cookies", name: "علبة كوكيز الزعفران", short: "للهدية", cat: "tin", kind: "علبة معدن", band: "قهوة بالجرين", hex: "#4A2C1D",
    line: "حيّاك.. وبيّاك", desc: "كوكيز بالزعفران في علبة معدن مربّعة، تصلح للهدية. " + TIN_PACK,
    keep: "مكان بارد وجاف، وسكّر العلبة بعد الفتح.", price: 3.5, thumb: IMG + "photos/tin-cookies.jpg", photo: IMG + "photos/tin-cookies.jpg", tin: "rect", fill: "cookies" },
  { id: "coffee", name: "قهوة", short: "مطحونة", cat: "pouch", kind: "كيس", band: "قهوة", hex: "#4A2C1D",
    line: "قهوته تسبق السؤال", desc: "قهوة مطحونة لقهوة الاستقبال: أول القعدة، والقهوة تنصبّ قبل الكلام.",
    keep: "مكان بارد وجاف، وسكّر الكيس بعد الفتح.", price: 2.5, img: IMG + "pouch/coffee.webp", photo: IMG + "photos/coffee.jpg" },
  { id: "tea", name: "خلطة شاي أبو حمزة", short: "يعدّل المزاج", cat: "pouch", kind: "كيس", band: "كريمي", hex: "#F5EDE0",
    line: "استكانة وحدة.. ما تكفي", desc: "خلطة شاي أبو حمزة: شاي يعدّل المزاج، ويجي بعد القهوة في القعدة.",
    keep: "مكان بارد وجاف، وسكّر الكيس بعد الفتح.", price: 1.5, img: IMG + "pouch/tea.webp", photo: IMG + "photos/tea.jpg" },
  { id: "saffron-tea", name: "شاي الزعفران", short: "بالزعفران", cat: "pouch", kind: "كيس", band: PENDING, hex: "#D8C3A0",
    line: "", desc: "شاي بالزعفران للقعدة.",
    keep: "مكان بارد وجاف، وسكّر الكيس بعد الفتح.", price: 1.75, thumb: IMG + "photos/tea-life.jpg", photo: IMG + "photos/tea-life.jpg", soon: true },
  { id: "lemon-tea", name: "شاي الليمون", short: "بالليمون", cat: "pouch", kind: "كيس", band: PENDING, hex: "#D8C3A0",
    line: "", desc: "شاي بالليمون للقعدة.",
    keep: "مكان بارد وجاف، وسكّر الكيس بعد الفتح.", price: 1.5, thumb: IMG + "photos/tea-life.jpg", photo: IMG + "photos/tea-life.jpg", soon: true },
  { id: "mitay", name: "متاي", short: "بحريني، مقرمش", cat: "pouch", kind: "كيس", band: "زعفران", hex: "#D9922E",
    line: "قرمشة.. مع استكانة الشاي", desc: "متاي بحريني مقرمش، اللي ينقرمش مع استكانة الشاي.",
    keep: "مكان بارد وجاف، وسكّر الكيس بعد الفتح.", price: 0.75, img: IMG + "pouch/mitay.webp", photo: IMG + "photos/mitay.jpg" },
  { id: "nuts", name: "مكسرات", short: "مشكّلة للقعدة", cat: "pouch", kind: "كيس", band: "بلّوط", hex: "#B06F3C",
    line: "حبة وحبة.. وتكمل السالفة", desc: "مكسرات مشكّلة للقعدة، تطوّل السالفة.",
    keep: "مكان بارد وجاف، وسكّر الكيس بعد الفتح.", price: 2.25, img: IMG + "pouch/nuts.webp", photo: IMG + "photos/nuts.jpg" },
  { id: "jood", name: "رباعية الجود", short: "٤ أصناف تختارها", cat: "bundle", kind: "بكج", band: "كل الأحزمة", hex: "#D9922E",
    line: "لا تاكله بروحك", desc: "اختار أربعة أصناف من القعدة، وخذها بسعر خاص. تناسب جماعة المذاكرة والشلّة. تطلبها من الموقع، وتوصلك لين الباب.",
    keep: "كل صنف بحفظه: مكان بارد وجاف.", pick: 4, save: .75, thumb: IMG + "pouch/coffee.webp", flag: "مقترح",
    items: ["coffee", "tea", "mitay", "nuts"] },
  { id: "ola", name: "سداسية العلا", short: "٦ أصناف تختارها", cat: "bundle", kind: "بكج", band: "كل الأحزمة", hex: "#4A2C1D",
    line: "الضيف ما يستنّى", desc: "ست أصناف تختارها، تكفي قعدة الأهل كاملة، بسعر خاص. تطلبها من الموقع، وتوصلك لين الباب.",
    keep: "كل صنف بحفظه: مكان بارد وجاف.", pick: 6, save: 1.5, thumb: IMG + "photos/tin-round.jpg", flag: "مقترح",
    items: ["tin-round", "saffron-cookies", "coffee", "tea", "mitay", "nuts"] }
];
/* سعر البكج: مجموع الأصناف اللي يختارها العميل، ناقص مبلغ توفير ثابت (مقترح).
   سعر الكرت = سعر الأصناف المقترحة في البكج (items)، والسعر الأصلي مشطوب جنبه. */
PRODUCTS.filter(p => p.cat === "bundle").forEach(b => {
  b.was = b.items.reduce((a, k) => a + PRODUCTS.find(x => x.id === k).price, 0);
  b.price = Math.round((b.was - b.save) * 1000) / 1000;
});
/* فلسفتنا — shared by the home cards and the about page; one brand icon each */
const PHILOSOPHY = [
  { t: "نبيع القعدة جاهزة", d: "ما نبيع حلويات.. نجهّز لك ضيافة البيت البحريني في أكياس وعلب جاهزة للتقديم.", ic: "basket" },
  { t: "نحترم الأصل قبل لا نجدّده", d: "الطبق التراثي هو الأساس، والنكهة الجديدة داخله. نطوّر النكهة بطابع جيل زد.. والأصل ثابت.", ic: "palm" },
  { t: "الصدق قبل الزينة", d: POUCH_PACK + " والمكونات واضحة على كل كيس وعلبة.", ic: "istikana" },
  { t: "لا تاكله بروحك", d: "كل كيس وعلبة معمولة للقعدة، عشان تتقسم بين الربع والأهل.", ic: "dates" },
  { t: "العلبة تبقى", d: TIN_PACK, ic: "dallah" },
  { t: "أبو حمزة كبير البيت", d: "أبو حمزة شخصية افتراضية ترمز لكبير البيت اللي يعرفه كل بحريني، وختمه على كل علبة ضمان.", ic: "door" }
];
const arNum = n => n.toLocaleString("ar-EG");
const byId = id => PRODUCTS.find(p => p.id === id);
const r3 = n => Math.round(n * 1000 + 1e-6) / 1000;
/* بكج مختار: المفتاح «jood~coffee.tea.mitay.nuts» */
const bundleKey = (bid, ids) => bid + "~" + [...ids].sort().join(".");
function bundleLine(key) {
  const [bid, list] = key.split("~"), b = byId(bid);
  if (!b || !list) return null;
  const its = list.split(".").map(byId);
  if (its.some(x => !x || x.soon || x.cat === "bundle") || its.length !== b.pick) return null;
  const names = {}; its.forEach(x => names[x.name] = (names[x.name] || 0) + 1);
  return { ...b, id: key, link: b.id, picks: its.map(x => x.id),
    was: r3(its.reduce((a, x) => a + x.price, 0)), price: r3(its.reduce((a, x) => a + x.price, 0) - b.save),
    short: Object.entries(names).map(([n, q]) => q > 1 ? `${n} ×${q}` : n).join("، ") };
}
const resolve = id => id && id.includes("~") ? bundleLine(id) : byId(id);
const fmt = n => n.toFixed(3) + "<small>د.ب</small>";
const fmtTxt = n => n.toFixed(3) + " د.ب";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------------- cart ---------------- */
const Cart = {
  key: "mudhyaf-cart",
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || this._mem || {}; } catch { return this._mem || {}; } },
  save(c) { try { localStorage.setItem(this.key, JSON.stringify(c)); } catch { this._mem = c; } this.badge(); document.dispatchEvent(new CustomEvent("cart:change")); },
  add(id, q = 1) { const c = this.get(); c[id] = (c[id] || 0) + q; this.save(c); },
  set(id, q) { const c = this.get(); if (q <= 0) delete c[id]; else c[id] = q; this.save(c); },
  clear() { this.save({}); },
  count() { return Object.values(this.get()).reduce((a, b) => a + b, 0); },
  lines() { return Object.entries(this.get()).map(([id, q]) => ({ p: resolve(id), q })).filter(l => l.p); },
  total() { return this.lines().reduce((a, l) => a + l.p.price * l.q, 0); },
  badge() { $$(".cart-count").forEach(b => b.textContent = this.count()); }
};

/* ---------------- header / footer / transition ---------------- */
function chrome() {
  const page = document.body.dataset.page || "";
  const links = [["index", "الرئيسية"], ["shop", "المتجر"], ["packaging", "التغليف"], ["about", "من نحن"]];
  document.body.insertAdjacentHTML("afterbegin", `
  <div class="pt in"><div class="pt-panel"></div><img src="${IMG}logo-reverse.png" alt=""></div>
  <header class="site-header"><div class="wrap">
    <a class="brand" href="index.html" aria-label="مِضياف"><img src="${IMG}logo-primary.png" alt="مِضياف"></a>
    <nav class="nav">${links.map(([h, t]) => `<a href="${h}.html" class="${page === h ? "active" : ""}">${t}</a>`).join("")}</nav>
    <div style="display:flex;gap:10px;align-items:center">
      <a class="cart-btn" href="cart.html"><img src="${IMG}icons/basket-coffee.png" alt=""><span class="lbl">قعدتك</span><span class="cart-count">0</span></a>
      <button class="menu-toggle" aria-label="القائمة"><span></span><span></span><span></span></button>
    </div>
  </div></header>`);
  if (!document.body.hasAttribute("data-nofooter")) document.body.insertAdjacentHTML("beforeend", `
  <footer class="site-footer ground-coffee">
    <img class="frond" src="${IMG}frond-cream-1.png" alt="">
    <div class="wrap">
      <div class="grid">
        <div>
          <img class="logo" src="${IMG}logo-reverse.png" alt="مِضياف">
          <p>مِضياف | نفس أبو حمزة | القعدة جاهزة: أكياس وعلب | اطلب من الموقع.. وتوصلك لين الباب.</p>
          <div class="voice footer-voice">حيّاك.. وبيّاك</div>
        </div>
        <div><h4>المتجر</h4><ul>
          <li><a href="shop.html?c=tin">العلب</a></li><li><a href="shop.html?c=pouch">الأكياس</a></li>
          <li><a href="product.html?p=jood">رباعية الجود</a></li><li><a href="product.html?p=ola">سداسية العلا</a></li><li><a href="cart.html">قعدتك</a></li></ul></div>
        <div><h4>مِضياف</h4><ul>
          <li><a href="about.html">من نحن</a></li><li><a href="about.html#philosophy">فلسفتنا</a></li>
          <li><a href="packaging.html">التغليف</a></li><li><a href="about.html#story">خميس حمزة</a></li></ul></div>
        <div><h4>تابعونا</h4><ul>
          <li><a href="https://www.instagram.com/mudhyaf.bh/" target="_blank" rel="noopener">@mudhyaf.bh</a></li><li>#مضياف</li><li>#نفس_أبو_حمزة</li><li>#بنكهة_جيلك</li></ul></div>
      </div>
      <div class="bottom"><span>© ٢٠٢٦ مِضياف · صنع في البحرين</span><span>نموذج عرض للمعرض · الأسعار مقترحة</span></div>
    </div>
  </footer>`);
  document.body.insertAdjacentHTML("beforeend", `<div class="toast" role="status"></div>`);
  Cart.badge();

  const hdr = $(".site-header");
  addEventListener("scroll", () => hdr.classList.toggle("scrolled", scrollY > 10), { passive: true });
  $(".menu-toggle").onclick = () => $(".nav").classList.toggle("open");

  // page transition
  const pt = $(".pt");
  const reveal = () => requestAnimationFrame(() => setTimeout(() => { pt.classList.remove("in"); pt.classList.add("out"); }, 120));
  if (document.readyState === "complete") reveal(); else addEventListener("load", reveal);
  setTimeout(reveal, 1200); // safety on slow images
  addEventListener("pageshow", e => { if (e.persisted) { pt.classList.remove("in"); pt.classList.add("out"); } });
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto")) return;
    if (!/\.html/.test(href)) return;
    if (href.split("#")[0] === location.pathname.split("/").pop() && href.includes("#")) return;
    e.preventDefault();
    pt.classList.remove("out"); pt.classList.add("in");
    setTimeout(() => location.href = href, 520);
  });
}

/* ---------------- toast + fly to cart ---------------- */
let toastT;
function toast(html, img) {
  const t = $(".toast");
  t.innerHTML = (img ? `<img src="${img}" alt="">` : "") + `<span>${html}</span>`;
  t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2800);
}
function flyToCart(src, from) {
  const target = $(".cart-btn"); if (!target) return;
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const f = document.createElement("img"); f.className = "flyer"; f.src = src; document.body.appendChild(f);
  const x0 = a.left + a.width / 2 - 35, y0 = a.top + a.height / 2 - 35;
  const x1 = b.left + b.width / 2 - 35, y1 = b.top + b.height / 2 - 35;
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 160;
  f.animate([
    { transform: `translate(${x0}px,${y0}px) scale(1.3) rotate(0)`, opacity: 1 },
    { transform: `translate(${mx}px,${my}px) scale(1) rotate(-25deg)`, opacity: 1, offset: .5 },
    { transform: `translate(${x1}px,${y1}px) scale(.25) rotate(-40deg)`, opacity: .4 }
  ], { duration: 850, easing: "cubic-bezier(.5,0,.6,1)" }).onfinish = () => {
    f.remove(); target.classList.remove("bump"); void target.offsetWidth; target.classList.add("bump");
  };
}
function addToCart(id, q = 1, fromEl) {
  const p = resolve(id); if (!p || p.soon) return false;
  Cart.add(id, q);
  const src = p.img || p.thumb;
  if (fromEl) flyToCart(src, fromEl); else { const c = $(".cart-btn"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
  setTimeout(() => toast(`انضاف «${p.name}» للقعدة <a href="cart.html">شوف قعدتك</a>`, src), 500);
  return true;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-add]"); if (!b) return;
  e.preventDefault();
  const pa = resolve(b.dataset.add);
  if (pa && pa.cat === "bundle" && !b.dataset.add.includes("~")) { location.href = "product.html?p=" + pa.id; return; }
  const card = b.closest(".card, [data-product-root]");
  const vis = card ? (card.querySelector(".stage img, .stage .mini-tin, .viewer") || b) : b;
  addToCart(b.dataset.add, +(b.dataset.qty || 1), vis);
  b.animate([{ transform: "scale(1)" }, { transform: "scale(.9)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 420 });
});

/* ---------------- «اطلب الحين»: يضيف الصنف ويودّيك للسلة ----------------
   البكج يحتاج تختار أصنافه أول، فالزر يودّيك لصفحته. */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-order]"); if (!b) return;
  e.preventDefault();
  const id = b.dataset.order, p = resolve(id); if (!p || p.soon) return;
  if (p.cat === "bundle" && !id.includes("~")) { location.href = "product.html?p=" + p.id; return; }
  const card = b.closest(".card, [data-product-root]");
  const vis = card ? (card.querySelector(".stage img, .stage .mini-tin, .viewer") || b) : b;
  if (addToCart(id, +(b.dataset.qty || 1), vis)) setTimeout(() => location.href = "cart.html", 900);
});

/* ---------------- reveal + tilt ---------------- */
function initReveal(root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add("in"); io.unobserve(el);
    const d = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
    setTimeout(() => el.removeAttribute("data-reveal"), 1000 + d * 1000);
  }), { threshold: .14 });
  $$("[data-reveal]", root).forEach(el => io.observe(el));
}
function initTilt(root = document) {
  $$("[data-tilt]", root).forEach(el => {
    if (el._tilt) return; el._tilt = 1;
    const max = +(el.dataset.tilt || 9);
    el.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-6px)`;
    });
    el.addEventListener("pointerleave", () => el.style.transform = "");
  });
}

/* ---------------- 3D engine (CSS) ---------------- */
const spinners = [];
class Spinner {
  constructor(stage, spin, { rot = 0, auto = .25, drag = true, shade = true } = {}) {
    Object.assign(this, { stage, spin, rot, auto, vel: 0, dragging: false, visible: true, shade, target: null });
    this.faces = shade ? $$(".face[data-a]", spin).map(f => ({ a: +f.dataset.a, s: f.querySelector(".sh") })) : [];
    if (drag) this.bindDrag();
    new IntersectionObserver(es => this.visible = es[0].isIntersecting).observe(stage);
    spinners.push(this); this.apply();
  }
  bindDrag() {
    let lx = 0, lt = 0;
    this.stage.classList.add("grab");
    this.stage.addEventListener("pointerdown", e => {
      this.dragging = true; lx = e.clientX; lt = performance.now(); this.vel = 0; this.target = null;
      this.stage.setPointerCapture(e.pointerId);
    });
    this.stage.addEventListener("pointermove", e => {
      if (!this.dragging) return;
      const dx = e.clientX - lx; lx = e.clientX;
      this.rot += dx * .55; this.vel = dx * .55; this.apply();
    });
    const up = () => { this.dragging = false; };
    this.stage.addEventListener("pointerup", up); this.stage.addEventListener("pointercancel", up);
  }
  to(deg) { this.target = deg; this.vel = 0; }
  step() {
    if (!this.visible || this.dragging) return;
    if (this.target !== null) {
      const d = this.target - this.rot; this.rot += d * .08;
      if (Math.abs(d) < .1) { this.rot = this.target; this.target = null; this.autoWas = this.auto; }
    } else {
      this.rot += this.auto + this.vel; this.vel *= .94;
    }
    this.apply();
  }
  apply() {
    if (this._r === this.rot) return;   // nothing moved: skip the redraw
    this._r = this.rot;
    this.spin.style.transform = `rotateY(${this.rot}deg)`;
    for (const f of this.faces) {
      const rel = (f.a + this.rot - 25) * Math.PI / 180;
      const l = Math.cos(rel);
      f.s.style.opacity = ((1 - l) * .3).toFixed(3);
    }
  }
}
(function loop() { for (const s of spinners) s.step(); requestAnimationFrame(loop); })();

function face(style, a, cls = "") {
  return `<div class="face ${cls}" ${a !== null ? `data-a="${a}"` : ""} style="${style}"><span class="sh"></span></div>`;
}
/* The "حيّاك" card that rises out of an opened tin (front + back faces) */
function tinCard(cw, ch, top, left) {
  const fs = Math.max(9, ch * .2);
  const pos = `width:${cw}px;height:${ch}px;left:${left}px;top:${top}px;font-size:${fs}px;`;
  return `<div class="card-group">
    <div class="face tin-card" style="${pos}transform:translateZ(1px)"><img src="${IMG}seal-ink-coffee.png" alt=""><span class="v">حيّاك.. وبيّاك</span></div>
    <div class="face tin-card back" style="${pos}transform:rotateY(180deg) translateZ(1px)"><span class="h">@mudhyaf.bh</span><span class="s">بنَفَس أبو حمزة</span></div>
  </div>`;
}
/* Round tin: band texture wraps a cylinder of N facets; dates + card inside */
function buildRoundTin(el, { h = 200, n = 0, rot = -84, auto = .25, drag = true } = {}) {
  n = n || (h >= 150 ? 96 : 64);   /* more facets on big tins: a smooth cylinder, not a block */
  const C = 1920 * h / 336, r = C / (2 * Math.PI), fw = C / n, d = 2 * r;
  const rimH = Math.round(h * .17), rr = r + Math.max(2, h * .018), rfw = 2 * Math.PI * rr / n;
  const ni = Math.max(12, n / 2), ir = r - 1, ifw = 2 * Math.PI * ir / ni, wallH = h * .1;
  let body = "", rim = "", wall = "";
  for (let i = 0; i < n; i++) {
    const a = i * 360 / n;
    body += face(`width:${fw + .8}px;height:${h}px;left:${r - fw / 2}px;top:0;background-image:url(${IMG}tin/band-wrap.jpg);background-size:${C}px ${h}px;background-position:${-i * fw}px 0;transform:rotateY(${a}deg) translateZ(${r}px)`, a);
    rim += face(`width:${rfw + .8}px;height:${rimH}px;left:${r - rfw / 2}px;top:-3px;transform:rotateY(${a}deg) translateZ(${rr}px)`, a);
  }
  for (let i = 0; i < ni; i++) {   // inner wall, facing inwards (seen only when the lid is off)
    const a = i * 360 / ni;
    wall += `<div class="face inner" style="width:${ifw + .8}px;height:${wallH}px;left:${r - ifw / 2}px;top:0;transform:rotateY(${a}deg) translateZ(${ir}px) rotateY(180deg)"></div>`;
  }
  const cw = d * .54, ch = h * .6;
  el.classList.add("stage3d");
  el.style.width = d + "px"; el.style.height = (h + d * .55) + "px";
  el.innerHTML = `
    <div class="ground-shadow" style="bottom:${d * .02}px;height:${d * .16}px"></div>
    <div class="tilt3d"><div class="spin" style="width:${d}px;height:${h}px">
      <div class="tin-body">${body}</div>
      <div class="tin-inside">${wall}
        <div class="disc contents" style="width:${2 * ir}px;height:${2 * ir}px;left:${r - ir}px;top:${(h - 2 * ir) / 2}px;transform:rotateX(90deg) translateZ(${h / 2 - h * .07}px)"></div>
      </div>
      ${tinCard(cw, ch, h * .1, r - cw / 2)}
      <div class="base-group"><div class="disc" style="width:${d}px;height:${d}px;left:0;top:${(h - d) / 2}px;transform:rotateX(90deg) translateZ(${-h / 2}px)"><img src="${IMG}tin/base-round.png" alt=""></div></div>
      <div class="lid-group">
        <div class="lid-rim">${rim}</div>
        <div class="disc" style="width:${2 * rr}px;height:${2 * rr}px;left:${r - rr}px;top:${(h - 2 * rr) / 2}px;transform:rotateX(90deg) translateZ(${h / 2 + 3}px)">
          <img src="${IMG}tin/round-top.webp" alt="">
        </div>
      </div>
    </div></div>`;
  el.style.setProperty("--lift", -h * 1.05 + "px"); el.style.setProperty("--drop", h * .5 + "px"); el.style.setProperty("--rise", -h * .62 + "px");
  el._dims = { h };
  return new Spinner(el, $(".spin", el), { rot, auto, drag });
}
/* Rectangular tin: band front/back, coffee sides with the dates + dallah icons, lid with window */
function buildRectTin(el, { w = 340, rot = -24, auto = .2, drag = true } = {}) {
  const H = Math.round(w * .32), D = Math.round(w * .8), e = 4, rimH = Math.round(H * .28), wallH = H * .12;
  const side = icon => `background:url(${IMG}icons/${icon}-cream.png) center/auto 46% no-repeat,#4A2C1D url(${IMG}ground-coffee-grain.jpg) center/cover;`;
  const cream = `background:#e4d6c4;box-shadow:inset 0 -2px 0 rgba(176,140,60,.6);`;
  const skirt = img => `background:url(${IMG}tin/${img}) center top/100% ${H}px no-repeat;`;
  const cw = w * .38, ch = H * .78;
  el.classList.add("stage3d");
  el.style.width = w + "px"; el.style.height = (H + D * 1.0) + "px";
  el.innerHTML = `
    <div class="ground-shadow" style="bottom:${D * .02}px;height:${D * .2}px;width:95%"></div>
    <div class="tilt3d" style="--tx:-22deg"><div class="spin" style="width:${w}px;height:${H}px">
      ${face(`width:${w}px;height:${H}px;left:0;top:0;background:url(${IMG}tin/ck3-front.jpg) center/100% 100%;transform:translateZ(${D / 2}px)`, 0)}
      ${face(`width:${w}px;height:${H}px;left:0;top:0;background:url(${IMG}tin/ck3-back.jpg) center/100% 100%;transform:rotateY(180deg) translateZ(${D / 2}px)`, 180)}
      ${face(`width:${D}px;height:${H}px;left:${(w - D) / 2}px;top:0;background:url(${IMG}tin/ck3-side-a.jpg) center/100% 100%;transform:rotateY(90deg) translateZ(${w / 2}px)`, 90)}
      ${face(`width:${D}px;height:${H}px;left:${(w - D) / 2}px;top:0;background:url(${IMG}tin/ck3-side-b.jpg) center/100% 100%;transform:rotateY(-90deg) translateZ(${w / 2}px)`, 270)}
      <div class="tin-inside">
        <div class="face inner" style="width:${w}px;height:${wallH}px;left:0;top:0;transform:translateZ(${D / 2 - 1}px) rotateY(180deg)"></div>
        <div class="face inner" style="width:${w}px;height:${wallH}px;left:0;top:0;transform:rotateY(180deg) translateZ(${D / 2 - 1}px) rotateY(180deg)"></div>
        <div class="face inner" style="width:${D}px;height:${wallH}px;left:${(w - D) / 2}px;top:0;transform:rotateY(90deg) translateZ(${w / 2 - 1}px) rotateY(180deg)"></div>
        <div class="face inner" style="width:${D}px;height:${wallH}px;left:${(w - D) / 2}px;top:0;transform:rotateY(-90deg) translateZ(${w / 2 - 1}px) rotateY(180deg)"></div>
        <div class="face contents" style="width:${w - 2}px;height:${D - 2}px;left:1px;top:${(H - D) / 2 + 1}px;transform:rotateX(90deg) translateZ(${H / 2 - H * .08}px)"></div>
      </div>
      ${tinCard(cw, ch, H * .12, (w - cw) / 2)}
      <div class="base-group"><div class="face" style="width:${w}px;height:${D}px;left:0;top:${(H - D) / 2}px;background:#F6EDE0;transform:rotateX(90deg) translateZ(${-H / 2}px)"><img class="art" src="${IMG}tin/base-rectangular.png" alt=""></div></div>
      <div class="lid-group">
        ${face(`width:${w + 2 * e}px;height:${rimH}px;left:${-e}px;top:-3px;${skirt("ck3-front.jpg")}transform:translateZ(${D / 2 + e}px)`, 0)}
        ${face(`width:${w + 2 * e}px;height:${rimH}px;left:${-e}px;top:-3px;${skirt("ck3-back.jpg")}transform:rotateY(180deg) translateZ(${D / 2 + e}px)`, 180)}
        ${face(`width:${D + 2 * e}px;height:${rimH}px;left:${(w - D) / 2 - e}px;top:-3px;${skirt("ck3-side-a.jpg")}transform:rotateY(90deg) translateZ(${w / 2 + e}px)`, 90)}
        ${face(`width:${D + 2 * e}px;height:${rimH}px;left:${(w - D) / 2 - e}px;top:-3px;${skirt("ck3-side-b.jpg")}transform:rotateY(-90deg) translateZ(${w / 2 + e}px)`, 270)}
        <div class="face" style="width:${w + 2 * e}px;height:${D + 2 * e}px;left:${-e}px;top:${(H - D) / 2 - e}px;background:#f1eadf;transform:rotateX(90deg) translateZ(${H / 2 + 3}px)">
          <img class="art" src="${IMG}tin/ck3-lid.jpg" alt="" style="width:100%;height:100%;object-fit:fill">
        </div>
      </div>
    </div></div>`;
  $$(".lid-window, .contents", el).forEach(x => x.style.backgroundImage = `url(${IMG}tin/cookies-fill.jpg)`);
  el.style.setProperty("--lift", -H * 1.55 + "px"); el.style.setProperty("--drop", H * .8 + "px"); el.style.setProperty("--rise", -H * .7 + "px");
  el._dims = { h: H };
  return new Spinner(el, $(".spin", el), { rot, auto, drag });
}
/* Pouch: real mockup on the front, CSS-built kraft back */
function buildPouch(el, p, { w = 260, rot = 0, auto = 0, drag = true } = {}) {
  const h = Math.round(w * 1.62);
  const dark = ["#4A2C1D", "#B06F3C"].includes(p.hex);
  el.classList.add("stage3d");
  el.style.width = w + "px"; el.style.height = h + 40 + "px";
  el.innerHTML = `
    <div class="ground-shadow" style="bottom:4px;height:30px;width:70%"></div>
    <div class="tilt3d" style="--tx:0deg"><div class="spin pouch3d" style="width:${w}px;height:${h}px">
      <div class="pf"><img src="${p.img}" alt="${p.name}"></div>
      <div class="pb"><div class="pouch-back" style="font-size:${w / 11}px">
        <img class="lg" src="${IMG}logo-primary.png" alt="">
        <div class="pb-band" style="background:${p.hex};color:${dark ? "#F5EDE0" : "#4A2C1D"}">${p.name} · ${p.short}</div>
        <div class="pb-lines">
          <span><b>الوزن الصافي:</b> ـــــ غ</span>
          <span><b>الحفظ:</b> ${p.keep}</span>
          <span><b>المكونات:</b> [يعبّيها الفريق]</span>
          <span dir="ltr" style="text-align:left"><b>Ingredients:</b> [to be filled]</span>
        </div>
        <div class="pb-foot"><img src="${IMG}icons/palm-coffee.png" alt="">صنع في البحرين · @mudhyaf.bh</div>
      </div></div>
    </div></div>`;
  return new Spinner(el, $(".spin", el), { rot, auto, drag, shade: false });
}
function initTins(root = document) {
  $$("[data-tin]", root).forEach(el => {
    if (el._built) return; el._built = 1;
    const o = { auto: +(el.dataset.auto ?? .25), drag: el.dataset.drag !== "0" };
    if (el.dataset.rot) o.rot = +el.dataset.rot;
    if (el.dataset.tin === "round") el._sp = buildRoundTin(el, { h: +(el.dataset.h || 200), ...o });
    else el._sp = buildRectTin(el, { w: +(el.dataset.w || 340), ...o });
  });
}

/* ---------------- product card ----------------
   Cards are still at rest (no spinning, no floating); every card gets the same hover. */
function bundleVisual(p) {
  const items = p.items.map(byId), pouches = items.filter(x => x.cat === "pouch"), tin = items.find(x => x.cat === "tin");
  const n = pouches.length, step = n > 1 ? 128 / (n - 1) : 0;
  const imgs = pouches.map((x, i) => {
    const edge = i === 0 || i === n - 1;
    return `<img src="${x.img}" alt="" style="right:${12 + i * step}px;bottom:${edge ? 30 : 40}px;transform:rotate(${n > 1 ? 8 - i * 16 / (n - 1) : 0}deg);z-index:${edge ? 0 : 1}">`;
  }).join("");
  const t = !tin ? "" : tin.tin === "round"
    ? `<div class="mini-tin" data-tin="round" data-h="56" data-n="24" data-auto="0" data-rot="-70" data-drag="0"></div>`
    : `<div class="mini-tin" data-tin="rect" data-w="132" data-auto="0" data-rot="-22" data-drag="0" data-fill="${tin.fill}"></div>`;
  return `<div class="bundle-stack">${imgs}${t}</div>`;
}
function cardVisual(p, size = 1) {
  if (p.photo) return `<img class="photo" src="${p.photo}" alt="${p.name}" loading="lazy">`;
  if (p.tin === "round") return `<div class="mini-tin" data-tin="round" data-h="${Math.round(96 * size)}" data-n="28" data-auto="0" data-rot="-66" data-drag="0"></div>`;
  if (p.tin === "rect") return `<div class="mini-tin" data-tin="rect" data-w="${Math.round(210 * size)}" data-auto="0" data-rot="-26" data-drag="0" data-fill="${p.fill || "cookies"}"></div>`;
  if (p.cat === "bundle") return bundleVisual(p);
  return `<img class="pouch" src="${p.img}" alt="${p.name}">`;
}
const priceHTML = p => `<div class="price">${fmt(p.price)}${p.was ? `<s class="was">${p.was.toFixed(3)}</s>` : ""}<em class="sugg">${p.cat === "bundle" ? "وفّر " + p.save.toFixed(3) + " · مقترح" : "سعر مقترح"}</em></div>`;
function renderCard(p, i = 0) {
  const btn = p.soon ? `<button class="btn btn-sm" disabled>قريباً</button>`
    : p.cat === "bundle" ? `<a class="btn btn-sm" href="product.html?p=${p.id}">اختار أصنافك</a>`
    : `<button class="btn btn-sm" data-add="${p.id}">أضف للقعدة</button>`;
  return `<article class="card${p.soon ? " soon" : ""}" data-tilt="7" data-reveal style="--d:${(i % 4) * .08}s">
    <a class="stage" href="product.html?p=${p.id}">${cardVisual(p)}</a>
    <span class="band-chip"><i style="background:${p.hex}"></i>${p.band === PENDING ? "الحزام: " + PENDING : "حزام " + p.band}</span>
    ${p.soon ? `<span class="flag">قريباً</span>` : p.flag ? `<span class="flag">${p.flag}</span>` : ""}
    <div class="info">
      <h3><a href="product.html?p=${p.id}">${p.name}</a></h3>
      <div class="short">${p.short} · ${p.kind}</div>
      <div class="line">${p.line ? `«${p.line}»` : "قريباً.."}</div>
      <div class="row">${priceHTML(p)}${btn}</div>
    </div>
  </article>`;
}

/* ---------------- boot ---------------- */
chrome();
/* exhibition screen: press F for fullscreen */
addEventListener("keydown", e => {
  if (e.code !== "KeyF" || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.();
});
document.addEventListener("DOMContentLoaded", () => { initTins(); initReveal(); initTilt(); });
