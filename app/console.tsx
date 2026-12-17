"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Building2,
  Cable,
  ChevronDown,
  Clock3,
  Layers,
  Maximize,
  Minimize,
  Monitor,
  Network,
  Pause,
  Play,
  Route,
  ShieldCheck,
  SquareTerminal,
  Radio,
  RotateCcw,
  ArrowUpRight,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { Artwork, Glyph } from "./art";
import {
  clock,
  defaults,
  devices,
  links,
  wan,
  packet,
  nodes,
  protocols,
  hues,
  sites,
  type Device,
  type Packet,
} from "./network";
import { MapView } from "./map";
import { Button } from "./ui/button";
import { Details } from "./details";
const nav = [
  { name: "Topology", href: "/", icon: Network },
  { name: "Devices", href: "/devices", icon: Monitor },
  { name: "Routing", href: "/routing", icon: Route },
  { name: "Security", href: "/security", icon: ShieldCheck },
  { name: "Terminal", href: "/terminal", icon: SquareTerminal },
];
const initial = Array.from({ length: 45 }, (_, i) =>
  packet(i, defaults),
).reverse();
function Log({
  rows,
  full,
  select,
}: {
  rows: Packet[];
  full: boolean;
  select: (p: Packet) => void;
}) {
  return (
    <section className="panel log">
      <div className="heading">
        <h2>
          <Radio />
          Packet activity
        </h2>
        {!full && (
          <Link href="/traffic">
            View all <ArrowUpRight />
          </Link>
        )}
      </div>
      <div className="overflow-auto">
        <div className="rows">
          {rows.slice(0, full ? 60 : 5).map((p) => (
            <button key={p.index} className="event" onClick={() => select(p)}>
              <time>{clock(p.start)}</time>
              <em style={{ color: hues[protocols.indexOf(p.proto)] }}>
                {p.proto}
              </em>
              <span>{nodes[p.from].name}</span>
              <ArrowRight />
              <span>{nodes[p.to].name}</span>
              <small className={p.denied ? "bad" : ""}>
                {p.denied ? "Denied" : p.delay + " ms"}
              </small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Chart({ rows }: { rows: Packet[] }) {
  const points = rows
    .slice(0, 43)
    .reverse()
    .map((p) => (p.denied ? 0 : (p.bytes * 8) / 1400));
  const vals = points.map(
    (_, i) =>
      points.slice(Math.max(0, i - 2), i + 1).reduce((x, y) => x + y, 0) /
      Math.min(3, i + 1),
  );
  const path = vals
    .map((v, i) => (i ? "L" : "M") + i * 10 + " " + (114 - v * 6))
    .join(" ");
  return (
    <section className="panel chart">
      <div className="heading">
        <h2>
          <Activity />
          Network traffic
        </h2>
        <span>Last 60s</span>
      </div>
      <div className="metric">
        {vals.at(-1)?.toFixed(1)} <small>kbps</small>
      </div>
      <svg
        viewBox="0 0 420 120"
        preserveAspectRatio="none"
        role="img"
        aria-label="Simulated throughput over the last minute"
      >
        <defs>
          <linearGradient id="area" x2="0" y2="1">
            <stop stopColor="#30e4bf" stopOpacity=".36" />
            <stop offset="1" stopColor="#30e4bf" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[24, 54, 84, 114].map((y) => (
          <path
            key={y}
            d={"M0 " + y + "h420"}
            stroke="#2b3950"
            strokeDasharray="4 4"
          />
        ))}
        <path d={path + " L420 120 H0Z"} fill="url(#area)" />
        <path d={path} stroke="#39dbba" strokeWidth="2.2" fill="none" />
      </svg>
      <div className="flex justify-between">
        {["60s", "45s", "30s", "15s", "Now"].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </section>
  );
}

export default function Console() {
  const url = usePathname();
  const [speed, setSpeed] = useState(1),
    [paused, pause] = useState(false),
    [large, expand] = useState(false);
  const [settings, configure] = useState(defaults);
  const [time, tick] = useState(62),
    [rows, setRows] = useState(initial);
  const [selected, pick] = useState<Device | null>(null),
    [entry, select] = useState<Packet | null>(null);
  const running = paused ? 0 : speed;
  const timer = useRef(62);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useCallback(() => {
    pick(null);
    select(null);
  }, []);
  useEffect(() => {
    if (selected || entry) dialog.current?.showModal();
  }, [selected, entry]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !dialog.current?.open) expand(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  useEffect(() => {
    if (!running) return;
    let stamp = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      timer.current += (Math.min(400, now - stamp) * running) / 1000;
      stamp = now;
      const index = Math.floor(timer.current / 1.4);
      tick(timer.current);
      setRows((old) =>
        old[0].index >= index
          ? old
          : [packet(index, settings), ...old.slice(0, 59)],
      );
    }, 200);
    return () => clearInterval(id);
  }, [running, settings]);
  const full = url === "/traffic";
  const home = url === "/";
  const last = rows[0].index;
  const active = rows.filter(
    (p) =>
      last - p.index < 10 &&
      p.path.every(
        (id, i) =>
          !i ||
          !wan[settings.down]
            ?.slice(0, 2)
            .every((n) => [id, p.path[i - 1]].includes(n)),
      ),
  );
  const change = (down: number) => configure({ ...settings, down });
  return (
    <div className={large && home ? "expanded" : ""}>
      <Artwork />
      <header>
        <div className="wrap">
          <Link className="brand" href="/">
            <Layers />
            NetScope
          </Link>
          <nav>
            {nav.map(({ name, href, icon: Icon }) => (
              <Link
                href={href}
                key={name}
                className={
                  url === href || (full && href === "/") ? "current" : ""
                }
              >
                <Icon />
                {name}
              </Link>
            ))}
          </nav>
          <div className="status">
            <span className={paused ? "idle" : ""}>
              <b />
              {paused ? "Paused" : "Live simulation"}
            </span>
            <time>
              <Clock3 />
              {clock(time)}
            </time>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <div>
            <h1>
              {home
                ? "Network topology"
                : full
                  ? "Packet history"
                  : nav.find((n) => n.href === url)?.name}
            </h1>
            <div className="stats">
              <span>
                <Building2 />3 sites
              </span>
              <span>
                <Monitor />
                {devices.length} devices
              </span>
              <span>
                <Cable />
                {links.length + wan.length} links
              </span>
            </div>
          </div>
          <div className="controls">
            {home && (
              <label
                className={
                  "control scenario " + (settings.down >= 0 ? "warn" : "")
                }
              >
                <Route />
                <select
                  aria-label="WAN scenario"
                  value={settings.down}
                  onChange={(e) => change(+e.target.value)}
                >
                  <option value="-1">Normal operation</option>
                  <option value="0">Karachi failover</option>
                  <option value="1">Lahore failover</option>
                </select>
                <ChevronDown />
              </label>
            )}
            <label className="control">
              <select
                aria-label="Simulation speed"
                value={speed}
                onChange={(e) => setSpeed(+e.target.value)}
              >
                {[0.5, 1, 1.5, 2].map((v) => (
                  <option key={v} value={v}>
                    {v}×
                  </option>
                ))}
              </select>
              <ChevronDown />
            </label>
            <Button variant="primary" onClick={() => pause(!paused)}>
              {paused ? (
                <Play fill="currentColor" />
              ) : (
                <Pause fill="currentColor" />
              )}
              {paused ? "Resume" : "Pause"}
            </Button>
            <Button
              title="Reset simulation and policies"
              aria-label="Reset simulation"
              onClick={() => {
                configure(defaults);
                timer.current = 62;
                tick(62);
                setRows(initial);
                pause(false);
                setSpeed(1);
              }}
            >
              <RotateCcw />
            </Button>
            {home && (
              <Button
                aria-label="Toggle focus mode"
                title="Focus mode"
                onClick={() => expand(!large)}
              >
                {large ? <Minimize /> : <Maximize />}
              </Button>
            )}
          </div>
        </div>
        {home && (
          <MapView
            down={settings.down}
            pick={pick}
            packets={active}
            time={time}
            speed={running}
          />
        )}
        {home || full ? (
          <div className={home ? "bottom" : "history"}>
            <Log rows={rows} full={full} select={select} />
            {!full && <Chart rows={rows} />}
          </div>
        ) : (
          <Details
            url={url}
            settings={settings}
            configure={configure}
            pick={pick}
          />
        )}
      </main>
      <dialog
        ref={dialog}
        onClose={close}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <motion.div
          key={selected?.id ?? entry?.index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="detail"
        >
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {selected && (
            <>
              <Glyph d={selected} />
              <h2>{selected.name}</h2>
              <p>
                {sites[selected.site]} · {selected.kind} · {selected.role}
              </p>
              <dl>
                <dt>IPv4 address</dt>
                <dd>{selected.ip}</dd>
                {selected.vlan && (
                  <>
                    <dt>VLAN</dt>
                    <dd>{selected.vlan}</dd>
                  </>
                )}
                <dt>Physical neighbors</dt>
                <dd>
                  {[...links, ...wan]
                    .filter((edge) => edge.slice(0, 2).includes(selected.id))
                    .map((edge) => {
                      const n =
                        nodes[edge[0] === selected.id ? edge[1] : edge[0]];
                      return (
                        <button
                          className="neighbor"
                          key={n.id}
                          onClick={() => pick(n)}
                        >
                          {n.name}
                          {edge === wan[settings.down] ? " (offline)" : ""}
                          <ArrowRight />
                        </button>
                      );
                    })}
                </dd>
              </dl>
            </>
          )}
          {entry && (
            <>
              <h2>{entry.proto} packet</h2>
              <p>
                {clock(entry.start)} · {entry.bytes} bytes ·{" "}
                {entry.denied
                  ? "Blocked by ASA"
                  : entry.delay + " ms simulated RTT"}
              </p>
              <dl>
                <dt>Source</dt>
                <dd>{nodes[entry.from].ip}</dd>
                <dt>Destination</dt>
                <dd>{nodes[entry.to].ip}</dd>
              </dl>
              <h3>Forward path</h3>
              <div className="path">
                {entry.path.map((id) => (
                  <span key={id}>{nodes[id].name}</span>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </dialog>
    </div>
  );
}
