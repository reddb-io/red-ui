Candlestick[$.FILENAME] = "kits/data/src/Candlestick.svelte";
import * as $ from "svelte/internal/server";
import CompositeChart from "./CompositeChart.svelte-component.js";
function Candlestick($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        label,
        overlays = [],
        candleLabel = "OHLC",
        series = 1,
        hiddenSeries = [],
        expanded = false,
        activeX = null,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const layers = $.derived(() => [
        {
          id: "candles",
          label: candleLabel,
          kind: "candlestick",
          data,
          series
        },
        ...overlays
      ]);
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        CompositeChart($$renderer3, $.spread_props([
          rest,
          {
            label,
            data: layers(),
            get hiddenSeries() {
              return hiddenSeries;
            },
            set hiddenSeries($$value) {
              hiddenSeries = $$value;
              $$settled = false;
            },
            get expanded() {
              return expanded;
            },
            set expanded($$value) {
              expanded = $$value;
              $$settled = false;
            },
            get activeX() {
              return activeX;
            },
            set activeX($$value) {
              activeX = $$value;
              $$settled = false;
            }
          }
        ]));
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { hiddenSeries, expanded, activeX });
    },
    Candlestick
  );
}
Candlestick.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Candlestick_default = Candlestick;
export {
  Candlestick_default as default
};
