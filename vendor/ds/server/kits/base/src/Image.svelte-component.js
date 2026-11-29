import * as $ from "svelte/internal/server";
import { assertImageContract, image, imageRatio } from "./image.variants.js";
function Image($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      src,
      alt,
      decorative = false,
      width,
      height,
      ratio,
      srcset,
      sizes,
      sources = [],
      priority = false,
      loading,
      fit = "cover",
      position = "center",
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const box = $.derived(() => {
      assertImageContract({ alt, decorative, width, height, ratio });
      return imageRatio({ width, height, ratio });
    });
    const classes = $.derived(() => image({ fit, position, class: className }));
    function img($$renderer3) {
      $$renderer3.push(`<img${$.attributes(
        {
          ...rest,
          src,
          alt: decorative ? "" : alt,
          width,
          height,
          srcset,
          sizes,
          loading: loading ?? (priority ? "eager" : "lazy"),
          decoding: priority ? "sync" : "async",
          fetchpriority: priority ? "high" : void 0,
          "data-image": true,
          "data-image-priority": priority || void 0,
          class: $.clsx(classes())
        },
        void 0,
        void 0,
        { "aspect-ratio": String(box()) }
      )} onload="this.__e=event" onerror="this.__e=event"/>`);
    }
    if (sources.length > 0) {
      $$renderer2.push(`<!--[0--><picture data-image-picture="" class="contents"><!--[-->`);
      const each_array = $.ensure_array_like(sources);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let source = each_array[$$index];
        $$renderer2.push(`<source${$.attr("srcset", source.srcset)}${$.attr("type", source.type)}${$.attr("media", source.media)}${$.attr("sizes", source.sizes ?? sizes)}/>`);
      }
      $$renderer2.push(`<!--]--> `);
      img($$renderer2);
      $$renderer2.push(`<!----></picture>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      img($$renderer2);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
export {
  Image as default
};
