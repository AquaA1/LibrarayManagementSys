# BookNest — Design System & UI Guidelines

This document defines the visual language, design tokens, layout architecture, and component standards for **BookNest**. The interface aims for a clean, professional SaaS dashboard aesthetic—functional, scannable, and free of visual clutter.

---

## 1. Visual Direction & Principles

- **Professional SaaS Aesthetic:** High-contrast dark navigation sidebar paired with a light, neutral workspace.
- **Clarity Over Decoration:** Avoid excessive animations, gradients, glassmorphism, heavy drop shadows, or purely decorative elements.
- **Consistency:** Both Students and Visitors share the exact same dashboard layout and component library; Admin uses the same design system with admin-specific navigation items.
- **Simple Line Icons:** Use a clean, uniform 1.5px–2px stroke line icon set (e.g., `lucide-react` or inline SVG line icons).

> **Visual Reference Note:** No visual reference image file was present in the repository at blueprint creation time. All visual specifications below are derived from the mandated design tokens and SaaS dashboard characteristics.

---

## 2. Colour Palette

### Core Design Tokens (CSS Custom Properties)

```css
:root {
  --color-sidebar: #1D1C30;       /* Dark navy sidebar & primary dark surfaces */
  --color-primary: #D9F46B;       /* Lime green highlights, active states & primary CTA */
  --color-background: #F4F5F6;    /* Light grey/off-white main workspace */
  --color-surface: #E8EAED;       /* Secondary surface, subtle borders, hover states */
  --color-text: #171821;          /* Primary dark ink for headings and body */
  --color-muted: #777B85;         /* Muted slate for labels, captions, secondary text */

  /* Supporting Neutrals & Semantic Tokens */
  --color-card: #FFFFFF;          /* Elevated card & modal background */
  --color-border: #E0E2E7;        /* Hairline dividers and input borders */
  --color-primary-text: #171821;  /* High-contrast text on lime green (#D9F46B) */
  --color-sidebar-text: #FFFFFF;  /* Active/primary text on dark navy sidebar */
  --color-sidebar-muted: #9A9CB0; /* Inactive nav items on dark navy sidebar */

  /* Status Colors (Restrained) */
  --color-success: #1F8A4C;
  --color-success-bg: #E7F5EC;
  --color-warning: #B4690E;
  --color-warning-bg: #FEF3E2;
  --color-danger: #C53030;
  --color-danger-bg: #FDECEC;
}
```

### Usage Rules
- **Lime Green (`#D9F46B`)** is reserved for primary actions, active sidebar indicators, and key highlights. Always pair it with dark text (`#171821`)—never white text—to guarantee accessible contrast.
- **Dark Navy (`#1D1C30`)** is used for the persistent sidebar and optionally the Landing Page hero/header accents.
- **Workspace (`#F4F5F6`)** and **Card (`#FFFFFF`)** create subtle separation without needing heavy shadows.

---

## 3. Typography

- **Font Family:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (clean geometric/humanist sans-serif).
- **Monospace (IDs, SRNs, ISBNs):** `'JetBrains Mono', 'Fira Code', ui-monospace, monospace`.

### Type Scale
| Role | Size | Weight | Line Height |
| :--- | :--- | :--- | :--- |
| Page Title (`h1`) | `1.5rem` (24px) | `600` (SemiBold) | `1.3` |
| Section Heading (`h2`) | `1.125rem` (18px) | `600` (SemiBold) | `1.35` |
| Card Title (`h3`) | `1rem` (16px) | `600` (SemiBold) | `1.4` |
| Body Text | `0.875rem` (14px) | `400` (Regular) | `1.5` |
| Secondary / Label | `0.8125rem` (13px) | `500` (Medium) | `1.4` |
| Caption / Badge | `0.75rem` (12px) | `500` (Medium) | `1.3` |

---

## 4. Spacing & Radius

Use a **4px base unit** (`0.25rem`):
- `xs`: `4px`
- `sm`: `8px`
- `md`: `16px`
- `lg`: `24px`
- `xl`: `32px`

### Border Radius
- **Buttons & Inputs:** `8px`
- **Cards & Containers:** `12px`
- **Modals & Drawers:** `16px`
- **Badges / Pills:** `9999px`

### Shadows
- **Minimal Shadows:** Prefer `1px solid var(--color-border)` for card separation.
- Optional subtle elevation for modals/dropdowns only: `0 4px 16px rgba(23, 24, 33, 0.08)`.

---

## 5. Layout Rules

### Authenticated App Shell (User & Admin)
- **Two-Column Fixed-Sidebar Layout:**
  - **Left Sidebar:** Fixed width `240px` on desktop, background `#1D1C30`.
  - **Main Content Area:** Flexible (`flex: 1`), background `#F4F5F6`, max-width container `1280px` with `24px`–`32px` padding.
  - **Top Header Bar (inside main area):** Height `64px`, displays current page title on the left and user profile pill (Name + Student/Visitor/Admin badge + Logout) on the right.

### Public Pages (Landing & Auth)
- **Landing Page:** Clean centered max-width (`1200px`) single-column flow with top navbar, hero section, role access overview cards, and footer.
- **Authentication Page:** Centered card (`max-width: 440px`) on `#F4F5F6` background with a clean tab/pill switcher for Student Login, Visitor Login, Visitor Registration, and Admin Login.

---

## 6. Sidebar Design

- **Background:** `#1D1C30`
- **Brand Header:** BookNest logo mark (lime green accent icon) + "BookNest" wordmark at the top.
- **Navigation Items:**
  - Vertical stack with `8px` gap, `10px 14px` padding, `8px` border radius.
  - **Inactive:** Text `#9A9CB0`, transparent background. Hover: `rgba(255, 255, 255, 0.06)` background, `#FFFFFF` text.
  - **Active:** Background `#D9F46B`, text `#171821` (bold/medium), crisp line icon in `#171821`.
- **Footer:** Account summary or quick sign-out button anchored at the bottom.

---

## 7. Component Styling

### Buttons
- **Primary:** Background `#D9F46B`, text `#171821`, font-weight `600`, radius `8px`, padding `10px 18px`. Hover: slight darken (`#CBE855`).
- **Secondary:** Background `#FFFFFF`, border `1px solid #E0E2E7`, text `#171821`. Hover: background `#E8EAED`.
- **Ghost / Text:** Transparent background, text `#777B85`. Hover: text `#171821`, background `#E8EAED`.
- **Danger:** Background `#FDECEC`, text `#C53030` (used for destructive confirmations or cancel actions).

### Cards
- Background `#FFFFFF`, border `1px solid #E0E2E7`, radius `12px`, padding `20px`.
- Metric/KPI cards show a muted label (`#777B85`), large numeric figure (`#171821`), and a subtle icon badge.

### Tables
- Contained inside a white rounded card (`12px` radius) with horizontal overflow wrapper on small screens.
- Header row: `#F4F5F6` or `#E8EAED` subtle tint, uppercase or medium `12px` `#777B85` text.
- Body rows: `1px solid #E0E2E7` bottom border, `14px 16px` cell padding, clean hover state (`#F9FAFB`).

### Forms & Inputs
- Height `40px`, background `#FFFFFF`, border `1px solid #E0E2E7`, radius `8px`, padding `0 12px`, text `#171821`.
- Focus state: border `#1D1C30` with a subtle `2px` outline ring (`rgba(29, 28, 48, 0.12)`).
- Labels positioned above inputs (`13px`, weight `500`, `#171821`), helper/error text below (`12px`).

### Modals, Drawers & Tabs
- **Modals:** Centered overlay (`rgba(23, 24, 33, 0.45)` backdrop), white surface, `16px` radius, `24px` padding, max-width `520px`. Used for Borrow Confirmation, Add/Edit Book, Fine Settlement.
- **Drawers:** Right-aligned slide-over (`420px` width) for Book Details or Member Details without leaving the current page.
- **Tabs:** Horizontal underline or pill tabs (using `#E8EAED` track and `#FFFFFF` or `#D9F46B` active pill) for **My Library** and **Admin Dashboard** sections.

---

## 8. Responsive Design Rules

- **Desktop (`>= 1024px`):** Persistent `240px` left sidebar; multi-column grids (3–4 columns for KPI cards and book catalog).
- **Tablet (`768px – 1023px`):** Collapsible sidebar (hamburger toggle in top bar); 2-column grids.
- **Mobile (`< 768px`):** Off-canvas drawer sidebar; single-column stacked cards; horizontally scrollable data tables; full-width form buttons.
