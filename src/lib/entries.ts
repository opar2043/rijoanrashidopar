export type NamedLink = {
    name: string
    url: string
}

/**
 * Splits a textarea value into individual entries.
 * Accepts one entry per line, or multiple entries separated by dots (".").
 */
export function splitEntries(raw: string | string[] | null | undefined): string[] {
    const source = Array.isArray(raw) ? raw.join("\n") : raw || ""

    return source
        .split(/\r?\n|\./)
        .map((entry) => entry.replace(/\s+/g, " ").trim())
        .filter(Boolean)
}

/**
 * Parses a textarea value into bullet points, tolerating values already stored as an array.
 */
export function toList(raw: string | string[] | null | undefined): string[] {
    if (Array.isArray(raw)) return raw.map((item) => String(item).trim()).filter(Boolean)
    return splitEntries(raw)
}

/**
 * Parses "Name | url" lines into links. Lines without a separator fall back to the url as the name.
 */
export function parseLinks(raw: string | NamedLink[] | null | undefined): NamedLink[] {
    if (Array.isArray(raw)) {
        return raw
            .map((link) => ({
                name: (link?.name || "").trim(),
                url: (link?.url || "").trim(),
            }))
            .filter((link) => link.url)
    }

    return splitEntries(raw)
        .map((entry) => {
            const [maybeName, maybeUrl] = entry.split("|").map((part) => part.trim())
            const url = maybeUrl || maybeName
            return { name: maybeUrl ? maybeName : deriveNameFromUrl(url), url }
        })
        .filter((link) => link.url)
}

/**
 * Derives a readable label from a url (e.g. https://github.com/user/my-shop -> my-shop).
 */
export function deriveNameFromUrl(url: string): string {
    if (!url) return ""

    const withoutProtocol = url.replace(/^https?:\/\//, "").replace(/^www\./, "")
    const withoutQuery = withoutProtocol.split(/[/?#]/).filter(Boolean).pop() || withoutProtocol
    const slug = withoutQuery.replace(/\.[a-z0-9]+$/i, "")

    return slug
        .replace(/[-_]+/g, " ")
        .trim()
}

/**
 * Normalizes a url so links without a protocol still open correctly.
 */
export function normalizeUrl(url: string): string {
    if (!url) return ""
    return /^https?:\/\//i.test(url) ? url : `https://${url}`
}