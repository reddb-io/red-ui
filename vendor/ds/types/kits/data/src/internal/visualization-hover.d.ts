export interface VisualizationHoverContext {
    readonly hoveredId: () => string | null;
    enter(id: string, label: string, event: PointerEvent): void;
    move(event: PointerEvent): void;
    leave(id: string): void;
}
export declare function setVisualizationHover(ctx: VisualizationHoverContext): void;
export declare function getVisualizationHover(): VisualizationHoverContext | undefined;
