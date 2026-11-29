import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { assertImageContract, image, imageRatio } from "./image.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "src",
  "alt",
  "decorative",
  "width",
  "height",
  "ratio",
  "srcset",
  "sizes",
  "sources",
  "priority",
  "loading",
  "fit",
  "position",
  "class"
]);
var root = $.from_html(`<img/>`);
var root_1 = $.from_html(`<source/>`);
var root_2 = $.from_html(`<picture data-image-picture="" class="contents"><!> <!></picture>`);
function Image($$anchor, $$props) {
  $.push($$props, true);
  const img = ($$anchor2) => {
    var img_1 = root();
    $.attribute_effect(
      img_1,
      ($0) => ({
        ...rest,
        src: $$props.src,
        alt: decorative() ? "" : $$props.alt,
        width: $$props.width,
        height: $$props.height,
        srcset: $$props.srcset,
        sizes: $$props.sizes,
        loading: $$props.loading ?? (priority() ? "eager" : "lazy"),
        decoding: priority() ? "sync" : "async",
        fetchpriority: priority() ? "high" : void 0,
        "data-image": true,
        "data-image-priority": priority() || void 0,
        class: $.get(classes),
        [$.STYLE]: { "aspect-ratio": $0 }
      }),
      [() => String($.get(box))]
    );
    $.replay_events(img_1);
    $.append($$anchor2, img_1);
  };
  const decorative = $.prop($$props, "decorative", 3, false), sources = $.prop($$props, "sources", 19, () => []), priority = $.prop($$props, "priority", 3, false), fit = $.prop($$props, "fit", 3, "cover"), position = $.prop($$props, "position", 3, "center"), rest = $.rest_props($$props, rest_excludes);
  const box = $.derived(() => {
    assertImageContract({
      alt: $$props.alt,
      decorative: decorative(),
      width: $$props.width,
      height: $$props.height,
      ratio: $$props.ratio
    });
    return imageRatio({
      width: $$props.width,
      height: $$props.height,
      ratio: $$props.ratio
    });
  });
  const classes = $.derived(() => image({ fit: fit(), position: position(), class: $$props.class }));
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var picture = root_2();
      var node_1 = $.child(picture);
      $.each(node_1, 17, sources, (source) => source.srcset, ($$anchor3, source) => {
        var source_1 = root_1();
        $.template_effect(() => {
          $.set_attribute(source_1, "srcset", $.get(source).srcset);
          $.set_attribute(source_1, "type", $.get(source).type);
          $.set_attribute(source_1, "media", $.get(source).media);
          $.set_attribute(source_1, "sizes", $.get(source).sizes ?? $$props.sizes);
        });
        $.append($$anchor3, source_1);
      });
      var node_2 = $.sibling(node_1, 2);
      img(node_2);
      $.reset(picture);
      $.append($$anchor2, picture);
    };
    var alternate = ($$anchor2) => {
      img($$anchor2);
    };
    $.if(node, ($$render) => {
      if (sources().length > 0) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Image as default
};
