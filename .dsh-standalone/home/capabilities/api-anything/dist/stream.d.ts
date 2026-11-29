/**
 * A stream that sends no event for this long has sent what it has for now (a search's results, then a
 * held connection), and is read no further. Comment lines (a heartbeat) do not count as an event. Long
 * enough for a generator's slow first event.
 */
export declare const STREAM_IDLE_MS = 3000;
/**
 * The most time one read of a stream takes. A stream that never ends (live prices, ticks) answers with
 * what arrived by then: a call reads one at each tier it tries, and three of them fit in its default
 * 30 s timeout, and in the 25 s an MCP call waits before it hands back a job.
 */
export declare const STREAM_MAX_MS = 10000;
/** Why a read stopped before the stream ended; `unread`: it never started (browser.ts). */
export type StreamCut = "idle" | "time" | "bytes" | "ended" | "unread";
/** A response's content type says it is an event stream. */
export declare const isEventStream: (contentType: string | null | undefined) => boolean;
/** Whether a piece of a stream carries a field line (an event on its way), not only comments and blank lines. */
export declare const carriesField: (text: string) => boolean;
/** What a call or a capture says of a read of a stream that stopped at a bound, in `truncated`. */
export declare function streamCut(cut: StreamCut, ms: number): string;
/**
 * A body that is an event stream by its own syntax: it opens with a comment or one of the stream's
 * fields, which JSON never does, and it holds a line break, as every finished stream line does. Without
 * one it is a line of text that happens to open so (a `data:` URL, an "id: 5 not found"), read as it
 * always was.
 */
export declare const looksLikeEventStream: (body: string) => boolean;
/**
 * Whether a body is read as an event stream. Its content type decides wherever there is one (a live
 * answer, a captured exchange): `text/event-stream` always is, whatever its first line and even empty;
 * any other type never is. Only a body that comes with no content type at all is judged by its syntax.
 */
export declare const readsAsEventStream: (body: string, contentType?: string | null) => boolean;
export interface StreamEvent {
    /** the `event:` field, "message" when the event names none */
    event: string;
    /** the last `id:` the stream gave, when it gave one */
    id?: string;
    /** an object or array parsed as JSON; any other text as it is, so a stream of text tokens keeps one type */
    data: unknown;
}
/**
 * The events of a stream, as the WHATWG event-stream rules dispatch them: lines end with CRLF, LF or
 * CR; a line starting with `:` is a comment; `data:` lines join with a line feed; `retry:` and unknown
 * fields are ignored; an `id:` holding a NUL is ignored, and an id carries over to later events; an
 * event with no data is not dispatched; what follows the last blank line (an event still arriving when
 * the stream ended or was cut) is dropped.
 */
export declare function parseEventStream(text: string): StreamEvent[];
