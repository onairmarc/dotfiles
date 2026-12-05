import {MenuBarExtra} from "@raycast/api";
import {useEffect, useState} from "react";
import {readKeyMode, type KeyMode} from "./function_key_mode";

export default function FunctionKeyStatus() {
    const [mode, setMode] = useState<KeyMode>("unknown");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;

        readKeyMode().then((result) => {
            if (active) {
                setMode(result);
                setIsLoading(false);
            }
        });

        return () => {
            active = false;
        };
    }, []);

    const label = {
        function: "Standard function keys",
        media: "Special / media keys",
        unknown: "Function key status unavailable",
    }[mode];

    const title = {
        function: "F1",
        media: "Media",
        unknown: "?",
    }[mode];

    return (
        <MenuBarExtra title={title} tooltip={label} isLoading={isLoading}>
            <MenuBarExtra.Item title={label} />
        </MenuBarExtra>
    );
}
