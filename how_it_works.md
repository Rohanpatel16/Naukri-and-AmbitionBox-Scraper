# Apify Actor Crawler Puppeteer - How It Works

This repository implements a **Puppeteer-based Crawler** for the Apify platform. It is designed to visit web pages using a headless Chrome browser, controlled via Puppeteer, and extract data using a user-defined function.

## 📁 Project Structure

- **`main.js`**: The entry point for the actor. It simply requires and runs `src/actor.js`.
- **`src/actor.js`**: The main execution script. It:
  - Reads the **Input** (`INPUT`) from the Apify key-value store.
  - Initializes the crawler configuration via `CrawlerSetup`.
  - Creates and runs the `PuppeteerCrawler`.
- **`src/crawler_setup.js`**: The core logic class (`CrawlerSetup`). It handles:
  - Parsing and validating input options.
  - Setting up the `RequestList` (start URLs) and `RequestQueue` (dynamic URLs).
  - Configures the `PuppeteerCrawler` instance (browser options, proxy, timeouts).
  - Defines the `handlePageFunction`, which is the loop run for every visited page.
- **`src/context.js`**: Helper to create the context object passed to the user's page function.
- **`src/tools.js`**: Utility functions for input validation, dataset payload creation, and processing.

## ⚙️ How It Works (Workflow)

1.  **Input Loading**:
    - The actor starts and loads the `INPUT` JSON.
    - It defines target URLs (`startUrls`), crawling settings (depth, concurrency), and the **Page Function**.
    - *Local Development Note*: If `pageFunction` is missing from input, it attempts to load it from `src/page_function.js` (relative to `src/`).

2.  **Crawler Initialization**:
    - An `Apify.RequestList` is created from `startUrls`.
    - An `Apify.RequestQueue` is initialized if enabled (allows adding new links during crawl).
    - An `Apify.Dataset` and `Apify.KeyValueStore` are opened for saving output and snapshots.

3.  **Crawling Loop**:
    - The `PuppeteerCrawler` starts and manages a pool of Chrome instances.
    - For each URL:
        1.  **Navigation**: The browser navigates to the URL.
        2.  **Context Creation**: A `context` object is prepared, exposing helpers like `saveSnapshot`, `skipLinks`, `enqueuePage`, and standard objects like `request`, `response`, `jQuery` (if enabled in input).
        3.  **Page Function Execution**: The user-defined `pageFunction` is executed within the Node.js context. It receives the `context` object.
        4.  **Post-Processing**:
            -   **Link Enqueuing**: Automatically finds and adds links matching `pseudoUrls` to the queue (unless `skipLinks()` was called).
            -   **Output Saving**: Saves the return value of `pageFunction` to the default Dataset (unless `skipOutput()` was called).

## 🧩 Key Features

-   **Page Function**: The heart of the scraper. It receives `context` (containing `page` (Puppeteer page), `request`, `response`, etc.) and returns data (Object or Array of Objects) to be saved.
-   **Automatic Scaling**: Manages concurrency and retires failed browser instances.
-   **Proxy Support**: Integrated rotation of proxies.
-   **Anti-Blocking**: Basic features like user-agent rotation and hiding logic (via Apify SDK).

## 🛠 User Specifics (`src/scrapers/`)

You seem to have a `src/scrapers/` directory (e.g., `naukri.js`) in your local setup.
-   The base actor typically expects a single `pageFunction`.
-   If you are building multiple scrapers, you likely need a custom entry point or a logic dispatcher that selects the correct scraper function based on the `request.url` or input configuration.
