# StealaDeal

StealaDeal is a React web app that helps users find PC game deals, search for specific games, browse categories, compare prices, and view discount percentages.

## Features

- Homepage with current hot deals
- Search for games in the Steam catalog
- Category filters for featured games
- Game details pages
- Sale price, original price, and discount percentage
- Links to view games on Steam
- Responsive futuristic retro-inspired design
- No account required

## Technologies Used

- React
- Vite
- React Router
- JavaScript
- CSS
- Steam Store API
- proxy.cors.dev for browser access to the Steam API

## Getting Started

Clone the repository and open the project folder:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd capstone1_pcgamedeals


Install the dependencies:
npm install
Start the development server:
npm run dev
Open the local URL provided by Vite, usually:
http://localhost:5173/
Available Pages
- / — Homepage with hot game deals
- /search — Search for PC games
- /category — Browse featured game categories
- /deal/:appId — View details for a specific game
API Information
StealaDeal uses public Steam Store API endpoints without requiring an API key.

Because the Steam Store API does not provide browser CORS access, the project uses proxy.cors.dev to request data from the browser.

The proxy is intended for development and classroom demonstration purposes. It may have usage limits or become temporarily unavailable.
Project Purpose
The goal of StealaDeal is to make it easier for PC gamers to discover discounted games in one simple interface. Users can browse popular deals, search for specific games, compare prices, and visit Steam to learn more or make a purchase.
Future Improvements
- Add browser-saved favorite games
- Add sorting by price or discount
- Add more game stores
- Add price history
- Add user accounts if needed
- Replace the public proxy with a backend proxy for production use