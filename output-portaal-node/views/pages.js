// Gedeelde CSS + header/footer
const CSS = `
*,*::before,*::after{box-sizing:border-box}
body{margin:0;min-height:100vh;background:#0f0f0f;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;color:#fff;display:flex;flex-direction:column}
.site-header{background:#000;border-bottom:1px solid #222;padding:1rem 2rem;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
.logo{font-size:1.5rem;font-weight:800;color:#fff;text-decoration:none;letter-spacing:-0.5px}
.logo span{color:#e8500a}
.header-sub{margin-left:1.5rem;font-size:.8rem;color:#666;text-transform:uppercase;letter-spacing:1px;padding-left:1.5rem;border-left:1px solid #333}
.header-badge{background:#e8500a;color:#fff;font-size:.7rem;font-weight:700;padding:.2rem .55rem;border-radius:5px;margin-left:.75rem;text-transform:uppercase;letter-spacing:.5px}
.header-right{display:flex;align-items:center;gap:1.25rem;font-size:.88rem}
.user-info{color:#888}.user-info strong{color:#ccc}
.btn-out{background:transparent;border:1px solid #333;color:#888;border-radius:7px;padding:.35rem .85rem;font-size:.82rem;text-decoration:none;transition:all .2s}
.btn-out:hover{border-color:#e8500a;color:#e8500a}
main{flex:1}
.wrap{display:flex;align-items:center;justify-content:center;padding:3rem 1rem;flex:1}
.card-box{background:#1a1a1a;border:1px solid #2a2a2a;border-radius:14px;padding:2.75rem 2.5rem;width:100%;max-width:440px}
.card-box h1{font-size:1.5rem;font-weight:700;margin-bottom:.4rem}
.subtitle{color:#888;font-size:.9rem;margin-bottom:2rem}
.form-label{font-size:.85rem;color:#aaa;margin-bottom:.35rem;display:block}
.form-control{background:#252525;border:1px solid #383838;color:#fff;border-radius:8px;padding:.65rem .9rem;font-size:.95rem;width:100%;transition:border-color .2s}
.form-control:focus{border-color:#e8500a;outline:none;box-shadow:0 0 0 3px rgba(232,80,10,.15)}
.form-control::placeholder{color:#555}
.mb-3{margin-bottom:1rem}.mb-4{margin-bottom:1.5rem}
.btn-main{background:#e8500a;border:none;color:#fff;border-radius:8px;padding:.7rem;font-size:.95rem;font-weight:600;width:100%;cursor:pointer;transition:background .2s}
.btn-main:hover{background:#c8420a}
.alert-err{background:rgba(220,53,69,.15);border:1px solid rgba(220,53,69,.3);color:#f8a9b0;border-radius:8px;padding:.7rem .9rem;font-size:.88rem;margin-bottom:1.25rem}
.alert-ok{background:rgba(39,174,96,.15);border:1px solid rgba(39,174,96,.35);color:#75d9a1;border-radius:8px;padding:.7rem .9rem;font-size:.88rem;margin-bottom:1.25rem}
.back-link{text-align:center;margin-top:1.5rem;font-size:.88rem;color:#666}
.back-link a{color:#e8500a;text-decoration:none}
.site-footer{background:#000;border-top:1px solid #1a1a1a;text-align:center;padding:1.25rem;font-size:.78rem;color:#444}
.site-footer a{color:#555;text-decoration:none}
`;

const head = (title) => `<!DOCTYPE html><html lang="nl"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — Output Klantportaal</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
<style>${CSS}</style></head>`;

const header = (sub = 'Klantportaal', right = '') => `
<header class="site-header">
  <div style="display:flex;align-items:center">
    <a href="https://www.output.nl" class="logo">output<span>.</span></a>
    ${sub === 'ADMIN'
      ? '<span class="header-badge">Beheer</span>'
      : `<span class="header-sub">${sub}</span>`}
  </div>
  ${right}
</header>`;

const footer = () => `<footer class="site-footer">&copy; ${new Date().getFullYear()} Output BV &mdash; <a href="https://www.output.nl">www.output.nl</a></footer>`;

const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// ── Login ────────────────────────────────────────────────────
function loginPage({ error, flash }) {
  return head('Inloggen') + `<body>
${header()}
<div class="wrap">
  <div class="card-box">
    <h1>Inloggen</h1>
    <p class="subtitle">Toegang tot uw persoonlijke prijslijsten</p>
    ${error ? `<div class="alert-err"><i class="bi bi-exclamation-circle"></i> ${esc(error)}</div>` : ''}
    ${flash ? `<div class="alert-ok"><i class="bi bi-check-circle"></i> ${esc(flash)}</div>` : ''}
    <form method="post" action="/login">
      <div class="mb-3"><label class="form-label">E-mailadres</label>
        <input type="email" name="email" class="form-control" placeholder="naam@bedrijf.nl" required autofocus></div>
      <div class="mb-4"><label class="form-label">Wachtwoord</label>
        <input type="password" name="password" class="form-control" placeholder="••••••••" required></div>
      <button type="submit" class="btn-main">Inloggen</button>
    </form>
    <p class="back-link">Nog geen account? <a href="/register">Toegang aanvragen</a></p>
  </div>
</div>
${footer()}</body></html>`;
}

// ── Register ─────────────────────────────────────────────────
function registerPage({ error, success, values }) {
  const v = values || {};
  return head('Toegang aanvragen') + `<body>
${header()}
<div class="wrap">
  <div class="card-box" style="max-width:480px">
    <h1>Toegang aanvragen</h1>
    <p class="subtitle">Na goedkeuring ontvangt u een bevestiging per e-mail.</p>
    ${success ? `
      <div style="text-align:center;padding:1rem 0">
        <i class="bi bi-check-circle" style="font-size:2.5rem;color:#27ae60;display:block;margin-bottom:1rem"></i>
        <strong>Aanvraag ontvangen!</strong><br>
        <span style="color:#888;font-size:.9rem">U ontvangt bericht zodra uw account is goedgekeurd.</span>
      </div>
      <p class="back-link"><a href="/">← Terug naar inloggen</a></p>
    ` : `
      ${error ? `<div class="alert-err"><i class="bi bi-exclamation-circle"></i> ${esc(error)}</div>` : ''}
      <form method="post" action="/register">
        <div class="mb-3"><label class="form-label">Naam *</label>
          <input type="text" name="name" class="form-control" value="${esc(v.name)}" placeholder="Jan de Vries" required autofocus></div>
        <div class="mb-3"><label class="form-label">Bedrijfsnaam <span style="color:#555;font-size:.75rem">(optioneel)</span></label>
          <input type="text" name="company" class="form-control" value="${esc(v.company)}" placeholder="Bedrijf BV"></div>
        <div class="mb-3"><label class="form-label">E-mailadres *</label>
          <input type="email" name="email" class="form-control" value="${esc(v.email)}" placeholder="naam@bedrijf.nl" required></div>
        <div class="mb-3"><label class="form-label">Wachtwoord * <span style="color:#555;font-size:.75rem">(min. 8 tekens)</span></label>
          <input type="password" name="password" class="form-control" placeholder="••••••••" required></div>
        <div class="mb-4"><label class="form-label">Herhaal wachtwoord *</label>
          <input type="password" name="password2" class="form-control" placeholder="••••••••" required></div>
        <button type="submit" class="btn-main">Aanvraag indienen</button>
      </form>
      <p class="back-link"><a href="/">← Terug naar inloggen</a></p>
    `}
  </div>
</div>
${footer()}</body></html>`;
}

// ── Dashboard ────────────────────────────────────────────────
function dashboardPage({ name, files }) {
  const grouped = {};
  for (const f of files) {
    const cat = f.category || 'Overig';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(f);
  }

  const iconFor = (ext) => ({
    pdf: 'bi-file-earmark-pdf-fill" style="color:#e74c3c',
    xlsx: 'bi-file-earmark-excel-fill" style="color:#27ae60',
    xls: 'bi-file-earmark-excel-fill" style="color:#27ae60',
    docx: 'bi-file-earmark-word-fill" style="color:#2980b9',
    doc: 'bi-file-earmark-word-fill" style="color:#2980b9',
    zip: 'bi-file-earmark-zip-fill" style="color:#f39c12',
    rar: 'bi-file-earmark-zip-fill" style="color:#f39c12',
  }[ext] || 'bi-file-earmark-fill" style="color:#95a5a6');

  let filesHtml = '';
  if (!files.length) {
    filesHtml = `<div style="text-align:center;padding:4rem 2rem;color:#555">
      <i class="bi bi-folder2-open" style="font-size:2.5rem;display:block;margin-bottom:1rem;color:#333"></i>
      Er zijn nog geen bestanden beschikbaar.</div>`;
  } else {
    for (const [cat, catFiles] of Object.entries(grouped)) {
      filesHtml += `<div style="font-size:.72rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#e8500a;margin:2rem 0 .75rem">${esc(cat)}</div>`;
      for (const f of catFiles) {
        const ext = (f.original_name.split('.').pop() || '').toLowerCase();
        const d = new Date(f.uploaded_at).toLocaleDateString('nl-NL');
        filesHtml += `
        <div style="background:#1a1a1a;border:1px solid #262626;border-radius:10px;padding:1rem 1.25rem;margin-bottom:.65rem;display:flex;align-items:center;gap:1rem">
          <div style="width:40px;height:40px;border-radius:8px;background:#252525;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.1rem">
            <i class="bi ${iconFor(ext)}"></i></div>
          <div style="flex:1;min-width:0">
            <div style="font-size:.95rem;font-weight:600;color:#eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.label || f.original_name)}</div>
            ${f.description ? `<div style="font-size:.8rem;color:#666;margin-top:.15rem">${esc(f.description)}</div>` : ''}
          </div>
          <span style="font-size:.75rem;color:#555;flex-shrink:0">${d}</span>
          <a href="/download/${f.id}" style="background:#e8500a;color:#fff;border:none;border-radius:7px;padding:.4rem 1rem;font-size:.82rem;font-weight:600;text-decoration:none;flex-shrink:0;display:flex;align-items:center;gap:.4rem">
            <i class="bi bi-download"></i> Download</a>
        </div>`;
      }
    }
  }

  const rightHtml = `<div class="header-right">
    <span class="user-info">Welkom, <strong>${esc(name)}</strong></span>
    <a href="/logout" class="btn-out"><i class="bi bi-box-arrow-right"></i> Uitloggen</a>
  </div>`;

  return head('Prijslijsten') + `
  <style>
    @media(max-width:600px){
      [style*="display:flex;align-items:center;gap:1rem"]{flex-wrap:wrap}
    }
  </style>
  <body>
${header('Klantportaal', rightHtml)}
<main style="max-width:900px;margin:0 auto;padding:2.5rem 1.5rem">
  <h1 style="font-size:1.65rem;font-weight:700;margin-bottom:.35rem">Uw prijslijsten</h1>
  <p style="color:#777;font-size:.9rem;margin-bottom:2rem">Download de meest actuele prijslijsten en productdocumentatie.</p>
  ${filesHtml}
</main>
${footer()}</body></html>`;
}

// ── Admin ────────────────────────────────────────────────────
function adminPage({ pending, customers, files, flash }) {
  const cats = [...new Set(files.map(f => f.category).filter(Boolean))];

  const tableStyle = 'width:100%;border-collapse:collapse;font-size:.88rem';
  const thStyle    = 'font-size:.72rem;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#555;padding:.5rem .75rem;border-bottom:1px solid #2a2a2a;text-align:left';
  const tdStyle    = 'padding:.7rem .75rem;border-bottom:1px solid #1f1f1f;color:#ccc;vertical-align:middle';

  const pendingRows = pending.length ? pending.map(u => `<tr>
    <td style="${tdStyle}">${esc(u.name)}</td>
    <td style="${tdStyle}">${esc(u.email)}</td>
    <td style="${tdStyle}">${esc(u.company || '—')}</td>
    <td style="${tdStyle}">${new Date(u.created_at).toLocaleDateString('nl-NL')}</td>
    <td style="${tdStyle};display:flex;gap:.5rem">
      <form method="post" action="/admin/approve" style="display:inline">
        <input type="hidden" name="user_id" value="${u.id}">
        <button style="background:#27ae60;border:none;color:#fff;border-radius:6px;padding:.3rem .75rem;font-size:.8rem;cursor:pointer"><i class="bi bi-check-lg"></i> Goedkeuren</button>
      </form>
      <form method="post" action="/admin/reject" style="display:inline" onsubmit="return confirm('Aanvraag verwijderen?')">
        <input type="hidden" name="user_id" value="${u.id}">
        <button style="background:transparent;border:1px solid #444;color:#888;border-radius:6px;padding:.3rem .75rem;font-size:.8rem;cursor:pointer"><i class="bi bi-x-lg"></i> Afwijzen</button>
      </form>
    </td></tr>`).join('') : `<tr><td colspan="5" style="${tdStyle};color:#555">Geen openstaande aanvragen.</td></tr>`;

  const customerRows = customers.length ? customers.map(u => `<tr>
    <td style="${tdStyle}">${esc(u.name)}</td>
    <td style="${tdStyle}">${esc(u.email)}</td>
    <td style="${tdStyle}">${esc(u.company || '—')}</td>
    <td style="${tdStyle}">${new Date(u.created_at).toLocaleDateString('nl-NL')}</td>
    <td style="${tdStyle}">
      <form method="post" action="/admin/reject" onsubmit="return confirm('Klant verwijderen?')">
        <input type="hidden" name="user_id" value="${u.id}">
        <button style="background:transparent;border:1px solid #444;color:#888;border-radius:6px;padding:.3rem .75rem;font-size:.8rem;cursor:pointer"><i class="bi bi-trash3"></i></button>
      </form>
    </td></tr>`).join('') : `<tr><td colspan="5" style="${tdStyle};color:#555">Nog geen goedgekeurde klanten.</td></tr>`;

  const fileRows = files.length ? files.map(f => {
    const ext = (f.original_name.split('.').pop() || '').toLowerCase();
    return `<tr>
    <td style="${tdStyle}"><span style="background:#252525;border-radius:4px;padding:.1rem .4rem;font-size:.72rem;font-weight:700;color:#888;text-transform:uppercase;margin-right:.5rem">${ext}</span>${esc(f.label || f.original_name)}</td>
    <td style="${tdStyle}">${esc(f.category || '—')}</td>
    <td style="${tdStyle}">${esc(f.description || '—')}</td>
    <td style="${tdStyle}">${new Date(f.uploaded_at).toLocaleDateString('nl-NL')}</td>
    <td style="${tdStyle}">
      <a href="/download/${f.id}" style="color:#e8500a;font-size:.82rem;text-decoration:none;margin-right:.75rem"><i class="bi bi-download"></i></a>
      <form method="post" action="/admin/delete-file" style="display:inline" onsubmit="return confirm('Bestand definitief verwijderen?')">
        <input type="hidden" name="file_id" value="${f.id}">
        <button style="background:none;border:none;color:#666;font-size:.82rem;cursor:pointer;padding:0"><i class="bi bi-trash3"></i></button>
      </form>
    </td></tr>`;
  }).join('') : `<tr><td colspan="5" style="${tdStyle};color:#555">Nog geen bestanden geüpload.</td></tr>`;

  const section = (title, badge, content) => `
  <div style="background:#1a1a1a;border:1px solid #262626;border-radius:12px;padding:1.75rem;margin-bottom:2rem">
    <div style="font-size:.72rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#e8500a;margin-bottom:1.25rem">
      ${title} ${badge ? `<span style="background:rgba(232,80,10,.2);color:#e8500a;border:1px solid rgba(232,80,10,.3);font-size:.7rem;padding:.2rem .55rem;border-radius:5px;font-weight:700">${badge}</span>` : ''}
    </div>
    ${content}
  </div>`;

  const rightHtml = `<a href="/logout" class="btn-out"><i class="bi bi-box-arrow-right"></i> Uitloggen</a>`;

  return head('Beheer') + `
  <style>
    .form-control{background:#252525;border:1px solid #383838;color:#fff;border-radius:8px;padding:.6rem .85rem;font-size:.9rem;width:100%}
    .form-control:focus{border-color:#e8500a;outline:none;box-shadow:0 0 0 3px rgba(232,80,10,.15)}
    .form-control::placeholder{color:#555}
    .drop-zone{border:2px dashed #333;border-radius:10px;padding:2rem;text-align:center;color:#555;font-size:.88rem;cursor:pointer;transition:border-color .2s,background .2s}
    .drop-zone:hover,.drop-zone.drag-over{border-color:#e8500a;background:rgba(232,80,10,.05);color:#e8500a}
    .row{display:flex;flex-wrap:wrap;gap:1rem}.col-half{flex:1;min-width:220px}.col-full{width:100%}
    table tr:hover td{background:#1f1f1f}
  </style>
  <body>
${header('ADMIN', rightHtml)}
<div style="max-width:1100px;margin:0 auto;padding:2.5rem 1.5rem">
  <h1 style="font-size:1.5rem;font-weight:700;margin-bottom:2.5rem;color:#eee">Klantportaal beheer</h1>

  ${flash?.ok  ? `<div class="alert-ok" style="margin-bottom:1.5rem"><i class="bi bi-check-circle"></i> ${esc(flash.ok)}</div>`  : ''}
  ${flash?.err ? `<div class="alert-err" style="margin-bottom:1.5rem"><i class="bi bi-exclamation-circle"></i> ${esc(flash.err)}</div>` : ''}

  ${section(`Aanvragen wachtend op goedkeuring`, pending.length || '',
    `<table style="${tableStyle}"><thead><tr>
      <th style="${thStyle}">Naam</th><th style="${thStyle}">E-mail</th><th style="${thStyle}">Bedrijf</th>
      <th style="${thStyle}">Datum</th><th style="${thStyle}">Actie</th></tr></thead>
      <tbody>${pendingRows}</tbody></table>`
  )}

  ${section(`Goedgekeurde klanten (${customers.length})`, '',
    `<table style="${tableStyle}"><thead><tr>
      <th style="${thStyle}">Naam</th><th style="${thStyle}">E-mail</th><th style="${thStyle}">Bedrijf</th>
      <th style="${thStyle}">Lid sinds</th><th style="${thStyle}"></th></tr></thead>
      <tbody>${customerRows}</tbody></table>`
  )}

  ${section('Prijslijst uploaden', '', `
    <form method="post" action="/admin/upload" enctype="multipart/form-data">
      <div class="row">
        <div class="col-half">
          <label style="font-size:.82rem;color:#aaa;margin-bottom:.3rem;display:block">Bestandsnaam / label</label>
          <input type="text" name="label" class="form-control" placeholder="bijv. Prijslijst Q3 2025">
        </div>
        <div class="col-half">
          <label style="font-size:.82rem;color:#aaa;margin-bottom:.3rem;display:block">Categorie</label>
          <input type="text" name="category" class="form-control" list="cat-list" placeholder="Prijslijsten">
          <datalist id="cat-list">
            <option value="Prijslijsten"><option value="Acties"><option value="Productdocumentatie">
            ${cats.map(c => `<option value="${esc(c)}">`).join('')}
          </datalist>
        </div>
        <div class="col-full">
          <label style="font-size:.82rem;color:#aaa;margin-bottom:.3rem;display:block">Omschrijving <span style="color:#555;font-size:.75rem">(optioneel)</span></label>
          <input type="text" name="description" class="form-control" placeholder="Korte omschrijving voor de klant">
        </div>
        <div class="col-full">
          <div class="drop-zone" id="dropZone" onclick="document.getElementById('fi').click()">
            <input type="file" id="fi" name="file" accept=".pdf,.xlsx,.xls,.docx,.doc,.zip,.rar,.csv" required style="display:none">
            <i class="bi bi-cloud-upload" style="font-size:1.75rem;display:block;margin-bottom:.5rem"></i>
            <span id="dl">Klik om een bestand te kiezen of sleep het hierheen</span>
            <div style="font-size:.75rem;color:#444;margin-top:.35rem">PDF, Excel, Word, ZIP — max 50 MB</div>
          </div>
        </div>
        <div class="col-full">
          <button type="submit" style="background:#e8500a;border:none;color:#fff;border-radius:8px;padding:.65rem 1.5rem;font-size:.9rem;font-weight:600;cursor:pointer">
            <i class="bi bi-cloud-upload"></i> Uploaden
          </button>
        </div>
      </div>
    </form>
  `)}

  ${section(`Geüploade bestanden (${files.length})`, '',
    `<table style="${tableStyle}"><thead><tr>
      <th style="${thStyle}">Bestand</th><th style="${thStyle}">Categorie</th><th style="${thStyle}">Omschrijving</th>
      <th style="${thStyle}">Datum</th><th style="${thStyle}"></th></tr></thead>
      <tbody>${fileRows}</tbody></table>`
  )}
</div>
${footer()}
<script>
const dz=document.getElementById('dropZone'),fi=document.getElementById('fi'),dl=document.getElementById('dl');
fi.addEventListener('change',()=>{if(fi.files.length)dl.textContent=fi.files[0].name});
['dragover','dragenter'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('drag-over')}));
['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('drag-over')}));
dz.addEventListener('drop',ev=>{const f=ev.dataTransfer.files;if(f.length){fi.files=f;dl.textContent=f[0].name}});
</script>
</body></html>`;
}

module.exports = { loginPage, registerPage, dashboardPage, adminPage };
