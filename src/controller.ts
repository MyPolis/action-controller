import {html, LitElement} from "lit";
import {parseActions, type Action} from "./action";
import {findElements, Target, targetKey} from "./query";

type Handler = {
	event: string;
	handler: (e: Event) => void;
	target?: EventTarget;
};

export class Controller extends LitElement {
	#handlers = new Map<Element, Handler[]>();
	#observer: MutationObserver;

	[targetKey]?: Target[];

	constructor() {
		super();
		this.#observer = new MutationObserver(() => {
			this.#cleanupActions(); // Clean up existing listeners
			this.#listenActions(); // Add new listeners
			this.#updateQueries(); // Refresh the queries
		});
	}

	connectedCallback() {
		super.connectedCallback();

		// Initial setup
		this.#updateQueries();
		this.#listenActions();

		// Start observing changes
		this.#observer.observe(this, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["data-action", "data-target"]
		});
	}

	disconnectedCallback() {
		// Clean up existing listeners
		this.#cleanupActions();
		// Stop observing
		this.#observer.disconnect();
		// Free the custom element
		super.disconnectedCallback();
	}

	render() {
		return html`<slot />`;
	}

	#handleAction(event: Event, element: Element, action: Action) {
		// look for the nearest controller matching the action's controller name
		const controller = element.closest<HTMLElement>(action.controller);
		if (!controller) {
			console.warn(`Controller ${action.controller} not found`);
			return;
		}

		// the method should exist on the controller, not the element
		const method = (controller as any)[action.method];
		if (typeof method !== "function") {
			console.warn(`Method ${action.method} not found on controller ${action.controller}`);
			return;
		}

		method.call(controller, event);
	}

	#listenActions() {
		findElements<HTMLElement>(this, "[data-action]").forEach((element) => {
			const str = element.dataset.action;
			if (!str) return;

			const handlers: Handler[] = [];

			for (const action of parseActions(str)) {
				if (action.controller !== this.tagName.toLowerCase()) continue;

				const handler = (event: Event) => this.#handleAction(event, element, action);

				let targetNode: EventTarget = element;
				let eventName = action.event;

				if (action.event.endsWith("@window")) {
					eventName = action.event.replace("@window", "");
					targetNode = window;
				} else if (action.event.endsWith("@document")) {
					eventName = action.event.replace("@document", "");
					targetNode = document;
				}

				targetNode.addEventListener(eventName, handler);

				handlers.push({event: eventName, handler, target: targetNode});
			}

			if (handlers.length) {
				this.#handlers.set(element, handlers);
			}
		});
	}

	#cleanupActions() {
		for (const [element, handlers] of this.#handlers.entries()) {
			for (const {event, handler, target} of handlers) {
				// Use the stored target (window/document), or default to the element
				const targetNode = target || element;
				targetNode.removeEventListener(event, handler);
			}
		}

		this.#handlers.clear();
	}

	#updateQueries() {
		if (!this[targetKey] || this[targetKey].length === 0) return;

		let needsUpdate = false;
		for (const target of this[targetKey]) {
			const propertyKey = target.propertyKey;
			const nextElement = target.query;
			const current = (this as any)[propertyKey];

			let hasChanged = false;
			if (Array.isArray(nextElement)) {
				const currentElements = current as Element[] | undefined;
				if (
					!currentElements ||
					currentElements.length !== nextElement.length ||
					nextElement.some((el) => !currentElements.includes(el))
				) {
					hasChanged = true;
				}
			} else {
				if (current !== nextElement) {
					hasChanged = true;
				}
			}

			if (hasChanged) {
				(this as any)[propertyKey] = nextElement;
				needsUpdate = true;
			}
		}

		if (needsUpdate) {
			this.requestUpdate();
		}
	}
}
