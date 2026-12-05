import {launchCommand, LaunchType, showHUD} from "@raycast/api";
import {toggleKeyMode} from "./function_key_mode";

export default async function ToggleFunctionKeys(): Promise<void> {
    try {
        const mode = await toggleKeyMode();
        try {
            await launchCommand({name: "function_key_status", type: LaunchType.Background});
        } catch (error) {
            console.error("Could not refresh function key status", error);
        }
        await showHUD(mode === "function" ? "Standard function keys active" : "Special / media keys active");
    } catch (error) {
        console.error(error);
        await showHUD(error instanceof Error ? error.message : "Could not toggle function keys");
    }
}
