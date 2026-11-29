import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { ownsSameOrigin, routableAnchor, setNavigation } from "./navigation.js";
var root = $.from_html(`<div data-navigation-scope="" class="contents"><!></div>`);
function NavigationScope($$anchor, $$props) {
  $.push($$props, true);
  let scope = $.state(void 0);
  let active = $.state(false);
  $.user_effect(() => {
    $.set(active, true);
  });
  setNavigation({
    navigate: (href, event) => $$props.navigate(href, event),
    resolve: (to) => $$props.resolve ? $$props.resolve(to) : to,
    owns: (href, anchor) => ($$props.owns ?? ownsSameOrigin)(href, anchor)
  });
  function activate(event) {
    if (!$.get(scope)) return;
    const anchor = routableAnchor(event, $.get(scope), $$props.owns ?? ownsSameOrigin);
    if (!anchor) return;
    event.preventDefault();
    $$props.navigate(anchor.getAttribute("href"), event);
  }
  var div = root();
  var node = $.child(div);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(scope, $$value), () => $.get(scope));
  $.template_effect(() => $.set_attribute(div, "data-navigation-active", $.get(active) ? "" : void 0));
  $.delegated("click", div, activate);
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["click"]);
export {
  NavigationScope as default
};
