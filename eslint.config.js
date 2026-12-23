import js from "@eslint/js";
import globals from "globals";

const foundryGlobals = Object.fromEntries([
    "game", "canvas", "ui", "Hooks", "CONFIG", "CONST", "foundry", "fromUuidSync", "Item", "Actor",
].map((name) => [name, "readonly"]));

export default [
    {
        ignores: ["node_modules/**/*"],
    },
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: 2024,
            sourceType: "module",
        },
        rules: {
            "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
            "no-var": "error",
            "prefer-const": "error",
        },
    },
    {
        files: ["scripts/**/*.js"],
        languageOptions: { globals: { ...globals.browser, ...foundryGlobals } },
    },
    {
        files: ["tests/**/*.js"],
        languageOptions: { globals: { ...globals.nodeBuiltin, ...foundryGlobals } },
    },
];
