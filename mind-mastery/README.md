# Mind Mastery – Mental Wellness & Personal Growth

Mind Mastery is a modern, beginner-friendly, interactive mental wellness and personal development learning dashboard built with pure **HTML5**, **CSS3**, **JavaScript**, and browser **LocalStorage**.

> **Educational Disclaimer:** Mind Mastery is designed strictly for educational and self-development purposes. It does not provide medical diagnosis, clinical advice, therapy, or treatment.

---

## Folder Structure

```text
mind-mastery/
├── index.html   # Semantic HTML5 layout, sidebar navigation, topbar, and modal/toast shell
├── style.css    # Responsive CSS3 dashboard styling, animations, Light/Dark & print styles
├── script.js    # Bilingual (English & Telugu) lessons, Daily Challenges, Growth Journey, Audio & LocalStorage
└── README.md    # Project overview and run instructions
```

---

## Features & Sections

### 1. Animated Home Dashboard
- Inspirational nature-themed hero banner with floating decorative elements and daily motivational quote switcher
- Optional **Daily Learning Reminder** banner configurable in Settings
- Spotlight cards for **Daily Mind Challenge** and **Telugu Audio Lessons**
- **Learning Journey Timeline** showing progress across all 16 chapters
- Animated progress bars, milestone badge preview, and daily activity summary
- Daily learning goals, daily wellness tasks, and bilingual affirmations (**English & తెలుగు**)
- Visual quick access lesson cards and shortcuts to **Mindfulness Breathing**, **Journal**, **Quote Gallery**, and **Anger Pause Tool**

### 2. 16 Visual & Interactive Wellness & Skill Chapters (తెలుగు & English)
Every chapter includes a curated nature/lifestyle hero image (with inline SVG fallback illustration so images never break offline), a **Favorite Lesson** toggle, **8 structured sections**, a **Language Switcher** (`తెలుగు` | `English`), a **Chapter Completion Celebration**, and an **Interactive Exercise or Tool**:
1. **Overthinking** (Problem-Solving vs. Repetitive Thinking comparison + Control Sorter exercise)
2. **Negative Thinking** (Balanced Self-Talk Reframer exercise)
3. **Fear Management** (Safe First-Step Builder exercise)
4. **Stress Management** (2-Minute Stress Reset checklist)
5. **Anger Management** (Interactive **Anger Pause Tool** with countdown ring & calm communication reminders)
6. **Self-Confidence** (Small Win Logger saved to Journal)
7. **Emotional Intelligence** (Empathy Response Check exercise)
8. **Mindfulness** (Interactive **Gentle Breathing Tool** without breath-holding + **5-4-3-2-1 Grounding Activity**)
9. **Discipline & Focus** (Interactive **Focus Sprint Timer**)
10. **Mind Transformation** (**Daily Routine Plan**, **Weekly Review**, and **7-Day Healthy Habit Tracker**)
11. **Speaking Skills** (8 interactive sub-lessons + Self-Introduction Practice, Random Topic Generator & Daily 5-Minute Speaking Challenge)
12. **Communication Skills** (10 interactive sub-lessons + EN/తెలుగు Conversation Mode, Daily Conversation Scenarios & Interview Practice Lessons)
13. **Social Skills & Relationship Building** (Respectful & Safe Social Choice exercise)
14. **Listening & Understanding People** (Clarifying Question Switcher)
15. **Body Language & Confidence** (5-Point Posture & Presence Check)
16. **Leadership & Decision Making** (Decision Clarity Helper)

### 3. Daily Mind Challenge
- Automatically rotates to one fresh, safe, real-life thinking challenge each calendar day
- Covers **Overthinking, Fear, Anger, Confidence, Focus, Emotional Intelligence, Speaking Skills, Communication Skills, Social Skills, Listening, Body Language, and Leadership & Decisions**
- Includes English & Telugu explanations, step-by-step instructions, optional reflection note, duplicate-completion protection, challenge history, skill-area progress bars, and motivational completion messages

### 4. My Growth Journey
- Displays **My Starting Point**, **My Progress Today**, **My Next Learning Goal**, **My Achievements** (10 milestone badges), and **My Learning Journey** chronological timeline
- Automatic **Weekly (7-Day)** and **Monthly (30-Day)** learning summaries, **Lessons Learned** key takeaways, **Personal Reflection Notes**, **Favorite Lessons & Quotes**, **JSON Export**, and **Printable Personal Growth Summary**

### 5. Telugu Audio Lessons
- Chapter-by-chapter narration in **Telugu** and **English** using the browser `SpeechSynthesis` API (and structured via `RECORDED_AUDIO_FILES` for future recorded MP3/OGG audio files)
- Automatic detection of Telugu voice availability with clear status feedback when Telugu TTS is unavailable
- **Play**, **Pause**, **Resume**, **Stop**, **Playback Speed** (`0.75x`–`1.3x`), live **Audio Progress Bar**, and real-time highlighting of the currently spoken section

### 6. Quote Gallery, Mood Tracker, Journal & Personal Tools
- **Personal Learning Roadmap:** 3-stage beginner-to-mastery progression with recommended next lesson
- **Personal Goal Setting:** Daily, weekly, and monthly goals with editing, progress sliders, and completion history
- **Weekly Review System:** 7-day activity chart, completed lessons summary, weekly reflections archive, and next week's focus
- **Practice & Revision Center:** Revisit completed/saved lessons, active recall quiz, conversation dialogue revision, and important revision notes
- **Smart Search:** Instant highlighted search across all 16 chapters, 18 sub-lessons, dialogues, challenges, quotes, affirmations, journal entries, goals, and notes (shortcut `/`)
- **Relaxation & Reset Center:** Gentle breathing, 5-4-3-2-1 grounding, 20-20-20 eye rest timer, shoulder/neck stretch guide, offline calming ambient sounds (Web Audio), and guided mindfulness scripts
- **Achievements & Certificates:** Non-competitive milestone badges with unlock dates and printable Completion Certificates
- **Accessibility & Reading Mode:** Adjustable text size (`100%`–`122%`), comfortable warm reading mode, reduced motion toggle, high-contrast option, and keyboard shortcuts
- **Personal Learning Reminders & Data Backup:** Configurable reminders with optional permission-based browser notifications, granular JSON exports, and safe JSON backup restore
- **Inspirational Quote Gallery, Mood Tracker & Personal Journal:** Categorized reflections, prompt helpers, and local persistence

---

## How to Run

No installation, build step, or backend server is required.

### Option 1: Open Directly in Browser
1. Open the `mind-mastery` folder.
2. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Run with a Local Development Server (Optional)
Using VS Code Live Server or Python:

```bash
cd mind-mastery
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
