# Accessibility Standards & Guidelines

## Overview

The Claude Code Desktop Interface is committed to being accessible to all users, including those with disabilities. This document outlines our accessibility standards, implementation practices, and guidelines for future development.

**Target Compliance**: WCAG 2.1 Level AA

## Accessibility Standards

### WCAG 2.1 Principles

All accessibility efforts follow the four core WCAG 2.1 principles:

1. **Perceivable**: Information and UI components must be perceivable to users
2. **Operable**: Users must be able to navigate and use all functionality
3. **Understandable**: Information and UI operation must be understandable
4. **Robust**: Content must be robust enough for interpretation by various technologies

## Current Accessibility Status

### Global Implementations

✅ **Color & Contrast**
- Semantic color system using oklch color space
- Sufficient contrast ratios (WCAG AA: 4.5:1 for normal text, 3:1 for large text)
- Dark mode support with automatic theme switching
- No information conveyed by color alone

✅ **Semantic HTML**
- Proper heading hierarchy (h1, h2, h3)
- Semantic elements: `<nav>`, `<main>`, `<article>`, `<footer>`
- List elements for grouped content
- Form labels properly associated with inputs

✅ **Error Boundary**
- Global ErrorBoundary component catches and displays errors gracefully
- Users can recover from errors with "Try Again" or "Reload Page" buttons
- Error messages are clear and actionable

✅ **Responsive Design**
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Sidebar hidden on mobile, visible on tablet and above
- Touch-friendly interface (minimum 44x44px tap targets)

### Component-Level Accessibility

#### Navigation

```typescript
// Semantic navigation structure
<nav role="navigation" aria-label="Main navigation">
  <a href="/" aria-current={isActive ? "page" : undefined}>
    Home
  </a>
</nav>
```

**Guidelines**:
- Use `<nav>` for main navigation areas
- Use `aria-label` to differentiate multiple navigation regions
- Use `aria-current="page"` on current page link
- Ensure keyboard navigation works (Tab, Enter, Arrow keys)

#### Forms

```typescript
// Accessible form input
<div>
  <label htmlFor="search">Search documents</label>
  <input
    id="search"
    type="text"
    aria-describedby="search-help"
    placeholder="Enter search term"
  />
  <small id="search-help">Search across all markdown files</small>
</div>
```

**Guidelines**:
- Always use `<label>` with proper `for` attribute
- Provide `aria-describedby` for help text
- Use `aria-label` for icon-only buttons
- Validate form inputs and provide clear error messages

#### Buttons & Links

```typescript
// Accessible button
<button
  type="button"
  onClick={handleDelete}
  aria-label="Delete project"
  disabled={isDeleting}
>
  {isDeleting ? "Deleting..." : "Delete"}
</button>

// Accessible link
<a href="/projects" aria-current={isSelected ? "page" : undefined}>
  Projects
</a>
```

**Guidelines**:
- Use semantic `<button>` for actions, `<a>` for navigation
- Provide descriptive labels for all interactive elements
- Use `disabled` attribute instead of visual styling alone
- Ensure adequate visual focus indicators

#### Modals & Dialogs

```typescript
// Accessible modal with focus trap
<div
  role="dialog"
  aria-labelledby="dialog-title"
  aria-modal="true"
>
  <h2 id="dialog-title">Confirm Action</h2>
  <p>Are you sure you want to delete this item?</p>
  <button onClick={confirm} autoFocus>
    Confirm
  </button>
  <button onClick={cancel}>Cancel</button>
</div>
```

**Guidelines**:
- Use `role="dialog"` and `aria-modal="true"`
- Provide `aria-labelledby` for dialog title
- Trap focus within modal (Tab stays within modal)
- Auto-focus first button for quick confirmation

### Current Implementation

#### Error Boundary Component

Located in `frontend/components/common/ErrorBoundary.tsx`:

```typescript
export class ErrorBoundary extends React.Component<Props, State> {
  render(): ReactElement {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="max-w-md p-8 bg-card rounded-lg shadow-lg">
            <h2 className="text-lg font-semibold">
              Something went wrong
            </h2>
            <p className="text-sm">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <button onClick={this.handleReset}>
              Try again
            </button>
            <button onClick={() => window.location.reload()}>
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children as ReactElement;
  }
}
```

**Accessibility Features**:
- Readable error messages (not technical jargon)
- Multiple recovery options (Try Again, Reload)
- Semantic heading hierarchy
- Clear visual layout

#### Layout Responsiveness

Frontend layout (`frontend/app/(main)/layout.tsx`):

```typescript
<div className="flex h-screen">
  {/* Sidebar - hidden on mobile, visible on tablet+ */}
  <aside className="hidden md:flex w-64 border-r">
    {/* Navigation */}
  </aside>

  {/* Main content */}
  <main className="flex-1 overflow-y-auto overflow-x-hidden">
    {children}
  </main>
</div>
```

**Accessibility Features**:
- Proper semantic structure with `<main>`
- Hidden content with `hidden` class (removed from accessibility tree on small screens)
- Sufficient whitespace for reading comprehension
- Scrollable main content area

## Accessibility Testing

### Automated Testing Tools

#### axe DevTools
- Chrome/Firefox browser extension
- Real-time accessibility checking
- Provides violations, warnings, and passes

**Usage**:
1. Install axe DevTools extension
2. Open DevTools
3. Run axe scan
4. Review violations and warnings
5. Fix issues before committing

#### Lighthouse
- Built into Chrome DevTools
- Audits accessibility, performance, SEO, etc.

**Usage**:
1. Open DevTools
2. Go to Lighthouse tab
3. Run audit
4. Review accessibility score (target: 90+)

#### WAVE (WebAIM)
- Browser extension
- Visual feedback for accessibility issues
- Useful for quick checks

### Manual Testing Checklist

- [ ] Test keyboard navigation (Tab, Shift+Tab, Enter, Space, Arrows)
- [ ] Test focus indicators (visible throughout the application)
- [ ] Test screen reader (NVDA, JAWS on Windows; VoiceOver on Mac/iOS)
- [ ] Test color contrast (use contrast checkers)
- [ ] Test zoom functionality (page should remain usable at 200%)
- [ ] Test mobile viewport (responsiveness)
- [ ] Test text scaling (text should reflow without truncation)
- [ ] Test link purposes (clear, descriptive link text)
- [ ] Test form navigation (proper labels, error messages)
- [ ] Test multimedia (captions, audio descriptions)

### Screen Reader Testing

**VoiceOver (Mac/iOS)**:
```bash
# Enable VoiceOver
Cmd + Fn + F5

# Common VoiceOver keys
VO + U  # Open rotor
VO + ↓  # Next item
VO + ↑  # Previous item
VO + Space  # Activate element
```

**NVDA (Windows)**:
- Download free from [nvaccess.org](https://www.nvaccess.org/)
- Insert key is typically the modifier key
- Can read page structure and navigate by headings/links

### Testing Script

Run these commands to verify accessibility:

```bash
# Build the application
npm run build

# Start development server
npm run dev

# Manual testing
# 1. Open http://localhost:3000 in browser
# 2. Install axe DevTools extension
# 3. Run accessibility audit
# 4. Review and fix any violations
```

## Accessible Components Library

### Example: Button Component

```typescript
interface ButtonProps {
  onClick: () => void;
  ariaLabel?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

export function Button({
  onClick,
  ariaLabel,
  disabled = false,
  children
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      className="px-4 py-2 rounded bg-primary hover:bg-primary/90 disabled:opacity-50"
    >
      {children}
    </button>
  );
}
```

### Example: Accessible Link

```typescript
interface LinkProps {
  href: string;
  ariaLabel?: string;
  ariaIsCurrent?: boolean;
  children: React.ReactNode;
}

export function Link({
  href,
  ariaLabel,
  ariaIsCurrent,
  children
}: LinkProps) {
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      aria-current={ariaIsCurrent ? "page" : undefined}
      className="text-blue-600 hover:underline focus:outline-2"
    >
      {children}
    </a>
  );
}
```

### Example: Accessible Select

```typescript
interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  label?: string;
  helpText?: string;
}

export function Select({
  value,
  onChange,
  options,
  label,
  helpText
}: SelectProps) {
  const id = useId();
  const helpId = helpText ? `${id}-help` : undefined;

  return (
    <div>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium mb-2">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={helpId}
        className="w-full px-3 py-2 border rounded"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {helpText && (
        <small id={helpId} className="text-gray-600 mt-1">
          {helpText}
        </small>
      )}
    </div>
  );
}
```

## Common Accessibility Issues & Fixes

### Issue 1: Missing Alt Text on Images

❌ **Bad**:
```typescript
<img src="logo.png" />
```

✅ **Good**:
```typescript
<img src="logo.png" alt="Company logo" />
```

### Issue 2: Keyboard Navigation Not Working

❌ **Bad**:
```typescript
<div onClick={handleClick} className="cursor-pointer">
  Click me
</div>
```

✅ **Good**:
```typescript
<button onClick={handleClick}>
  Click me
</button>
```

### Issue 3: Color-Only Information

❌ **Bad**:
```typescript
<div className="text-red-600">Error occurred</div>
```

✅ **Good**:
```typescript
<div className="text-red-600" role="alert">
  ❌ Error occurred
</div>
```

### Issue 4: No Focus Indicator

❌ **Bad**:
```typescript
<a href="/page" className="text-blue-600">
  Link
</a>
```

✅ **Good**:
```typescript
<a href="/page" className="text-blue-600 focus:outline-2 focus:outline-blue-600">
  Link
</a>
```

### Issue 5: Form Input Without Label

❌ **Bad**:
```typescript
<input type="text" placeholder="Email" />
```

✅ **Good**:
```typescript
<label htmlFor="email">Email</label>
<input type="text" id="email" placeholder="user@example.com" />
```

## Guidelines for Developers

### DO ✅

- ✅ Use semantic HTML (`<button>`, `<a>`, `<form>`, `<nav>`, etc.)
- ✅ Include descriptive labels for all form inputs
- ✅ Provide `aria-label` for icon-only buttons
- ✅ Test keyboard navigation (Tab, Enter, Arrows, Escape)
- ✅ Ensure focus indicators are visible
- ✅ Use heading hierarchy properly (h1 > h2 > h3)
- ✅ Test with axe DevTools regularly
- ✅ Include alt text for meaningful images
- ✅ Use color + icons/text for important information
- ✅ Provide sufficient color contrast

### DON'T ❌

- ❌ Use `<div>` or `<span>` for interactive elements
- ❌ Remove focus outlines in CSS
- ❌ Use color alone to convey information
- ❌ Skip form labels ("just use placeholders")
- ❌ Use `onclick` instead of proper event handlers
- ❌ Create custom controls without ARIA roles
- ❌ Disable zoom functionality
- ❌ Use autoplay for audio/video
- ❌ Use flashing content (can trigger seizures)
- ❌ Forget about mobile/screen reader users

## Resources

### Official Standards
- [W3C WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM Articles](https://webaim.org/)

### Tools
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE Browser Extension](https://wave.webaim.org/extension/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [NVDA Screen Reader](https://www.nvaccess.org/)
- [Contrast Checker](https://webaim.org/resources/contrastchecker/)

### Learning
- [The A11Y Checklist](https://www.a11yproject.com/checklist/)
- [Accessible Web Development Course](https://frontendmasters.com/courses/accessibility/)
- [HTML Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)

## Accessibility Score Target

- **Axe DevTools**: 0 violations
- **Lighthouse**: 90+ accessibility score
- **WCAG 2.1 Compliance**: Level AA across all pages

## Questions?

Contact the accessibility team or open an issue in the repository.
