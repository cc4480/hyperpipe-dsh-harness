import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { ABORTED, init_AbortablePromise, waitForAbortable } from "./AbortablePromise-Bg1tBAev.js";

//#region dist/process/SharedStartupAttempt.js
var STARTUP_OWNER_CLOSED, SharedStartupAttempt;
function init_SharedStartupAttempt() {
	return (init_SharedStartupAttempt = __esmMin((() => {
		init_AbortablePromise();
		STARTUP_OWNER_CLOSED = Symbol("provider startup owner closed");
		SharedStartupAttempt = class {
			#controller = new AbortController();
			promise;
			#signal;
			#waiters = 0;
			#settlement = { status: "pending" };
			constructor(start, ownerSignal) {
				this.#signal = ownerSignal === undefined ? this.#controller.signal : AbortSignal.any([ownerSignal, this.#controller.signal]);
				this.promise = start(this.#signal);
				void this.promise.then((value) => {
					this.#settlement = {
						status: "completed",
						value
					};
				}, () => {
					this.#settlement = { status: "rejected" };
				});
			}
			/** Signal consumed by the startup producer, never by an individual waiter. */
			get signal() {
				return this.#signal;
			}
			/** Completion includes the producer's final cleanup, not just its abort. */
			get settled() {
				return this.#settlement.status !== "pending";
			}
			/** Parsed completion facts are owned here, rather than copied into adapters. */
			get settlement() {
				return this.#settlement;
			}
			/** Stop startup when its owning provider closes, regardless of active waits. */
			close() {
				if (!this.settled) this.#controller.abort(STARTUP_OWNER_CLOSED);
			}
			/** A peer's departure leaves the producer running; final departure joins cleanup. */
			async wait(signal) {
				this.#waiters += 1;
				try {
					const waited = await waitForAbortable(this.promise, signal);
					if (waited !== ABORTED) return {
						status: "completed",
						value: waited
					};
					if (this.#waiters > 1) return { status: "cancelled" };
					if (!this.settled) this.#controller.abort(signal?.reason);
					return {
						status: "stopped",
						value: await this.promise
					};
				} finally {
					this.#waiters -= 1;
				}
			}
		};
	})))();
}

//#endregion
export { STARTUP_OWNER_CLOSED, SharedStartupAttempt, init_SharedStartupAttempt };