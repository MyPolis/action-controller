export type Action = {
	event: string;
	controller: string;
	method: string;
};

const pattern = /(.+?)->(.+?)#(.+)/;

export function parseActions(action: string): Action[] {
	const rawActions = action.split(/\s+/).filter((s) => s.length > 0);
	return rawActions.map((str) => {
		const match = str.match(pattern);
		if (!match) {
			throw new Error(`invalid action format: ${str}`);
		}
		const [_, event, controller, method] = match;
		return {event, controller, method};
	});
}
