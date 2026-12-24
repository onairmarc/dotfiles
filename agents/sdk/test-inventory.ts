import {runLegacy} from "./legacy.ts";

type Candidate = { source: string; tests: string[] };

export function matchTests(candidates: Candidate[], existing: string[], changed: string[]) {
    const files = new Set(existing);
    const changes = new Set(changed);

    return candidates.map(({source, tests}) => ({
        source,
        matches: [...new Set(tests)].filter(path => files.has(path)).map(path => ({path, changed: changes.has(path)})),
    }));
}

if (import.meta.main) {
    runLegacy("test-inventory", Bun.argv.slice(2));
}
