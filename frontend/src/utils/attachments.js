/**
 * Turns picked, dropped or pasted files into prompt attachments.
 *  - Images are downscaled (max 1600px) so they upload fast and fit the model.
 *  - PDFs are sent as-is for the model to read.
 *  - Text and code files are read as text and inlined into the prompt.
 */

export const MAX_FILES = 6;
const MAX_BYTES = 12 * 1024 * 1024;
const MAX_TEXT = 200 * 1024;
const IMAGE = /^image\/(png|jpeg|webp|gif)$/;
const TEXT_EXT = /\.(txt|md|markdown|json|csv|tsv|js|jsx|ts|tsx|mjs|cjs|html|css|scss|svg|xml|yml|yaml|toml|py|sql|env\.example)$/i;

export const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,application/pdf,.txt,.md,.json,.csv,.js,.jsx,.ts,.tsx,.html,.css,.svg,.yml,.yaml,.py,.sql';

const uid = () => Math.random().toString(36).slice(2, 10);

const readAs = (file, how) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r[how](file);
  });

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function scaled(img, max, type, quality) {
  const ratio = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * ratio);
  canvas.height = Math.round(img.naturalHeight * ratio);
  const ctx = canvas.getContext('2d');
  if (type === 'image/jpeg') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(type, quality);
}

const b64 = (dataUrl) => dataUrl.slice(dataUrl.indexOf(',') + 1);

/** Returns { items, errors } where errors are human-readable messages. */
export async function readFiles(fileList, already = 0) {
  const items = [];
  const errors = [];
  for (const file of Array.from(fileList)) {
    if (already + items.length >= MAX_FILES) {
      errors.push(`You can attach up to ${MAX_FILES} files.`);
      break;
    }
    if (file.size > MAX_BYTES) {
      errors.push(`${file.name} is larger than 12 MB.`);
      continue;
    }
    try {
      if (IMAGE.test(file.type)) {
        const img = await loadImage(await readAs(file, 'readAsDataURL'));
        const keepPng = file.type === 'image/png' && file.size < 1.5 * 1024 * 1024;
        const mimeType = keepPng ? 'image/png' : 'image/jpeg';
        const full = await scaled(img, 1600, mimeType, 0.88);
        items.push({
          id: uid(),
          kind: 'image',
          name: file.name || 'pasted-image.png',
          mimeType,
          size: Math.round((b64(full).length * 3) / 4),
          data: b64(full),
          thumb: await scaled(img, 240, 'image/jpeg', 0.8),
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      } else if (file.type === 'application/pdf') {
        items.push({ id: uid(), kind: 'pdf', name: file.name, mimeType: 'application/pdf', size: file.size, data: b64(await readAs(file, 'readAsDataURL')) });
      } else if (file.type.startsWith('text/') || TEXT_EXT.test(file.name) || file.type === 'application/json') {
        const text = await readAs(file, 'readAsText');
        items.push({ id: uid(), kind: 'text', name: file.name, mimeType: file.type || 'text/plain', size: file.size, text: text.slice(0, MAX_TEXT) });
      } else {
        errors.push(`${file.name}: use an image, a PDF or a text/code file.`);
      }
    } catch {
      errors.push(`Could not read ${file.name}.`);
    }
  }
  return { items, errors };
}

/** Text files go into the prompt itself; the rest travel as attachments. */
export function composeMessage(text, attachments = []) {
  const inline = attachments
    .filter((a) => a.kind === 'text')
    .map((a) => `<attached_file name="${a.name}">\n${a.text}\n</attached_file>`)
    .join('\n\n');
  return {
    content: inline ? `${text}\n\n${inline}` : text,
    files: attachments.filter((a) => a.kind !== 'text'),
  };
}

export const prettySize = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
