import { getContext, hasContext, setContext } from "svelte";
const MAIN_OWNED = /* @__PURE__ */ Symbol("reddb.main-owned");
function claimMainLandmark() {
  setContext(MAIN_OWNED, true);
}
function mainLandmarkOwned() {
  return hasContext(MAIN_OWNED) && getContext(MAIN_OWNED) === true;
}
export {
  claimMainLandmark,
  mainLandmarkOwned
};
