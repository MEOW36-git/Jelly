import { readFile, unlink } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const pidFile = new URL("./.jelly.pid", import.meta.url);

async function removePidFile() {
	try {
		await unlink(pidFile);
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
	}
}

let pid;
try {
	pid = Number((await readFile(pidFile, "utf8")).trim());
} catch (error) {
	if (error.code === "ENOENT") {
		console.log("Jelly is not running.");
		process.exit(0);
	}
	throw error;
}

if (!Number.isSafeInteger(pid) || pid < 1) {
	throw new Error("Jelly PID file is invalid. Remove .jelly.pid and try again.");
}

try {
	process.kill(pid, "SIGTERM");
} catch (error) {
	if (error.code === "ESRCH") {
		await removePidFile();
		console.log("Removed stale Jelly PID file.");
		process.exit(0);
	}
	throw error;
}

for (let attempt = 0; attempt < 50; attempt++) {
	try {
		process.kill(pid, 0);
	} catch (error) {
		if (error.code === "ESRCH") {
			await removePidFile();
			console.log("Jelly stopped.");
			process.exit(0);
		}
		throw error;
	}
	await delay(100);
}

throw new Error(`Jelly process ${pid} did not stop within 5 seconds.`);
