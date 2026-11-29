import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Area, ChartCore as Chart, Rect, Spline, Svg } from "layerchart/svg";
import { curveLinear, curveMonotoneX } from "d3-shape";
var root = $.from_html(`<!> <!>`, 1);
function SparklineChart($$anchor, $$props) {
  $.push($$props, true);
  const strokeWidth = $.prop($$props, "strokeWidth", 3, 2);
  const observations = $.derived(() => $$props.data.filter((point) => Number.isFinite(point.y)));
  const interpolation = $.derived(() => $$props.curve === "smooth" ? curveMonotoneX : curveLinear);
  const zeroDomain = $.derived(() => {
    let low = 0, high = 0;
    for (const point of $.get(observations)) {
      low = Math.min(low, point.y);
      high = Math.max(high, point.y);
    }
    return low === high ? [0, 1] : [low, high];
  });
  const columns = $.derived(() => $.get(observations).map((point) => ({ x: point.x - 0.36, x1: point.x + 0.36, y: 0, y1: point.y })));
  {
    let $0 = $.derived(() => $$props.variant === "bar" ? [-0.5, Math.max(0.5, $$props.data.length - 0.5)] : void 0);
    let $1 = $.derived(() => $$props.variant === "line" && $.get(observations).length ? void 0 : $.get(zeroDomain));
    Chart($$anchor, {
      ssr: true,
      get data() {
        return $.get(observations);
      },
      x: "x",
      y: "y",
      get xDomain() {
        return $.get($0);
      },
      xNice: false,
      get yDomain() {
        return $.get($1);
      },
      get width() {
        return $$props.width;
      },
      get height() {
        return $$props.height;
      },
      pointerEvents: false,
      tooltipContext: false,
      padding: 2,
      children: ($$anchor2, $$slotProps) => {
        Svg($$anchor2, {
          pointerEvents: false,
          children: ($$anchor3, $$slotProps2) => {
            var fragment_2 = $.comment();
            var node = $.first_child(fragment_2);
            {
              var consequent = ($$anchor4) => {
                Rect($$anchor4, {
                  get data() {
                    return $.get(columns);
                  },
                  x0: "x",
                  x1: "x1",
                  y0: "y",
                  y1: "y1",
                  fill: "var(--color-primary)",
                  "data-sparkline-column": true
                });
              };
              var alternate = ($$anchor4) => {
                var fragment_4 = root();
                var node_1 = $.first_child(fragment_4);
                {
                  var consequent_1 = ($$anchor5) => {
                    Area($$anchor5, {
                      get data() {
                        return $$props.data;
                      },
                      y0: () => 0,
                      defined: (point) => Number.isFinite(point.y),
                      get curve() {
                        return $.get(interpolation);
                      },
                      fill: "var(--color-primary)",
                      fillOpacity: 0.25,
                      "data-sparkline-area": true
                    });
                  };
                  $.if(node_1, ($$render) => {
                    if ($$props.variant === "area") $$render(consequent_1);
                  });
                }
                var node_2 = $.sibling(node_1, 2);
                Spline(node_2, {
                  get data() {
                    return $$props.data;
                  },
                  defined: (point) => Number.isFinite(point.y),
                  get curve() {
                    return $.get(interpolation);
                  },
                  stroke: "var(--color-primary)",
                  get strokeWidth() {
                    return strokeWidth();
                  }
                });
                $.append($$anchor4, fragment_4);
              };
              $.if(node, ($$render) => {
                if ($$props.variant === "bar") $$render(consequent);
                else $$render(alternate, -1);
              });
            }
            $.append($$anchor3, fragment_2);
          },
          $$slots: { default: true }
        });
      },
      $$slots: { default: true }
    });
  }
  $.pop();
}
export {
  SparklineChart as default
};
