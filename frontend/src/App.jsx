import { useEffect, useRef, useState } from 'react';
import { getWeather, getWeatherByCoords, searchCities } from './api';
import Icon from './icons.jsx';

const METRICS = {
  temp: { label: 'Temperature', fmt: (v, u) => `${u === 'c' ? Math.round(v) : Math.round(v * 9 / 5 + 32)}°`, val: (v, u) => (u === 'c' ? v : v * 9 / 5 + 32) },
  precip: { label: 'Rain chance', fmt: v => `${Math.round(v)}%`, val: v => v },
  humidity: { label: 'Humidity', fmt: v => `${Math.round(v)}%`, val: v => v },
  wind: { label: 'Wind', fmt: (v, u) => (u === 'c' ? `${Math.round(v)} km/h` : `${Math.round(v * 0.621)} mph`), val: (v, u) => (u === 'c' ? v : v * 0.621) },
};
const T = (v, u) => (v == null ? '–' : METRICS.temp.fmt(v, u));

function SearchBar({ onPick, onLocate }) {
  const [q, setQ] = useState(''), [list, setList] = useState([]), timer = useRef();
  const change = v => {
    setQ(v); clearTimeout(timer.current);
    if (v.trim().length < 2) return setList([]);
    timer.current = setTimeout(() => searchCities(v.trim()).then(setList).catch(() => setList([])), 300);
  };
  const pick = name => { setQ(name.split(',')[0]); setList([]); onPick(name); };
  return (
    <div className="bar">
      <div className="brand">Weather</div>
      <div className="search">
        <input value={q} onChange={e => change(e.target.value)} placeholder="Search for a city" aria-label="Search for a city"
          onKeyDown={e => e.key === 'Enter' && q.trim() && pick(q.trim())} />
        {list.length > 0 && <ul className="sugg">{list.map((r, i) => {
          const full = [r.name, r.admin1, r.country].filter(Boolean).join(', ');
          return <li key={i}><button onClick={() => pick(full)}>{r.name} <small>{[r.admin1, r.country].filter(Boolean).join(', ')}</small></button></li>;
        })}</ul>}
      </div>
      <button className="btn" onClick={onLocate}>Use my location</button>
    </div>
  );
}

function Current({ d, unit }) {
  const c = d.current;
  return (
    <section className="hero">
      <div><h1>{d.location}</h1><p className="when">{d.updated}</p>
        <div className="temp">{c.temp == null ? '–' : METRICS.temp.fmt(c.temp, unit).slice(0, -1)}<sup>°{unit.toUpperCase()}</sup></div>
        <div className="cond">{c.condition}</div></div>
      <Icon condition={c.condition} size={140} />
      <dl className="facts">
        {c.precip != null && <div><dt>Rain chance</dt><dd>{c.precip}%</dd></div>}
        {c.humidity != null && <div><dt>Humidity</dt><dd>{c.humidity}%</dd></div>}
        {c.wind != null && <div><dt>Wind</dt><dd>{METRICS.wind.fmt(c.wind, unit)}</dd></div>}
        {d.daily[0] && <div><dt>Today’s range</dt><dd>{T(d.daily[0].low, unit)} / {T(d.daily[0].high, unit)}</dd></div>}
      </dl>
    </section>
  );
}

function Daily({ days, unit }) {
  const lows = days.map(d => d.low ?? d.high), highs = days.map(d => d.high ?? d.low);
  const lo = Math.min(...lows), span = Math.max(...highs) - lo || 1;
  return (
    <section className="panel"><h2>Daily forecast</h2>
      {days.map((d, i) => (
        <div className="day" key={i}><span>{i === 0 ? 'Today' : d.day}</span><Icon condition={d.condition} />
          <div><div className="range"><span>{T(d.low, unit)}</span>
            <div className="track"><div className="fill" style={{ left: `${((d.low ?? d.high) - lo) / span * 100}%`, width: `${Math.max(((d.high ?? d.low) - (d.low ?? d.high)) / span * 100, 6)}%` }} /></div>
            <span>{T(d.high, unit)}</span></div><small className="muted">{d.condition}</small></div></div>
      ))}
    </section>
  );
}

function Hourly({ hours, unit }) {
  const [m, setM] = useState('temp');
  const avail = Object.keys(METRICS).filter(k => hours.some(h => h[k] != null));
  const key = avail.includes(m) ? m : avail[0], M = METRICS[key];
  const rows = hours.filter(h => h[key] != null), vals = rows.map(h => M.val(h[key], unit));
  const lo = Math.min(...vals), span = Math.max(...vals) - lo || 1;
  const pts = vals.map((v, i) => `${i / Math.max(vals.length - 1, 1) * 600},${110 - (v - lo) / span * 90}`);
  return (
    <section className="panel"><h2>Hourly</h2>
      <div className="tabs" role="tablist">{avail.map(k => <button key={k} role="tab" aria-selected={k === key} onClick={() => setM(k)}>{METRICS[k].label}</button>)}</div>
      <svg className="chart" viewBox="0 0 600 120" preserveAspectRatio="none" role="img" aria-label={`${M.label} by hour`}>
        <polygon points={`0,120 ${pts.join(' ')} 600,120`} fill="var(--rain)" opacity=".14" />
        <polyline points={pts.join(' ')} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="hours">{rows.map((h, i) => <div key={i}><small className="muted">{h.time}</small><b>{M.fmt(h[key], unit)}</b></div>)}</div>
    </section>
  );
}

export default function App() {
  const [unit, setUnit] = useState('c'), [data, setData] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const run = async fn => {
    setBusy(true); setErr('');
    try { setData(await fn()); }
    catch (e) { setData(null); setErr(e.message === 'City not found' ? 'We couldn’t find weather for that place. Check the spelling and try again.' : e.message); }
    setBusy(false);
  };
  const locate = () => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition(p => run(() => getWeatherByCoords(p.coords.latitude.toFixed(3), p.coords.longitude.toFixed(3))),
        () => setErr('Location access was blocked. Allow it in your browser settings, or search for a city.'))
    : setErr('Your browser doesn’t support location. Search for a city instead.');
  useEffect(() => { run(() => getWeather('Mumbai')); }, []);
  return (
    <div className="wrap">
      <SearchBar onPick={name => run(() => getWeather(name))} onLocate={locate} />
      <div className="seg" role="group" aria-label="Temperature unit">
        {['c', 'f'].map(u => <button key={u} aria-pressed={unit === u} onClick={() => setUnit(u)}>°{u.toUpperCase()}</button>)}
      </div>
      {err && <div className="note" role="alert">{err}</div>}
      {busy && <p className="muted" role="status">Loading weather…</p>}
      {data && !busy && <>
        <Current d={data} unit={unit} />
        <div className="grid">
          {data.daily.length > 0 && <Daily days={data.daily} unit={unit} />}
          {data.hourly.length > 0 && <Hourly hours={data.hourly} unit={unit} />}
        </div>
      </>}
    </div>
  );
}
