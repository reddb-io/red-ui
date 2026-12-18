//! RedDB Application Kit components for desktop workspaces.

mod application_workspace;
#[cfg(all(test, feature = "test-support"))]
mod collection_tests;
#[cfg(all(test, feature = "test-support"))]
mod frame_tests;
mod sidebar;
mod settings;
pub use settings::{FilterCommand, FilterPlacement, FilterPanel, InspectorPanel, SettingsOverview, SettingsSection, SidebarDock};
mod split_view;
mod toolbar;
mod workspace_tabs;

pub use application_workspace::{
    ApplicationWorkspace, WorkspaceDocuments, WorkspaceFrame, cached_view, cached_view_with,
};
pub use sidebar::{SidebarPanel, SidebarRail, SidebarRailItem};
pub use split_view::SplitView;
pub use toolbar::{Toolbar, ToolbarItem};
pub use workspace_tabs::{WorkspaceTab, WorkspaceTabEvent, WorkspaceTabs};

mod command_palette;
mod commerce;
mod context_menu;
mod primitives;
mod shells;
mod workspace_views;

pub use command_palette::{CommandPalette, OpenCommandPalette};
pub use commerce::{
    CategoryPreview, CheckoutForm, Incentive, OrderHistory, OrderSummary, ProductFeature,
    ProductList, ProductOverview, ProductQuickview, Review, ShoppingCart, StoreNavigation,
};
pub use context_menu::ContextMenu;
pub use primitives::{
    ActionPanel, CardHeading, ErrorBoundary, ListRow, NodeBadge, OutcomeScreen, PageHeading,
    PhaseSummary, Pill, SettingsRow, TelemetryRow, UsageMeter,
};
pub use shells::{
    ApplicationShell, BottomNavigation, Menubar, MultiColumnLayout, NavItem, PageFrame,
    PageFrameLayout, PlaybackControls, ShortcutHelp, SidebarLayout, SidebarNavigation, SpeedDial,
};
pub use workspace_views::{
    ActivityFeed, ActivityItem, ApprovalPrompt, CategoryFilter, ChangeReview, ChatMessage,
    ConfigPicker, ConfigPickerFooterPanel, ConfigPickerItem, ConfigPickerMetric,
    ConfigPickerMetricGroup, ConfigPickerSubOption, Diff, DiffLine, EntityInspector, EntityJourney,
    Filter, PromptComposer, PropertyPanel, TaskCard, TaskList, ToolActivity,
};
