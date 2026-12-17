import { useState } from "react";
import { ArrowRight, Search, Terminal, ShieldCheck, Route } from "lucide-react";
import { Glyph } from "./art";
import {
  devices,
  sites,
  colors,
  nodes,
  wan,
  trace,
  route,
  type Settings,
  type Device,
} from "./network";

const rules = [
  ["HTTPS", "TCP 443", "192.168.100.10", "Encrypted web"],
  ["HTTP", "TCP 80", "192.168.100.10", "Company portal"],
  ["DNS", "UDP 53", "192.168.100.20", "Name resolution"],
  ["ICMP", "Echo", "Both servers", "Diagnostics"],
  ["SSH", "TCP 22", "Both servers", "Default deny"],
];
const vlans = [
  ["10", "Management", "Fa0/1"],
  ["20", "Staff", "Fa0/11 – 12"],
  ["99", "Unused", "Disabled"],
  ["100", "DMZ", "Web server"],
];
const endpoints = devices.filter((d) => d.kind === "PC");
const commands = [
  "show ip route",
  "show ip ospf neighbor",
  "ping 192.168.30.70",
  "traceroute 192.168.100.10",
  "nslookup portal.company.com",
  "clear",
];
function Shell({ settings }: { settings: Settings }) {
  const [from, setFrom] = useState("k0");
  const [lines, setLines] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const router = from[0];
  function run(value: string) {
    const cmd = value.toLowerCase().trim();
    if (!cmd) return;
    if (cmd === "clear") {
      setLines([]);
      return;
    }
    let output = "Unknown command. Type help for supported commands.";
    if (cmd === "help") output = commands.join("\n");
    if (cmd === commands[0])
      output =
        sites
          .map((s, i) => {
            const key = ["k", "h", "l"][i];
            const path = route(router, key, settings.down);
            return (
              (key === router ? "C" : "O") +
              "  192.168." +
              [20, 10, 30][i] +
              ".0/25   " +
              (path.length === 1
                ? "directly connected"
                : "via " + nodes[path[1]].name)
            );
          })
          .join("\n") + "\nOffice summaries · two /26 VLANs per site";
    if (cmd === commands[1])
      output = wan
        .filter(
          (edge, i) => settings.down !== i && edge.slice(0, 2).includes(router),
        )
        .map((edge) => {
          const j = edge[0] === router ? 1 : 0;
          return (
            nodes[edge[j]].name + "    " + edge[j + 3] + "    FULL    Area 0"
          );
        })
        .join("\n");
    const [action, target] = cmd.split(/\s+/);
    const dest = devices.find(
      (d) =>
        d.ip === target ||
        d.name.toLowerCase() === target ||
        (target === "portal.company.com" && d.id === "web"),
    );
    const blocked = trace(from, "dns", "DNS", settings).denied;
    if (action === "nslookup")
      output =
        target === "portal.company.com"
          ? blocked
            ? "DNS query timed out"
            : "Server: 192.168.100.20\nportal.company.com → 192.168.100.10"
          : "Unknown record";
    if (action === "ping" || action === "traceroute") {
      if (!dest || (target === "portal.company.com" && blocked))
        output = "Unable to resolve host.";
      else {
        const test = trace(from, dest.id, "ICMP", settings);
        output = test.denied
          ? "Request timed out at ASA-Firewall."
          : action === "ping"
            ? "Reply from " +
              dest.ip +
              "   bytes=32   time=" +
              test.delay +
              "ms\n4 sent, 4 received, 0% loss"
            : test.path
                .filter(
                  (n) =>
                    (n !== from && nodes[n].kind !== "Switch") || n === dest.id,
                )
                .map((id, i) =>
                  [i + 1, nodes[id].name, nodes[id].ip].join("    "),
                )
                .join("\n");
      }
    }
    setLines((old) => [
      ...old.slice(-20),
      nodes[from].name + " > " + cmd + "\n" + output,
    ]);
  }
  return (
    <div className="columns">
      <section className="panel shell">
        <div className="heading">
          <h2>
            <Terminal />
            Simulation console
          </h2>
          <select
            className="control"
            value={from}
            aria-label="Command source"
            onChange={(e) => setFrom(e.target.value)}
          >
            {endpoints.map((d) => (
              <option value={d.id} key={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div
          className="screen"
          ref={(el) => {
            if (el) el.scrollTop = el.scrollHeight;
          }}
        >
          <p>NetScope diagnostic shell · Type help for commands.</p>
          {lines.map((v, i) => (
            <pre key={i}>{v}</pre>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
              setInput("");
            }}
          >
            <label>
              {nodes[from].name} &gt;{" "}
              <input
                autoComplete="off"
                spellCheck="false"
                aria-label="Command"
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </label>
          </form>
        </div>
      </section>
      <section className="panel pad">
        <h2>Quick commands</h2>
        <p>
          Run a test from the selected PC. Routing commands query its site
          router.
        </p>
        {commands.map((c) => (
          <button className="neighbor mono" key={c} onClick={() => run(c)}>
            {c}
            <ArrowRight />
          </button>
        ))}
      </section>
    </div>
  );
}
export function Details({
  url,
  settings,
  configure,
  pick,
}: {
  url: string;
  settings: Settings;
  configure: (s: Settings) => void;
  pick: (d: Device) => void;
}) {
  const [query, search] = useState("");
  const [site, filter] = useState(-1);
  if (url === "/terminal") return <Shell settings={settings} />;
  if (url === "/routing")
    return (
      <div className="columns">
        <section className="panel pad">
          <h2>
            <Route />
            OSPF · Area 0
          </h2>
          <p>
            Take a primary link offline to route traffic over the higher-cost
            Karachi–Lahore link.
          </p>
          {wan.map(([a, b, net, ip1, ip2], i) => (
            <div key={net} className="row">
              <div>
                <h3>
                  {sites[nodes[a].site]} ↔ {sites[nodes[b].site]}
                </h3>
                <p>
                  {net} · {i === 2 ? "Backup · Cost 100" : "Primary"}
                </p>
                <code>
                  {ip1} ↔ {ip2}
                </code>
              </div>
              {i === 2 ? (
                <small>{settings.down >= 0 ? "Forwarding" : "Standby"}</small>
              ) : (
                <button
                  className="control"
                  onClick={() =>
                    configure({
                      ...settings,
                      down: settings.down === i ? -1 : i,
                    })
                  }
                >
                  {settings.down === i ? "Restore" : "Disconnect"}
                </button>
              )}
            </div>
          ))}
        </section>
        <section className="panel pad">
          <h2>Portal routes</h2>
          <p>Active router paths to the Hyderabad firewall</p>
          {["k", "l"].map((id) => (
            <div key={id} className="path">
              {route(id, "fw", settings.down).map((n) => (
                <span key={n}>{nodes[n].name}</span>
              ))}
            </div>
          ))}
          <h3>GRE · Tunnel0</h3>
          <p>
            The project configures a logical tunnel between Karachi and
            Hyderabad. The map shows its physical links. GRE itself does not
            encrypt traffic.
          </p>
        </section>
      </div>
    );
  if (url === "/security")
    return (
      <div className="columns">
        <section className="panel pad">
          <h2>
            <ShieldCheck />
            ASA 5506-X · Inbound rules
          </h2>
          <p>
            Toggle a service to permit or deny requests through the firewall.
            The next matching packet uses the updated policy.
          </p>
          {rules.map(([proto, port, target, description]) => {
            const allow = proto !== "SSH" && !settings.blocked.includes(proto);
            return (
              <div className="row" key={proto}>
                <div>
                  <h3>
                    {proto} · {description}
                  </h3>
                  <p>
                    {port} → {target}
                  </p>
                </div>
                <button
                  role="switch"
                  disabled={proto === "SSH"}
                  aria-label={proto}
                  aria-checked={allow}
                  className={"control " + (allow ? "good" : "bad")}
                  onClick={() =>
                    configure({
                      ...settings,
                      blocked: allow
                        ? [...settings.blocked, proto]
                        : settings.blocked.filter((p) => p !== proto),
                    })
                  }
                >
                  {allow ? "Permit" : "Deny"}
                </button>
              </div>
            );
          })}
        </section>
        <section className="panel pad">
          <h2>VLAN segmentation</h2>
          {vlans.map(([id, name, port]) => (
            <div className="row" key={id}>
              <h3>
                VLAN {id} · {name}
              </h3>
              <code>{port}</code>
            </div>
          ))}
          <p>
            Management ports allow one MAC address and shut down on violation.
            Administrators use SSHv2 for remote access.
          </p>
        </section>
      </div>
    );
  const listed = devices.filter(
    (d) =>
      (site === -1 || d.site === site) &&
      [d.name, d.kind, d.role, d.ip]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="tools">
        <label className="control">
          <Search />
          <input
            placeholder="Search devices or IP"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          className="control"
          value={site}
          aria-label="Filter by site"
          onChange={(e) => filter(+e.target.value)}
        >
          <option value="-1">All sites</option>
          {sites.map((s, i) => (
            <option key={i} value={i}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="inventory">
        {listed.map((d) => (
          <button key={d.id} className="panel card" onClick={() => pick(d)}>
            <Glyph d={d} />
            <div>
              <h3>{d.name}</h3>
              <p>{d.role}</p>
              <code>{d.ip}</code>
            </div>
            <small style={{ color: colors[d.site] }}>{sites[d.site]}</small>
          </button>
        ))}
      </div>
      {!listed.length && <p>No matching devices.</p>}
    </>
  );
}
