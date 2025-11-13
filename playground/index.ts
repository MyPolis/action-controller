import {Controller, register, target, targets} from "../dist";

@register
export class HelloWorld extends Controller {
	@target target!: HTMLDivElement;
	@targets many!: HTMLDivElement[];

	connectedCallback() {
		super.connectedCallback();
		console.log("HelloWorld connected.", this.target?.outerHTML);
		console.log(this.many);
	}

	updated() {
		console.log("HelloWorld updated. Current target:", this.target?.outerHTML);
	}

	toggle() {
		const container = this.querySelector("#dynamic-target-container");
		if (!container) return;

		if (this.target) {
			this.target.remove();
		} else {
			const newDiv = document.createElement("div");
			newDiv.setAttribute("data-target", "hello-world.target");
			newDiv.textContent = "Newly Added Dynamic Target";
			container.appendChild(newDiv);
		}
	}
}
