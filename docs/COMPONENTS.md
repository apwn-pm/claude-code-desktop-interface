# UI Component Reference

Complete documentation of all React components in the Claude Code Desktop Interface.

## Component Library Structure

```
components/
├── chat/                   # Chat interface components
│   ├── ChatInterface.tsx
│   ├── ChatMessage.tsx
│   ├── ChatInput.tsx
│   └── SessionSelector.tsx
├── workflow/               # Workflow tab components
│   ├── PromptEditor.tsx
│   ├── PromptEnhancer.tsx
│   ├── PlanPreview.tsx
│   ├── ChainedModeButton.tsx
│   └── PromptHistory.tsx
├── dashboard/              # Dashboard tab components
│   ├── Backlog.tsx
│   ├── TaskCard.tsx
│   ├── LogViewer.tsx
│   ├── LogFilter.tsx
│   └── ExecutionGraph.tsx
├── docs/                   # Documentation reader components
│   ├── DocTree.tsx
│   ├── MarkdownRenderer.tsx
│   ├── FrontmatterToggle.tsx
│   ├── SearchResults.tsx
│   └── ContextualToggles.tsx
├── common/                 # Shared components
│   ├── Sidebar.tsx
│   ├── TabNavigation.tsx
│   ├── ProjectSelector.tsx
│   ├── SessionHistory.tsx
│   ├── StatusBar.tsx
│   ├── ErrorBoundary.tsx
│   ├── OfflineBanner.tsx
│   ├── KeyboardShortcutsHelp.tsx
│   ├── LoadingSpinner.tsx
│   ├── ConfirmDialog.tsx
│   ├── FormError.tsx
│   ├── Skeleton.tsx
│   └── ThemeToggle.tsx
└── ui/                     # Base UI components (shadcn/ui)
    ├── button.tsx
    ├── input.tsx
    ├── textarea.tsx
    ├── card.tsx
    ├── alert.tsx
    ├── alert-dialog.tsx
    └── scroll-area.tsx
```

## Chat Components

### ChatInterface
Main chat display and interaction component.

**Location**: `components/chat/ChatInterface.tsx`

**Props**:
```typescript
interface ChatInterfaceProps {
  sessionId: string;
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  onClearHistory: () => void;
}
```

**Usage**:
```jsx
<ChatInterface
  sessionId={currentSession.id}
  messages={messages}
  isLoading={isStreaming}
  onSendMessage={handleMessage}
  onClearHistory={handleClear}
/>
```

**Features**:
- Displays message history
- Streaming response rendering
- User and assistant message formatting
- Scroll-to-latest behavior
- Loading state indicators

### ChatMessage
Individual message display component.

**Location**: `components/chat/ChatMessage.tsx`

**Props**:
```typescript
interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  isStreaming?: boolean;
}
```

**Usage**:
```jsx
<ChatMessage
  role="assistant"
  content="This is the response..."
  timestamp={new Date()}
  isStreaming={false}
/>
```

**Features**:
- Distinct styling for user/assistant
- Markdown rendering
- Timestamp display
- Code syntax highlighting
- Copy-to-clipboard button

### ChatInput
Text input for chat messages.

**Location**: `components/chat/ChatInput.tsx`

**Props**:
```typescript
interface ChatInputProps {
  onSubmit: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  commands?: SlashCommand[];
}
```

**Usage**:
```jsx
<ChatInput
  onSubmit={handleMessage}
  disabled={isLoading}
  placeholder="Type your message..."
  commands={['/help', '/clear']}
/>
```

**Features**:
- Multi-line text input
- Slash command support
- Character counter
- Submit on Enter (Shift+Enter for newline)
- Auto-growing height

### SessionSelector
Dropdown to select active session.

**Location**: `components/chat/SessionSelector.tsx`

**Props**:
```typescript
interface SessionSelectorProps {
  sessions: Session[];
  currentSession: Session | null;
  onSelectSession: (session: Session) => void;
  onCreateSession: () => void;
}
```

**Usage**:
```jsx
<SessionSelector
  sessions={sessions}
  currentSession={current}
  onSelectSession={setCurrentSession}
  onCreateSession={handleNew}
/>
```

**Features**:
- Session list with scroll
- Create new session button
- Display message counts
- Show last activity time
- Delete session option

## Workflow Components

### PromptEditor
Text editor for prompt input.

**Location**: `components/workflow/PromptEditor.tsx`

**Props**:
```typescript
interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
}
```

**Features**:
- Syntax highlighting
- Line numbers
- Word counter
- Character counter
- Copy/paste support

### PromptEnhancer
Component to enhance prompts using Claude.

**Location**: `components/workflow/PromptEnhancer.tsx`

**Props**:
```typescript
interface PromptEnhancerProps {
  prompt: string;
  onEnhance: (enhanced: string) => void;
  isLoading?: boolean;
}
```

**Features**:
- Real-time enhancement
- Before/after comparison
- Suggested improvements list
- One-click apply
- Show differences highlight

### PlanPreview
Shows execution plan steps.

**Location**: `components/workflow/PlanPreview.tsx`

**Props**:
```typescript
interface PlanPreviewProps {
  steps: PlanStep[];
  currentStep?: number;
  onExecute?: () => void;
}
```

**Features**:
- Step timeline view
- Dependency visualization
- Time estimates
- Step descriptions
- Click to jump to step

### ChainedModeButton
Toggle for chained execution mode.

**Location**: `components/workflow/ChainedModeButton.tsx`

**Props**:
```typescript
interface ChainedModeButtonProps {
  isEnabled: boolean;
  onChange: (enabled: boolean) => void;
}
```

**Features**:
- Toggle switch
- Chained vs. manual execution
- Mode description
- Keyboard shortcut display

### PromptHistory
Shows previous prompts used.

**Location**: `components/workflow/PromptHistory.tsx`

**Props**:
```typescript
interface PromptHistoryProps {
  history: PromptHistoryEntry[];
  onSelect: (prompt: string) => void;
  onDelete?: (id: string) => void;
}
```

**Features**:
- Chronological list
- Search history
- Delete old entries
- Pin favorites
- Copy to prompt editor

## Dashboard Components

### Backlog
List of all tasks.

**Location**: `components/dashboard/Backlog.tsx`

**Props**:
```typescript
interface BacklogProps {
  tasks: Task[];
  selectedTaskId?: string;
  onSelectTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
}
```

**Features**:
- Sortable task list
- Filter by status/priority
- Inline editing
- Bulk operations
- Task count summary

### TaskCard
Individual task display card.

**Location**: `components/dashboard/TaskCard.tsx`

**Props**:
```typescript
interface TaskCardProps {
  task: Task;
  isSelected?: boolean;
  onClick?: () => void;
  onUpdate?: (task: Task) => void;
}
```

**Features**:
- Status indicator
- Priority badge
- Progress bar
- Due date display
- Dependencies list
- Quick actions menu

### LogViewer
Displays streaming logs.

**Location**: `components/dashboard/LogViewer.tsx`

**Props**:
```typescript
interface LogViewerProps {
  sessionId: string;
  logs?: LogEntry[];
  isLive?: boolean;
  maxEntries?: number;
}
```

**Features**:
- Scrollable log view
- Syntax highlighting
- Search/filter
- Export logs
- Auto-scroll to latest
- Timestamp display

### LogFilter
Filter control for logs.

**Location**: `components/dashboard/LogFilter.tsx`

**Props**:
```typescript
interface LogFilterProps {
  onFilterChange: (filters: LogFilters) => void;
  availableLevels: string[];
}
```

**Features**:
- Level filter (DEBUG, INFO, WARN, ERROR)
- Text search
- Date range picker
- Quick presets
- Clear filters button

### ExecutionGraph
Visualization of task dependency graph.

**Location**: `components/dashboard/ExecutionGraph.tsx`

**Props**:
```typescript
interface ExecutionGraphProps {
  tasks: Task[];
  selectedTaskId?: string;
  onSelectTask?: (id: string) => void;
  layout?: 'hierarchical' | 'radial' | 'force';
}
```

**Features**:
- DAG visualization
- Task nodes with colors
- Dependency edges
- Interactive zoom/pan
- Node click/hover details
- Multiple layout options

## Documentation Components

### DocTree
File tree navigation for docs.

**Location**: `components/docs/DocTree.tsx`

**Props**:
```typescript
interface DocTreeProps {
  root: DocNode;
  selectedPath?: string;
  onSelect: (path: string) => void;
  isLoading?: boolean;
}
```

**Features**:
- Collapsible folders
- File icons
- Search box
- Breadcrumb trail
- Quick navigation
- Favorites/bookmarks

### MarkdownRenderer
Renders markdown content.

**Location**: `components/docs/MarkdownRenderer.tsx`

**Props**:
```typescript
interface MarkdownRendererProps {
  content: string;
  basePath?: string;
  onLinkClick?: (href: string) => void;
}
```

**Features**:
- Full markdown support
- Code syntax highlighting
- Tables with scrolling
- Responsive images
- Table of contents
- Link handling

### FrontmatterToggle
Shows/hides metadata in markdown.

**Location**: `components/docs/FrontmatterToggle.tsx`

**Props**:
```typescript
interface FrontmatterToggleProps {
  frontmatter: Record<string, any>;
  isVisible?: boolean;
  onToggle?: (visible: boolean) => void;
}
```

**Features**:
- Toggle frontmatter display
- Format metadata nicely
- Copy metadata button
- Edit mode (if permitted)

### SearchResults
Shows documentation search results.

**Location**: `components/docs/SearchResults.tsx`

**Props**:
```typescript
interface SearchResultsProps {
  results: SearchResult[];
  isLoading?: boolean;
  onSelectResult: (result: SearchResult) => void;
}
```

**Features**:
- Result snippet preview
- Relevance score display
- Result count
- No results message
- Highlighted search terms

### ContextualToggles
Toggles for showing related content.

**Location**: `components/docs/ContextualToggles.tsx`

**Props**:
```typescript
interface ContextualTogglesProps {
  availableSections: string[];
  visibleSections: string[];
  onToggle: (section: string) => void;
}
```

**Features**:
- Toggle related docs
- Toggle examples
- Toggle warnings
- Toggle API refs
- Save preferences

## Common Components

### Sidebar
Main navigation sidebar.

**Location**: `components/common/Sidebar.tsx`

**Props**:
```typescript
interface SidebarProps {
  currentTab: string;
  isCollapsed?: boolean;
  onNavigate: (tab: string) => void;
}
```

**Features**:
- Tab navigation links
- Project selector
- Session history
- Theme toggle
- Collapse/expand

### TabNavigation
Tab selector for main sections.

**Location**: `components/common/TabNavigation.tsx`

**Props**:
```typescript
interface TabNavigationProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tab: string) => void;
}
```

**Features**:
- Tab buttons
- Active indicator
- Icon support
- Keyboard navigation
- Responsive layout

### ProjectSelector
Dropdown for project selection.

**Location**: `components/common/ProjectSelector.tsx`

**Props**:
```typescript
interface ProjectSelectorProps {
  projects: Project[];
  currentProject: Project | null;
  onSelectProject: (project: Project) => void;
}
```

**Features**:
- Project list
- Search projects
- Show recent
- Quick stats
- Keyboard shortcuts

### SessionHistory
Sidebar showing recent sessions.

**Location**: `components/common/SessionHistory.tsx`

**Props**:
```typescript
interface SessionHistoryProps {
  sessions: Session[];
  onSelect: (session: Session) => void;
  maxItems?: number;
}
```

**Features**:
- Chronological list
- Quick access
- Hover preview
- Delete option
- Pin recent

### StatusBar
Bottom status indicator.

**Location**: `components/common/StatusBar.tsx`

**Props**:
```typescript
interface StatusBarProps {
  connectionStatus: 'online' | 'offline';
  apiHealth?: boolean;
  currentUser?: string;
}
```

**Features**:
- Connection indicator
- API status
- User display
- Quick actions
- Time display

### ErrorBoundary
Catches React errors.

**Location**: `components/common/ErrorBoundary.tsx`

**Props**:
```typescript
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error) => void;
}
```

**Features**:
- Error catching
- Fallback UI
- Error logging
- Reset button
- Error details display

### OfflineBanner
Shows when offline.

**Location**: `components/common/OfflineBanner.tsx`

**Features**:
- Network status check
- Offline message
- Retry button
- Auto-dismiss when online

### KeyboardShortcutsHelp
Displays available shortcuts.

**Location**: `components/common/KeyboardShortcutsHelp.tsx`

**Features**:
- Searchable shortcuts list
- Grouped by category
- Platform-specific (Mac/Windows)
- Copy shortcut

### LoadingSpinner
Loading indicator component.

**Location**: `components/common/LoadingSpinner.tsx`

**Props**:
```typescript
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}
```

### ConfirmDialog
Confirmation modal.

**Location**: `components/common/ConfirmDialog.tsx`

**Props**:
```typescript
interface ConfirmDialogProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}
```

### FormError
Validation error display.

**Location**: `components/common/FormError.tsx`

**Props**:
```typescript
interface FormErrorProps {
  error?: string;
  fieldName?: string;
}
```

### Skeleton
Loading skeleton placeholder.

**Location**: `components/common/Skeleton.tsx`

**Props**:
```typescript
interface SkeletonProps {
  width?: string;
  height?: string;
  count?: number;
  circle?: boolean;
}
```

### ThemeToggle
Dark/light mode toggle.

**Location**: `components/common/ThemeToggle.tsx`

**Props**:
```typescript
interface ThemeToggleProps {
  theme: 'light' | 'dark';
  onChange: (theme: 'light' | 'dark') => void;
}
```

**Features**:
- Light/dark toggle
- Save preference
- System preference detection
- Smooth transition

## UI Base Components (shadcn/ui)

These are provided by shadcn/ui and can be used throughout the app:

- **Button**: Primary, secondary, destructive variants
- **Input**: Text input with validation
- **Textarea**: Multi-line text input
- **Card**: Container with border and shadow
- **Alert**: Alert box with variants
- **AlertDialog**: Confirmation dialog
- **ScrollArea**: Scrollable container

## Component Patterns

### Props Drilling Reduction
Use context for deeply nested values:
```jsx
<ProjectProvider>
  <SessionProvider>
    <AppRouter />
  </SessionProvider>
</ProjectProvider>
```

### Composition
Prefer composition over configuration:
```jsx
<Card>
  <CardHeader>Title</CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Actions</CardFooter>
</Card>
```

### Type Safety
All components fully typed with TypeScript:
```typescript
interface ComponentProps {
  required: string;
  optional?: number;
  callback?: (value: string) => void;
}

export const Component: React.FC<ComponentProps> = (props) => {
  // Implementation
};
```

## Styling Guide

- **Framework**: Tailwind CSS
- **Colors**: Custom palette in `tailwind.config.ts`
- **Dark Mode**: Supported via class strategy
- **Spacing**: Consistent scale (4px base unit)
- **Typography**: System font stack

## Accessibility

All components follow WCAG 2.1 AA standards:
- Semantic HTML
- ARIA labels where needed
- Keyboard navigation
- Focus visible states
- Color contrast compliance
