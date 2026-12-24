import {join} from "node:path";

// Keep existing installed skill invocations working while the shared CLI becomes the entry point.
export function runLegacy(command: string, args: string[]) {
    const mapped = command === "dependencies"
        ? args[0] === "--composer-graph" ? ["dependencies", "composer-graph", ...args.slice(1)] : ["dependencies", "analyze", ...args]
        : command === "plan-execution" ? ["plans", "preflight", ...args] : [command, ...args];
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, "cli.ts"), ...mapped], {stdout: "inherit", stderr: "inherit"});
    process.exitCode = result.exitCode;
}
