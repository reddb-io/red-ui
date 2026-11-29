import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { quietControl } from "@reddb-io/design-system/base";
import { visualizationControls } from "../visualization-controls.variants.js";
import { seriesColor } from "../visualization.js";
var root = $.from_html(`<p class="m-0 mt-[var(--reddb-spatial-gap-sm)] max-w-prose text-xs text-ink-muted"> </p>`);
var root_1 = $.from_html(`<a>Explore</a>`);
var root_2 = $.from_html(`<button type="button"> </button>`);
var root_3 = $.from_html(`<li class="flex items-center gap-[var(--reddb-spatial-gap-sm)]"><span aria-hidden="true" class="inline-block h-[var(--reddb-spatial-icon-size-sm)] w-[var(--reddb-spatial-icon-size-sm)] rounded-full"></span> <!></li>`);
var root_4 = $.from_html(`<ul class="m-0 flex list-none flex-wrap gap-[var(--reddb-spatial-gap-md)] p-0 text-xs"></ul>`);
var root_5 = $.from_html(`<a> </a>`);
var root_6 = $.from_html(`<span class="block text-ink-muted"> </span>`);
var root_7 = $.from_html(`<tr class="border-b border-muted"><th scope="row" class="p-[var(--reddb-spatial-inset-sm)] text-start font-regular"><!> <!></th><td class="p-[var(--reddb-spatial-inset-sm)] text-end font-mono tabular-nums"> </td></tr>`);
var root_8 = $.from_html(`<details class="text-xs"><summary> </summary> <div class="mt-[var(--reddb-spatial-gap-sm)] overflow-auto"><table class="w-full border-collapse text-start text-xs"><caption class="sr-only"> </caption><thead><tr class="border-b border-muted text-ink-muted"><th scope="col" class="p-[var(--reddb-spatial-inset-sm)] text-start font-medium">Item</th><th scope="col" class="p-[var(--reddb-spatial-inset-sm)] text-end font-medium">Value</th></tr></thead><tbody></tbody></table></div></details>`);
var root_9 = $.from_html(`<p class="m-0 text-xs text-ink-muted">No data available.</p>`);
var root_10 = $.from_html(`<figure><figcaption class="flex flex-wrap items-start justify-between gap-[var(--reddb-spatial-gap-sm)]"><div class="min-w-0"><p class="m-0 text-sm font-medium"> </p> <!></div> <!></figcaption> <span aria-hidden="true" class="pointer-events-none invisible absolute h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]"></span> <div class="min-w-0 overflow-x-auto" tabindex="0" role="region"><div class="min-w-[calc(var(--reddb-spatial-control-height-md)*15)]"><!></div></div> <!> <!></figure>`);
function VisualizationFrame($$anchor, $$props) {
  $.push($$props, true);
  const controls = visualizationControls();
  let size = $.prop($$props, "size", 3, "lg"), rows = $.prop($$props, "rows", 19, () => []), legend = $.prop($$props, "legend", 19, () => []), className = $.prop($$props, "class", 3, "");
  const count = { sm: 6, md: 10, lg: 14 };
  let spatialUnit = $.state(0);
  let measuredWidth = $.state(0);
  let measuredHeight = $.state(0);
  const w = $.derived(() => $$props.width ?? Math.max($$props.widthUnits === void 0 ? 480 : $$props.widthUnits * ($.get(spatialUnit) || 32), $.get(measuredWidth) || 800));
  const h = $.derived(() => $$props.height ?? ($.get(measuredHeight) || ($$props.heightUnits ?? count[size()]) * 32));
  var figure = root_10();
  var figcaption = $.child(figure);
  var div = $.child(figcaption);
  var p = $.child(div);
  var text = $.only_child(p, true);
  var node = $.sibling(p, 2);
  {
    var consequent = ($$anchor2) => {
      var p_1 = root();
      var text_1 = $.only_child(p_1, true);
      $.template_effect(() => $.set_text(text_1, $$props.description));
      $.append($$anchor2, p_1);
    };
    $.if(node, ($$render) => {
      if ($$props.description) $$render(consequent);
    });
  }
  $.reset(div);
  var node_1 = $.sibling(div, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var a = root_1();
      $.template_effect(
        ($0) => {
          $.set_attribute(a, "href", $$props.detailHref);
          $.set_class(a, 1, $0);
        },
        [
          () => $.clsx(quietControl({
            class: "text-xs text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          }))
        ]
      );
      $.append($$anchor2, a);
    };
    $.if(node_1, ($$render) => {
      if ($$props.detailHref) $$render(consequent_1);
    });
  }
  $.reset(figcaption);
  var span = $.sibling(figcaption, 2);
  var div_1 = $.sibling(span, 2);
  var div_2 = $.child(div_1);
  let styles;
  var node_2 = $.child(div_2);
  $.snippet(node_2, () => $$props.children, () => ({
    width: $.get(w),
    height: $.get(h),
    unit: $.get(spatialUnit) || 32
  }));
  $.reset(div_2);
  $.reset(div_1);
  var node_3 = $.sibling(div_1, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var ul = root_4();
      $.each(ul, 21, legend, (item) => item.id, ($$anchor3, item) => {
        var li = root_3();
        var span_1 = $.child(li);
        let styles_1;
        var node_4 = $.sibling(span_1, 2);
        {
          var consequent_2 = ($$anchor4) => {
            var button = root_2();
            var text_2 = $.only_child(button, true);
            $.template_effect(
              ($0) => {
                $.set_class(button, 1, $0);
                $.set_attribute(button, "aria-pressed", $$props.selected === $.get(item).id);
                $.set_text(text_2, $.get(item).label);
              },
              [
                () => $.clsx(quietControl({ class: controls.action({ class: "cursor-pointer" }) }))
              ]
            );
            $.delegated("click", button, () => $$props.onselect?.($.get(item).id));
            $.append($$anchor4, button);
          };
          var alternate = ($$anchor4) => {
            var text_3 = $.text();
            $.template_effect(() => $.set_text(text_3, $.get(item).label));
            $.append($$anchor4, text_3);
          };
          $.if(node_4, ($$render) => {
            if ($$props.onselect) $$render(consequent_2);
            else $$render(alternate, -1);
          });
        }
        $.reset(li);
        $.template_effect(($0) => styles_1 = $.set_style(span_1, "", styles_1, { background: $0 }), [() => seriesColor($.get(item).series, $.get(item).color)]);
        $.append($$anchor3, li);
      });
      $.reset(ul);
      $.template_effect(() => $.set_attribute(ul, "aria-label", `${$$props.label} legend`));
      $.append($$anchor2, ul);
    };
    $.if(node_3, ($$render) => {
      if (legend().length) $$render(consequent_3);
    });
  }
  var node_5 = $.sibling(node_3, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var details = root_8();
      var summary = $.child(details);
      var text_4 = $.only_child(summary);
      var div_3 = $.sibling(summary, 2);
      $.set_style(div_3, "", {}, {
        "max-height": "calc(var(--reddb-spatial-control-height-md) * 8)"
      });
      var table = $.child(div_3);
      var caption = $.child(table);
      var text_5 = $.only_child(caption);
      var tbody = $.sibling(caption, 2);
      $.each(tbody, 21, rows, (row) => row.id, ($$anchor3, row) => {
        var tr = root_7();
        var th = $.child(tr);
        var node_6 = $.child(th);
        {
          var consequent_4 = ($$anchor4) => {
            var a_1 = root_5();
            var text_6 = $.only_child(a_1, true);
            $.template_effect(
              ($0) => {
                $.set_attribute(a_1, "href", $.get(row).href);
                $.set_class(a_1, 1, $0);
                $.set_text(text_6, $.get(row).label);
              },
              [
                () => $.clsx(quietControl({
                  class: controls.action({
                    class: "underline focus-visible:outline-2 focus-visible:outline-focus"
                  })
                }))
              ]
            );
            $.append($$anchor4, a_1);
          };
          var consequent_5 = ($$anchor4) => {
            var button_1 = root_2();
            var text_7 = $.only_child(button_1, true);
            $.template_effect(
              ($0) => {
                $.set_attribute(button_1, "aria-pressed", $$props.selected === $.get(row).id);
                $.set_class(button_1, 1, $0);
                $.set_text(text_7, $.get(row).label);
              },
              [
                () => $.clsx(quietControl({
                  class: controls.action({
                    class: "cursor-pointer text-start underline focus-visible:outline-2 focus-visible:outline-focus"
                  })
                }))
              ]
            );
            $.delegated("click", button_1, () => $$props.onselect?.($.get(row).id));
            $.append($$anchor4, button_1);
          };
          var alternate_1 = ($$anchor4) => {
            var text_8 = $.text();
            $.template_effect(() => $.set_text(text_8, $.get(row).label));
            $.append($$anchor4, text_8);
          };
          $.if(node_6, ($$render) => {
            if ($.get(row).href) $$render(consequent_4);
            else if ($$props.onselect) $$render(consequent_5, 1);
            else $$render(alternate_1, -1);
          });
        }
        var node_7 = $.sibling(node_6, 2);
        {
          var consequent_6 = ($$anchor4) => {
            var span_2 = root_6();
            var text_9 = $.only_child(span_2, true);
            $.template_effect(() => $.set_text(text_9, $.get(row).description));
            $.append($$anchor4, span_2);
          };
          $.if(node_7, ($$render) => {
            if ($.get(row).description) $$render(consequent_6);
          });
        }
        $.reset(th);
        var td = $.sibling(th);
        var text_10 = $.only_child(td, true);
        $.reset(tr);
        $.template_effect(() => {
          $.set_attribute(tr, "data-selected", $$props.selected === $.get(row).id ? "" : void 0);
          $.set_text(text_10, $.get(row).value);
        });
        $.append($$anchor3, tr);
      });
      $.reset(tbody);
      $.reset(table);
      $.reset(div_3);
      $.reset(details);
      $.template_effect(
        ($0) => {
          $.set_class(summary, 1, $0);
          $.set_text(text_4, `Explore data (${rows().length ?? ""})`);
          $.set_text(text_5, `${$$props.label ?? ""} data`);
        },
        [
          () => $.clsx(controls.summary({
            class: "w-fit cursor-pointer text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          }))
        ]
      );
      $.append($$anchor2, details);
    };
    var alternate_2 = ($$anchor2) => {
      var p_2 = root_9();
      $.append($$anchor2, p_2);
    };
    $.if(node_5, ($$render) => {
      if (rows().length) $$render(consequent_7);
      else $$render(alternate_2, -1);
    });
  }
  $.reset(figure);
  $.template_effect(() => {
    $.set_attribute(figure, "data-visualization", $$props.kind);
    $.set_class(figure, 1, `relative m-0 flex w-full min-w-0 flex-col gap-[var(--reddb-spatial-gap-md)] text-foreground ${className()}`);
    $.set_text(text, $$props.label);
    $.set_attribute(div_1, "aria-label", `${$$props.label} visualization`);
    styles = $.set_style(div_2, "", styles, {
      "min-width": $$props.widthUnits === void 0 ? void 0 : `calc(var(--reddb-spatial-control-height-md) * ${$$props.widthUnits})`,
      width: $$props.width === void 0 ? void 0 : `${$$props.width}px`,
      height: $$props.height === void 0 ? `calc(var(--reddb-spatial-control-height-md) * ${$$props.heightUnits ?? count[size()]})` : `${$$props.height}px`
    });
  });
  $.bind_element_size(span, "clientHeight", ($$value) => $.set(spatialUnit, $$value));
  $.bind_element_size(div_2, "clientWidth", ($$value) => $.set(measuredWidth, $$value));
  $.bind_element_size(div_2, "clientHeight", ($$value) => $.set(measuredHeight, $$value));
  $.append($$anchor, figure);
  $.pop();
}
$.delegate(["click"]);
export {
  VisualizationFrame as default
};
