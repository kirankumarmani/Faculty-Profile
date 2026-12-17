const s = SITE;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const $ = q => document.querySelector(q);
const all = q => [...document.querySelectorAll(q)];
const has = l => l && l.length;

const cards = list => `<div class="cards">${list.map((i, n) =>
  `<article class="card"><b>${String(n + 1).padStart(2, "0")}</b><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></article>`).join("")}</div>`;
const timeline = list => `<ul class="timeline">${list.map(i =>
  `<li><span>${esc(i.when)}</span><p>${esc(i.what)}</p></li>`).join("")}</ul>`;

const papers = [
  ...(s.journals || []).map(p => ({ ...p, type: "Journal" })),
  ...(s.conferences || []).map(p => ({ ...p, type: "Conference" })),
].sort((a, b) => String(b.year).localeCompare(String(a.year)));

const publications = () => `
  <div class="tools">
    <div class="tabs">${["All", "Journal", "Conference"].map((t, n) =>
      `<button data-type="${t}" aria-pressed="${n === 0}">${t}</button>`).join("")}</div>
    <input type="search" placeholder="Search title, author, venue or year" aria-label="Search publications">
  </div>
  <p class="count" aria-live="polite"></p>
  <ol class="pubs">${papers.map(p => `<li data-type="${p.type}">
    <span class="year">${esc(p.year)}</span>
    <div><h3>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)} ↗</a>` : esc(p.title)}</h3>
    <p>${esc(p.authors)}</p><p><span class="tag">${p.type}</span> <em>${esc(p.venue)}</em></p></div></li>`).join("")}</ol>
  <button class="btn outline more">Show all</button>`;

// id, menu label, heading, show?, html
const sections = [
  ["about", "About", "About", has(s.about), () => `<div class="prose">${s.about.map(p => `<p>${esc(p)}</p>`).join("")}</div>`],
  ["research", "Research", "Research areas", has(s.research), () => cards(s.research)],
  ["publications", "Publications", "Publications", papers.length, publications],
  ["applied", "AI Projects", "Applied AI projects", has(s.applied), () => cards(s.applied)],
  ["skills", "Skills", "Skills & certifications", has(s.skills), () => cards(s.skills)],
  ["projects", "Consultancy", "Consultancy & patent", has(s.projects), () => timeline(s.projects)],
  ["teaching", "Teaching", "Teaching", has(s.teaching), () => cards(s.teaching)],
  ["experience", "Experience", "Experience & education", has(s.experience) || has(s.education), () =>
    `<div class="two"><div><h3>Experience</h3>${timeline(s.experience || [])}</div><div><h3>Education</h3>${timeline(s.education || [])}</div></div>`],
  ["awards", "Awards", "Awards & service", has(s.awards) || has(s.talks) || has(s.memberships), () =>
    `<div class="two"><div><h3>Awards</h3>${timeline(s.awards || [])}</div><div><h3>Talks & events</h3>${timeline(s.talks || [])}<h3>Memberships</h3>${timeline(s.memberships || [])}</div></div>`],
].filter(x => x[3]);

const initials = s.name.replace(/^(Dr|Prof)\.?\s+/i, "").split(/\s+/).map(w => w[0]).slice(0, 2).join("");
const links = (s.links || []).filter(l => l.url)
  .map(l => `<a class="btn ghost" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("");

document.title = `${s.name} | Faculty Profile`;
$(".brand").textContent = s.name;
$("nav").innerHTML = [...sections, ["contact", "Contact"]].map(([id, label]) => `<a href="#${id}">${label}</a>`).join("");

$("main").innerHTML = `
<div class="hero"><div class="wrap">
  <div>
    <h1>${esc(s.name)}</h1>
    <p class="role">${esc(s.title)}<br>${esc(s.department)}, ${esc(s.university)}</p>
    <p class="tagline">${esc(s.tagline)}</p>
    <div class="actions">
      <a class="btn gold" href="mailto:${esc(s.email)}">Email me</a>
      ${s.cv ? `<a class="btn ghost" href="${esc(s.cv)}">Download CV</a>` : ""}
      ${links}
    </div>
  </div>
  ${s.photo ? `<img class="photo" src="${esc(s.photo)}" alt="Portrait of ${esc(s.name)}">`
            : `<div class="photo" aria-hidden="true">${esc(initials)}</div>`}
</div></div>
${has(s.stats) ? `<div class="wrap"><dl class="stats">${s.stats.map(x =>
  `<div><dt>${esc(x.label)}</dt><dd>${esc(x.count ? (s[x.count] || []).length : x.value)}</dd></div>`).join("")}</dl></div>` : ""}
${sections.map(([id, , heading, , render]) =>
  `<section id="${id}"><div class="wrap"><h2>${heading}</h2>${render()}</div></section>`).join("")}
<section id="contact"><div class="wrap">
  <h2>Contact</h2>
  <p>Open to research collaboration and academic enquiries.</p>
  <p><a href="mailto:${esc(s.email)}">${esc(s.email)}</a><br>${esc(s.office)}
  ${s.officeHours ? `<br>Office hours: ${esc(s.officeHours)}` : ""}</p>
</div></section>`;

$("footer").textContent = `© ${new Date().getFullYear()} ${s.name}`;

// Publication filter and search
let type = "All", expanded = false;
function filter() {
  const q = $('input[type="search"]').value.trim().toLowerCase();
  const matches = all(".pubs li").filter(li => {
    const ok = (type === "All" || li.dataset.type === type) && li.textContent.toLowerCase().includes(q);
    li.hidden = !ok;
    return ok;
  });
  const limit = expanded || q ? matches.length : 8;
  matches.forEach((li, n) => li.hidden = n >= limit);
  $(".count").textContent = matches.length ? `Showing ${Math.min(limit, matches.length)} of ${matches.length}` : "No publications match your search.";
  $(".more").hidden = q !== "" || matches.length <= 8;
  $(".more").textContent = expanded ? "Show fewer" : `Show all ${matches.length}`;
}
if (papers.length) {
  all(".tabs button").forEach(b => b.onclick = () => {
    type = b.dataset.type;
    all(".tabs button").forEach(x => x.setAttribute("aria-pressed", x === b));
    filter();
  });
  $('input[type="search"]').oninput = filter;
  $(".more").onclick = () => { expanded = !expanded; filter(); };
  filter();
}

// Mobile menu
const setMenu = open => { $("nav").classList.toggle("open", open); $(".menu").setAttribute("aria-expanded", open); };
$(".menu").onclick = () => setMenu(!$("nav").classList.contains("open"));
all("nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));

// Highlight the section being read
function spy() {
  let id = "";
  all("section").forEach(x => { if (x.getBoundingClientRect().top < 140) id = x.id; });
  all("nav a").forEach(a => a.classList.toggle("active", a.hash === "#" + id));
}
addEventListener("scroll", spy, { passive: true });
