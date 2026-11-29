export { default as ListRow } from "./primitives/ListRow.svelte";
export { default as NavItem } from "./primitives/NavItem.svelte";
export { default as NodeBadge } from "./primitives/NodeBadge.svelte";
export { default as Pill } from "./primitives/Pill.svelte";
export { default as SplitView } from "./primitives/SplitView.svelte";
export { default as Diff } from "./composites/Diff.svelte";
export { default as CommandPalette } from "./composites/CommandPalette.svelte";
export { default as BottomNavigation } from "./composites/BottomNavigation.svelte";
export { default as ActionPanel } from "./composites/ActionPanel.svelte";
export { default as ActivityFeed } from "./composites/ActivityFeed.svelte";
export { default as ApplicationShell } from "./composites/ApplicationShell.svelte";
export { default as CardHeading } from "./composites/CardHeading.svelte";
export { default as CategoryFilter } from "./composites/CategoryFilter.svelte";
export { default as CategoryPreview } from "./composites/CategoryPreview.svelte";
export { default as ChatMessage } from "./composites/ChatMessage.svelte";
export { default as Filter } from "./composites/Filter.svelte";
export { default as Incentive } from "./composites/Incentive.svelte";
export { default as MultiColumnLayout } from "./composites/MultiColumnLayout.svelte";
export { default as ContextMenu } from "./composites/ContextMenu.svelte";
export { default as Menubar } from "./composites/Menubar.svelte";
export { default as CheckoutForm } from "./composites/CheckoutForm.svelte";
export { default as OrderHistory } from "./composites/OrderHistory.svelte";
export { default as OrderSummary } from "./composites/OrderSummary.svelte";
export { default as ShoppingCart } from "./composites/ShoppingCart.svelte";
export { default as SidebarNavigation } from "./composites/SidebarNavigation.svelte";
export { default as SidebarPanel } from "./composites/SidebarPanel.svelte";
export { sidebarPanel } from "./composites/sidebar-panel.variants";
export { default as SidebarRail } from "./composites/SidebarRail.svelte";
export { default as StoreNavigation } from "./composites/StoreNavigation.svelte";
export { default as PageHeading } from "./composites/PageHeading.svelte";
export { default as Review } from "./composites/Review.svelte";
export { default as ProductFeature } from "./composites/ProductFeature.svelte";
export { default as ProductList } from "./composites/ProductList.svelte";
export { default as ProductOverview } from "./composites/ProductOverview.svelte";
export { default as ProductQuickview } from "./composites/ProductQuickview.svelte";
export { default as SidebarLayout } from "./composites/SidebarLayout.svelte";
export { default as SpeedDial } from "./composites/SpeedDial.svelte";
export { default as TaskList } from "./composites/TaskList.svelte";
export { taskList, type TaskListVariants, } from "./composites/task-list.variants";
export { TASK_STATES, TASK_STATE_LABELS, TASK_STATE_TONES, type TaskState, type TaskListItem, } from "./composites/task-list.behavior";
export { default as Toolbar } from "./composites/Toolbar.svelte";
export { listRow, LIST_ROW_SIZES, type ListRowSize, DEPRECATED_LIST_ROW_DENSITIES, LIST_ROW_DENSITIES, type ListRowDensity, } from "./primitives/list-row.variants";
export { navItem } from "./primitives/nav-item.variants";
export { nodeBadge, NODE_STATUSES, NODE_STATUS_TONES, type NodeStatus, } from "./primitives/node-badge.variants";
export { pill, pillDismiss, PILL_SIZES, PILL_TONES, PILL_VARIANTS, DEPRECATED_PILL_VARIANTS, type DeprecatedPillVariant, type PillSize, type PillTone, type PillVariant, } from "./primitives/pill.variants";
export { splitView } from "./primitives/split-view.variants";
export { bottomNavigation, type BottomNavigationVariants, } from "./composites/bottom-navigation.variants";
export { actionPanel, type ActionPanelVariants, } from "./composites/action-panel.variants";
export { activityFeed, type ActivityFeedVariants, } from "./composites/activity-feed.variants";
export type { ActivityFeedItem } from "./composites/ActivityFeed.svelte";
export type { DiffRow } from "./composites/Diff.svelte";
export { diff, DIFF_MODES, type DiffChangeKind, type DiffMode, type DiffVariants, } from "./composites/diff.variants";
export { cardHeading, type CardHeadingVariants, } from "./composites/card-heading.variants";
export { categoryFilter, type CategoryFilterOption, type CategoryFilterVariants, } from "./composites/category-filter.variants";
export { categoryPreview, type CategoryPreviewVariants, } from "./composites/category-preview.variants";
export { chatMessage, type ChatMessageVariants, } from "./composites/chat-message.variants";
export { checkoutForm, type CheckoutField, type CheckoutFormVariants, type CheckoutSection, } from "./composites/checkout-form.variants";
export { DEFAULT_ORDER_HISTORY_LABELS, orderHistory, type OrderHistoryEntry, type OrderHistoryLabels, type OrderHistoryVariants, } from "./composites/order-history.variants";
export { orderSummary, type OrderSummaryLine, type OrderSummaryVariants, } from "./composites/order-summary.variants";
export { shoppingCart, type ShoppingCartItem, type ShoppingCartVariants, } from "./composites/shopping-cart.variants";
export { filter, type FilterOption, type FilterVariants, } from "./composites/filter.variants";
export { incentive, type IncentiveVariants, } from "./composites/incentive.variants";
export { pageHeading, type PageHeadingVariants, } from "./composites/page-heading.variants";
export { review, type ReviewVariants } from "./composites/review.variants";
export { productFeature, PRODUCT_FEATURE_MEDIA_SIDES, type ProductFeatureMediaSide, type ProductFeatureVariants, } from "./composites/product-feature.variants";
export { productList, type ProductListVariants, } from "./composites/product-list.variants";
export { productOverview, type ProductOverviewVariants, } from "./composites/product-overview.variants";
export { productQuickview, type ProductQuickviewVariants, } from "./composites/product-quickview.variants";
export { commandPalette, type CommandPaletteVariants, } from "./composites/command-palette.variants";
export { contextMenu, type ContextMenuSize, type ContextMenuVariants, } from "./composites/context-menu.variants";
export { menubar, type MenubarSize, type MenubarVariants, } from "./composites/menubar.variants";
export { speedDial, type SpeedDialSize, type SpeedDialVariants, } from "./composites/speed-dial.variants";
export { toolbar, type ToolbarSize, type ToolbarVariants, } from "./composites/toolbar.variants";
export { sidebarNavigation, type SidebarNavigationVariants, } from "./composites/sidebar-navigation.variants";
export { sidebarRail, type SidebarRailVariants, } from "./composites/sidebar-rail.variants";
export type { SidebarRailItem } from "./composites/SidebarRail.svelte";
export { storeNavigation, type StoreNavigationVariants, } from "./composites/store-navigation.variants";
export type { ApplicationNavigationItem, PrimaryNavigationItem, NavigationMarkers, NavigationStatus, } from "./composites/navigation.behavior";
export { applicationShell, type ApplicationShellVariants, } from "./composites/application-shell.variants";
export { shellBrandRegion, type ShellBrandComposition, type ShellBrandRegion, } from "./composites/application-shell.behavior";
export { multiColumnLayout, type MultiColumnCount, type MultiColumnLayoutVariants, } from "./composites/multi-column-layout.variants";
export { sidebarLayout, SIDEBAR_SIDES, type SidebarLayoutVariants, type SidebarSide, } from "./composites/sidebar-layout.variants";
export { clampFraction, fractionAt, fractionForKey, percentOf, separatorOrientation, SPLIT_BOUNDS, SPLIT_ORIENTATIONS, SPLIT_STEP, type SplitBounds, type SplitOrientation, } from "./primitives/split-view.behavior";
export { type ContextMenuEntry, type MenubarMenu, type SpeedDialAction, type ToolbarItem, } from "./composites/command-surfaces.behavior";
export { type CommandPaletteCommand } from "./composites/command-palette.behavior";
export { type ProductListItem } from "./composites/product-list.behavior";
/**
 * Every Primitive this Kit ships, by component name.
 *
 * Declared rather than discovered, because a consumer reads this list out of
 * vendored source with no bundler glob to run — and pinned against the files
 * on disk by `test/taxonomy.test.ts`, so it cannot quietly fall behind. The
 * showcase renders one route per entry.
 */
export declare const PRIMITIVES: readonly ["ListRow", "NavItem", "NodeBadge", "Pill", "SplitView"];
export type PrimitiveName = (typeof PRIMITIVES)[number];
/**
 * Every Composite this Kit ships, by component name — the same catalogue in
 * the Taxonomy's other half, kept for the same reason.
 */
export declare const COMPOSITES: readonly ["ApplicationWorkspace", "OutcomeScreen", "WorkspaceTabs", "ChangeReview", "ErrorBoundary", "ShortcutHelp", "EntityInspector", "EntityJourney", "SettingsRow", "TaskCard", "TelemetryRow", "PropertyPanel", "PhaseSummary", "PlaybackControls", "ActionPanel", "ActivityFeed", "ApplicationShell", "BottomNavigation", "CardHeading", "CategoryFilter", "CategoryPreview", "ChatMessage", "CheckoutForm", "CommandPalette", "ContextMenu", "Diff", "Filter", "Incentive", "Menubar", "MultiColumnLayout", "OrderHistory", "OrderSummary", "PageHeading", "Review", "ProductFeature", "ProductList", "ProductOverview", "ProductQuickview", "SidebarLayout", "SidebarNavigation", "SidebarPanel", "SidebarRail", "ShoppingCart", "SpeedDial", "StoreNavigation", "TaskList", "Toolbar"];
export type CompositeName = (typeof COMPOSITES)[number];
/** Every component the Kit ships, of either kind. */
export declare const COMPONENTS: readonly ["ListRow", "NavItem", "NodeBadge", "Pill", "SplitView", "ApplicationWorkspace", "OutcomeScreen", "WorkspaceTabs", "ChangeReview", "ErrorBoundary", "ShortcutHelp", "EntityInspector", "EntityJourney", "SettingsRow", "TaskCard", "TelemetryRow", "PropertyPanel", "PhaseSummary", "PlaybackControls", "ActionPanel", "ActivityFeed", "ApplicationShell", "BottomNavigation", "CardHeading", "CategoryFilter", "CategoryPreview", "ChatMessage", "CheckoutForm", "CommandPalette", "ContextMenu", "Diff", "Filter", "Incentive", "Menubar", "MultiColumnLayout", "OrderHistory", "OrderSummary", "PageHeading", "Review", "ProductFeature", "ProductList", "ProductOverview", "ProductQuickview", "SidebarLayout", "SidebarNavigation", "SidebarPanel", "SidebarRail", "ShoppingCart", "SpeedDial", "StoreNavigation", "TaskList", "Toolbar"];
export type ComponentName = PrimitiveName | CompositeName;
/**
 * The purpose of every application component, carried by this Kit's own
 * catalogue. Existing daisyUI sections are retained; Tailwind Plus and Bits UI
 * capabilities use the same shared purpose vocabulary.
 */
export declare const COMPONENT_PURPOSES: {
    readonly ApplicationWorkspace: "Layout";
    readonly OutcomeScreen: "Feedback";
    readonly WorkspaceTabs: "Navigation";
    readonly ChangeReview: "Data display";
    readonly ErrorBoundary: "Feedback";
    readonly ShortcutHelp: "Navigation";
    readonly EntityInspector: "Data display";
    readonly EntityJourney: "Data display";
    readonly SettingsRow: "Data input";
    readonly TaskCard: "Data display";
    readonly TelemetryRow: "Data display";
    readonly PropertyPanel: "Data display";
    readonly PhaseSummary: "Data display";
    readonly PlaybackControls: "Actions";
    readonly ListRow: "Data display";
    readonly NavItem: "Navigation";
    readonly NodeBadge: "Data display";
    readonly Pill: "Data display";
    readonly SplitView: "Layout";
    readonly ActionPanel: "Actions";
    readonly ActivityFeed: "Data display";
    readonly ApplicationShell: "Layout";
    readonly BottomNavigation: "Navigation";
    readonly CardHeading: "Data display";
    readonly CategoryFilter: "Data input";
    readonly CategoryPreview: "Navigation";
    readonly ChatMessage: "Data display";
    readonly CheckoutForm: "Data input";
    readonly CommandPalette: "Navigation";
    readonly ContextMenu: "Actions";
    readonly Diff: "Data display";
    readonly Filter: "Data input";
    readonly Incentive: "Data display";
    readonly Menubar: "Actions";
    readonly MultiColumnLayout: "Layout";
    readonly OrderHistory: "Data display";
    readonly OrderSummary: "Data display";
    readonly PageHeading: "Data display";
    readonly Review: "Data display";
    readonly ProductFeature: "Data display";
    readonly ProductList: "Data display";
    readonly ProductOverview: "Data display";
    readonly ProductQuickview: "Data display";
    readonly SidebarLayout: "Layout";
    readonly SidebarNavigation: "Navigation";
    readonly SidebarPanel: "Navigation";
    readonly SidebarRail: "Navigation";
    readonly ShoppingCart: "Data input";
    readonly SpeedDial: "Actions";
    readonly StoreNavigation: "Navigation";
    readonly TaskList: "Data display";
    readonly Toolbar: "Actions";
};
export type { BottomNavigationItem } from "./composites/BottomNavigation.svelte";
export { default as TaskCard } from "./composites/TaskCard.svelte";
export { default as TelemetryRow } from "./composites/TelemetryRow.svelte";
export { default as PropertyPanel } from "./composites/PropertyPanel.svelte";
export { default as PhaseSummary } from "./composites/PhaseSummary.svelte";
export { default as PlaybackControls } from "./composites/PlaybackControls.svelte";
export type { PropertyItem, PhaseGate } from "./core/operational";
export { default as SettingsRow } from "./composites/SettingsRow.svelte";
export { default as EntityInspector } from "./composites/EntityInspector.svelte";
export type { InspectorEntity } from "./core/entity-inspector";
export { default as EntityJourney } from "./composites/EntityJourney.svelte";
export type { JourneyStage, JourneyState } from "./core/entity-journey";
export { default as ApplicationWorkspace } from "./composites/ApplicationWorkspace.svelte";
export { default as WorkspaceTabs } from "./composites/WorkspaceTabs.svelte";
export { default as ChangeReview } from "./composites/ChangeReview.svelte";
export { default as ErrorBoundary } from "./composites/ErrorBoundary.svelte";
export { default as ShortcutHelp } from "./composites/ShortcutHelp.svelte";
export type { WorkspaceTab } from "./core/workspace-tabs";
export type { ReviewChange, ReviewState } from "./core/change-review";
export type { ShortcutGroup, ShortcutCommand } from "./core/shortcut-help";
export type { SidebarRailSizing } from "./core/contracts/sidebarrail";
export { createWorkspaceSession, type WorkspaceSession } from "./core/workspace-session";
export { default as OutcomeScreen } from "./composites/OutcomeScreen.svelte";
export { outcomeScreen } from "./outcome-screen.variants";
