# project-bills-api
A Cloudflare Workers API for retrieving subscription and merchant data. Provides endpoints for searching and retrieving subscription plans and merchant details, with support for filtering, pagination and full-text search.


## Development
```txt
pnpm install
pnpx wrangler dev --env=test
```

## Known issues
- If the search agent attempts to insert a subscription named with an ID that already exists in the DB, it will overwrite the existing one, and reassign it to the new merchant. IDs are expected to be unique, and scoped per merchant (i.e. using the format <merchant_slug>-<subscription_slug>) to avoid collisions. However, collisions are not detected or handled currently.

## Endpoint (v1)
### Development
```
https://project-bills-api-test.calamari.workers.dev/v1
```

## API Routes (v1)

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

- `GET /v1/merchants/{merchantSlug}`
  - Returns: combined merchant details and subscriptions from the database
  - Example response (200):
    ```json
    {
      "merchant": {
        "id": "431953cef7cc502fdd942148f434765180bc389b47d99edadffff07f261a3e28",
        "slug": "spotify",
        "name": "Spotify",
        "logoPath": "/logos/spotify.com",
        "website": "https://www.spotify.com",
        "country": "US",
        "categories": [
          "Music streaming",
          "Audio streaming",
          "Entertainment"
        ],
        "counts": {
          "subscriptions": 5
        }
      },
      "subscriptions": [
        {
          "id": "spotify-audiobooks-access",
          "name": "Audiobooks Access",
          "billing": {
            "interval": "monthly",
            "price": 9.99,
            "currency": "USD"
          }
        },
        {
          "id": "spotify-duo",
          "name": "Duo",
          "billing": {
            "interval": "monthly",
            "price": 16.99,
            "currency": "USD"
          }
        },
        {
          "id": "spotify-family",
          "name": "Family",
          "billing": {
            "interval": "monthly",
            "price": 19.99,
            "currency": "USD"
          }
        },
        {
          "id": "spotify-individual",
          "name": "Individual",
          "billing": {
            "interval": "monthly",
            "price": 11.99,
            "currency": "USD"
          }
        },
        {
          "id": "spotify-student",
          "name": "Student",
          "billing": {
            "interval": "monthly",
            "price": 5.99,
            "currency": "USD"
          }
        }
      ]
    }
    ```
  - Errors:
    ```json
    { "error": { "code": "NOT_FOUND", "message": "Not found" } }
    ```

- `GET /v1/merchants/{merchantSlug}/update`
  - Triggers a fresh search via the AI agent and persists results, then returns the latest data
  - Example response (200): same as above
  - Errors:
    ```json
    { "error": { "code": "INTERNAL_SERVER_ERROR", "message": "Internal server error" } }
    ```

- `GET /v1/logos/{merchantDomain}`
  - Returns the merchant's logo image file
  - Example response (200): 
    ``` json
    {
      "message": "Logo updated",
      "logoPath": "/logos/spotify.com"
    }
    ```
  - Errors:
    ```json
    { "error": { "code": "NOT_FOUND", "message": "Not found" } }
    ```

- `GET /v1/logos/{merchantDomain}/update` 
  - Triggers a fresh logo fetch from logo.dev and persists to storage, then returns the latest logo
  - Example response (200): image/webp file
  - Errors:
    ```json
    { "error": { "code": "INTERNAL_SERVER_ERROR", "message": "Internal server error" } }
    ```

Notes:
- Subscriptions endpoints currently return stub responses; merchant routes are implemented and return live data.