import test from "node:test";
import assert from "node:assert/strict";
import {
  devices,
  links,
  wan,
  flows,
  route,
  trace,
  defaults,
} from "../app/network.ts";

test("Every device remains reachable during either primary outage", () => {
  assert.equal(devices.length, 19);
  assert.equal(links.length + wan.length, 19);
  for (const down of [-1, 0, 1]) {
    for (const { id } of devices) assert.ok(route("web", id, down).length);
  }
});
test("Primary paths and high-cost standby", () => {
  assert.deepEqual(route("k", "l", -1), ["k", "h", "l"]);
  assert.deepEqual(route("k", "web", 0), ["k", "l", "h", "fw", "dmz", "web"]);
  assert.deepEqual(route("l", "dns", 1), ["l", "k", "h", "fw", "hs", "dns"]);
});
test("ASA enforcement only on flows to protected servers", () => {
  for (const [a, b, p] of flows) {
    const r = trace(a, b, p, defaults);
    assert.equal(r.denied, p === "SSH" && b === "web");
    assert.equal(r.path.at(-1), r.denied ? "fw" : b);
  }
  const policy = { down: 0, blocked: ["HTTPS", "DNS", "ICMP"] };
  assert.equal(trace("k0", "web", "HTTPS", policy).denied, true);
  assert.equal(trace("l2", "dns", "DNS", policy).denied, true);
  assert.equal(trace("k0", "l0", "ICMP", policy).denied, false);
  assert.equal(trace("k0", "web", "HTTP", policy).denied, false);
});
