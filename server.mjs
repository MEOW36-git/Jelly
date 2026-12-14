import { createServer } from "node:http";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";

const port = Number(process.env.PORT ?? 3030);
const pidFile = new URL("./.jelly.pid", import.meta.url);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
	throw new Error("PORT must be an integer between 1 and 65535.");
}

const { routeRequest, routeUpgrade } = await bootstrap({ transport: "epoxy" });
const epoxyClientPath = "/clients/epoxy-client.js";
const epoxyClientFile = new URL(
	"./node_modules/@mercuryworkshop/proxy-bootstrap/dist/.downloads/epoxy-transport/package/dist/index.js",
	import.meta.url,
);
const files = new Map([
	["/", ["index.html", "text/html; charset=utf-8"]],
	["/index.html", ["index.html", "text/html; charset=utf-8"]],
]);

const server = createServer(async (req, res) => {
	if (req.method === "GET" && new URL(req.url, "http://localhost").pathname === epoxyClientPath) {
		try {
			const bundle = await readFile(epoxyClientFile);
			const adapter = Buffer.from(
				"\nwindow.EpoxyTransport.EpoxyClient = class { constructor(options) { return new window.EpoxyTransport.default(options); } };\n",
			);
			const body = Buffer.concat([bundle, adapter]);
			res.writeHead(200, {
				"Content-Type": "application/javascript; charset=utf-8",
				"Content-Length": body.length,
				"Cache-Control": "no-store",
			});
			res.end(body);
		} catch (error) {
			console.error("Failed to serve Epoxy transport:", error);
			res.writeHead(500).end("Epoxy transport unavailable");
		}
		return;
	}

	if (routeRequest(req, res)) return;

	if (req.method !== "GET" && req.method !== "HEAD") {
		res.writeHead(405, { Allow: "GET, HEAD" }).end();
		return;
	}

	const pathname = new URL(req.url, "http://localhost").pathname;
	const file = files.get(pathname);
	if (!file) {
		res.writeHead(404).end("Not found");
		return;
	}

	try {
		const body = await readFile(new URL(file[0], import.meta.url));
		res.writeHead(200, {
			"Content-Type": file[1],
			"Content-Length": body.length,
			"Cache-Control": "no-store",
		});
		res.end(req.method === "HEAD" ? undefined : body);
	} catch (error) {
		console.error(`Failed to serve ${pathname}:`, error);
		res.writeHead(500).end("Internal server error");
	}
});

server.on("upgrade", routeUpgrade);
function removePidFile() {
	try {
		if (readFileSync(pidFile, "utf8").trim() === String(process.pid)) {
			unlinkSync(pidFile);
		}
	} catch (error) {
		if (error.code !== "ENOENT") {
			console.error("Failed to remove Jelly PID file:", error);
		}
	}
}

process.on("exit", removePidFile);
process.on("SIGTERM", () => process.exit(0));
server.listen(port, "0.0.0.0", () => {
	writeFileSync(pidFile, `${process.pid}\n`);
	console.log(`Jelly is listening on port ${port}`);
});
