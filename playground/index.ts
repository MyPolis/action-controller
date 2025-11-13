import {customElement} from "lit/decorators.js";
import {Controller, target} from "../dist";

@customElement("hello-world")
export class HelloWorld extends Controller {
	@target target!: HTMLDivElement;

	connectedCallback() {
		super.connectedCallback();
		console.log("HelloWorld connected.", this.target?.outerHTML);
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
