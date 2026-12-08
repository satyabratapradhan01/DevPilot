/**
 * Incremental parser for the model's streamed output.
 *
 * The model replies with a short sentence, a <boltArtifact> containing
 * <boltAction type="file" filePath="..."> / <boltAction type="shell"> blocks,
 * and a short closing summary. While streaming, any of those can be cut off
 * mid-tag, so this parser tolerates partial input and marks the last action
 * as incomplete.
 *
 * parseStream(raw) -> { title, segments }
 *   segments: { kind: 'text', text }
 *           | { kind: 'action', type: 'file' | 'shell', path?, content, complete }
 */

const ACTION_CLOSE = '</boltAction>';
const ARTIFACT_CLOSE = '</boltArtifact>';

/** Drops a trailing fragment that could be the start of `tag` (e.g. "</boltAc"). */
function stripPartialClose(s, tag) {
  const lt = s.lastIndexOf('<');
  if (lt === -1) return s;
  const tail = s.slice(lt);
  return tag.startsWith(tail) ? s.slice(0, lt) : s;
}

/** Hides a half-received "<boltArtifact ..." or "<boltAction ..." opening tag in narration. */
function stripPartialOpen(s) {
  const lt = s.lastIndexOf('<');
  if (lt === -1) return s;
  const tail = s.slice(lt);
  if (tail.includes('>')) return s;
  const name = tail.match(/^<[A-Za-z]*/)[0];
  const isBoltTag =
    tail.startsWith('<boltArtifact') || tail.startsWith('<boltAction') ||
    '<boltArtifact'.startsWith(name) || '<boltAction'.startsWith(name);
  return isBoltTag ? s.slice(0, lt) : s;
}

function cleanFile(content, complete) {
  if (complete) return content.trim();
  return content.replace(/^[ \t]*\n/, '');
}

/**
 * Parses <boltAction> blocks in `body`. Returns the index just past the last
 * complete action (or body.length when the last one is still streaming).
 */
function parseActions(body, segments, artifactClosed) {
  const open = /<boltAction\s+([^>]*)>/g;
  let consumed = 0;
  let m;
  while ((m = open.exec(body))) {
    const attrs = m[1];
    const type = attrs.match(/type="([^"]*)"/)?.[1] || 'file';
    const path = attrs.match(/filePath="([^"]*)"/)?.[1];
    const start = m.index + m[0].length;
    const end = body.indexOf(ACTION_CLOSE, start);
    const complete = end !== -1;
    let content = body.slice(start, complete ? end : body.length);
    if (!complete) content = stripPartialClose(stripPartialClose(content, ACTION_CLOSE), ARTIFACT_CLOSE);
    segments.push({
      kind: 'action',
      type,
      path: path?.replace(/^\/+/, ''),
      content: type === 'file' ? cleanFile(content, complete) : content.trim(),
      complete: complete || artifactClosed,
    });
    if (!complete) return body.length;
    consumed = end + ACTION_CLOSE.length;
    open.lastIndex = consumed;
  }
  return consumed;
}

/** Narration cleanup: stray bolt tags, code fences and bare tag lines. */
function cleanText(t) {
  return t
    .replace(/<\/?bolt\w*[^>]*>/g, '')
    .replace(/<\/?(b|strong)>/gi, '**')
    .replace(/<\/?code>/gi, '`')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|em|i|ul|ol|div|span)>/gi, '\n')
    .replace(/<li>/gi, '\n- ')
    .replace(/<\/li>/gi, '')
    .replace(/^\s*```[\w-]*\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n');
}

export function parseStream(raw = '') {
  const segments = [];
  let title = null;
  let i = 0;

  const pushText = (t) => {
    const text = cleanText(t).replace(/^\s+|\s+$/g, '');
    if (text) segments.push({ kind: 'text', text });
  };

  while (i < raw.length) {
    const artifact = raw.indexOf('<boltArtifact', i);
    const bareAction = raw.indexOf('<boltAction', i);

    // Some replies skip the <boltArtifact> wrapper; treat bare actions the same way.
    if (bareAction !== -1 && (artifact === -1 || bareAction < artifact)) {
      pushText(raw.slice(i, bareAction));
      const body = raw.slice(bareAction);
      const used = parseActions(body, segments, false);
      if (used >= body.length || used === 0) {
        if (used === 0) pushText(stripPartialOpen(body));
        break;
      }
      i = bareAction + used;
      const closeTag = raw.indexOf(ARTIFACT_CLOSE, i);
      const nextAction = raw.indexOf('<boltAction', i);
      if (closeTag !== -1 && (nextAction === -1 || closeTag < nextAction)) {
        pushText(raw.slice(i, closeTag));
        i = closeTag + ARTIFACT_CLOSE.length;
      }
      continue;
    }

    if (artifact === -1) {
      pushText(stripPartialOpen(raw.slice(i)));
      break;
    }
    pushText(raw.slice(i, artifact));
    const openEnd = raw.indexOf('>', artifact);
    if (openEnd === -1) break;
    title = raw.slice(artifact, openEnd).match(/title="([^"]*)"/)?.[1] ?? title;
    const close = raw.indexOf(ARTIFACT_CLOSE, openEnd);
    const body = raw.slice(openEnd + 1, close === -1 ? raw.length : close);
    const used = parseActions(body, segments, close !== -1);
    if (close === -1) break;
    pushText(body.slice(used));
    i = close + ARTIFACT_CLOSE.length;
  }

  return { title, segments };
}

/** All file actions of a response as { path: content }. */
export function filesFrom(raw) {
  const out = {};
  for (const s of parseStream(raw).segments) {
    if (s.kind === 'action' && s.type === 'file' && s.path) out[s.path] = s.content;
  }
  return out;
}

/** All shell commands of a response, split on && and trimmed. */
export function commandsFrom(raw) {
  return parseStream(raw)
    .segments.filter((s) => s.kind === 'action' && s.type === 'shell' && s.content)
    .flatMap((s) => s.content.split(/&&|\n/))
    .map((c) => c.trim())
    .filter(Boolean);
}

/** Reads a fetch() Server-Sent Events body and calls onEvent with each parsed JSON event. */
export async function readEventStream(response, onEvent) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const block = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const data = block
        .split('\n')
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trimStart())
        .join('\n');
      if (!data) continue;
      try {
        onEvent(JSON.parse(data));
      } catch {
        /* ignore malformed event */
      }
    }
  }
}
