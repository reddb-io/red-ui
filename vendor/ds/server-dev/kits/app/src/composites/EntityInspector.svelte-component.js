EntityInspector[$.FILENAME] = "kits/app/src/composites/EntityInspector.svelte";
import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import { inspectedEntity } from "../core/entity-inspector.js";
import { entityInspector } from "../entity-inspector.variants.js";
function EntityInspector($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<section data-entity-inspector=""${$.attr("data-entity-id", current().entity?.id)}${$.attr("aria-label", label)}${$.attr_class($.clsx(s.root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 22, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(s.toolbar()))}>`);
      $.push_element($$renderer2, "div", 23, 2);
      $$renderer2.push(`<div${$.attr_class($.clsx(s.navigation()))}>`);
      $.push_element($$renderer2, "div", 24, 4);
      Button($$renderer2, {
        variant: "ghost",
        size: "sm",
        disabled: !onselectedchange || !current().previous,
        onclick: () => current().previous && onselectedchange?.(current().previous),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(previousLabel)}`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> <span${$.attr_class($.clsx(s.position()))}>`);
      $.push_element($$renderer2, "span", 26, 6);
      $$renderer2.push(`${$.escape(current().index < 0 ? 0 : current().index + 1)} / ${$.escape(items.length)}</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      Button($$renderer2, {
        variant: "ghost",
        size: "sm",
        disabled: !onselectedchange || !current().next,
        onclick: () => current().next && onselectedchange?.(current().next),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(nextLabel)}`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (ondismiss) {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          variant: "ghost",
          size: "sm",
          onclick: ondismiss,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(closeLabel)}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` <div${$.attr_class($.clsx(s.body()))}>`);
      $.push_element($$renderer2, "div", 31, 2);
      if (current().entity) {
        $$renderer2.push("<!--[0-->");
        const $$tag = `h${headingLevel}`;
        $.validate_dynamic_element_tag(() => $$tag);
        $.validate_void_dynamic_element(() => $$tag);
        if (context) {
          $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>`);
          $.push_element($$renderer2, "p", 33, 19);
          $$renderer2.push(`${$.escape(context)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        $.push_element($$renderer2, $$tag, 34, 6);
        $.element(
          $$renderer2,
          $$tag,
          () => {
            $$renderer2.push(`${$.attr_class($.clsx(s.title()))}`);
          },
          () => {
            $$renderer2.push(`${$.escape(current().entity.label)}`);
          }
        );
        $.pop_element();
        $$renderer2.push(` `);
        if (current().entity.description) {
          $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>`);
          $.push_element($$renderer2, "p", 35, 38);
          $$renderer2.push(`${$.escape(current().entity.description)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        children?.($$renderer2);
        $$renderer2.push(`<!----> `);
        if (actions) {
          $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(s.actions()))}>`);
          $.push_element($$renderer2, "div", 37, 19);
          actions($$renderer2);
          $$renderer2.push(`<!----></div>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push(`<!--[-1--><p${$.attr_class($.clsx(s.context()))}>`);
        $.push_element($$renderer2, "p", 38, 11);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(`</section>`);
      $.pop_element();
    },
    EntityInspector
  );
}
EntityInspector.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var EntityInspector_default = EntityInspector;
export {
  EntityInspector_default as default
};
