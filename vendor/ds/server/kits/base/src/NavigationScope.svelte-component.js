import * as $ from "svelte/internal/server";
import { ownsSameOrigin, routableAnchor, setNavigation } from "./navigation.js";
function NavigationScope($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    children?.($$renderer2);
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  NavigationScope as default
};
