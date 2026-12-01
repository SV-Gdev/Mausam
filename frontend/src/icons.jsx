const CLOUD = <path d="M14 34h20a8 8 0 0 0 0-16 11 11 0 0 0-21 3A6.5 6.5 0 0 0 14 34z" fill="var(--cloud)" />;
export function kind(t = '') {
  t = t.toLowerCase();
  if (/thunder|storm/.test(t)) return 'storm';
  if (/snow|sleet|flurr|ice/.test(t)) return 'snow';
  if (/rain|shower|drizzle/.test(t)) return 'rain';
  if (/fog|mist|haze|smoke/.test(t)) return 'fog';
  if (/partly|mostly sunny|scattered|few clouds/.test(t)) return 'partly';
  if (/cloud|overcast/.test(t)) return 'cloud';
  return 'clear';
}
export default function Icon({ condition, size = 32 }) {
  const k = kind(condition), up = <g transform="translate(0 -5)">{CLOUD}</g>;
  const body = {
    clear: <><circle cx="24" cy="24" r="9" fill="var(--sun)" />{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1="24" y1="11" x2="24" y2="7" stroke="var(--sun)" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 24 24)`} />)}</>,
    partly: <><circle cx="30" cy="16" r="7" fill="var(--sun)" /><g transform="translate(0 2)">{CLOUD}</g></>,
    cloud: <g transform="translate(0 4)">{CLOUD}</g>,
    fog: <>{up}<g stroke="var(--cloud)" strokeWidth="3" strokeLinecap="round"><line x1="12" y1="34" x2="36" y2="34" /><line x1="16" y1="40" x2="40" y2="40" /></g></>,
    rain: <>{up}<g stroke="var(--rain)" strokeWidth="3" strokeLinecap="round"><line x1="16" y1="35" x2="13" y2="42" /><line x1="25" y1="35" x2="22" y2="42" /><line x1="34" y1="35" x2="31" y2="42" /></g></>,
    snow: <>{up}<g fill="var(--cloud)"><circle cx="15" cy="38" r="2.5" /><circle cx="24" cy="42" r="2.5" /><circle cx="33" cy="38" r="2.5" /></g></>,
    storm: <>{up}<polygon points="26,30 18,41 24,41 21,48 31,36 25,36" fill="var(--sun)" /></>,
  }[k];
  return <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={condition || 'Weather'}>{body}</svg>;
}
