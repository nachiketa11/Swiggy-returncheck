# ReturnCheck

"If I order this meal now, can I collect it and get back before last entry?"

A concept prototype by Team Midnight Cravings for Swiggy Food for Thought 2.0. Not affiliated with Swiggy. Orders are simulated and all restaurants, ratings and delivery times are sample data.

    npm install
    npm run dev      # http://localhost:3000
    npm test         # timing calculator tests
    npm run build

Return time = current time + delivery ETA + pickup and walk + delay buffer.
A return exactly at last entry counts as on time with 0 minutes to spare, but is never offered as a faster alternative. A missing input shows "Return time unavailable".

- `src/lib/calculator.ts`: timing and recommendation logic, independent of the UI
- `src/lib/mock-data.ts`: meals, hostels, gates and defaults
- `src/lib/store.ts`: app state
- `src/components`: interface

Food photos are hotlinked from Unsplash under the Unsplash License: Mario Raj, Pixzolo Photography, Pavan Reddy, P S, Zoshua Colah, Advocator SY.
