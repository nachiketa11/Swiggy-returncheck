# ReturnCheck

"If I order this meal now, can I collect it and get back before last entry?"

A concept prototype by Team Midnight Cravings for Swiggy Food for Thought 2.0. Not affiliated with Swiggy. Orders are simulated. Demo mode uses sample restaurants and delivery times, except for one card that is clearly marked as live Swiggy data.

    npm install
    npm run dev      # http://localhost:3000
    npm test         # timing calculator tests
    npm run build

Return time = current time + delivery ETA + pickup and walk + delay buffer.
A return exactly at last entry counts as on time with 0 minutes to spare, but is never offered as a faster alternative. A missing input shows "Return time unavailable".

## Live Swiggy mode

The sample menu and live results never mix. In Demo mode, one marked card shows a single open restaurant from Swiggy with its own real-time return calculation. Live mode shows full results. Both call the `search_restaurants` tool on `https://mcp.swiggy.com/food` through `@modelcontextprotocol/sdk`, from the server only. It uses the real time in India and Swiggy's own `deliveryTimeMinutes`. If Swiggy gives no ETA, no return time is calculated.

Swiggy requires sign-in (OAuth 2.1 with PKCE, phone and OTP on Swiggy's page). It works on localhost without approval:

    cp .env.example .env.local   # then fill in SESSION_SECRET, GATE_ARCH_LAT, GATE_ARCH_LNG
    npm run dev                  # use http://localhost:3000 exactly

For a hosted address, Swiggy must first allowlist the exact callback, for example `https://returncheck-ten.vercel.app/oauth/callback`. Apply at https://mcp.swiggy.com/builders/access/ or email builders@swiggy.in. Then set `SESSION_SECRET`, `APP_URL` and the gate coordinates in Vercel.

Tokens are encrypted in HttpOnly cookies, and are never logged or sent to browser code. Functions run in Mumbai (`vercel.json`) because Swiggy's data rules require processing in India unless you have an agreement.

- `src/lib/calculator.ts`: timing and recommendation logic, independent of the UI
- `src/lib/mock-data.ts`: meals, hostels, gates and defaults
- `src/lib/server/`: MCP client, OAuth, encrypted session, gate coordinates
- `src/lib/swiggy-map.ts`: turns Swiggy's response into food cards
- `src/lib/store.ts`: app state
- `src/components`: interface

Food photos are hotlinked from Unsplash under the Unsplash License: Mario Raj, Pixzolo Photography, Pavan Reddy, P S, Zoshua Colah, Advocator SY.
