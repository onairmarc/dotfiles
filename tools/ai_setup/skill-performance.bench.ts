import {strict as assert} from "node:assert";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {assignment, blocks, check, split} from "../../agents/skills/planning/planning-commons/plans.ts";

// Run from the repo root with two fixed Git revisions. First samples include startup, without forcing an OS cache flush.
const [base, head] = Bun.argv.slice(2);
if (!base || !head) throw Error("Supply base and head commit IDs");

function git(...args: string[]) {
    const result = Bun.spawnSync(["git", ...args]);
    if (result.exitCode) throw Error(result.stderr.toString());
    return result.stdout.toString();
}

function measure(label: string, run: () => string) {
    let first = "";
    const times: number[] = [];
    for (let i = 0; i < 6; i++) {
        const start = performance.now();
        const value = run();
        times.push(performance.now() - start);
        if (i === 0) first = value;
        else assert(value === first, `${label} changed across repetitions`);
    }
    const warm = times.slice(1).sort((a, b) => a - b);
    console.log(`${label}: first ${times[0].toFixed(2)} ms; warm median ${warm[2].toFixed(2)} ms; ${Buffer.byteLength(first)} bytes`);
    return first;
}

const revisions = `${base}...${head}`;
const files = git("diff", "--name-only", "--diff-filter=AM", "-z", revisions, "--", "agents/skills").split("\0").filter(Boolean).slice(0, 100);
assert.equal(files.length, 100, "Choose a revision range with 100 added or modified skill files");

function diff(size: number) {
    let result = "";
    for (let i = 0; i < files.length; i += size) result += git("diff", revisions, "--", ...files.slice(i, i + size));
    return result;
}

assert(measure("100 single-file diffs", () => diff(1)) === measure("5 batches of 20", () => diff(20)), "Patch mismatch");

const root = "agents/skills";
const read = (path: string) => readFileSync(join(root, path), "utf8");
const tanstack = "optimization/tanstack-optimization";
const react = "optimization/react-optimization";
const previous = [tanstack, react].map(skill => git("show", `${head}:${root}/${skill}/SKILL.md`)).join("");
console.log(`Previous TanStack + React entry files: ${Buffer.byteLength(previous)} bytes`);
const audit = measure("Query + Vite React audit-only instructions", () => {
    const selected = (skill: string, ranges: number[][]) => {
        const lines = read(`${skill}/reference.md`).split("\n");
        return read(`${skill}/SKILL.md`) + ranges.map(([a, b]) => lines.slice(a - 1, b).join("\n")).join("\n");
    };
    return read("planning/planning-commons/discovery.md") + selected(tanstack, [[3, 154], [203, 271]]) +
        selected(react, [[6, 74], [91, 228], [240, 248], [295, 359]]);
});
for (const rule of ["QueryClient", "General React", "Waterfalls", "Client data", "Audit results"]) assert(audit.includes(rule));
assert(!audit.includes("Hard constraints to embed"));

const slices = Array.from({length: 30}, (_, i) => ({slug: `feature-${i}`, blockedBy: i ? [`feature-${i - 1}`] : []}));

function build() {
    const {headers} = split(slices);
    const shared = blocks("bun test");
    const sections = ["Context", "Owned master-plan scope", "Contracts", "Failure behavior", "Steps", "Verification", "Documentation", "Acceptance Criteria"];
    return Object.fromEntries(headers.map(({file, header}) => [file, [
        `# ${file}`, header, ...shared, ...sections.map(section => `## ${section}\n\n${section} for ${file}`),
        "## Execution checklist\n\n1. Implement the feature.\n2. Verify the behavior.",
    ].join("\n\n---\n\n")]));
}

const docs = Object.values(build());

function claims(passes: number) {
    const claims = new Set<string>();
    for (let i = 0; i < passes; i++) {
        for (const plan of docs) for (const line of plan.split("\n")) if (line.includes(" for ") && line.endsWith(".md")) claims.add(line);
    }
    assert.equal(claims.size, 240);
    return [...claims].join("\n");
}

assert(measure("30 in-memory plans, two passes", () => claims(2)) === measure("30 in-memory plans, one pass", () => claims(1)));
measure("30 slices: split, validate, order, assemble assignments", () => {
    const plans = build();
    const order = check(plans, "bun test");
    assert.deepEqual(order, Object.keys(plans));
    return order.map(file => assignment(file, plans[file], [], "pending")).join("");
});
