/**
 * Carries a prompt (with attachments, model and mode) from the landing page
 * through sign-up to the dashboard. Session storage survives the OAuth redirect.
 */
const KEY = 'devpilot.draft.v1';

export function saveDraft(draft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Too large for storage (big attachments): keep the text at least.
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ ...draft, attachments: [] }));
    } catch {
      /* ignore */
    }
  }
}

export function takeDraft() {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', hint: 'Fast, strong design, reads images. Default' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', hint: 'Deeper reasoning. Needs a paid Gemini key; falls back to Flash' },
  { id: 'gpt-oss-120b', label: 'GPT-OSS 120B', hint: 'Very fast via Groq, text only' },
  { id: 'auto', label: 'Smart routing', hint: 'DevPilot picks a model for each step' },
];

export const DEFAULT_MODEL = 'gemini-2.5-flash';

export const MODES = [
  { id: 'auto', label: 'Auto', hint: 'Plans, builds, tests and fixes on its own' },
  { id: 'plan', label: 'Plan', hint: 'Writes a plan for you to approve first' },
  { id: 'manual', label: 'Manual', hint: 'Builds straight away, no plan or auto-fix' },
];

const PREFS = 'devpilot.composer.v2';
export function loadPrefs() {
  try {
    return { model: DEFAULT_MODEL, mode: 'auto', ...JSON.parse(localStorage.getItem(PREFS) || '{}') };
  } catch {
    return { model: DEFAULT_MODEL, mode: 'auto' };
  }
}
export function savePrefs(p) {
  try {
    localStorage.setItem(PREFS, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/** Where to go after login/sign-up (e.g. the dashboard with the upgrade sheet open). */
export function takeAfterAuth() {
  const target = sessionStorage.getItem('devpilot.afterAuth');
  sessionStorage.removeItem('devpilot.afterAuth');
  return target && target.startsWith('/dashboard') ? target : '/dashboard';
}

/**
 * The editor is a separate, cross-origin-isolated document, so it is opened
 * with a full page load. The build request rides along in session storage.
 */
const LAUNCH = 'devpilot.launch.v1';
export function openEditor(launch) {
  if (launch) {
    try {
      sessionStorage.setItem(LAUNCH, JSON.stringify(launch));
    } catch {
      sessionStorage.setItem(LAUNCH, JSON.stringify({ ...launch, attachments: [] }));
    }
  }
  window.location.assign('/editor');
}
/** Read without removing (StrictMode runs initialisers twice); call clearLaunch once used. */
export function peekLaunch() {
  try {
    return JSON.parse(sessionStorage.getItem(LAUNCH) || 'null');
  } catch {
    return null;
  }
}
export const clearLaunch = () => sessionStorage.removeItem(LAUNCH);
