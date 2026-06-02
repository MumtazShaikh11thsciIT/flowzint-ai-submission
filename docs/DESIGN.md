# Design System - Shan Wedding Planner AI Chatbot

## Color Palette

### Primary Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-gold` | `#C9A96E` | Primary accent, headings, interactive elements |
| `--color-gold-rich` | `#D4AF37` | Hover states, emphasis, gradients |
| `--color-gold-light` | `#E8C97A` | Subtle highlights, active states |

### Secondary Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-pink` | `#E8A0BF` | Secondary accent, decorative elements |
| `--color-pink-light` | `#F5C6D0` | Soft highlights, badge backgrounds |
| `--color-pink-muted` | `#D4849A` | Muted pink for borders |

### Background Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-bg-primary` | `#1C1C1E` | Page background, main surfaces |
| `--color-bg-surface` | `#2C2C2E` | Cards, panels, elevated surfaces |
| `--color-bg-elevated` | `#3A3A3C` | Hover states, input backgrounds |
| `--color-bg-overlay` | `rgba(28, 28, 30, 0.85)` | Modal/panel overlay with blur |

### Text Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-text-primary` | `#FAF7F2` | Body text on dark backgrounds |
| `--color-text-secondary` | `#A8A8A8` | Muted text, timestamps, captions |
| `--color-text-gold` | `#C9A96E` | Headings, brand text |
| `--color-text-inverse` | `#1C1C1E` | Text on light/gold backgrounds |

### Glass Morphism

| Token | Value | Usage |
|-------|-------|-------|
| `--glass-bg` | `rgba(44, 44, 46, 0.7)` | Glass panel background |
| `--glass-border` | `rgba(201, 169, 110, 0.2)` | Subtle gold border on glass |
| `--glass-blur` | `20px` | Backdrop blur amount |

## Typography

### Font Families

- **Headings**: Playfair Display (serif) - loaded via Google Fonts CDN `<link>` tag
- **Body**: Inter (sans-serif) - loaded via Google Fonts CDN `<link>` tag
- **Monospace**: JetBrains Mono (fallback: system monospace)

### Font Scale

| Level | Font | Size | Weight | Line Height | Usage |
|-------|------|------|--------|-------------|-------|
| Display | Playfair Display | 2.5rem (40px) | 700 | 1.2 | Hero headings |
| H1 | Playfair Display | 2rem (32px) | 700 | 1.3 | Page titles |
| H2 | Playfair Display | 1.5rem (24px) | 600 | 1.35 | Section headings |
| H3 | Inter | 1.25rem (20px) | 600 | 1.4 | Panel headers |
| Body | Inter | 1rem (16px) | 400 | 1.6 | Message text, paragraphs |
| Small | Inter | 0.875rem (14px) | 400 | 1.5 | Timestamps, captions |
| XSmall | Inter | 0.75rem (12px) | 500 | 1.4 | Badges, labels |

### Font Loading

Fonts are loaded via `<link>` tags in `layout.tsx` (not `next/font`):

```html
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
```

## Component Architecture

### ChatWidget (Floating Button)

- Fixed position: `bottom-6 right-6`
- Size: 56px circle (mobile), 64px circle (desktop)
- Gold gradient background: linear-gradient from `#C9A96E` to `#D4AF37`
- Ring animation: pulsing gold ring at 50% opacity
- Icon: message bubble (lucide-react `MessageCircle`)
- Open/close state toggles the ChatPanel

### ChatPanel (Conversation Overlay)

- Mobile: fullscreen overlay with slide-up from bottom
- Desktop: 400px wide, 600px tall card positioned above the widget button
- Glass morphism: `backdrop-blur-[20px]` with semi-transparent dark bg
- Border: `1px solid rgba(201, 169, 110, 0.2)`
- Rounded corners: `rounded-2xl` (desktop), full height (mobile)
- Shadow: `0 25px 50px rgba(0, 0, 0, 0.5)`
- Contains: Header, MessageArea, InputBar

### ChatMessage (Message Bubbles)

**User messages:**
- Alignment: right
- Background: `rgba(201, 169, 110, 0.15)` (subtle gold tint)
- Border: `1px solid rgba(201, 169, 110, 0.3)`
- Text color: `#FAF7F2`
- Border radius: `rounded-2xl rounded-br-md`

**Assistant messages:**
- Alignment: left
- Background: `#2C2C2E` (surface)
- Border: `1px solid rgba(255, 255, 255, 0.05)`
- Text color: `#FAF7F2`
- Border radius: `rounded-2xl rounded-bl-md`

### ChatInput (Input Bar)

- Background: `#2C2C2E`
- Border: `1px solid rgba(201, 169, 110, 0.2)`, gold on focus
- Text: `#FAF7F2`
- Placeholder: `#A8A8A8`
- Send button: gold gradient circle, 36px
- Padding: `px-4 py-3`
- Rounded: `rounded-xl`

### TypingIndicator

- Container: same style as assistant message bubble
- Three dots with stagger bounce animation
- Dot color: `#C9A96E` (gold)
- Dot size: 8px
- Animation delay between dots: 150ms

### WhatsAppButton

- Dark surface background with WhatsApp green (#25D366) icon
- Gold text label
- Rounded pill shape
- Appears contextually within the message flow

### LeadProgress (Progress Indicator)

- Horizontal segmented bar showing conversation qualification progress
- Gold fill for completed segments
- Dark surface for remaining segments
- Labels below in secondary text color

## Animation Specifications

### Widget Open/Close

```typescript
// Spring animation for panel entry
initial: { opacity: 0, scale: 0.85, y: 20 }
animate: { opacity: 1, scale: 1, y: 0 }
exit: { opacity: 0, scale: 0.85, y: 20 }
transition: { type: "spring", stiffness: 300, damping: 25 }
```

### Message Entry

```typescript
// Fade-in and slide-up for new messages
initial: { opacity: 0, y: 12 }
animate: { opacity: 1, y: 0 }
transition: { duration: 0.3, ease: "easeOut" }
```

### Typing Dots (Stagger Bounce)

```typescript
// Individual dot animation
animate: { y: [0, -6, 0] }
transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" }
// Stagger: each dot delayed by 0.15s
```

### Panel Slide-Up

```typescript
// Mobile fullscreen panel
initial: { y: "100%" }
animate: { y: 0 }
exit: { y: "100%" }
transition: { type: "spring", stiffness: 300, damping: 30 }
```

### Widget Ring Pulse

```css
@keyframes ring-pulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.15); opacity: 0; }
}
```

## Responsive Strategy

### Mobile First (320px+)

- Chat panel: fullscreen overlay (100vw x 100vh)
- Widget button: 56px, positioned `bottom-4 right-4`
- Font sizes: body 14px, headings scaled down 10%
- Touch targets: minimum 44px
- No hover states - only active/focus

### Tablet (768px+)

- Chat panel: floating card, 380px wide, max-height 70vh
- Widget button: 60px, positioned `bottom-5 right-5`
- Font sizes: standard scale
- Hover states enabled

### Desktop (1024px+)

- Chat panel: floating card, 400px wide, 600px max-height
- Widget button: 64px, positioned `bottom-6 right-6`
- Full animation suite enabled
- Subtle hover effects on all interactive elements

## Dark Mode Strategy

The dark marble theme IS the default and primary theme. The luxury aesthetic is built around dark backgrounds.

### Dark Mode (Default)

- Background: `#1C1C1E` (dark marble)
- Surface: `#2C2C2E` (charcoal)
- Text: `#FAF7F2` (ivory)
- Accents: Gold and pink as defined above
- Glass effects: dark-tinted blur

### Light Mode (Alternate)

- Background: `#FAF7F2` (ivory/cream)
- Surface: `#FFFFFF` (white)
- Text: `#1C1C1E` (dark)
- Accents: Deeper gold `#B8963E` for contrast on light backgrounds
- Glass effects: light-tinted blur with subtle gold border
- Maintains the premium feel with warm tones
