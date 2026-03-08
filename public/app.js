/* ─────────────────────────────────────────────
   GridFS Vault — Frontend Application
───────────────────────────────────────────── */

const API = '/api/files';

let allFiles = [];
let currentFilter = 'all';
let currentFileId = null;
let pendingDeleteId = null;

/* ─────────────────────────────────────────────
   DOM References
───────────────────────────────────────────── */
const uploadZone        = document.getElementById('upload-zone');
const fileInput         = document.getElementById('file-input');
const browseBtn         = document.getElementById('browse-btn');
const fileGrid          = document.getElementById('file-grid');
const emptyState        = document.getElementById('empty-state');
const searchInput       = document.getElementById('search-input');
const refreshBtn        = document.getElementById('refresh-btn');
const fileCountLabel    = document.getElementById('file-count-label');
const progressContainer = document.getElementById('upload-progress-container');
const progressBar       = document.getElementById('progress-bar');
const progressPct       = document.getElementById('progress-pct');
const progressFilename  = document.getElementById('progress-filename');

const notification      = document.getElementById('notification');
const notifMessage      = document.getElementById('notif-message');
const notifIcon         = document.getElementById('notif-icon');

// Main modal
const modalOverlay      = document.getElementById('modal-overlay');
const modalClose        = document.getElementById('modal-close');
const modalFilename     = document.getElementById('modal-filename');
const modalFilesize     = document.getElementById('modal-filesize');
const modalFileIcon     = document.getElementById('modal-file-icon');
const modalBody         = document.getElementById('modal-body');
const modalDownloadBtn  = document.getElementById('modal-download-btn');
const modalDeleteBtn    = document.getElementById('modal-delete-btn');

// Confirm modal
const confirmOverlay    = document.getElementById('confirm-overlay');
const confirmMsg        = document.getElementById('confirm-msg');
const confirmCancel     = document.getElementById('confirm-cancel');
const confirmDeleteBtn  = document.getElementById('confirm-delete');

/* ─────────────────────────────────────────────
   Utility Helpers
───────────────────────────────────────────── */
function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getFileCategory(contentType = '') {
  if (contentType.startsWith('image/')) return 'image';
  if (contentType === 'application/pdf') return 'pdf';
  if (contentType.startsWith('video/')) return 'video';
  if (contentType.startsWith('audio/')) return 'audio';
  if (contentType.includes('zip') || contentType.includes('compressed')) return 'zip';
  if (contentType.includes('text') || contentType.includes('word') || contentType.includes('document')) return 'doc';
  return 'other';
}

function getFileEmoji(category) {
  const map = { image: '🖼️', pdf: '📄', video: '🎬', audio: '🎵', zip: '🗜️', doc: '📝', other: '📁' };
  return map[category] || '📁';
}

function getFileTypeLabel(category) {
  const map = { image: 'IMAGE', pdf: 'PDF', video: 'VIDEO', audio: 'AUDIO', zip: 'ZIP', doc: 'DOC', other: 'FILE' };
  return map[category] || 'FILE';
}

function getTypeBadgeStyle(category) {
  const styles = {
    image:  'background:rgba(99,102,241,0.15);color:#818cf8;',
    pdf:    'background:rgba(239,68,68,0.15);color:#f87171;',
    video:  'background:rgba(139,92,246,0.15);color:#a78bfa;',
    audio:  'background:rgba(245,158,11,0.15);color:#fbbf24;',
    zip:    'background:rgba(107,114,128,0.15);color:#9ca3af;',
    doc:    'background:rgba(16,185,129,0.15);color:#34d399;',
    other:  'background:rgba(99,120,200,0.1);color:#64748b;',
  };
  return styles[category] || styles.other;
}

function getTypeIconSvg(category) {
  const icons = {
    image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    pdf:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    audio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    zip:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>`,
    doc:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`,
    other: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`,
  };
  return icons[category] || icons.other;
}

/* ─────────────────────────────────────────────
   Notifications
───────────────────────────────────────────── */
let notifTimer;
function showNotif(msg, type = 'info') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  notification.className = `notification show ${type}`;
  notifIcon.textContent = icons[type] || 'ℹ️';
  notifMessage.textContent = msg;
  clearTimeout(notifTimer);
  notifTimer = setTimeout(closeNotif, 5000);
}
function closeNotif() {
  notification.classList.remove('show');
}

/* ─────────────────────────────────────────────
   Upload
───────────────────────────────────────────── */
browseBtn.addEventListener('click', () => fileInput.click());
uploadZone.addEventListener('click', (e) => {
  if (e.target === browseBtn || browseBtn.contains(e.target)) return;
  fileInput.click();
});

uploadZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadZone.classList.add('drag-over');
});
uploadZone.addEventListener('dragleave', (e) => {
  if (!uploadZone.contains(e.relatedTarget)) uploadZone.classList.remove('drag-over');
});
uploadZone.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadZone.classList.remove('drag-over');
  const files = e.dataTransfer.files;
  if (files.length) processFiles(files);
});

fileInput.addEventListener('change', () => {
  if (fileInput.files.length) processFiles(fileInput.files);
});

async function processFiles(fileList) {
  for (const file of fileList) {
    await uploadFile(file);
  }
  await loadFiles();
  fileInput.value = '';
}

function uploadFile(file) {
  return new Promise((resolve) => {
    const formData = new FormData();
    formData.append('file', file);

    progressFilename.textContent = `Uploading: ${file.name}`;
    progressContainer.style.display = 'block';
    progressBar.style.width = '0%';
    progressPct.textContent = '0%';

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API}/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        progressBar.style.width = pct + '%';
        progressPct.textContent = pct + '%';
      }
    };

    xhr.onload = () => {
      progressContainer.style.display = 'none';
      let response;
      try { response = JSON.parse(xhr.responseText); } catch { response = {}; }
      if (xhr.status === 201 && response.success) {
        showNotif(`"${file.name}" uploaded successfully!`, 'success');
      } else {
        showNotif(response.message || 'Upload failed.', 'error');
      }
      resolve();
    };

    xhr.onerror = () => {
      progressContainer.style.display = 'none';
      showNotif('Network error. Could not upload file.', 'error');
      resolve();
    };

    xhr.send(formData);
  });
}

/* ─────────────────────────────────────────────
   Load & Render Files
───────────────────────────────────────────── */
async function loadFiles() {
  try {
    const res = await fetch(API);
    const data = await res.json();
    if (data.success) {
      allFiles = data.files || [];
      fileCountLabel.textContent = `${allFiles.length} file${allFiles.length !== 1 ? 's' : ''}`;
      renderFiles();
    }
  } catch {
    showNotif('Failed to load files. Is the server running?', 'error');
  }
}

function renderFiles() {
  const query = searchInput.value.toLowerCase().trim();
  const filtered = allFiles.filter((f) => {
    const name = (f.originalName || f.filename).toLowerCase();
    const cat = getFileCategory(f.contentType);
    const matchSearch = !query || name.includes(query);
    const matchFilter = currentFilter === 'all' || cat === currentFilter ||
      (currentFilter === 'document' && cat === 'doc');
    return matchSearch && matchFilter;
  });

  // Clear grid (keep empty state)
  fileGrid.innerHTML = '';

  if (filtered.length === 0) {
    fileGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
          </svg>
        </div>
        <p class="empty-title">${query ? 'No results found' : 'No files yet'}</p>
        <p class="empty-sub">${query ? `Try a different search term` : 'Upload your first file to get started'}</p>
      </div>`;
    return;
  }

  filtered.forEach((file, i) => {
    const card = createFileCard(file, i);
    fileGrid.appendChild(card);
  });
}

function createFileCard(file, index) {
  const cat = getFileCategory(file.contentType);
  const card = document.createElement('div');
  card.className = `file-card type-${cat}`;
  card.style.animationDelay = `${index * 0.05}s`;
  card.dataset.id = file.id;

  const thumbHtml = cat === 'image'
    ? `<img src="${API}/${file.id}" alt="${file.originalName}" loading="lazy" />`
    : `<div class="file-thumb-icon" style="color:${getThumbColor(cat)}">
         ${getTypeIconSvg(cat)}
         <span class="file-type-badge" style="${getTypeBadgeStyle(cat)}">${getFileTypeLabel(cat)}</span>
       </div>`;

  card.innerHTML = `
    <div class="file-card-actions">
      <button class="icon-btn download" title="Download" onclick="event.stopPropagation(); downloadFile('${file.id}', '${escapeAttr(file.originalName)}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </button>
      <button class="icon-btn delete" title="Delete" onclick="event.stopPropagation(); openConfirmDelete('${file.id}', '${escapeAttr(file.originalName)}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>
    </div>
    <div class="file-thumb">${thumbHtml}</div>
    <div class="file-info">
      <div class="file-name" title="${escapeAttr(file.originalName)}">${escapeHtml(file.originalName)}</div>
      <div class="file-meta">
        <span class="file-size">${formatBytes(file.size)}</span>
        <span class="file-date">${formatDate(file.uploadDate)}</span>
      </div>
    </div>`;

  card.addEventListener('click', () => openModal(file));
  return card;
}

function getThumbColor(cat) {
  const map = { image: '#818cf8', pdf: '#f87171', video: '#a78bfa', audio: '#fbbf24', zip: '#9ca3af', doc: '#34d399', other: '#64748b' };
  return map[cat] || '#64748b';
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escapeAttr(str) {
  return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

/* ─────────────────────────────────────────────
   File Modal
───────────────────────────────────────────── */
function openModal(file) {
  currentFileId = file.id;
  const cat = getFileCategory(file.contentType);
  const emoji = getFileEmoji(cat);

  modalFilename.textContent = file.originalName;
  modalFilesize.textContent = `${formatBytes(file.size)} · ${file.contentType}`;
  modalFileIcon.style.background = getCatBg(cat);
  modalFileIcon.style.fontSize = '1.4rem';
  modalFileIcon.textContent = emoji;

  modalDownloadBtn.href = `${API}/${file.id}`;
  modalDownloadBtn.download = file.originalName;

  // Build preview or details
  let bodyHtml = '';
  if (cat === 'image') {
    bodyHtml = `<img src="${API}/${file.id}" alt="${escapeHtml(file.originalName)}" />`;
  } else if (cat === 'video') {
    bodyHtml = `<video controls style="width:100%;border-radius:10px;"><source src="${API}/${file.id}" type="${file.contentType}">Your browser does not support video.</video>`;
  } else if (cat === 'audio') {
    bodyHtml = `<div style="padding:24px 0;text-align:center;font-size:3rem;">🎵</div><audio controls style="width:100%;"><source src="${API}/${file.id}" type="${file.contentType}">Your browser does not support audio.</audio>`;
  } else if (cat === 'pdf') {
    bodyHtml = `<iframe src="${API}/${file.id}"></iframe>`;
  } else {
    bodyHtml = buildFileDetails(file);
  }

  modalBody.innerHTML = bodyHtml;

  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function buildFileDetails(file) {
  return `<ul class="file-details-list">
    <li class="file-detail-row"><span class="label">Original Name</span><span class="value">${escapeHtml(file.originalName)}</span></li>
    <li class="file-detail-row"><span class="label">File Size</span><span class="value">${formatBytes(file.size)}</span></li>
    <li class="file-detail-row"><span class="label">Content Type</span><span class="value">${escapeHtml(file.contentType)}</span></li>
    <li class="file-detail-row"><span class="label">Upload Date</span><span class="value">${formatDate(file.uploadDate)}</span></li>
    <li class="file-detail-row"><span class="label">File ID</span><span class="value" style="font-size:0.72rem;font-family:monospace;">${file.id}</span></li>
  </ul>`;
}

function getCatBg(cat) {
  const map = { image: 'rgba(99,102,241,0.12)', pdf: 'rgba(239,68,68,0.12)', video: 'rgba(139,92,246,0.12)', audio: 'rgba(245,158,11,0.12)', zip: 'rgba(107,114,128,0.12)', doc: 'rgba(16,185,129,0.12)', other: 'rgba(99,120,200,0.1)' };
  return map[cat] || map.other;
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  modalBody.innerHTML = '';
  currentFileId = null;
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

modalDeleteBtn.addEventListener('click', () => {
  if (!currentFileId) return;
  const file = allFiles.find(f => f.id == currentFileId);
  openConfirmDelete(currentFileId, file?.originalName || 'this file');
  closeModal();
});

/* ─────────────────────────────────────────────
   Delete
───────────────────────────────────────────── */
function openConfirmDelete(id, name) {
  pendingDeleteId = id;
  confirmMsg.textContent = `Delete "${name}"? This action cannot be undone.`;
  confirmOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeConfirm() {
  confirmOverlay.classList.remove('open');
  document.body.style.overflow = '';
  pendingDeleteId = null;
}

confirmCancel.addEventListener('click', closeConfirm);
confirmOverlay.addEventListener('click', (e) => { if (e.target === confirmOverlay) closeConfirm(); });

confirmDeleteBtn.addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  try {
    const res = await fetch(`${API}/${pendingDeleteId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      showNotif(data.message, 'success');
      await loadFiles();
    } else {
      showNotif(data.message || 'Delete failed.', 'error');
    }
  } catch {
    showNotif('Network error while deleting.', 'error');
  }
  closeConfirm();
});

/* ─────────────────────────────────────────────
   Download
───────────────────────────────────────────── */
function downloadFile(id, name) {
  const a = document.createElement('a');
  a.href = `${API}/${id}`;
  a.download = name;
  a.target = '_blank';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* ─────────────────────────────────────────────
   Search & Filter
───────────────────────────────────────────── */
searchInput.addEventListener('input', renderFiles);

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderFiles();
  });
});

refreshBtn.addEventListener('click', async () => {
  refreshBtn.querySelector('svg').style.transform = 'rotate(360deg)';
  await loadFiles();
  setTimeout(() => {
    refreshBtn.querySelector('svg').style.transform = 'rotate(0deg)';
  }, 600);
});

/* ─────────────────────────────────────────────
   Keyboard shortcuts
───────────────────────────────────────────── */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeConfirm();
    closeNotif();
  }
});

/* ─────────────────────────────────────────────
   Init
───────────────────────────────────────────── */
loadFiles();
