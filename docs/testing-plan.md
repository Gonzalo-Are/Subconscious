# Testing Plan – Project Bills

## Overview

This document describes the existing unit and integration tests across the **project-bills** monorepo. Tests are organized by application (`api`, `mobile`) and categorized by the feature/module they cover.

---

## Test Framework Summary

| App | Framework | Runner | Config |
|-----|-----------|--------|--------|
| `apps/api` | Vitest | Cloudflare Workers Pool | `vitest.config.ts` |
| `apps/mobile` | Jest | jest-expo | `package.json` (jest config) |

---

## API Tests (`apps/api/test/`)

### 1. Environment Sanity Check

| File | `test/index.test.ts` |
|------|----------------------|
| **Purpose** | Verify Cloudflare test environment is correctly initialized |

| Test Case | What It Validates |
|-----------|-------------------|
| `should pass` | Basic arithmetic (sanity) |
| `has access to environment variables` | `env` object from `cloudflare:test` is defined |

---

### 2. Agent Runner Helpers (Unit)

| File | `test/agent/runner.unit.test.ts` |
|------|----------------------------------|
| **Module Under Test** | `src/agent/runner.ts` |
| **Functions Tested** | `parseModelJson`, `injectBudgetWarnings`, `truncatePreviousToolOutputs` |

| Test Case | Function | Input | Expected Return/Behavior |
|-----------|----------|-------|--------------------------|
| `parseModelJson parses pure JSON` | `parseModelJson` | `'{"a":1}'` | `{ a: 1 }` |
| `parseModelJson extracts JSON from mixed content` | `parseModelJson` | `'hello {"n":2} world'` | `{ n: 2 }` |
| `injectBudgetWarnings pushes messages at 0 and thresholds` | `injectBudgetWarnings` | Messages array, budget=0 or threshold | Appends system message with budget warning text |
| `truncatePreviousToolOutputs truncates tool outputs by id set` | `truncatePreviousToolOutputs` | Messages with long tool output, ID set | Truncates matching tool message content, leaves others intact |

---

### 3. Exa Search Tool (Unit)

| File | `test/agent/exa.tools.unit.test.ts` |
|------|-------------------------------------|
| **Module Under Test** | `src/agent/tools/exa.ts` |
| **Function Tested** | `search` |
| **Mocked** | `exa-js` module |

| Test Case | Input Args | Expected Behavior |
|-----------|------------|-------------------|
| `search merges optional arrays into options only when provided` | `{ query, includeDomains, includeText, excludeDomains: [], excludeText: undefined }` | Calls `searchAndContents` with query; includes `includeDomains`, `includeText` in options; omits empty/undefined fields (`excludeText`) |

---

### 4. Database Update (Integration)

| File | `test/agent/db.integration.test.ts` |
|------|-------------------------------------|
| **Module Under Test** | `src/db/update.ts` |
| **Function Tested** | `update` |
| **Setup** | Creates test schema (merchants, categories, subscriptions tables) |

| Test Case | Input Payload | Assertions |
|-----------|---------------|------------|
| `upserts merchant, categories, and subscriptions` | `{ merchant: { id, slug, name, ... }, subscriptions: [...] }` | Merchant row exists with correct `slug`; Subscription row exists with correct `id` and `interval` |

---

### 5. Merchant Agent Runner (Integration)

| File | `test/agent/merchant.integration.test.ts` |
|------|-------------------------------------------|
| **Module Under Test** | `src/agent/runner-merchant.ts` |
| **Function Tested** | `runMerchantAgent` |
| **Mocked** | `src/agent/llm` (OpenAI), `fetch` (logo fetching) |

| Test Case | Mock Setup | Return Object Fields Validated |
|-----------|------------|--------------------------------|
| `returns normalized merchant and falls back to default logo on fetch failure` | LLM returns merchant JSON; fetch returns 404 | `merchant.slug`, `merchant.logoPath` (default), `merchant.counts.subscriptions` |
| `saves a logo when fetch succeeds` | LLM returns merchant JSON; fetch returns OK with image | `merchant.logoPath` matches `/logos/...` pattern; fetch was called |

---

### 6. Subscriptions Agent Runner (Integration)

| File | `test/agent/subscriptions.integration.test.ts` |
|------|------------------------------------------------|
| **Module Under Test** | `src/agent/runner-subscriptions.ts` |
| **Function Tested** | `runSearchAgent` |
| **Mocked** | `src/agent/llm` (OpenAI) |

| Test Case | Mock Setup | Return Object Fields Validated |
|-----------|------------|--------------------------------|
| `returns normalized subscriptions and null nextCursor` | LLM returns subscription items JSON | `resp.items.length === 1`, `resp.nextCursor === null` |

---

### 7. SearchAgent End-to-End (Integration)

| File | `test/agent/search-agent.integration.test.ts` |
|------|-----------------------------------------------|
| **Modules Under Test** | `runner-merchant.ts`, `runner-subscriptions.ts`, `db/update.ts`, `search-index` |
| **Functions Tested** | `runMerchantAgent`, `runSearchAgent`, `update`, `upsertItem` |
| **Mocked** | `src/agent/llm`, `search-index.upsertItem` |

| Test Case | Flow | Assertions |
|-----------|------|------------|
| `orchestrates, saves to DB, and calls upsertItem` | Run merchant agent → run subscription agent → combine response → upsert to Typesense → update DB | `resp.merchant.slug` correct; `upsertItem` called; DB row exists with correct slug |

---

### 8. Error Cases (Integration)

| File | `test/agent/error-cases.integration.test.ts` |
|------|---------------------------------------------|
| **Modules Under Test** | `src/agent/runner.ts`, `search-index` |

| Test Case | Scenario | Expected Error |
|-----------|----------|----------------|
| `runAgent throws when tool budget exhausted without final JSON` | LLM always returns tool calls, never final JSON | Throws error matching `/failed to produce/i` |
| `typesense import error surfaces extra importResults details` | `documents.import` throws with `importResults` array | Throws error matching `/Import failed/` |

---

## Mobile Tests (`apps/mobile/`)

### Author: Kevin

#### 1. Money Formatting (Unit)

| File | `lib/__tests__/money.test.ts` |
|------|-------------------------------|
| **Module Under Test** | `lib/money.ts` |
| **Function Tested** | `formatAmountCents` |

| Test Case | Input (cents) | Expected Return |
|-----------|---------------|-----------------|
| `formats zero` | `0` | `"$0.00"` |
| `formats typical amounts` | `199`, `12345` | `"$1.99"`, `"$123.45"` |
| `handles rounding to two decimals` | `1`, `10` | `"$0.01"`, `"$0.10"` |
| `formats large values` | `100000` | `"$1000.00"` |

---

#### 2. Subscription Input Schema (Unit)

| File | `types/__tests__/subscription.test.ts` |
|------|----------------------------------------|
| **Module Under Test** | `types/subscription.ts` |
| **Schema Tested** | `newSubscriptionInputSchema` (Zod) |

| Test Case | Input Variation | Expected `safeParse` Result |
|-----------|-----------------|----------------------------|
| `accepts a valid input` | Valid object with all fields | `success: true` |
| `rejects when name is missing` | Omit `name` | `success: false` |
| `rejects negative amountCents` | `amountCents: -1` | `success: false` |
| `rejects invalid firstChargeDate format` | `"15/01/2025"` (not ISO) | `success: false` |
| `rejects invalid occurrence value` | `"daily"` (not in enum) | `success: false` |

---

#### 3. Deep Search Request (Unit)

| File | `lib/deep-search/__tests__/deepSearchRequest.test.ts` |
|------|-------------------------------------------------------|
| **Module Under Test** | `lib/deep-search/index.ts` |
| **Function Tested** | `deepSearchRequest` |
| **Mocked** | `global.fetch` |

| Test Case | Mock Response | Expected Behavior |
|-----------|---------------|-------------------|
| `returns JSON on success` | `{ ok: true }` | Returns parsed JSON; fetch called with correct endpoint/method/headers |
| `maps 500 to a friendly message` | `status: 500` | Throws `"We couldn't complete the deep search..."` |
| `maps 409 to a conflict message` | `status: 409` | Throws `"A matching merchant already exists..."` |
| `maps 400 to body message when present` | `status: 400`, body has `error.message` | Throws the body message |
| `maps 400 to default when body missing/unparsable` | `status: 400`, JSON parse fails | Throws `"Invalid request."` |
| `maps other errors to a generic failure` | `status: 404` | Throws `"Deep search failed..."` |

---

#### 4. useDeepSearch Hook (Unit)

| File | `lib/deep-search/__tests__/useDeepSearch.test.tsx` |
|------|----------------------------------------------------|
| **Module Under Test** | `lib/deep-search/index.ts` |
| **Hook Tested** | `useDeepSearch` |
| **Mocked** | `global.fetch` |

| Test Case | Action | State Transitions / Assertions |
|-----------|--------|--------------------------------|
| `transitions idle -> running -> succeeded` | `start("q1")` | `status: idle` → `status: succeeded` |
| `sets failed state on error` | `start("q2")` with 500 response | `status: failed`, `state.error` defined |
| `prevents double start while running` | Call `start` twice rapidly | `fetch` called only once |
| `retry repeats the last query after failed/succeeded` | `start` → fail → `retry` | Second fetch uses same query body |
| `dismiss resets to idle` | `start` → succeed → `dismiss` | `status: idle` |

---

#### 5. AuthGate / Root Layout (Integration)

| File | `app/__tests__/AuthGate.test.tsx` |
|------|-----------------------------------|
| **Module Under Test** | `app/_layout.tsx` |
| **Component Tested** | `RootLayout` (auth gate logic) |
| **Mocked** | `@clerk/clerk-expo.useAuth`, `expo-router.useRouter`, `useSegments` |

| Test Case | Auth State | Current Segment | Expected Router Action |
|-----------|------------|-----------------|------------------------|
| `does nothing until isLoaded is true` | `isLoaded: false` | `(tabs)` | `replace` not called |
| `redirects to /(auth)/sign-in when not signed in and not in (auth)` | `isSignedIn: false, isLoaded: true` | `(tabs)` | `replace("/(auth)/sign-in")` |
| `redirects to /(tabs) when signed in and in (auth)` | `isSignedIn: true, isLoaded: true` | `(auth)` | `replace("/(tabs)")` |
| `does not redirect when not signed in but already in (auth)` | `isSignedIn: false, isLoaded: true` | `(auth)` | `replace` not called |

---

#### 6. AddSubscriptionModal Component (Unit)

| File | `components/search/__tests__/AddSubscriptionModal.test.tsx` |
|------|-------------------------------------------------------------|
| **Module Under Test** | `components/search/AddSubscriptionModal.tsx` |
| **Mocked** | `react-native-calendars.Calendar`, `Modal` |

| Test Case | Props | Assertions |
|-----------|-------|------------|
| `renders details with merchant_slug when merchantName not provided` | `hit` with `merchant_slug` | Displays name and formatted price/interval |
| `shows today's date as default initial and marked` | Default | Calendar `initialDate` and `markedDate` = today |
| `calls onConfirm with selected date after picking and pressing Add` | User picks date, presses Add | `onConfirm("2030-01-02")` called |
| `calls onClose when pressing Cancel` | User presses Cancel | `onClose()` called |
| `renders a logo Image when logoBase64 is provided` | `logoBase64="abcd"` | Image source URI = `data:image/webp;base64,abcd` |

---

#### 7. StyledText Component (Unit)

| File | `components/__tests__/StyledText.rntl.test.tsx` |
|------|------------------------------------------------|
| **Module Under Test** | `components/StyledText.tsx` |
| **Component Tested** | `MonoText` |

| Test Case | Input | Assertion |
|-----------|-------|-----------|
| `renders children text` | `<MonoText>Hello</MonoText>` | `getByText("Hello")` is truthy |

---

### Author: Jaden Johnson

#### 8. searchSubscriptions API (Unit)

| File | `app/api/__tests__/searchSubscriptions.test.ts` |
|------|------------------------------------------------|
| **Module Under Test** | `app/api/searchSubscriptions.ts` |
| **Function Tested** | `searchSubscriptions` |
| **Mocked** | `global.fetch` |

| Test Case | Input | Expected Behavior |
|-----------|-------|-------------------|
| `returns array when search term provided` | Search term string | Returns array of results |
| `returns empty array for empty query` | Empty string `""` | Returns `[]` |
| `handles and throws for network failure` | Network error | Throws error |

---

#### 9. HitsList Component (Unit)

| File | `app/components/search/__tests__/HitsList.test.tsx` |
|------|-----------------------------------------------------|
| **Module Under Test** | `app/components/search/HitsList.tsx` |
| **Component Tested** | `HitsList` |

| Test Case | Input | Assertion |
|-----------|-------|-----------|
| `renders each result item` | Mocked search results array | Each result's name is present in rendered output |
| `renders empty state` | Empty array `[]` | Shows empty state UI |

---

#### 10. SearchBoxRN Component (Unit)

| File | `app/components/search/__tests__/SearchBoxRN.test.tsx` |
|------|--------------------------------------------------------|
| **Module Under Test** | `app/components/search/SearchBoxRN.tsx` |
| **Component Tested** | `SearchBoxRN` |

| Test Case | Action | Assertion |
|-----------|--------|-----------|
| `typing updates input value` | Type text into input | Input value reflects typed text |
| `onChangeText handler called` | Type text into input | Handler called with correct value |

---

## Test Coverage Summary

| Area | Unit Tests | Integration Tests |
|------|------------|-------------------|
| **API - Agent Runner Helpers** | ✅ `parseModelJson`, `injectBudgetWarnings`, `truncatePreviousToolOutputs` | – |
| **API - Exa Search Tool** | ✅ `search` argument test | – |
| **API - Database** | – | ✅ `update` upserts merchants/subscriptions |
| **API - Merchant Agent** | – | ✅ `runMerchantAgent` with logo fetch scenarios |
| **API - Subscriptions Agent** | – | ✅ `runSearchAgent` returns normalized items |
| **API - Full Pipeline** | – | ✅ Full test flow with DB + Typesense |
| **API - Error Handling** | – | ✅ Tool call budget exhaustion, Typesense import errors |
| **Mobile - Money Formatting** | ✅ `formatAmountCents` | – |
| **Mobile - Zod Schemas** | ✅ `newSubscriptionInputSchema` validation | – |
| **Mobile - Deep Search API** | ✅ `deepSearchRequest` error mapping | – |
| **Mobile - Deep Search Hook** | ✅ `useDeepSearch` | – |
| **Mobile - Auth Gate** | – | ✅ Redirect logic based on auth state |
| **Mobile - UI Components (Kevin)** | ✅ `AddSubscriptionModal`, `MonoText` | – |
| **Mobile - Search API (Jaden)** | ✅ `searchSubscriptions` | – |
| **Mobile - Search Components (Jaden)** | ✅ `HitsList`, `SearchBoxRN` | – |

---

## CI Integration

Tests run in CircleCI with JUnit XML reporters:
- **API**: Vitest outputs to `apps/api/test-results/junit.xml`
- **Mobile**: Jest outputs to `apps/mobile/test-results/junit.xml`

Results are:
1. Stored in CircleCI's **Test Insights** tab (`store_test_results`)
2. Available as downloadable **Artifacts** (`store_artifacts`)
3. Slack notifications sent on failure

