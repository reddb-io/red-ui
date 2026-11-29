import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Icon from "./Icon.svelte-component.js";
import Image from "./Image.svelte-component.js";
import LoadingIndicator from "./LoadingIndicator.svelte-component.js";
import { card, CARD_RATIO_VALUES } from "./card.variants.js";
import { warnDeprecated } from "./deprecation.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "variant",
  "raised",
  "busy",
  "busyLabel",
  "busyLabelHidden",
  "tone",
  "padding",
  "actionsAlign",
  "orientation",
  "fit",
  "position",
  "ratio",
  "span",
  "title",
  "icon",
  "description",
  "header",
  "media",
  "image",
  "priority",
  "footer",
  "class",
  "children"
]);
var root = $.from_html(`<p data-card-title=""> </p>`);
var root_1 = $.from_html(`<div data-card-title-row=""><!> <!></div>`);
var root_2 = $.from_html(`<p data-card-description=""> </p>`);
var root_3 = $.from_html(`<!> <!>`, 1);
var root_4 = $.from_html(`<div data-card-header=""><!></div>`);
var root_5 = $.from_html(`<div data-card-footer=""><!></div>`);
var root_6 = $.from_html(`<!> <div data-card-body=""><!> <!></div> <!>`, 1);
var root_7 = $.from_html(`<span data-background-media-scrim="strong" aria-hidden="true" class="pointer-events-none absolute inset-0 bg-background/80"></span>`);
var root_8 = $.from_html(`<div data-card-media=""><!> <!></div>`);
var root_9 = $.from_html(`<!> <div data-card-content=""><!></div>`, 1);
var root_10 = $.from_html(`<div data-card-layout=""><!> <div data-card-content=""><!></div></div>`);
var root_11 = $.from_html(`<div><!></div>`);
function Card($$anchor, $$props) {
  $.push($$props, true);
  const sections = ($$anchor2) => {
    var fragment = root_6();
    var node = $.first_child(fragment);
    {
      var consequent_5 = ($$anchor3) => {
        var div = root_4();
        var node_1 = $.child(div);
        {
          var consequent = ($$anchor4) => {
            var fragment_1 = $.comment();
            var node_2 = $.first_child(fragment_1);
            $.snippet(node_2, () => $$props.header);
            $.append($$anchor4, fragment_1);
          };
          var alternate = ($$anchor4) => {
            var fragment_2 = root_3();
            var node_3 = $.first_child(fragment_2);
            {
              var consequent_2 = ($$anchor5) => {
                var div_1 = root_1();
                var node_4 = $.child(div_1);
                {
                  let $0 = $.derived(() => $.get(slots).icon());
                  Icon(node_4, {
                    get icon() {
                      return $$props.icon;
                    },
                    "aria-hidden": "true",
                    get class() {
                      return $.get($0);
                    }
                  });
                }
                var node_5 = $.sibling(node_4, 2);
                {
                  var consequent_1 = ($$anchor6) => {
                    var p = root();
                    var text = $.only_child(p, true);
                    $.template_effect(
                      ($0) => {
                        $.set_class(p, 1, $0);
                        $.set_text(text, $$props.title);
                      },
                      [() => $.clsx($.get(slots).title())]
                    );
                    $.append($$anchor6, p);
                  };
                  $.if(node_5, ($$render) => {
                    if ($$props.title) $$render(consequent_1);
                  });
                }
                $.reset(div_1);
                $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx($.get(slots).titleRow())]);
                $.append($$anchor5, div_1);
              };
              var consequent_3 = ($$anchor5) => {
                var p_1 = root();
                var text_1 = $.only_child(p_1, true);
                $.template_effect(
                  ($0) => {
                    $.set_class(p_1, 1, $0);
                    $.set_text(text_1, $$props.title);
                  },
                  [() => $.clsx($.get(slots).title())]
                );
                $.append($$anchor5, p_1);
              };
              $.if(node_3, ($$render) => {
                if ($$props.icon) $$render(consequent_2);
                else if ($$props.title) $$render(consequent_3, 1);
              });
            }
            var node_6 = $.sibling(node_3, 2);
            {
              var consequent_4 = ($$anchor5) => {
                var p_2 = root_2();
                var text_2 = $.only_child(p_2, true);
                $.template_effect(
                  ($0) => {
                    $.set_class(p_2, 1, $0);
                    $.set_text(text_2, $$props.description);
                  },
                  [() => $.clsx($.get(slots).description())]
                );
                $.append($$anchor5, p_2);
              };
              $.if(node_6, ($$render) => {
                if ($$props.description) $$render(consequent_4);
              });
            }
            $.append($$anchor4, fragment_2);
          };
          $.if(node_1, ($$render) => {
            if ($$props.header) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        $.reset(div);
        $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx($.get(slots).header())]);
        $.append($$anchor3, div);
      };
      $.if(node, ($$render) => {
        if ($.get(hasHeader)) $$render(consequent_5);
      });
    }
    var div_2 = $.sibling(node, 2);
    var node_7 = $.child(div_2);
    {
      var consequent_6 = ($$anchor3) => {
        LoadingIndicator($$anchor3, {
          get label() {
            return busyLabel();
          },
          get labelHidden() {
            return busyLabelHidden();
          },
          size: "sm",
          class: "mb-[var(--reddb-spatial-gap-sm)]",
          "data-card-busy": true
        });
      };
      $.if(node_7, ($$render) => {
        if (busy()) $$render(consequent_6);
      });
    }
    var node_8 = $.sibling(node_7, 2);
    $.snippet(node_8, () => $$props.children ?? $.noop);
    $.reset(div_2);
    var node_9 = $.sibling(div_2, 2);
    {
      var consequent_7 = ($$anchor3) => {
        var div_3 = root_5();
        var node_10 = $.child(div_3);
        $.snippet(node_10, () => $$props.footer);
        $.reset(div_3);
        $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx($.get(slots).footer())]);
        $.append($$anchor3, div_3);
      };
      $.if(node_9, ($$render) => {
        if ($$props.footer) $$render(consequent_7);
      });
    }
    $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx($.get(slots).body())]);
    $.append($$anchor2, fragment);
  };
  const mediaRegion = ($$anchor2) => {
    var div_4 = root_8();
    var node_11 = $.child(div_4);
    {
      var consequent_8 = ($$anchor3) => {
        var fragment_4 = $.comment();
        var node_12 = $.first_child(fragment_4);
        $.snippet(node_12, () => $$props.media);
        $.append($$anchor3, fragment_4);
      };
      var consequent_9 = ($$anchor3) => {
        {
          let $0 = $.derived(() => $$props.image.ratio ?? (ratio() === "auto" ? void 0 : CARD_RATIO_VALUES[ratio()]));
          Image($$anchor3, $.spread_props(() => $$props.image, {
            get ratio() {
              return $.get($0);
            },
            get fit() {
              return fit();
            },
            get position() {
              return position();
            },
            get priority() {
              return priority();
            },
            class: "size-full"
          }));
        }
      };
      $.if(node_11, ($$render) => {
        if ($$props.media) $$render(consequent_8);
        else if ($$props.image) $$render(consequent_9, 1);
      });
    }
    var node_13 = $.sibling(node_11, 2);
    {
      var consequent_10 = ($$anchor3) => {
        var span_1 = root_7();
        $.append($$anchor3, span_1);
      };
      $.if(node_13, ($$render) => {
        if (span() === "background") $$render(consequent_10);
      });
    }
    $.reset(div_4);
    $.template_effect(
      ($0) => {
        $.set_attribute(div_4, "data-card-media-fit", fit());
        $.set_attribute(div_4, "data-card-media-position", position());
        $.set_attribute(div_4, "data-card-media-ratio", ratio());
        $.set_attribute(div_4, "data-card-media-span", span());
        $.set_class(div_4, 1, $0);
      },
      [() => $.clsx($.get(slots).media())]
    );
    $.append($$anchor2, div_4);
  };
  const variant = $.prop($$props, "variant", 3, "outline"), raised = $.prop($$props, "raised", 3, false), busy = $.prop($$props, "busy", 3, false), busyLabel = $.prop($$props, "busyLabel", 3, "Loading card content"), busyLabelHidden = $.prop($$props, "busyLabelHidden", 3, false), tone = $.prop($$props, "tone", 3, "neutral"), padding = $.prop($$props, "padding", 3, "md"), actionsAlign = $.prop($$props, "actionsAlign", 3, "start"), orientation = $.prop($$props, "orientation", 3, "vertical"), fit = $.prop($$props, "fit", 3, "cover"), position = $.prop($$props, "position", 3, "center"), ratio = $.prop($$props, "ratio", 3, "16/9"), span = $.prop($$props, "span", 3, "two-fifths"), priority = $.prop($$props, "priority", 3, false), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => card({
    variant: variant(),
    raised: raised(),
    tone: tone(),
    padding: padding(),
    actionsAlign: actionsAlign(),
    orientation: orientation(),
    fit: fit(),
    position: position(),
    ratio: ratio(),
    span: span()
  }));
  const hasMedia = $.derived(() => Boolean($$props.media ?? $$props.image));
  const hasHeader = $.derived(() => Boolean($$props.header ?? $$props.icon ?? $$props.title ?? $$props.description));
  $.user_effect(() => {
    if (tone() === "brand") {
      warnDeprecated("Card", 'tone="brand"', "a tone (neutral, info, success, warning, danger); the accent is an emphasis, not a tone");
    }
  });
  var div_5 = root_11();
  $.attribute_effect(
    div_5,
    ($0) => ({
      ...rest,
      "data-card": true,
      "data-raised": raised() || void 0,
      "data-tone": tone(),
      "data-card-orientation": orientation(),
      "aria-busy": busy() || void 0,
      class: $0
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var node_14 = $.child(div_5);
  {
    var consequent_11 = ($$anchor2) => {
      var fragment_6 = root_9();
      var node_15 = $.first_child(fragment_6);
      mediaRegion(node_15);
      var div_6 = $.sibling(node_15, 2);
      var node_16 = $.child(div_6);
      sections(node_16);
      $.reset(div_6);
      $.template_effect(($0) => $.set_class(div_6, 1, $0), [() => $.clsx($.get(slots).content())]);
      $.append($$anchor2, fragment_6);
    };
    var consequent_12 = ($$anchor2) => {
      var div_7 = root_10();
      var node_17 = $.child(div_7);
      mediaRegion(node_17);
      var div_8 = $.sibling(node_17, 2);
      var node_18 = $.child(div_8);
      sections(node_18);
      $.reset(div_8);
      $.reset(div_7);
      $.template_effect(
        ($0, $1) => {
          $.set_class(div_7, 1, $0);
          $.set_class(div_8, 1, $1);
        },
        [
          () => $.clsx($.get(slots).layout()),
          () => $.clsx($.get(slots).content())
        ]
      );
      $.append($$anchor2, div_7);
    };
    var alternate_1 = ($$anchor2) => {
      sections($$anchor2);
    };
    $.if(node_14, ($$render) => {
      if ($.get(hasMedia) && span() === "background") $$render(consequent_11);
      else if ($.get(hasMedia)) $$render(consequent_12, 1);
      else $$render(alternate_1, -1);
    });
  }
  $.reset(div_5);
  $.append($$anchor, div_5);
  $.pop();
}
export {
  Card as default
};
