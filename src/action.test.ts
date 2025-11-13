import {assert} from "@open-wc/testing";
import {parseActions} from "./action";

describe("parseActions", () => {
	it("can parse an action from a string", () => {
		const str = "htmx:beforeRequest->loading-state#start";

		const actions = parseActions(str);

		assert.strictEqual(actions[0].event, "htmx:beforeRequest");
		assert.strictEqual(actions[0].controller, "loading-state");
		assert.strictEqual(actions[0].method, "start");
	});

	it("can parse multiple actions from a string", () => {
		const str = `
		htmx:beforeRequest->loading-state#start
		htmx:afterRequest->loading-state#stop
		`;

		const actions = parseActions(str);

		assert.strictEqual(actions[0].event, "htmx:beforeRequest");
		assert.strictEqual(actions[0].controller, "loading-state");
		assert.strictEqual(actions[0].method, "start");

		assert.strictEqual(actions[1].event, "htmx:afterRequest");
		assert.strictEqual(actions[1].controller, "loading-state");
		assert.strictEqual(actions[1].method, "stop");
	});

	it("throws an error if action if not valid", () => {
		const badStrs = ["foo", "->loading-state#start", "foo->bar", "foo#bar"];
		for (const str of badStrs) {
			assert.throws(() => parseActions(str), "invalid action format: " + str);
		}
	});
});
