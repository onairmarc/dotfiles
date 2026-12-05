import {describe, expect, test} from "bun:test";
import {readKeyMode} from "./function-key-mode";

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
});
