export function analyze(graph: Record<string, string[]>, tracked: string[]) {
    const pending = new Set(tracked);
    const edges = new Map<string, Set<string>>();
    for (const name of pending) {
        if (!Object.hasOwn(graph, name)) throw Error(`Tracked package absent from lockfile: ${name}`);
        const dependencies = new Set<string>();
        const seen = new Set<string>();
        const queue = [...graph[name]];
        while (queue.length) {
            const target = queue.pop()!;
            if (pending.has(target)) dependencies.add(target);
            else if (!seen.has(target) && Object.hasOwn(graph, target)) {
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
        if (!ready.length) throw Error(`Dependency cycle blocks: ${[...pending].join(", ")}`);
        tiers.push(ready);
        for (const name of ready) {
            const direct = edges.get(name)!;
            const indirect = new Set([...direct].flatMap(dep => [...ancestors.get(dep)!]));
            for (const dep of direct) if (!indirect.has(dep)) blockers.push([dep, name]);
            ancestors.set(name, new Set([...direct, ...indirect]));
            pending.delete(name);
        }
    }
    return {tiers, blockers};
}

if (import.meta.main) {
    const [graph, ...tracked] = Bun.argv.slice(2);
    console.log(JSON.stringify(analyze(JSON.parse(graph), tracked)));
}
