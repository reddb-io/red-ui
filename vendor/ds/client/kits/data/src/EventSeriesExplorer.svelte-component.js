import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, quietControl } from "@reddb-io/design-system/base";
import TimeSeries from "./TimeSeries.svelte-component.js";
import Table from "./Table.svelte-component.js";
import {
  normalizeEventPoints,
  bucketOptions,
  bucketLabel,
  effectiveBucketMs,
  seriesBuckets,
  formatEventTime,
  eventPayload
} from "./event-series-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<option> </option>`);
var root_2 = $.from_html(`<label class="flex min-w-0 max-w-full flex-col">Bucket <select></select></label>`);
var root_3 = $.from_html(`<div><button type="button"> </button> <button type="button">Value</button> <label class="flex min-w-0 max-w-full flex-col">Metric <select></select></label> <!> <label class="flex min-w-0 max-w-full flex-col">Inspect bucket <select><option>All events</option><!></select></label> <!></div> <!> <!> <p> </p>`, 1);
var root_4 = $.from_html(`<section data-event-series-explorer=""><!></section>`);
function EventSeriesExplorer($$anchor, $$props) {
  $.push($$props, true);
  let emptyLabel = $.prop($$props, "emptyLabel", 3, "No time series to inspect."), className = $.prop($$props, "class", 3, "");
  let metric = $.state("");
  let mode = $.state("rate");
  let requested = $.state(6e4);
  let selected = $.state(null);
  const current = $.derived(() => $$props.series.find((item) => item.id === $.get(metric)) ?? $$props.series[0]);
  const points = $.derived(() => normalizeEventPoints($.get(current)?.points ?? []));
  const interval = $.derived(() => effectiveBucketMs($.get(points), $.get(requested)));
  const buckets = $.derived(() => seriesBuckets($.get(points), $.get(interval)));
  const selection = $.derived(() => $.get(buckets).some((bucket) => bucket.t === $.get(selected)) ? $.get(selected) : null);
  const visible = $.derived(() => $.get(points).filter((point) => $.get(selection) === null || point.t >= $.get(selection) && point.t < $.get(selection) + $.get(interval)));
  const plot = $.derived(() => $.get(mode) === "rate" ? $.get(buckets).map((bucket) => ({ x: new Date(bucket.t), y: bucket.count })) : $.get(points).map((point) => ({ x: new Date(point.t), y: point.v })));
  const rows = $.derived(() => $.get(visible).map((point, id) => ({
    id,
    time: formatEventTime(point.t),
    value: point.v,
    log: eventPayload(point.raw)
  })));
  const columns = [
    { key: "time", header: "time" },
    { key: "value", header: "value", align: "end" },
    { key: "log", header: "log" }
  ];
  const selectClass = styles.select;
  var section = root_4();
  var node = $.child(section);
  {
    var consequent = ($$anchor2) => {
      var p = root();
      var text = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, $.clsx(styles.detail));
        $.set_text(text, emptyLabel());
      });
      $.append($$anchor2, p);
    };
    var alternate = ($$anchor2) => {
      var fragment = root_3();
      var div = $.first_child(fragment);
      var button = $.child(div);
      var text_1 = $.only_child(button);
      var button_1 = $.sibling(button, 2);
      var label_1 = $.sibling(button_1, 2);
      var select = $.sibling($.child(label_1));
      $.each(select, 21, () => $$props.series, (item) => item.id, ($$anchor3, item) => {
        var option = root_1();
        var text_2 = $.only_child(option, true);
        var option_value = {};
        $.template_effect(() => {
          $.set_text(text_2, $.get(item).label);
          if (option_value !== (option_value = $.get(item).id)) {
            option.value = (option.__value = option_value) ?? "";
          }
        });
        $.append($$anchor3, option);
      });
      $.reset(select);
      var select_value;
      $.init_select(select);
      $.reset(label_1);
      var node_1 = $.sibling(label_1, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var label_2 = root_2();
          var select_1 = $.sibling($.child(label_2));
          $.each(select_1, 21, () => bucketOptions, $.index, ($$anchor4, ms) => {
            var option_1 = root_1();
            var text_3 = $.only_child(option_1, true);
            var option_1_value = {};
            $.template_effect(
              ($0) => {
                $.set_text(text_3, $0);
                if (option_1_value !== (option_1_value = $.get(ms))) {
                  option_1.value = (option_1.__value = option_1_value) ?? "";
                }
              },
              [() => bucketLabel($.get(ms))]
            );
            $.append($$anchor4, option_1);
          });
          $.reset(select_1);
          var select_1_value;
          $.init_select(select_1);
          $.reset(label_2);
          $.template_effect(() => {
            $.set_class(select_1, 1, $.clsx(selectClass));
            if (select_1_value !== (select_1_value = $.get(requested))) {
              select_1.value = (select_1.__value = select_1_value) ?? "", $.select_option(select_1, select_1_value);
            }
          });
          $.delegated("change", select_1, (event) => {
            $.set(requested, Number(event.currentTarget.value), true);
            $.set(selected, null);
          });
          $.append($$anchor3, label_2);
        };
        $.if(node_1, ($$render) => {
          if ($.get(mode) === "rate") $$render(consequent_1);
        });
      }
      var label_3 = $.sibling(node_1, 2);
      var select_2 = $.sibling($.child(label_3));
      var option_2 = $.child(select_2);
      option_2.value = option_2.__value = "";
      var node_2 = $.sibling(option_2);
      $.each(node_2, 17, () => $.get(buckets), (bucket) => bucket.t, ($$anchor3, bucket) => {
        var option_3 = root_1();
        var text_4 = $.only_child(option_3);
        var option_3_value = {};
        $.template_effect(
          ($0, $1) => {
            $.set_text(text_4, `${$0 ?? ""} \xB7 ${$.get(bucket).count ?? ""} writes \xB7 sum ${$.get(bucket).sum ?? ""}`);
            if (option_3_value !== (option_3_value = $1)) {
              option_3.value = (option_3.__value = option_3_value) ?? "";
            }
          },
          [
            () => formatEventTime($.get(bucket).t),
            () => String($.get(bucket).t)
          ]
        );
        $.append($$anchor3, option_3);
      });
      $.reset(select_2);
      var select_2_value;
      $.init_select(select_2);
      $.reset(label_3);
      var node_3 = $.sibling(label_3, 2);
      {
        var consequent_2 = ($$anchor3) => {
          Button($$anchor3, {
            onclick: () => $.set(selected, null),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_5 = $.text("Clear bucket");
              $.append($$anchor4, text_5);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_3, ($$render) => {
          if ($.get(selection) !== null) $$render(consequent_2);
        });
      }
      $.reset(div);
      var node_4 = $.sibling(div, 2);
      {
        let $0 = $.derived(() => `${$$props.label}: ${$.get(mode) === "rate" ? "writes per bucket" : $.get(current).label}`);
        let $1 = $.derived(() => $.get(mode) === "rate" ? "bar" : "line");
        let $2 = $.derived(() => $.get(mode) === "rate" ? (value) => $.set(selected, value, true) : void 0);
        TimeSeries(node_4, {
          get label() {
            return $.get($0);
          },
          get data() {
            return $.get(plot);
          },
          get variant() {
            return $.get($1);
          },
          curve: "linear",
          size: "md",
          get onselect() {
            return $.get($2);
          },
          interactive: true
        });
      }
      var node_5 = $.sibling(node_4, 2);
      {
        let $0 = $.derived(() => `${$$props.label} events`);
        Table(node_5, {
          get caption() {
            return $.get($0);
          },
          captionHidden: true,
          get columns() {
            return columns;
          },
          get rows() {
            return $.get(rows);
          },
          rowKey: "id",
          pageSize: 80,
          columnVisibility: false
        });
      }
      var p_1 = $.sibling(node_5, 2);
      var text_6 = $.only_child(p_1);
      $.template_effect(
        ($0, $1, $2, $3, $4) => {
          $.set_class(div, 1, $.clsx(styles.toolbar));
          $.set_class(button, 1, $0);
          $.set_attribute(button, "aria-pressed", $.get(mode) === "rate");
          $.set_text(text_1, `Writes/${$1 ?? ""}`);
          $.set_class(button_1, 1, $2);
          $.set_attribute(button_1, "aria-pressed", $.get(mode) === "line");
          $.set_class(select, 1, $.clsx(selectClass));
          if (select_value !== (select_value = $.get(current).id)) {
            select.value = (select.__value = select_value) ?? "", $.select_option(select, select_value);
          }
          $.set_class(select_2, 1, $.clsx(selectClass));
          if (select_2_value !== (select_2_value = $3)) {
            select_2.value = (select_2.__value = select_2_value) ?? "", $.select_option(select_2, select_2_value);
          }
          $.set_class(p_1, 1, $.clsx(styles.detail));
          $.set_text(text_6, `${$.get(visible).length ?? ""} inserts${$$props.context ? ` \xB7 ${$$props.context}` : ""}${$4 ?? ""}`);
        },
        [
          () => $.clsx(quietControl({
            selected: $.get(mode) === "rate",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })),
          () => bucketLabel($.get(interval)),
          () => $.clsx(quietControl({
            selected: $.get(mode) === "line",
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })),
          () => $.get(selection) === null ? "" : String($.get(selection)),
          () => $.get(selection) !== null ? ` \xB7 bucket ${formatEventTime($.get(selection))}` : ""
        ]
      );
      $.delegated("click", button, () => $.set(mode, "rate"));
      $.delegated("click", button_1, () => $.set(mode, "line"));
      $.delegated("change", select, (event) => {
        $.set(metric, event.currentTarget.value, true);
        $.set(selected, null);
      });
      $.delegated("change", select_2, (event) => $.set(selected, event.currentTarget.value === "" ? null : Number(event.currentTarget.value), true));
      $.append($$anchor2, fragment);
    };
    $.if(node, ($$render) => {
      if (!$.get(current)) $$render(consequent);
      else $$render(alternate, -1);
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
$.delegate(["click", "change"]);
export {
  EventSeriesExplorer as default
};
