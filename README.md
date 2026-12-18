# PixelCraft — Full-Stack Canva Clone

PixelCraft is a visual design and graphics platform inspired by Canva. It delivers an interactive browser-based canvas editor with vector shapes, in-place typography, image filters and transforms, snapping guidelines, multi-page slide decks, rich editable templates, history undo/redo, debounced autosave, and high-fidelity multi-format export (PNG, JPEG, WebP, SVG, PDF).

---

## Architecture Overview

```
+-----------------------------------------------------------------------------------------+
|                                    PixelCraft Client                                    |
|                                                                                         |
|  [ React 18 + Vite + Tailwind CSS + Lucide Icons + TanStack Query + React Router ]       |
|                                                                                         |
|  Zustand Stores:                                                                        |
|  - useEditorStore: Canvas instance, active page, active tool, selection, zoom, pan    |
|  - useHistoryStore: Undo/redo snapshot stack, debounce capture, revision tracker        |
|  - useAuthStore: Current user, session status, login/logout                             |
|                                                                                         |
|  Fabric.js Canvas Engine:                                                               |
|  - In-place text editing (Textbox) with Google Fonts                                    |
|  - Custom vector shapes (Rect, Rounded, Circle, Ellipse, Triangle, Star, Line, Arrow)   |
|  - Image uploads, filters, flips, opacity, and positioning                              |
|  - Freehand drawing mode with customizable brush color & size                           |
|  - Snapping guidelines (center X/Y & canvas edges)                                      |
|  - Serialization & restoration (JSON)                                                   |
|  - Multi-format high-res raster (PNG, JPEG, WebP), vector (SVG), and multi-page PDF     |
+--------------------------------------------+--------------------------------------------+
                                             | HTTP / HttpOnly Cookie Auth / REST API
+--------------------------------------------v--------------------------------------------+
|                                    PixelCraft Server                                    |
|                                                                                         |
|  [ Node.js + Express + MongoDB + Mongoose + JWT + Multer + Zod + Swagger OpenAPI ]      |
|                                                                                         |
|  REST API Endpoints (/api/v1):                                                          |
|  - /auth       : register, login, logout, me, session check                             |
|  - /projects   : CRUD, duplicate, search, favorite, versioning, optimistic concurrency  |
|  - /templates  : categorized seed templates, instant clone to user project             |
|  - /assets     : secure upload (PNG/JPEG/WebP/SVG), user media gallery, deletion        |
|  - /folders    : design folder organization                                             |
|  - /ai         : text suggestions, social platform auto-resize presets                  |
|  - /docs       : interactive Swagger / OpenAPI documentation                            |
+-----------------------------------------------------------------------------------------+
```

---

## Key Features

### 1. Interactive Canvas Editor
- **Fabric.js Object Model**: True vector shapes, native text boxes with cursor editing, drag-and-drop manipulation, multi-select, and transform handles.
- **Typography Suite**: In-place editing, Google WebFonts (Montserrat, Inter, Roboto, Poppins, Playfair Display, Oswald, Dancing Script, Merriweather), font size, weight, italic, underline, alignment (left, center, right, justify), text color, and spacing.
- **Vector Elements**: Rectangle, rounded rectangle with customizable corner radius, circle, ellipse, triangle, 5-point star, line, and arrow.
- **Media Uploads & Transforms**: Upload PNG, JPEG, WebP, SVG images up to 10MB; flip horizontally/vertically; adjust opacity; transform and arrange.
- **Freehand Drawing Brush**: Toggle drawing mode with custom stroke width and color picker.
- **Snapping Guidelines**: Real-time visual alignment lines when objects snap to the horizontal/vertical center or canvas boundaries.
- **Keyboard Shortcuts**:
  - `Ctrl/Cmd + Z`: Undo
  - `Ctrl/Cmd + Shift + Z` or `Ctrl + Y`: Redo
  - `Ctrl/Cmd + D`: Duplicate selection
  - `Ctrl/Cmd + C`: Copy
  - `Ctrl/Cmd + V`: Paste
  - `Delete` or `Backspace`: Delete selected object
  - `Escape`: Deselect active object
  - `Ctrl/Cmd + S`: Manual Save

### 2. Layers & Properties Panel
- **Dedicated Layers Panel**: Visual layer stack (top-to-bottom); select layers from list; reorder stacking order (forward, backward, to front, to back); toggle visibility (hide/show); toggle lock/unlock; delete layer.
- **Contextual Properties Panel**: Dynamically switches based on selection (Text controls, Shape fill/stroke/radius, Image transforms, Canvas alignment relative to artboard).

### 3. Multi-Page Designs & Presentations
- Bottom filmstrip navigator to add pages, duplicate slides, delete pages, reorder pages, and switch between pages with instant state saving.

### 4. Template Gallery
- Seeded with 8 production-grade templates:
  - Modern Minimalist Instagram Post (1080×1080)
  - Cyber Neon Tech YouTube Thumbnail (1280×720)
  - Bold Creative Poster (1200×1600)
  - Clean Executive Presentation Deck (1920×1080, Multi-page)
  - Instagram Story Flash Sale (1080×1920)
  - Minimalist Business Card (1050×600, Double-sided)
  - Elegant Wedding Invitation (1200×1600)
  - Modern Professional Certificate (1920×1080)
- Search templates by title, description, or tag, filter by category pill, and clone directly into an editable project.

### 5. Multi-Format Export Engine
- **PNG**: Standard (1x), Retina HD (2x), Print Ultra (3x) with optional transparent background.
- **JPEG**: Adjustable compression quality (0.8–1.0) with clean background fill.
- **WebP**: Modern high-compression web format.
- **SVG**: Clean vector output preserving XML paths and typography.
- **PDF**: Multi-page document export (jsPDF) bundling all project pages into a unified presentation file.
- Export excludes selection handles, bounding boxes, guidelines, and editor chrome.
- Confetti celebration burst on export completion.

### 6. Persistence & Autosave
- Versioned project documents in MongoDB with optimistic concurrency conflict detection.
- Debounced autosave (1.5 seconds) so continuous interactions don't flood the server.
- Full project duplication and restore on browser reload.

---

## Quickstart & Setup

### Prerequisites
- Node.js >= 18
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### 1. Clone & Install
```bash
cd "canva clone"
npm install
```

### 2. Configure Environment
A default `.env.example` is provided. Create `.env` if custom values are needed:
```bash
cp .env.example .env
```

### 3. Seed Starter Templates
```bash
npm run seed --workspace=server
```

### 4. Start Development Servers
Run both backend API and frontend Vite server concurrently with a single command:
```bash
npm run dev
```
- **Frontend App**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000/api/v1`
- **Swagger OpenAPI Docs**: `http://localhost:5000/api/v1/docs`

---

## Automated Test Suites

Run all tests across the server and client:
```bash
npm test
```

Or run individually:
```bash
# Server API & 14-Step E2E User Journey Test Suite (20 tests)
npm run test:server

# Client Store, Canvas & History Test Suite (16 tests)
npm run test:client
```

---

## Verification Matrix

| Acceptance Criterion | Verification Status | Test Suite Reference |
| :--- | :---: | :--- |
| User registration, login, JWT HttpOnly cookie | **PASSED** | `server/test/api.test.js` |
| Project creation from preset formats & templates | **PASSED** | `server/test/e2e-workflow.test.js` |
| Text creation, in-place edit, and font families | **PASSED** | `client/src/test/canvasUtils.test.js` |
| Vector shapes (rect, circle, star, triangle, line) | **PASSED** | `client/src/test/canvasUtils.test.js` |
| Layer ordering, visibility toggling & locking | **PASSED** | `server/test/e2e-workflow.test.js` |
| Undo & redo history engine with stack restoration | **PASSED** | `client/src/test/historyStore.test.js` |
| Multi-page design documents & page switching | **PASSED** | `client/src/test/editorStore.test.js` |
| Debounced autosave with version increments | **PASSED** | `server/test/e2e-workflow.test.js` |
| Project reload with full document restoration | **PASSED** | `server/test/e2e-workflow.test.js` |
| Independent project duplication without mutating original | **PASSED** | `server/test/e2e-workflow.test.js` |
| Multi-format export (PNG, JPEG, WebP, SVG, PDF) | **PASSED** | `client/src/utils/exportUtils.js` |
