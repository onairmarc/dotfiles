import {afterEach, expect, test} from "bun:test";
import {chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname, join} from "node:path";
import {assignment, blocks, check, inspect, outline, split} from "./plans.ts";
import {preflight} from "./plan-execution.ts";
import {inventory} from "./inventory.ts";
import {render, validate} from "./scaffold.ts";
import {analyze, composerGraph} from "./dependencies.ts";
import {discover} from "./discovery.ts";
import {matchTests} from "./test-inventory.ts";
import * as sdk from "./index.ts";

const root = join(import.meta.dir, "../skills");

test("dependency tiers preserve bridges, remove redundant links, and reject cycles", () => {
    const graph = {a: ["b", "c"], b: ["bridge"], bridge: ["other", "c"], other: ["bridge"], c: []};
    expect(analyze(graph, ["a", "b", "c"])).toEqual({tiers: [["c"], ["b"], ["a"]], blockers: [["c", "b"], ["b", "a"]]});
    expect(() => analyze({...graph, c: ["a"]}, ["a", "b", "c"])).toThrow("cycle");
    expect(() => analyze(graph, ["missing"])).toThrow("absent");
});

test("Composer graph includes production and development requirements and rejects malformed input", () => {
    const graph = composerGraph({
        packages: [{name: "org/a", require: {"org/b": "^1", php: "^8"}}, {name: "org/b"}],
        "packages-dev": [{name: "org/test", require: {"org/a": "^1"}}],
    });
    expect({...graph}).toEqual({"org/a": ["org/b", "php"], "org/b": [], "org/test": ["org/a"]});
    expect(analyze(graph, ["org/a", "org/b", "org/test"]).tiers).toEqual([["org/b"], ["org/a"], ["org/test"]]);
    expect(() => composerGraph({packages: [{name: "a"}, {name: "a"}]})).toThrow("duplicate");
    expect(() => composerGraph({packages: [{name: "a", require: []}]})).toThrow("requirements");
    expect(() => composerGraph({packages: {}})).toThrow("package lists");
});

test("test inventory returns all existing matches and their changed status", () => {
    expect(matchTests(
        [{source: "a.ts", tests: ["a.test.ts", "a.spec.ts", "a.test.ts"]}, {source: "b.ts", tests: ["b.test.ts"]}],
        ["a.test.ts", "a.spec.ts"], ["a.spec.ts"],
    )).toEqual([
        {source: "a.ts", matches: [{path: "a.test.ts", changed: false}, {path: "a.spec.ts", changed: true}]},
        {source: "b.ts", matches: []},
    ]);
});
const skills = inventory(root);
const dirs: string[] = [];
function fixture() {
    const dir = mkdtempSync(join(tmpdir(), "skill-test-"));
    dirs.push(dir);
    return dir;
}
afterEach(() => {
    for (const dir of dirs.splice(0)) {
        rmSync(dir, {recursive: true, force: true});
    }
});

test("inventory follows directory links once and validates metadata", () => {
    const dir = fixture();
    const target = dirname(skills[0].path);
    symlinkSync(target, join(dir, "a"), "dir");
    symlinkSync(target, join(dir, "b"), "dir");
    symlinkSync(dir, join(dir, "loop"), "dir");
    expect(inventory(dir).map(s => s.name)).toEqual([skills[0].name]);
    expect(new Set(skills.map(s => s.name)).size).toBe(skills.length);
    writeFileSync(join(dir, "SKILL.md"), "---\nname: bad\n---");
    expect(() => inventory(dir)).toThrow("Invalid skill metadata");
});

test("skill audit discovery inventories resources without repeating linked directories", () => {
    const dir = fixture();
    const skill = join(dir, "group", "example");
    mkdirSync(join(skill, "resources"), {recursive: true});
    writeFileSync(join(skill, "SKILL.md"),
        "---\nname: example\ndescription: Example skill\n---\n[reference](resources/reference.md) [missing](missing.md) [dynamic]({path})\n");
    writeFileSync(join(skill, "resources", "reference.md"), "# Reference\n");
    symlinkSync(join(skill, "resources"), join(skill, "alias"), "dir");
    symlinkSync(skill, join(dir, "duplicate"), "dir");
    const found = discover(dir);
    expect(found).toHaveLength(1);
    expect(found[0].name).toBe("example");
    expect(found[0].files.filter(path => path.endsWith("SKILL.md"))).toHaveLength(1);
    expect(found[0].files.filter(path => path.endsWith("reference.md"))).toHaveLength(1);
    expect(found[0].references.map(reference => reference.status)).toEqual(["found", "missing", "dynamic"]);
    symlinkSync(join(dir, "missing"), join(skill, "broken"), "dir");
    expect(() => discover(dir)).toThrow();
});

test("SDK commands work through an installed skill link from another directory", () => {
    const dir = fixture();
    const link = join(dir, "planning-commons");
    symlinkSync(join(root, "planning/planning-commons"), link, "dir");
    const template = join(dir, "template.md");
    writeFileSync(template, "Hello {{NAME}}");
    const run = (module: string, ...args: string[]) => {
        const result = Bun.spawnSync([
            "bash", "-c", 'SDK="$(cd -P "$1" && pwd -P)/../../../sdk"; exec bun "$SDK/$2" "${@:3}"',
            "sdk-test", link, module, ...args,
        ], {cwd: dir});
        expect(result.exitCode).toBe(0);
        return result.stdout.toString().trim();
    };
    expect(JSON.parse(run("inventory.ts", root)).length).toBe(skills.length);
    expect(JSON.parse(run("discovery.ts", root)).length).toBe(skills.length);
    expect(run("scaffold.ts", "render", template, JSON.stringify({values: {NAME: "world"}, generated: []}))).toBe("Hello world");
    expect(JSON.parse(run("dependencies.ts", '{"a":[]} ', "a"))).toEqual({tiers: [["a"]], blockers: []});
    expect(JSON.parse(run("test-inventory.ts", '{"candidates":[],"existing":[],"changed":[]}'))).toEqual([]);
    expect(run("plans.ts", "blocks", "bun test")).toContain("## Delivery constraints");
    expect(JSON.parse(run("cli.ts", "inventory", root)).length).toBe(skills.length);
    expect(JSON.parse(run("cli.ts", "discovery", root)).length).toBe(skills.length);
    expect(run("cli.ts", "scaffold", "render", template, '{"values":{"NAME":"world"},"generated":[]}')).toBe("Hello world");
    expect(JSON.parse(run("cli.ts", "dependencies", "analyze", '{"a":[]}', "a"))).toEqual({tiers: [["a"]], blockers: []});
    expect(JSON.parse(run("cli.ts", "test-inventory", '{"candidates":[],"existing":[],"changed":[]}'))).toEqual([]);
    expect(run("cli.ts", "plans", "blocks", "bun test")).toContain("## Delivery constraints");
    expect(run("cli.ts", "plans", "blocks", "bun test")).toContain("ai plans preflight");
    expect(run("cli.ts", "plans", "--help")).toContain("preflight");
    expect(sdk.plans.outline("## First")).toEqual([{heading: "First", line: 1}]);
    const invalid = Bun.spawnSync([
        "bash", "-c", 'SDK="$(cd -P "$1" && pwd -P)/../../../sdk"; exec bun "$SDK/dependencies.ts" "$2" "$3"',
        "sdk-test", link, '{"a":["a"]}', "a",
    ], {cwd: dir});
    expect(invalid.exitCode).not.toBe(0);
    expect(invalid.stderr.toString()).toContain("Dependency cycle");
});

const routes: Record<string, Record<number, string>> = {
    "tanstack-optimization": {99: "Step 2", 119: "Coexistence", 131: "Query", 155: "Table", 167: "Router", 179: "Form", 191: "Virtual", 203: "Step 3", 272: "Step 4"},
    "react-optimization": {74: "Step 1.5", 90: "Step 1.6", 214: "Waterfalls", 224: "Server", 235: "Client", 244: "Inertia", 290: "Step 3", 355: "Step 4"},
    "cs-optimization": {70: "Step 1.5", 87: "Step 2", 110: "Persistence", 119: "O(N)", 229: "Step 3", 292: "Step 4"},
    "avalonia-optimization": {81: "Step 2", 142: "AXAML", 153: "Step 3", 221: "Step 4"},
    "laravel-optimization": {119: "Database", 133: "Routing", 139: "Architecture", 150: "Disambiguation", 185: "Step 3", 228: "Step 4"},
    "filament-service-conversion": {67: "Standards reconciliation", 83: "Step 2", 118: "Live-binding", 126: "Step 3"},
    "no-db-constraints": {109: "Step 1", 128: "Step 2", 321: "Step 6", 356: "Guidelines"},
    "livewire-upgrade-analysis": {189: "Step 1", 199: "Step 1b", 222: "Step 2", 232: "Step 3", 242: "Step 4", 274: "Archived", 535: "Guidelines"},
};
for (const [name, boundaries] of Object.entries(routes)) {
    test(`${name} routes cover active sections and match their boundaries`, () => {
        const path = skills.find(skill => skill.name === name)!.path;
        const router = readFileSync(path, "utf8");
        const lines = readFileSync(join(dirname(path), "reference.md"), "utf8").split("\n");
        for (const [number, heading] of Object.entries(boundaries)) {
            expect(lines[Number(number) - 1]).toContain(heading);
        }
        const ranges = [...router.matchAll(/(\d+)–(\d+|end)/g)].map(([, a, b]) => [Number(a), b === "end" ? lines.length : Number(b)]);
        const uncovered = lines.flatMap((line, i) => {
            if (i < 5 || !line.trim() || line === "---" || (name === "livewire-upgrade-analysis" && i >= 273 && i < 534)) {
                return [];
            }
            return ranges.some(([start, end]) => start <= i + 1 && i + 1 <= end) ? [] : [i + 1];
        });
        expect(uncovered).toEqual([]);
    });
}

const slices = [{slug: "first", blockedBy: ["second"]}, {slug: "second", blockedBy: []}, {slug: "third", blockedBy: []}];

test("plan outline indexes headings outside code fences with original line numbers", () => {
    expect(outline("# Plan\r\n## First\r\n```md\r\n## Example\r\n```\r\n## First\r\n")).toEqual([
        {heading: "First", line: 2}, {heading: "First", line: 6},
    ]);
    expect(() => outline("## Plan\n~~~\n## Example")).toThrow("Unclosed");
});
const runner = "bun test";
const content = ["Context", "Steps", "Owned master-plan scope", "Contracts", "Failure behavior", "Verification", "Documentation", "Acceptance Criteria"]
    .map(name => `## ${name}\n\nConcrete ${name}`).join("\n\n");
const plans: Record<string, string> = Object.fromEntries(split(slices).headers.map(({file, header}) =>
    [file, [`# ${file}`, header, ...blocks(runner), content, "## Execution checklist\n\n1. Implement.\n2. Verify."].join("\n\n---\n\n")]));

test("split, validate, resume and assemble a full assignment without executing it", () => {
    expect(check(plans, runner)).toEqual(["02-second.md", "01-first.md", "03-third.md"]);
    expect(check(plans, runner, ["02-second.md"])).toEqual(["01-first.md", "03-third.md"]);
    const prompt = assignment("02-second.md", plans["02-second.md"], ["guard.md"], "existing work");
    for (const text of ["1. Implement.\n2. Verify.", "guard.md", "existing work", "02-second.md", "RESULT:", "TESTS:", "FILES:"]) {
        expect(prompt).toContain(text);
    }
    expect(prompt).not.toContain("<exhaustive");
    expect(prompt).not.toContain("{{COMMON_PROMPT}}");
    const partial = assignment("dir/02-second.md", plans["02-second.md"], [], "changed", {
        mode: "partial", status: ["verified complete", "unverified"], completed: "done items", remaining: "open items",
    });
    for (const value of ["done items", "open items", "[unverified]", "dir/.agent-instructions.md"]) {
        expect(partial).toContain(value);
    }
    const retry = assignment("dir/02-second.md", plans["02-second.md"], [], "changed", {
        mode: "retry", status: ["incomplete", "unverified"], failure: "failed $&", diagnosis: "repeat step",
    });
    for (const value of ["failed $&", "repeat step", "[incomplete]"]) {
        expect(retry).toContain(value);
    }
    expect(() => assignment("old.md", plans["02-second.md"], [], "changed", {mode: "retry", status: []})).toThrow("Missing status");
    expect(() => assignment("old.md", content, [], "none")).toThrow("legacy");
});

test("plan inspection returns validated inventory and preserves completed dependencies", () => {
    const result = inspect(plans, runner, ["02-second.md"]);
    expect(result.order).toEqual(["01-first.md", "03-third.md"]);
    expect(result.done).toEqual(["02-second.md"]);
    expect(result.inventory[0]).toEqual({
        file: "01-first.md", sequence: 1, title: "01-first.md", blockedBy: ["02-second.md"], blocks: [],
    });
    expect(() => inspect(plans, runner, ["unknown.md"])).toThrow("Unknown");
});

test("execution preflight detects branch, detached HEAD, ambiguous main and Qlty prerequisites", () => {
    const dir = fixture();
    const git = (...args: string[]) => {
        const result = Bun.spawnSync(["git", "-C", dir, ...args]);
        expect(result.exitCode).toBe(0);
    };
    git("init", "-b", "main");
    git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "--allow-empty", "-m", "initial");
    const bin = join(dir, "bin");
    mkdirSync(bin);
    let result = preflight(dir, bin);
    expect(result.branch).toMatchObject({name: "main", main: "main", action: "create_branch"});
    expect(result.qlty).toEqual({cliAvailable: false, configPresent: false, qualified: false, baseline: "not_run"});
    writeFileSync(join(bin, "qlty"), "#!/bin/sh\nexit 0\n");
    chmodSync(join(bin, "qlty"), 0o755);
    expect(preflight(dir, bin).qlty).toMatchObject({cliAvailable: true, configPresent: false, qualified: false});
    mkdirSync(join(dir, ".qlty"));
    writeFileSync(join(dir, ".qlty", "qlty.toml"), "");
    expect(preflight(dir, "").qlty).toMatchObject({cliAvailable: false, configPresent: true, qualified: false});
    expect(preflight(dir, "bin").qlty?.qualified).toBe(true);
    git("checkout", "-b", "feature");
    result = preflight(dir, bin);
    expect(result.branch).toMatchObject({name: "feature", main: "main", action: "continue"});
    expect(result.qlty?.qualified).toBe(true);
    git("branch", "master");
    expect(preflight(dir, bin).branch).toMatchObject({main: null, action: "stop"});
    const ambiguous = Bun.spawnSync(["bun", join(import.meta.dir, "cli.ts"), "plans", "preflight", dir]);
    expect(ambiguous.exitCode).toBe(1);
    expect(JSON.parse(ambiguous.stdout.toString())).toMatchObject({branch: {main: null, action: "stop"}});
    git("symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(preflight(dir, bin).branch).toMatchObject({main: "main", mainSource: "origin/HEAD", action: "continue"});
    git("checkout", "--detach");
    expect(preflight(dir, bin).branch).toMatchObject({detached: true, action: "stop"});
    expect(preflight(join(dir, "missing"), bin).ok).toBe(false);
});

test("plan inspection CLI returns structured success and failure", () => {
    const dir = fixture();
    for (const [file, text] of Object.entries(plans)) {
        writeFileSync(join(dir, file), text);
    }
    writeFileSync(join(dir, "plan.md"), "must not be read");
    writeFileSync(join(dir, ".agent-instructions.md"), "must not be read");
    const run = () => Bun.spawnSync(["bun", join(import.meta.dir, "cli.ts"), "plans", "inspect", dir, runner, "{}"]);
    const valid = run();
    expect(valid.exitCode).toBe(0);
    expect(JSON.parse(valid.stdout.toString())).toMatchObject({ok: true, order: ["02-second.md", "01-first.md", "03-third.md"]});
    writeFileSync(join(dir, "04-invalid.md"), "invalid");
    const invalid = run();
    expect(invalid.exitCode).not.toBe(0);
    expect(JSON.parse(invalid.stdout.toString())).toMatchObject({ok: false, error: expect.stringContaining("Invalid")});
});

test("require ordered checklists for new splits and preserve exact block spacing", () => {
    const file = "01-first.md";
    const change = (from: string, to: string) => ({...plans, [file]: plans[file].replace(from, to)});
    const old = change("## Execution checklist", "## Extra");
    expect(() => check(old, runner)).toThrow("checklist");
    expect(check(old, runner, [], undefined, true)).toEqual(check(plans, runner));
    expect(() => check(change("2. Verify.", "3. Verify."), runner)).toThrow("Nonsequential");
    expect(() => check(change("## Parallel execution\n", "## Parallel execution\n\n"), runner)).toThrow("Parallel execution");
});

test("reject cycles, missing blockers, duplicate edges, incomplete plans and changed canonical blocks", () => {
    expect(() => split([{slug: "one", blockedBy: ["one"]}])).toThrow("cycle");
    expect(() => split([slices[0]])).toThrow("Unknown dependency");
    expect(() => split([...slices, {slug: "more", blockedBy: ["first", "first"]}])).toThrow("Duplicate edge");
    for (const [from, to] of [["02-second.md", "none"], ["## Documentation", "## Other"], ["observable.", "unobservable."], ["Never run different", "Run different"]]) {
        const broken = plans["01-first.md"].replace(from, to);
        expect(broken).not.toBe(plans["01-first.md"]);
        expect(() => check({...plans, "01-first.md": broken}, runner)).toThrow();
    }
});

test("render nested generation tokens literally and reject unresolved values", () => {
    expect(render("{{NAME}} {{GEN:use {{NAME}}}}", {NAME: "$&"}, ["example"])).toBe("$& example");
    expect(() => render("{{NAME}}", {}, [])).toThrow("Missing");
    expect(() => render("{{GEN:value}}", {}, ["TODO"])).toThrow("Unresolved");
});

test("scaffold verification checks the selected policies, modules and links", () => {
    const dir = fixture();
    const put = (path: string, body: string) => {
        mkdirSync(dirname(join(dir, path)), {recursive: true});
        writeFileSync(join(dir, path), body);
    };
    for (const path of ["README.md", "AGENTS.md", "docs/glossary.md", "docs/technology-stack.md", "docs/decisions/README.md", "plans/README.md"]) {
        put(path, "# Documentation");
    }
    const files = ["code-style", "code-comments", "documentation", "simplicity-first", "version-control"].map(f => `${f}.md`);
    const policies = Object.fromEntries(files.map(file => [file, "BLOCK" as const]));
    const selection = {docs: "docs", planning: "plans", policies, mandatory: [], modules: [], replacements: {}};
    const rows = files.map(f => `| [policy](./policies/${f}) | BLOCK |`).join("\n");
    for (const file of files) {
        put(`docs/policies/${file}`, "> Severity for plan review: **BLOCK**.");
    }
    const index = `## Mandatory policies (always read)\n${rows}\n## Policies\n${rows}`;
    put("docs/policies.md", index);
    expect(validate(dir, selection)).toEqual([]);
    put("docs/policies.md", `${index}\n${rows.split("\n")[0]}`);
    put("docs/policies/documentation.md", "TODO [missing](missing.md) [heading](../glossary.md#bad)");
    const errors = validate(dir, {...selection, modules: ["app"], mandatory: ["missing.md"], replacements: {"other.md": "missing.md"}}).join("\n");
    for (const error of ["duplicate", "Mandatory", "Supersession", "Missing:", "Severity", "Unfinished", "broken link", "missing anchor"]) {
        expect(errors).toContain(error);
    }
});
