const BLOCKED_TAGS_WITH_CONTENT_RE =
  /<\s*(script|iframe|object|embed|style|applet|meta|base|form)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const BLOCKED_SELF_CLOSING_TAGS_RE =
  /<\s*\/?\s*(script|iframe|object|embed|style|applet|meta|base|link|form|input|button|textarea|select)\b[^>]*\/?>/gi;
const EVENT_HANDLER_ATTR_RE =
  /\s+on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_URI_ATTR_RE =
  /\s+(href|src|xlink:href|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"]*"|'\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^']*'|(?:\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^\s>]+))/gi;

export function sanitizeRichHtml(rawHtml: string | null | undefined): string {
  if (!rawHtml) return '';
  let cleaned = String(rawHtml);
  let previous = '';
  while (cleaned !== previous) {
    previous = cleaned;
    cleaned = cleaned
      .replace(BLOCKED_TAGS_WITH_CONTENT_RE, '')
      .replace(BLOCKED_SELF_CLOSING_TAGS_RE, '')
      .replace(EVENT_HANDLER_ATTR_RE, '')
      .replace(DANGEROUS_URI_ATTR_RE, '');
  }
  return cleaned;
}
