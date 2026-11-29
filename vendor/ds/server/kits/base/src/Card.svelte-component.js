import * as $ from "svelte/internal/server";
import Icon from "./Icon.svelte-component.js";
import Image from "./Image.svelte-component.js";
import LoadingIndicator from "./LoadingIndicator.svelte-component.js";
import { card, CARD_RATIO_VALUES } from "./card.variants.js";
function Card($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      variant = "outline",
      raised = false,
      busy = false,
      busyLabel = "Loading card content",
      busyLabelHidden = false,
      tone = "neutral",
      padding = "md",
      actionsAlign = "start",
      orientation = "vertical",
      fit = "cover",
      position = "center",
      ratio = "16/9",
      span = "two-fifths",
      title,
      icon,
      description,
      header,
      media,
      image,
      priority = false,
      footer,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(() => card({
      variant,
      raised,
      tone,
      padding,
      actionsAlign,
      orientation,
      fit,
      position,
      ratio,
      span
    }));
    const hasMedia = $.derived(() => Boolean(media ?? image));
    const hasHeader = $.derived(() => Boolean(header ?? icon ?? title ?? description));
    function sections($$renderer3) {
      if (hasHeader()) {
        $$renderer3.push(`<!--[0--><div data-card-header=""${$.attr_class($.clsx(slots().header()))}>`);
        if (header) {
          $$renderer3.push("<!--[0-->");
          header($$renderer3);
          $$renderer3.push(`<!---->`);
        } else {
          $$renderer3.push("<!--[-1-->");
          if (icon) {
            $$renderer3.push(`<!--[0--><div data-card-title-row=""${$.attr_class($.clsx(slots().titleRow()))}>`);
            Icon($$renderer3, { icon, "aria-hidden": "true", class: slots().icon() });
            $$renderer3.push(`<!----> `);
            if (title) {
              $$renderer3.push(`<!--[0--><p data-card-title=""${$.attr_class($.clsx(slots().title()))}>${$.escape(title)}</p>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
          } else if (title) {
            $$renderer3.push(`<!--[1--><p data-card-title=""${$.attr_class($.clsx(slots().title()))}>${$.escape(title)}</p>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          if (description) {
            $$renderer3.push(`<!--[0--><p data-card-description=""${$.attr_class($.clsx(slots().description()))}>${$.escape(description)}</p>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <div data-card-body=""${$.attr_class($.clsx(slots().body()))}>`);
      if (busy) {
        $$renderer3.push("<!--[0-->");
        LoadingIndicator($$renderer3, {
          label: busyLabel,
          labelHidden: busyLabelHidden,
          size: "sm",
          class: "mb-[var(--reddb-spatial-gap-sm)]",
          "data-card-busy": true
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      children?.($$renderer3);
      $$renderer3.push(`<!----></div> `);
      if (footer) {
        $$renderer3.push(`<!--[0--><div data-card-footer=""${$.attr_class($.clsx(slots().footer()))}>`);
        footer($$renderer3);
        $$renderer3.push(`<!----></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]-->`);
    }
    function mediaRegion($$renderer3) {
      $$renderer3.push(`<div data-card-media=""${$.attr("data-card-media-fit", fit)}${$.attr("data-card-media-position", position)}${$.attr("data-card-media-ratio", ratio)}${$.attr("data-card-media-span", span)}${$.attr_class($.clsx(slots().media()))}>`);
      if (media) {
        $$renderer3.push("<!--[0-->");
        media($$renderer3);
        $$renderer3.push(`<!---->`);
      } else if (image) {
        $$renderer3.push("<!--[1-->");
        Image($$renderer3, $.spread_props([
          image,
          {
            ratio: image.ratio ?? (ratio === "auto" ? void 0 : CARD_RATIO_VALUES[ratio]),
            fit,
            position,
            priority,
            class: "size-full"
          }
        ]));
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      if (span === "background") {
        $$renderer3.push(`<!--[0--><span data-background-media-scrim="strong" aria-hidden="true" class="pointer-events-none absolute inset-0 bg-background/80"></span>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-card": true,
      "data-raised": raised || void 0,
      "data-tone": tone,
      "data-card-orientation": orientation,
      "aria-busy": busy || void 0,
      class: $.clsx(slots().root({ class: className }))
    })}>`);
    if (hasMedia() && span === "background") {
      $$renderer2.push("<!--[0-->");
      mediaRegion($$renderer2);
      $$renderer2.push(`<!----> <div data-card-content=""${$.attr_class($.clsx(slots().content()))}>`);
      sections($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else if (hasMedia()) {
      $$renderer2.push(`<!--[1--><div data-card-layout=""${$.attr_class($.clsx(slots().layout()))}>`);
      mediaRegion($$renderer2);
      $$renderer2.push(`<!----> <div data-card-content=""${$.attr_class($.clsx(slots().content()))}>`);
      sections($$renderer2);
      $$renderer2.push(`<!----></div></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      sections($$renderer2);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  Card as default
};
