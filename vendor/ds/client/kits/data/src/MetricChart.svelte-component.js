import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Dialog, Icon, quietControl } from "@reddb-io/design-system/base";
import TimeSeries from "./TimeSeries.svelte-component.js";
import Table from "./Table.svelte-component.js";
import { formatChartNumber } from "./chart.js";
import { timeSeriesDatasets } from "./time-series.js";
import { metricStatistics } from "./metric.js";
const seriesCell = ($$anchor, $$arg0) => {
  let row = () => ($$arg0?.()).row;
  let column = () => ($$arg0?.()).column;
  let text = () => ($$arg0?.()).text;
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var span = root();
      var span_1 = $.child(span);
      let styles;
      var text_1 = $.sibling(span_1, 1, true);
      $.reset(span);
      $.template_effect(
        ($0) => {
          styles = $.set_style(span_1, "", styles, { background: $0 });
          $.set_text(text_1, text());
        },
        [() => String(row().paint)]
      );
      $.append($$anchor2, span);
    };
    var alternate = ($$anchor2) => {
      var text_2 = $.text();
      $.template_effect(() => $.set_text(text_2, text()));
      $.append($$anchor2, text_2);
    };
    $.if(node, ($$render) => {
      if (column().key === "label") $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.append($$anchor, fragment);
};
var root = $.from_html(`<span class="inline-flex items-center gap-[var(--reddb-spatial-gap-sm)]"><span aria-hidden="true" class="size-[var(--reddb-spatial-gap-md)] shrink-0 rounded-full"></span> </span>`);
var root_1 = $.from_html(`<p class="m-0 text-caption text-ink-muted"> </p>`);
var root_2 = $.from_html(`<button type="button"><span aria-hidden="true"></span> <span> </span> <span class="shrink-0 text-ink-muted tabular-nums"> </span></button>`);
var root_3 = $.from_html(`<p class="m-0 text-caption text-ink-muted">No samples in this period.</p>`);
var root_4 = $.from_html(`<p class="m-0 text-caption text-ink-muted">All series hidden. Use the legend to restore them.</p>`);
var root_5 = $.from_html(`<div data-metric-legend="" class="grid gap-[var(--reddb-spatial-gap-sm)]"><!> <!> <!></div>`);
var root_6 = $.from_html(`<div data-metric-detail="" class="grid min-w-0 gap-[var(--reddb-spatial-layout-gap-md)]"><!> <!></div>`);
var root_7 = $.from_html(`<section data-metric-chart=""><div class="flex min-w-0 items-start justify-between gap-[var(--reddb-spatial-gap-md)]"><div class="min-w-0"><p class="m-0 text-caption text-ink-muted"> </p> <p data-metric-value="" class="m-0 text-title tabular-nums"> </p> <!></div> <div class="flex shrink-0 items-center gap-[var(--reddb-spatial-gap-sm)]"><!> <!></div></div> <!> <!></section> <!>`, 1);
function MetricChart($$anchor, $$props) {
  $.push($$props, true);
  let activeX = $.prop($$props, "activeX", 15, null), layout = $.prop($$props, "layout", 3, "roomy"), readout = $.prop($$props, "readout", 3, "auto"), aggregate = $.prop($$props, "aggregate", 3, "total"), format = $.prop($$props, "format", 3, formatChartNumber), variant = $.prop($$props, "variant", 3, "bar"), curve = $.prop($$props, "curve", 3, "smooth"), presentation = $.prop($$props, "presentation", 3, "summary"), detailLabel = $.prop($$props, "detailLabel", 3, "Explore"), expandable = $.prop($$props, "expandable", 3, true), expanded = $.prop($$props, "expanded", 15, false), hiddenSeries = $.prop($$props, "hiddenSeries", 31, () => $.proxy([])), className = $.prop($$props, "class", 3, "");
  const resolved = $.derived(() => timeSeriesDatasets($$props.data, $$props.label, 1, $$props.palette));
  const statistics = $.derived(() => metricStatistics($.get(resolved)));
  const observed = $.derived(() => $.get(statistics).filter((row) => row.count > 0));
  const headline = $.derived(() => $.get(observed).length ? aggregate() === "average" ? $.get(observed).reduce((sum, row) => sum + (row.total ?? 0), 0) / $.get(observed).reduce((sum, row) => sum + row.count, 0) : $.get(observed).reduce((sum, row) => sum + (row[aggregate()] ?? 0), 0) : null);
  const reading = (value) => typeof value === "number" ? format()(value) : "No samples";
  const columns = $.derived(() => [
    { key: "label", header: "Series", sortable: true },
    {
      key: "min",
      header: "Min",
      sortable: true,
      align: "end",
      format: reading
    },
    {
      key: "max",
      header: "Max",
      sortable: true,
      align: "end",
      format: reading
    },
    {
      key: "average",
      header: "Average",
      sortable: true,
      align: "end",
      format: reading
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      align: "end",
      format: reading
    }
  ]);
  function toggle(id) {
    hiddenSeries(hiddenSeries().includes(id) ? hiddenSeries().filter((value) => value !== id) : [...hiddenSeries(), id]);
    $$props.onhiddenserieschange?.(hiddenSeries());
  }
  function openDetails() {
    expanded(true);
    $$props.onexpandedchange?.(true);
  }
  var fragment_2 = root_7();
  var section = $.first_child(fragment_2);
  var div = $.child(section);
  var div_1 = $.child(div);
  var p = $.child(div_1);
  var text_3 = $.only_child(p, true);
  var p_1 = $.sibling(p, 2);
  var text_4 = $.only_child(p_1, true);
  var node_1 = $.sibling(p_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_2 = root_1();
      var text_5 = $.only_child(p_2, true);
      $.template_effect(() => $.set_text(text_5, $$props.description));
      $.append($$anchor2, p_2);
    };
    $.if(node_1, ($$render) => {
      if ($$props.description) $$render(consequent_1);
    });
  }
  $.reset(div_1);
  var div_2 = $.sibling(div_1, 2);
  var node_2 = $.child(div_2);
  {
    var consequent_2 = ($$anchor2) => {
      Button($$anchor2, {
        get href() {
          return $$props.detailHref;
        },
        variant: "ghost",
        size: "sm",
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_6 = $.text();
          $.template_effect(() => $.set_text(text_6, detailLabel()));
          $.append($$anchor3, text_6);
        },
        $$slots: { default: true }
      });
    };
    $.if(node_2, ($$render) => {
      if ($$props.detailHref) $$render(consequent_2);
    });
  }
  var node_3 = $.sibling(node_2, 2);
  {
    var consequent_4 = ($$anchor2) => {
      {
        let $0 = $.derived(() => `Expand ${$$props.label}`);
        let $1 = $.derived(() => `Expand ${$$props.label}`);
        Button($$anchor2, {
          variant: "ghost",
          size: "sm",
          get "aria-label"() {
            return $.get($0);
          },
          get title() {
            return $.get($1);
          },
          onclick: openDetails,
          children: ($$anchor3, $$slotProps) => {
            var fragment_6 = $.comment();
            var node_4 = $.first_child(fragment_6);
            {
              var consequent_3 = ($$anchor4) => {
                Icon($$anchor4, {
                  get icon() {
                    return $$props.expandIcon;
                  },
                  size: "sm"
                });
              };
              var alternate_1 = ($$anchor4) => {
                var text_7 = $.text("Expand");
                $.append($$anchor4, text_7);
              };
              $.if(node_4, ($$render) => {
                if ($$props.expandIcon) $$render(consequent_3);
                else $$render(alternate_1, -1);
              });
            }
            $.append($$anchor3, fragment_6);
          },
          $$slots: { default: true }
        });
      }
    };
    $.if(node_3, ($$render) => {
      if (expandable()) $$render(consequent_4);
    });
  }
  $.reset(div_2);
  $.reset(div);
  var node_5 = $.sibling(div, 2);
  {
    let $0 = $.derived(() => $$props.size ?? (presentation() === "summary" ? "sm" : "md"));
    let $1 = $.derived(() => presentation() === "summary" ? "minimal" : "full");
    let $2 = $.derived(() => presentation() === "full");
    TimeSeries(node_5, {
      get palette() {
        return $$props.palette;
      },
      get data() {
        return $$props.data;
      },
      get timeRange() {
        return $$props.timeRange;
      },
      get onactivexchange() {
        return $$props.onactivexchange;
      },
      get label() {
        return $$props.label;
      },
      get layout() {
        return layout();
      },
      get readout() {
        return readout();
      },
      get variant() {
        return variant();
      },
      get curve() {
        return curve();
      },
      get format() {
        return format();
      },
      get formatX() {
        return $$props.formatX;
      },
      get height() {
        return $$props.height;
      },
      get size() {
        return $.get($0);
      },
      get presentation() {
        return $.get($1);
      },
      get interactive() {
        return $.get($2);
      },
      get onhiddenserieschange() {
        return $$props.onhiddenserieschange;
      },
      class: "p-0",
      get activeX() {
        return activeX();
      },
      set activeX($$value) {
        activeX($$value);
      },
      get hiddenSeries() {
        return hiddenSeries();
      },
      set hiddenSeries($$value) {
        hiddenSeries($$value);
      }
    });
  }
  var node_6 = $.sibling(node_5, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var div_3 = root_5();
      var node_7 = $.child(div_3);
      $.each(node_7, 17, () => $.get(statistics), (row) => row.id, ($$anchor3, row) => {
        var button = root_2();
        var span_2 = $.child(button);
        let styles_1;
        var span_3 = $.sibling(span_2, 2);
        var text_8 = $.only_child(span_3, true);
        var span_4 = $.sibling(span_3, 2);
        var text_9 = $.only_child(span_4, true);
        $.reset(button);
        $.template_effect(
          ($0, $1, $2, $3, $4) => {
            $.set_attribute(button, "aria-pressed", $0);
            $.set_attribute(button, "data-metric-series", $.get(row).id);
            $.set_class(button, 1, $1);
            $.set_class(span_2, 1, $2);
            styles_1 = $.set_style(span_2, "", styles_1, { color: $.get(row).paint });
            $.set_class(span_3, 1, $3);
            $.set_text(text_8, $.get(row).label);
            $.set_text(text_9, $4);
          },
          [
            () => !hiddenSeries().includes($.get(row).id),
            () => $.clsx(quietControl({
              ink: "foreground",
              class: "flex min-w-0 min-h-[var(--reddb-spatial-control-height-sm)] items-center gap-[var(--reddb-spatial-gap-md)] rounded-md text-caption"
            })),
            () => `size-[var(--reddb-spatial-gap-md)] shrink-0 rounded-full border border-current ${hiddenSeries().includes($.get(row).id) ? "bg-transparent" : "bg-current"}`,
            () => `min-w-0 flex-1 text-start ${hiddenSeries().includes($.get(row).id) ? "text-ink-muted" : ""}`,
            () => reading($.get(row)[aggregate()])
          ]
        );
        $.delegated("click", button, () => toggle($.get(row).id));
        $.append($$anchor3, button);
      });
      var node_8 = $.sibling(node_7, 2);
      {
        var consequent_5 = ($$anchor3) => {
          var p_3 = root_3();
          $.append($$anchor3, p_3);
        };
        $.if(node_8, ($$render) => {
          if ($.get(statistics).length === 0) $$render(consequent_5);
        });
      }
      var node_9 = $.sibling(node_8, 2);
      {
        var consequent_6 = ($$anchor3) => {
          var p_4 = root_4();
          $.append($$anchor3, p_4);
        };
        var d = $.derived(() => $.get(statistics).length > 0 && $.get(statistics).every((row) => hiddenSeries().includes(row.id)));
        $.if(node_9, ($$render) => {
          if ($.get(d)) $$render(consequent_6);
        });
      }
      $.reset(div_3);
      $.template_effect(() => $.set_attribute(div_3, "aria-label", `${$$props.label} series`));
      $.append($$anchor2, div_3);
    };
    $.if(node_6, ($$render) => {
      if (presentation() === "summary") $$render(consequent_7);
    });
  }
  $.reset(section);
  var node_10 = $.sibling(section, 2);
  Dialog(node_10, {
    get title() {
      return $$props.label;
    },
    get description() {
      return $$props.description;
    },
    size: "xl",
    get onopenchange() {
      return $$props.onexpandedchange;
    },
    get open() {
      return expanded();
    },
    set open($$value) {
      expanded($$value);
    },
    children: ($$anchor2, $$slotProps) => {
      var fragment_8 = $.comment();
      var node_11 = $.first_child(fragment_8);
      {
        var consequent_8 = ($$anchor3) => {
          var div_4 = root_6();
          var node_12 = $.child(div_4);
          TimeSeries(node_12, {
            get palette() {
              return $$props.palette;
            },
            get data() {
              return $$props.data;
            },
            get timeRange() {
              return $$props.timeRange;
            },
            get onactivexchange() {
              return $$props.onactivexchange;
            },
            get label() {
              return $$props.label;
            },
            get layout() {
              return layout();
            },
            get readout() {
              return readout();
            },
            get variant() {
              return variant();
            },
            get curve() {
              return curve();
            },
            get format() {
              return format();
            },
            get formatX() {
              return $$props.formatX;
            },
            size: "lg",
            get onhiddenserieschange() {
              return $$props.onhiddenserieschange;
            },
            get activeX() {
              return activeX();
            },
            set activeX($$value) {
              activeX($$value);
            },
            get hiddenSeries() {
              return hiddenSeries();
            },
            set hiddenSeries($$value) {
              hiddenSeries($$value);
            }
          });
          var node_13 = $.sibling(node_12, 2);
          {
            let $0 = $.derived(() => `${$$props.label}: observed sample statistics`);
            Table(node_13, {
              get caption() {
                return $.get($0);
              },
              get columns() {
                return $.get(columns);
              },
              get rows() {
                return $.get(statistics);
              },
              rowKey: "id",
              get cell() {
                return seriesCell;
              }
            });
          }
          $.reset(div_4);
          $.append($$anchor3, div_4);
        };
        $.if(node_11, ($$render) => {
          if (expanded()) $$render(consequent_8);
        });
      }
      $.append($$anchor2, fragment_8);
    },
    $$slots: { default: true }
  });
  $.template_effect(
    ($0) => {
      $.set_attribute(section, "data-metric-presentation", presentation());
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, `flex min-w-0 flex-col gap-[var(--reddb-spatial-layout-gap-sm)] rounded-lg border border-muted bg-elevation-raised-surface p-[var(--reddb-spatial-inset-md)] text-foreground ${className()}`);
      $.set_text(text_3, $$props.label);
      $.set_text(text_4, $0);
    },
    [() => reading($.get(headline))]
  );
  $.append($$anchor, fragment_2);
  $.pop();
}
$.delegate(["click"]);
export {
  MetricChart as default
};
