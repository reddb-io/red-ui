import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Avatar from "./Avatar.svelte-component.js";
import { radialContent } from "./radial-content.variants.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<div data-radial-content=""><!> <!> <strong> </strong> <!></div>`);
function RadialContent($$anchor, $$props) {
  $.push($$props, true);
  const styles = radialContent();
  var div = root_1();
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      Avatar($$anchor2, $.spread_props(() => $$props.avatar, { size: "sm" }));
    };
    $.if(node, ($$render) => {
      if ($$props.avatar) $$render(consequent);
    });
  }
  var node_1 = $.sibling(node, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var span = root();
      var text = $.only_child(span, true);
      $.template_effect(
        ($0) => {
          $.set_attribute(span, "title", $$props.title);
          $.set_class(span, 1, $0);
          $.set_text(text, $$props.title);
        },
        [() => $.clsx(styles.title())]
      );
      $.append($$anchor2, span);
    };
    $.if(node_1, ($$render) => {
      if ($$props.title) $$render(consequent_1);
    });
  }
  var strong = $.sibling(node_1, 2);
  var text_1 = $.only_child(strong, true);
  var node_2 = $.sibling(strong, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var span_1 = root();
      var text_2 = $.only_child(span_1, true);
      $.template_effect(
        ($0) => {
          $.set_attribute(span_1, "title", $$props.description);
          $.set_class(span_1, 1, $0);
          $.set_text(text_2, $$props.description);
        },
        [() => $.clsx(styles.description())]
      );
      $.append($$anchor2, span_1);
    };
    $.if(node_2, ($$render) => {
      if ($$props.description) $$render(consequent_2);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(div, 1, $0);
      $.set_attribute(strong, "title", $1);
      $.set_class(strong, 1, $2);
      $.set_text(text_1, $$props.value);
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => String($$props.value),
      () => $.clsx(styles.value())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  RadialContent as default
};
