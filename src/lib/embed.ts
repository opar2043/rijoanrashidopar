// Server-side only: used by the project page to decide whether to embed the live site.
/**
 * Can `url` be shown in an <iframe> on this site?
 *
 * Reads the X-Frame-Options and CSP frame-ancestors headers of the live site.
 * true: no header forbids framing. false: a header forbids it.
 * null: the check failed or timed out, so the client tries the iframe and
 * shows a fallback if the page never loads.
 * Results are cached in memory for six hours.
 */
const cache = new Map<string, { ok: boolean | null; at: number }>();
const TTL = 6 * 60 * 60 * 1000;

export const isPreviewableUrl = (url: string) =>
  /^https?:\/\//i.test(url) && !/\.(png|jpe?g|gif|webp|avif|svg|pdf)(\?.*)?$/i.test(url);

export async function canEmbed(url: string): Promise<boolean | null> {
  if (!isPreviewableUrl(url)) return false;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) return hit.ok;

  let ok: boolean | null = null;
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
      headers: { "user-agent": "Mozilla/5.0 (portfolio live preview check)" },
    });
    ok = !forbidsFraming(res.headers);
    res.body?.cancel().catch(() => {});
  } catch {
    ok = null;
  }
  cache.set(url, { ok, at: Date.now() });
  return ok;
}

function forbidsFraming(headers: Headers) {
  const xfo = headers.get("x-frame-options")?.toLowerCase() ?? "";
  if (xfo.includes("deny") || xfo.includes("sameorigin")) return true;

  const csp = headers.get("content-security-policy")?.toLowerCase() ?? "";
  const directive = csp
    .split(";")
    .map((d) => d.trim())
    .find((d) => d.startsWith("frame-ancestors"));
  if (!directive) return false;
  const sources = directive.split(/\s+/).slice(1);
  // Only a wildcard (or an explicit https:) lets an unrelated site frame the page.
  return !sources.some((s) => s === "*" || s === "https:");
}
