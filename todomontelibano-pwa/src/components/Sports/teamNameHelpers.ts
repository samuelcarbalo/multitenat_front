export function teamShortName(name?: string | null, abbreviation?: string | null): string {
  const abbr = (abbreviation || '').trim();
  if (abbr) return abbr.toUpperCase();
  const clean = (name || '').trim();
  return clean ? clean.replace(/\s+/g, '').slice(0, 3).toUpperCase() : '—';
}
