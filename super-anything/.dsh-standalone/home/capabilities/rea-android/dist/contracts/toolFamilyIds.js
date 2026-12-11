/**
 * Selectable tool-family ids in catalog order.
 *
 * Kept separate from the contract definitions so startup configuration can
 * validate `REA_MCP_TOOL_FAMILIES` without loading the canonical schema graph
 * that the deferred MCP runtime deliberately avoids.
 */
export const TOOL_FAMILY_IDS = [
    "direct",
    "enhanced",
    "native",
    "artifact",
    "android",
    "flutter",
    "frida",
    "apktool",
    "jeb",
    "adb",
    "application",
    "session",
];
/** Whether a parsed selection value names a published tool family. */
export const isToolFamilyId = (value) => TOOL_FAMILY_IDS.includes(value);
