# E-commerce Backend API Documentation (v1)

Base URL: `http://localhost:5000/api/v1`

## Response Format
All responses follow a consistent JSON structure:
```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```
Validation/client/server errors:
```json
{
  "success": false,
  "message": "...",
  "errors": [{ "field": "...", "message": "..." }]
}
```

## Endpoints

### Health
- `GET /health` — Public basic health check
- `GET /health/detailed` — Public health + MySQL connectivity + memory

### Authentication
- `POST /auth/login` — Login with `{ email, password }` → returns `{ token, refreshToken, user }`
- `POST /auth/refresh` — Rotate `{ refreshToken }` → returns new `{ token, refreshToken, user }`
- `POST /auth/logout` — **(Bearer JWT)** Revoke refresh token(s)
- `GET /auth/me` — **(Bearer JWT)** Returns authenticated user (`id`, `email`, `name`, `role`, `isActive`)

### Products & Categories
- `GET /products` — Public list (active only) with `page`, `limit`, `search`, `category` (id or slug), `featured`, `sortBy` (`createdAt|price|name|stock`), `sortOrder` (`asc|desc`)
- `GET /products/admin` — **(Admin/Staff)** Full product list with `page`, `limit`, `search`, `includeInactive` (`true` default, or `false`), `isActive` (`true|false`)
- `GET /products/:slug` — Public product details (active only) with images, variants, pricing
- `GET /categories` — Public active categories
- `POST /categories` — **(Admin/Staff)** Create category
- `POST /products` — **(Admin/Staff)** Create product with images, variants, inventory
- `PUT /products/:id` — **(Admin/Staff)** Update product
- `PATCH /products/:id/status` — **(Admin/Staff)** Toggle `isActive`
- `DELETE /products/:id` — **(Admin)** Soft-delete (`isActive: false`)

### Customers (Admin/Staff only)
- `POST /customers` — Create customer (BD phone normalized to `01XXXXXXXXX`, duplicate check)
- `GET /customers` — Paginated list with `search`
- `GET /customers/:id` — Customer details, addresses, recent orders
- `PUT /customers/:id` — Update customer or add address (`addAddress`)

### Orders
- `POST /orders` — Public order placement (BD phone/address validation, backend price/discount/delivery calculation, transactional stock deduction)
- `GET /orders/track/:orderNumber?phone=01XXXXXXXXX` — Public order tracking (requires valid BD customer phone verification; rate-limited to 15 req/15min; excludes sensitive customer phone/email/street address)
- `GET /orders` — **(Admin/Staff)** Paginated list with `status`, `deliveryArea`, `search`
- `GET /orders/:id` — **(Admin/Staff)** Full order details + status history
- `PATCH /orders/:id/status` — **(Admin/Staff)** Transition status (`PENDING -> CONFIRMED -> SHIPPED -> DELIVERED`, or `-> CANCELLED` which restores stock)
- `PATCH /orders/:id/cancel` — **(Admin/Staff)** Cancel order and restore stock

### Store Settings
- `GET /settings/public` — Public store branding & delivery charge settings
- `GET /settings` — **(Admin/Staff)** Get store & delivery charge settings
- `PUT /settings` — **(Admin)** Update store & delivery charge settings

### Conversational AI Landing Page Design Engine (Admin Only)

All endpoints below require `Authorization: Bearer <token>` with `ADMIN` role.
Base prefix: `/api/v1/admin/ai/conversation`

#### `POST /admin/ai/conversation/chat`
Rate-limited by `aiLandingLimiter` (20 req / 15 min per admin).

**Request Body:**
```json
{
  "message": "I need a premium landing page for a herbal supplement targeting customers in Bangladesh.",
  "sessionId": "optional-uuid-to-continue-session",
  "productId": "optional-product-uuid",
  "referenceImage": { "url": "/uploads/ref.png" },
  "referenceImages": [{ "base64": "...", "mimeType": "image/jpeg" }],
  "currentDraft": {},
  "save": false,
  "forceGenerate": false
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "AI response generated",
  "data": {
    "sessionId": "uuid",
    "responseType": "conversation | clarification | design_plan | page_generated | page_updated",
    "message": "Natural conversational reply in English or Bengali",
    "designPlan": {
      "concept": "...",
      "layoutComposition": "...",
      "colorStrategy": "...",
      "typographyHierarchy": "...",
      "visualHierarchy": "...",
      "imagePlacement": "...",
      "sectionStrategy": "...",
      "conversionStrategy": "...",
      "targetAudience": "...",
      "estimatedSections": ["hero", "benefits", "product", "features", "offer", "reviews", "faq"]
    },
    "draft": null,
    "patchSections": null,
    "saved": false,
    "followUpSuggestions": ["...", "..."],
    "referenceAnalysis": null,
    "model": "gemini-3.8-flash",
    "usage": {}
  }
}
```

- `responseType = "conversation"` or `"clarification"`: `draft` and `patchSections` are `null`.
- `responseType = "design_plan"`: `designPlan` is populated; `draft` is `null`.
- `responseType = "page_generated"`: `draft` contains the full validated landing page payload (including custom `siteConfig.theme` and per-section `style`).
- `responseType = "page_updated"`: `patchSections` contains only the modified sections, and `draft` contains the merged, validated full page payload.

#### Session & Draft Management
- `GET /admin/ai/conversation/sessions?limit=20` — List active design sessions for the current admin.
- `POST /admin/ai/conversation/sessions` — Create a new empty session (`{ productId? }`).
- `GET /admin/ai/conversation/sessions/:sessionId` — Retrieve a session with its message history, `designPlan`, and `lastDraft`.
- `DELETE /admin/ai/conversation/sessions/:sessionId` — Archive a session (`status: "archived"`).
- `GET /admin/ai/conversation/sessions/:sessionId/export` — Export session metadata, messages, `designPlan`, and `lastDraft`.
- `POST /admin/ai/conversation/sessions/:sessionId/save-draft` — Save `{ draft? }` (falls back to session `lastDraft`) without publishing.
- `POST /admin/ai/conversation/sessions/:sessionId/publish` — Publish `{ draft? }` (falls back to session `lastDraft`) to the live storefront.
