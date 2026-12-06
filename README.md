# Project 7: NASA API - Space Explorer App
NASA releases a new "Astronomy Picture of the Day" (APOD) every day—spotlighting breathtaking images of galaxies, stars, planets, and more.

Your task is to build an interactive web app that fetches and displays these photos using [NASA's API](https://api.nasa.gov/). Users will pick a date range and instantly view stunning photos from across the cosmos, along with titles and descriptions.

You'll get to use your skills to build something that's actually connected to real-world data from one of the most iconic organizations in the world.

## Starter Files
- The provided files include a NASA logo, date inputs, a button, a placeholder for your gallery, and basic layout and styling to help you get started.
- It also includes built-in logic (in `dateRange.js`) to handle the valid APOD date range—from June 16, 1995 to today. No need to modify it.
- The app interface and NASA API logic are in `js/script.js`; PWA caching is handled separately in `service-worker.js`.

The app loads Astronomy Picture of the Day (APOD) entries for the selected date range from NASA's [APOD Basic JSON feed](https://science.nasa.gov/wp-json/wp/v2/apod-basic). It converts selected dates to the feed's `YYMMDD` format and fetches additional pages when a date range has more than 25 entries. This feed does not require an API key.

## Progressive Web App features
- The web app manifest enables a standalone display when installed.
- A service worker caches the app shell and uses network-first caching for APOD results, so previously loaded date ranges can be viewed offline.
- Use the **Install app** button when your browser offers installation, or **Enable notifications** to request notification permission.

Service workers and notifications require a secure context, such as HTTPS or `localhost`.
