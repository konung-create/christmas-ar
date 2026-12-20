// Only this public resource enters Cache Storage. User imports stay in memory.
export const homeHash =
  "886444dcfb8dd766dac9a64dec59ec37027b4c2cb9771a226db43006f34c03c4";
const url = "./winter-home.mind?v=" + homeHash.slice(0, 16);

async function checked(response) {
  if (!response?.ok) throw Error("Home package unavailable");
  const bytes = await response.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  if (
    Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("") !==
    homeHash
  )
    throw Error("Home package checksum mismatch");
  return bytes;
}

export async function loadHome() {
  let cache;
  try {
    cache = await caches.open("christmas-ar-home-v1");
    const hit = await cache.match(url);
    if (hit) return await checked(hit);
  } catch {
    // Storage denied, evicted or corrupted. Recover over the network.
  }
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 12000);
  try {
    const bytes = await checked(
      await fetch(url, {
        signal: abort.signal,
        cache: "no-store",
      }),
    );
    if (cache) {
      try {
        await cache.put(url, new Response(bytes));
      } catch {}
    }
    return bytes;
  } finally {
    clearTimeout(timer);
  }
}
