import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "motion/react";

const DAYS = ["Friday", "Saturday", "Sunday"];
const STAGES = ["Dunes", "Pier", "Cove"];
const SETS = [
  ["Friday", "Kelp Static", "Dunes", "16:00", "17:00", "Surf rock"],
  ["Friday", "The Saltmarsh Choir", "Cove", "16:30", "17:30", "Folk"],
  ["Friday", "Low Orbit Picnic", "Pier", "17:30", "18:30", "Synth pop"],
  ["Friday", "Glass Harbour", "Dunes", "18:00", "19:15", "Indie"],
  ["Friday", "Neon Limpets", "Pier", "19:30", "20:45", "Dance"],
  ["Friday", "Sea Fret", "Cove", "20:00", "21:00", "Ambient"],
  ["Friday", "Wavebreak Radio", "Dunes", "21:30", "23:00", "Headliner"],
  ["Saturday", "Sundial Kids", "Cove", "15:00", "16:00", "Garage"],
  ["Saturday", "Mothlight", "Dunes", "16:30", "17:30", "Dream pop"],
  ["Saturday", "Pier Pressure", "Pier", "17:00", "18:00", "Punk"],
  ["Saturday", "The Driftwood Set", "Cove", "18:30", "19:30", "Soul"],
  ["Saturday", "Tidepool Disco", "Pier", "19:00", "20:30", "Disco"],
  ["Saturday", "Bright Shoal", "Dunes", "21:00", "22:45", "Headliner"],
  ["Sunday", "Late Ferry", "Pier", "14:30", "15:30", "Country"],
  ["Sunday", "Anchor & Ache", "Dunes", "16:00", "17:00", "Rock"],
  ["Sunday", "Gullscream", "Cove", "16:30", "17:30", "Noise pop"],
  ["Sunday", "Paper Lighthouse", "Pier", "18:00", "19:00", "Indie folk"],
  ["Sunday", "Undertow Brass", "Cove", "19:30", "20:30", "Brass band"],
  ["Sunday", "Moon Jellies", "Dunes", "20:30", "22:30", "Headliner"],
].map(([day, name, stage, start, end, genre], i) => ({ id: i, day, name, stage, start, end, genre }));

const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const overlaps = (a, b) => a.day === b.day && mins(a.start) < mins(b.end) && mins(b.start) < mins(a.end);

function nextFestival() {
  const now = new Date();
  let d = new Date(now.getFullYear(), 6, 17, 14, 0, 0);
  if (d <= now) d = new Date(now.getFullYear() + 1, 6, 17, 14, 0, 0);
  return d;
}

function Digit({ v }) {
  return (
    <span className="dg">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={v} initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>{v}</motion.span>
      </AnimatePresence>
    </span>
  );
}

function Countdown() {
  const target = useMemo(nextFestival, []);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.floor((target - now) / 1000));
  const parts = [["days", Math.floor(s / 86400)], ["hours", Math.floor(s / 3600) % 24], ["mins", Math.floor(s / 60) % 60], ["secs", s % 60]];
  return (
    <div className="count" aria-label={`Gates open ${target.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`}>
      {parts.map(([l, v]) => (
        <div key={l} className="cell" aria-hidden="true">
          <div className="num">{String(v).padStart(l === "days" ? 3 : 2, "0").split("").map((c, i) => <Digit key={i} v={c} />)}</div>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}

function Sun({ reduced }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, 220]);
  const fill = useTransform(scrollY, [0, 700], ["#ffd23f", "#ff4f7b"]);
  return (
    <svg className="sun" viewBox="0 0 400 260" aria-hidden="true">
      <defs><clipPath id="sea"><rect x="0" y="0" width="400" height="180" /></clipPath></defs>
      <g clipPath="url(#sea)">
        <motion.g style={reduced ? {} : { y }}>
          <motion.circle cx="200" cy="140" r="120" style={{ fill: reduced ? "#ffd23f" : fill }} />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="60" y={150 + i * 18} width="280" height={4 + i * 1.5} fill="#f45d8a" />)}
        </motion.g>
      </g>
      {[0, 1, 2, 3].map((i) => (
        <motion.path key={i} d={`M0 ${190 + i * 18} q 25 -10 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0`} fill="none" stroke="#1b0d1a" strokeWidth="5" strokeLinecap="round"
          animate={reduced ? {} : { x: [0, -50] }} transition={{ duration: 2 + i * 0.6, repeat: Infinity, ease: "linear" }} />
      ))}
    </svg>
  );
}

function Eq({ reduced }) {
  return (
    <div className="eq" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => (
        <motion.i key={i} animate={reduced ? { scaleY: 0.5 } : { scaleY: [0.2, 1, 0.4, 0.8, 0.3] }} transition={{ duration: 1.2 + (i % 5) * 0.2, repeat: Infinity, delay: (i % 7) * 0.1, ease: "easeInOut" }} />
      ))}
    </div>
  );
}

function Lineup({ picked, toggle }) {
  const [day, setDay] = useState(DAYS[0]);
  const list = SETS.filter((s) => s.day === day);
  return (
    <section className="band lineup" id="lineup">
      <div className="wrap">
        <h2>The lineup</h2>
        <p>Star the sets you want. Your picks build the timetable below.</p>
        <div className="days" role="tablist">
          {DAYS.map((d) => (
            <button key={d} role="tab" aria-selected={day === d} className={day === d ? "on" : ""} onClick={() => setDay(d)}>
              {day === d && <motion.span layoutId="dayblob" className="blob" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <span className="dl">{d}</span>
            </button>
          ))}
        </div>
        <motion.ul key={day} className="acts" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.05 } } }}>
          {list.map((s) => {
            const on = picked.includes(s.id);
            return (
              <motion.li key={s.id} variants={{ h: { opacity: 0, y: 24 }, s: { opacity: 1, y: 0 } }} className={"act" + (s.genre === "Headliner" ? " head" : "")}>
                <div>
                  <p className="act-name">{s.name}</p>
                  <p className="act-meta">{s.stage} stage · {s.start}–{s.end} · {s.genre}</p>
                </div>
                <motion.button className={"star" + (on ? " on" : "")} onClick={() => toggle(s.id)} aria-pressed={on} aria-label={(on ? "Remove " : "Add ") + s.name} whileTap={{ scale: 0.8, rotate: -20 }}>
                  <svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8z" /></svg>
                </motion.button>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}

function Timetable({ picked, toggle }) {
  const [day, setDay] = useState(DAYS[0]);
  const start = 14 * 60, end = 23.5 * 60, span = end - start;
  const mine = SETS.filter((s) => picked.includes(s.id));
  const clashes = new Set();
  mine.forEach((a) => mine.forEach((b) => { if (a.id !== b.id && overlaps(a, b)) { clashes.add(a.id); clashes.add(b.id); } }));
  const dayClash = mine.filter((s) => s.day === day && clashes.has(s.id));
  return (
    <section className="band plan" id="plan">
      <div className="wrap">
        <h2>Your weekend</h2>
        <div className="plan-top">
          <div className="days small" role="tablist">
            {DAYS.map((d) => <button key={d} role="tab" aria-selected={day === d} className={day === d ? "on" : ""} onClick={() => setDay(d)}><span className="dl">{d}</span></button>)}
          </div>
          <p className="picked">{mine.length ? `${mine.length} sets starred` : "Star some sets in the lineup to fill this in."}</p>
        </div>
        <AnimatePresence>
          {dayClash.length > 0 && (
            <motion.p className="clash" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} role="status">
              Clash on {day}: {dayClash.map((s) => s.name).join(" and ")} overlap. Pick one, or plan a sprint between stages.
            </motion.p>
          )}
        </AnimatePresence>
        <div className="tt">
          <div className="tt-hours" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} style={{ top: `${(i * 60 / span) * 100}%` }}>{14 + i}:00</span>)}</div>
          {STAGES.map((st) => (
            <div key={st} className="tt-col">
              <p className="tt-head">{st}</p>
              <div className="tt-body">
                {SETS.filter((s) => s.day === day && s.stage === st).map((s) => {
                  const on = picked.includes(s.id);
                  return (
                    <motion.button key={s.id} layout className={"blk" + (on ? " on" : "") + (clashes.has(s.id) ? " bad" : "")} onClick={() => toggle(s.id)} aria-pressed={on}
                      style={{ top: `${((mins(s.start) - start) / span) * 100}%`, height: `${((mins(s.end) - mins(s.start)) / span) * 100}%` }}>
                      <b>{s.name}</b><span>{s.start}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const reduced = useReducedMotion();
  const [picked, setPicked] = useState(() => { try { return JSON.parse(localStorage.getItem("lowtide-picks") || "[]"); } catch { return []; } });
  useEffect(() => { try { localStorage.setItem("lowtide-picks", JSON.stringify(picked)); } catch { /* storage unavailable */ } }, [picked]);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <>
      <header className="nav">
        <a href="#top" className="logo">Lowtide</a>
        <nav><a href="#lineup">Lineup</a><a href="#plan">My weekend</a><a href="#info">Info</a></nav>
      </header>
      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <motion.h1 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 120 }}>Lowtide<br />Festival</motion.h1>
              <p className="lead">Three days of music on a beach that disappears at high tide. 17 to 19 July, three stages, one very long sunset.</p>
              <Countdown />
            </div>
            <Sun reduced={reduced} />
          </div>
        </section>
        <Eq reduced={reduced} />
        <Lineup picked={picked} toggle={toggle} />
        <Timetable picked={picked} toggle={toggle} />
        <section className="band info" id="info">
          <div className="wrap cards">
            {[["Getting there", "Shuttle buses run from the station every 15 minutes, and there's bike parking behind the Dunes stage."], ["Camping", "Quiet camping on the headland, party camping by the car park. Bring tent pegs that work in sand."], ["The tide", "The Cove stage closes for an hour each evening while the sea comes in. It is part of the show."]].map(([t, d]) => (
              <motion.article key={t} className="info-card" whileHover={{ rotate: -1.5, y: -6 }}><h3>{t}</h3><p>{d}</p></motion.article>
            ))}
          </div>
        </section>
      </main>
      <footer className="foot"><div className="wrap">Lowtide Festival and every act listed are invented for this demo.</div></footer>
    </>
  );
}
