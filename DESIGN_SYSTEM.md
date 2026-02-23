# BusHub Design System

## Overview
BusHub follows a modern, clean design inspired by RedBus with light backgrounds, clear typography, and intuitive interactions.

---

## Color Palette

### Primary Colors
- **Brand Orange**: `#F97316` (orange-500) - Used for CTAs, highlights, brand elements
- **Brand Blue**: `#2563EB` (blue-600) - Used for links, accents
- **White**: `#FFFFFF` - Backgrounds, cards

### Semantic Colors
- **Success**: `#16A34A` (green-500) - Confirmations, positive states
- **Error**: `#DC2626` (red-600) - Errors, deletions, warnings
- **Warning**: `#CA8A04` (amber-600) - Cautions, alerts
- **Neutral Grays**: `gray-50` to `gray-900` - Text, borders, backgrounds

### Status Badges
- **Available/Success**: Green (`bg-green-50`, `text-green-700`)
- **Booked/Error**: Red (`bg-red-50`, `text-red-700`)
- **Selected**: Blue/Orange with highlighting

---

## Typography

### Font Family
- **Primary**: Inter (system fallback: -apple-system, BlinkMacSystemFont, sans-serif)
- **Line Height**: 1.5 (normal text), 1.25 (headings)

### Typographic Scale
- **Display (H1)**: 48px (sm: 56px), font-bold
- **Heading 2**: 32px, font-bold
- **Heading 3**: 24px, font-bold
- **Heading 4**: 20px, font-semibold
- **Body Large**: 18px, regular/medium
- **Body**: 16px, regular/medium
- **Body Small**: 14px, regular
- **Label**: 13px, medium/semibold
- **Caption**: 12px, regular/medium

---

## Spacing Scale

Using Tailwind's spacing scale (multiples of 4px):
- `px-4` (16px) - Standard padding for inputs, buttons
- `px-6` (24px) - Card padding
- `px-8` (32px) - Large section padding
- `gap-4` (16px) - Component gap
- `gap-6` (24px) - Section spacing
- `py-8` (32px) - Vertical padding
- `py-12` (48px) - Large vertical padding
- `py-20` (80px) - Hero sections

---

## Components

### Buttons

#### Primary CTA (Orange)
```tsx
className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 active:scale-95"
```
- **States**: Default, Hover (darker), Active (scale down 95%)
- **Used for**: Main actions (Search, Book, Pay)

#### Secondary (Border)
```tsx
className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-900 hover:bg-gray-50"
```
- **Used for**: Secondary actions (Cancel, Modify Search)

### Cards

#### Standard Card (White)
```tsx
className="rounded-2xl border border-gray-200 bg-white shadow-md hover:shadow-xl"
```
- **Padding**: `p-6` (24px)
- **Border Radius**: `rounded-2xl` (16px)
- **Shadow**: `shadow-md` default, `shadow-xl` on hover
- **Used for**: Bus cards, result items

### Inputs

#### Text Input
```tsx
className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
```
- **Focus State**: Blue border + soft blue ring
- **Padding**: `py-3` (12px vertical)
- **Used for**: Search fields, forms

### Layouts

#### Two-Column with Sidebar
- **Desktop**: 4-column grid - Sidebar (1 col) + Content (3 cols)
- **Mobile**: Single column stacked
- **Gap**: `gap-6` (24px)
- **Sticky Sidebar**: `sticky top-6`

---

## Common Patterns

### Search Results Page
- **Header**: Large title + modify search button
- **Sidebar Filters**: Sticky, light gray background
  - Price range slider
  - Bus type selector
  - Departure time filter
- **Main Content**: Grid of bus cards
- **Mobile**: Single column, collapsible filters

### Bus Card Layout
```
┌─────────────────────────────────┐
│ Operator | Type Badge | Price   │
├─────────────────────────────────┤
│ 10:30  ──── 4h 15m ───  14:45   │
│ Depart     Distance    Arrival  │
├─────────────────────────────────┤
│ ₹2,500          [View Seats] →   │
└─────────────────────────────────┘
```

### Form Layout
- **Label**: Above input, dark gray text
- **Input**: Border bottom variant or bordered box
- **Help Text**: Below input, small gray text
- **Error Text**: Below input, red colored
- **Submit Button**: Orange, full-width or right-aligned

---

## Responsive Breakpoints

Using Tailwind defaults:
- **Mobile**: 0px - 640px (`sm:`)
- **Tablet**: 640px - 768px 
- **Desktop**: 768px+ (`md:`, `lg:`, `xl:`)

### Mobile-First Approach
- Stack layout vertically by default
- Use `hidden md:flex` for desktop-only elements
- Use `block md:hidden` for mobile-only elements
- Adjust padding: `px-4 sm:px-6 lg:px-8`

---

## Accessibility

### Contrast Ratios
- All text meets WCAG AA (4.5:1 minimum)
- Orange button on white: 4.8:1 ✓
- Gray text on white: 7+:1 ✓

### Interactive Elements
- Minimum touch target: 44x44px
- Visible focus states (ring or underline)
- Semantic HTML (`<button>`, `<label>`, `<nav>`)
- ARIA labels for icon-only buttons

### Color-Independent Information
- Avoid relying on color alone
- Use badges with text + color
- Status shown via icons + color + text

---

## Animations

### Transitions
- Button hover: `hover:` + color change (default: 150ms)
- Scale effect: `active:scale-95` for press feedback
- Shadow transitions: `transition-all hover:shadow-xl`
- Opacity: `transition-opacity`

### Keyframes (if needed)
- Fade in: opacity 0 → 1
- Slide in: transform translateY/X
- Pulse: opacity pulse (loading)
- Skeleton loading: `animate-pulse`

---

## Common Spacing Combinations

### Section Padding
```tsx
className="py-12 sm:py-16"  // 48px mobile, 64px desktop
className="px-4 sm:px-6 lg:px-8"  // Responsive horizontal padding
```

### Component Gaps
```tsx
className="gap-4"  // 16px between items
className="gap-6"  // 24px between major sections
className="gap-8"  // 32px for very large spacing
```

### Container Width
```tsx
className="mx-auto max-w-7xl"  // Max width 80rem (1280px)
className="mx-auto max-w-4xl"  // Max width 56rem (896px)
```

---

## Dark Theme (Optional)

If implementing dark mode later:
- Use Tailwind's `dark:` prefix
- Background: `dark:bg-gray-950`
- Text: `dark:text-gray-50`
- Borders: `dark:border-gray-700`
- Keep orange and blue colors consistent

---

## Quick Reference

| Element | Class | Example |
|---------|-------|---------|
| Page Background | `bg-gray-50` or gradient | `bg-gradient-to-br from-orange-50 via-white to-blue-50` |
| Card | `rounded-2xl border border-gray-200 bg-white shadow-md` | Bus card |
| Primary Button | `rounded-lg bg-orange-500 text-white hover:bg-orange-600` | Search, Book |
| Input | `rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500/20` | Search form |
| Header | `border-b border-gray-200 bg-white/50 backdrop-blur-sm` | Top nav |
| Sticky Sidebar | `sticky top-6 rounded-2xl border border-gray-200 bg-white` | Filter panel |
| Page Title | `text-3xl font-bold text-gray-900 sm:text-4xl` | H1 heading |
| Subtext | `text-sm text-gray-600` | Descriptive text |

---

## Implementation Files

- **Navbar**: `frontend/src/components/Navbar.tsx`
- **Bus Card**: `frontend/src/components/BusCard.tsx`
- **Search Form**: `frontend/src/components/SearchForm.tsx`
- **Seat Layout**: `frontend/src/components/SeatLayout.tsx`
- **Booking Summary**: `frontend/src/components/BookingSummary.tsx`
- **Step Indicator**: `frontend/src/components/StepIndicator.tsx`
- **Search Page**: `frontend/src/pages/SearchPage.tsx`
- **Bus Listing**: `frontend/src/pages/BusListingPage.tsx`
- **Landing Page**: `frontend/src/pages/LandingPage.tsx`

---

## Version
- **Design System v1.0**
- **Created**: Current session
- **Last Updated**: Implementation complete
