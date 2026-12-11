// Host remote faces for the cloned seat controls: the Anything-app
// equivalent of the harness Client's `ctx.remote` namespaces, over the
// app's own harness RPC seam (`harness()` from ../useHarness, the same
// helper ChatModelPicker used). Each face keeps the clone-facing call
// shape of packages/api/remotes; the wire translations are the seam:
//
//   remote face call                              wire (POST /api/harness/rpc)
//   -------------------------------------------   --------------------------------
//   models.catalog()                              session/modelCatalog {}
//   agentPresets.list()                           agentPresets/list {}
//   agentPresets.select(sessionId, presetId)      agentPresets/select {agentId, agentPreset}
//   permissionPresets.catalog()                   permissionPresets/catalog {}
//   settings.update(ns, value, expectedRevision)  settings/update {ns, value, expectedRevision?}
//   commands.execute(sessionId, line, atts)       commands/execute {agentId, line, submittedAttachments}
//   agentTeams.setEnabled(sessionId, enabled)     agentTeams/setEnabled {agentId, enabled}
//   session.projections(sessionId)                session/projections {request: {sessionId}}
//   session.selectModel(request)                  session/selectModel {request}
//
// agentPresets.select: the face contract resolves with the applied preset
// id; the gateway's own reply value is not that string, so on an ok reply
// the seam resolves with the requested id (the gateway accepted and
// applied it — anything else returns the gateway's error verbatim).
//
// $on: the permission catalog directory subscribes to
// 'permission-presets/catalog-changed'. The app has no push channel for it;
// the seam's $on never fires and the directory re-reads on mount and on
// demand (PermissionCatalogDirectory.load). Stated here so the gap is
// explicit, per the seat report.
import { harness, type HarnessResult } from "../useHarness";

export type RemoteResult<T> = HarnessResult<T>;

export interface ModelSelectionLike {
  provider: string;
  model: string;
  reasoningEffort?: string;
}

export interface SeatRemote {
  models: {
    catalog(): Promise<RemoteResult<unknown>>;
  };
  agentPresets: {
    list(): Promise<RemoteResult<unknown>>;
    select(
      sessionId: string,
      presetId: string,
    ): Promise<RemoteResult<string>>;
  };
  permissionPresets: {
    catalog(): Promise<RemoteResult<unknown>>;
  };
  settings: {
    update(
      ns: string,
      value: unknown,
      expectedRevision?: number,
    ): Promise<RemoteResult<unknown>>;
  };
  commands: {
    execute(
      sessionId: string,
      line: string,
      submittedAttachments: readonly unknown[],
    ): Promise<RemoteResult<{ matched: boolean } | undefined>>;
  };
  agentTeams: {
    setEnabled(
      sessionId: string,
      enabled: boolean,
    ): Promise<RemoteResult<unknown>>;
  };
  session: {
    projections(
      sessionId: string,
    ): Promise<RemoteResult<Record<string, unknown>>>;
    selectModel(request: {
      sessionId: string;
      provider: string;
      model: string;
      reasoningEffort?: string;
    }): Promise<RemoteResult<unknown>>;
  };
  $on(event: string, listener: () => void): () => void;
}

export function createSeatRemote(): SeatRemote {
  return {
    models: {
      catalog: () => harness("session/modelCatalog"),
    },
    agentPresets: {
      list: () => harness("agentPresets/list"),
      select: async (sessionId, presetId) => {
        const result = await harness("agentPresets/select", {
          agentId: sessionId,
          agentPreset: presetId,
        });
        return result.ok ? { ok: true, value: presetId } : result;
      },
    },
    permissionPresets: {
      catalog: () => harness("permissionPresets/catalog"),
    },
    settings: {
      update: (ns, value, expectedRevision) =>
        harness("settings/update", {
          ns,
          value,
          ...(expectedRevision !== undefined ? { expectedRevision } : {}),
        }),
    },
    commands: {
      execute: (sessionId, line, submittedAttachments) =>
        harness("commands/execute", {
          agentId: sessionId,
          line,
          submittedAttachments: [...submittedAttachments],
        }),
    },
    agentTeams: {
      setEnabled: (sessionId, enabled) =>
        harness("agentTeams/setEnabled", { agentId: sessionId, enabled }),
    },
    session: {
      projections: async (sessionId) => {
        const result = await harness<Record<string, unknown>>(
          "session/projections",
          { request: { sessionId } },
        );
        if (!result.ok) return result;
        const raw = result.value as Record<string, unknown>;
        // The gateway answers with the projection map itself or wrapped in
        // `values`; normalize to the map the seat feeds consume.
        const values =
          raw !== null &&
          typeof raw === "object" &&
          "values" in raw &&
          raw.values !== null &&
          typeof raw.values === "object"
            ? (raw.values as Record<string, unknown>)
            : raw;
        return { ok: true, value: values };
      },
      selectModel: (request) => harness("session/selectModel", { request }),
    },
    $on: () => () => {
      /* no push channel in this host; see the header note */
    },
  };
}
