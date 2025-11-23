Ultra-Lean MVP PRD

Window Visualiser – Demo Version
Goal: Build a working prototype in 1–2 days

1. Purpose

Create a minimal interactive demo that shows:
	•	A homeowner can upload a picture of their house
	•	Choose a window style from two options
	•	AI updates the windows in the photo
	•	A realistic before/after result is shown

This MVP exists only to demonstrate feasibility and wow the window business owner. It is not intended for public release.

⸻

2. Scope (MVP)

In scope
	•	Landing page with a simple uploader
	•	Store uploaded image in Supabase
	•	Two hard-coded window styles (with pre-written prompts)
	•	On click, call Fal.ai for image-to-image generation
	•	Display a before/after slider
	•	Allow downloading the result

Out of scope (for MVP)
	•	Authentication
	•	Multi-company support
	•	Product catalogue management
	•	User accounts
	•	Lead capture
	•	Masking / selection tools
	•	Automatic prompt generation
	•	Payment
	•	Any admin panel

Keep the MVP brutally simple.

⸻

3. User Flow

Step 1 – Upload

User lands on a single clean page and sees:

“Upload a photo of your house”
	•	Large dropzone
	•	Upload → preview immediately shown on page

Step 2 – Choose a window type

Two large buttons / cards:
	1.	Modern Anthracite Grey Flush Casement
	2.	Classic White Casement

Each has a short preview thumbnail.

Step 3 – Generate

User taps one of the styles:
	•	Show loading spinner
	•	Send request to Fal.ai with:
	•	uploaded house image URL
	•	preset prompt for chosen style

Step 4 – Show Result

Once Fal.ai returns the edited image:
	•	Display it side-by-side with original
	•	Include a simple before/after slider
	•	Provide button: “Download Edited Image”

That’s it.
The demo ends here.

⸻

4. Hard-coded Prompt Templates

Use a single prompt template and inject the chosen style.

Global prompt template

“Replace the windows on the house with [STYLE_PROMPT]. Keep all other parts of the house unchanged including brickwork, roof, doors, plants, lighting and perspective. Maintain existing window openings and proportions.”

Style 1 Prompt

Modern Anthracite Flush Casement

“modern anthracite grey flush uPVC casement windows with slim frames, no glazing bars, clear reflective glass”

Style 2 Prompt

Classic White Casement

“classic white uPVC casement windows with slightly thicker frames and two-pane casement openings”

These should produce consistent enough results for a demo.

⸻

5. Technical Outline

Frontend – Next.js
	•	/ (home page)
	•	Image upload component
	•	Two style buttons
	•	Before/after display

Backend / API routes

/api/generate
	•	Accepts:
	•	imageUrl
	•	styleId (1 or 2)
	•	Builds final prompt
	•	Calls Fal.ai model (image-to-image or editing endpoint)
	•	Returns edited image URL

Storage
	•	Supabase bucket uploads
	•	Upload the house image only; generated image may also be stored for convenience

⸻

6. Non-Functional Requirements
	•	Must work reliably on one or two typical house photos
	•	Keep UI extremely simple
	•	Generation time ideally under 10 seconds
	•	Desktop-first UI (demo on laptop)

⸻

7. Future Considerations (Post-Demo Only)

(Not to build now — just validation talking points.)
	•	Support for more window styles
	•	Company-specific branded version
	•	Lead capture
	•	Admin panel for window companies
	•	Automatic prompt extraction from product images
	•	Replace doors, cladding, fascia, rooflines, etc.

⸻

8. Success Criteria for the Demo

The window business owner should be able to:
	•	Upload a photo
	•	Click a style
	•	See a realistic AI edit
	•	Immediately understand the value in selling this to their customers

If you want, I can now write:
	•	A file/folder structure for Next.js
	•	The Supabase schema (very tiny)
	•	The /api/generate route stub
	•	The frontend upload + style selector component