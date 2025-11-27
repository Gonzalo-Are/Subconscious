# Testing Plan – Project Bills (Daniel)

## Overview

This document describes the existing unit and integration tests across the **project-bills** monorepo. Tests are organized by application (`api`, `mobile`) and categorized by the feature/module they cover.

---

## Test Framework Summary

| App | Framework | Runner | Config |
|-----|-----------|--------|--------|
| `apps/api` | Vitest | Cloudflare Workers Pool | `vitest.config.ts` |
| `apps/mobile` | Jest | jest-expo | `package.json` (jest config) |

---

## Mobile Tests (`apps/mobile/`)

### 1. Next Charge Date Calculation (Unit)

| File | `app/(tabs)/__tests__/getNextChargeDate.test.ts` |
|------|-------------------------------|
| **Module Under Test** | `app/(tabs)/overview.tsx` |
| **Function Tested** | `getNextChargeDate` |

| Test Case | Input (date and occurrence) | Expected Return |
|-----------|---------------|-----------------|
| `Same-day renewal`  | `"2025-01-01", "monthly"` | `"2025-01-01"` |
| `Monthly rollover`  | `"2024-12-01", "monthly"` | `"2025-01-01"` |
| `Weekly rollover`   | `"2024-12-25", "weekly"`  | `"2025-01-01"` |
| `Yearly rollover`   | `"2024-01-01", "yearly"`  | `"2025-01-01"` |
| `Default to Monthly`| `"2024-12-01", ""`        | `"2025-01-01"` |

---

### 2. Next Charge Date Calculation (Unit)

| File | `app/(tabs)/__tests__/budgetCalculations.test.ts` |
|------|-------------------------------|
| **Module Under Test** | `app/(tabs)/overview.tsx` |
| **Logic Tested** | `spent, numericBudget, percentUsed` |

| Test Case | Input (subscriptions/spent and budget) | Expected Return |
|-----------|---------------|-----------------|
| `No Budget` | `$20.00 spent, $0 budget` | `percentUsed = 0` |
| `Under Budget` | `$50.00 spent, $100 budget` | `percentUsed = 50%` |
| `Exact Budget` | `$100.00 spent, $100 budget` |  `percentUsed = 100%` |
| `Over Budget` | `$120.00 spent, $100 budget` | `percentUsed = 100%` |
| `No subscriptions` | `$0 spent, $100 budget` | `percentUsed = 0%` |

---

### 3. Upcoming Bills Sorting (Unit)

| File | `app/(tabs)/__tests__/upcomingBills.test.ts` |
|------|-------------------------------|
| **Module Under Test** | `app/(tabs)/overview.tsx` |
| **Logic Tested** | `upcomingBills list` |

| Test Case | Input (subscriptions) | Expected Return |
|-----------|---------------|-----------------|
| `No subscriptions` | `[]` | `[]`|
| `Bills out of order` | `Dates: 15th, 1st, 10th` | `Sorted: 1st->10th->15th` |
| `More than 3 bills` | `5 valid subs` | `Only first 3 returned` |
| `Invalid entries ignored` | `Missing firstChargeDate` | `Excluded from output` |
| `Mixed occurrences` | `weekly + monthly` | `All sorted by actual nextChargeDate` |

---

## Test Coverage Summary

| Area | Unit Tests | Integration Tests |
|------|------------|-------------------|
---

