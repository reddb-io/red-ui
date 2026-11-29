Avatar[$.FILENAME] = "kits/base/src/Avatar.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Icon from "./Icon.svelte-component.js";
import { avatar } from "./avatar.variants.js";
import { avatarImageVisible } from "./core/avatar.js";
function Avatar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        src,
        name,
        icon,
        fallback,
        size = "md",
        class: className,
        imageClass,
        fallbackClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      let failedSrc = void 0;
      let image = void 0;
      let requestedSrc = untrack(() => src);
      const styles = $.derived(() => avatar({ size }));
      $$renderer2.push(`<span${$.attributes({
        ...rest,
        "data-avatar": true,
        role: "img",
        "aria-label": name,
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "span", 47, 0);
      $$renderer2.push(`<span data-avatar-fallback="" aria-hidden="true"${$.attr_class($.clsx(styles().fallback({ class: fallbackClass })))}>`);
      $.push_element($$renderer2, "span", 54, 2);
      if (icon !== void 0) {
        $$renderer2.push("<!--[0-->");
        Icon($$renderer2, { icon, size, "aria-hidden": "true", "data-avatar-icon": true });
      } else {
        $$renderer2.push(`<!--[-1-->${$.escape(fallback)}`);
      }
      $$renderer2.push(`<!--]--></span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (avatarImageVisible(src, failedSrc)) {
        $$renderer2.push(`<!--[0--><!---->`);
        {
          $$renderer2.push(`<img data-avatar-image=""${$.attr("src", src)} alt="" aria-hidden="true" style="aspect-ratio: 1 / 1;"${$.attr_class($.clsx(styles().image({ class: imageClass })))} onerror="this.__e=event"/>`);
          $.push_element($$renderer2, "img", 63, 4);
          $.pop_element();
        }
        $$renderer2.push(`<!---->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></span>`);
      $.pop_element();
    },
    Avatar
  );
}
Avatar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Avatar_default = Avatar;
export {
  Avatar_default as default
};
