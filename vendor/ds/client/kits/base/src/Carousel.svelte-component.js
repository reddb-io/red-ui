import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import Button from "./Button.svelte-component.js";
import Image from "./Image.svelte-component.js";
import { warnDeprecated } from "./deprecation.js";
import { carousel } from "./carousel.variants.js";
import { useReducedMotion } from "./reduced-motion.runes.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "slides",
  "viewport",
  "initialIndex",
  "autoplay",
  "interval",
  "onvaluechange",
  "onchange",
  "priority",
  "class",
  "viewportClass",
  "slideClass",
  "controlsClass"
]);
var root = $.from_html(`<div data-carousel-slide="" role="group" aria-roledescription="slide"><!></div>`);
var root_1 = $.from_html(`<div><div data-carousel-viewport=""><!></div> <div data-carousel-controls=""><!> <span data-carousel-position="" aria-live="off"> </span> <!> <!></div></div>`);
function Carousel($$anchor, $$props) {
  $.push($$props, true);
  let initialIndex = $.prop($$props, "initialIndex", 3, 0), autoplay = $.prop($$props, "autoplay", 3, false), interval = $.prop($$props, "interval", 3, 5e3), priority = $.prop($$props, "priority", 3, false), rest = $.rest_props($$props, rest_excludes);
  const reducedMotion = useReducedMotion();
  let requestedIndex = $.state($.proxy(untrack(() => Math.max(0, Math.trunc(initialIndex()) || 0))));
  const active = $.derived(() => Math.max(0, Math.min($.get(requestedIndex), $$props.slides.length - 1)));
  const firstIndex = untrack(() => $.get(active));
  let rotationRequested = $.state($.proxy(untrack(() => autoplay() && $$props.slides.length > 1)));
  const isPlaying = $.derived(() => $.get(rotationRequested) && !reducedMotion.current);
  const styles = carousel();
  function select(index) {
    if ($$props.slides.length < 1) return;
    $.set(requestedIndex, (index + $$props.slides.length) % $$props.slides.length);
    $$props.onvaluechange?.($.get(requestedIndex));
    $$props.onchange?.($.get(requestedIndex));
  }
  $.user_effect(() => {
    if ($$props.onchange) warnDeprecated("Carousel", "onchange", "onvaluechange");
  });
  function pauseForInteraction(event) {
    if (!autoplay() || !$.get(isPlaying)) return;
    const target = event.target;
    if (target instanceof Element && target.closest("[data-carousel-rotation]")) return;
    $.set(rotationRequested, false);
  }
  $.user_effect(() => {
    if (!$.get(isPlaying) || $$props.slides.length < 2) return;
    const timer = window.setInterval(() => select($.get(active) + 1), Math.max(1, interval()));
    return () => window.clearInterval(timer);
  });
  var div = root_1();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-carousel": true,
      role: "region",
      "aria-roledescription": "carousel",
      "aria-label": $$props.label,
      class: $0,
      onfocusin: pauseForInteraction,
      onmouseenter: pauseForInteraction
    }),
    [() => styles.root({ class: $$props.class })]
  );
  var div_1 = $.child(div);
  var node = $.child(div_1);
  {
    var consequent = ($$anchor2) => {
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      $.snippet(node_1, () => $$props.viewport, () => ({
        slides: $$props.slides,
        active: $.get(active),
        playing: $.get(isPlaying),
        firstIndex
      }));
      $.append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      var fragment_1 = $.comment();
      var node_2 = $.first_child(fragment_1);
      $.each(node_2, 18, () => $$props.slides, (slide) => slide, ($$anchor3, slide, index) => {
        var div_2 = root();
        var node_3 = $.child(div_2);
        {
          var consequent_1 = ($$anchor4) => {
            var fragment_2 = $.comment();
            var node_4 = $.first_child(fragment_2);
            $.snippet(node_4, () => slide.content);
            $.append($$anchor4, fragment_2);
          };
          var consequent_2 = ($$anchor4) => {
            {
              let $0 = $.derived(() => priority() && $.get(index) === firstIndex);
              Image($$anchor4, $.spread_props(() => slide.image, {
                get priority() {
                  return $.get($0);
                },
                class: "w-full"
              }));
            }
          };
          $.if(node_3, ($$render) => {
            if (slide.content) $$render(consequent_1);
            else if (slide.image) $$render(consequent_2, 1);
          });
        }
        $.reset(div_2);
        $.template_effect(
          ($0) => {
            $.set_attribute(div_2, "aria-label", `${$.get(index) + 1} of ${$$props.slides.length} \u2014 ${slide.label}`);
            $.set_attribute(div_2, "hidden", $.get(index) !== $.get(active));
            $.set_class(div_2, 1, $0);
          },
          [() => $.clsx(styles.slide({ class: $$props.slideClass }))]
        );
        $.append($$anchor3, div_2);
      });
      $.append($$anchor2, fragment_1);
    };
    $.if(node, ($$render) => {
      if ($$props.viewport) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(div_1);
  var div_3 = $.sibling(div_1, 2);
  var node_5 = $.child(div_3);
  {
    let $0 = $.derived(() => $$props.slides.length < 2);
    Button(node_5, {
      variant: "secondary",
      size: "sm",
      "aria-label": "Previous slide",
      get disabled() {
        return $.get($0);
      },
      onclick: () => select($.get(active) - 1),
      children: ($$anchor2, $$slotProps) => {
        $.next();
        var text = $.text("Previous");
        $.append($$anchor2, text);
      },
      $$slots: { default: true }
    });
  }
  var span = $.sibling(node_5, 2);
  var text_1 = $.only_child(span, true);
  var node_6 = $.sibling(span, 2);
  {
    let $0 = $.derived(() => $$props.slides.length < 2);
    Button(node_6, {
      variant: "secondary",
      size: "sm",
      "aria-label": "Next slide",
      get disabled() {
        return $.get($0);
      },
      onclick: () => select($.get(active) + 1),
      children: ($$anchor2, $$slotProps) => {
        $.next();
        var text_2 = $.text("Next");
        $.append($$anchor2, text_2);
      },
      $$slots: { default: true }
    });
  }
  var node_7 = $.sibling(node_6, 2);
  {
    var consequent_3 = ($$anchor2) => {
      {
        let $0 = $.derived(() => $.get(isPlaying) ? "Pause slide rotation" : "Resume slide rotation");
        let $1 = $.derived(() => styles.rotation());
        let $2 = $.derived(() => $$props.slides.length < 2 || reducedMotion.current);
        Button($$anchor2, {
          "data-carousel-rotation": true,
          variant: "secondary",
          size: "sm",
          get "aria-label"() {
            return $.get($0);
          },
          get "aria-pressed"() {
            return $.get(isPlaying);
          },
          get class() {
            return $.get($1);
          },
          get disabled() {
            return $.get($2);
          },
          onclick: () => $.set(rotationRequested, !$.get(rotationRequested)),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_3 = $.text();
            $.template_effect(() => $.set_text(text_3, $.get(isPlaying) ? "Pause" : "Resume"));
            $.append($$anchor3, text_3);
          },
          $$slots: { default: true }
        });
      }
    };
    $.if(node_7, ($$render) => {
      if (autoplay()) $$render(consequent_3);
    });
  }
  $.reset(div_3);
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_attribute(div_1, "aria-live", $.get(isPlaying) ? "off" : "polite");
      $.set_class(div_1, 1, $0);
      $.set_class(div_3, 1, $1);
      $.set_class(span, 1, $2);
      $.set_text(text_1, $$props.slides.length === 0 ? "0 of 0" : `${$.get(active) + 1} of ${$$props.slides.length}`);
    },
    [
      () => $.clsx(styles.viewport({ class: $$props.viewportClass })),
      () => $.clsx(styles.controls({ class: $$props.controlsClass })),
      () => $.clsx(styles.position())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  Carousel as default
};
