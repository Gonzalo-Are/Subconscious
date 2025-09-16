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
- [Ionic](https://ionicframework.com/) or [Tauri](https://tauri.app/) or [Flutter](https://flutter.dev/)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [OpenAI](https://openai.com/)
- [SQLite or SQLCipher](https://www.zetetic.net/sqlcipher/)
- [ONNX](https://onnxruntime.ai/) or [LiteRT](https://ai.google.dev/edge/litert)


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


## Setup
Coming soon...


## Usage
Coming soon...


## Project Status
Project is: _in progress_


## Room for Improvement
Coming soon...








