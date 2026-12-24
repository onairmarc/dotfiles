import {afterEach, expect, test} from "bun:test";
import {mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {completionEligibility, instructions, parseResult, retryGate} from "./plan-execution-state.ts";
import {compareSnapshots, snapshot} from "./plan-snapshot.ts";

const dirs: string[] = [];
function fixture() {
    const dir = mkdtempSync(join(tmpdir(), "execution-test-"));
    dirs.push(dir);
    return dir;
}
afterEach(() => {
    for (const dir of dirs.splice(0)) {
        rmSync(dir, {recursive: true, force: true});
    }
});

test("snapshots compare staged, already-dirty, untracked, deleted, and renamed paths", () => {
    const dir = fixture();
    const git = (...args: string[]) => {
        const result = Bun.spawnSync(["git", "-C", dir, ...args]);
        expect(result.exitCode).toBe(0);
    };
    git("init", "-b", "main");
    writeFileSync(join(dir, "tracked"), "initial");
    writeFileSync(join(dir, "removed"), "initial");
    writeFileSync(join(dir, "rename-old"), "initial");
    git("add", ".");
    git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-m", "initial");
    writeFileSync(join(dir, "tracked"), "dirty");
    writeFileSync(join(dir, "untracked\nfile"), "before");
    const before = snapshot(dir);
    writeFileSync(join(dir, "tracked"), "still dirty");
    writeFileSync(join(dir, "untracked\nfile"), "after");
    git("rm", "removed");
    git("mv", "rename-old", "rename-new");
    writeFileSync(join(dir, "staged"), "staged");
    git("add", "staged");
    symlinkSync("target", join(dir, "link"));
    const after = snapshot(dir);
    const difference = compareSnapshots(before, after);
    expect(difference.changes.map(change => change.path))
        .toEqual(["link", "removed", "rename-new", "rename-old", "staged", "tracked", "untracked\nfile"]);
    expect(after.entries.staged.index).toHaveLength(1);
    expect(after.entries.removed.working.kind).toBe("missing");
    expect(after.entries.link.working.kind).toBe("symlink");
    expect(difference.branchChanged).toBe(false);
    git("checkout", "-b", "feature");
    expect(compareSnapshots(after, snapshot(dir)).branchChanged).toBe(true);
    expect(() => compareSnapshots(before, {...after, root: "/other"})).toThrow("same repository");
});

test("result parsing flags missing, duplicate, unsuccessful and suspect reports", () => {
    expect(parseResult("RESULT: done\nFILES: none\nTESTS: bun test: pass").issues).toEqual([]);
    expect(parseResult("RESULT: done\nFILES: none\nTESTS:\n  bun test: pass").issues).toEqual([]);
    expect(parseResult("").issues).toContain("empty output");
    expect(parseResult("[Tool result missing due to internal error]").issues).toContain("internal tool error");
    expect(parseResult("RESULT: failed\nFILES: none\nTESTS: not run").issues).toContain("result is not done");
    expect(parseResult("RESULT: done\nRESULT: done\nFILES: none\nTESTS: pass").issues)
        .toContain("missing, empty, or duplicate RESULT block");
    expect(parseResult("RESULT: done\nFILES: none\nTESTS: failed").issues.join(" ")).toContain("review required");
});

test("retry and completion gates reject incomplete or invalid records", () => {
    expect(retryGate(["failed", "passed", "failed"])).toEqual({consecutiveFailures: 1, diagnosisRequired: false});
    expect(retryGate(["failed", "failed"])).toEqual({consecutiveFailures: 2, diagnosisRequired: true});
    expect(() => retryGate(["unknown"])).toThrow();
    expect(completionEligibility(["01.md", "02.md"], {"01.md": "done"}))
        .toEqual({eligibleForPolicyReview: false, incomplete: ["02.md"]});
    expect(completionEligibility(["01.md", "02.md"], {"01.md": "done", "02.md": "verified_complete"}))
        .toEqual({eligibleForPolicyReview: true, incomplete: []});
    expect(() => completionEligibility([], {})).toThrow();
    expect(() => completionEligibility(["01.md", "01.md"], {})).toThrow();
    expect(() => completionEligibility(["01.md"], {"02.md": "done"})).toThrow();
    expect(() => completionEligibility(["01.md"], {"01.md": "complete"})).toThrow();
});

test("instruction assembly retains canonical blocks and conditional guardrails", () => {
    const source = readFileSync(join(import.meta.dir, "../skills/planning/plan-execute/resources/agent-instructions.md"), "utf8");
    const mandatory = source.slice(source.indexOf("## Delivery constraints"), source.indexOf("## New-issue scope")).trim();
    const rendered = instructions("Use bun test.", [{path: "skill.md", trigger: "universal", rule: "Read before edits"}], true);
    expect(rendered).toContain(mandatory);
    expect(rendered).toContain("Only the agent running `plan-execute` may delete the consumed plan directory.");
    expect(rendered).toContain("ai plans preflight");
    expect(rendered).toContain("`branch.action` is `continue`");
    expect(rendered).toContain("skill.md — universal: Read before edits");
    expect(rendered).toContain("## Qlty code-smell reduction");
    expect(rendered).not.toContain("<path to each guardrail");
    const without = instructions("Use bun test.", [], false);
    expect(without).not.toContain("## Qlty code-smell reduction");
    expect(without).not.toContain("## Applicable guardrails");
    expect(() => instructions("", [], false)).toThrow();
});

test("Commander exposes execution checks and accepts file and stdin input", () => {
    const dir = fixture();
    const cli = join(import.meta.dir, "cli.ts");
    const run = (args: string[], input?: string) => Bun.spawnSync(["bun", cli, "plans", ...args], {
        stdin: input === undefined ? undefined : Buffer.from(input),
    });
    const result = run(["parse-result", "-"], "RESULT: done\nFILES: none\nTESTS: pass");
    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout.toString()).issues).toEqual([]);
    const retry = run(["retry-gate", "-"], '["failed","failed"]');
    expect(JSON.parse(retry.stdout.toString()).diagnosisRequired).toBe(true);
    const completion = run(["completion", "-"], '{"inventory":["01.md"],"records":{"01.md":"done"}}');
    expect(JSON.parse(completion.stdout.toString()).eligibleForPolicyReview).toBe(true);
    const assembly = run(["instructions", "-"], '{"conventions":"bun test","guardrails":[],"qlty":false}');
    expect(assembly.stdout.toString()).toContain("## Delivery constraints");
    const before = {root: dir, branch: "main", head: "a", entries: {}};
    writeFileSync(join(dir, "before.json"), JSON.stringify(before));
    writeFileSync(join(dir, "after.json"), JSON.stringify({...before, branch: "feature"}));
    const compare = run(["compare-snapshots", join(dir, "before.json"), join(dir, "after.json")]);
    expect(JSON.parse(compare.stdout.toString()).branchChanged).toBe(true);
    const invalid = run(["completion", "-"], '{"inventory":[],"records":{}}');
    expect(invalid.exitCode).not.toBe(0);
});

test("snapshot and compare commands report working-tree changes", () => {
    const dir = fixture();
    const init = Bun.spawnSync(["git", "-C", dir, "init", "-b", "main"]);
    expect(init.exitCode).toBe(0);
    const cli = join(import.meta.dir, "cli.ts");
    const run = (...args: string[]) => Bun.spawnSync(["bun", cli, "plans", ...args]);
    const before = run("snapshot", dir);
    expect(before.exitCode).toBe(0);
    writeFileSync(join(dir, "new file"), "content");
    const after = run("snapshot", dir);
    expect(after.exitCode).toBe(0);
    const saved = fixture();
    writeFileSync(join(saved, "before.json"), before.stdout);
    writeFileSync(join(saved, "after.json"), after.stdout);
    const difference = run("compare-snapshots", join(saved, "before.json"), join(saved, "after.json"));
    expect(difference.exitCode).toBe(0);
    expect(JSON.parse(difference.stdout.toString()).changes.map((entry: {path: string}) => entry.path)).toEqual(["new file"]);
});

test("ai forwards arguments and exit status from another directory", () => {
    const dir = fixture();
    const root = join(import.meta.dir, "../..");
    const plan = join(dir, "plan with spaces.md");
    writeFileSync(plan, "# Example\n## First\n");
    const run = (command: string, argument: string) => Bun.spawnSync([
        "zsh", "-c", `source "$DF_ROOT_DIRECTORY/shell/40_func.plugin.zsh"; ${command}`, "test", argument,
    ], {cwd: dir, env: {...process.env, DF_ROOT_DIRECTORY: root}});
    const success = run('ai plans outline "$1"', plan);
    expect(success.exitCode).toBe(0);
    expect(JSON.parse(success.stdout.toString())).toEqual([{heading: "First", line: 2}]);
    expect(run("ai plans nonexistent", "").exitCode).not.toBe(0);
});
