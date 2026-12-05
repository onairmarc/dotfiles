import {rotateBackground} from "./rotate_background";

export default async function Command(): Promise<void> {
    await rotateBackground(-1);
}
