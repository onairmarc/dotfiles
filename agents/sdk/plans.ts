import {readdirSync, readFileSync} from "node:fs";
import {dirname, join} from "node:path";

type Node = { file: string; parents: string[]; children: string[] };

type Progress = {
    mode: "partial" | "retry";
    status: ("verified complete" | "incomplete" | "unverified")[];
    completed?: string;
    remaining?: string;
    failure?: string;
    diagnosis?: string;
    clarification?: string;
};

type Slice = { slug: string; blockedBy: string[] };

function checklistLength(value: string) {
    if (!/^1\. \S/.test(value)) {
        throw Error("Build the full checklist manually for legacy plans");
    }

    const items = [...value.matchAll(/^(\d+)\. (?=\S)/gm)];
    if (items.some(([_, number], i) => number !== String(i + 1))) {
        throw Error("Nonsequential checklist");
    }

    return items.length;
}

function order(nodes: Node[], done: string[]) {
    const pending = new Map(nodes.map(node => [node.file, node]));
    if (!nodes.length || pending.size !== nodes.length) {
        throw Error("Empty or duplicate plans");
    }

    for (const {file, parents, children} of nodes) {
        for (const edges of [parents, children]) {
            if (new Set(edges).size !== edges.length) {
                throw Error(`Duplicate edge: ${file}`);
            }
        }

        for (const parent of parents) {
            if (!pending.get(parent)?.children.includes(file)) {
                throw Error(`Missing or asymmetric edge: ${parent} -> ${file}`);
            }
        }

        for (const child of children) {
            if (!pending.get(child)?.parents.includes(file)) {
                throw Error(`Missing or asymmetric edge: ${file} -> ${child}`);
            }
        }
    }

    for (const file of done) {
        if (!pending.delete(file)) {
            throw Error(`Unknown or duplicate completed plan: ${file}`);
        }
    }

    const result: string[] = [];

    while (pending.size) {
        const next = [...pending.values()].find(node => node.parents.every(parent => !pending.has(parent)));
        if (!next) {
            throw Error(`Dependency cycle among ${[...pending.keys()].join(", ")}`);
        }

        result.push(next.file);
        pending.delete(next.file);
    }

    return result;
}

export function split(slices: Slice[]) {
    const files = new Map(slices.map(({slug}, i) => {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || i >= 99) {
            throw Error(`Invalid slug or sequence: ${slug}`);
        }

        return [slug, `${String(i + 1).padStart(2, "0")}-${slug}.md`];
    }));

    const file = (slug: string) => {
        const path = files.get(slug);
        if (!path) {
            throw Error(`Unknown dependency: ${slug}`);
        }

        return path;
    };

    const nodes = slices.map(({slug, blockedBy}) => ({
        file: file(slug),
        parents: blockedBy.map(file),
        children: slices.filter(s => s.blockedBy.includes(slug)).map(s => file(s.slug)),
    }));

    const sequence = order(nodes, []);
    const headers = nodes.map(({file, parents, children}) => ({
        file,
        header: `## Dependencies\n\n**Blocked by:** ${parents.join(", ") || "none"}\n\n**Blocks:** ${children.join(", ") || "none"}`,
    }));

    return {sequence, headers};
}

export function outline(text: string) {
    const headings: { heading: string; line: number }[] = [];
    let fence = "";

    for (const [index, line] of text.replaceAll("\r\n", "\n").split("\n").entries()) {
        const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];

        if (fence) {
            if (marker?.startsWith(fence) && line.trim() === marker) {
                fence = "";
            }
        } else if (marker) {
            fence = marker;
        } else if (line.startsWith("## ")) {
            headings.push({heading: line.slice(3), line: index + 1});
        }
    }

    if (fence) {
        throw Error("Unclosed code fence");
    }

    return headings;
}

function sections(text: string, expected: string[] = []) {
    const result = new Map<string, string>();
    let current = "";
    const headingLines = new Set(outline(text).map(heading => heading.line));

    for (const [index, line] of text.split("\n").entries()) {
        if (headingLines.has(index + 1)) {
            current = line.slice(3);

            if (result.has(current)) {
                throw Error(`Duplicate heading: ${current}`);
            }

            result.set(current, "");
            continue;
        }

        if (current) {
            result.set(current, result.get(current) + line + "\n");
        }
    }

    for (const block of expected) {
        const name = block.slice(3, block.indexOf("\n"));
        const body = result.get(name)?.replace(/(?:\n---\n*)?$/, "").replace(/\n+$/, "");
        if (`## ${name}\n${body}` !== block) {
            throw Error(`Changed or missing ${name}`);
        }
    }

    return new Map([...result].map(([key, value]) => [key, value.replace(/(?:^|\n)---\s*$/, "").trim()]));
}

const behavioral = ["Owned master-plan scope", "Contracts", "Failure behavior", "Verification", "Documentation"];
const read = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const planning = join(import.meta.dir, "../skills/planning");
const format = read(join(planning, "planning-commons/plan-format.md"));
const names = ["Delivery constraints", "Parallel execution", "Plan-file deletion"];
const required = ["Dependencies", "Context", ...names, "Steps", "Acceptance Criteria"];

export function assignment(path: string, text: string, guardrails: string[], evidence: string, progress?: Progress) {
    const checklist = sections(text).get("Execution checklist") ?? "";
    const length = checklistLength(checklist);

    if (!evidence.trim()) {
        throw Error("Missing evidence");
    }

    if (progress && progress.status.length !== length) {
        throw Error("Missing status or status count mismatch");
    }

    const steps = checklist.replace(/^(\d+)\. (?=\S)/gm, (prefix, number) => {
        if (!progress) {
            return prefix;
        }

        const status = progress.status[Number(number) - 1];
        if (!["verified complete", "incomplete", "unverified"].includes(status)) {
            throw Error(`Missing status: ${number}`);
        }

        return `${prefix}[${status}] `;
    });

    const mode = progress?.mode ?? "pending";
    if (!["pending", "partial", "retry"].includes(mode)) {
        throw Error("Unknown assignment mode");
    }

    if (mode === "partial" && (!progress?.completed?.trim() || !progress.remaining?.trim())) {
        throw Error("Missing partial evidence");
    }

    if (mode === "retry" && (!progress?.failure?.trim() || !progress.diagnosis?.trim())) {
        throw Error("Missing retry evidence");
    }

    const template = (name: string) => read(join(planning, "plan-execute/resources", `${name}-prompt.md`));
    const fields: Record<string, string | undefined> = {
        exhaustive: `${steps}\n\nApplicable guardrails: ${guardrails.join(", ") || "none"}\n\nCurrent evidence: ${evidence}`,
        completed: progress?.completed,
        remaining: progress?.remaining,
        relevant: progress?.failure,
        evidence: progress?.diagnosis,
        include: progress?.clarification ?? "No further clarification required.",
    };

    return template(mode).replace(/<\$PLAN_DIR\/<filename>>|\{\{COMMON_PROMPT\}\}|^<(\w+) .*?>$/gm, (token, field) => {
        if (token.startsWith("<$")) {
            return path;
        }

        if (token.startsWith("{{")) {
            return template("common").replaceAll("$PLAN_DIR", () => dirname(path));
        }

        if (!Object.hasOwn(fields, field) || !fields[field]) {
            throw Error(`Missing template field: ${field}`);
        }

        return fields[field];
    });
}

export function blocks(runner: string) {
    if (!runner?.trim() || /[\r\n`]/.test(runner)) {
        throw Error("Supply a single runner command");
    }

    return names.map(name => {
        const start = format.indexOf(`\n## ${name}\n`);
        const end = format.indexOf(name === names[0] ? "\n```" : "\n---\n", start);
        if (start < 0 || end < 0) {
            throw Error(`Missing canonical block: ${name}`);
        }

        return format.slice(start, end).trim().replace("vendor/bin/pest --parallel", () => runner);
    });
}

export function check(plans: Record<string, string>, runner: string, done: string[] = [], groundwork?: string, legacy = false) {
    const expected = blocks(runner);

    if (groundwork && (!groundwork.startsWith("01-") || !Object.hasOwn(plans, groundwork))) {
        throw Error("Invalid groundwork");
    }

    const nodes = Object.keys(plans).sort().map((file, i) => {
        const text = plans[file];
        if (!/^\d\d-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(file) || Number(file.slice(0, 2)) !== i + 1 || !/^# \S/.test(text)) {
            throw Error(`Invalid filename, sequence, or title: ${file}`);
        }

        const parts = sections(text, expected);

        for (const name of file === groundwork ? required : [...required, ...behavioral]) {
            if (!parts.get(name)) {
                throw Error(`${file}: missing ${name}`);
            }
        }

        if (!legacy || parts.has("Execution checklist")) {
            checklistLength(parts.get("Execution checklist") ?? "");
        }

        const dependencies = parts.get("Dependencies")!;
        const match = /^\*\*Blocked by:\*\* (.+)\n+\*\*Blocks:\*\* (.+)$/.exec(dependencies);
        if (!match) {
            throw Error(`${file}: malformed dependencies`);
        }

        const list = (s: string) => s === "none" ? [] : s.split(",").map(value => value.trim());
        return {file, parents: list(match[1]), children: list(match[2])};
    });

    if (done.length) {
        order(nodes, []);
    }

    return order(nodes, done);
}

if (import.meta.main) {
    const [action, input, ...args] = Bun.argv.slice(2);
    if (action === "split") {
        console.log(JSON.stringify(split(JSON.parse(input)), null, 2));
    } else if (action === "outline") {
        console.log(JSON.stringify(outline(read(input))));
    } else if (action === "blocks") {
        console.log(blocks(input).join("\n\n---\n\n"));
    } else if (action === "check") {
        const [runner, options = "{}"] = args;
        const {done, groundwork, legacy} = JSON.parse(options);
        const files = readdirSync(input).filter(f => f.endsWith(".md") && !["plan.md", ".agent-instructions.md"].includes(f));
        console.log(check(Object.fromEntries(files.map(f => [f, read(join(input, f))])), runner, done, groundwork, legacy));
    } else if (action === "assignment") {
        const [evidence, json = "{}"] = args;
        const {guardrails = [], progress} = JSON.parse(json);

        if (!/^\d\d-.*\.md$/.test(input.split(/[/\\]/).pop()!) || !evidence) {
            throw Error("Supply a sub-plan and evidence");
        }

        console.log(assignment(input, read(input), guardrails, evidence, progress));
    } else {
        throw Error("Expected split, blocks, check, or assignment");
    }
}