import {createHash} from "node:crypto";
import {lstatSync, readFileSync, readlinkSync} from "node:fs";
import {join} from "node:path";

type Entry = {status: string; index: string[]; working: {kind: string; digest?: string; mode?: number}};
export type Snapshot = {root: string; branch: string | null; head: string | null; entries: Record<string, Entry>};

function git(directory: string, ...args: string[]) {
    const result = Bun.spawnSync(["git", "--no-optional-locks", "-C", directory, ...args]);
    if (result.exitCode !== 0) {
        throw Error(result.stderr.toString().trim() || `git ${args[0]} failed`);
    }
    return result.stdout.toString();
}

export function snapshot(directory: string): Snapshot {
    const root = git(directory, "rev-parse", "--show-toplevel").trim();
    const branchResult = Bun.spawnSync(["git", "-C", root, "symbolic-ref", "--quiet", "--short", "HEAD"]);
    const headResult = Bun.spawnSync(["git", "-C", root, "rev-parse", "--verify", "HEAD"]);
    const index = new Map<string, string[]>();
    for (const line of git(root, "ls-files", "--stage", "-z").split("\0").filter(Boolean)) {
        const tab = line.indexOf("\t");
        if (tab < 0) {
            throw Error("Malformed Git index entry");
        }
        const path = line.slice(tab + 1);
        index.set(path, [...(index.get(path) ?? []), line.slice(0, tab)]);
    }

    const entries: Record<string, Entry> = Object.create(null);
    for (const line of git(root, "status", "--porcelain=v1", "-z", "--untracked-files=all", "--no-renames").split("\0").filter(Boolean)) {
        const path = line.slice(3);
        const full = join(root, path);
        let working: Entry["working"];
        try {
            const stat = lstatSync(full);
            if (stat.isSymbolicLink()) {
                working = {kind: "symlink", digest: createHash("sha256").update(readlinkSync(full)).digest("hex")};
            } else if (stat.isFile()) {
                working = {kind: "file", mode: stat.mode & 0o777, digest: createHash("sha256").update(readFileSync(full)).digest("hex")};
            } else {
                working = {kind: stat.isDirectory() ? "directory" : "other"};
            }
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
                throw error;
            }
            working = {kind: "missing"};
        }
        entries[path] = {status: line.slice(0, 2), index: index.get(path) ?? [], working};
    }
    return {
        root,
        branch: branchResult.exitCode === 0 ? branchResult.stdout.toString().trim() : null,
        head: headResult.exitCode === 0 ? headResult.stdout.toString().trim() : null,
        entries,
    };
}

export function compareSnapshots(before: Snapshot, after: Snapshot) {
    if (before.root !== after.root || !before.entries || !after.entries) {
        throw Error("Snapshots must belong to the same repository");
    }
    const paths = [...new Set([...Object.keys(before.entries), ...Object.keys(after.entries)])].sort();
    return {
        branchChanged: before.branch !== after.branch,
        headChanged: before.head !== after.head,
        changes: paths.filter(path => JSON.stringify(before.entries[path]) !== JSON.stringify(after.entries[path]))
            .map(path => ({path, before: before.entries[path] ?? null, after: after.entries[path] ?? null})),
    };
}
