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

/**
 * Decorator to find a single element with data-target.
 * @example @target myTarget;
 */
export function target(_value: undefined, context: ClassFieldDecoratorContext) {
	const propertyKey = context.name as string;

	context.addInitializer(function () {
		const instance = this as HTMLElement;

		Object.defineProperty(instance, propertyKey, {
			get: function (this: HTMLElement) {
				const controller = this.tagName.toLowerCase();
				const query = `[data-target~="${controller}.${propertyKey}"]`;
				return findElements(this, query)?.[0];
			},
			enumerable: true,
			configurable: true
		});
	});
}

/**
 * Decorator to find all elements with data-target.
 * @example @targets myTargets;
 */
export function targets(_value: undefined, context: ClassFieldDecoratorContext) {
	const propertyKey = context.name as string;

	context.addInitializer(function () {
		const instance = this as HTMLElement;

		Object.defineProperty(instance, propertyKey, {
			get: function (this: HTMLElement) {
				const controller = this.tagName.toLowerCase();
				const query = `[data-target~="${controller}.${propertyKey}"]`;
				return findElements(this, query);
			},
			enumerable: true,
			configurable: true
		});
	});
}
