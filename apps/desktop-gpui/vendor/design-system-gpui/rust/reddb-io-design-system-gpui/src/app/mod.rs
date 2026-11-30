//! RedDB Application Kit components for desktop workspaces.

mod application_workspace;
mod roving;
mod sidebar;
mod split_view;
mod toolbar;
mod workspace_tabs;

pub use application_workspace::{ApplicationWorkspace, WorkspaceDocuments, WorkspaceFrame};
pub use sidebar::{SidebarPanel, SidebarRail, SidebarRailItem};
pub use split_view::SplitView;
pub use toolbar::{Toolbar, ToolbarItem};
pub use workspace_tabs::{WorkspaceTab, WorkspaceTabEvent, WorkspaceTabs};
