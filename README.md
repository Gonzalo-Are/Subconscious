# bill-tracker 

This branch has been demoed.

![](logo.png)

#### *(better name to come)*
A privacy‑first, no‑link subscription and bill forecaster app. It detects and predicts recurring charges from user‑provided information, and bases forecasts on a continuously updated merchant tracker that queries price changes without connecting to banks or email.

## Table of Contents
* [General Info](#general-information)
* [Technologies Used](#technologies-used)
* [Features](#features)
* [Screenshots](#screenshots)
* [Setup](#setup)
* [Usage](#usage)
* [Project Status](#project-status)
* [Room for Improvement](#room-for-improvement)


## General Information
**Who this is for:**
Privacy‑conscious individuals, freelancers, students, and families who want accurate subscription/bill planning without sharing financial or email data. 

**Why we're doing this:**
Help people avoid surprise renewals and price increases, gain insight into their spending, save money, and reduce anxiety, while preserving privacy as much as possible.

**Our team:**
 - Kevin Bryniak
 - Jaden Johnson
 - Gonzalo Arenas
 - Daniel Chavarria



## Technologies Used
- [pnpm Workspaces](https://pnpm.io/workspaces) for monorepo management
- [Turborepo](https://turbo.build/repo) for task orchestration
- [TypeScript](https://www.typescriptlang.org/)
- **Mobile app**: [Expo](https://expo.dev/) (Expo Router), [React Native](https://reactnative.dev/), [React](https://react.dev/), [React Navigation](https://reactnavigation.org/)
- **API**: [Cloudflare Workers](https://developers.cloudflare.com/workers/), [Wrangler](https://developers.cloudflare.com/workers/wrangler/), [Hono](https://hono.dev/), [Zod](https://zod.dev/)
- **Tooling**: [ESLint](https://eslint.org/), [Prettier](https://prettier.io/)


## Features
1) Manual Subscriptions
- What it does/who uses it: End users can add, edit, and delete a subscription with fields: name, amount, occurrence (monthly/yearly/weekly), last charge date.
- User stories:
  - As a user, I can add a subscription so that it appears in my list.
  - As a user, I can edit or delete a subscription so that my list stays accurate.

2) Simple Forecast
- What it does/who uses it: Computes next due date from last charge date and occurrence and shows an Upcoming list.
- User stories:
  - As a user, I can see the next due date for each subscription.
  - As a user, I can view an Upcoming list in order to know what’s due soon.

3) Initial Merchant Price API
- What it does/who uses it: A basic queryable API with fields: name, aliases, category, default occurrence hints, pricing URL, cancellation URL, last‑checked timestamp. Used by the app for autocomplete during Manual Add.
- User stories:
  - As a user, when I type a merchant name, I see suggestions so that I can add it faster.
  - As a user, when I select a merchant, the occurrence field is pre‑filled so that I set it quickly.
  - As a user, I can open the public pricing or cancellation page from the app so that I can verify details.


## Screenshots
Coming soon...

## Sprints
### Sprint #1
#### Contributions

**Kevin Bryniak** (set up initial project structure, implemented tooling, defined app theme, created initial layouts)

- [Pull Request](https://bitbucket.org/%7B6788713f-30d1-4e96-8760-6a7d8c51579f%7D/%7Bf9e267aa-2da7-4fd0-9b6a-702f092450c6%7D/pull-requests/1) | [BT-10: Determine and set up project framework, language, and project structure](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-10)  

- [Pull Request](https://bitbucket.org/%7B6788713f-30d1-4e96-8760-6a7d8c51579f%7D/%7Bf9e267aa-2da7-4fd0-9b6a-702f092450c6%7D/pull-requests/3) | [BT-11: Configure developer tools (formatters, linters, etc.), and test running scaffolded app in dev environment](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-11)

- [Pull Request](https://bitbucket.org/%7B6788713f-30d1-4e96-8760-6a7d8c51579f%7D/%7Bf9e267aa-2da7-4fd0-9b6a-702f092450c6%7D/pull-requests/4) | [BT-13: Scaffold core page set and implement basic routing](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-13)

- [Pull Request](https://bitbucket.org/%7B6788713f-30d1-4e96-8760-6a7d8c51579f%7D/%7Bf9e267aa-2da7-4fd0-9b6a-702f092450c6%7D/pull-requests/7) | [BT-14: Set up simple app state store](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-14)

- [Pull Request](https://bitbucket.org/%7B6788713f-30d1-4e96-8760-6a7d8c51579f%7D/%7Bf9e267aa-2da7-4fd0-9b6a-702f092450c6%7D/pull-requests/5) | [BT-12: Install and set up relevant tools for app-wide styling and theming and define base theme / styles](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-12)


**Jaden Johnson** (UI design for home, subscription entry layout, Design database schema) 

- [Pull Request] (https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/12)| [BT-32: Design database schema] ( https://cs3398-moncalamari-fall.atlassian.net/browse/BT-32)

- [Pull Request] (https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/6) | [BT-43: UI design for home / subscription entry layout] (https://cs3398-moncalamari-fall.atlassian.net/browse/BT-43)

**Gonzalo Arenas** (UI Design for Registration and Login Screen)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/10) | [BT-6: UI Design for Registration Screen](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-6)  

**Daniel Chavarria**
- ...
- ...

#### Next steps
For Sprint 2, we plan to begin work on the backend API which will fetch pricing data for subscriptions, and allow users to perform searches for common subscriptions. We also plan to improve the frontend UI and implement additional features, including adding charts and other visual statistics to the overview page, and refining the subscription input form.



### Sprint #2
#### Contributions

**Kevin Bryniak** (backend API, DB schema, AI search, autocomplete)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/13) | [BT-16: Define API routes and set up API structure](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-16)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/14) | [BT-65: Define DB schema for merchant inventory and set up DB](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-65)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/19) | [BT-66: Implement methods to read and update merchants/subscriptions from the DB](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-66)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/20) | [BT-18: Implement AI search agent](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-18)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/22) | [BT-17: Implement searching and autocomplete API](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-17)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/27) | [BT-67: Update subscription input form to integrate autocomplete](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-67)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/29) | [BT-70: Improved search experience and subscription adding flow](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-70)


**Daniel Chavarria** (overview tab, saved budget, upcoming bills)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/15) | [BT-50: Overview Tab Functionality](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-50)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/18) | [BT-56: Saved Budget input](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-56)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/25) | [BT-59: Make Overview Tab Look Better](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-59)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/26) | [BT-58: Add Upcoming Bill Section to Overview](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-58)


**Gonzalo Arenas** (authentication, registration, login/registration UI)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/17) | [BT-52: Connect login to a DB](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-52)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/21) | [BT-40: Implement user registration API](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-40)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/28) | [BT-69: Improve login and registration design](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-69)


**Jaden Johnson** (subscriptions UX, UI improvements, duplicates handling)

- Pull Request | [BT-46: Create an edit button on subscription list along with edit screen/modal showing success messages after save/delete](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-46)

- [Pull Request](https://bitbucket.org/cs3398-mon-calamari-f25/project-bills/pull-requests/24) | [BT-62: Add duplicate check before save](https://cs3398-moncalamari-fall.atlassian.net/browse/BT-62)


#### Next steps
For Sprint 3, we will concentrate on finishing the frontend feature set, polishing the UI/UX, and getting the app into a final deployed state. This includes finalizing the Overview and Subscriptions pages, resolving remaining bugs and edge cases, and implementing saving subscriptions to user accounts.


## Setup
### Prerequisites
- **Node.js** 18+ (LTS recommended)
- **pnpm** installed globally (`npm i -g pnpm`)
- For API development: a Cloudflare account and `wrangler` login
- For mobile development:
  - Expo Go app installed on device
  - Android: Android Studio + Android SDK (Windows/Linux/macOS)
  - iOS: Xcode (macOS only)

### Install
```bash
pnpm install
```

### Run (all apps)
Start API and mobile app in parallel:
```bash
pnpm run dev
```

### Run (individually)
- API (Cloudflare Workers via Wrangler):
```bash
pnpm --filter api dev
```
  - First time only, you may need to authenticate:
```bash
pnpm --filter api exec wrangler login
```

- Mobile (Expo):
```bash
pnpm --filter mobile dev
```
  - Or open directly on a platform:
```bash
pnpm --filter mobile run android
pnpm --filter mobile run ios
pnpm --filter mobile run web
```

Expo will print a QR code; you can use the Expo Go app to open it on device.


## Usage
Coming soon...


## Project Status
Project is: _in progress_


## Room for Improvement
Coming soon...








