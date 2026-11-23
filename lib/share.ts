/* Share links: the JSON is deflate-compressed into the URL *fragment* (#json=…).
 * Browsers never send the fragment to the server, so shared data stays out of server logs. */

/** Links longer than this are unreliable in some browsers and chat apps. */
export const MAX_SHARE_URL = 64_000;

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([data as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export const canShare = () => typeof CompressionStream !== 'undefined';

export async function encodeShare(text: string): Promise<string> {
  const packed = await pipe(new TextEncoder().encode(text), new CompressionStream('deflate-raw'));
  return toBase64Url(packed);
}

export async function decodeShare(fragment: string): Promise<string> {
  const bytes = await pipe(fromBase64Url(fragment), new DecompressionStream('deflate-raw'));
  return new TextDecoder().decode(bytes);
}

/** Reads `#json=…` from the current URL, if present. */
export function shareFragment(): string | null {
  const m = /^#json=([A-Za-z0-9_-]+)$/.exec(window.location.hash);
  return m ? m[1] : null;
}
