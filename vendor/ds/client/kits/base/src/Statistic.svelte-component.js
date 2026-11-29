import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import DescriptionList from "./DescriptionList.svelte-component.js";
import { statistic } from "./statistic.variants.js";
import { valuePresentation } from "./core/operational-motion.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "value",
  "formatValue",
  "description",
  "animate",
  "class"
]);
var root = $.from_html(`<span data-statistic-description=""> </span>`);
var root_1 = $.from_html(`<span><data data-statistic-value=""> </data> <!></span>`);
function Statistic($$anchor, $$props) {
  $.push($$props, true);
  const detail = ($$anchor2) => {
    var span = root_1();
    var data = $.child(span);
    var text = $.only_child(data, true);
    $.action(data, ($$node, $$action_arg) => feedback?.($$node, $$action_arg), () => ({ value: $$props.value, enabled: animate() }));
    var node_1 = $.sibling(data, 2);
    {
      var consequent = ($$anchor3) => {
        var span_1 = root();
        var text_1 = $.only_child(span_1, true);
        $.template_effect(
          ($0) => {
            $.set_class(span_1, 1, $0);
            $.set_text(text_1, $$props.description);
          },
          [() => $.clsx($.get(slots).description())]
        );
        $.append($$anchor3, span_1);
      };
      $.if(node_1, ($$render) => {
        if ($$props.description !== void 0) $$render(consequent);
      });
    }
    $.reset(span);
    $.template_effect(
      ($0, $1, $2) => {
        $.set_class(span, 1, $0);
        $.set_value(data, $1);
        $.set_class(data, 1, $2);
        $.set_text(text, $.get(formatted));
      },
      [
        () => $.clsx($.get(slots).detail()),
        () => String($$props.value),
        () => $.clsx($.get(slots).value())
      ]
    );
    $.append($$anchor2, span);
  };
  let formatValue = $.prop($$props, "formatValue", 3, String), animate = $.prop($$props, "animate", 3, false), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(statistic);
  const formatted = $.derived(() => formatValue()($$props.value));
  function feedback(node, initial) {
    const p = valuePresentation(node);
    p.update(initial.value, initial.enabled);
    return {
      update(next) {
        p.update(next.value, next.enabled);
      },
      destroy() {
        p.destroy();
      }
    };
  }
  {
    let $0 = $.derived(() => [{ term: $$props.label, detail }]);
    let $1 = $.derived(() => $.get(slots).root({ class: $$props.class }));
    DescriptionList($$anchor, $.spread_props(() => rest, {
      "data-statistic": true,
      get items() {
        return $.get($0);
      },
      get class() {
        return $.get($1);
      }
    }));
  }
  $.pop();
}
export {
  Statistic as default
};
