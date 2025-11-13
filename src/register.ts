export const slugify = (str: unknown): string =>
	String(typeof str === "symbol" ? str.description : str)
		.replace(/([A-Z]($|[a-z]))/g, "-$1")
		.replace(/--/g, "-")
		.replace(/^-|-$/, "")
		.toLowerCase();

export function register(classObject: CustomElementConstructor, context: ClassDecoratorContext) {
	// Ensure the decorator is only used on classes.
	if (context.kind !== "class") {
		throw new Error("The @register decorator can only be applied to classes.");
	}

	const name = slugify(classObject.name).replace(/-element$/, "");

	try {
		window.customElements.define(name, classObject);
		// @ts-ignore
		window[classObject.name] = customElements.get(name);
	} catch (e: unknown) {
		if (!(e instanceof DOMException && e.name === "NotSupportedError")) throw e;
	}

	// With modern decorators, you don't need to return the class
	// if you are not replacing it with a new one. This decorator's
	// purpose is the side-effect of registration.
}
