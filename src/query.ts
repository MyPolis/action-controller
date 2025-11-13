export type Target<T extends Element = Element> = {propertyKey: string; query: T[] | T | undefined};

export function findElements<T extends Element>(controller: HTMLElement, query: string): T[] {
	const tag = controller.tagName.toLowerCase();
	const elements: T[] = [];

	// search shadow dom
	if (controller.shadowRoot) {
		const shadowElements = controller.shadowRoot.querySelectorAll(query);
		for (let i = 0; i < shadowElements.length; i++) {
			const el = shadowElements[i];
			if (!el.closest(tag)) {
				elements.push(el as T);
			}
		}
	}

	// search light dom
	const lightElements = controller.querySelectorAll(query);
	for (let i = 0; i < lightElements.length; i++) {
		const el = lightElements[i];
		if (el.closest(tag) === controller) {
			elements.push(el as T);
		}
	}

	return elements;
}

export const targetKey = Symbol("targets");

export function target(_value: undefined, context: ClassFieldDecoratorContext & {name: string}) {
	const propertyKey = context.name;
	context.addInitializer(function () {
		const instance = this as HTMLElement & {[targetKey]?: Target[]};
		if (!instance[targetKey]) {
			instance[targetKey] = [];
		}
		instance[targetKey].push({
			propertyKey,
			get query() {
				const controller = instance.tagName.toLowerCase();
				const query = `[data-target~="${controller}.${propertyKey}"]`;
				return findElements(instance, query)?.[0];
			}
		});
	});
}

export function targets(_value: undefined, context: ClassFieldDecoratorContext & {name: string}) {
	const propertyKey = context.name;
	context.addInitializer(function () {
		const instance = this as HTMLElement & {[targetKey]?: Target[]};
		if (!instance[targetKey]) {
			instance[targetKey] = [];
		}
		instance[targetKey].push({
			propertyKey,
			get query() {
				const controller = instance.tagName.toLowerCase();
				const query = `[data-target~="${controller}.${propertyKey}"]`;
				return findElements(instance, query);
			}
		});
	});
}
