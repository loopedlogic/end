# Real-Time ISS & News Dashboard

A production-ready React + Vite dashboard for live ISS tracking, people-in-space data, categorized news, interactive visualizations, and a restricted dashboard-only AI assistant.

## Stack

- React + Vite
- Tailwind CSS
- Zustand
- Axios
- Framer Motion
- Leaflet.js
- Recharts
- React Hot Toast
- localStorage
- Vercel-ready static deployment

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Add your keys to `.env`:

```bash
VITE_NEWS_API_KEY=your_news_api_key_here
VITE_AI_TOKEN=your_huggingface_token_here
```

`VITE_NEWS_API_KEY` is used for NewsAPI top headlines. `VITE_AI_TOKEN` is used for Hugging Face Inference API calls to `mistralai/Mistral-7B-Instruct-v0.2`.

## Features

- ISS polling every 15 seconds with manual refresh.
- Leaflet map with a custom ISS marker, popup details, and trajectory polyline.
- Last 15 ISS positions and Haversine speed calculation.
- Reverse geocoded city, country, ocean, and region details.
- People in space panel using Open Notify.
- Two news categories with five normalized articles each.
- Search, sort, category filtering, per-category refresh, skeletons, retries, and 15-minute localStorage caching.
- Exactly three visuals: ISS speed line chart, news category doughnut chart, and Leaflet ISS map.
- Floating AI chatbot restricted to centralized dashboard state.
- Dark and light mode persisted in localStorage.

## AI Safety Boundary

The chatbot builds a fresh context string before every request using only:

- ISS state
- astronaut state
- news state
- chart summaries

It injects strict system instructions and returns this fallback when dashboard data does not contain the answer:

```text
That information is not available in the current dashboard data.
```

## Deployment On Vercel

1. Push the repository to GitHub.
2. Import it in Vercel.
3. Add `VITE_NEWS_API_KEY` and `VITE_AI_TOKEN` in Project Settings.
4. Use the default Vite build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
5. Deploy.

The included `vercel.json` rewrites routes to `index.html` so the Vite single-page app can be refreshed safely on any route.

## Production Notes

- API failures, malformed responses, timeouts, and missing tokens are handled without crashing the UI.
- News data is cached for 15 minutes.
- Chat history stores only the last 30 messages.
- The ISS polling interval is cleaned up when the app unmounts.
