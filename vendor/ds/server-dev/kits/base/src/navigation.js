import { getContext, setContext } from "svelte";
import { createNavigationDisclosures } from "./core/navigation-disclosures.js";
import { ownsSameOrigin, routableAnchor } from "./core/navigation.js";
const NAVIGATION = /* @__PURE__ */ Symbol("reddb.navigation");
function setNavigation(seam) {
  return setContext(NAVIGATION, seam);
}
function getNavigation() {
  return getContext(NAVIGATION);
}
const DISCLOSURES = /* @__PURE__ */ Symbol("reddb-navigation-disclosures");
function provideNavigationDisclosures() {
  setContext(DISCLOSURES, createNavigationDisclosures());
}
function navigationDisclosure(close) {
  return getContext(DISCLOSURES)?.register(close);
}
export {
  getNavigation,
  navigationDisclosure,
  ownsSameOrigin,
  provideNavigationDisclosures,
  routableAnchor,
  setNavigation
};
