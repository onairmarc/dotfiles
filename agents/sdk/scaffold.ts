import {existsSync, readdirSync, readFileSync, statSync} from "node:fs";
import {dirname, join, resolve} from "node:path";

type Selection = {
    docs: string;
    planning: string;
    modules: string[];
    mandatory: string[];
    policies: Record<string, "BLOCK" | "WARN">;
    replacements: Record<string, string>;
};

function links(path: string, body: string, errors: string[], readCurrent: (path: string) => string) {
    for (const [, url] of body.matchAll(/\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
        if (/^(?:[a-z]+:|\/\/)/i.test(url)) {
            continue;
        }

        const [target, anchor] = decodeURIComponent(url).split("#");
        const file = target ? resolve(dirname(path), target) : path;
        if (!existsSync(file)) {
            errors.push(`${path}: broken link ${url}`);
        } else if (anchor && statSync(file).isFile() && file.endsWith(".md")) {
            const contents = readCurrent(file);
            const headings = [...contents.matchAll(/^#{1,6}\s+(.+)$/gm)].map(([, heading]) =>
                heading.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, "").replaceAll(" ", "-"));

            if (!headings.includes(anchor) && !contents.includes(`id="${anchor}"`)) {
                errors.push(`${path}: missing anchor ${url}`);
            }
        }
    }
}

const fixed = ["code-comments", "code-style", "simplicity-first", "version-control", "documentation"];
const read = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const unfinished = /\{\{|TODO/;

export function render(template: string, values: Record<string, string>, generated: string[]) {
    let index = 0;
    const result = template.replace(/\{\{GEN:(?:\{\{[^{}]*\}\}|(?!\}\})[^])*?\}\}|\{\{([A-Z_0-9]+)\}\}/g,
        (token, key) => {
            const value = key ? values[key] : generated[index++];
            if (typeof value !== "string") {
                throw Error(`Missing value: ${token}`);
            }

            return value;
        });

    if (index !== generated.length || unfinished.test(result)) {
        throw Error("Unresolved template or extra generated values");
    }

    return result;
}

export function validate(root: string, selection: Selection) {
    const cache = new Map<string, string>();
    const readCurrent = (path: string) => {
        const key = resolve(path);
        if (!cache.has(key)) {
            cache.set(key, read(key));
        }

        return cache.get(key)!;
    };

    const {docs, planning, modules, policies, replacements} = selection;
    const errors: string[] = [];
    const directory = resolve(root, docs);
    const policyDir = join(directory, "policies");
    const actual = readdirSync(policyDir).filter(file => file.endsWith(".md"));
    const index = readCurrent(join(directory, "policies.md"));
    const rows = new Map<string, string[]>();
    const mandatory: string[] = [];
    let inMandatory = false;

    for (const line of index.split("\n")) {
        if (line.startsWith("## ")) {
            inMandatory = line.startsWith("## Mandatory policies (always read)");
        }

        const file = /^\|\s*\[[^\]]+\]\((?:\.\/)?policies\/([^/)]+\.md)\)/.exec(line)?.[1];
        if (!file) {
            continue;
        }

        if (inMandatory) {
            mandatory.push(file);
        } else {
            rows.set(file, [...(rows.get(file) ?? []), line.split("|").at(-2)?.replaceAll("*", "").trim() ?? ""]);
        }
    }

    const expected = new Set([...fixed.map(key => `${key}.md`), ...selection.mandatory]);
    for (const file of new Set([...expected, ...mandatory])) {
        if (!expected.has(file) || mandatory.filter(f => f === file).length !== 1 || !actual.includes(file)) {
            errors.push(`Mandatory: ${file}`);
        }
    }

    for (const file of new Set([...actual, ...Object.keys(policies), ...rows.keys()])) {
        const entries = rows.get(file) ?? [];
        if (!actual.includes(file) || !Object.hasOwn(policies, file) || entries.length !== 1) {
            errors.push(`Missing, unexpected, or duplicate policy: ${file}`);
            continue;
        }

        const severity = /Severity for plan review:\s*\*\*(BLOCK|WARN)\*\*/i.exec(readCurrent(join(policyDir, file)))?.[1];
        if (!severity || severity !== entries[0] || severity !== policies[file]) {
            errors.push(`Severity: ${file}`);
        }
    }

    for (const [core, pack] of Object.entries(replacements)) {
        if (!actual.includes(pack) || (core !== pack && actual.includes(core))) {
            errors.push(`Supersession: ${core} -> ${pack}`);
        }

        const original = join(import.meta.dir, "../skills/project-setup/scaffold-standards/resources/docs/standards/policies", core);
        if (!existsSync(original) || !readCurrent(original).includes(`Severity for plan review: **${policies[pack]}**`)) {
            errors.push(`Superseded severity: ${core}`);
        }
    }

    const paths = [
        ...["", ...modules].flatMap(module => ["AGENTS.md", "README.md"].map(file => resolve(root, module, file))),
        ...["policies.md", "technology-stack.md", "glossary.md", "decisions/README.md"].map(file => join(directory, file)),
        resolve(root, planning, "README.md"), ...actual.map(file => join(policyDir, file)),
    ];

    for (const path of paths) {
        if (!existsSync(path)) {
            errors.push(`Missing: ${path}`);
            continue;
        }

        const body = readCurrent(path);
        if (!body.trim() || unfinished.test(body)) {
            errors.push(`Unfinished: ${path}`);
        }

        links(path, body, errors, readCurrent);
    }

    return errors;
}

if (import.meta.main) {
    const [action, path, json] = Bun.argv.slice(2);
    const input = JSON.parse(json);

    if (action === "render") {
        console.log(render(read(path), input.values, input.generated));
    } else if (action === "check") {
        const errors = validate(path, input);
        if (errors.length) {
            throw Error(errors.join("\n"));
        }

        console.log("Scaffold checks passed");
    } else {
        throw Error("Expected render or check");
    }
}