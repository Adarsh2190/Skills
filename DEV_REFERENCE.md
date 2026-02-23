# BusHub - Quick Dev Reference

## 🎨 Color System

```js
// Primary Brand Colors
const colors = {
  orange: '#F97316',      // CTAs, highlights
  blue: '#2563EB',        // Links, accents
  white: '#FFFFFF',       // Backgrounds
  gray: {
    50: '#F9FAFB',       // Light backgrounds
    100: '#F3F4F6',      // Hover states
    200: '#E5E7EB',      // Borders
    700: '#374151',      // Body text
    900: '#111827',      // Headings
  }
};
```

---

## 🧩 Component Quick Snippets

### Orange CTA Button
```tsx
className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 active:scale-95"
```

### White Card
```tsx
className="rounded-2xl border border-gray-200 bg-white shadow-md hover:shadow-xl"
```

### Form Input
```tsx
className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
```

### Sticky Sidebar
```tsx
className="sticky top-6 rounded-2xl border border-gray-200 bg-white p-6"
```

### Page Header
```tsx
className="border-b border-gray-200 bg-white/50 backdrop-blur-sm"
```

---

## 📐 Layout Patterns

### Max Width Container
```tsx
<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
  {/* Content */}
</div>
```

### 2-Column Grid (Desktop) + Stack (Mobile)
```tsx
<div className="grid gap-6 lg:grid-cols-4">
  <aside className="lg:col-span-1">{/* Sidebar */}</aside>
  <div className="lg:col-span-3">{/* Content */}</div>
</div>
```

### Responsive Padding
```tsx
className="px-4 sm:px-6 lg:px-8"
```

---

## 🎯 Common Patterns

### Section Spacing
```tsx
<div className="py-12 sm:py-16">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    {/* Content */}
  </div>
</div>
```

### Form Group
```tsx
<div>
  <label className="block text-sm font-semibold text-gray-900">
    Label
  </label>
  <input className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
  <p className="mt-1 text-xs text-gray-600">Help text</p>
</div>
```

### Status Badge
```tsx
<div className="flex items-center gap-2 rounded-lg px-3 py-2 bg-green-50 text-green-700">
  <span className="h-2 w-2 rounded-full bg-green-500" />
  Online
</div>
```

---

## 🔄 State Variants

### Button States
```tsx
// Default
className="bg-orange-500 text-white"

// Hover
className="hover:bg-orange-600"

// Active
className="active:scale-95"

// Disabled
className="disabled:opacity-50 disabled:cursor-not-allowed"
```

### Input Focus
```tsx
// Normal
className="border border-gray-300"

// Focus
className="focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"

// Error
className="border-red-500 focus:border-red-500 focus:ring-red-500/20"
```

---

## 📱 Mobile-First Approach

```tsx
// Stack mobile, grid desktop
<div className="block md:grid md:grid-cols-2 md:gap-6">
  <div>{/* First column */}</div>
  <div>{/* Second column */}</div>
</div>

// Hide on mobile, show on desktop
<nav className="hidden md:flex gap-6">
  <a href="#">Home</a>
  <a href="#">Search</a>
</nav>

// Show on mobile, hide on desktop
<button className="md:hidden">Menu</button>
```

---

## 🎬 Transitions & Animations

### Smooth Hover
```tsx
className="transition-colors hover:bg-orange-600"
```

### Shadow Lift
```tsx
className="shadow-md hover:shadow-xl transition-shadow"
```

### Scale Press
```tsx
className="active:scale-95 transition-transform"
```

### Fade In
```tsx
className="opacity-0 animate-in fade-in"
```

---

## ♿ Accessibility Checklist

- [ ] All buttons have clear labels
- [ ] Form inputs have associated labels
- [ ] Color not the only indicator of state
- [ ] 4.5:1 contrast ratio for text
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] Focus indicators visible
- [ ] Semantic HTML used (`<button>`, `<nav>`, etc.)
- [ ] ARIA labels for icons

---

## 🚀 Component File Locations

| Component | Path |
|-----------|------|
| Navbar | `frontend/src/components/Navbar.tsx` |
| BusCard | `frontend/src/components/BusCard.tsx` |
| SearchForm | `frontend/src/components/SearchForm.tsx` |
| SeatLayout | `frontend/src/components/SeatLayout.tsx` |
| BookingSummary | `frontend/src/components/BookingSummary.tsx` |
| StepIndicator | `frontend/src/components/StepIndicator.tsx` |
| **Pages** | |
| LandingPage | `frontend/src/pages/LandingPage.tsx` |
| SearchPage | `frontend/src/pages/SearchPage.tsx` |
| BusListingPage | `frontend/src/pages/BusListingPage.tsx` |

---

## 📖 Typography Scale

| Element | Size | Weight | Usage |
|---------|------|--------|-------|
| H1 | 48px | bold | Page titles |
| H2 | 32px | bold | Section headers |
| H3 | 24px | bold | Sub-headers |
| H4 | 20px | semibold | Card titles |
| Body | 16px | regular | Main text |
| Small | 14px | regular | Secondary text |
| Label | 13px | semibold | Form labels |
| Caption | 12px | regular | Helper text |

---

## 🎨 Tailwind Classes Reference

```tsx
// Sizing
w-full, w-1/2, w-1/3, h-10, h-12, etc.

// Padding
p-4, p-6, px-4, py-3, py-12, etc.

// Margin
m-4, mx-auto, my-6, mt-2, mb-4, etc.

// Flexbox
flex, flex-col, items-center, justify-between, gap-4, gap-6

// Grid
grid, grid-cols-2, grid-cols-3, gap-6, md:grid-cols-4

// Background
bg-white, bg-gray-50, bg-orange-500, bg-gradient-to-r

// Border
border, border-gray-200, border-b, rounded-lg, rounded-2xl

// Text
text-gray-900, text-sm, font-bold, font-semibold, text-center

// Transitions
transition, transition-colors, hover:, focus:

// Responsive
hidden md:flex, block md:grid, grid-cols-1 md:grid-cols-2

// Shadows
shadow-sm, shadow-md, shadow-lg, shadow-xl

// Display
hidden, flex, block, grid, inline-flex
```

---

## 🔧 Common Development Patterns

### Component with Props
```tsx
interface Props {
  title: string;
  onClick: () => void;
  disabled?: boolean;
}

export default function MyComponent({ title, onClick, disabled }: Props) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {title}
    </button>
  );
}
```

### useState for Filters
```tsx
const [priceFilter, setPriceFilter] = useState<number>(10000);
const [busTypeFilter, setBusTypeFilter] = useState<string>('');

const filtered = data.filter(item => item.price <= priceFilter);
```

### Conditional Styling
```tsx
className={[
  'base-classes',
  ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700',
].join(' ')}
```

---

## 🐛 Debugging Tips

1. **Check ClassNames**: Use `inspect` to verify Tailwind classes are applied
2. **Browser Console**: Check for JavaScript errors
3. **Network Tab**: Verify API calls are working
4. **React DevTools**: Inspect component props and state
5. **Responsive**: Use DevTools device toolbar to test mobile

---

## 📋 Testing Checklist

- [ ] Component renders without errors
- [ ] Responsive on 375px, 768px, 1920px widths
- [ ] All interactive elements work (buttons, inputs, links)
- [ ] Color contrast meets WCAG AA
- [ ] No console warnings or errors
- [ ] Keyboard navigation works
- [ ] Mobile menu toggles properly
- [ ] Forms submit correctly

---

## 🎓 Resources

- **Tailwind Docs**: https://tailwindcss.com/docs
- **Design System**: See `DESIGN_SYSTEM.md`
- **UI Summary**: See `UI_REDESIGN_SUMMARY.md`
- **Component Examples**: Check each file in `frontend/src/components/`

---

## 💡 Pro Tips

1. **Always use responsive classes**: `px-4 sm:px-6 lg:px-8`
2. **Mobile-first**: Write mobile styles first, then `sm:`, `md:`, `lg:`
3. **Consistency**: Use the same colors, spacing, and patterns
4. **Accessibility**: Always check contrast and keyboard nav
5. **Performance**: Use `lazy loading` for images
6. **Testing**: Test on actual devices, not just browser DevTools
7. **Documentation**: Keep comments for complex logic

---

**Last Updated**: Current Session
**Framework**: React 19 + Tailwind CSS v4
**Status**: ✅ Production Ready
