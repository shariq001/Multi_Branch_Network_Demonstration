import { useState, useRef, memo, useEffect } from "react";
import { Minus, Plus, Scan, MapPin } from "lucide-react";
import {
  colors,
  sites,
  devices,
  nodes,
  links,
  wan,
  type Device,
  type Packet,
} from "./network";

export type PickDevice = (d: Device) => void;
const line = (a: string, b: string) => ({
  x1: nodes[a].x,
  y1: nodes[a].y,
  x2: nodes[b].x,
  y2: nodes[b].y,
});
const Scene = memo(function Scene({
  down,
  pick,
}: {
  down: number;
  pick: PickDevice;
}) {
  return (
    <>
      {sites.map((name, i) => {
        const x = [14, 395, 914][i],
          w = i === 1 ? 490 : 352;
        return (
          <g key={name} color={colors[i]}>
            <rect
              x={x}
              y="14"
              width={w}
              height="490"
              rx="15"
              stroke="currentColor"
              strokeOpacity=".36"
              strokeDasharray="5 5"
              fill="currentColor"
              fillOpacity=".035"
            />
            <MapPin x={x + 18} y="32" width="18" height="18" />
            <text
              x={x + 43}
              y="47"
              fill="currentColor"
              fontSize="17"
              fontWeight="650"
            >
              {name}
            </text>
            {i === 1 && (
              <g>
                <rect
                  x={x + 142}
                  y="29"
                  width="34"
                  height="22"
                  rx="5"
                  fill="currentColor"
                  opacity=".14"
                />
                <text
                  x={x + 150}
                  y="44"
                  fill="currentColor"
                  fontSize="12"
                  fontWeight="700"
                >
                  HQ
                </text>
              </g>
            )}
          </g>
        );
      })}
      {links.map(([a, b]) => (
        <line key={a + b} {...line(a, b)} stroke="#617994" strokeWidth="1.8" />
      ))}
      {wan.map(([a, b, subnet], i) => {
        const x = [391, 889, 762][i],
          y = i === 2 ? 126 : 79;
        const label =
          down === i
            ? "Link offline"
            : i === 2
              ? down >= 0
                ? "Backup active"
                : "Backup WAN"
              : subnet;
        return (
          <g
            key={a + b}
            color={
              down === i
                ? "#ff8383"
                : i === 2 && down < 0
                  ? "#96a5bd"
                  : "#47dcca"
            }
          >
            <line
              {...line(a, b)}
              stroke="currentColor"
              opacity=".78"
              strokeWidth="2"
              strokeDasharray={i === 2 ? "7 6" : undefined}
            />
            <rect
              x={x - 60}
              y={y - 12}
              width="120"
              height="24"
              fill="#0d1929"
              rx="6"
              stroke="currentColor"
              strokeOpacity=".3"
            />
            <text
              x={x}
              y={y + 4.5}
              textAnchor="middle"
              fontSize="13"
              className="mono"
              fill="currentColor"
            >
              {label}
            </text>
          </g>
        );
      })}
      {devices.map((d) => {
        const width = d.kind === "PC" ? 47 : d.kind === "Server" ? 60 : 65;
        const offset = d.kind === "PC" ? 32 : 39;
        return (
          <g
            key={d.id}
            role="button"
            aria-label={d.name}
            tabIndex={0}
            className="device"
            transform={`translate(${d.x} ${d.y})`}
            color={colors[d.site]}
            onClick={() => pick(d)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                pick(d);
              }
            }}
          >
            <title>{d.name + " · " + d.ip}</title>
            <circle r="34" fill="currentColor" opacity="0" />
            <use
              href={"#" + d.kind}
              transform={`scale(${width / 72}) translate(-36 -30)`}
              style={{ filter: "drop-shadow(0px 4px 4px #02091499)" }}
            />
            <circle
              cx={width * 0.39}
              cy={-width * 0.27}
              r="5"
              fill="#39e4a6"
              stroke="#0b1a28"
              strokeWidth="2"
            />
            <text
              y={offset}
              textAnchor="middle"
              fontWeight="550"
              fontSize="14"
              fill="#e2ebfb"
              stroke="#0d1827"
              strokeWidth="6"
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              {d.name}
            </text>
          </g>
        );
      })}
    </>
  );
});

function Packets({
  packets,
  time,
  speed,
}: {
  packets: Packet[];
  time: number;
  speed: number;
}) {
  const g = useRef<SVGGElement>(null);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    function animate(now: number) {
      const t = time + Math.min(0.3, (now - start) / 1000) * speed;
      packets.forEach((p, i) => {
        const el = g.current?.children[i] as SVGGElement;
        if (!el) return;
        const steps = p.path.length - 1,
          progress = (t - p.start) / 0.82;
        const back = progress >= steps;
        const pos = back ? progress - steps : progress;
        if (pos >= steps || pos < 0 || (back && p.denied)) {
          el.style.opacity = "0";
          return;
        }
        const j = back ? steps - Math.floor(pos) : Math.floor(pos);
        const a = nodes[p.path[j]],
          b = nodes[p.path[j + (back ? -1 : 1)]];
        const u = pos % 1;
        const margin = Math.min(0.35, 26 / Math.hypot(b.x - a.x, b.y - a.y));
        const mix = margin + u * (1 - 2 * margin);
        const x = a.x + (b.x - a.x) * mix,
          y = a.y + (b.y - a.y) * mix;
        el.setAttribute(
          "transform",
          `translate(${x},${y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`,
        );
        el.style.color =
          p.denied && b.id === "fw" ? "#ff7979" : back ? "#60b4ff" : "#42f5c7";
        el.style.opacity = String(Math.min(1, u * 6, (1 - u) * 6));
      });
      if (speed) frame = requestAnimationFrame(animate);
    }
    animate(start);
    return () => cancelAnimationFrame(frame);
  }, [packets, time, speed]);
  return (
    <g ref={g} pointerEvents="none">
      {packets.map((p) => (
        <g key={p.index} opacity="0">
          <path d="M-30 0 0-3V3Z" fill="currentColor" opacity=".42" />
          <circle r="10" fill="currentColor" opacity=".2" />
          <circle r="5" fill="currentColor" />
          <circle r="2.4" fill="#fff" />
        </g>
      ))}
    </g>
  );
}
export function MapView({
  down,
  pick,
  packets,
  time,
  speed,
}: {
  down: number;
  pick: PickDevice;
  packets: Packet[];
  time: number;
  speed: number;
}) {
  const [zoom, setZoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<number[]>([]);
  function scale(z: number) {
    const v = viewport.current!;
    const center = [
      (v.scrollLeft + v.clientWidth / 2) / v.scrollWidth,
      (v.scrollTop + v.clientHeight / 2) / v.scrollHeight,
    ];
    setZoom(z);
    requestAnimationFrame(() =>
      v.scrollTo(
        center[0] * v.scrollWidth - v.clientWidth / 2,
        center[1] * v.scrollHeight - v.clientHeight / 2,
      ),
    );
  }
  function center(x: number) {
    const v = viewport.current!;
    setZoom(1);
    requestAnimationFrame(() =>
      v.scrollTo({
        left: (x * v.scrollWidth) / 1280 - v.clientWidth / 2,
        top: (v.scrollHeight - v.clientHeight) / 2,
        behavior: "smooth",
      }),
    );
  }
  return (
    <section className="panel board">
      <div className="siteTabs">
        {sites.map((name, i) => (
          <button
            key={name}
            style={{ color: colors[i] }}
            onClick={() => center([190, 640, 1090][i])}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        className="viewport"
        ref={viewport}
        onPointerDown={(e) => {
          if (
            e.pointerType !== "mouse" ||
            (e.target as Element).closest(".device")
          )
            return;
          const v = e.currentTarget;
          v.setPointerCapture(e.pointerId);
          drag.current = [e.clientX + v.scrollLeft, e.clientY + v.scrollTop];
        }}
        onPointerMove={(e) => {
          if (drag.current.length)
            e.currentTarget.scrollTo(
              drag.current[0] - e.clientX,
              drag.current[1] - e.clientY,
            );
        }}
        onLostPointerCapture={() => (drag.current = [])}
      >
        <svg
          viewBox="0 0 1280 518"
          style={{
            width: zoom * 100 + "%",
            minWidth: zoom < 1 ? 0 : zoom * 920,
            height: zoom * 100 + "%",
          }}
          aria-label="Three-office network topology"
        >
          <Scene down={down} pick={pick} />
          <Packets packets={packets} time={time} speed={speed} />
        </svg>
      </div>
      <footer>
        <div className="legend flex items-center">
          <span>
            <i />
            Primary WAN
          </span>
          <span>
            <i />
            Backup WAN
          </span>
          <span>
            <i />
            LAN
          </span>
          <span>
            <b />
            Request
          </span>
          <span>
            <b />
            Reply
          </span>
        </div>
        <div className="zoom flex items-center">
          <button
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => scale(zoom - 0.25)}
          >
            <Minus />
          </button>
          <span>{zoom * 100}%</span>
          <button
            aria-label="Zoom in"
            disabled={zoom >= 2.5}
            onClick={() => scale(zoom < 1 ? 1 : zoom + 0.25)}
          >
            <Plus />
          </button>
          <button
            aria-label="Fit topology"
            onClick={() =>
              scale(
                Math.min(
                  1,
                  Math.floor(viewport.current!.clientWidth / 9.2) / 100,
                ),
              )
            }
          >
            <Scan />
          </button>
        </div>
      </footer>
    </section>
  );
}
