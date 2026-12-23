import {readFileSync} from "node:fs";

export function analyze(graph: Record<string, string[]>, tracked: string[]) {
    const pending = new Set(tracked);
    const edges = new Map<string, Set<string>>();

    for (const name of pending) {
        if (!Object.hasOwn(graph, name)) {
            throw Error(`Tracked package absent from lockfile: ${name}`);
        }

        const dependencies = new Set<string>();
        const seen = new Set<string>();
        const queue = [...graph[name]];
        while (queue.length) {
            const target = queue.pop()!;
            if (pending.has(target)) {
                dependencies.add(target);
            } else if (!seen.has(target) && Object.hasOwn(graph, target)) {
                seen.add(target);
                queue.push(...graph[target]);
            }
        }

        edges.set(name, dependencies);
    }

    const tiers: string[][] = [];
    const blockers: [string, string][] = [];
    const ancestors = new Map<string, Set<string>>();

    while (pending.size) {
        const ready = [...pending].filter(name => [...edges.get(name)!].every(dep => !pending.has(dep))).sort();
        if (!ready.length) {
            throw Error(`Dependency cycle blocks: ${[...pending].join(", ")}`);
        }

        tiers.push(ready);

        for (const name of ready) {
            const direct = edges.get(name)!;
            const indirect = new Set([...direct].flatMap(dep => [...ancestors.get(dep)!]));

            for (const dep of direct) {
                if (!indirect.has(dep)) {
                    blockers.push([dep, name]);
                }
            }

            ancestors.set(name, new Set([...direct, ...indirect]));
            pending.delete(name);
        }
    }

    return {tiers, blockers};
}

export function composerGraph(lock: unknown) {
    if (!lock || typeof lock !== "object" || Array.isArray(lock)) {
        throw Error("Invalid Composer lockfile");
    }

    const data = lock as Record<string, unknown>;
    if (!Array.isArray(data.packages) || (data["packages-dev"] !== undefined && !Array.isArray(data["packages-dev"]))) {
        throw Error("Invalid Composer package lists");
    }

    const graph: Record<string, string[]> = Object.create(null);

    for (const item of [...data.packages, ...(data["packages-dev"] ?? []) as unknown[]]) {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw Error("Invalid Composer package");
        }

        const pkg = item as Record<string, unknown>;
        if (typeof pkg.name !== "string" || !pkg.name || Object.hasOwn(graph, pkg.name)) {
            throw Error("Invalid or duplicate Composer package name");
        }

        if (pkg.require !== undefined && (!pkg.require || typeof pkg.require !== "object" || Array.isArray(pkg.require))) {
            throw Error(`Invalid requirements: ${pkg.name}`);
        }

        graph[pkg.name] = Object.keys(pkg.require ?? {});
    }

    return graph;
}

if (import.meta.main) {
    const [graph, ...tracked] = Bun.argv.slice(2);
    if (graph === "--composer-graph") {
        if (tracked.length !== 1) {
            throw Error("Supply one Composer lockfile");
        }

        console.log(JSON.stringify(composerGraph(JSON.parse(readFileSync(tracked[0], "utf8")))));
    } else {
        console.log(JSON.stringify(analyze(JSON.parse(graph), tracked)));
    }
}