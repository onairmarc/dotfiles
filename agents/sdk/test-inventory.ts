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
    const [input] = Bun.argv.slice(2);
    if (!input) {
        throw Error("Supply JSON with candidates, existing, and changed arrays");
    }

    const {candidates, existing, changed} = JSON.parse(input);
    if (!Array.isArray(candidates) || !Array.isArray(existing) || !Array.isArray(changed)) {
        throw Error("Invalid test inventory");
    }

    console.log(JSON.stringify(matchTests(candidates, existing, changed)));
}