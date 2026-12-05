import {describe, expect, test} from "bun:test";
import {writeFileSync} from "node:fs";
import {access, rm} from "node:fs/promises";
import {dirname, join} from "node:path";
import {configureRaycast} from "./configure-raycast";

describe("Raycast configuration", () => {
    test("exports, imports, verifies, and removes the temporary files", async () => {
        const calls: string[] = [];
        let root = "";
        await configureRaycast({
            exportSettings(directory) {
                root = dirname(directory);
                calls.push(`export:${directory.endsWith("backup") ? "backup" : "verification"}`);
                writeFileSync(join(directory, "settings.rayconfig"), "encrypted export");
            },
            prepareWithKeychain(data) {
                calls.push("prepare");
                expect(data.toString()).toBe("encrypted export");
                return {prepared: Buffer.from("prepared"), password: "password"};
            },
            importSettings(path, password) {
                calls.push("import");
                expect(path).toBe(join(root, "settings.rayconfig"));
                expect(password).toBe("password");
            },
            verifyExport(data, password) {
                calls.push("verify");
                expect(data.toString()).toBe("encrypted export");
                expect(password).toBe("password");
            },
        });
        expect(calls).toEqual(["export:backup", "prepare", "import", "export:verification", "verify"]);
        await expect(access(root)).rejects.toMatchObject({code: "ENOENT"});
    });

    test("retains the encrypted backup and stops when import fails", async () => {
        let root = "";
        let verified = false;
        try {
            await expect(configureRaycast({
                exportSettings(directory) {
                    root = dirname(directory);
                    writeFileSync(join(directory, "settings.rayconfig"), "backup");
                },
                prepareWithKeychain() {
                    return {prepared: Buffer.from("prepared"), password: "password"};
                },
                importSettings() {
                    throw new Error("import failed");
                },
                verifyExport() {
                    verified = true;
                },
            })).rejects.toThrow("Encrypted backup");
            expect(verified).toBe(false);
            await access(join(root, "backup", "settings.rayconfig"));
        } finally {
            if (root) await rm(root, {recursive: true, force: true});
        }
    });
});
