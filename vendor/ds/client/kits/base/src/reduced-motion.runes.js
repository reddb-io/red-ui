import * as $ from "svelte/internal/client";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  let current = $.state(false);
  $.user_effect(() => {
    if (typeof globalThis.matchMedia !== "function") return;
    const query = globalThis.matchMedia(REDUCED_MOTION_QUERY);
    const sync = () => {
      $.set(current, query.matches, true);
    };
    sync();
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", sync);
      return () => query.removeEventListener("change", sync);
    }
    query.addListener(sync);
    return () => query.removeListener(sync);
  });
  return {
    get current() {
      return $.get(current);
    }
  };
}
export {
  REDUCED_MOTION_QUERY,
  useReducedMotion
};
