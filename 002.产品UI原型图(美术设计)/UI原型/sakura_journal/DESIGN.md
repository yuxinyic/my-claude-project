---
name: Sakura Journal
colors:
  surface: '#f9f9ff'
  surface-dim: '#d0daef'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff3ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dee9fd'
  surface-container-highest: '#d9e3f7'
  on-surface: '#121c2a'
  on-surface-variant: '#514345'
  inverse-surface: '#273140'
  inverse-on-surface: '#ebf1ff'
  outline: '#837375'
  outline-variant: '#d6c2c4'
  surface-tint: '#864e5a'
  primary: '#864e5a'
  on-primary: '#ffffff'
  primary-container: '#ffb7c5'
  on-primary-container: '#7b4551'
  inverse-primary: '#fbb3c1'
  secondary: '#675298'
  on-secondary: '#ffffff'
  secondary-container: '#c7affd'
  on-secondary-container: '#543f83'
  tertiary: '#006b5c'
  on-tertiary: '#ffffff'
  tertiary-container: '#84dac7'
  on-tertiary-container: '#006053'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9df'
  primary-fixed-dim: '#fbb3c1'
  on-primary-fixed: '#360c19'
  on-primary-fixed-variant: '#6b3743'
  secondary-fixed: '#eaddff'
  secondary-fixed-dim: '#d1bcff'
  on-secondary-fixed: '#230851'
  on-secondary-fixed-variant: '#4f3a7f'
  tertiary-fixed: '#9cf3df'
  tertiary-fixed-dim: '#80d6c3'
  on-tertiary-fixed: '#00201b'
  on-tertiary-fixed-variant: '#005045'
  background: '#f9f9ff'
  on-background: '#121c2a'
  surface-variant: '#d9e3f7'
  surface-pink: '#FFF0F3'
  accent-coral: '#FF8FA3'
  status-alert: '#E84A5F'
  status-warning: '#FFAB76'
  text-secondary: '#6B7280'
  pure-white: '#FFFFFF'
typography:
  display-currency:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-caps:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-padding: 20px
  gutter: 12px
---

## Brand & Style

The design system is built around the concept of a "Digital Scrapbook"—a warm, personal, and approachable space for financial mindfulness. Moving away from the clinical and cold nature of traditional fintech, this system treats bookkeeping as a lifestyle habit rather than a chore.

The aesthetic is **Modern Softness**. It blends elements of **Minimalism** (clean layouts and purposeful whitespace) with a **Tactile** feel through the use of tinted shadows and organic, rounded shapes. The emotional response should be one of "gentle encouragement" and "lightheartedness," making the user feel like they are writing in a cherished physical journal.

Key characteristics include:
- **Soft Geometry**: Every corner is rounded to remove visual tension.
- **Color Semantics**: Using color not just for decoration, but as a primary navigation and categorization tool (e.g., Pink for expenses, Purple for income).
- **Whimsical Details**: Using subtle gradients and icons with rounded caps to reinforce a friendly, "kawaii" personality.

## Colors

The palette is rooted in a "Sakura Pink" spectrum, designed to feel airy and optimistic. 

- **Primary (Sakura Pink)**: Reserved for brand actions, primary buttons, and representing **Expense** data.
- **Secondary (Lavender Purple)**: Exclusively used for **Income** data and related components to provide a clear cognitive distinction from spending.
- **Tertiary (Mint Green)**: Used for success states, positive balances, and "safe" budget zones.
- **Surface Strategy**: The background utilizes a very soft "Light Pink White" gradient rather than a stark white to maintain warmth. "Mist White" is reserved for high-level cards to make them "pop" against the warm background.
- **Functional Gradients**: Main interactive elements use a 135-degree linear gradient from Sakura to Coral Pink to add depth and a sense of "squishiness" without traditional skeuomorphism.

## Typography

The system utilizes **Plus Jakarta Sans** for its friendly, open counters and modern geometric build that feels inherently "rounded" even in its standard form. 

For financial data, the typography scales significantly to provide immediate hierarchy. **Display-currency** should be used for total balances and daily summaries. Weights are kept relatively high (Medium to Bold) across the system to ensure legibility against the pastel color palette. 

On mobile devices, headlines scale down to ensure currency strings do not wrap, maintaining the "handbook" layout integrity.

## Layout & Spacing

This design system uses a **4px base grid rhythm** to maintain tight visual relationships while allowing for "airy" margins. 

The layout follows a **fluid-width model with fixed safe-areas**. On mobile, a 20px horizontal margin is mandatory to create a "page-within-a-cover" effect typical of physical journals. 

- **Vertical Rhythm**: Use `lg` (24px) for spacing between major cards and `md` (16px) for internal card padding.
- **Grouping**: Elements within a single functional group (like a category icon and its label) should use `sm` (8px) spacing.
- **Desktop/Tablet**: For wider screens, content is constrained to a max-width container (600px) to maintain the intimate, vertical feel of a notebook.

## Elevation & Depth

Hierarchy is achieved through **Tonal Layering** and **Tinted Shadows**. 

Instead of neutral grey shadows which can make pink tones look muddy, this system uses shadows tinted with the primary color: `rgba(255, 183, 197, 0.25)`.

- **Level 0 (Background)**: The base gradient surface.
- **Level 1 (Cards)**: Pure white surfaces with a soft, 8px blur tinted shadow. This is the primary interactive layer.
- **Level 2 (Active/Hover)**: When a card or button is interacted with, it uses a 16px blur with a deeper Coral Pink tint to simulate "lifting" off the page.
- **Floating Actions**: The "Add" button uses a heavy tinted shadow to denote its status as the most important action on the screen.

## Shapes

The shape language is dominated by high-radius curves. 

- **Cards & Modals**: Use the standard `rounded-lg` (16px) to create a soft, friendly container.
- **Buttons**: All primary actions must be **Capsule-shaped** (pill-shaped) to provide the largest possible hit target and a "friendly" silhouette.
- **Category Icons**: Icons are always housed in a **100% circular container**. This circle acts as a "stamp" in the journal, providing a consistent visual anchor for different transaction types.

## Components

### Buttons
- **Primary**: Capsule-shaped, Sakura-to-Coral gradient, white text, 48px height for mobile accessibility.
- **Secondary**: 1.5px Sakura Pink border, white background, Sakura Pink text.

### Cards
- **Transaction Card**: White background, 16px radius, soft pink shadow. Internal padding of 16px. Use a vertical divider line in a very light pink to separate the category icon from the transaction details.

### Inputs
- **Amount Entry**: Large, borderless inputs that use the `display-currency` type scale. The cursor should be tinted Sakura Pink.
- **Form Fields**: 12px rounded corners, "Light Pink White" background, no border until focused.

### Chips & Tags
- **Status Tags**: Used for "Fixed Expense" or "Personal". Small (10px text), 24px radius, low-opacity version of the category color.

### Lists
- **Daily Grouping**: Transactions should be grouped under a "Date Header" which uses `label-caps` typography in `text-secondary`. Each group is wrapped in a single Level 1 card to reduce visual clutter.

### Category Icons
- **The "Stamp"**: A 40px circle with a 2px icon inside. The background of the circle should be a 10% opacity version of the category's theme color (e.g., Food is Orange, Transport is Blue).