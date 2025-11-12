import {Controller, register, target} from "../src";

@register
export class HelloWorld extends Controller {
	@target test!: HTMLDivElement;

	connectedCallback() {
		console.log(this.test);
	}
}
