import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import { inspectedEntity } from "../core/entity-inspector.js";
import { entityInspector } from "../entity-inspector.variants.js";
function EntityInspector($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      items,
      selected,
      context,
      onselectedchange,
      ondismiss,
      previousLabel = "Previous",
      nextLabel = "Next",
      closeLabel = "Close",
      emptyLabel = "Select an item to inspect",
      headingLevel = 2,
      children,
      actions,
      class: className
    } = $$props;
    const s = entityInspector();
    const current = $.derived(() => inspectedEntity(items, selected));
    $$renderer2.push(`<section data-entity-inspector=""${$.attr("data-entity-id", current().entity?.id)}${$.attr("aria-label", label)}${$.attr_class($.clsx(s.root({ class: className })))}><div${$.attr_class($.clsx(s.toolbar()))}><div${$.attr_class($.clsx(s.navigation()))}>`);
    Button($$renderer2, {
      variant: "ghost",
      size: "sm",
      disabled: !onselectedchange || !current().previous,
      onclick: () => current().previous && onselectedchange?.(current().previous),
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->${$.escape(previousLabel)}`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----> <span${$.attr_class($.clsx(s.position()))}>${$.escape(current().index < 0 ? 0 : current().index + 1)} / ${$.escape(items.length)}</span> `);
    Button($$renderer2, {
      variant: "ghost",
      size: "sm",
      disabled: !onselectedchange || !current().next,
      onclick: () => current().next && onselectedchange?.(current().next),
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->${$.escape(nextLabel)}`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----></div> `);
    if (ondismiss) {
      $$renderer2.push("<!--[0-->");
      Button($$renderer2, {
        variant: "ghost",
        size: "sm",
        onclick: ondismiss,
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(closeLabel)}`);
        },
        $$slots: { default: true }
      });
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div${$.attr_class($.clsx(s.body()))}>`);
    if (current().entity) {
      $$renderer2.push("<!--[0-->");
      if (context) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>${$.escape(context)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      $.element(
        $$renderer2,
        `h${headingLevel}`,
        () => {
          $$renderer2.push(`${$.attr_class($.clsx(s.title()))}`);
        },
        () => {
          $$renderer2.push(`${$.escape(current().entity.label)}`);
        }
      );
      $$renderer2.push(` `);
      if (current().entity.description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>${$.escape(current().entity.description)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      children?.($$renderer2);
      $$renderer2.push(`<!----> `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(s.actions()))}>`);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push(`<!--[-1--><p${$.attr_class($.clsx(s.context()))}>${$.escape(emptyLabel)}</p>`);
    }
    $$renderer2.push(`<!--]--></div></section>`);
  });
}
export {
  EntityInspector as default
};
