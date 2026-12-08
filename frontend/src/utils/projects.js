/**
 * Projects are saved in this browser (localStorage), so the dashboard can list
 * real work and the editor can reopen it. One small index plus one entry per project.
 */
const INDEX_KEY = 'devpilot.projects.v1';
const itemKey = (id) => `devpilot.project.v1.${id}`;
const MAX_PROJECTS = 24;

function readIndex() {
  try {
    const list = JSON.parse(localStorage.getItem(INDEX_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeIndex(list) {
  localStorage.setItem(INDEX_KEY, JSON.stringify(list));
}

export function newProjectId() {
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Newest first: [{ id, title, prompt, updatedAt, createdAt, fileCount }] */
export function listProjects() {
  return readIndex().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadProject(id) {
  try {
    return JSON.parse(localStorage.getItem(itemKey(id)) || 'null');
  } catch {
    return null;
  }
}

const thumbKey = (id) => `devpilot.thumb.v1.${id}`;

/** A small JPEG of the running app, shown on the project card. */
export function loadThumb(id) {
  try {
    return localStorage.getItem(thumbKey(id));
  } catch {
    return null;
  }
}

export function saveThumb(id, dataUrl) {
  try {
    localStorage.setItem(thumbKey(id), dataUrl);
    window.dispatchEvent(new Event('devpilot:projects'));
    return true;
  } catch {
    return false; // out of space: the card falls back to its icon
  }
}

export function deleteProject(id) {
  localStorage.removeItem(itemKey(id));
  localStorage.removeItem(thumbKey(id));
  writeIndex(readIndex().filter((p) => p.id !== id));
  window.dispatchEvent(new Event('devpilot:projects'));
}

/**
 * Saves a project. When the browser runs out of space, the oldest projects
 * are dropped until it fits.
 */
export function saveProject(project) {
  const now = Date.now();
  const meta = {
    id: project.id,
    title: project.title,
    prompt: project.prompt,
    createdAt: project.createdAt ?? now,
    updatedAt: now,
    fileCount: Object.keys(project.files || {}).length,
  };
  const body = JSON.stringify({ ...project, ...meta });

  for (let attempt = 0; attempt < MAX_PROJECTS; attempt++) {
    try {
      localStorage.setItem(itemKey(project.id), body);
      const list = [meta, ...readIndex().filter((p) => p.id !== project.id)];
      const keep = list.slice(0, MAX_PROJECTS);
      list.slice(MAX_PROJECTS).forEach((p) => {
        localStorage.removeItem(itemKey(p.id));
        localStorage.removeItem(thumbKey(p.id));
      });
      writeIndex(keep);
      window.dispatchEvent(new Event('devpilot:projects'));
      return true;
    } catch {
      const others = listProjects().filter((p) => p.id !== project.id);
      const oldest = others[others.length - 1];
      if (!oldest) return false;
      localStorage.removeItem(itemKey(oldest.id));
      localStorage.removeItem(thumbKey(oldest.id));
      writeIndex(readIndex().filter((p) => p.id !== oldest.id));
    }
  }
  return false;
}

export function timeAgo(ts) {
  const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
