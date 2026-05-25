# Implementation Tasks - UI Revamp

Phased implementation plan for transforming the chat UI into a luxury dark marble aesthetic.

## Phase 1: Theme Foundation

### 1.1 Update globals.css Color Palette

- Replace existing color tokens in the `@theme inline` directive
- Add dark marble palette: `--color-bg-primary: #1C1C1E`, `--color-bg-surface: #2C2C2E`, `--color-bg-elevated: #3A3A3C`
- Add gold accent tokens: `--color-gold: #C9A96E`, `--color-gold-rich: #D4AF37`, `--color-gold-light: #E8C97A`
- Add pink accent tokens: `--color-pink: #E8A0BF`, `--color-pink-light: #F5C6D0`
- Add text color tokens: `--color-text-primary: #FAF7F2`, `--color-text-secondary: #A8A8A8`
- Add glass morphism tokens for blur and transparency values

### 1.2 Add Custom Animations to Theme

- Add `ring-pulse` keyframes for widget attention animation
- Add `float` keyframes for subtle floating effect
- Add `shimmer` keyframes for gold shimmer effect on headings
- Define animation durations and easing curves as theme tokens

### 1.3 Add Google Fonts

- Add `<link>` tags for Playfair Display and Inter in `layout.tsx`
- Set font-family CSS custom properties in `@theme inline`
- Ensure fonts load with `display=swap` for performance

### 1.4 Update Base Styles

- Set `body` background to dark marble color
- Set default text color to ivory
- Add subtle marble texture via CSS gradient pattern on body
- Update selection color to gold accent

## Phase 2: Component Revamp

### 2.1 ChatWidget (Floating Button)

- Apply gold gradient background (`linear-gradient`)
- Add ring-pulse animation around the button
- Update icon color to dark/contrast
- Add scale spring animation on hover (desktop)
- Ensure proper sizing per breakpoint (56px/60px/64px)

### 2.2 ChatPanel (Conversation Overlay)

- Apply glass morphism: `backdrop-blur-[20px]`, semi-transparent dark bg
- Add gold-tinted border: `border-gold/20`
- Update header with brand typography (Playfair Display)
- Add status indicator dot with pulse animation
- Implement fullscreen mode on mobile, floating card on desktop
- Add shadow: `shadow-2xl` with dark spread
- Spring animation for open/close with framer-motion

### 2.3 ChatMessage (Bubbles)

- User messages: gold-tinted background with gold border, right-aligned
- Assistant messages: dark surface background, left-aligned
- Add fade-in-slide-up animation on entry (framer-motion)
- Update timestamp styling to secondary text color
- Differentiated border-radius (rounded corners with one flat corner)

### 2.4 ChatInput (Input Bar)

- Dark elevated background (`#3A3A3C` or surface color)
- Gold border on focus state
- Gold gradient send button (circle)
- Placeholder text in secondary color
- Smooth border-color transition on focus

### 2.5 TypingIndicator

- Gold dots with stagger bounce animation
- Container styled as assistant message bubble
- Smooth loop animation with proper delays between dots

### 2.6 WhatsAppButton

- Dark surface background with rounded pill shape
- WhatsApp green icon with gold text
- Hover: subtle elevation and brightness increase
- Contextual placement within message flow

### 2.7 LeadProgress

- Dark surface background bar
- Gold fill for completed qualification segments
- Subtle animation on progress changes
- Labels in secondary text color

## Phase 3: Landing Page

### 3.1 Hero Section Revamp

- Dark marble background covering full viewport
- Large Playfair Display heading in gold
- Subtitle in ivory text with Inter font
- Subtle marble texture pattern overlay
- Floating decorative gold accent elements (optional)

### 3.2 Brand Elements

- Update any existing brand visuals to match dark marble theme
- Add subtle gradient overlays for depth
- Ensure CTA buttons use gold gradient styling

### 3.3 Page Layout

- Dark footer matching the overall aesthetic
- Consistent spacing and typography across sections
- Smooth scroll behavior

## Phase 4: Polish and QA

### 4.1 Responsive Verification

- Test all breakpoints: 320px, 768px, 1024px, 1440px
- Verify fullscreen chat on mobile works correctly
- Check floating panel positioning on tablet/desktop
- Ensure no horizontal scroll or overflow issues

### 4.2 Marble Texture

- Add subtle CSS-generated marble texture pattern
- Apply as an overlay on the body background
- Ensure it does not impact text readability
- Keep opacity low (5-10%) for subtlety

### 4.3 Animation Performance

- Verify 60fps on animations using Chrome DevTools
- Use `will-change` and `transform` for GPU-accelerated animations
- Reduce motion for users with `prefers-reduced-motion`
- Lazy-load framer-motion components where possible

### 4.4 Theme Toggle

- Verify dark/light mode switch works smoothly
- Ensure all components respect theme context
- Test system preference detection on first visit
- Smooth transition between themes (300ms color transition)

### 4.5 Accessibility Audit

- Verify ARIA labels on all interactive elements
- Test keyboard navigation (Tab order, Escape to close)
- Check color contrast ratios meet WCAG AA
- Verify screen reader compatibility with chat messages
