import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { fieldsetAssociation } from "./core/fieldset.js";
import { fieldset } from "./fieldset.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "legend",
  "help",
  "error",
  "ref",
  "class",
  "legendClass",
  "children"
]);
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<p role="alert"> </p>`);
var root_2 = $.from_html(`<fieldset><legend> </legend> <!> <!> <!></fieldset>`);
function Fieldset($$anchor, $$props) {
  const generatedId = $.props_id();
  $.push($$props, true);
  let ref = $.prop($$props, "ref", 15), rest = $.rest_props($$props, rest_excludes);
  const styles = fieldset();
  const baseId = $.derived(() => $$props.id ?? `${generatedId}-group`);
  const association = $.derived(() => fieldsetAssociation({ id: $.get(baseId), help: $$props.help, error: $$props.error }));
  const helpId = $.derived(() => $.get(association).helpId);
  const errorId = $.derived(() => $.get(association).errorId);
  const control = $.derived(() => $.get(association).control);
  var fieldset_1 = root_2();
  $.attribute_effect(
    fieldset_1,
    ($0) => ({
      ...rest,
      class: $0,
      "data-fieldset-invalid": $$props.error ? "true" : void 0
    }),
    [() => styles.root({ class: $$props.class })]
  );
  var legend_1 = $.child(fieldset_1);
  var text = $.only_child(legend_1, true);
  var node = $.sibling(legend_1, 2);
  $.snippet(node, () => $$props.children ?? $.noop, () => $.get(control));
  var node_1 = $.sibling(node, 2);
  {
    var consequent = ($$anchor2) => {
      var p = root();
      var text_1 = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_attribute(p, "id", $.get(helpId));
          $.set_text(text_1, $$props.help);
        },
        [() => $.clsx(styles.help())]
      );
      $.append($$anchor2, p);
    };
    $.if(node_1, ($$render) => {
      if ($$props.help) $$render(consequent);
    });
  }
  var node_2 = $.sibling(node_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root_1();
      var text_2 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_attribute(p_1, "id", $.get(errorId));
          $.set_text(text_2, $$props.error);
        },
        [() => $.clsx(styles.error())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_2, ($$render) => {
      if ($$props.error) $$render(consequent_1);
    });
  }
  $.reset(fieldset_1);
  $.bind_this(fieldset_1, ($$value) => ref($$value), () => ref());
  $.template_effect(
    ($0) => {
      $.set_class(legend_1, 1, $0);
      $.set_text(text, $$props.legend);
    },
    [() => $.clsx(styles.legend({ class: $$props.legendClass }))]
  );
  $.append($$anchor, fieldset_1);
  $.pop();
}
export {
  Fieldset as default
};
