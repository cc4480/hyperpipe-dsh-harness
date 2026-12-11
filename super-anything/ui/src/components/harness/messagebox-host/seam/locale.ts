// The harness's client-locale specifier re-exports the slots contract's
// translator type (one TranslateNS identity across packages — the plan
// package passes its seat translator into helpers typed against this
// specifier, so a second declaration would not be assignable). This module
// is that re-export, nothing more.
export type { TranslateNS } from "../../trajectory/contract/slots";
