<div align="center">

# NetScope

**A three-office network configured in Cisco Packet Tracer and demonstrated in Next.js**

Karachi &nbsp; Â· &nbsp; Hyderabad HQ &nbsp; Â· &nbsp; Lahore

[Explore the lab](#the-packet-tracer-lab) &nbsp; Â· &nbsp; [Run locally](#run-locally) &nbsp; Â· &nbsp; [Try a failure](#demo-walkthrough) &nbsp; Â· &nbsp; [Connect](#connect)

<img src="docs/images/topology.png" alt="NetScope dashboard with all 19 devices, WAN links, packet activity and network traffic" width="100%">

</div>

What happens to a portal request when Karachi loses its primary link to Hyderabad? **The next request travels through Lahore.** NetScope lets you disconnect the link, follow the packet and check the new route from a simulated terminal.

I manually configured the network in **Cisco Packet Tracer** as part of a team project. I then built **NetScope** as an interactive GUI demonstration of that lab. It starts running as soon as you open it. The browser computes its own routes and traffic, so you can explore the design without installing Packet Tracer.

## The Packet Tracer lab

<table>
<tr>
<td width="45%" align="center">
<img src="./docs/images/concept.png" width="100%" alt="Concept illustration of the two branches and headquarters connected by a triangular WAN">
<br><sub>Concept illustration</sub>
</td>
<td width="55%" align="center">
<img src="Project%20SS/Network%20Topology.png" alt="Original Packet Tracer diagram showing routers, switches, the ASA, the two servers and nine PCs">
<br><sub>Original Cisco Packet Tracer topology</sub>
</td>
</tr>
</table>

| Layer | Manual configuration | What to explore in NetScope |
| --- | --- | --- |
| WAN | Three Cisco 2911 routers in OSPF area 0 with a higher-cost Karachiâ€“Lahore link | Disconnect either primary link and inspect the alternate route. |
| Access | Four Catalyst 2960 switches with management, staff, unused-port and DMZ VLANs | Inspect a PC to see its VLAN, address and physical neighbor. |
| Security | Cisco ASA 5506-X with inbound access rules for the shared services | Deny DNS and compare name resolution with IP reachability. |
| Services | DNS maps `portal.company.com` to the web server at `192.168.100.10` | Follow queries and web requests to their separate destinations. |

**Lab verification** Â· A Karachi PC received four replies from [its gateway](Project%20SS/Kar%20PC%20to%20Defualt%20Gateway.png) and four from [the Lahore PC](Project%20SS/Kar%20PC%20to%20Lah%20PC.png). The captures establish reachability. The GUI makes the model's chosen path visible.

[Packet Tracer file](Project.pkt) &nbsp; Â· &nbsp; [Project report](Project_Report.docx) &nbsp; Â· &nbsp; [Presentation](Presentation.pptx)

## One failure, two views

<table>
<tr>
<td width="50%"><img src="docs/images/routing.png" alt="Routing page showing the Karachi primary link disconnected and the backup link forwarding"></td>
<td width="50%"><img src="docs/images/terminal.png" alt="Simulated traceroute from Karachi through Lahore to the portal in Hyderabad"></td>
</tr>
<tr>
<td><strong>Routing</strong> Â· Karachi switches to the backup WAN.</td>
<td><strong>Terminal</strong> Â· The same route appears in traceroute.</td>
</tr>
</table>

## Run locally

Use Node.js 24 and npm. From the project root, run `npm install` and `npm run dev`. Open [localhost:3000](http://localhost:3000). For a production server, run `npm run build` followed by `npm start`. Run `npm test` to check connectivity, failover and firewall behavior.

## Demo walkthrough

1. Select a router, switch or host to inspect its address and physical neighbors. On a phone, tap a city to center it. Use the fit button to see all three sites.
2. Follow a green request and its blue reply. Select a packet in **Packet activity** to see its path. **View all** opens the last 60 exchanges.
3. Select **Karachi failover**. The direct backup link carries Karachi traffic through Lahore. Open **Routing** to inspect the recalculated path to the portal.
4. Open **Security** and deny DNS. In **Terminal**, select a Karachi PC and run `nslookup portal.company.com`. Compare that result with `ping 192.168.100.10`. Restore DNS or use the reset button.
5. Use focus mode on the topology for presentations. Escape exits focus mode. Pause freezes simulation time, and speed adjusts both animation and traffic generation.

## Model and scope

The physical graph follows `Project SS/Network Topology.png`. Its 19 devices include three routers, four switches, nine PCs, one ASA and two servers. DNS attaches to the Hyderabad switch and the web server attaches to SW-DMZ. The model keeps the documented server IPs even though the diagram shows different attachments. The Lahore router configuration places the observed .70 address on VLAN 20. Unspecified workstation and management addresses are illustrative.

The browser runs a deterministic sequence of requests with a minute of initial history. A weighted shortest-path calculation represents OSPF route selection, with a cost of 100 for the standby link. At most one primary link can be disabled. The ASA model checks service rules on traffic crossing the firewall to the servers. Changes apply to new exchanges. Red packets indicate a denial at the firewall. Throughput uses a rolling average of simulated payloads. Delay values are illustrative and animation time is slowed for readability.

The CLI supports a small set of read-only diagnostics. The simulation does not connect to live equipment, execute Cisco IOS, parse the binary .pkt file or implement protocol negotiation. GRE, VLAN assignments and port security are documented configuration details. Reloading starts a fresh session.

## Implementation

- Next.js App Router, TypeScript, Tailwind CSS, Motion, Lucide and a Radix-based button using the shadcn/ui composition pattern.
- A persistent React layout shares playback, link and policy state across pages.
- Original SVG illustrations, requestAnimationFrame packet motion and a native SVG traffic chart. No remote fonts, external image hosts or service keys are needed.
- `app/network.ts` contains the graph, route calculation and traffic generator. `app/map.tsx` renders the map. `app/details.tsx` implements inventory, routing, policy and terminal views.

Only the web application is needed for hosting. Keep the original project files and configuration captures outside the public web directory. Some lab captures contain credentials.

## Connect

**Muhammad Shariq** Â· Frontend Developer &amp; AI Engineer

<a href="https://muhammad---shariq.vercel.app/"><img src="docs/images/portfolio.svg" alt="Portfolio"></a>
<a href="https://www.linkedin.com/in/muhammad---shariq/"><img src="docs/images/linkedin.svg" alt="LinkedIn"></a>
<a href="https://github.com/shariq001"><img src="docs/images/github.svg" alt="GitHub"></a>
<a href="mailto:shariqfazal123@gmail.com"><img src="docs/images/email.svg" alt="Email"></a>

The original networking lab was a collaboration with **Maliha Mehmood** and **Abdul Sami KK**.


