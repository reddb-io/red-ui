RadialContent[$.FILENAME] = "kits/base/src/RadialContent.svelte";
import * as $ from "svelte/internal/server";
import Avatar from "./Avatar.svelte-component.js";
import { radialContent } from "./radial-content.variants.js";
function RadialContent($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { title, value, description, avatar, class: className } = $$props;
      const styles = radialContent();
      $$renderer2.push(`<div data-radial-content=""${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "div", 12, 0);
      if (avatar) {
        $$renderer2.push("<!--[0-->");
        Avatar($$renderer2, $.spread_props([avatar, { size: "sm" }]));
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (title) {
        $$renderer2.push(`<!--[0--><span${$.attr("title", title)}${$.attr_class($.clsx(styles.title()))}>`);
        $.push_element($$renderer2, "span", 14, 13);
        $$renderer2.push(`${$.escape(title)}</span>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <strong${$.attr("title", String(value))}${$.attr_class($.clsx(styles.value()))}>`);
      $.push_element($$renderer2, "strong", 15, 2);
      $$renderer2.push(`${$.escape(value)}</strong>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><span${$.attr("title", description)}${$.attr_class($.clsx(styles.description()))}>`);
        $.push_element($$renderer2, "span", 16, 19);
        $$renderer2.push(`${$.escape(description)}</span>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    RadialContent
  );
}
RadialContent.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var RadialContent_default = RadialContent;
export {
  RadialContent_default as default
};
