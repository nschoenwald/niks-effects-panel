import { registerKeybindings, registerSettings } from "../settings.js";

export const Init = {
    listen: () => {
        Hooks.once("init", () => {
            registerSettings();
            registerKeybindings();
        });
    },
};
