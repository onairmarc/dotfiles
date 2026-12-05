import {describe, expect, test} from "bun:test";
import {readKeyMode, toggleKeyMode} from "./function_key_mode";

describe("function key mode", () => {
    test("reads standard function keys and special keys", async () => {
        expect(await readKeyMode(async () => "1\n")).toBe("function");
        expect(await readKeyMode(async () => "0\n")).toBe("media");
    });

    test("reports unknown output or read errors", async () => {
        expect(await readKeyMode(async () => "unexpected")).toBe("unknown");
        expect(await readKeyMode(async () => {
            throw new Error("defaults failed");
        })).toBe("unknown");
    });

    test("switches each mode and activates the updated setting", async () => {
        for (const [current, expected, value] of [["0", "function", "true"], ["1", "media", "false"]] as const) {
            const calls: [string, string[]][] = [];
            const result = await toggleKeyMode(async (file, args) => {
                calls.push([file, args]);
                if (file === "/usr/bin/sw_vers") return "26.7.3";
                if (args[0] === "read") return current;
                return "";
            });
            expect(result).toBe(expected);
            expect(calls[2]).toEqual(["/usr/bin/defaults", ["write", "-g", "com.apple.keyboard.fnState", "-bool", value]]);
            expect(calls[3]).toEqual([
                "/System/Library/PrivateFrameworks/SystemAdministration.framework/Resources/activateSettings",
                ["-u"],
            ]);
        }
    });

    test("does not write when the system version or setting is unavailable", async () => {
        const calls: string[] = [];
        await expect(toggleKeyMode(async (file) => {
            calls.push(file);
            return "15.7";
        })).rejects.toThrow("requires macOS 26");
        expect(calls).toEqual(["/usr/bin/sw_vers"]);

        await expect(toggleKeyMode(async (file) => {
            if (file === "/usr/bin/sw_vers") return "26.0";
            throw new Error("read failed");
        })).rejects.toThrow("Could not read function key setting");
    });

    test("reports activation failure instead of claiming success", async () => {
        await expect(toggleKeyMode(async (file) => {
            if (file === "/usr/bin/sw_vers") return "26.0";
            if (file === "/usr/bin/defaults") return "0";
            throw new Error("activation failed");
        })).rejects.toThrow("activation failed");
    });
});
