ChartCanvas[$.FILENAME] = "kits/data/src/internal/ChartCanvas.svelte";
import * as $ from "svelte/internal/server";
import { ChartCore as Chart, Svg } from "layerchart/svg";
function ChartCanvas($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { width, height, label, data = [], padding = 0, children } = $$props;
      Chart($$renderer2, {
        ssr: true,
        width,
        height,
        data,
        padding,
        axis: false,
        grid: false,
        rule: false,
        highlight: false,
        tooltipContext: false,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          Svg($$renderer3, {
            title: label,
            role: "group",
            "aria-label": label,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              children($$renderer4);
              $$renderer4.push(`<!---->`);
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
    },
    ChartCanvas
  );
}
ChartCanvas.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ChartCanvas_default = ChartCanvas;
export {
  ChartCanvas_default as default
};
