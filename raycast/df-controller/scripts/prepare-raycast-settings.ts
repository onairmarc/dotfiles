import {execFileSync, spawnSync} from "node:child_process";
import {createCipheriv, createDecipheriv, randomBytes, scryptSync} from "node:crypto";
import {readFile, readdir, stat, writeFile} from "node:fs/promises";
import {homedir} from "node:os";
import {basename, dirname, join} from "node:path";
import {gzipSync, gunzipSync} from "node:zlib";
import {z} from "zod";

const signature = Buffer.from("RAYCFG3\n");
const keychainService = "com.dotfiles.raycast-export";
const keychainAccount = "export";
const keychainEncoding = "df-controller-v1:";
const extensionId = "e:n:marcbeinder/dotfiles-desktop-background";
const commandPrefix = "c:n:marcbeinder/dotfiles-desktop-background::-::";
const shortcut = {
    kind: {
        type: "SingleStep",
        shortcut: {modifiers: [{modifier: "Shift"}, {modifier: "Meta"}], key: {type: "LayoutIndependent", code: 49}},
    },
    locality: "Global",
};

const commandSchema = z.looseObject({id: z.string(), macosHotkey: z.unknown().optional()});
const payloadSchema = z.looseObject({
    settings: z.looseObject({commands: z.array(commandSchema)}),
});
const ownCommandSchema = commandSchema.extend({
    extensionId: z.literal(extensionId),
    meta: z.record(z.string(), z.unknown()),
});
const headerSchema = z.looseObject({
    schemaVersion: z.literal(3),
    encryption: z.looseObject({
        iv: z.string().regex(/^[a-f0-9]{32}$/i),
        salt: z.string().regex(/^[a-f0-9]{32}$/i),
    }),
});
const targetShortcutSchema = z.looseObject({
    locality: z.literal("Global"),
    kind: z.looseObject({
        type: z.literal("SingleStep"),
        shortcut: z.looseObject({
            modifiers: z.array(z.looseObject({modifier: z.string()})),
            key: z.looseObject({type: z.literal("LayoutIndependent"), code: z.literal(49)}),
        }),
    }),
});

function hasTargetShortcut(value: unknown): boolean {
    const parsed = targetShortcutSchema.safeParse(value);
    if (!parsed.success) return false;
    const names = parsed.data.kind.shortcut.modifiers.map((item) => item.modifier);
    return names.length === 2 && names.includes("Shift") && names.includes("Meta");
}

export function configureSettings(input: unknown): z.infer<typeof payloadSchema> {
    const parsed = payloadSchema.safeParse(input);
    if (!parsed.success) throw new Error("Export does not contain valid command settings");
    const payload = parsed.data;
    const commands = payload.settings.commands;
    const toggleId = `${commandPrefix}toggle_function_keys`;
    const oldToggleId = `${commandPrefix}toggle-function-keys`;
    const statusId = `${commandPrefix}function_key_status`;
    for (const command of commands) {
        if (hasTargetShortcut(command.macosHotkey) && command.id !== toggleId && command.id !== oldToggleId) {
            throw new Error("⌘⇧Space is assigned to another command; resolve the conflict in Raycast");
        }
    }
    const matches = (id: string) => commands.filter((command) => command.id === id);
    const target = matches(toggleId);
    const legacy = matches(oldToggleId);
    const status = matches(statusId);
    if (target.length > 1 || legacy.length > 1 || status.length > 1) throw new Error("Export contains duplicate DF Controller records");
    if (target[0]?.macosHotkey && !hasTargetShortcut(target[0].macosHotkey)) {
        throw new Error("Toggle Function Keys already has a different shortcut");
    }
    for (const command of [...target, ...legacy, ...status]) {
        if (!ownCommandSchema.safeParse(command).success) {
            throw new Error("Export contains an invalid DF Controller record");
        }
    }
    const toggle: z.infer<typeof ownCommandSchema> = target[0]
        ? ownCommandSchema.parse(target[0])
        : {id: toggleId, extensionId, enabled: true, meta: {}};
    toggle.enabled = true;
    toggle.macosHotkey = shortcut;
    if (target.length) commands[commands.indexOf(target[0])] = toggle;
    else commands.push(toggle);
    if (legacy[0] && hasTargetShortcut(legacy[0].macosHotkey)) delete legacy[0].macosHotkey;

    const indicator: z.infer<typeof ownCommandSchema> = status[0]
        ? ownCommandSchema.parse(status[0])
        : {id: statusId, extensionId, enabled: true, meta: {}};
    indicator.enabled = true;
    indicator.menuBarActivated = true;
    indicator.meta.intervalEnabled = true;
    if (status.length) commands[commands.indexOf(status[0])] = indicator;
    else commands.push(indicator);
    return payload;
}

function decryptExport(data: Buffer, password: string): {header: z.infer<typeof headerSchema>; payload: z.infer<typeof payloadSchema>; key: Buffer} {
    if (data.length < 12 || !data.subarray(0, 8).equals(signature)) throw new Error("Unsupported Raycast export format");
    const length = data.readUInt32LE(8);
    if (length < 1 || length > 1024 * 1024 || data.length < 12 + length + 16) throw new Error("Invalid Raycast export");
    const parsedHeader = headerSchema.safeParse(JSON.parse(gunzipSync(data.subarray(12, 12 + length), {maxOutputLength: 1024 * 1024}).toString()));
    if (!parsedHeader.success) throw new Error("Unsupported Raycast export encryption");
    const header = parsedHeader.data;
    const key = scryptSync(password, Buffer.from(header.encryption.salt, "hex"), 32, {N: 16384, r: 8, p: 1});
    const encrypted = data.subarray(12 + length);
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(header.encryption.iv, "hex"));
    decipher.setAuthTag(encrypted.subarray(-16));
    const plaintext = Buffer.concat([decipher.update(encrypted.subarray(0, -16)), decipher.final()]);
    const parsedPayload = payloadSchema.safeParse(JSON.parse(gunzipSync(plaintext, {maxOutputLength: 512 * 1024 * 1024}).toString()));
    if (!parsedPayload.success) throw new Error("Export does not contain valid command settings");
    return {header, payload: parsedPayload.data, key};
}

export function verifyExport(data: Buffer, password: string): void {
    const {payload} = decryptExport(data, password);
    const toggle = payload.settings.commands.filter((item) => item.id === `${commandPrefix}toggle_function_keys`);
    const status = payload.settings.commands.filter((item) => item.id === `${commandPrefix}function_key_status`);
    const indicator = status[0] ? ownCommandSchema.safeParse(status[0]) : null;
    const toggleRecord = toggle[0] ? ownCommandSchema.safeParse(toggle[0]) : null;
    if (toggle.length !== 1 || !toggleRecord?.success || toggleRecord.data.enabled !== true || !hasTargetShortcut(toggleRecord.data.macosHotkey)
        || status.length !== 1 || !indicator?.success || indicator.data.enabled !== true
        || indicator.data.menuBarActivated !== true || indicator.data.meta.intervalEnabled !== true) {
        throw new Error("Raycast did not apply the expected shortcut and menu bar settings");
    }
}

export function prepareExport(data: Buffer, password: string): Buffer {
    const {header, payload: original, key} = decryptExport(data, password);
    const payload = configureSettings(original);
    header.encryption.iv = randomBytes(16).toString("hex");
    const headerData = gzipSync(JSON.stringify(header));
    const headerLength = Buffer.alloc(4);
    headerLength.writeUInt32LE(headerData.length);
    const cipher = createCipheriv("aes-256-gcm", key, Buffer.from(header.encryption.iv, "hex"));
    const result = Buffer.concat([cipher.update(gzipSync(JSON.stringify(payload))), cipher.final(), cipher.getAuthTag()]);
    return Buffer.concat([signature, headerLength, headerData, result]);
}

export async function findLatestExport(directory: string): Promise<string> {
    const entries = await readdir(directory, {withFileTypes: true});
    const files = entries.filter((entry) => entry.isFile()
        && /\.rayconfig$/i.test(entry.name)
        && !/-df-controller-prepared-\d+\.rayconfig$/i.test(entry.name));
    if (files.length === 0) throw new Error(`No Raycast exports found in ${directory}`);
    const candidates = await Promise.all(files.map(async (file) => {
        const path = join(directory, file.name);
        return {path, modified: (await stat(path)).mtimeMs};
    }));
    candidates.sort((a, b) => b.modified - a.modified || a.path.localeCompare(b.path));
    return candidates[0].path;
}

export function decodeKeychainPassphrase(stored: string): string {
    if (!stored.startsWith(keychainEncoding)) return stored;
    const encoded = stored.slice(keychainEncoding.length);
    if (!/^(?:[a-f0-9]{2})+$/i.test(encoded)) throw new Error("Invalid Raycast export passphrase in Keychain");
    return Buffer.from(encoded, "hex").toString("utf8");
}

export function prepareWithKeychain(data: Buffer): {prepared: Buffer; password: string} {
    const lookup = () => spawnSync("/usr/bin/security", [
        "find-generic-password", "-s", keychainService, "-a", keychainAccount, "-w",
    ], {encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]});
    const existing = lookup();
    if (existing.status === 0) {
        const stored = existing.stdout.replace(/\r?\n$/, "");
        const password = decodeKeychainPassphrase(stored);
        return {prepared: prepareExport(data, password), password};
    }
    if (existing.status !== 44) throw new Error("Could not access the Raycast export passphrase in Keychain");

    const password = execFileSync("/usr/bin/osascript", [
        "-e",
        'text returned of (display dialog "Enter your existing Raycast export passphrase to save it in Keychain" default answer "" with hidden answer buttons {"Cancel", "Continue"} default button "Continue")',
    ], {encoding: "utf8", stdio: ["ignore", "pipe", "ignore"]}).replace(/\r?\n$/, "");
    if (!password) throw new Error("Raycast export passphrase cannot be empty");
    const result = prepareExport(data, password);

    // Send an ASCII-encoded secret through stdin, not process arguments. This also handles non-ASCII passphrases.
    const encoded = keychainEncoding + Buffer.from(password).toString("hex");
    const add = spawnSync("/usr/bin/security", ["-i"], {
        input: `add-generic-password -s ${keychainService} -a ${keychainAccount} -w ${encoded}\nquit\n`,
        encoding: "utf8",
        stdio: ["pipe", "ignore", "ignore"],
    });
    if (add.error) throw new Error("Could not save the Raycast export passphrase in Keychain", {cause: add.error});
    const saved = lookup();
    if (saved.status !== 0 || saved.stdout.replace(/\r?\n$/, "") !== encoded) {
        throw new Error("Could not verify the Raycast export passphrase in Keychain");
    }
    return {prepared: result, password};
}

if (import.meta.main) {
    const args = process.argv.slice(2);
    if (args.length !== 0 && args.length !== 2) {
        throw new Error("Usage: bun scripts/prepare-raycast-settings.ts [<export.rayconfig> <new-output.rayconfig>]");
    }
    const input = args[0] ?? await findLatestExport(join(homedir(), "Documents"));
    const output = args[1] ?? join(dirname(input), `${basename(input).replace(/\.rayconfig$/i, "")}-df-controller-prepared-${Date.now()}.rayconfig`);
    console.log(`Using Raycast export: ${input}`);
    const {prepared} = prepareWithKeychain(await readFile(input));
    await writeFile(output, prepared, {flag: "wx", mode: 0o600});
    console.log(`Prepared encrypted Raycast import: ${output}`);
    console.log("The original export was not changed.");
}
