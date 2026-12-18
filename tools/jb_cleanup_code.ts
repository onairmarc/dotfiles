import {spawnSync} from "node:child_process";
import {readdirSync, realpathSync, statSync} from "node:fs";
import {join, resolve} from "node:path";

function cleanupDirectory(path: string): string | null {
    if (!path) {
        return null;
    }

    try {
        const directory = resolve(path);
        if (!statSync(directory).isDirectory()) {
            return null;
        }
        return `${realpathSync(directory).replace(/[\\/]$/, "")}/**`;
    } catch {
        return null;
    }
}

function isSolutionFile(root: string, name: string): boolean {
    if (!name.endsWith(".sln")) {
        return false;
    }

    try {
        return statSync(join(root, name)).isFile();
    } catch {
        return false;
    }
}

function installCleanupTool(): number {
    if (Bun.which("jb")) {
        return 0;
    }

    const install = spawnSync("dotnet", ["tool", "install", "--global", "JetBrains.ReSharper.GlobalTools"], {
        stdio: "inherit",
    });
    return install.status ?? 1;
}

function cleanupCode(args: string[]): number {
    let profile = "Built-in: Reformat Code";
    let include: string | undefined;
    for (const arg of args) {
        if (arg === "--full") {
            profile = "Built-in: Full Cleanup";
            continue;
        }
        if (!arg.startsWith("--path=")) {
            continue;
        }

        const directory = cleanupDirectory(arg.slice("--path=".length));
        if (directory === null) {
            console.error("Error: Cleanup path must be an existing directory.");
            return 1;
        }
        include = directory;
    }

    const git = spawnSync("git", ["rev-parse", "--show-toplevel"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
    });
    if (git.status !== 0) {
        console.error("Error: Not inside a Git repository.");
        return 1;
    }
    const root = git.stdout.trim();
    const solutions = readdirSync(root)
        .filter((name) => isSolutionFile(root, name))
        .map((name) => join(root, name));
    if (solutions.length !== 1) {
        console.error(`Error: Expected exactly one .sln file in the repository root; found ${solutions.length}.`);
        return 1;
    }

    const installStatus = installCleanupTool();
    if (installStatus !== 0) {
        return installStatus;
    }
    const sdk = spawnSync("dotnet", ["--version"], {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "inherit"],
    });
    if (sdk.status !== 0) {
        console.error(`Error: Unable to resolve the .NET SDK for ${root}.`);
        return 1;
    }

    const cleanupArgs = [
        "cleanupcode", solutions[0], `--profile=${profile}`, `--dotnetcoresdk=${sdk.stdout.trim()}`, "--no-build",
    ];
    if (include !== undefined) {
        cleanupArgs.push(`--include=${include}`);
    }
    const cleanup = spawnSync("jb", cleanupArgs, {stdio: "inherit"});
    return cleanup.status ?? 1;
}

if (import.meta.main) {
    process.exitCode = cleanupCode(process.argv.slice(2));
}
