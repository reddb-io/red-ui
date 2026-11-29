import * as $ from "svelte/internal/server";
import Avatar from "./Avatar.svelte-component.js";
import { radialContent } from "./radial-content.variants.js";
function RadialContent($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { title, value, description, avatar, class: className } = $$props;
    const styles = radialContent();
    $$renderer2.push(`<div data-radial-content=""${$.attr_class($.clsx(styles.root({ class: className })))}>`);
    if (avatar) {
      $$renderer2.push("<!--[0-->");
      Avatar($$renderer2, $.spread_props([avatar, { size: "sm" }]));
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (title) {
      $$renderer2.push(`<!--[0--><span${$.attr("title", title)}${$.attr_class($.clsx(styles.title()))}>${$.escape(title)}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <strong${$.attr("title", String(value))}${$.attr_class($.clsx(styles.value()))}>${$.escape(value)}</strong> `);
    if (description) {
      $$renderer2.push(`<!--[0--><span${$.attr("title", description)}${$.attr_class($.clsx(styles.description()))}>${$.escape(description)}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  RadialContent as default
};
