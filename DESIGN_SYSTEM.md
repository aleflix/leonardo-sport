# Sport Network - Design System

## Brand Identity

### Logo
- **File**: [LOGO SPORTNETWORK SFUMATO.png](LOGO SPORTNETWORK SFUMATO.png)
- **Wordmark**: "SPORT NETWORK" con gradient blu-verde
- **Icon**: Network symbol (petali/raggi) integrato nella lettera "O" di "WORK"
- **Stile**: Modern, clean, con sfumatura che rappresenta connessione e crescita

### Color Palette

**Primary Gradient** (da usare per hero sections, headers, CTAs principali)
```css
background: linear-gradient(135deg, #003366 0%, #00A3A3 50%, #7CB342 100%);
```

**Colori Primari:**
- **Navy Blue (Dark)**: `#003366` - Base, testi su sfondi chiari
- **Teal**: `#00A3A3` - Elementi interattivi, links
- **Lime Green**: `#7CB342` - Accenti, success states, CTAs

**Colori Secondari:**
- **Blue Variants**:
  - Light: `#0055A3`
  - Medium: `#004080`

- **Green Variants**:
  - Light: `#9CCC65`
  - Medium: `#689F38`

**Colori di Sistema:**
- **Success**: `#7CB342` (Lime Green)
- **Warning**: `#FFA726` (Orange)
- **Error**: `#EF5350` (Red)
- **Info**: `#00A3A3` (Teal)

**Neutrali:**
- White: `#FFFFFF`
- Light Gray: `#F5F5F5`
- Medium Gray: `#BDBDBD`
- Dark Gray: `#424242`
- Black: `#212121`

## Typography

### Font Stack (da definire con Leonardo)
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
```

### Heading Sizes
- **H1**: 2.5rem (40px) - Page titles
- **H2**: 2rem (32px) - Section titles
- **H3**: 1.5rem (24px) - Subsection titles
- **H4**: 1.25rem (20px) - Card titles
- **H5**: 1rem (16px) - Small headings
- **Body**: 1rem (16px) - Regular text
- **Small**: 0.875rem (14px) - Captions, labels

## Components

### Buttons
**Primary Button** (Gradient)
```css
background: linear-gradient(135deg, #00A3A3, #7CB342);
color: white;
border-radius: 8px;
padding: 12px 24px;
```

**Secondary Button**
```css
background: transparent;
border: 2px solid #00A3A3;
color: #00A3A3;
border-radius: 8px;
padding: 12px 24px;
```

### Cards
```css
background: white;
border-radius: 12px;
box-shadow: 0 2px 8px rgba(0, 51, 102, 0.1);
padding: 24px;
```

### Event Cards
- **Image**: Top, aspect ratio 16:9
- **Category Badge**: Gradient background, top-left overlay
- **Title**: H4, Navy Blue
- **Date/Location**: Small, Medium Gray
- **CTA**: Primary button, bottom

## Layout

### Spacing Scale
- **xs**: 4px
- **sm**: 8px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px
- **2xl**: 48px
- **3xl**: 64px

### Breakpoints (Mobile-First)
```css
/* Mobile First */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
```

## Icons
- **Library**: Lucide React (già installato)
- **Style**: Outline style, 24px default
- **Color**: Inherit from parent or use Teal (#00A3A3)

## Sport Category Icons
Le seguenti categorie sportive dovranno avere icone dedicate:
1. **Trekking**: 🥾 Hiking boot / Mountain
2. **Beach Volley**: 🏐 Volleyball
3. **Padel**: 🎾 Tennis racket / Paddle
4. **Calcetto**: ⚽ Football/Soccer
5. **Running**: 🏃 Runner
6. **Sci/Snowboard**: 🎿 Skiing / Snowboard

## Images & Media

### Event Images
- **Aspect Ratio**: 16:9
- **Min Size**: 1200x675px
- **Max File Size**: 2MB
- **Format**: JPG, PNG, WebP

### Gallery Photos
- **Aspect Ratio**: 4:3 or 1:1
- **Min Size**: 800x600px
- **Max File Size**: 1MB
- **Format**: JPG, PNG, WebP

### Logo Usage
- **Min Width**: 200px
- **Clear Space**: Minimum 24px around logo
- **Background**: Works on white, light backgrounds, or with gradient overlay

## Accessibility

### Color Contrast
- Text on white: Use Navy Blue (#003366) - WCAG AA compliant
- White text: Use on Teal (#00A3A3) or darker - WCAG AA compliant
- Links: Teal (#00A3A3) with underline on hover

### Focus States
```css
outline: 2px solid #00A3A3;
outline-offset: 2px;
```

### Alt Text
- All images must have descriptive alt text
- Icons must have aria-labels when interactive

## Animation

### Transitions
```css
transition: all 0.3s ease;
```

### Hover Effects
- **Buttons**: Scale(1.05) + brightness increase
- **Cards**: Lift with shadow increase
- **Links**: Color transition + underline

## PWA Specific

### App Icon
- **Sizes**: 192x192, 512x512
- **Format**: PNG with transparent background
- **Design**: Logo centered on gradient background

### Splash Screen
- **Background**: Gradient (Navy to Lime Green)
- **Logo**: Centered, white version
- **Tagline**: "Insieme possiamo creare un ambiente più sano, coeso e stimolante!"

## Brand Voice

### Tone
- Friendly and welcoming
- Active and energetic
- Inclusive and community-focused
- Professional but not corporate

### Key Messages
- "Benessere dei dipendenti"
- "Connettere colleghi attraverso lo sport"
- "People Healthcare, Leadership Development, Team Building"
- "Human Relationships, Employer Branding"

## Reference Files
- Logo: [LOGO SPORTNETWORK SFUMATO.png](LOGO SPORTNETWORK SFUMATO.png)
- Background/Colors: [SFONDO SPORTNETWORK.pdf](SFONDO SPORTNETWORK.pdf)
- Flyer: [FLYER SPORTNETWORK_2025_PRINT.pdf](FLYER SPORTNETWORK _2025_PRINT.pdf)
