# Window Visualiser MVP - Implementation Plan

## Overview
Break down the MVP into small, testable increments. Each step should be completable in 15-30 minutes and produce something verifiable.

---

## Phase 1: Foundation (30-45 min)

### Step 1: Environment Setup ✅
- [x] Create Supabase project
- [x] Set up storage bucket for house images
- [x] Get Supabase URL and anon key
- [x] Get Fal.ai API key
- [x] Add environment variables to `.env.local`:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `FAL_KEY`

### Step 2: Install Dependencies ✅
- [x] Install Supabase client: `@supabase/supabase-js`
- [x] Install Fal.ai client: `@fal-ai/serverless-client`
- [x] Verify all packages installed and app still runs

---

## Phase 2: Upload Flow (45-60 min)

### Step 3: Basic UI Layout ✅
- [x] Clean up default Next.js homepage
- [x] Add simple header: "Window Visualiser"
- [x] Create main container with centered layout
- [x] Add basic styling (Tailwind already configured)

### Step 4: Image Upload Component ✅
- [x] Create dropzone UI (drag-and-drop or click to upload)
- [x] Handle file selection
- [x] Show image preview immediately after upload
- [x] Add basic validation (file type, size limit ~5MB)
- [x] Test: Can select and preview image locally (no upload yet)

### Step 5: Supabase Upload Integration ✅
- [x] Initialize Supabase client
- [x] Create function to upload image to Supabase storage
- [x] Generate unique filename (e.g., timestamp + uuid)
- [x] Get public URL after upload
- [x] Store URL in component state
- [x] Test: Image uploads and you can access the URL

---

## Phase 3: Style Selection (20-30 min)

### Step 6: Window Style UI ✅
- [x] Create two style cards/buttons:
  - "Modern Anthracite Grey Flush Casement"
  - "Classic White Casement"
- [x] Add thumbnail placeholders (or simple icons)
- [x] Style cards with hover effects
- [x] Make cards only clickable after image is uploaded
- [x] Test: Cards display and are clickable

### Step 7: Selection State ✅
- [x] Track which style is selected
- [x] Add visual feedback for selection
- [x] Add loading state for when generation is in progress
- [x] Disable cards during generation
- [x] Test: Click detection works, UI updates correctly

---

## Phase 4: API & Generation (45-60 min)

### Step 8: Create API Route Stub ✅
- [x] Create `/app/api/generate/route.ts`
- [x] Accept POST with `{ imageUrl, styleId }`
- [x] Return mock response initially
- [x] Test with frontend: request fires and returns

### Step 9: Build Prompt Logic ✅
- [x] Create prompt template constants
- [x] Map styleId to style descriptions
- [x] Build final prompt by combining template + style
- [x] Log constructed prompt
- [x] Test: Verify prompts look correct

### Step 10: Integrate Fal.ai ✅
- [x] Initialize Fal client with API key
- [x] Identify correct Fal.ai model (`fal-ai/nano-banana-pro/edit`)
- [x] Make test call with a sample image URL
- [x] Return generated image URL
- [x] Add error handling and timeout
- [x] Test: Call API manually, verify it generates an image

### Step 11: Connect Frontend to API ✅
- [x] Make fetch call from frontend when style is clicked
- [x] Pass uploaded image URL and styleId
- [x] Show loading spinner during generation
- [x] Store result image URL in state
- [x] Test: End-to-end generation works

---

## Phase 5: Results Display (20-30 min)

### Step 12: Display Results ✅
- [x] Display original image and generated image side by side
- [x] Add labels: "Original" and "With New Windows"
- [x] Ensure images are same size/aspect ratio
- [x] Test: Both images display correctly

### Step 13: Download Functionality ✅
- [x] Add "Download Result" button
- [x] Implement download trigger (create anchor, click programmatically)
- [x] Test: Downloads generated image with sensible filename

---

## Phase 6: Polish (30-45 min)

### Step 14: Error Handling
- [ ] Add error states for upload failures
- [ ] Add error states for generation failures
- [ ] Show user-friendly error messages
- [ ] Add retry mechanism or "Try Again" button
- [ ] Test: Simulate failures, check UX

### Step 15: Loading States & UX Polish
- [ ] Add skeleton loaders where appropriate
- [ ] Ensure all buttons have proper states (hover, disabled, loading)
- [ ] Add smooth transitions between steps
- [ ] Test user flow from start to finish

### Step 16: Final Touches
- [ ] Add instructions/help text where needed
- [ ] Optimize image sizing/compression
- [ ] Test with 2-3 different house photos
- [ ] Ensure responsive on desktop
- [ ] Quick accessibility check (keyboard nav, labels)

---

## Testing Checklist

After implementation, verify:
- [ ] Upload works with different image formats (jpg, png)
- [ ] Both window styles generate different results
- [ ] Original and generated images display side by side
- [ ] Download produces correct file
- [ ] Error states display properly
- [ ] Loading states are clear
- [ ] Works in Chrome and Safari (desktop)

---

## Estimated Total Time: 3-5 hours

Should be completable in a single focused day. Each step is independently testable, so you can pause anywhere and pick up later.

---

## Notes for Implementation

**Keep it simple:**
- No database needed (just storage)
- No state management library (useState is fine)
- Inline styles/Tailwind only
- No complex animations
- Hardcode everything that can be hardcoded

**Known risks:**
- Fal.ai generation quality/speed
- Prompt engineering may need iteration
- Image size handling (very large uploads)

**If you get stuck:**
- Test Fal.ai API in isolation first (Postman/curl)
- Use placeholder images if Supabase isn't cooperating
- Mock the API route with setTimeout if Fal.ai is slow

