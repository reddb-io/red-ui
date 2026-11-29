import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Heading, StateIllustration } from "@reddb-io/design-system/base";
import { operationComplete, operationFailed } from "@reddb-io/design-system/base/illustrations";
import { outcomeScreen } from "../outcome-screen.variants.js";
var root = $.from_html(`<div><!></div>`);
var root_1 = $.from_html(`<p> </p>`);
var root_2 = $.from_html(`<section data-outcome-screen=""><div><!> <!> <!> <!> <!> <!></div></section>`);
function OutcomeScreen($$anchor, $$props) {
  $.push($$props, true);
  let fullPage = $.prop($$props, "fullPage", 3, true), headingLevel = $.prop($$props, "headingLevel", 3, 1);
  const styles = $.derived(() => outcomeScreen({ fullPage: fullPage() }));
  const art = $.derived(() => $$props.illustration ?? ($$props.outcome === "success" ? operationComplete : operationFailed));
  var section = root_2();
  var div = $.child(section);
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root();
      var node_1 = $.child(div_1);
      $.snippet(node_1, () => $$props.identity);
      $.reset(div_1);
      $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx($.get(styles).identity())]);
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if ($$props.identity) $$render(consequent);
    });
  }
  var node_2 = $.sibling(node, 2);
  StateIllustration(node_2, {
    get art() {
      return $.get(art);
    },
    size: "lg"
  });
  var node_3 = $.sibling(node_2, 2);
  Heading(node_3, {
    get level() {
      return headingLevel();
    },
    role: "title",
    children: ($$anchor2, $$slotProps) => {
      $.next();
      var text = $.text();
      $.template_effect(() => $.set_text(text, $$props.title));
      $.append($$anchor2, text);
    },
    $$slots: { default: true }
  });
  var node_4 = $.sibling(node_3, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p = root_1();
      var text_1 = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_text(text_1, $$props.description);
        },
        [() => $.clsx($.get(styles).description())]
      );
      $.append($$anchor2, p);
    };
    $.if(node_4, ($$render) => {
      if ($$props.description) $$render(consequent_1);
    });
  }
  var node_5 = $.sibling(node_4, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var div_2 = root();
      var node_6 = $.child(div_2);
      $.snippet(node_6, () => $$props.actions);
      $.reset(div_2);
      $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx($.get(styles).actions())]);
      $.append($$anchor2, div_2);
    };
    $.if(node_5, ($$render) => {
      if ($$props.actions) $$render(consequent_2);
    });
  }
  var node_7 = $.sibling(node_5, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var p_1 = root_1();
      var text_2 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_2, $$props.note);
        },
        [() => $.clsx($.get(styles).note())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_7, ($$render) => {
      if ($$props.note) $$render(consequent_3);
    });
  }
  $.reset(div);
  $.reset(section);
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(section, "data-outcome", $$props.outcome);
      $.set_attribute(section, "aria-label", $$props.title);
      $.set_class(section, 1, $0);
      $.set_class(div, 1, $1);
    },
    [
      () => $.clsx($.get(styles).root({ class: $$props.class })),
      () => $.clsx($.get(styles).content())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  OutcomeScreen as default
};
