const DATA_FILES = {
  home: 'data/home.json',
  education: 'data/education.json',
  employment: 'data/employment.json',
  projects: 'data/projects.json',
  marcus: 'data/marcus.json',
  legal: 'data/legal.json'
};

const cache = {};

// 1. Live Clock & Date (matches Marcus HUD top-left)
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('live-clock').textContent = `${hours}:${mins}`;

  const dateOpts = { weekday: 'short', day: 'numeric', month: 'short' };
  document.getElementById('live-date').textContent = now
    .toLocaleDateString('en-GB', dateOpts)
    .toUpperCase();
}
setInterval(updateClock, 1000);
updateClock();

// 2. Loading Screen Sequence
function runBootSequence() {
  const shellEl = document.getElementById('app-shell');
  let alreadyBooted = false;
  try { alreadyBooted = !!sessionStorage.getItem('jcfBooted'); } catch (e) {}
  if (alreadyBooted) {
    document.getElementById('loader-screen').classList.add('fade-out');
    shellEl.classList.remove('hidden');
    return;
  }
  const bar = document.getElementById('loader-bar');
  const percent = document.getElementById('loader-percent');
  const status = document.getElementById('loader-status');
  const loader = document.getElementById('loader-screen');
  const shell = document.getElementById('app-shell');

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 18) + 10;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      status.textContent = 'SYSTEM READY';
      setTimeout(() => {
        loader.classList.add('fade-out');
        shell.classList.remove('hidden');
        try { sessionStorage.setItem('jcfBooted', '1'); } catch (e) {}
      }, 280);
    }
    bar.style.width = `${progress}%`;
    percent.textContent = `${progress}%`;
  }, 90);
}

// 3. Fetch JSON Helper
async function loadSectionData(key) {
  if (cache[key]) return cache[key];
  const res = await fetch(DATA_FILES[key]);
  if (!res.ok) throw new Error(`Failed to load ${DATA_FILES[key]}`);
  const data = await res.json();
  cache[key] = data;
  return data;
}

// Picks the latest timeline entry whose start date has passed
function resolveStudyStatus(timeline) {
  const now = new Date();
  const current = (timeline || [])
    .filter(s => new Date(s.from) <= now)
    .sort((a, b) => new Date(a.from) - new Date(b.from))
    .pop();
  return current ? current.text : 'a student at Anglia Ruskin University';
}

// 4. Renderers
function renderHome(data) {
  const skillsHtml = (data.skills || [])
    .map(skill => skill.target
      ? `<button type="button" class="skill-chip skill-chip-link" data-lang-target="${skill.target}" title="View ${skill.label} projects">${skill.label} ↗</button>`
      : `<span class="skill-chip">${skill.label}</span>`)
    .join('');

  const linksHtml = (data.links || [])
    .map(l => `<a href="${l.url}" target="_blank" rel="noopener" class="record-link">${l.label}</a>`)
    .join('');

  return `
    <div class="home-grid">
      <section class="hud-panel">
        <div class="panel-header">
          <span>${data.panelTitle || 'ABOUT ME // PROFILE'}</span>
          <span class="panel-tag">${data.statusTag || 'VERIFIED'}</span>
        </div>
        <div class="panel-body">
          <h1 class="about-heading">${data.heading}</h1>
          <p class="about-text">${data.bio.replace('{{studyStatus}}', resolveStudyStatus(data.studyTimeline))}</p>
          <div class="skill-chips">${skillsHtml}</div>
          ${linksHtml ? `<div class="about-links">${linksHtml}</div>` : ''}
        </div>
      </section>

      <aside class="hud-panel">
        <div class="panel-header">
          <span>IDENTITY DOSSIER</span>
          <span class="panel-tag">ID-01</span>
        </div>
        <div class="panel-body">
          <div class="portrait-frame">
            <img src="${data.photo}" alt="${data.photoCaption}" class="portrait-img" />
            <div class="portrait-caption">${data.photoCaption}</div>
          </div>
        </div>
      </aside>
    </div>
  `;
}

function renderCard(item) {
  return `
    <article class="record-card">
      <div class="record-meta">
        <span class="record-badge ${item.badgeType === 'warn' ? 'warn' : ''}">${item.tag}</span>
        <span class="record-date">${item.date}</span>
      </div>
      <h3 class="record-title">${item.title}</h3>
      ${item.subtitle ? `<div class="record-subtitle">${item.subtitle}</div>` : ''}
      <p class="record-desc">${item.description}</p>
<<<<<<< HEAD
      ${item.link ? `<a href="${item.link}" ${/^https?:/.test(item.link) ? 'target="_blank" rel="noopener"' : ''} class="record-link">${item.linkLabel || 'INSPECT RECORD →'}</a>` : ''}
=======
      ${item.link ? `<a href="${item.link}" target="_blank" rel="noopener" class="record-link">${item.linkLabel || 'INSPECT RECORD →'}</a>` : ''}
>>>>>>> e49fed9f8417124854d6050c9172fd46255036ab
    </article>
  `;
}

function renderProjects(data) {
  const langs = data.languages || [];
  const total = langs.reduce((n, l) => n + l.items.length, 0);

  const jumpHtml = langs
    .map(l => `<button type="button" class="skill-chip skill-chip-link" data-lang-target="${l.id}">${l.label} (${l.items.length})</button>`)
    .join('');

  const sectionsHtml = langs.map(l => {
    const body = l.items.length
      ? `<div class="records-grid">${l.items.map(renderCard).join('')}</div>`
      : `<p class="record-desc">${l.emptyMessage || 'No repositories listed yet.'}
           ${data.githubProfile ? `<a href="${data.githubProfile}" target="_blank" rel="noopener" class="record-link" style="margin-left:8px;">GITHUB →</a>` : ''}
         </p>`;
    return `
      <section class="lang-section" id="lang-${l.id}">
        <h2 class="lang-heading">${l.label.toUpperCase()} <span class="lang-count mono">// ${l.items.length} ${l.items.length === 1 ? 'REPO' : 'REPOS'}</span></h2>
        ${body}
      </section>
    `;
  }).join('');

  return `
    <section class="hud-panel">
      <div class="panel-header">
        <span>${data.panelTitle}</span>
        <span class="panel-tag">${total} RECORDS</span>
      </div>
      <div class="panel-body">
        <div class="skill-chips lang-jump">${jumpHtml}</div>
        ${sectionsHtml}
      </div>
    </section>
  `;
}

function renderCardsSection(data, isMarcus = false) {
  const marcusBanner = isMarcus && data.systemSummary ? `
    <div class="marcus-header-banner">
      ${data.systemSummary.logo
        ? `<img src="${data.systemSummary.logo}" alt="M.A.R.C.U.S. Logo" class="marcus-emblem" />`
        : `<div class="marcus-ring">M.A.R.C.U.S.</div>`
      }
      <div>
        <h2 class="about-heading" style="margin-bottom:6px;">${data.systemSummary.title}</h2>
        <p class="record-desc">${data.systemSummary.description}</p>
      </div>
    </div>
  ` : '';

  const cardsHtml = data.items.map(renderCard).join('');

  return `
    <section class="hud-panel">
      <div class="panel-header">
        <span>${data.panelTitle}</span>
        <span class="panel-tag">${data.items.length} RECORDS</span>
      </div>
      <div class="panel-body">
        ${marcusBanner}
        <div class="records-grid">${cardsHtml}</div>
        ${data.linkedin ? `<div class="about-links"><a href="${data.linkedin}" target="_blank" rel="noopener" class="record-link">FULL HISTORY ON LINKEDIN →</a></div>` : ''}
      </div>
    </section>
  `;
}

// 5. Navigation Controller
<<<<<<< HEAD
const VALID_TABS = Object.keys(DATA_FILES);

function tabFromHash() {
  const key = decodeURIComponent(location.hash.replace('#', '')).toLowerCase();
  return VALID_TABS.includes(key) ? key : 'home';
}

async function switchTab(tabKey, scrollToId, { updateHistory = true } = {}) {
  if (updateHistory && tabFromHash() !== tabKey) {
    history.pushState(null, '', `#${tabKey}`);
  }
=======
async function switchTab(tabKey, scrollToId) {
>>>>>>> e49fed9f8417124854d6050c9172fd46255036ab
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabKey);
  });

  const viewport = document.getElementById('content-viewport');
  const ticker = document.getElementById('ticker-text');

  try {
    const data = await loadSectionData(tabKey);
    ticker.textContent = data.tickerMessage || `Loaded module: ${tabKey.toUpperCase()}`;
    viewport.innerHTML = tabKey === 'home'
      ? renderHome(data)
      : tabKey === 'projects'
        ? renderProjects(data)
        : renderCardsSection(data, tabKey === 'marcus');
    if (scrollToId) scrollToSection(scrollToId);
    else window.scrollTo({ top: 0 });
  } catch (err) {
    viewport.innerHTML = `
      <div class="hud-panel">
        <div class="panel-header"><span>SYSTEM ERROR</span><span class="panel-tag">ERR</span></div>
        <div class="panel-body"><p class="record-desc">Could not load <code>${DATA_FILES[tabKey]}</code>. Make sure you are running via a local web server or GitHub Pages.</p></div>
      </div>
    `;
  }
}

document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// 6. Jump from a language chip (About me or Projects) to that language's list
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.remove('flash');
  void el.offsetWidth; // restart animation
  el.classList.add('flash');
}

async function goToLanguage(langId) {
  const sectionId = `lang-${langId}`;
  const onProjects = document.querySelector('.nav-tab.active')?.dataset.tab === 'projects';
  if (onProjects) scrollToSection(sectionId);
  else await switchTab('projects', sectionId);
}

document.addEventListener('click', e => {
  const chip = e.target.closest('[data-lang-target]');
  if (chip) goToLanguage(chip.dataset.langTarget);
});

// Initialize
runBootSequence();
switchTab(tabFromHash(), null, { updateHistory: false });

// Back/forward buttons and manual hash edits
window.addEventListener('hashchange', () => {
  switchTab(tabFromHash(), null, { updateHistory: false });
});