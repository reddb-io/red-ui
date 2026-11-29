Carousel[$.FILENAME] = "kits/base/src/Carousel.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Button from "./Button.svelte-component.js";
import Image from "./Image.svelte-component.js";
import { carousel } from "./carousel.variants.js";
import { useReducedMotion } from "./reduced-motion.runes.js";
function Carousel($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        slides,
        viewport,
        initialIndex = 0,
        autoplay = false,
        interval = 5e3,
        onvaluechange,
        onchange,
        priority = false,
        class: className,
        viewportClass,
        slideClass,
        controlsClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const reducedMotion = useReducedMotion();
      let requestedIndex = untrack(() => Math.max(0, Math.trunc(initialIndex) || 0));
      const active = $.derived(() => Math.max(0, Math.min(requestedIndex, slides.length - 1)));
      const firstIndex = untrack(() => active());
      let rotationRequested = untrack(() => autoplay && slides.length > 1);
      const isPlaying = $.derived(() => rotationRequested && !reducedMotion.current);
      const styles = carousel();
      function select(index) {
        if (slides.length < 1) return;
        requestedIndex = (index + slides.length) % slides.length;
        onvaluechange?.(requestedIndex);
        onchange?.(requestedIndex);
      }
      function pauseForInteraction(event) {
        if (!autoplay || !isPlaying()) return;
        const target = event.target;
        if (target instanceof Element && target.closest("[data-carousel-rotation]")) return;
        rotationRequested = false;
      }
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-carousel": true,
        role: "region",
        "aria-roledescription": "carousel",
        "aria-label": label,
        class: $.clsx(styles.root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 104, 0);
      $$renderer2.push(`<div data-carousel-viewport=""${$.attr("aria-live", isPlaying() ? "off" : "polite")}${$.attr_class($.clsx(styles.viewport({ class: viewportClass })))}>`);
      $.push_element($$renderer2, "div", 114, 2);
      if (viewport) {
        $$renderer2.push("<!--[0-->");
        viewport($$renderer2, { slides, active: active(), playing: isPlaying(), firstIndex });
        $$renderer2.push(`<!---->`);
      } else {
        $$renderer2.push(`<!--[-1--><!--[-->`);
        const each_array = $.ensure_array_like(slides);
        for (let index = 0, $$length = each_array.length; index < $$length; index++) {
          let slide = each_array[index];
          $$renderer2.push(`<div data-carousel-slide="" role="group" aria-roledescription="slide"${$.attr("aria-label", `${index + 1} of ${slides.length} \u2014 ${slide.label}`)}${$.attr("hidden", index !== active())}${$.attr_class($.clsx(styles.slide({ class: slideClass })))}>`);
          $.push_element($$renderer2, "div", 123, 6);
          if (slide.content) {
            $$renderer2.push("<!--[0-->");
            slide.content($$renderer2);
            $$renderer2.push(`<!---->`);
          } else if (slide.image) {
            $$renderer2.push("<!--[1-->");
            Image($$renderer2, $.spread_props([
              slide.image,
              { priority: priority && index === firstIndex, class: "w-full" }
            ]));
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` <div data-carousel-controls=""${$.attr_class($.clsx(styles.controls({ class: controlsClass })))}>`);
      $.push_element($$renderer2, "div", 141, 2);
      Button($$renderer2, {
        variant: "secondary",
        size: "sm",
        "aria-label": "Previous slide",
        disabled: slides.length < 2,
        onclick: () => select(active() - 1),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->Previous`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> <span data-carousel-position="" aria-live="off"${$.attr_class($.clsx(styles.position()))}>`);
      $.push_element($$renderer2, "span", 149, 4);
      $$renderer2.push(`${$.escape(slides.length === 0 ? "0 of 0" : `${active() + 1} of ${slides.length}`)}</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      Button($$renderer2, {
        variant: "secondary",
        size: "sm",
        "aria-label": "Next slide",
        disabled: slides.length < 2,
        onclick: () => select(active() + 1),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->Next`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (autoplay) {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          "data-carousel-rotation": true,
          variant: "secondary",
          size: "sm",
          "aria-label": isPlaying() ? "Pause slide rotation" : "Resume slide rotation",
          "aria-pressed": isPlaying(),
          class: styles.rotation(),
          disabled: slides.length < 2 || reducedMotion.current,
          onclick: () => rotationRequested = !rotationRequested,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(isPlaying() ? "Pause" : "Resume")}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    Carousel
  );
}
Carousel.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Carousel_default = Carousel;
export {
  Carousel_default as default
};
