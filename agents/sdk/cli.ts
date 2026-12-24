import {Command} from "commander";
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {analyze, composerGraph} from "./dependencies.ts";
import {discover} from "./discovery.ts";
import {inventory} from "./inventory.ts";
import {preflight} from "./plan-execution.ts";
import {completionEligibility, instructions, parseResult, retryGate} from "./plan-execution-state.ts";
import {compareSnapshots, snapshot} from "./plan-snapshot.ts";
import {assignment, blocks, check, inspect, outline, split} from "./plans.ts";
import {render, validate} from "./scaffold.ts";
import {matchTests} from "./test-inventory.ts";

const read = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const inputText = (path: string) => path === "-" ? readFileSync(0, "utf8") : readFileSync(path, "utf8");
const json = (value: unknown) => console.log(JSON.stringify(value, null, 2));

export function createProgram() {
    const program = new Command("skill-sdk").description("Deterministic helpers for agent skills").showHelpAfterError();
    program.command("inventory <directory>").description("List skill metadata").action(path => json(inventory(path)));
    program.command("discovery <directory>").description("List skill files and candidate references").action(path => json(discover(path)));

    const dependencies = program.command("dependencies").description("Analyze package dependencies");
    dependencies.command("composer-graph <lockfile>").action(path => json(composerGraph(JSON.parse(read(path)))));
    dependencies.command("analyze <graph> [tracked...]").action((graph, tracked) => json(analyze(JSON.parse(graph), tracked)));

    program.command("test-inventory <input>").description("Match test candidates").action(input => {
        const {candidates, existing, changed} = JSON.parse(input);
        if (!Array.isArray(candidates) || !Array.isArray(existing) || !Array.isArray(changed)) {
            throw Error("Invalid test inventory");
        }
        json(matchTests(candidates, existing, changed));
    });

    const scaffold = program.command("scaffold").description("Render and check standards templates");
    scaffold.command("render <template> <input>").action((path, input) => {
        const {values, generated} = JSON.parse(input);
        console.log(render(read(path), values, generated));
    });
    scaffold.command("check <root> <input>").action((root, input) => {
        const errors = validate(root, JSON.parse(input));
        if (errors.length) {
            throw Error(errors.join("\n"));
        }
        console.log("Scaffold checks passed");
    });

    const plans = program.command("plans").description("Inspect and prepare split plans");
    plans.command("split <slices>").action(input => json(split(JSON.parse(input))));
    plans.command("outline <file>").action(path => json(outline(read(path))));
    plans.command("blocks <runner>").action(runner => console.log(blocks(runner).join("\n\n---\n\n")));
    for (const action of ["check", "inspect"] as const) {
        plans.command(`${action} <directory> <runner> [options]`).action((directory, runner, options = "{}") => {
            try {
                const {done, groundwork, legacy} = JSON.parse(options);
                const files = readdirSync(directory).filter(file => file.endsWith(".md") && !["plan.md", ".agent-instructions.md"].includes(file));
                const input = Object.fromEntries(files.map(file => [file, read(join(directory, file))]));
                if (action === "inspect") {
                    json({ok: true, ...inspect(input, runner, done, groundwork, legacy)});
                } else {
                    console.log(check(input, runner, done, groundwork, legacy));
                }
            } catch (error) {
                if (action !== "inspect") {
                    throw error;
                }
                json({ok: false, error: error instanceof Error ? error.message : String(error)});
                process.exitCode = 1;
            }
        });
    }
    plans.command("assignment <file> <evidence> [options]").action((file, evidence, options = "{}") => {
        const {guardrails = [], progress} = JSON.parse(options);
        if (!/^\d\d-.*\.md$/.test(file.split(/[/\\]/).pop()!) || !evidence) {
            throw Error("Supply a sub-plan and evidence");
        }
        console.log(assignment(file, read(file), guardrails, evidence, progress));
    });
    plans.command("preflight [directory]").description("Check branch and Qlty prerequisites").action((directory = ".") => {
        const result = preflight(directory);
        json(result);
        if (!result.ok || result.branch?.action === "stop") {
            process.exitCode = 1;
        }
    });
    plans.command("snapshot [directory]").description("Capture the working-tree state").action((directory = ".") => json(snapshot(directory)));
    plans.command("compare-snapshots <before> <after>").description("Compare snapshot JSON files").action((before, after) =>
        json(compareSnapshots(JSON.parse(inputText(before)), JSON.parse(inputText(after)))));
    plans.command("parse-result <file>").description("Inspect an agent result; use - for stdin").action(file => json(parseResult(inputText(file))));
    plans.command("retry-gate <file>").description("Check failed-attempt history JSON; use - for stdin").action(file =>
        json(retryGate(JSON.parse(inputText(file)))));
    plans.command("completion <file>").description("Check inventory and completion-record JSON; use - for stdin").action(file => {
        const {inventory, records} = JSON.parse(inputText(file));
        json(completionEligibility(inventory, records));
    });
    plans.command("instructions <file>").description("Render shared instructions from JSON; use - for stdin").action(file => {
        const {conventions, guardrails, qlty} = JSON.parse(inputText(file));
        console.log(instructions(conventions, guardrails, qlty));
    });
    return program;
}

if (import.meta.main) {
    try {
        createProgram().parse(process.argv.slice(2), {from: "user"});
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
    }
}
