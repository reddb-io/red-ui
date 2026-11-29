NavigationScope[$.FILENAME] = "kits/base/src/NavigationScope.svelte";
import * as $ from "svelte/internal/server";
import { ownsSameOrigin, routableAnchor, setNavigation } from "./navigation.js";
function NavigationScope($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const { navigate, resolve, owns, children } = $$props;
      let scope = void 0;
      let active = false;
      setNavigation({
        navigate: (href, event) => navigate(href, event),
        resolve: (to) => resolve ? resolve(to) : to,
        owns: (href, anchor) => (owns ?? ownsSameOrigin)(href, anchor)
      });
      function activate(event) {
        if (!scope) return;
        const anchor = routableAnchor(event, scope, owns ?? ownsSameOrigin);
        if (!anchor) return;
        event.preventDefault();
        navigate(anchor.getAttribute("href"), event);
      }
      $$renderer2.push(`<div data-navigation-scope=""${$.attr("data-navigation-active", active ? "" : void 0)} class="contents">`);
      $.push_element($$renderer2, "div", 49, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    NavigationScope
  );
}
NavigationScope.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var NavigationScope_default = NavigationScope;
export {
  NavigationScope_default as default
};
