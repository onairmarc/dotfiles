import {existsSync, readdirSync, readFileSync, realpathSync, statSync} from "node:fs";
import {join, resolve} from "node:path";
import {runLegacy} from "./legacy.ts";

export function inventory(root: string) {
    const seen = new Set<string>();
    const skills: { name: string; description: string; source: string; path: string }[] = [];

    function visit(directory: string) {
        const actual = realpathSync(directory);
        if (seen.has(actual)) {
            return;
        }

        seen.add(actual);

        const path = join(directory, "SKILL.md");
        if (existsSync(path)) {
            const yaml = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(path, "utf8"));
            if (!yaml) {
                throw Error(`Missing frontmatter: ${path}`);
            }

            const {name, description} = Bun.YAML.parse(yaml[1]) as Record<string, unknown>;
            if (typeof name !== "string" || !name.trim() || typeof description !== "string" || !description.trim()) {
                throw Error(`Invalid skill metadata: ${path}`);
            }

            skills.push({name, description, source: "local", path});

            return;
        }

        for (const entry of readdirSync(directory, {withFileTypes: true})) {
            const next = join(directory, entry.name);
            if (entry.isDirectory() || (entry.isSymbolicLink() && statSync(next).isDirectory())) {
                visit(next);
            }
        }
    }

    visit(resolve(root));

    return skills.sort((a, b) => a.name.localeCompare(b.name));
}

if (import.meta.main) {
    runLegacy("inventory", Bun.argv.slice(2));
}
