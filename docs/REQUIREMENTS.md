# Requirements - Shan Wedding Planner AI Chatbot UI

## Project Overview

AI Customer Care Triage Chatbot for Shan Wedding Planner. This document covers the **UI layer** scope - the frontend foundation that delivers a luxury wedding aesthetic through a responsive, animated chat interface.

## UI Layer Scope

The UI layer is responsible for:

- Rendering the floating chatbot widget and conversation panel
- Displaying messages with rich formatting and animations
- Providing a responsive, mobile-first experience
- Implementing a luxury dark marble aesthetic befitting a premium wedding planner brand
- Managing client-side state (theme, chat open/closed, messages in transit)

The UI layer does **not** handle:

- AI model inference (handled server-side via API routes)
- Database persistence (handled via Supabase server client)
- Lead scoring logic (handled in backend modules)

## Functional Requirements

### FR-1: Floating Chatbot Widget

- A floating action button (FAB) positioned at the bottom-right of every page
- Visually distinct with a gold gradient and subtle ring animation to attract attention
- Click/tap opens the chat panel; click again or press Escape closes it
- Badge indicator when there are unread messages

### FR-2: Chat Panel

- Overlay panel that slides up from the widget button
- Dark glass-morphism backdrop with blurred background
- Header with brand name, status indicator, and close button
- Scrollable message area with auto-scroll to latest message
- Input bar fixed at the bottom of the panel

### FR-3: Chat Message Display

- Differentiated bubble styles for user messages vs. assistant messages
- User messages: gold-tinted background, right-aligned
- Assistant messages: dark surface background, left-aligned with subtle border
- Timestamps displayed beneath each message
- Smooth fade-in and slide-up animation on new messages

### FR-4: Typing Indicator

- Animated dots (stagger bounce) shown while the assistant is generating a response
- Gold-colored dots on dark surface background
- Appears in the message flow area (not in the input bar)

### FR-5: Chat Input Bar

- Elegant dark input field with gold accent border on focus
- Send button with gold styling
- Disabled state while waiting for response
- Support for multi-line input (Shift+Enter for newline, Enter to send)

### FR-6: WhatsApp Handoff Button

- Contextual button that appears when conversation reaches a handoff point
- Links to the planner's WhatsApp with a pre-filled message
- Dark-themed button with WhatsApp brand color accent

### FR-7: Responsive Mobile-First Design

- Mobile (320px+): Chat panel takes fullscreen when open
- Tablet (768px+): Chat panel floats as a card, 400px wide
- Desktop (1024px+): Floating panel with subtle shadow, positioned bottom-right

### FR-8: Dark/Light Mode

- Dark marble is the primary/default theme for the luxury feel
- Light variant maintains premium aesthetic with ivory backgrounds and gold accents
- Toggle accessible from the main page (not inside chat panel)
- Respects system preference on first visit

### FR-9: Smooth Animations

- All transitions use framer-motion with spring physics
- Widget open/close: spring animation with scale and opacity
- Messages: fade-in-slide-up with 300ms duration
- Typing dots: stagger bounce animation
- Panel: slide-up with subtle scale transform

### FR-10: Chat History

- Conversations persist across page reloads (stored via API)
- Ability to view previous messages when reopening the panel
- Loading state shown while fetching history

## Non-Functional Requirements

### NFR-1: Performance

- All animations must run at 60fps on mid-range mobile devices
- Initial paint within 1.5 seconds on 4G connection
- Chat panel open animation under 400ms
- No layout shift when chat panel opens/closes
- Lazy-load heavy components (chat panel only loaded when widget clicked)

### NFR-2: Accessibility

- All interactive elements have ARIA labels
- Keyboard navigation support (Tab, Enter, Escape)
- Focus trap inside open chat panel
- Sufficient color contrast ratios (WCAG AA minimum)
- Screen reader announcements for new messages

### NFR-3: Browser Support

- Modern browsers: Chrome 90+, Firefox 90+, Safari 15+, Edge 90+
- Mobile: iOS Safari 15+, Chrome for Android 90+
- Progressive enhancement - core chat works without animations if needed

### NFR-4: Responsive Breakpoints

- Mobile: 320px - 767px (fullscreen chat)
- Tablet: 768px - 1023px (floating panel, 380px wide)
- Desktop: 1024px+ (floating panel, 400px wide, bottom-right positioned)

## Design Aesthetic

The UI embodies a luxury wedding planner brand with:

- **Dark marble/charcoal backgrounds**: Primary #1C1C1E, Surface #2C2C2E
- **Antique gold accents**: Primary gold #C9A96E, Rich gold #D4AF37
- **Soft pink accents**: Blush #E8A0BF, Light pink #F5C6D0
- **Ivory text on dark**: #FAF7F2 for body text
- **Glass morphism effects**: Frosted glass panels with backdrop-blur
- **Premium typography**: Playfair Display for headings, Inter for body text
- **Subtle marble texture**: CSS-generated pattern for depth
