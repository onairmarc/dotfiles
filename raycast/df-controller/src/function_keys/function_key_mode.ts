import {execFile} from "node:child_process";
import {promisify} from "node:util";

const execFileAsync = promisify(execFile);

export type KeyMode = "function" | "media" | "unknown";

export async function readKeyMode(
    read: () => Promise<string> = async () => {
        const {stdout} = await execFileAsync("/usr/bin/defaults", ["read", "-g", "com.apple.keyboard.fnState"]);
        return stdout;
    },
): Promise<KeyMode> {
    try {
        switch ((await read()).trim()) {
            case "1":
                return "function";
            case "0":
                return "media";
            default:
                return "unknown";
        }
    } catch {
        return "unknown";
    }
}

export async function toggleKeyMode(
    run: (file: string, args: string[]) => Promise<string> = async (file, args) => {
        const {stdout} = await execFileAsync(file, args, {timeout: 30_000});
        return stdout;
    },
): Promise<"function" | "media"> {
    const version = (await run("/usr/bin/sw_vers", ["-productVersion"])).trim();
    const major = Number(version.split(".")[0]);
    if (!Number.isInteger(major) || major < 26) {
        throw new Error("Toggling function keys requires macOS 26 or later");
    }

    const current = await readKeyMode(() => run("/usr/bin/defaults", ["read", "-g", "com.apple.keyboard.fnState"]));
    if (current === "unknown") {
        throw new Error("Could not read function key setting");
    }

    const next = current === "function" ? "media" : "function";
    await run("/usr/bin/defaults", ["write", "-g", "com.apple.keyboard.fnState", "-bool", next === "function" ? "true" : "false"]);
    await run("/System/Library/PrivateFrameworks/SystemAdministration.framework/Resources/activateSettings", ["-u"]);
    return next;
}
