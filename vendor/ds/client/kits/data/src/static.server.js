import { render } from "svelte/server";
function renderStaticVisualization(component, props) {
  return render(component, { props: { ...props, interactive: false } }).body;
}
export {
  renderStaticVisualization
};
