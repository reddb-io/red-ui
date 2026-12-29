/** The messages a field draws under its control. */
export type FieldMessage = "help" | "error";
/**
 * Tells which of a field's messages arrive, for `data-message-arriving` (the
 * Tokens Layer brings each out from under the control, and shakes the control
 * beside an arriving error at expressive and playful). A message arrives only
 * once its field was drawn without it: one shown on first render, on hydration
 * or when a view is restored is simply there.
 */
export declare class MessageArrivals {
    #private;
    /** Reads the messages drawn now. Reading the same ones twice gives the same answer. */
    update(messages: Partial<Record<FieldMessage, unknown>>): Partial<Record<FieldMessage, FieldMessage>>;
}
