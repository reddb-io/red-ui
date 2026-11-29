import { getContext, hasContext, setContext } from "svelte";
import { warnA11y, hasAccessibleName, checkFieldName, checkButtonName, FIELD_NAME_FIX } from "./core/a11y.js";
const FIELD_CONTEXT = /* @__PURE__ */ Symbol("reddb.field");
function setFieldContext(context) {
  setContext(FIELD_CONTEXT, context);
}
function getFieldContext() {
  return hasContext(FIELD_CONTEXT) ? getContext(FIELD_CONTEXT) : void 0;
}
export {
  FIELD_NAME_FIX,
  checkButtonName,
  checkFieldName,
  getFieldContext,
  hasAccessibleName,
  setFieldContext,
  warnA11y
};
