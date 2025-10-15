# bill-tracker 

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








