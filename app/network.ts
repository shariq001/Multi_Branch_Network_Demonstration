export const sites = ["Karachi", "Hyderabad", "Lahore"];
export const colors = ["#60acff", "#36dfbc", "#b198ff"];
export type Device = {
  id: string;
  name: string;
  kind: string;
  site: number;
  x: number;
  y: number;
  ip: string;
  role: string;
  vlan?: number;
};
export const devices: Device[] = [];
export const links: string[][] = [];
export const wan = [
  ["k", "h", "10.0.0.0/30", "10.0.0.2", "10.0.0.1"],
  ["h", "l", "10.0.0.4/30", "10.0.0.5", "10.0.0.6"],
  ["k", "l", "10.0.0.8/30", "10.0.0.9", "10.0.0.10"],
];
for (const [i, key] of ["k", "h", "l"].entries()) {
  const x = [190, 705, 1090][i],
    prefix = "192.168." + [20, 10, 30][i] + ".",
    code = ["KHI", "HYD", "LHR"][i];
  const add = (
    id: string,
    name: string,
    kind: string,
    X: number,
    y: number,
    ip: string,
    role: string,
    vlan?: number,
  ) => devices.push({ id, name, kind, site: i, x: X, y, ip, role, vlan });
  add(
    key,
    "R-" + sites[i],
    "Router",
    i === 1 ? 640 : x,
    i === 1 ? 65 : 145,
    i === 1 ? "10.1.1.2" : prefix + "1",
    "Cisco 2911",
  );
  add(
    key + "s",
    "SW-" + sites[i],
    "Switch",
    x,
    300,
    prefix + "2",
    "Catalyst 2960",
    10,
  );
  links.push([i === 1 ? "fw" : key, key + "s"]);
  for (const j of [0, 1, 2]) {
    const admin = j === 1;
    add(
      key + j,
      admin ? "Admin-" + code : "PC-" + code + "-" + (j + 2) / 2,
      "PC",
      x + (j - 1) * (i === 1 ? 98 : 118),
      admin ? 457 : 424,
      prefix + [70, 10, 71][j],
      admin ? "Administrator" : "Staff",
      admin ? 10 : 20,
    );
    links.push([key + "s", key + j]);
  }
  if (i === 1) {
    add(
      "fw",
      "ASA-Firewall",
      "Firewall",
      640,
      203,
      "10.1.1.1",
      "Cisco ASA 5506-X",
    );
    add(
      "dmz",
      "SW-DMZ",
      "Switch",
      520,
      300,
      "192.168.100.2",
      "Catalyst 2960",
      100,
    );
    add(
      "web",
      "HTTP-Server",
      "Server",
      438,
      211,
      "192.168.100.10",
      "portal.company.com",
      100,
    );
    add(
      "dns",
      "DNS-Server",
      "Server",
      841,
      211,
      "192.168.100.20",
      "DNS resolver",
    );
    links.push(["h", "fw"], ["fw", "dmz"], ["dmz", "web"], ["hs", "dns"]);
  }
}
export const nodes = Object.fromEntries(devices.map((d) => [d.id, d]));
export const protocols = ["HTTPS", "DNS", "ICMP", "HTTP", "SSH", "OSPF"];
export const hues = [
  "#46e3bc",
  "#b494fa",
  "#63afff",
  "#f8bc61",
  "#ff8287",
  "#77deef",
];
export type Settings = { down: number; blocked: string[] };
export const defaults: Settings = { down: -1, blocked: [] };
export function route(from: string, to: string, down: number) {
  const dist: Record<string, number> = { [from]: 0 },
    paths: Record<string, string[]> = { [from]: [from] };
  const edges = [...links, ...wan.filter((_, i) => i !== down)];
  const queue = [from];
  while (queue.length) {
    queue.sort((a, b) => dist[a] - dist[b]);
    const id = queue.shift()!;
    if (id === to) return paths[id];
    for (const edge of edges) {
      const [a, b] = edge;
      if (a !== id && b !== id) continue;
      const next = id === a ? b : a,
        cost = dist[id] + (edge === wan[2] ? 100 : 1);
      if (cost < (dist[next] ?? Infinity)) {
        dist[next] = cost;
        paths[next] = [...paths[id], next];
        queue.push(next);
      }
    }
  }
  return [];
}
export const flows = [
  ["k0", "dns", "DNS"],
  ["l2", "web", "HTTPS"],
  ["h0", "web", "HTTP"],
  ["k2", "l0", "ICMP"],
  ["k0", "web", "HTTPS"],
  ["l0", "dns", "DNS"],
  ["h1", "hs", "SSH"],
  ["l1", "web", "SSH"],
  ["l0", "web", "HTTP"],
  ["k1", "k", "ICMP"],
  ["h2", "k2", "ICMP"],
  ["l2", "web", "HTTPS"],
  ["k2", "dns", "DNS"],
  ["h0", "l2", "ICMP"],
  ["k0", "web", "HTTP"],
  ["l1", "ls", "SSH"],
  ["k0", "web", "ICMP"],
  ["l0", "dns", "DNS"],
  ["h2", "web", "HTTPS"],
  ["l0", "web", "HTTPS"],
];
export function trace(
  from: string,
  to: string,
  proto: string,
  settings: Settings,
) {
  let path = route(from, to, settings.down);
  const denied =
    path.includes("fw") &&
    ["web", "dns"].includes(to) &&
    (proto === "SSH" || settings.blocked.includes(proto));
  if (denied) path = path.slice(0, path.indexOf("fw") + 1);
  const delay =
    path.length * 2 +
    path.filter((id) => nodes[id].kind === "Router").length * 3;
  return { from, to, proto, path, denied, delay };
}
export const clock = (t: number) =>
  [Math.floor(t / 3600), Math.floor(t / 60) % 60, Math.floor(t) % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export function packet(index: number, s: Settings) {
  const [a, b, p] = flows[index % flows.length];
  return {
    ...trace(a, b, p, s),
    index,
    start: index * 1.4,
    bytes:
      [4200, 160, 128, 3250, 240][protocols.indexOf(p)] + ((index * 37) % 109),
  };
}
export type Packet = ReturnType<typeof packet>;
