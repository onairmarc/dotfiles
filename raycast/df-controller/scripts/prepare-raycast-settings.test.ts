import {afterEach, describe, expect, test} from "bun:test";
import {createCipheriv, createDecipheriv, scryptSync} from "node:crypto";
import {mkdtemp, rm, utimes, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {gzipSync, gunzipSync} from "node:zlib";
import {configureSettings, decodeKeychainPassphrase, findLatestExport, prepareExport, verifyExport} from "./prepare-raycast-settings";

const prefix = "c:n:marcbeinder/dotfiles-desktop-background::-::";
const extensionId = "e:n:marcbeinder/dotfiles-desktop-background";
const hotkey = {
    kind: {type: "SingleStep", shortcut: {modifiers: [{modifier: "Meta"}, {modifier: "Shift"}], key: {type: "LayoutIndependent", code: 49}}},
    locality: "Global",
};
const testDirectories: string[] = [];

afterEach(async () => {
    for (const directory of testDirectories.splice(0)) await rm(directory, {recursive: true, force: true});
});

function payload() {
    return {
        settings: {
            commands: [{id: `${prefix}toggle-function-keys`, extensionId, enabled: true, meta: {}, macosHotkey: structuredClone(hotkey)}],
            unrelated: "preserve",
        },
        unrelatedSection: {data: "preserve"},
    };
}

function seal(value: unknown, password: string): Buffer {
    const header = {schemaVersion: 3, encryption: {salt: "22".repeat(16), iv: "33".repeat(16)}};
    const compressed = gzipSync(JSON.stringify(header));
    const size = Buffer.alloc(4);
    size.writeUInt32LE(compressed.length);
    const key = scryptSync(password, Buffer.from(header.encryption.salt, "hex"), 32, {N: 16384, r: 8, p: 1});
    const cipher = createCipheriv("aes-256-gcm", key, Buffer.from(header.encryption.iv, "hex"));
    return Buffer.concat([Buffer.from("RAYCFG3\n"), size, compressed, cipher.update(gzipSync(JSON.stringify(value))), cipher.final(), cipher.getAuthTag()]);
}

function unseal(data: Buffer, password: string) {
    const size = data.readUInt32LE(8);
    const header = JSON.parse(gunzipSync(data.subarray(12, 12 + size)).toString());
    const key = scryptSync(password, Buffer.from(header.encryption.salt, "hex"), 32, {N: 16384, r: 8, p: 1});
    const encrypted = data.subarray(12 + size);
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(header.encryption.iv, "hex"));
    decipher.setAuthTag(encrypted.subarray(-16));
    return JSON.parse(gunzipSync(Buffer.concat([decipher.update(encrypted.subarray(0, -16)), decipher.final()])).toString());
}

describe("Raycast export preparation", () => {
    test("decodes Keychain passphrases without losing non-ASCII characters", () => {
        expect(decodeKeychainPassphrase(`df-controller-v1:${Buffer.from("unicode é").toString("hex")}`)).toBe("unicode é");
        expect(decodeKeychainPassphrase("legacy-password")).toBe("legacy-password");
        expect(() => decodeKeychainPassphrase("df-controller-v1:not-hex")).toThrow("Invalid Raycast export passphrase");
    });

    test("finds the newest original export and ignores prepared imports", async () => {
        const directory = await mkdtemp(join(tmpdir(), "raycast-export-test-"));
        testDirectories.push(directory);
        const old = join(directory, "old.rayconfig");
        const latest = join(directory, "latest.rayconfig");
        const prepared = join(directory, "latest-df-controller-prepared-123.rayconfig");
        for (const path of [old, latest, prepared]) await writeFile(path, "");
        await utimes(old, 1, 1);
        await utimes(latest, 2, 2);
        await utimes(prepared, 3, 3);
        expect(await findLatestExport(directory)).toBe(latest);
    });

    test("reports when no original exports exist", async () => {
        const directory = await mkdtemp(join(tmpdir(), "raycast-export-test-"));
        testDirectories.push(directory);
        await expect(findLatestExport(directory)).rejects.toThrow("No Raycast exports found");
    });

    test("moves the legacy shortcut, activates the indicator, and preserves unrelated settings", () => {
        const value = payload();
        const prepared = prepareExport(seal(value, "test-passphrase"), "test-passphrase");
        expect(() => verifyExport(prepared, "test-passphrase")).not.toThrow();
        const output = unseal(prepared, "test-passphrase");
        expect(output.unrelatedSection).toEqual(value.unrelatedSection);
        expect(output.settings.unrelated).toBe("preserve");
        expect(output.settings.commands.find((item: {id: string}) => item.id === `${prefix}toggle-function-keys`).macosHotkey).toBeUndefined();
        expect(output.settings.commands.find((item: {id: string}) => item.id === `${prefix}toggle_function_keys`).macosHotkey.kind.shortcut.key.code).toBe(49);
        expect(output.settings.commands.find((item: {id: string}) => item.id === `${prefix}function_key_status`)).toMatchObject({
            enabled: true, menuBarActivated: true, meta: {intervalEnabled: true},
        });
    });

    test("refuses a shortcut owned by another command", () => {
        const value = payload();
        value.settings.commands.push({id: "other", extensionId: "other", enabled: true, meta: {}, macosHotkey: hotkey});
        expect(() => configureSettings(value)).toThrow("assigned to another command");
    });

    test("preserves unknown fields on existing command records", () => {
        const value = {
            settings: {
                commands: [{
                    id: `${prefix}function_key_status`,
                    extensionId,
                    enabled: false,
                    meta: {custom: "keep"},
                    custom: {nested: "keep"},
                }],
            },
        };
        const result = configureSettings(value);
        expect(result.settings.commands[0]).toMatchObject({
            enabled: true, menuBarActivated: true, meta: {custom: "keep", intervalEnabled: true}, custom: {nested: "keep"},
        });
    });

    test("rejects malformed settings rather than dropping data", () => {
        expect(() => configureSettings({settings: {commands: [{id: 5}]}})).toThrow("valid command settings");
        expect(() => configureSettings({settings: {commands: [{id: `${prefix}function_key_status`, extensionId, meta: null}]}}))
            .toThrow("invalid DF Controller record");
    });

    test("rejects corrupt exports and wrong passphrases", () => {
        expect(() => prepareExport(Buffer.from("not an export"), "password")).toThrow("Unsupported Raycast export format");
        expect(() => prepareExport(seal(payload(), "correct-password"), "wrong-password")).toThrow();
        expect(() => verifyExport(seal(payload(), "correct-password"), "correct-password")).toThrow("did not apply");
    });
});
