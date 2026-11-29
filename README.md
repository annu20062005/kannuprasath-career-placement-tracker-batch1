# Career Placement Tracker

A browser-first student career roadmap and placement-readiness tracker built with **HTML, CSS and Vanilla JavaScript**.

## Run locally

1. Install Node.js (LTS).
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local address printed by Vite.

Vite is only the development/build tool. The app's interface and logic are written in plain HTML, CSS and JavaScript.

## Features

- Student profile and career goals
- Preparation tasks and roadmap milestones
- Skill progress tracking
- Readiness assessment
- Analytics and activity history
- Achievements, skill-gap analysis and recommendations
- Export/backup support
- Role-aware recommendations
- Browser LocalStorage persistence

## Data storage and limitations

This prototype stores data in LocalStorage in the current browser profile/device. It does not use a server, account authentication or cloud synchronization. Different browser profiles/devices maintain separate data. Clearing browser data can remove saved progress.

## Deployment

This is a static frontend. It can be deployed to Netlify or another static-hosting service. For Netlify, publish the project folder (or connect the repository); if using the Vite build workflow, use `npm run build` and publish the generated `dist` folder.

## Stack

HTML, CSS, Vanilla JavaScript, LocalStorage, Vite tooling.
