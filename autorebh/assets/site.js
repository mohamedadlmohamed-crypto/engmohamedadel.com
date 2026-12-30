(function(){

/* ===== Settings: edit these two lines to connect the forms ===== */
const WORK_REQUEST_ENDPOINT = ""; // e.g. a Make / Zapier webhook URL. Empty = send through WhatsApp
const CONTACT_ENDPOINT = "";
const WHATSAPP_NUMBER = "201550696948";
/* =============================================================== */

const pages = [...document.querySelectorAll("[data-page]")];
const ids = pages.map((p) => p.dataset.page);


const root = document.getElementById("ema-site");
const current = root ? root.dataset.current : "home";
const PATHS = {"home": "/", "about": "/about", "academy": "/academy", "courses": "/programs", "store": "/store", "services": "/services", "autorebh": "/autorebh", "knowledge-hub": "/knowledge-hub", "work-with-me": "/work-with-me", "contact": "/contact", "privacy": "/privacy", "terms": "/terms", "usage-policy": "/usage-policy", "intellectual-property": "/intellectual-property"};
document.querySelectorAll('nav a[href^="/"]').forEach((a) => {
  const p = a.getAttribute("href").split("#")[0];
  if (a.closest("[data-page]")) return;
  if (p === PATHS[current]) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
});
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a) return;
  if (a.dataset.service) sessionStorageSafe("service", a.dataset.service);
  if (a.dataset.category) sessionStorageSafe("category", a.dataset.category);
});
function sessionStorageSafe(k, v) { try { sessionStorage.setItem(k, v); } catch {} }
function takeSaved(k) { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; } catch { return null; } }

/* ---------- Mobile menu ---------- */
const menuBtn = document.querySelector("button[aria-controls=mobile-nav]");
const menu = document.getElementById("mobile-nav");
function closeMenu() {
  if (!menu) return;
  menu.hidden = true;
  menuBtn && menuBtn.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}
menuBtn && menuBtn.addEventListener("click", () => {
  const open = menu.hidden;
  menu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
});
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

/* Sticky header shadow */
const header = document.querySelector("header");
const onScroll = () => header && header.classList.toggle("shadow-[0_1px_12px_-6px_rgb(7_29_58/0.15)]", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });

/* ---------- Forms ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s-]{8,18}$/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function setError(form, id, msg) {
  const input = form.querySelector("#" + id);
  if (!input) return;
  let p = input.parentElement.querySelector(".sf-err");
  if (!msg) { if (p) p.remove(); input.removeAttribute("aria-invalid"); return; }
  if (!p) { p = document.createElement("p"); p.className = "sf-err"; p.id = id + "-err"; input.after(p); }
  p.textContent = msg;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", p.id);
}

function resultBox(title, text, waLink) {
  return `<div role="status" class="card flex flex-col items-start gap-4 bg-soft p-8">
    <h3 class="text-xl font-semibold">${esc(title)}</h3>
    <p class="text-muted">${esc(text)}</p>
    ${waLink ? `<a href="https://wsend.co/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer" class="btn-navy">تواصل عبر واتساب</a>` : ""}
  </div>`;
}

async function send(endpoint, payload, waText, form, successTitle) {
  const btn = form.querySelector("button[type=submit]");
  if (!endpoint) {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`, "_blank", "noopener");
    form.outerHTML = resultBox("أكمل الإرسال من واتساب", "فتحنا لك محادثة واتساب تحتوي على بيانات طلبك. اضغط «إرسال» هناك ليصلنا الطلب.");
    return;
  }
  btn.disabled = true; const label = btn.textContent; btn.textContent = "جارٍ الإرسال";
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...payload, submittedAt: new Date().toISOString(), page: location.href }),
    });
    if (!res.ok) throw new Error(res.status);
    form.outerHTML = resultBox(successTitle, "وصلتنا بياناتك وسنتواصل معك قريبًا. يمكنك أيضًا التواصل مباشرة عبر واتساب.", true);
  } catch {
    btn.disabled = false; btn.textContent = label;
    let a = form.querySelector("[role=alert]");
    if (!a) { a = document.createElement("p"); a.setAttribute("role", "alert"); a.className = "rounded-lg bg-red-50 p-4 text-sm text-red-800"; btn.parentElement.before(a); }
    a.textContent = "تعذر إرسال الطلب الآن. تحقق من اتصالك وحاول مرة أخرى، أو تواصل معنا مباشرة عبر واتساب.";
  }
}

const v = (form, n) => String((form.querySelector(`[name=${n}]`) || {}).value || "").trim();

function prepare(form, endpoint, base) {
  const btn = form.querySelector("button[type=submit]");
  if (btn && !endpoint && !btn.textContent.includes("واتساب")) btn.textContent = base + " عبر واتساب";
  if (btn && endpoint) btn.textContent = base;
}

const work = document.querySelector('[data-page="work-with-me"] form');
if (work) {
  prepare(work, WORK_REQUEST_ENDPOINT, "أرسل طلب المشروع");
  work.addEventListener("submit", (e) => {
    e.preventDefault();
    if (v(work, "company_website")) return;
    const d = { formType: "work-request", fullName: v(work, "fullName"), email: v(work, "email"), whatsapp: v(work, "whatsapp"),
      company: v(work, "company"), service: v(work, "service"), description: v(work, "description"), budget: v(work, "budget"), startDate: v(work, "startDate") };
    const errs = {
      fullName: d.fullName.length < 2 && "اكتب اسمك الكامل.",
      email: !EMAIL_RE.test(d.email) && "اكتب بريدًا إلكترونيًا صحيحًا.",
      whatsapp: !PHONE_RE.test(d.whatsapp) && "اكتب رقم واتساب صحيحًا مع كود الدولة.",
      service: !d.service && "اختر نوع الخدمة.",
      description: d.description.length < 15 && "صف مشروعك في سطرين على الأقل.",
    };
    Object.entries(errs).forEach(([k, m]) => setError(work, k, m));
    if (Object.values(errs).some(Boolean)) return;
    const text = ["مرحبًا مهندس محمد، أريد طلب تنفيذ مشروع:", `الاسم: ${d.fullName}`, `البريد: ${d.email}`, `واتساب: ${d.whatsapp}`,
      d.company && `الشركة/البراند: ${d.company}`, `الخدمة: ${d.service}`, `وصف المشروع: ${d.description}`,
      d.budget && `الميزانية التقديرية: ${d.budget}`, d.startDate && `موعد البدء المتوقع: ${d.startDate}`].filter(Boolean).join("\n");
    send(WORK_REQUEST_ENDPOINT, d, text, work, "تم استلام طلبك");
  });
}

const contact = document.querySelector('[data-page="contact"] form');
if (contact) {
  prepare(contact, CONTACT_ENDPOINT, "أرسل الرسالة");
  contact.addEventListener("submit", (e) => {
    e.preventDefault();
    if (v(contact, "company_website")) return;
    const d = { formType: "contact", name: v(contact, "name"), contact: v(contact, "contact"), subject: v(contact, "subject"), message: v(contact, "message") };
    const errs = {
      name: d.name.length < 2 && "اكتب اسمك.",
      contact: !EMAIL_RE.test(d.contact) && !PHONE_RE.test(d.contact) && "اكتب بريدًا إلكترونيًا أو رقم واتساب صحيحًا.",
      message: d.message.length < 10 && "اكتب رسالتك.",
    };
    Object.entries(errs).forEach(([k, m]) => setError(contact, k, m));
    if (Object.values(errs).some(Boolean)) return;
    const text = ["مرحبًا مهندس محمد،", `الاسم: ${d.name}`, `للتواصل: ${d.contact}`, d.subject && `الموضوع: ${d.subject}`, d.message].filter(Boolean).join("\n");
    send(CONTACT_ENDPOINT, d, text, contact, "تم إرسال رسالتك");
  });
}

/* Pre-select service when arriving from "اطلب هذه الخدمة" */
window.addEventListener("load", () => {
  const s = takeSaved("service");
  const sel = work && work.querySelector("#service");
  if (s && sel && [...sel.options].some((o) => o.value === s)) sel.value = s;
  const c = takeSaved("category");
  if (c) pickCategory(c);
});

/* ---------- Knowledge hub category filter ---------- */
const kh = document.querySelector('[data-page="knowledge-hub"] [role=group]');
function pickCategory(name) {
  if (!kh) return;
  kh.querySelectorAll("button").forEach((b) => {
    const on = name ? b.textContent.trim() === name : b.textContent.trim() === "الكل";
    b.setAttribute("aria-pressed", String(on));
    b.classList.toggle("bg-navy", on); b.classList.toggle("text-white", on); b.classList.toggle("border-navy", on);
    b.classList.toggle("bg-white", !on); b.classList.toggle("text-navy", !on); b.classList.toggle("border-line", !on);
  });
}
kh && kh.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) pickCategory(b.textContent.trim() === "الكل" ? null : b.textContent.trim());
});



})();
