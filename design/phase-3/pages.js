const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
const fa = (n) => n.toLocaleString("fa-IR"),
  money = (n) => fa(n) + " تومان";
const icons = [
  "M3 6H21M3 12H21M3 18H21",
  "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
  "M4 8H20L21 21H3ZM8 10V6a4 4 0 0 1 8 0V10",
  "M3 12H21M10 5L3 12L10 19",
  "M21 12H3M14 5L21 12L14 19",
];
const icon = (i) =>
  `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>`;
const links = {
  collections: "کالکشن‌ها",
  shop: "فروشگاه",
  custom: "ساخت سفارشی",
  about: "درباره نوا",
  journal: "یادداشت‌ها",
  contact: "تماس",
};
const nav = Object.entries(links)
  .map(([id, t]) => `<a href="#${id}">${t}</a>`)
  .join("");
$("nav").innerHTML = nav;
document
  .querySelectorAll("header button,.tools a")
  .forEach((el, i) => (el.innerHTML = icon(i)));
const items = [
  {
    id: 1,
    type: "انگشتر",
    name: "انگشتر موج",
    style: "سیال",
    price: 4290000,
    opts: ["۵۲", "۵۴", "۵۶"],
    text: "حلقه‌ای پهن با یک پیچ نرم و سطح صیقلی، از نقره با روکش طلا.",
  },
  {
    id: 2,
    type: "گردنبند",
    name: "گردنبند شمسه",
    style: "هندسی",
    price: 1150000,
    opts: ["استیل طلایی", "نقره با روکش طلا"],
    text: "آویزی هشت‌پر با الهام از گره‌چینی ایرانی، همراه با زنجیر ۴۵ سانتی‌متری.",
  },
  {
    id: 3,
    type: "گوشواره",
    name: "گوشواره پیچک",
    style: "سیال",
    price: 2540000,
    opts: [],
    text: "یک جفت حلقه‌ی تاب‌خورده از نقره با روکش طلا و قفل لولایی.",
  },
];
let slide = 0,
  cart = [],
  choices = {},
  query = "",
  sort = 0;
const photo = (i, label) =>
  `<div class="photo p${i}" role="img" aria-label="${label}"></div>`;
const card = (i, label, path, price) =>
  `<a href="#${path}" class="card">${photo(i, label)}<strong>${label} ${icon(4)}</strong>${price ? "<span>" + money(price) + "</span>" : ""}</a>`;
const heading = (label, link = "") =>
  `<div class="row"><h2>${label}</h2>${link}</div>`;
const link = (to, l) => `<a class="link" href="#${to}">${l}</a>`;
const btn = (to, l) => `<a class="btn" href="#${to}">${l}${icon(4)}</a>`;
const article = (title, body) =>
  `<section class="narrow"><h1>${title}</h1>${body}</section>`;
function hero(d = 0) {
  slide = (slide + d + 3) % 3;
  let [i, title, sub, route, label] = [
    [
      0,
      "رقصِ منحنی‌ها",
      "زیورآلات دست‌ساز از مجموعه‌ی سیال",
      "fluid",
      "مشاهده کالکشن",
    ],
    [
      2,
      "نقشِ شمسه",
      "روایتی از هندسه‌ی ایرانی در یک آویز",
      "geometry",
      "کالکشن هندسی",
    ],
    [1, "حلقه‌ی موج", "پیچشی نرم، روی انگشت شما", "p1", "مشاهده انگشتر"],
  ][slide];
  let el = $(".hero");
  el.querySelector(".copy").innerHTML =
    `<div class="eyebrow">استودیوی زیورآلات نوا</div><h1>${title}</h1><p>${sub}</p>${btn(route, label)}`;
  el.querySelector(".photo").outerHTML = photo(i, title);
  el.querySelector("small").textContent = fa(slide + 1) + " / ۳";
}
function panel(id) {
  const content = {
    menu:
      "<nav>" +
      nav +
      '<a href="#gallery">گالری تصاویر</a>' +
      "<button onclick=\"panel('account')\">حساب کاربری</button></nav>",
    search:
      '<form onsubmit="searchFor(event)"><label>جستجو در زیورآلات<input required autofocus name="q" placeholder="مثلاً انگشتر"></label><button class="btn">جستجو</button></form>',
    guide:
      '<h2>راهنمای سایز انگشتر</h2><p>قطر داخلی حلقه‌ای را که اندازه‌ی شماست با خط‌کش اندازه بگیرید.</p><p>۱۶٫۶ میلی‌متر ← سایز ۵۲<br>۱۷٫۲ میلی‌متر ← سایز ۵۴<br>۱۷٫۸ میلی‌متر ← سایز ۵۶</p><button class="btn" onclick="dialog.close()">بازگشت به محصول</button>',
    account:
      "<h2>حساب کاربری</h2><p>در نسخه‌ی نمایشی می‌توانید بدون ورود سبد خرید را امتحان کنید. ورود و ثبت‌نام فعال نیست.</p>" +
      btn("shop", "فروشگاه"),
    finish:
      "<h2>مرور سفارش آزمایشی</h2><p>" +
      cart.map((c) => c.name + " × " + fa(c.qty)).join("<br>") +
      "</p><strong>" +
      money(total()) +
      '</strong><p>این نمونه‌ی طراحی است. سفارشی ثبت نمی‌شود و پرداخت فعال نیست.</p><button class="btn" onclick="dialog.close()">بازگشت به سبد</button>',
  };
  dialog.innerHTML =
    '<button class="close" aria-label="بستن" onclick="dialog.close()">×</button>' +
    content[id];
  dialog.setAttribute(
    "aria-label",
    {
      menu: "منو",
      search: "جستجو",
      guide: "راهنمای سایز",
      account: "حساب",
      finish: "مرور سفارش",
    }[id],
  );
  if (!dialog.open) dialog.showModal();
}
dialog.onclick = (e) => {
  if (e.target.closest("a")) dialog.close();
};
function searchFor(e) {
  e.preventDefault();
  query = e.target.q.value.trim();
  dialog.close();
  if (location.hash === "#search") render();
  else location.hash = "search";
}
function add(id) {
  let opt = choices[id] || "",
    line = cart.find((x) => x.id === id && x.opt === opt);
  if (line) line.qty++;
  else cart.push({ ...items[id - 1], qty: 1, opt });
  location.hash = "cart";
}
function total() {
  return cart.reduce((s, c) => s + c.price * c.qty, 0);
}
function change(i, n) {
  cart[i].qty += n;
  if (cart[i].qty <= 0) cart.splice(i, 1);
  render(false);
}
const sizes = items[0].opts;
items.push(
  ...[
    [
      1,
      "انگشتر باغ",
      "طبیعت",
      3860000,
      "نگینی سبز و بیضی در قاب باریک نقره، با چهار چنگ کوچک.",
    ],
    [
      3,
      "گوشواره ستاره",
      "هندسی",
      1620000,
      "دو ستاره‌ی هشت‌پر با پایه‌ی میخی و روکش طلا.",
    ],
    [
      2,
      "گردنبند هلال",
      "طبیعت",
      1950000,
      "هلالی با بافت چکش‌خورده، همراه زنجیر ظریف طلایی.",
    ],
    [
      1,
      "انگشتر مهر",
      "هندسی",
      3480000,
      "سطح دایره‌ای و بافت چکش‌خورده روی حلقه‌ی پهن با روکش طلا.",
    ],
    [
      2,
      "گردنبند مروارید",
      "طبیعت",
      2880000,
      "آویز مرواریدی با فرم آزاد، روی زنجیری با روکش طلایی.",
    ],
    [
      3,
      "گوشواره باران",
      "سیال",
      2190000,
      "یک جفت آویز نقره به فرم قطره با قلاب بلند و پرداخت آینه‌ای.",
    ],
  ].map(([t, name, style, price, text], i) => ({
    id: i + 4,
    type: items[t - 1].type,
    name,
    style,
    price,
    text,
    opts: t === 1 ? sizes : [],
  })),
);
const styles = {
  fluid: [
    "سیال",
    3,
    "نوارهایی از فلز که با هر چرخش، نور را از زاویه‌ای تازه بازمی‌تابانند.",
  ],
  geometry: [
    "هندسی",
    2,
    "از شمسه‌ی هشت‌پر تا دایره‌ی ساده‌ی یک مُهر، هر قطعه با یک خط شروع می‌شود.",
  ],
  nature: [
    "طبیعت",
    4,
    "رنگ برگ، انحنای ماه و بافت مروارید در سه قطعه برای هر روز.",
  ],
};
const crumb = (title, from = "home", parent = "خانه") =>
  `<div class="crumb">${link(from, parent)}　 /　 ${title}</div>`;
const section = (label, title, body, pic, to, cta) =>
  `<section class="feature">${photo(pic, title)}<div><div class="eyebrow">${label}</div><h2>${title}</h2><p>${body}</p>${link(to, cta + " ←")}</div></section>`;
const grid = (list) =>
  `<div class="grid products">${list.map((p) => card(p.id, p.name, "p" + p.id, p.price)).join("")}</div>`;
const picks = (ids) => grid(ids.map((i) => items[i - 1]));
function home() {
  main.innerHTML =
    `<section class="hero"><div class="copy" aria-live="polite"></div><div class="photo"></div><div class="arrows"><button onclick="hero(-1)" aria-label="قبلی">${icon(5)}</button><button onclick="hero(1)" aria-label="بعدی">${icon(4)}</button><small></small></div></section>` +
    heading("زیورآلات نوا", link("shop", "همه محصولات ←")) +
    '<div class="grid categories">' +
    items
      .slice(0, 3)
      .map((p) => card(p.id, p.type, "type" + p.id))
      .join("") +
    "</div>" +
    section(
      "از میز کار نوا",
      "از طرح تا قطعه",
      "اگر طرحی در ذهن دارید، با یک تصویر یا چند خط توضیح شروع کنید. مراحل طراحی و ساخت را اینجا ببینید.",
      11,
      "custom",
      "سفارش اختصاصی",
    ) +
    heading("انتخاب استودیو", link("collections", "همه کالکشن‌ها ←")) +
    picks([4, 8, 5, 7]);
  hero();
}
const escapeText = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const normalize = (s) =>
  s.replaceAll("ي", "ی").replaceAll("ك", "ک").replace(/[\s‌]/g, "");
function catalog(id) {
  const type = items.slice(0, 3).find((p) => "type" + p.id === id),
    style = styles[id],
    search = id === "search";
  const list = items.filter((p) =>
    search
      ? normalize(p.name + p.style + p.text).includes(normalize(query))
      : type
        ? p.type === type.type
        : !style || p.style === style[0],
  );
  if (sort) list.sort((a, b) => sort * (a.price - b.price));
  const title =
    type?.type ||
    style?.[0] ||
    (search ? "جستجو برای «" + escapeText(query) + "»" : "فروشگاه");
  const filters = [
    ["shop", "همه"],
    ...items.slice(0, 3).map((p) => ["type" + p.id, p.type]),
    ...Object.entries(styles).map(([k, v]) => [k, v[0]]),
  ];
  main.innerHTML =
    (style ? crumb(title, "collections", "کالکشن‌ها") : crumb(title)) +
    `<div class="row heading"><h1>${title} <small>${fa(list.length)} قطعه</small></h1>
 <select aria-label="مرتب‌سازی" onchange="sort=Number(this.value);render(false)"><option value="0">پیشنهاد نوا</option><option value="1">ارزان‌ترین</option><option value="-1">گران‌ترین</option></select></div>
 ${style ? "<p>" + style[2] + "</p>" : ""}
 <div class="actions">${filters.map(([to, t]) => `<a class="chip ${id === to ? "active" : ""}" href="#${to}">${t}</a>`).join("")}</div>` +
    (type?.id === 1
      ? "<p>" + link("guide", "راهنمای انتخاب سایز انگشتر") + "</p>"
      : "") +
    (list.length
      ? grid(list)
      : article(
          "نتیجه‌ای پیدا نشد",
          '<p>نام قطعه یا جنس آن را جستجو کنید.</p><button class="btn" onclick="panel(\'search\')">جستجوی دوباره</button>',
        ));
  $("select").value = sort;
}
const collectionOf = (p) =>
  Object.keys(styles).find((k) => styles[k][0] === p.style);
function product(p) {
  const choice = choices[p.id],
    ring = p.type === "انگشتر",
    alt = { 1: 12, 3: 0 }[p.id];
  const gallery = [p.id, alt].filter((i) => i !== undefined);
  main.innerHTML =
    crumb(p.name, "type" + items.find((x) => x.type === p.type).id, p.type) +
    `<div class="split product"><div class="media"><button class="large" aria-label="بزرگ‌نمایی" aria-pressed="false" onclick="this.setAttribute('aria-pressed',this.firstChild.classList.toggle('zoom'))">${photo(p.id, p.name)}</button>
 <div class="thumbs">${gallery.length > 1 ? gallery.map((i, n) => `<button aria-label="تصویر ${fa(n + 1)}" aria-pressed="${n === 0}" onclick="showPic(this)">${photo(i, p.name)}</button>`).join("") : ""}<small>برای بزرگ‌نمایی روی تصویر بزنید</small></div></div>
 <div class="info"><a href="#${collectionOf(p)}" class="eyebrow">کالکشن ${p.style}</a><h1>${p.name}</h1><h3>${money(p.price)}</h3><p>${p.text}</p>
 ${
   p.opts.length
     ? `<div class="opt"><b>${ring ? "انتخاب سایز" : "انتخاب جنس"}</b>${ring ? '<button class="link" onclick="panel(\'guide\')">راهنمای سایز</button>' : ""}</div>
 <div class="actions">${p.opts.map((o, i) => `<button class="chip ${choice === o ? "active" : ""}" aria-pressed="${choice === o}" onclick="choose(${p.id},${i})">${o}</button>`).join("")}</div>`
     : ""
 }
 <button class="btn" id="add" onclick="add(${p.id})" ${p.opts.length && !choice ? "disabled" : ""}>${icon(3)}افزودن به سبد خرید</button>
 <details><summary>مشخصات قطعه</summary>کد طرح <bdi>N–00${p.id}</bdi> · ${p.type} · ${choice || p.style}</details>
 <details><summary>نگهداری زیورآلات</summary>دور از رطوبت و عطر نگه دارید و با پارچه‌ی نرم تمیز کنید.</details>
 <details><summary>امکان تغییر طرح</summary>${link("contact", "ارسال درخواست ساخت سفارشی")}</details></div></div>` +
    heading("از همین کالکشن", link(collectionOf(p), "دیدن مجموعه ←")) +
    grid(items.filter((t) => t.style === p.style && t !== p));
}
function showPic(el) {
  $(".large").innerHTML = el.innerHTML;
  $(".large").setAttribute("aria-pressed", false);
  for (const b of document.querySelectorAll(".thumbs button"))
    b.setAttribute("aria-pressed", b === el);
}
function choose(id, i) {
  choices[id] = items[id - 1].opts[i];
  const media = $(".media");
  product(items[id - 1]);
  $(".media").replaceWith(media);
  $(".info .active").focus({ preventScroll: true });
}
function basket() {
  return (
    crumb("سبد خرید") +
    heading("سبد خرید", link("shop", "ادامه خرید ←")) +
    (cart.length
      ? `<div class="order"><div>${cart.map((c, i) => `<div class="item">${photo(c.id, c.name)}<div>${link("p" + c.id, c.name)}<br>${c.opt}<br>${money(c.price * c.qty)}</div><div class="actions"><button aria-label="افزایش" onclick="change(${i},1)">＋</button>${fa(c.qty)}<button aria-label="کاهش یا حذف" onclick="change(${i},-1)">−</button><button onclick="change(${i},-${c.qty})">حذف</button></div></div>`).join("")}</div>
 <aside><h3>خلاصه سفارش</h3><p>تعداد قطعات　${fa(cart.reduce((s, c) => s + c.qty, 0))}</p><p>مجموع　<strong>${money(total())}</strong></p><button class="btn" onclick="panel('finish')">مرور سفارش</button><p><small>سفارش آزمایشی است و پرداختی انجام نمی‌شود.</small></p></aside></div>`
      : article("سبد شما خالی است", btn("shop", "مشاهده فروشگاه")) +
        heading("پیشنهاد نوا") +
        picks([4, 5, 6, 9]))
  );
}
const stories = [
  [
    "guide",
    12,
    "راهنمای خرید",
    "چطور سایز انگشتر را پیدا کنیم؟",
    "دو راه برای اندازه‌گیری در خانه و جدول تبدیل قطر به سایز.",
  ],
  [
    "care",
    9,
    "نگهداری",
    "چطور از نقره مراقبت کنیم؟",
    "چند عادت کوچک برای حفظ درخشش نقره و روکش طلا.",
  ],
  [
    "sketch",
    11,
    "دفتر طراحی",
    "از شمسه تا آویز",
    "چطور خطوط یک طرح روی کاغذ به شکلی پوشیدنی تبدیل می‌شوند؟",
  ],
];
const sizeTable =
  "<table><thead><tr><th>سایز</th><th>قطر داخلی (میلی‌متر)</th><th>محیط (میلی‌متر)</th></tr></thead><tbody><tr><td>۵۲</td><td>۱۶٫۶</td><td>۵۲</td></tr><tr><td>۵۴</td><td>۱۷٫۲</td><td>۵۴</td></tr><tr><td>۵۶</td><td>۱۷٫۸</td><td>۵۶</td></tr></tbody></table>";
const body = {
  guide:
    "<h2>با یک حلقه‌ی مناسب</h2><p>انگشتری را که روی همان انگشت راحت است روی خط‌کش بگذارید. فاصله‌ی دو لبه‌ی داخلی را از وسط حلقه بخوانید. ضخامت فلز را حساب نکنید.</p><h2>با نوار کاغذی</h2><p>نوار باریکی را بدون فشار دور انگشت بپیچید. محل هم‌پوشانی را علامت بزنید و طول نوار تا علامت را اندازه بگیرید. این عدد محیط انگشت شماست.</p>" +
    sizeTable +
    "<p>جدول تقریبی است. اندازه‌گیری را عصر تکرار کنید. برای حلقه‌ی پهن یا اندازه‌ای بین دو سایز، پیش از انتخاب مشورت کنید.</p>" +
    btn("type1", "دیدن انگشترها"),
  care:
    "<h2>پیش از پوشیدن</h2><p>عطر و کرم را قبل از زیورآلات استفاده کنید. صبر کنید تا روی پوست خشک شوند. پیش از شنا، ورزش و دوش گرفتن قطعه را کنار بگذارید.</p><h2>بعد از استفاده</h2><p>با پارچه‌ی نرم و خشک، بدون سایش شدید، سطح را پاک کنید. برای روکش طلا از مواد ساینده استفاده نکنید. هر قطعه را جدا در کیسه‌ای نرم نگه دارید.</p>" +
    btn("contact", "پرسش از استودیو"),
  sketch:
    "<h2>هشت پر، یک خط</h2><p>در نخستین طرح، دو مربع را روی هم گذاشتیم و یکی را چهل‌وپنج درجه چرخاندیم. هشت گوشه‌ای که از این ترکیب بیرون آمد، مرز آویز را شکل داد.</p><h2>جای خالی در مرکز</h2><p>مرکز شمسه را باز گذاشتیم تا رنگ پارچه یا پوست از لابه‌لای خطوط دیده شود. در نمونه‌ی بعد، محل اتصال زنجیر را به نوک یکی از پرها بردیم تا طرح در امتداد گردن بنشیند.</p>" +
    btn("p2", "دیدن گردنبند شمسه"),
};
const shots = [12, 2, 0, 10, 8, 7, 11, 5, 4];
const titles = [
  "حلقه روی دست",
  "شمسه",
  "پیچک",
  "پرداخت فلز",
  "مروارید",
  "مهر",
  "میز طراحی",
  "ستاره",
  "باغ",
];
function light(i) {
  const n = (i + shots.length) % shots.length;
  dialog.className = "viewer";
  dialog.setAttribute("aria-label", "گالری تصاویر");
  dialog.innerHTML = `<button class="close" aria-label="بستن" onclick="dialog.close()">×</button>${photo(shots[n], titles[n])}<div class="opt"><button aria-label="قبلی" onclick="light(${n - 1})">${icon(5)}</button><span>${titles[n]}　${fa(n + 1)} / ۹</span><button aria-label="بعدی" onclick="light(${n + 1})">${icon(4)}</button></div>`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector(".close").focus();
  dialog.onkeydown = (e) => {
    if (e.key === "ArrowLeft") light(n + 1);
    if (e.key === "ArrowRight") light(n - 1);
  };
}
dialog.onclose = () => {
  dialog.className = "";
  dialog.onkeydown = null;
};
const fields = `<form onsubmit="inquiry(event)"><label>نام<input required maxlength="70"></label><label>ایمیل<input type="email" dir="ltr" required></label>
<label>موضوع<select><option>ساخت سفارشی</option><option>راهنمای خرید</option><option>نگهداری زیورآلات</option></select></label>
<label>پیام<textarea rows="4" required></textarea></label>
<label>تصویر دلخواه (اختیاری)<input type="file" accept="image/png,image/jpeg,image/webp" onchange="checkFile(this)"></label>
<small>تصویر PNG، JPG یا WebP تا ۵ مگابایت. این فرم آزمایشی است. اطلاعات واقعی وارد نکنید. داده‌ای ارسال نمی‌شود.</small>
<button class="btn">بررسی درخواست</button></form>`;
function checkFile(el) {
  const f = el.files[0];
  el.setCustomValidity(
    f &&
      (f.size > 5242880 ||
        !["image/png", "image/jpeg", "image/webp"].includes(f.type))
      ? "نوع یا حجم تصویر مجاز نیست."
      : "",
  );
  el.reportValidity();
}
function inquiry(e) {
  e.preventDefault();
  e.target.innerHTML =
    '<div role="status"><h2>درخواست آماده است</h2>این مرحله در نسخه‌ی نمایشی پایان می‌یابد. پیام و تصویر شما ارسال نشدند.</div><button type="button" class="btn" onclick="render()">درخواست جدید</button>';
}
function editorial(id) {
  const story = stories.find((s) => s[0] === id);
  if (story)
    return (
      crumb(story[2], "journal", "یادداشت‌ها") +
      section(
        story[2],
        story[3],
        story[4],
        story[1],
        "journal",
        "همه یادداشت‌ها",
      ) +
      '<article class="narrow prose">' +
      body[id] +
      "</article>"
    );
  switch (id) {
    case "collections":
      return (
        crumb("کالکشن‌ها") +
        "<h1>کالکشن‌های نوا</h1>" +
        Object.entries(styles)
          .map(([k, [t, i, d]], j) =>
            section(
              "مجموعه‌ " + fa(j + 1) + " از ۳",
              t,
              d,
              i,
              k,
              "مشاهده قطعات",
            ),
          )
          .join("")
      );
    case "gallery":
      return (
        crumb("گالری") +
        heading("از کارگاه تا روی تن", link("shop", "فروشگاه ←")) +
        '<div class="grid shots">' +
        shots
          .map(
            (i, n) =>
              `<button onclick="light(${n})">${photo(i, titles[n])}</button>`,
          )
          .join("") +
        "</div>"
      );
    case "about":
      return (
        crumb("درباره نوا") +
        section(
          "استودیوی زیورآلات نوا",
          "از کاغذ تا فلز",
          "طراحی هر قطعه را با یک خط شروع می‌کنیم. گاهی آن خط روی کاغذ به یک شمسه می‌رسد و گاهی با پیچش یک نوار فلزی به حلقه تبدیل می‌شود.",
          11,
          "sketch",
          "داستان شمسه",
        ) +
        section(
          "در کارگاه",
          "رد دست روی فلز",
          "در مجموعه‌ی سیال، یک نوار را آرام می‌پیچانیم. نور روی یک سمت می‌نشیند و سمت دیگر در سایه می‌ماند. پرداخت نهایی همین تضاد را نمایان می‌کند.",
          10,
          "gallery",
          "گالری تصاویر",
        )
      );
    case "custom":
      return (
        crumb("ساخت سفارشی") +
        section(
          "خدمات استودیو",
          "قطعه‌ای برای شما",
          "از یادگاری‌های خانوادگی یا یک نقش آشنا الهام بگیرید. می‌توانید طرح تازه‌ای پیشنهاد کنید یا یکی از قطعات نوا را تغییر دهید.",
          10,
          "process",
          "مراحل ساخت",
        ) +
        heading("از کجا شروع کنیم؟") +
        '<div class="duo">' +
        card(11, "طراحی از روی ایده", "process") +
        card(12, "تغییر اندازه و جزئیات", "resize") +
        "</div>"
      );
    case "process":
    case "resize": {
      const resize = id === "resize";
      const steps = resize
        ? [
            "نام قطعه، اندازه‌ی فعلی و تغییر موردنظر را بنویسید.",
            "جنس، ضخامت و محل اتصال را برای امکان تغییر بررسی می‌کنیم.",
            "پیش از شروع کار، اندازه‌ی نهایی و هزینه را با شما مرور می‌کنیم.",
          ]
        : [
            "تصویر یا شرح کوتاهی از ایده، کاربرد و اندازه‌ی قطعه بفرستید.",
            "فرم اولیه، جنس فلز و برآورد هزینه را با هم مرور می‌کنیم.",
            "پس از تأیید شما، قطعه را می‌سازیم و پیش از تحویل پرداخت می‌کنیم.",
          ];
      return (
        crumb("جزئیات خدمات", "custom", "ساخت سفارشی") +
        `<div class="split">${photo(resize ? 12 : 11, "طراحی سفارشی")}<section class="info"><h1>${resize ? "تغییر اندازه و جزئیات" : "طراحی از روی ایده"}</h1>${steps.map((s, i) => '<p class="step"><b>' + fa(i + 1) + "</b>" + s + "</p>").join("")}${btn("contact", "درخواست مشاوره")}</section></div>`
      );
    }
    case "journal":
      return (
        crumb("یادداشت‌ها") +
        '<h1>دفتر نوا</h1><div class="grid">' +
        stories
          .map(
            ([id, i, type, t, desc]) =>
              `<a href="#${id}" class="card">${photo(i, t)}<small>${type}</small><strong>${t}</strong><p>${desc}</p></a>`,
          )
          .join("") +
        "</div>"
      );
    case "contact":
      return (
        crumb("تماس") +
        `<div class="split contact"><section><h1>تماس با استودیو</h1><p>برای مشاوره‌ی خرید یا ساخت سفارشی، موضوع پیام را انتخاب کنید. اگر طرحی در ذهن دارید، می‌توانید تصویر آن را هم پیوست کنید.</p>${photo(11, "میز طراحی نوا")}${link("custom", "درباره ساخت سفارشی ←")}</section>${fields}</div>`
      );
    case "privacy":
      return article(
        "حریم خصوصی نمونه",
        "<p>سبد خرید و عبارت جستجو فقط در حافظه‌ی این صفحه نگهداری می‌شوند و با بارگذاری دوباره پاک می‌شوند. فرم تماس نمایشی است و متن یا فایل شما ارسال نمی‌شود.</p>" +
          link("home", "بازگشت به خانه"),
      );
    default:
      return article(
        "۴۰۴　·　صفحه پیدا نشد",
        '<p>ممکن است نشانی تغییر کرده باشد. برای پیدا کردن قطعه از جستجو استفاده کنید.</p><div class="actions">' +
          btn("home", "خانه") +
          '<button class="chip" onclick="panel(\'search\')">جستجو</button></div>' +
          photo(6, "هلال"),
      );
  }
}
function render(reset = true) {
  const id = location.hash.slice(1) || "home";
  dialog.close();
  $(".tools a").innerHTML =
    icon(3) +
    (cart.length
      ? "<sup>" + fa(cart.reduce((s, c) => s + c.qty, 0)) + "</sup>"
      : "");
  const active = /^(p\d|type|search)/.test(id)
    ? "shop"
    : Object.hasOwn(styles, id)
      ? "collections"
      : ["process", "resize"].includes(id)
        ? "custom"
        : Object.hasOwn(body, id)
          ? "journal"
          : id;
  document
    .querySelectorAll("header nav a")
    .forEach((a) => a.classList.toggle("current", a.hash === "#" + active));
  if (id === "home") home();
  else if (
    [
      "shop",
      ...Object.keys(styles),
      "type1",
      "type2",
      "type3",
      "search",
    ].includes(id)
  )
    catalog(id);
  else if (/^p[1-9]$/.test(id)) product(items[id[1] - 1]);
  else main.innerHTML = id === "cart" ? basket() : editorial(id);
  document.title =
    "نوا | " + (main.querySelector("h1,h2")?.textContent || "استودیو");
  if (reset) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}
window.onhashchange = () => render();
render();
