import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Meter, StatusIndicator } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<div><!><!></div>`);
var root_2 = $.from_html(`<div data-telemetry-row=""><div><p> </p> <!></div> <!><!></div>`);
function TelemetryRow($$anchor, $$props) {
  $.push($$props, true);
  let max = $.prop($$props, "max", 3, 100), tone = $.prop($$props, "tone", 3, "neutral");
  const s = operational();
  var div = root_2();
  var div_1 = $.child(div);
  var p = $.child(div_1);
  var text = $.only_child(p, true);
  var node = $.sibling(p, 2);
  {
    var consequent = ($$anchor2) => {
      StatusIndicator($$anchor2, {
        get label() {
          return $$props.stateLabel;
        },
        get tone() {
          return tone();
        }
      });
    };
    $.if(node, ($$render) => {
      if ($$props.stateLabel) $$render(consequent);
    });
  }
  $.reset(div_1);
  var node_1 = $.sibling(div_1, 2);
  Meter(node_1, {
    get value() {
      return $$props.value;
    },
    get max() {
      return max();
    },
    get label() {
      return $$props.label;
    },
    layout: "inline",
    labelHidden: true,
    formatValue: (n) => `${n} / ${Math.max(1, max())}`
  });
  var node_2 = $.sibling(node_1);
  {
    var consequent_3 = ($$anchor2) => {
      var div_2 = root_1();
      var node_3 = $.child(div_2);
      {
        var consequent_1 = ($$anchor3) => {
          var span = root();
          var text_1 = $.only_child(span, true);
          $.template_effect(
            ($0) => {
              $.set_class(span, 1, $0);
              $.set_text(text_1, $$props.description);
            },
            [() => $.clsx(s.description())]
          );
          $.append($$anchor3, span);
        };
        $.if(node_3, ($$render) => {
          if ($$props.description) $$render(consequent_1);
        });
      }
      var node_4 = $.sibling(node_3);
      {
        var consequent_2 = ($$anchor3) => {
          var span_1 = root();
          var text_2 = $.only_child(span_1, true);
          $.template_effect(
            ($0) => {
              $.set_class(span_1, 1, $0);
              $.set_text(text_2, $$props.condition);
            },
            [() => $.clsx(s.description())]
          );
          $.append($$anchor3, span_1);
        };
        $.if(node_4, ($$render) => {
          if ($$props.condition) $$render(consequent_2);
        });
      }
      $.reset(div_2);
      $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx(s.row())]);
      $.append($$anchor2, div_2);
    };
    $.if(node_2, ($$render) => {
      if ($$props.description || $$props.condition) $$render(consequent_3);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(div, 1, $0);
      $.set_class(div_1, 1, $1);
      $.set_class(p, 1, $2);
      $.set_text(text, $$props.label);
    },
    [
      () => $.clsx(s.body({ class: $$props.class })),
      () => $.clsx(s.header()),
      () => $.clsx(s.title())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  TelemetryRow as default
};
