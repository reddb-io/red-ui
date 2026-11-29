import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { tick } from "svelte";
import { Button } from "@reddb-io/design-system/base";
import { errorBoundary } from "../error-boundary.variants.js";
var root = $.from_html(`<p> </p> <p> </p> <!>`, 1);
var root_1 = $.from_html(`<section data-error-boundary="" role="alert"><!></section>`);
function ErrorBoundary($$anchor, $$props) {
  $.push($$props, true);
  let title = $.prop($$props, "title", 3, "This section could not be displayed"), description = $.prop($$props, "description", 3, "Try again to recover this section."), retryLabel = $.prop($$props, "retryLabel", 3, "Try again");
  const s = errorBoundary();
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.key(node, () => $$props.resetKey, ($$anchor2) => {
    var fragment_1 = $.comment();
    var node_1 = $.first_child(fragment_1);
    {
      const failed = ($$anchor3, error = $.noop, reset = $.noop) => {
        const retry = $.derived(() => () => {
          $$props.onretry?.();
          void tick().then(reset());
        });
        var section = root_1();
        var node_2 = $.child(section);
        {
          var consequent = ($$anchor4) => {
            var fragment_2 = $.comment();
            var node_3 = $.first_child(fragment_2);
            $.snippet(node_3, () => $$props.fallback, () => ({ error: error(), retry: $.get(retry) }));
            $.append($$anchor4, fragment_2);
          };
          var alternate = ($$anchor4) => {
            var fragment_3 = root();
            var p = $.first_child(fragment_3);
            var text = $.only_child(p, true);
            var p_1 = $.sibling(p, 2);
            var text_1 = $.only_child(p_1, true);
            var node_4 = $.sibling(p_1, 2);
            Button(node_4, {
              onclick: $.get(retry),
              children: ($$anchor5, $$slotProps) => {
                $.next();
                var text_2 = $.text();
                $.template_effect(() => $.set_text(text_2, retryLabel()));
                $.append($$anchor5, text_2);
              },
              $$slots: { default: true }
            });
            $.template_effect(
              ($0, $1) => {
                $.set_class(p, 1, $0);
                $.set_text(text, title());
                $.set_class(p_1, 1, $1);
                $.set_text(text_1, description());
              },
              [() => $.clsx(s.title()), () => $.clsx(s.description())]
            );
            $.append($$anchor4, fragment_3);
          };
          $.if(node_2, ($$render) => {
            if ($$props.fallback) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        $.reset(section);
        $.template_effect(
          ($0) => {
            $.set_attribute(section, "aria-label", title());
            $.set_class(section, 1, $0);
          },
          [() => $.clsx(s.root({ class: $$props.class }))]
        );
        $.append($$anchor3, section);
      };
      $.boundary(node_1, { onerror: (error) => $$props.onfailure?.(error), failed }, ($$anchor3) => {
        var fragment_5 = $.comment();
        var node_5 = $.first_child(fragment_5);
        $.snippet(node_5, () => $$props.children ?? $.noop);
        $.append($$anchor3, fragment_5);
      });
    }
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  ErrorBoundary as default
};
