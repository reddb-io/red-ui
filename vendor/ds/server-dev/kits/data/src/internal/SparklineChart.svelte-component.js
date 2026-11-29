SparklineChart[$.FILENAME] = "kits/data/src/internal/SparklineChart.svelte";
import * as $ from "svelte/internal/server";
import { Area, ChartCore as Chart, Rect, Spline, Svg } from "layerchart/svg";
import { curveLinear, curveMonotoneX } from "d3-shape";
function SparklineChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const { strokeWidth = 2, data, curve, variant, width, height } = $$props;
      const observations = $.derived(() => data.filter((point) => Number.isFinite(point.y)));
      const interpolation = $.derived(() => curve === "smooth" ? curveMonotoneX : curveLinear);
      const zeroDomain = $.derived(() => {
        let low = 0, high = 0;
        for (const point of observations()) {
          low = Math.min(low, point.y);
          high = Math.max(high, point.y);
        }
        return low === high ? [0, 1] : [low, high];
      });
      const columns = $.derived(() => observations().map((point) => ({ x: point.x - 0.36, x1: point.x + 0.36, y: 0, y1: point.y })));
      Chart($$renderer2, {
        ssr: true,
        data: observations(),
        x: "x",
        y: "y",
        xDomain: variant === "bar" ? [-0.5, Math.max(0.5, data.length - 0.5)] : void 0,
        xNice: false,
        yDomain: variant === "line" && observations().length ? void 0 : zeroDomain(),
        width,
        height,
        pointerEvents: false,
        tooltipContext: false,
        padding: 2,
        children: $.prevent_snippet_stringification(($$renderer3) => {
          Svg($$renderer3, {
            pointerEvents: false,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              if (variant === "bar") {
                $$renderer4.push("<!--[0-->");
                Rect($$renderer4, {
                  data: columns(),
                  x0: "x",
                  x1: "x1",
                  y0: "y",
                  y1: "y1",
                  fill: "var(--color-primary)",
                  "data-sparkline-column": true
                });
              } else {
                $$renderer4.push("<!--[-1-->");
                if (variant === "area") {
                  $$renderer4.push("<!--[0-->");
                  Area($$renderer4, {
                    data,
                    y0: () => 0,
                    defined: (point) => Number.isFinite(point.y),
                    curve: interpolation(),
                    fill: "var(--color-primary)",
                    fillOpacity: 0.25,
                    "data-sparkline-area": true
                  });
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--> `);
                Spline($$renderer4, {
                  data,
                  defined: (point) => Number.isFinite(point.y),
                  curve: interpolation(),
                  stroke: "var(--color-primary)",
                  strokeWidth
                });
                $$renderer4.push(`<!---->`);
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
    },
    SparklineChart
  );
}
SparklineChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SparklineChart_default = SparklineChart;
export {
  SparklineChart_default as default
};
