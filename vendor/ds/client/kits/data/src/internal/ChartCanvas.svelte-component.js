import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { ChartCore as Chart, Svg } from "layerchart/svg";
function ChartCanvas($$anchor, $$props) {
  let data = $.prop($$props, "data", 19, () => []), padding = $.prop($$props, "padding", 3, 0);
  Chart($$anchor, {
    ssr: true,
    get width() {
      return $$props.width;
    },
    get height() {
      return $$props.height;
    },
    get data() {
      return data();
    },
    get padding() {
      return padding();
    },
    axis: false,
    grid: false,
    rule: false,
    highlight: false,
    tooltipContext: false,
    children: ($$anchor2, $$slotProps) => {
      Svg($$anchor2, {
        get title() {
          return $$props.label;
        },
        role: "group",
        get "aria-label"() {
          return $$props.label;
        },
        children: ($$anchor3, $$slotProps2) => {
          var fragment_2 = $.comment();
          var node = $.first_child(fragment_2);
          $.snippet(node, () => $$props.children);
          $.append($$anchor3, fragment_2);
        },
        $$slots: { default: true }
      });
    },
    $$slots: { default: true }
  });
}
export {
  ChartCanvas as default
};
