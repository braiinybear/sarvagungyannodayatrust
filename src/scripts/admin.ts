/** Shared helpers for the vanilla-JS admin pages. */

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function readError(res: Response): Promise<string> {
  const data = (await res.json().catch(() => null)) as { error?: string } | null;
  return data?.error || `Request failed (${res.status}).`;
}

/** Sends a JSON request to an admin API endpoint. Throws ApiError on failure. */
export async function apiSend(path: string, method: string, body?: unknown): Promise<any> {
  const res = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new ApiError(await readError(res), res.status);
  return res.json().catch(() => ({}));
}

/** Uploads an image file and returns its public URL. Throws ApiError on failure. */
export async function uploadFile(file: File, folder: 'gallery' | 'events'): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);

  const res = await fetch('/api/upload', { method: 'POST', body: form });
  if (!res.ok) throw new ApiError(await readError(res), res.status);
  const data = (await res.json()) as { url?: string };
  if (!data.url) throw new ApiError('Upload failed — no URL returned.', 500);
  return data.url;
}

export function setStatus(el: Element | null, message: string, state: 'ok' | 'err'): void {
  if (!el) return;
  el.textContent = message;
  el.setAttribute('data-state', state);
}

export function busy(button: Element | null, on: boolean, label = 'Working…'): void {
  if (!button) return;
  if (on) {
    button.setAttribute('disabled', '');
    button.setAttribute('data-orig-text', button.textContent || '');
    button.textContent = label;
  } else {
    button.removeAttribute('disabled');
    const original = button.getAttribute('data-orig-text');
    if (original !== null) button.textContent = original;
  }
}
