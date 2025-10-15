```txt
npm install
npm run dev
```

```txt
npm run deploy
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiation `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```

### API Routes (v1)

- `GET /v1/subscriptions/autocomplete`
  - Params: `q` (required), `limit` (default 10, max 20), optional: `country`, `currency`
  - Current response:
    ```json
    []
    ```

- `GET /v1/subscriptions/search`
  - Params: `q` (optional), `merchant_id`, `billing_interval`, `price_min`, `price_max`, `category`, `currency`, `limit`, `cursor`, `sort`
  - Current response:
    ```json
    { "items": [], "nextCursor": null }
    ```

- `GET /v1/subscriptions/{subscriptionId}`
  - Current response:
    ```json
    { "error": { "code": "NOT_FOUND", "message": "Not found" } }
    ```

- `GET /v1/merchants/{merchantId}`
  - Current response:
    ```json
    { "error": { "code": "NOT_FOUND", "message": "Not found" } }
    ```

- `GET /v1/merchants/{merchantId}/subscriptions`
  - Params: `limit` (default 25, max 100), `cursor`
  - Current response:
    ```json
    { "items": [], "nextCursor": null }
    ```

Notes:
- These endpoints return basic responses for initial testing, will change as search is implemented.