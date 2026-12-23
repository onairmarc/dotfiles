import {existsSync, readdirSync, readFileSync, realpathSync, statSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {inventory} from "./inventory.ts";

export function discover(root: string) {
    const skills = inventory(root);
    return skills.map(skill => {
        const files: string[] = [];
        const seen = new Set<string>();

        function visit(path: string) {
            const actual = realpathSync(path);
            if (seen.has(actual)) {
                return;
            }

            seen.add(actual);

            for (const entry of readdirSync(path, {withFileTypes: true})) {
                const child = join(path, entry.name);

                if (entry.isDirectory()) {
                    visit(child);
                } else if (entry.isSymbolicLink()) {
                    const target = statSync(child);
                    if (target.isDirectory()) {
                        visit(child);
                    } else if (target.isFile()) {
                        files.push(child);
                    }
                } else if (entry.isFile()) {
                    files.push(child);
                }
            }
        }

        visit(dirname(skill.path));

        const references: { source: string; target: string; status: "found" | "missing" | "dynamic" }[] = [];

        for (const source of files.filter(file => file.endsWith(".md"))) {
            const body = readFileSync(source, "utf8");
            for (const [, target] of body.matchAll(/\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
                if (/^(?:[a-z]+:|\/\/|#)/i.test(target)) {
                    continue;
                }

                if (/[<>{}$~]/.test(target)) {
                    references.push({source, target, status: "dynamic"});
                    continue;
                }

                let path: string;
                try {
                    path = resolve(dirname(source), decodeURIComponent(target.split("#")[0]));
                } catch {
                    references.push({source, target, status: "dynamic"});
                    continue;
                }

                references.push({source, target: path, status: existsSync(path) ? "found" : "missing"});
            }
        }

        return {...skill, files: files.sort(), references};
    });
}

if (import.meta.main) {
    const root = Bun.argv[2];
    if (!root) {
        throw Error("Supply a skills directory");
    }

    console.log(JSON.stringify(discover(root)));
}