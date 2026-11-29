Disclosure[$.FILENAME] = "kits/base/src/Disclosure.svelte";
import * as $ from "svelte/internal/server";
import { Collapsible as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { sanitizeCollapsibleStyle } from "./collapsible.style.js";
import { disclosure } from "./disclosure.variants.js";
function Disclosure($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        label,
        open = false,
        disabled = false,
        onopenchange,
        onchange,
        children,
        class: className,
        triggerClass,
        contentClass
      } = $$props;
      const triggerId = `${uid}-trigger`;
      const styles = disclosure();
      function update(next) {
        open = next;
        onopenchange?.(next);
        onchange?.(next);
      }
      if (Bits.Root) {
        $$renderer2.push("<!--[-->");
        Bits.Root($$renderer2, {
          open,
          onOpenChange: update,
          disabled,
          "data-disclosure": true,
          class: styles.root({ class: className }),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            {
              let child = function($$renderer4, { props }) {
                $.validate_snippet_args($$renderer4);
                Button($$renderer4, $.spread_props([
                  props,
                  {
                    id: triggerId,
                    variant: "secondary",
                    size: "sm",
                    class: styles.trigger({ class: triggerClass }),
                    children: $.prevent_snippet_stringification(($$renderer5) => {
                      $$renderer5.push(`<!---->${$.escape(label)} <span aria-hidden="true"${$.attr_class($.clsx(styles.indicator()))}>`);
                      $.push_element($$renderer5, "span", 66, 8);
                      $$renderer5.push(`\u2304</span>`);
                      $.pop_element();
                    }),
                    $$slots: { default: true }
                  }
                ]));
              };
              $.prevent_snippet_stringification(child);
              if (Bits.Trigger) {
                $$renderer3.push("<!--[-->");
                Bits.Trigger($$renderer3, { child, $$slots: { child: true } });
                $$renderer3.push("<!--]-->");
              } else {
                $$renderer3.push("<!--[!-->");
                $$renderer3.push("<!--]-->");
              }
            }
            $$renderer3.push(` `);
            {
              let child = function($$renderer4, { props, open: contentOpen }) {
                $.validate_snippet_args($$renderer4);
                if (contentOpen) {
                  $$renderer4.push(`<!--[0--><div${$.attributes({
                    ...props,
                    style: sanitizeCollapsibleStyle(props.style),
                    role: "region",
                    "aria-labelledby": triggerId,
                    class: $.clsx(styles.content({ class: contentClass }))
                  })}>`);
                  $.push_element($$renderer4, "div", 73, 8);
                  children?.($$renderer4);
                  $$renderer4.push(`<!----></div>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              };
              $.prevent_snippet_stringification(child);
              if (Bits.Content) {
                $$renderer3.push("<!--[-->");
                Bits.Content($$renderer3, { forceMount: true, child, $$slots: { child: true } });
                $$renderer3.push("<!--]-->");
              } else {
                $$renderer3.push("<!--[!-->");
                $$renderer3.push("<!--]-->");
              }
            }
          }),
          $$slots: { default: true }
        });
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $.bind_props($$props, { open });
    },
    Disclosure
  );
}
Disclosure.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Disclosure_default = Disclosure;
export {
  Disclosure_default as default
};
