<p align="center">
  <img src="./tasky-banner.png" alt="Tasky 2.0 Banner" width="800" />
</p>

# Tasky 2.0 – AI-Powered Desktop Task Management

Tasky 2.0 is a modern, cross-platform desktop task management application built with Electron, React, and TypeScript. It features a compact animated desktop companion, advanced AI integration, and seamless Model Context Protocol (MCP) support for external AI tools.

## ✨ Features

### 🎯 **Core Task Management**

- **Rich Tasks**: Create tasks with titles, descriptions, due dates, tags, file attachments, and execution paths
- **Smart Dependencies**: Set up task dependencies and execution workflows  
- **Status Tracking**: Monitor task progress with statuses (PENDING, IN_PROGRESS, COMPLETED, NEEDS_REVIEW, ARCHIVED)
- **Analytics Dashboard**: View task completion statistics and productivity insights
- **Batch Operations**: Import/export tasks via JSON, CSV, YAML, and XML formats

### 🤖 **AI Assistant Companion**

- **Compact Desktop Companion**: GSAP-powered avatar with customizable positioning
- **Interactive Behaviors**: Responds to task events with smooth animations
- **Configurable Presence**: Adjustable layer positioning and interaction modes
- **Smart Interaction**: Double-click to open settings and manual dragging support

### 🧠 **AI Integration & Execution**

- **Multi-Agent Support**: Execute tasks using Claude or Gemini CLI agents
- **Smart Terminal Integration**: Automatic working directory resolution and cross-platform terminal support
- **Structured Prompts**: AI agents receive rich context from task details and dependencies
- **Execution Tracking**: Sentinel files and status monitoring for automated completion

### 💬 **Advanced Chat Interface**

- **AI Chat Module**: Built-in chat interface with AI provider support (Google AI, OpenAI-compatible, LM Studio)
- **Context-Aware AI**: Smart task ID resolution and context understanding for seamless interactions
- **MCP Tools Integration**: Direct access to Tasky functions within chat conversations
- **Chat Persistence**: Save and manage chat transcripts with SQLite storage
- **Adaptive Cards**: Rich message formatting and tool result visualization
- **Auto-Confirmation**: Intelligent auto-confirmation for read-only operations
- **Flexible Layout**: Responsive chat interface with sticky input positioning

### 🔗 **Model Context Protocol (MCP)**

- **Internal Integration**: Built-in MCP tools accessible through the chat interface
- **Full CRUD Operations**: Create, read, update, and delete tasks via MCP
- **Real-time Sync**: Bidirectional synchronization between app and external MCP clients
- **External AI Integration**: Compatible with Cursor, Claude Desktop, and other MCP clients
- **Tool Discovery**: Automatic MCP tool registration and documentation

### 🎨 **Modern UI/UX & Theming**

- **Customizable Theme System**: Complete color customization including button text colors
- **Perano Color Theme**: Beautiful purple-blue gradient theme with smooth animations
- **Responsive Design**: Adaptive layouts with Tailwind CSS and Framer Motion
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support
- **Reset to Defaults**: Easy theme reset functionality for quick customization recovery

## 🔨 Build Commands

### Development

```bash
npm run dev              # Start development with hot reload
npm start                # Build and run production application
```

### Building

```bash
npm run build            # Build all components (clean + build:all)
npm run build:all        # Build renderer and electron components
npm run build-renderer   # Build React frontend only
npm run build-electron   # Build Electron main process only
npm run clean            # Clean build directories
```

### Distribution

```bash
npm run dist             # Build distributables for all platforms
npm run dist:win         # Windows installer
npm run dist:mac         # macOS app bundle  
npm run dist:linux       # Linux packages
```

### Database Management

```bash
npm run backup:db        # Create timestamped database backup
```

### MCP Agent

```bash
npm run agent:dev        # Develop MCP agent with watch mode
npm run agent:build      # Build MCP agent for production
```

### Testing & Quality

```bash
npm run lint             # ESLint code quality check
npm run test             # Run test suite
npm run test:watch       # Watch mode testing
```

### Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Framer Motion
- **Desktop**: Electron 29, Better SQLite3
- **AI Integration**: AI SDK v5 (Google AI, OpenAI-compatible), Model Context Protocol (MCP)
- **Build Tools**: Vite, ESBuild, Electron Builder
- **Animation**: GSAP (desktop companion), Framer Motion (UI)
- **Testing**: Vitest, Happy DOM, Testing Library
- **Theme**: Custom Perano color palette with comprehensive theming system and dark mode support
- **Database**: SQLite3 with WAL mode for concurrent access and data integrity

## 🎨 Color Palette

Tasky 2.0 uses a beautiful Perano-inspired color scheme:

```css
--color-perano-50: #eef3ff;   /* Lightest blue */
--color-perano-100: #e0e8ff;  /* Very light blue */
--color-perano-200: #bdccfd;  /* Light blue */
--color-perano-300: #a6b8fb;  /* Soft blue */
--color-perano-400: #8291f7;  /* Medium blue */
--color-perano-500: #656def;  /* Primary blue */
--color-perano-600: #4c48e3;  /* Strong blue */
--color-perano-700: #403ac8;  /* Deep blue */
--color-perano-800: #3431a2;  /* Very deep blue */
--color-perano-900: #2f2f80;  /* Dark blue */
--color-perano-950: #1d1c4a;  /* Darkest blue */
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript strict mode
- Use ESLint configuration for code quality
- Write tests for new features
- Update documentation for API changes
- Ensure cross-platform compatibility

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🛠 Troubleshooting & Tips

### Common Issues

**Chat Interface Not Working**

- Ensure your AI provider is properly configured in Settings
- Check that API keys are valid and have sufficient quota

**MCP Integration Issues**

- Verify that `TASKY_DB_PATH` is consistent between the app and MCP agent
- Ensure the MCP agent is built with `npm run agent:build`
- Check that the main Tasky application is running for task execution

**Database Issues**

- Use `npm run backup:db` to create backups before major operations
- Database files are located in the `data/` directory by default

### Performance Tips

- Use WAL journal mode for better concurrent database access
- Use task dependencies to organize complex workflows

### Development Tips

- Use `npm run dev` for development
- Run `npm run lint` before committing changes
- Database schema changes require rebuilding the MCP agent

## 🙏 Acknowledgments

- Electron team for the excellent desktop framework
- Anthropic and Google for AI integration capabilities
- Model Context Protocol for seamless AI tool integration
- Open source community for the amazing libraries and tools

---

**Built with ❤️ using Electron, React, and TypeScript**
