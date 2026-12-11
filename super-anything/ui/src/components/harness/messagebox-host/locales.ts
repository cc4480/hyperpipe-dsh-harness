// Host locale seats for the cloned controls: each component's `t` is built
// from its own package's cloned `en` dictionary (the dictionaries are the
// harness's own copy — no hand-written strings), with the harness locale
// service's `{name}` template interpolation (the same fold the trajectory
// host's binding uses).
import { en as modelEn } from "../messagebox/model-selection/src/client/locales.ts";
import { en as teamEn } from "../messagebox/agent-team/src/client/locales.ts";
import { en as presetEn } from "../agent-preset/src/client/locales.ts";
import { accessEn } from "../permission-presets/src/client/locales.ts";
import { en as planEn } from "../plan/src/client/locales.ts";
import { en as subagentEn } from "../subagent/src/client/locales.ts";
import { en as teamBoardEn } from "../agent-team/src/client/locales.ts";

type Dict = Readonly<Record<string, string>>;
export type Translate = (
  key: string,
  params?: Record<string, unknown>,
) => string;

function makeT(dict: Dict): Translate {
  return (key, params) => {
    const template = dict[key] ?? key;
    return template.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) =>
      params?.[name] !== undefined ? String(params[name]) : whole,
    );
  };
}

export const modelT: Translate = makeT(modelEn as Dict);
export const teamT: Translate = makeT(teamEn as Dict);
export const presetT: Translate = makeT(presetEn as unknown as Dict);
export const permissionT: Translate = makeT(accessEn as Dict);
export const planT: Translate = makeT(planEn as Dict);
export const subagentT: Translate = makeT(subagentEn as Dict);
export const teamBoardT: Translate = makeT(teamBoardEn as unknown as Dict);
