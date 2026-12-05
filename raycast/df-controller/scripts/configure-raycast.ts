import {spawnSync} from "node:child_process";
import {mkdir, mkdtemp, readFile, readdir, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {basename, join} from "node:path";
import {prepareWithKeychain, verifyExport} from "./prepare-raycast-settings";

function literal(value: string): string {
    if (!/^[\x20-\x7e]*$/.test(value)) throw new Error("Raycast UI automation requires printable ASCII input");
    return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function runAppleScript(script: string, context: string): void {
    const result = spawnSync("/usr/bin/osascript", ["-"], {
        input: script,
        encoding: "utf8",
        stdio: ["pipe", "ignore", "ignore"],
        timeout: 60000,
    });
    if (result.error || result.status !== 0) throw new Error(`${context}; check Raycast and macOS Accessibility permissions`);
}

function openCommand(command: string): void {
    const result = spawnSync("/usr/bin/open", ["-b", "com.raycast.macos", `raycast://extensions/raycast/raycast/${command}`], {
        stdio: "ignore",
        timeout: 15000,
    });
    if (result.error || result.status !== 0) throw new Error(`Could not open Raycast command: ${command}`);
}

function exportSettings(directory: string): void {
    openCommand("export-settings-data");
    runAppleScript(`
tell application "System Events" to tell process "Raycast"
    set frontmost to true
    set ready to false
    repeat 100 times
        try
            if exists button "Export ↵" of group 3 of group 1 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1 then
                set ready to true
                exit repeat
            end if
        end try
        delay 0.1
    end repeat
    if not ready then error "Export screen unavailable"
    click button "Export ↵" of group 3 of group 1 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1
    repeat 100 times
        if exists sheet 1 of window 1 then exit repeat
        delay 0.1
    end repeat
    if not (exists sheet 1 of window 1) then error "Export picker unavailable"
    keystroke "g" using {command down, shift down}
    delay 0.2
    keystroke ${literal(directory)}
    key code 36
    delay 0.5
    set picker to splitter group 1 of sheet 1 of window 1
    if value of pop up button "Where:" of picker is not ${literal(basename(directory))} then error "Unexpected export directory"
    click button "Export" of picker
end tell
`, "Raycast export failed");
}

function importSettings(path: string, password: string): void {
    const secret = literal(password);
    openCommand("import-settings-data");
    runAppleScript(`
tell application "System Events" to tell process "Raycast"
    set frontmost to true
    set ready to false
    repeat 100 times
        try
            if exists button "Import ↵" of group 3 of group 1 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1 then
                set ready to true
                exit repeat
            end if
        end try
        delay 0.1
    end repeat
    if not ready then error "Import screen unavailable"
    if exists sheet 1 of window 1 then
        click button "Cancel" of splitter group 1 of sheet 1 of window 1
    end if
    set containerGroup to group 2 of group 1 of group 1 of group 2 of group 1 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1
    set labels to name of every static text of containerGroup
    if (count of checkboxes of containerGroup) is not 12 or item 15 of labels is not "Settings, Aliases & Hotkeys" then error "Unexpected import categories"
    repeat with i from 1 to 12
        set wanted to 0
        if i is 8 then set wanted to 1
        if value of checkbox i of containerGroup is not wanted then click checkbox i of containerGroup
    end repeat
    repeat with i from 1 to 12
        set wanted to 0
        if i is 8 then set wanted to 1
        if value of checkbox i of containerGroup is not wanted then error "Could not select import categories"
    end repeat
    click button "Import ↵" of group 3 of group 1 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1
    repeat 100 times
        if exists sheet 1 of window 1 then exit repeat
        delay 0.1
    end repeat
    if not (exists sheet 1 of window 1) then error "Import picker unavailable"
    keystroke "g" using {command down, shift down}
    delay 0.2
    keystroke ${literal(path)}
    key code 36
    delay 0.5
    click button "Select File" of splitter group 1 of sheet 1 of window 1
    set ready to false
    repeat 100 times
        try
            if exists UI element "Enter your password" of group 2 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1 then
                set ready to true
                exit repeat
            end if
        end try
        delay 0.1
    end repeat
    if not ready then error "Import password prompt unavailable"
    set dialogGroup to group 2 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1
    set focused of text field 1 of group 2 of dialogGroup to true
    keystroke "a" using command down
    keystroke ${secret}
    if not enabled of button "Import" of dialogGroup then error "Import button disabled"
    click button "Import" of dialogGroup
    repeat 100 times
        if not (exists UI element "Enter your password" of group 2 of UI element 1 of scroll area 1 of group 1 of group 1 of window 1) then return
        delay 0.1
    end repeat
    error "Import did not complete"
end tell
`, "Raycast import failed");
}

async function exportedFile(directory: string): Promise<string> {
    for (let attempt = 0; attempt < 100; attempt++) {
        const files = (await readdir(directory)).filter((name) => name.endsWith(".rayconfig"));
        if (files.length === 1) return join(directory, files[0]);
        if (files.length > 1) throw new Error("Raycast created multiple exports");
        await Bun.sleep(100);
    }
    throw new Error("Raycast did not create an export");
}

interface ConfigurationOperations {
    exportSettings: typeof exportSettings;
    importSettings: typeof importSettings;
    prepareWithKeychain: typeof prepareWithKeychain;
    verifyExport: typeof verifyExport;
}

export async function configureRaycast(operations: ConfigurationOperations = {
    exportSettings,
    importSettings,
    prepareWithKeychain,
    verifyExport,
}): Promise<void> {
    const directory = await mkdtemp(join(tmpdir(), "df-raycast-"));
    const backupDirectory = join(directory, "backup");
    const verificationDirectory = join(directory, "verification");
    await mkdir(backupDirectory);
    await mkdir(verificationDirectory);
    try {
        operations.exportSettings(backupDirectory);
        const backup = await exportedFile(backupDirectory);
        const {prepared, password} = operations.prepareWithKeychain(await readFile(backup));
        literal(password);
        const importPath = join(directory, "settings.rayconfig");
        await writeFile(importPath, prepared, {flag: "wx", mode: 0o600});
        operations.importSettings(importPath, password);
        operations.exportSettings(verificationDirectory);
        operations.verifyExport(await readFile(await exportedFile(verificationDirectory)), password);
        await rm(directory, {recursive: true});
        console.log("Raycast shortcut and menu bar settings verified.");
    } catch (error) {
        throw new Error(`Raycast configuration failed. Encrypted backup, if created, is in ${backupDirectory}`, {cause: error});
    }
}

if (import.meta.main) await configureRaycast();
