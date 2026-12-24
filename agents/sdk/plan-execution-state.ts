import {readFileSync} from "node:fs";
import {join} from "node:path";

export function parseResult(text: string) {
    const fields: Record<string, string[]> = {RESULT: [], FILES: [], TESTS: []};
    const matches = [...text.matchAll(/^(RESULT|FILES|TESTS):[ \t]*(.*)$/gm)];
    for (const [index, match] of matches.entries()) {
        const next = matches[index + 1]?.index ?? text.length;
        const continuation = text.slice(match.index! + match[0].length, next).trim();
        fields[match[1]].push([match[2].trim(), continuation].filter(Boolean).join("\n"));
    }
    const issues: string[] = [];
    if (!text.trim()) {
        issues.push("empty output");
    }
    if (text.includes("[Tool result missing due to internal error]")) {
        issues.push("internal tool error");
    }
    for (const [field, values] of Object.entries(fields)) {
        if (values.length !== 1 || !values[0]) {
            issues.push(`missing, empty, or duplicate ${field} block`);
        }
    }
    if (fields.RESULT.length === 1 && fields.RESULT[0] !== "done") {
        issues.push("result is not done");
    }
    const tests = fields.TESTS[0] ?? "";
    if (/\b(?:failed|failure|unrun|not run)\b/i.test(tests)) {
        issues.push("tests report may include failure or unrun checks; review required");
    }
    return {fields, issues, requiresReview: true};
}

export function retryGate(attempts: string[]) {
    if (!Array.isArray(attempts) || attempts.some(status => !["failed", "passed"].includes(status))) {
        throw Error("Attempts must be an array of failed or passed statuses");
    }
    let consecutiveFailures = 0;
    for (const status of [...attempts].reverse()) {
        if (status !== "failed") {
            break;
        }
        consecutiveFailures++;
    }
    return {consecutiveFailures, diagnosisRequired: consecutiveFailures >= 2};
}

export function completionEligibility(inventory: string[], records: Record<string, string>) {
    if (!Array.isArray(inventory) || !inventory.length || inventory.some(file => typeof file !== "string" || !file.trim())
        || new Set(inventory).size !== inventory.length || !records || typeof records !== "object" || Array.isArray(records)) {
        throw Error("Supply a nonempty, unique plan inventory and completion records");
    }
    const allowed = ["done", "verified_complete", "pending", "partial", "failed"];
    const unknown = Object.keys(records).filter(file => !inventory.includes(file));
    const invalid = Object.entries(records).filter(([, status]) => !allowed.includes(status)).map(([file]) => file);
    if (unknown.length || invalid.length) {
        throw Error(`Unknown plans or statuses: ${[...unknown, ...invalid].join(", ")}`);
    }
    const incomplete = inventory.filter(file => !["done", "verified_complete"].includes(records[file]));
    return {eligibleForPolicyReview: incomplete.length === 0, incomplete};
}

type Guardrail = {path: string; trigger: string; rule: string};
export function instructions(conventions: string, guardrails: Guardrail[], qlty: boolean) {
    if (typeof conventions !== "string" || !conventions.trim() || !Array.isArray(guardrails) || typeof qlty !== "boolean"
        || guardrails.some(item => !item || [item.path, item.trigger, item.rule].some(value => typeof value !== "string" || !value.trim()))) {
        throw Error("Supply project conventions, guardrails with path/trigger/rule, and a Qlty qualification boolean");
    }
    const template = readFileSync(join(import.meta.dir, "../skills/planning/plan-execute/resources/agent-instructions.md"), "utf8");
    const sections = new Map([...template.matchAll(/^## (.+)\n([\s\S]*?)(?=^## |(?![\s\S]))/gm)]
        .map(match => [match[1], `## ${match[1]}\n${match[2].trimEnd()}`]));
    const required = ["Delivery constraints", "New-issue scope", "Transient verification failures", "Plan-file deletion",
        "Required policy: automatic plan-execution retries"];
    const blocks = required.map(name => {
        const block = sections.get(name);
        if (!block) {
            throw Error(`Missing instruction block: ${name}`);
        }
        if (name === "Plan-file deletion") {
            const deletion = readFileSync(join(import.meta.dir, "../skills/planning/planning-commons/plan-file-deletion.md"), "utf8");
            const rule = deletion.split("\n\n").slice(1, 3).join("\n\n").trim();
            if (!rule || !rule.includes("Only the agent running `plan-execute`")) {
                throw Error("Missing shared plan-file deletion rule");
            }
            return `${block}\n\n${rule}`;
        }
        return block;
    });
    if (guardrails.length) {
        const guardrailBlock = sections.get("Applicable guardrails — read before editing");
        const placeholder = /^- <path[\s\S]*?\n\n(?=Label each)/m;
        if (!guardrailBlock || !placeholder.test(guardrailBlock)) {
            throw Error("Missing guardrail instruction template");
        }
        blocks.splice(3, 0, guardrailBlock.replace(placeholder,
            `${guardrails.map(item => `- ${item.path} — ${item.trigger}: ${item.rule}`).join("\n")}\n\n`));
    }
    if (qlty) {
        const block = sections.get("Qlty code-smell reduction");
        if (!block) {
            throw Error("Missing Qlty instruction block");
        }
        blocks.push(block);
    }
    return `# Shared agent instructions\n\n## Project conventions and setup\n\n${conventions.trim()}\n\n${blocks.join("\n\n")}\n\n`
        + "Every finding-specific failure contract and focused failure-path test in the sub-plan is mandatory; a generic catch, silent fallback, "
        + "or untested retry cannot replace a specified outcome.\n";
}
