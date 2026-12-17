const s = SITE;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Allows <b>bold</b> in list items; everything else is shown as plain text
const rich = v => esc(v).replace(/&#60;(\/?)b&#62;/g, "<$1b>");
const $ = q => document.querySelector(q);
const link = l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`;

const table = (head, rows, cls = "") => `<div class="scroll"><table class="${cls}">
  <thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
  <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

const body = {
  details: b => `<dl>${b.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${Array.isArray(v)
    ? `<ol>${v.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : esc(v)}</dd></div>`).join("")}</dl>`,
  text: b => b.paras.map(p => `<p>${esc(p)}</p>`).join(""),
  table: b => table(b.head, b.rows.map(r => r.map(esc))),
  list: b => { const t = b.ordered ? "ol" : "ul"; return `<${t}>${b.items.map(i => `<li>${rich(i)}</li>`).join("")}</${t}>`; },
  papers: b => table(["Sl No", "Details of Paper", "Year"], b.rows.map((p, n) => [n + 1,
    `<span class="authors">${esc(p.authors)},</span> <b>\u201c${esc(p.title)}\u201d</b>, <i>${esc(p.venue)}</i>.${p.url
      ? ` <a href="${esc(p.url)}" target="_blank" rel="noopener">Link</a>` : ""}`, esc(p.year)]), "papers"),
};

document.title = `${s.name} | Faculty Profile`;
$(".brand").textContent = s.name;
$("nav").innerHTML = s.menu.map(([label, to]) => Array.isArray(to)
  ? `<div class="drop"><button aria-expanded="false">${esc(label)} ▾</button><div>${to.map(([l, id]) => `<a href="#${id}">${esc(l)}</a>`).join("")}</div></div>`
  : `<a href="#${to}">${esc(label)}</a>`).join("");

const profile = `<div class="profile">
  <img src="${esc(s.photo)}" alt="Portrait of ${esc(s.name)}">
  <div><h1>${esc(s.name)}</h1>
  <p><b>${esc(s.title)}</b><br>${esc(s.department)}<br>${esc(s.university)}</p>
  <p>E-Mail: <a href="mailto:${esc(s.email)}">${esc(s.email)}</a></p>
  <p class="links">${s.links.filter(l => l.url).map(link).join(" | ")}
  ${s.cv ? ` | <a href="${esc(s.cv)}">Download CV</a>` : ""}</p></div></div>`;

$("main").innerHTML = profile + s.sections.map(b => {
  const id = b.id ? ` id="${b.id}"` : "";
  return b.type === "banner" ? `<h2 class="banner"${id}>${esc(b.title)}</h2>`
    : `<section${id}><h2>${esc(b.title)}:</h2>${body[b.type](b)}</section>`;
}).join("");
$("footer").textContent = `© ${new Date().getFullYear()} ${s.name}`;

// Menus: click to open (touch and keyboard), hover also works on desktop
const drops = [...document.querySelectorAll(".drop")];
const close = except => drops.forEach(d => { if (d !== except) { d.classList.remove("open"); d.firstChild.setAttribute("aria-expanded", false); } });
drops.forEach(d => d.firstChild.onclick = () => {
  close(d);
  d.firstChild.setAttribute("aria-expanded", d.classList.toggle("open"));
});
const setMenu = o => { $("nav").classList.toggle("open", o); $(".menu").setAttribute("aria-expanded", o); };
$(".menu").onclick = () => setMenu(!$("nav").classList.contains("open"));
addEventListener("click", e => {
  if (e.target.closest("nav a")) { close(); setMenu(false); document.activeElement.blur(); }
  else if (!e.target.closest(".drop, .menu")) close();
});
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
