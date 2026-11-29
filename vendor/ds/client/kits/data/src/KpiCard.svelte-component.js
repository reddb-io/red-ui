import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { kpiDeltaDirection, kpiDeltaSentiment, formatKpiDelta } from "./core/kpi-card.js";
import { warnDeprecated } from "@reddb-io/design-system/base";
import { kpiCard } from "./kpi-card.variants.js";
export * from "./core/kpi-card.js";
var root = $.from_html(`<p data-kpi-delta=""><span aria-hidden="true"> </span><span data-kpi-change=""> </span> <span class="sr-only"> </span></p>`);
var root_1 = $.from_html(`<div data-kpi-context=""><!> <p data-kpi-comparison="" aria-hidden="true"> </p></div>`);
var root_2 = $.from_html(`<p data-kpi-description=""> </p>`);
var root_3 = $.from_html(`<div data-kpi-details=""><!> <!></div>`);
var root_4 = $.from_html(`<div data-kpi-sparkline=""><!></div>`);
var root_5 = $.from_html(`<section data-kpi-card=""><div data-kpi-reading=""><p data-kpi-label=""> </p> <p data-kpi-value=""> </p></div> <!> <!></section>`);
function KpiCard($$anchor, $$props) {
  $.push($$props, true);
  let deltaSuffix = $.prop($$props, "deltaSuffix", 3, "%"), deltaLabel = $.prop($$props, "deltaLabel", 3, "versus previous period"), polarity = $.prop($$props, "polarity", 3, "higher-is-better"), tone = $.prop($$props, "tone", 3, "neutral"), className = $.prop($$props, "class", 3, "");
  const direction = $.derived(() => $$props.delta == null ? void 0 : kpiDeltaDirection($$props.delta));
  const sentiment = $.derived(() => $$props.delta == null ? void 0 : kpiDeltaSentiment($$props.delta, polarity()));
  const styles = $.derived(() => kpiCard({
    tone: tone(),
    sentiment: $.get(sentiment),
    trend: Boolean($$props.sparkline)
  }));
  $.user_effect(() => {
    if (tone() === "brand") {
      warnDeprecated("KpiCard", 'tone="brand"', "a tone (neutral, info, success, warning, danger); the accent is an emphasis, not a tone");
    }
  });
  var section = root_5();
  var div = $.child(section);
  var p = $.child(div);
  var text = $.only_child(p, true);
  var p_1 = $.sibling(p, 2);
  var text_1 = $.only_child(p_1, true);
  $.reset(div);
  var node = $.sibling(div, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var div_1 = root_3();
      var node_1 = $.child(div_1);
      {
        var consequent_1 = ($$anchor3) => {
          var div_2 = root_1();
          var node_2 = $.child(div_2);
          {
            var consequent = ($$anchor4) => {
              var p_2 = root();
              var span = $.child(p_2);
              var text_2 = $.only_child(span, true);
              var span_1 = $.sibling(span);
              var text_3 = $.only_child(span_1, true);
              var span_2 = $.sibling(span_1, 2);
              var text_4 = $.only_child(span_2, true);
              $.reset(p_2);
              $.template_effect(
                ($0, $1) => {
                  $.set_class(p_2, 1, $0);
                  $.set_text(text_2, $.get(direction) === "increase" ? "\u2191" : $.get(direction) === "decrease" ? "\u2193" : "\u2192");
                  $.set_text(text_3, $1);
                  $.set_text(text_4, deltaLabel());
                },
                [
                  () => $.clsx($.get(styles).delta()),
                  () => formatKpiDelta($$props.delta, deltaSuffix())
                ]
              );
              $.append($$anchor4, p_2);
            };
            $.if(node_2, ($$render) => {
              if ($$props.delta != null) $$render(consequent);
            });
          }
          var p_3 = $.sibling(node_2, 2);
          var text_5 = $.only_child(p_3, true);
          $.reset(div_2);
          $.template_effect(
            ($0, $1) => {
              $.set_class(div_2, 1, $0);
              $.set_class(p_3, 1, $1);
              $.set_text(text_5, deltaLabel());
            },
            [
              () => $.clsx($.get(styles).context()),
              () => $.clsx($.get(styles).description())
            ]
          );
          $.append($$anchor3, div_2);
        };
        $.if(node_1, ($$render) => {
          if ($$props.delta != null) $$render(consequent_1);
        });
      }
      var node_3 = $.sibling(node_1, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var p_4 = root_2();
          var text_6 = $.only_child(p_4, true);
          $.template_effect(
            ($0) => {
              $.set_class(p_4, 1, $0);
              $.set_text(text_6, $$props.description);
            },
            [() => $.clsx([$.get(styles).description(), "col-span-full"])]
          );
          $.append($$anchor3, p_4);
        };
        $.if(node_3, ($$render) => {
          if ($$props.description) $$render(consequent_2);
        });
      }
      $.reset(div_1);
      $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx($.get(styles).details())]);
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if ($$props.delta != null || $$props.description) $$render(consequent_3);
    });
  }
  var node_4 = $.sibling(node, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var div_3 = root_4();
      var node_5 = $.child(div_3);
      $.snippet(node_5, () => $$props.sparkline);
      $.reset(div_3);
      $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx($.get(styles).sparkline())]);
      $.append($$anchor2, div_3);
    };
    $.if(node_4, ($$render) => {
      if ($$props.sparkline) $$render(consequent_4);
    });
  }
  $.reset(section);
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_attribute(section, "data-tone", tone());
      $.set_attribute(section, "data-delta-direction", $.get(direction));
      $.set_attribute(section, "data-delta-sentiment", $.get(sentiment));
      $.set_attribute(section, "data-polarity", polarity());
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(div, 1, $1);
      $.set_class(p, 1, $2);
      $.set_text(text, $$props.label);
      $.set_class(p_1, 1, $3);
      $.set_text(text_1, $$props.value);
    },
    [
      () => $.clsx($.get(styles).root({ class: className() })),
      () => $.clsx($.get(styles).reading()),
      () => $.clsx($.get(styles).label()),
      () => $.clsx($.get(styles).value())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  KpiCard as default
};
