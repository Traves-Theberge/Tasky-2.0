# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased] - 2026-02-05

### ✨ Added

- **Manual Window Dragging**: Implemented a JS-based dragging system for the Assistant window to work around Electron's `-webkit-app-region: drag` event blocking.
- **Settings Access**: Added double-click functionality to the Assistant avatar to quickly open the settings menu.
- **Hyprland Transparency**: Added support for Wayland/Hyprland transparency and proper window rules on Linux.

### 🧹 Removed

- **Reminders System**: Removed the entire recurring reminder system, including the SQLite storage for reminders and the `scheduler.ts` logic.
- **Pomodoro Timer**: Removed the Pomodoro timer module and related UI components.
- **Notification System**: Removed the custom bubble notification system and the `notification-utility.ts`.
- **Obsolete Settings**: Removed notification color, text color, and font selection from the Theme Customization settings.
- **Startup Message**: Removed the "Hello" startup speak message from the Assistant.

### 🔧 Fixed

- **Assistant Event Capture**: Fixed an issue where the Assistant would block mouse events due to CSS draggable regions.
- **Layout Consistency**: Constrained the width of the Location/Time selection header to a maximum of `5xl` to better align with the main application layout.
- **Assistant Window Resizing**: Fixed and cleaned up the Assistant window sizing logic, setting it to a compact 115x110px.
- **OpenRouter Integration**: Switched to the official `@openrouter/ai-sdk-provider` to resolve chat interface communication issues.
- **MCP Tool Optimization**: Purged stale reminder-related tools and cleaned up the tool dispatcher and system prompt.
- **UI Refinement**: Fixed the width of the timezone selection container and refined the `SettingItem` layout for better alignment.
- **Documentation**: Cleaned up duplication and stale information in `README.md`.

### 🎨 UI/UX

- Improved the Theme Customization section by removing unused notification-related fields.
- Polished the desktop companion's interaction model for a more compact experience.

## [1.0.0] - 2025-08-07

- Initial release of Tasky 2.0.
