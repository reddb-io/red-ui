import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { ToggleGroup } from "@reddb-io/design-system/base";
import { filter } from "./filter.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "legend",
  "options",
  "value",
  "name",
  "disabled",
  "class",
  "listClass",
  "optionClass",
  "onvaluechange"
]);
function Filter($$anchor, $$props) {
  $.push($$props, true);
  let value = $.prop($$props, "value", 15, ""), disabled = $.prop($$props, "disabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const styles = filter();
  {
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    let $1 = $.derived(() => styles.list({ class: $$props.listClass }));
    ToggleGroup($$anchor, $.spread_props(() => rest, {
      get legend() {
        return $$props.legend;
      },
      get options() {
        return $$props.options;
      },
      get name() {
        return $$props.name;
      },
      get disabled() {
        return disabled();
      },
      "data-filter": true,
      get class() {
        return $.get($0);
      },
      get listClass() {
        return $.get($1);
      },
      get optionClass() {
        return $$props.optionClass;
      },
      get onvaluechange() {
        return $$props.onvaluechange;
      },
      get value() {
        return value();
      },
      set value($$value) {
        value($$value);
      }
    }));
  }
  $.pop();
}
export {
  Filter as default
};
