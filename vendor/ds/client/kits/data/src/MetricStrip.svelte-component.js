import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import KpiCard from "./KpiCard.svelte-component.js";
import Sparkline from "./Sparkline.svelte-component.js";
import { uniqueEntities } from "./operational.js";
import { operationalView } from "./operational.variants.js";
var root = $.from_html(`<div data-metric-strip="" role="group"></div>`);
function MetricStrip($$anchor, $$props) {
  $.push($$props, true);
  const s = operationalView();
  var div = root();
  $.each(div, 21, () => uniqueEntities($$props.items, "MetricStrip"), (metric) => metric.id, ($$anchor2, metric) => {
    var fragment = $.comment();
    var node = $.first_child(fragment);
    {
      var consequent = ($$anchor3) => {
        {
          const sparkline = ($$anchor4) => {
            {
              let $0 = $.derived(() => $.get(metric).values ?? []);
              let $1 = $.derived(() => $.get(metric).variant ?? "line");
              let $2 = $.derived(() => `${$.get(metric).label} trend`);
              Sparkline($$anchor4, {
                get values() {
                  return $.get($0);
                },
                get variant() {
                  return $.get($1);
                },
                get label() {
                  return $.get($2);
                }
              });
            }
          };
          KpiCard($$anchor3, {
            get label() {
              return $.get(metric).label;
            },
            get value() {
              return $.get(metric).value;
            },
            get description() {
              return $.get(metric).description;
            },
            get delta() {
              return $.get(metric).delta;
            },
            get polarity() {
              return $.get(metric).polarity;
            },
            sparkline,
            $$slots: { sparkline: true }
          });
        }
      };
      var alternate = ($$anchor3) => {
        KpiCard($$anchor3, {
          get label() {
            return $.get(metric).label;
          },
          get value() {
            return $.get(metric).value;
          },
          get description() {
            return $.get(metric).description;
          },
          get delta() {
            return $.get(metric).delta;
          },
          get polarity() {
            return $.get(metric).polarity;
          }
        });
      };
      $.if(node, ($$render) => {
        if ($.get(metric).values?.length) $$render(consequent);
        else $$render(alternate, -1);
      });
    }
    $.append($$anchor2, fragment);
  });
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_attribute(div, "aria-label", $$props.label);
      $.set_class(div, 1, $0);
    },
    [() => $.clsx(s.metrics({ class: $$props.class }))]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  MetricStrip as default
};
