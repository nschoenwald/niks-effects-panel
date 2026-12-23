import { getEffectsPanel } from "../utils/gets.js";

export const UserHooks = {
    listen: () => {
        Hooks.on("updateUser", (user, changes) => {
            if (user.id !== game.user?.id) return;
            const panel = getEffectsPanel();
            if ("character" in changes) panel?.hideInfo();
            // The role decides whether the panel and the details are shown
            if ("character" in changes || "role" in changes) panel?.refresh();
        });
    },
};
