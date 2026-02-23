## Packages
framer-motion | Smooth animations for chat bubbles, page transitions, and loading states
recharts | Beautiful charts for the Analytics/Privacy dashboard
date-fns | Formatting dates for chat timestamps and last clicked times
react-markdown | Rendering structured text, code blocks, and links in JARVIS responses
remark-gfm | GitHub flavored markdown support for tables and task lists in chat

## Notes
- App uses system preference for dark mode by default but supports manual toggle.
- Voice input uses native `window.SpeechRecognition` or `webkitSpeechRecognition`.
- SSE Streaming is handled via native fetch `response.body.getReader()` in the chat hook.
- The `lucide-react` icons are heavily utilized for the iPhone-like minimalist aesthetic.
