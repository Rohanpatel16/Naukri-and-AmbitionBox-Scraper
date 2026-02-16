const ambitionboxScraper = async (context) => {
    const { page, request, log } = context;

    log.info(`Scraping: ${request.url}`);

    const result = await page.evaluate(() => {
        const rawData = document.querySelector('#__NEXT_DATA__')?.innerText;
        if (!rawData) return null;

        const json = JSON.parse(rawData);
        const meta = json.props?.pageProps?.companyMetaInformation || {};
        const header = json.props?.pageProps?.companyHeaderData || {};

        // Helper to strip HTML tags from About text
        const cleanText = (html) => {
            if (!html) return null;
            return html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();
        };

        const hq = meta.indiaHQ || meta.hq || {};
        const hqString = [hq.cityState, hq.country].filter(Boolean).join(', ');

        return {
            companyName: meta.companyName || header.companyName,
            industry: meta.primaryIndustry?.[0]?.name || null,
            rating: meta.rating ? parseFloat(meta.rating).toFixed(1) : null,
            reviewsCount: header.reviewsCount || null,
            followers: meta.followersCount || null,
            founded: meta.foundedYear || null,
            employeeCountRange: meta.indianEmployeeCountRange || null,
            headquarters: hqString || null,
            website: meta.website || null,
            aboutCompany: cleanText(meta.description || meta.shortBio)
        };
    });

    if (!result) {
        throw new Error('Data block missing - AmbitionBox might have changed their structure.');
    }

    return { url: request.url, ...result };
};

module.exports = ambitionboxScraper;
