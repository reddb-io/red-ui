import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { StatusIndicator } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
import { validateGates, GATE_LABELS, GATE_TONES } from "../core/operational.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<li><div><span> </span><!></div> <!></li>`);
var root_2 = $.from_html(`<section data-phase-summary=""><p> </p> <!> <ul></ul></section>`);
function PhaseSummary($$anchor, $$props) {
  $.push($$props, true);
  const s = operational();
  var section = root_2();
  var p = $.child(section);
  var text = $.only_child(p, true);
  var node = $.sibling(p, 2);
  {
    var consequent = ($$anchor2) => {
      var p_1 = root();
      var text_1 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_1, $$props.description);
        },
        [() => $.clsx(s.description())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node, ($$render) => {
      if ($$props.description) $$render(consequent);
    });
  }
  var ul = $.sibling(node, 2);
  $.each(ul, 21, () => validateGates($$props.gates), (gate) => gate.id, ($$anchor2, gate) => {
    var li = root_1();
    var div = $.child(li);
    var span = $.child(div);
    var text_2 = $.only_child(span, true);
    var node_1 = $.sibling(span);
    StatusIndicator(node_1, {
      get label() {
        return GATE_LABELS[$.get(gate).state];
      },
      get tone() {
        return GATE_TONES[$.get(gate).state];
      }
    });
    $.reset(div);
    var node_2 = $.sibling(div, 2);
    {
      var consequent_1 = ($$anchor3) => {
        var p_2 = root();
        var text_3 = $.only_child(p_2, true);
        $.template_effect(
          ($0) => {
            $.set_class(p_2, 1, $0);
            $.set_text(text_3, $.get(gate).description);
          },
          [() => $.clsx(s.description())]
        );
        $.append($$anchor3, p_2);
      };
      $.if(node_2, ($$render) => {
        if ($.get(gate).description) $$render(consequent_1);
      });
    }
    $.reset(li);
    $.template_effect(
      ($0, $1) => {
        $.set_attribute(li, "data-gate-id", $.get(gate).id);
        $.set_attribute(li, "data-state", $.get(gate).state);
        $.set_class(div, 1, $0);
        $.set_class(span, 1, $1);
        $.set_text(text_2, $.get(gate).label);
      },
      [() => $.clsx(s.row()), () => $.clsx(s.title())]
    );
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.reset(section);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(p, 1, $1);
      $.set_text(text, $$props.label);
      $.set_class(ul, 1, $2);
    },
    [
      () => $.clsx(s.body({ class: $$props.class })),
      () => $.clsx(s.title()),
      () => $.clsx(s.list())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  PhaseSummary as default
};
