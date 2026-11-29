const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  let current = false;
  return {
    get current() {
      return current;
    }
  };
}
export {
  REDUCED_MOTION_QUERY,
  useReducedMotion
};
