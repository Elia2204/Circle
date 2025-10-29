# **App Name**: Circle

## Core Features:

- Login/Signup: Firebase Authentication (Google + Email) with premium black UI and fade-in animation + glass effect.
- Feed: Fluid scrolling feed of friends' posts with 3D depth effect (Framer Motion). Posts are 'moments' revealed via interaction.
- Reveal Interaction: Users upload hidden content (photos/messages). Others slide to reveal (like opening a pack), simulating physics, friction, card emerging with a glow.
- Chat: Real-time 1:1 chat (Firestore) with text + image support, typing/reading indicators, and a dark premium theme.
- Profile: Avatar, bio, unique username, stats (moments published, cards revealed, friends), and theme options (Titanium, Graphite, Midnight).
- Settings: Notifications on/off, privacy (public/private account), logout, version info.

## Style Guidelines:

- Primary color: Dark titanium gray (#545B64) for a premium, metallic feel.
- Background color: Near-black (#121212) to enhance the dark, modern aesthetic.
- Accent color: Subtle silver (#A8A9AD) for highlights and interactive elements.
- Font: 'SF Pro Display' (sans-serif) for headlines and body text, offering a clean and modern aesthetic.
- Use Heroicons/Lucide-react for minimalistic and consistent icons throughout the app.
- Main screen: vertical scrolling feed with post-'moment' cards with 3D effect. Bottom navigation with glass/blur effect.
- Fluid, physics-based animations (Framer Motion) to simulate real-world interactions (buttons sinking, modals sliding with friction). Audio + haptic feedback on content reveal.