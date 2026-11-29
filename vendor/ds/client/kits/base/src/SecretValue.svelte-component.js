import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Button from "./Button.svelte-component.js";
import { secretValue } from "./secret-value.variants.js";
import { createSecretExposure, secretIsVisible } from "./core/secret-value.js";
var root_1 = $.from_html(`<span aria-hidden="true">\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022</span><span class="sr-only"> </span>`, 1);
var root_2 = $.from_html(`<p role="alert"> </p>`);
var root_3 = $.from_html(`<div data-secret-value="" role="group"><span> </span> <div><span data-secret-content=""><!></span> <!></div> <!></div>`);
function SecretValue($$anchor, $$props) {
  const id = $.props_id();
  $.push($$props, true);
  let revealable = $.prop($$props, "revealable", 3, false), revealed = $.prop($$props, "revealed", 3, false), pending = $.prop($$props, "pending", 3, false), hideAfter = $.prop($$props, "hideAfter", 3, 3e4), hiddenLabel = $.prop($$props, "hiddenLabel", 3, "Hidden value"), revealLabel = $.prop($$props, "revealLabel", 3, "Reveal"), hideLabel = $.prop($$props, "hideLabel", 3, "Hide");
  const s = secretValue();
  let exposed = $.state(false);
  let root;
  const options = () => ({
    label: $$props.label,
    value: $$props.value,
    revealable: revealable(),
    revealed: revealed(),
    pending: pending(),
    error: $$props.error,
    onrevealedchange: $$props.onrevealedchange,
    hideAfter: hideAfter()
  });
  const exposure = createSecretExposure(options, (next) => {
    $.set(exposed, next, true);
  });
  const visible = $.derived(() => $.get(exposed) && secretIsVisible(options()) && exposure.matches($$props.value));
  $.user_effect(() => {
    exposure.sync();
  });
  $.user_effect(() => {
    const document = root.ownerDocument;
    const changed = () => {
      if (document.visibilityState === "hidden") exposure.hide("visibility");
    };
    document.addEventListener("visibilitychange", changed);
    return () => {
      document.removeEventListener("visibilitychange", changed);
      exposure.destroy();
    };
  });
  var div = root_3();
  var span = $.child(div);
  var text = $.only_child(span, true);
  var div_1 = $.sibling(span, 2);
  var span_1 = $.child(div_1);
  var node = $.child(span_1);
  {
    var consequent = ($$anchor2) => {
      var text_1 = $.text();
      $.template_effect(() => $.set_text(text_1, $$props.value));
      $.append($$anchor2, text_1);
    };
    var alternate = ($$anchor2) => {
      var fragment_1 = root_1();
      var span_2 = $.sibling($.first_child(fragment_1));
      var text_2 = $.only_child(span_2, true);
      $.template_effect(() => $.set_text(text_2, hiddenLabel()));
      $.append($$anchor2, fragment_1);
    };
    $.if(node, ($$render) => {
      if ($.get(visible)) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(span_1);
  var node_1 = $.sibling(span_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      {
        let $0 = $.derived(() => `${$.get(visible) ? hideLabel() : revealLabel()} ${$$props.label}`);
        Button($$anchor2, {
          variant: "ghost",
          size: "sm",
          get loading() {
            return pending();
          },
          get "aria-label"() {
            return $.get($0);
          },
          get "aria-pressed"() {
            return $.get(visible);
          },
          onclick: () => exposure.request(!$.get(visible)),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_3 = $.text();
            $.template_effect(() => $.set_text(text_3, $.get(visible) ? hideLabel() : revealLabel()));
            $.append($$anchor3, text_3);
          },
          $$slots: { default: true }
        });
      }
    };
    $.if(node_1, ($$render) => {
      if (revealable() && $$props.onrevealedchange) $$render(consequent_1);
    });
  }
  $.reset(div_1);
  var node_2 = $.sibling(div_1, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var p = root_2();
      var text_4 = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_text(text_4, $$props.error);
        },
        [() => $.clsx(s.error())]
      );
      $.append($$anchor2, p);
    };
    $.if(node_2, ($$render) => {
      if ($$props.error) $$render(consequent_2);
    });
  }
  $.reset(div);
  $.bind_this(div, ($$value) => root = $$value, () => root);
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_attribute(div, "data-revealed", $.get(visible));
      $.set_attribute(div, "aria-labelledby", `${id}-label`);
      $.set_class(div, 1, $0);
      $.set_attribute(span, "id", `${id}-label`);
      $.set_class(span, 1, $1);
      $.set_text(text, $$props.label);
      $.set_class(div_1, 1, $2);
      $.set_attribute(div_1, "aria-busy", pending());
      $.set_class(span_1, 1, $3);
    },
    [
      () => $.clsx(s.root({ class: $$props.class })),
      () => $.clsx(s.label()),
      () => $.clsx(s.row()),
      () => $.clsx(s.value())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  SecretValue as default
};
