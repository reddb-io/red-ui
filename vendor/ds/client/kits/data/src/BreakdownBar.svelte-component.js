import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { breakdownItems } from "./core/breakdown-bar.js";
import { quietControl } from "@reddb-io/design-system/base";
import { formatChartNumber } from "./chart.js";
export * from "./core/breakdown-bar.js";
var root = $.from_html(`<span aria-hidden="true" class="min-w-0 h-full border-e border-background last:border-e-0"></span>`);
var root_1 = $.from_html(`<button type="button"><span aria-hidden="true" class="size-[var(--reddb-spatial-gap-md)] shrink-0 rounded-full"></span> <span class="text-ink-muted tabular-nums"> </span></button>`);
var root_2 = $.from_html(`<button type="button">Show all groups</button>`);
var root_3 = $.from_html(`<p class="m-0 self-center text-caption text-ink-muted">No contribution in this period.</p>`);
var root_4 = $.from_html(`<div data-breakdown-bar=""><div role="img" data-breakdown-segments="" class="flex h-[var(--reddb-spatial-control-height-sm)] overflow-hidden rounded-md bg-muted"></div> <div role="group" class="flex min-w-0 flex-wrap gap-x-[var(--reddb-spatial-gap-md)] gap-y-[var(--reddb-spatial-gap-sm)]"><!> <!> <!></div></div>`);
function BreakdownBar($$anchor, $$props) {
  $.push($$props, true);
  let format = $.prop($$props, "format", 3, formatChartNumber), selected = $.prop($$props, "selected", 15, null), className = $.prop($$props, "class", 3, "");
  const resolved = $.derived(() => breakdownItems($$props.items));
  const active = $.derived(() => $.get(resolved).some((item) => item.id === selected()) ? selected() : null);
  const total = $.derived(() => $.get(resolved).reduce((sum, item) => sum + item.value, 0));
  function choose(id) {
    selected(id === $.get(active) ? null : id);
    $$props.onselectedchange?.(selected());
  }
  var div = root_4();
  var div_1 = $.child(div);
  $.each(div_1, 21, () => $.get(resolved).filter((item) => item.value > 0), (item) => item.id, ($$anchor2, item) => {
    var span = root();
    let styles;
    $.template_effect(() => {
      $.set_attribute(span, "data-breakdown-segment", $.get(item).id);
      styles = $.set_style(span, "", styles, {
        width: `${$.get(item).fraction * 100}%`,
        background: $.get(item).paint,
        opacity: $.get(active) && $.get(active) !== $.get(item).id ? 0.35 : 1
      });
    });
    $.append($$anchor2, span);
  });
  $.reset(div_1);
  var div_2 = $.sibling(div_1, 2);
  var node = $.child(div_2);
  $.each(node, 17, () => $.get(resolved), (item) => item.id, ($$anchor2, item) => {
    var button = root_1();
    var span_1 = $.child(button);
    let styles_1;
    var text = $.sibling(span_1);
    var span_2 = $.sibling(text);
    var text_1 = $.only_child(span_2, true);
    $.reset(button);
    $.template_effect(
      ($0, $1) => {
        $.set_attribute(button, "aria-pressed", $.get(active) === $.get(item).id);
        $.set_attribute(button, "data-breakdown-group", $.get(item).id);
        $.set_class(button, 1, $0);
        styles_1 = $.set_style(span_1, "", styles_1, { background: $.get(item).paint });
        $.set_text(text, ` ${$.get(item).label ?? ""}`);
        $.set_text(text_1, $1);
      },
      [
        () => $.clsx(quietControl({
          ink: "foreground",
          class: "inline-flex min-h-[var(--reddb-spatial-control-height-sm)] items-center gap-[var(--reddb-spatial-gap-sm)] border-b-2 border-transparent text-caption aria-pressed:border-foreground"
        })),
        () => format()($.get(item).value)
      ]
    );
    $.delegated("click", button, () => choose($.get(item).id));
    $.append($$anchor2, button);
  });
  var node_1 = $.sibling(node, 2);
  {
    var consequent = ($$anchor2) => {
      var button_1 = root_2();
      $.template_effect(($0) => $.set_class(button_1, 1, $0), [
        () => $.clsx(quietControl({
          class: "min-h-[var(--reddb-spatial-control-height-sm)] text-caption underline"
        }))
      ]);
      $.delegated("click", button_1, () => choose(null));
      $.append($$anchor2, button_1);
    };
    $.if(node_1, ($$render) => {
      if ($.get(active)) $$render(consequent);
    });
  }
  var node_2 = $.sibling(node_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p = root_3();
      $.append($$anchor2, p);
    };
    $.if(node_2, ($$render) => {
      if ($.get(total) === 0) $$render(consequent_1);
    });
  }
  $.reset(div_2);
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_class(div, 1, `grid min-w-0 gap-[var(--reddb-spatial-gap-sm)] ${className()}`);
      $.set_attribute(div_1, "aria-label", $0);
      $.set_attribute(div_2, "aria-label", `${$$props.label} groups`);
    },
    [
      () => `${$$props.label}: ${format()($.get(total))} total. ${$.get(resolved).map((item) => `${item.label} ${(item.fraction * 100).toFixed(1)}%`).join(", ")}`
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["click"]);
export {
  BreakdownBar as default
};
