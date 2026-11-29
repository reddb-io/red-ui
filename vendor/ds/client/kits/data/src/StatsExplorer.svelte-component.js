import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { quietControl } from "@reddb-io/design-system/base";
import KpiCard from "./KpiCard.svelte-component.js";
import Table from "./Table.svelte-component.js";
import { formatStatsMetric, statsGaugePercent } from "./stats-explorer.js";
import { statsExplorerClasses as styles } from "./stats-explorer.variants.js";
import { formatStatsMetric as formatStatsMetric2, statsGaugePercent as statsGaugePercent2 } from "./stats-explorer.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<span class="text-ink-muted"> </span>`);
var root_2 = $.from_html(`<div><svg viewBox="0 0 120 70" role="img"><path d="M 15 60 A 45 45 0 0 1 105 60" fill="none" stroke="var(--reddb-color-muted)" stroke-width="10" stroke-linecap="round"></path><path d="M 15 60 A 45 45 0 0 1 105 60" fill="none" stroke="var(--reddb-color-foreground)" stroke-width="10" stroke-linecap="round" pathLength="100"></path></svg> <p> </p></div>`);
var root_3 = $.from_html(`<div role="region" tabindex="0"><div></div></div>`);
var root_4 = $.from_html(`<div><button type="button">kpis</button> <button type="button">gauges</button> <button type="button">table</button> <span> </span><!></div> <!>`, 1);
var root_5 = $.from_html(`<section data-stats-explorer=""><!></section>`);
function StatsExplorer($$anchor, $$props) {
  $.push($$props, true);
  let emptyLabel = $.prop($$props, "emptyLabel", 3, "No numeric statistics in this result."), className = $.prop($$props, "class", 3, "");
  let mode = $.state("kpi");
  const columns = [
    { key: "label", header: "Metric" },
    { key: "value", header: "Value", align: "end" },
    { key: "unit", header: "Unit" }
  ];
  const rows = $.derived(() => $$props.metrics.map((metric, id) => ({
    id,
    label: metric.label,
    value: metric.value.toLocaleString(),
    unit: metric.unit || "-"
  })));
  const maximum = $.derived(() => $$props.metrics.reduce((max, metric) => Math.max(max, Math.abs(metric.value)), 1));
  var section = root_5();
  var node = $.child(section);
  {
    var consequent = ($$anchor2) => {
      var p = root();
      var text = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, $.clsx(styles.content));
        $.set_text(text, emptyLabel());
      });
      $.append($$anchor2, p);
    };
    var alternate_2 = ($$anchor2) => {
      var fragment = root_4();
      var div = $.first_child(fragment);
      var button = $.child(div);
      var button_1 = $.sibling(button, 2);
      var button_2 = $.sibling(button_1, 2);
      var span = $.sibling(button_2, 2);
      var text_1 = $.only_child(span);
      var node_1 = $.sibling(span);
      {
        var consequent_1 = ($$anchor3) => {
          var span_1 = root_1();
          var text_2 = $.only_child(span_1, true);
          $.template_effect(() => $.set_text(text_2, $$props.context));
          $.append($$anchor3, span_1);
        };
        $.if(node_1, ($$render) => {
          if ($$props.context) $$render(consequent_1);
        });
      }
      $.reset(div);
      var node_2 = $.sibling(div, 2);
      {
        var consequent_2 = ($$anchor3) => {
          {
            let $0 = $.derived(() => Math.max(1, $.get(rows).length));
            Table($$anchor3, {
              get caption() {
                return $$props.label;
              },
              captionHidden: true,
              get columns() {
                return columns;
              },
              get rows() {
                return $.get(rows);
              },
              rowKey: "id",
              get pageSize() {
                return $.get($0);
              },
              columnVisibility: false
            });
          }
        };
        var alternate_1 = ($$anchor3) => {
          var div_1 = root_3();
          var div_2 = $.child(div_1);
          $.each(div_2, 23, () => $$props.metrics, (metric, index) => `${metric.key}-${index}`, ($$anchor4, metric) => {
            var fragment_2 = $.comment();
            var node_3 = $.first_child(fragment_2);
            {
              var consequent_3 = ($$anchor5) => {
                {
                  let $0 = $.derived(() => formatStatsMetric($.get(metric).value, $.get(metric).unit));
                  KpiCard($$anchor5, {
                    get label() {
                      return $.get(metric).label;
                    },
                    get value() {
                      return $.get($0);
                    }
                  });
                }
              };
              var alternate = ($$anchor5) => {
                var div_3 = root_2();
                var svg = $.child(div_3);
                var path = $.sibling($.child(svg));
                $.reset(svg);
                var p_1 = $.sibling(svg, 2);
                var text_3 = $.only_child(p_1);
                $.reset(div_3);
                $.template_effect(
                  ($0, $1) => {
                    $.set_class(div_3, 1, $.clsx(styles.gauge));
                    $.set_class(svg, 0, $.clsx(styles.svg));
                    $.set_attribute(svg, "aria-label", `${$.get(metric).label} gauge`);
                    $.set_attribute(path, "stroke-dasharray", $0);
                    $.set_text(text_3, `${$.get(metric).label ?? ""}: ${$1 ?? ""}`);
                  },
                  [
                    () => `${statsGaugePercent($.get(metric).value, $.get(maximum))} 100`,
                    () => formatStatsMetric($.get(metric).value, $.get(metric).unit)
                  ]
                );
                $.append($$anchor5, div_3);
              };
              $.if(node_3, ($$render) => {
                if ($.get(mode) === "kpi") $$render(consequent_3);
                else $$render(alternate, -1);
              });
            }
            $.append($$anchor4, fragment_2);
          });
          $.reset(div_2);
          $.reset(div_1);
          $.template_effect(() => {
            $.set_class(div_1, 1, $.clsx(styles.content));
            $.set_attribute(div_1, "aria-label", `${$$props.label} values`);
            $.set_class(div_2, 1, $.clsx(styles.grid));
          });
          $.append($$anchor3, div_1);
        };
        $.if(node_2, ($$render) => {
          if ($.get(mode) === "table") $$render(consequent_2);
          else $$render(alternate_1, -1);
        });
      }
      $.template_effect(
        ($0, $1, $2, $3) => {
          $.set_class(div, 1, $.clsx(styles.toolbar));
          $.set_class(button, 1, $0);
          $.set_attribute(button, "aria-pressed", $.get(mode) === "kpi");
          $.set_class(button_1, 1, $1);
          $.set_attribute(button_1, "aria-pressed", $.get(mode) === "gauge");
          $.set_class(button_2, 1, $2);
          $.set_attribute(button_2, "aria-pressed", $.get(mode) === "table");
          $.set_text(text_1, `${$3 ?? ""} metrics`);
        },
        [
          () => $.clsx(quietControl({
            selected: $.get(mode) === "kpi",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })),
          () => $.clsx(quietControl({
            selected: $.get(mode) === "gauge",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })),
          () => $.clsx(quietControl({
            selected: $.get(mode) === "table",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })),
          () => $$props.metrics.length.toLocaleString()
        ]
      );
      $.delegated("click", button, () => $.set(mode, "kpi"));
      $.delegated("click", button_1, () => $.set(mode, "gauge"));
      $.delegated("click", button_2, () => $.set(mode, "table"));
      $.append($$anchor2, fragment);
    };
    $.if(node, ($$render) => {
      if ($$props.metrics.length === 0) $$render(consequent);
      else $$render(alternate_2, -1);
    });
  }
  $.reset(section);
  $.template_effect(() => {
    $.set_attribute(section, "aria-label", $$props.label);
    $.set_class(section, 1, `${styles.root} ${className()}`);
  });
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  StatsExplorer as default,
  formatStatsMetric2 as formatStatsMetric,
  statsGaugePercent2 as statsGaugePercent
};
