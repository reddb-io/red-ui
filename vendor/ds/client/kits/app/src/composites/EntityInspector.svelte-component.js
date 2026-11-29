import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button } from "@reddb-io/design-system/base";
import { inspectedEntity } from "../core/entity-inspector.js";
import { entityInspector } from "../entity-inspector.variants.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<div><!></div>`);
var root_2 = $.from_html(`<!> <!> <!> <!> <!>`, 1);
var root_3 = $.from_html(`<section data-entity-inspector=""><div><div><!> <span> </span> <!></div> <!></div> <div><!></div></section>`);
function EntityInspector($$anchor, $$props) {
  $.push($$props, true);
  let previousLabel = $.prop($$props, "previousLabel", 3, "Previous"), nextLabel = $.prop($$props, "nextLabel", 3, "Next"), closeLabel = $.prop($$props, "closeLabel", 3, "Close"), emptyLabel = $.prop($$props, "emptyLabel", 3, "Select an item to inspect"), headingLevel = $.prop($$props, "headingLevel", 3, 2);
  const s = entityInspector();
  const current = $.derived(() => inspectedEntity($$props.items, $$props.selected));
  var section = root_3();
  var div = $.child(section);
  var div_1 = $.child(div);
  var node = $.child(div_1);
  {
    let $0 = $.derived(() => !$$props.onselectedchange || !$.get(current).previous);
    Button(node, {
      variant: "ghost",
      size: "sm",
      get disabled() {
        return $.get($0);
      },
      onclick: () => $.get(current).previous && $$props.onselectedchange?.($.get(current).previous),
      children: ($$anchor2, $$slotProps) => {
        $.next();
        var text = $.text();
        $.template_effect(() => $.set_text(text, previousLabel()));
        $.append($$anchor2, text);
      },
      $$slots: { default: true }
    });
  }
  var span = $.sibling(node, 2);
  var text_1 = $.only_child(span);
  var node_1 = $.sibling(span, 2);
  {
    let $0 = $.derived(() => !$$props.onselectedchange || !$.get(current).next);
    Button(node_1, {
      variant: "ghost",
      size: "sm",
      get disabled() {
        return $.get($0);
      },
      onclick: () => $.get(current).next && $$props.onselectedchange?.($.get(current).next),
      children: ($$anchor2, $$slotProps) => {
        $.next();
        var text_2 = $.text();
        $.template_effect(() => $.set_text(text_2, nextLabel()));
        $.append($$anchor2, text_2);
      },
      $$slots: { default: true }
    });
  }
  $.reset(div_1);
  var node_2 = $.sibling(div_1, 2);
  {
    var consequent = ($$anchor2) => {
      Button($$anchor2, {
        variant: "ghost",
        size: "sm",
        get onclick() {
          return $$props.ondismiss;
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_3 = $.text();
          $.template_effect(() => $.set_text(text_3, closeLabel()));
          $.append($$anchor3, text_3);
        },
        $$slots: { default: true }
      });
    };
    $.if(node_2, ($$render) => {
      if ($$props.ondismiss) $$render(consequent);
    });
  }
  $.reset(div);
  var div_2 = $.sibling(div, 2);
  var node_3 = $.child(div_2);
  {
    var consequent_4 = ($$anchor2) => {
      var fragment_4 = root_2();
      var node_4 = $.first_child(fragment_4);
      {
        var consequent_1 = ($$anchor3) => {
          var p = root();
          var text_4 = $.only_child(p, true);
          $.template_effect(
            ($0) => {
              $.set_class(p, 1, $0);
              $.set_text(text_4, $$props.context);
            },
            [() => $.clsx(s.context())]
          );
          $.append($$anchor3, p);
        };
        $.if(node_4, ($$render) => {
          if ($$props.context) $$render(consequent_1);
        });
      }
      var node_5 = $.sibling(node_4, 2);
      $.element(node_5, () => `h${headingLevel()}`, false, ($$element, $$anchor3) => {
        $.attribute_effect($$element, ($0) => ({ class: $0 }), [() => s.title()]);
        var text_5 = $.text();
        $.template_effect(() => $.set_text(text_5, $.get(current).entity.label));
        $.append($$anchor3, text_5);
      });
      var node_6 = $.sibling(node_5, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var p_1 = root();
          var text_6 = $.only_child(p_1, true);
          $.template_effect(
            ($0) => {
              $.set_class(p_1, 1, $0);
              $.set_text(text_6, $.get(current).entity.description);
            },
            [() => $.clsx(s.context())]
          );
          $.append($$anchor3, p_1);
        };
        $.if(node_6, ($$render) => {
          if ($.get(current).entity.description) $$render(consequent_2);
        });
      }
      var node_7 = $.sibling(node_6, 2);
      $.snippet(node_7, () => $$props.children ?? $.noop);
      var node_8 = $.sibling(node_7, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var div_3 = root_1();
          var node_9 = $.child(div_3);
          $.snippet(node_9, () => $$props.actions);
          $.reset(div_3);
          $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx(s.actions())]);
          $.append($$anchor3, div_3);
        };
        $.if(node_8, ($$render) => {
          if ($$props.actions) $$render(consequent_3);
        });
      }
      $.append($$anchor2, fragment_4);
    };
    var alternate = ($$anchor2) => {
      var p_2 = root();
      var text_7 = $.only_child(p_2, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_2, 1, $0);
          $.set_text(text_7, emptyLabel());
        },
        [() => $.clsx(s.context())]
      );
      $.append($$anchor2, p_2);
    };
    $.if(node_3, ($$render) => {
      if ($.get(current).entity) $$render(consequent_4);
      else $$render(alternate, -1);
    });
  }
  $.reset(div_2);
  $.reset(section);
  $.template_effect(
    ($0, $1, $2, $3, $4) => {
      $.set_attribute(section, "data-entity-id", $.get(current).entity?.id);
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(div, 1, $1);
      $.set_class(div_1, 1, $2);
      $.set_class(span, 1, $3);
      $.set_text(text_1, `${$.get(current).index < 0 ? 0 : $.get(current).index + 1} / ${$$props.items.length ?? ""}`);
      $.set_class(div_2, 1, $4);
    },
    [
      () => $.clsx(s.root({ class: $$props.class })),
      () => $.clsx(s.toolbar()),
      () => $.clsx(s.navigation()),
      () => $.clsx(s.position()),
      () => $.clsx(s.body())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  EntityInspector as default
};
