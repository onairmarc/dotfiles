import {accessSync, constants, statSync} from "node:fs";
import {join, resolve} from "node:path";
import {runLegacy} from "./legacy.ts";

function executableOnPath(name: string, path: string, root: string) {
    return path.split(":").some(directory => {
        const candidate = resolve(root, directory || ".", name);
        try {
            accessSync(candidate, constants.X_OK);
            return statSync(candidate).isFile();
        } catch {
            return false;
        }
    });
}

export function preflight(directory: string, path = process.env.PATH ?? "") {
    const git = (...args: string[]) => {
        const result = Bun.spawnSync(["git", "-C", directory, ...args]);
        return {ok: result.exitCode === 0, output: result.stdout.toString().trim(), error: result.stderr.toString().trim()};
    };
    const root = git("rev-parse", "--show-toplevel");
    if (!root.ok) {
        return {ok: false, error: root.error || "Unable to find repository root"};
    }

    const head = git("symbolic-ref", "--quiet", "--short", "HEAD");
    const detached = !head.ok;
    const remote = git("symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD");
    const remoteMain = remote.ok && remote.output.startsWith("origin/") ? remote.output.slice("origin/".length) : null;
    const candidates = ["main", "master"].filter(name =>
        git("show-ref", "--verify", "--quiet", `refs/heads/${name}`).ok || (!detached && head.output === name));
    const main = remoteMain ?? (candidates.length === 1 ? candidates[0] : null);
    const mainSource = remoteMain ? "origin/HEAD" : main ? "local branch" : null;
    const action = detached || !main ? "stop" : head.output === main ? "create_branch" : "continue";
    const reasons = [
        ...(detached ? ["Detached HEAD"] : []),
        ...(!main ? ["Repository main branch could not be determined unambiguously"] : []),
    ];
    const cliAvailable = executableOnPath("qlty", path, root.output);
    let configPresent = false;
    try {
        configPresent = statSync(join(root.output, ".qlty", "qlty.toml")).isFile();
    } catch {
        // A missing configuration means Qlty is unavailable for this workflow.
    }

    return {
        ok: true,
        root: root.output,
        branch: {name: detached ? null : head.output, main, mainSource, detached, action, reasons},
        qlty: {cliAvailable, configPresent, qualified: cliAvailable && configPresent, baseline: "not_run"},
    };
}

if (import.meta.main) {
    runLegacy("plan-execution", Bun.argv.slice(2));
}
