const naukriScraper = async (context) => {
    const { page, request, log } = context;

    log.info(`Navigating to: ${request.url}`);

    // 1. Wait for the H1 to appear (this confirms the splash screen is gone)
    try {
        await page.waitForSelector('h1', { timeout: 25000 });
    } catch (e) {
        // If we timeout, take a screenshot of the block for debugging
        const bodySnippet = await page.evaluate(() => document.body.innerText.substring(0, 500));
        return { url: request.url, error: 'Stuck on Splash Screen or Blocked', preview: bodySnippet };
    }

    // 2. Small random delay to allow React to finish loading data
    await new Promise(r => setTimeout(r, 3000));

    const result = await page.evaluate(() => {
        // PRIORITY 1: Try to get data from the internal JSON state (most accurate)
        let state = window.__INITIAL_STATE__;

        if (state && state.companyOverview) {
            const details = state.companyOverview.companyDetails || {};
            const header = state.companyOverview.headerDetails || {};
            const getTag = (type) => (header.infoTags || []).find(t => t.type === type)?.name || null;

            return {
                companyName: header.companyName || details.companyName,
                industry: getTag('industry'),
                rating: header.rating,
                reviewsCount: header.reviewsCount,
                followers: header.followersCount,
                founded: details.foundedYear,
                employeeRange: getTag('indianEmployeeCount') || header.employeeCountRange,
                headquarters: getTag('headquarters') || header.hq,
                website: details.website,
                aboutCompany: (details.description || "").replace(/<[^>]*>?/gm, '').trim()
            };
        }

        // PRIORITY 2: Fallback to DOM Scraping if JSON state is missing/hidden
        const getText = (sel) => document.querySelector(sel)?.innerText?.trim() || null;
        const infoItems = Array.from(document.querySelectorAll('.info-item, .detail, .stat-item, .company-info li'))
            .map(el => el.innerText.trim());
        const findVal = (lbl) => {
            const m = infoItems.find(i => i.toLowerCase().includes(lbl.toLowerCase()));
            return m ? m.split(/[:\n]/).pop().trim() : null;
        };

        return {
            companyName: getText('h1'),
            industry: findVal('Industry'),
            rating: getText('.rating')?.split('\n').pop(),
            reviewsCount: getText('.reviews')?.replace(/[^0-9]/g, ''),
            employeeRange: findVal('Company Size') || findVal('Employees'),
            headquarters: findVal('Headquarters'),
            website: findVal('Website'),
            aboutCompany: getText('.description') || getText('.about-section')
        };
    });

    return {
        url: request.url,
        ...result
    };
};

module.exports = naukriScraper;
