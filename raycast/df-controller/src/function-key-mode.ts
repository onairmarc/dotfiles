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
