const DATA_FILES = {
  home: 'data/home.json',
  education: 'data/education.json',
  employment: 'data/employment.json',
  projects: 'data/projects.json',
  marcus: 'data/marcus.json'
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

// 4. Renderers
function renderHome(data) {
  const skillsHtml = (data.skills || [])
    .map(skill => `<span class="skill-chip">${skill}</span>`)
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
          <p class="about-text">${data.bio}</p>
          <div class="skill-chips">${skillsHtml}</div>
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

  const cardsHtml = data.items.map(item => `
    <article class="record-card">
      <div class="record-meta">
        <span class="record-badge ${item.badgeType === 'warn' ? 'warn' : ''}">${item.tag}</span>
        <span class="record-date">${item.date}</span>
      </div>
      <h3 class="record-title">${item.title}</h3>
      ${item.subtitle ? `<div class="record-subtitle">${item.subtitle}</div>` : ''}
      <p class="record-desc">${item.description}</p>
      ${item.link ? `<a href="${item.link}" target="_blank" rel="noopener" class="record-link">${item.linkLabel || 'INSPECT RECORD →'}</a>` : ''}
    </article>
  `).join('');

  return `
    <section class="hud-panel">
      <div class="panel-header">
        <span>${data.panelTitle}</span>
        <span class="panel-tag">${data.items.length} RECORDS</span>
      </div>
      <div class="panel-body">
        ${marcusBanner}
        <div class="records-grid">${cardsHtml}</div>
      </div>
    </section>
  `;
}

// 5. Navigation Controller
async function switchTab(tabKey) {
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
      : renderCardsSection(data, tabKey === 'marcus');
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

// Initialize
runBootSequence();
switchTab('home');