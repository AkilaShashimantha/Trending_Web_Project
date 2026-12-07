import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import nextConfig from "../../next.config";

describe("Security and Privacy Configuration", () => {
  it("enforces strict production security headers in next.config.ts", async () => {
    expect(nextConfig.headers).toBeDefined();
    const headersConfig = await nextConfig.headers!();
    expect(headersConfig).toHaveLength(1);

    const rootHeaderConfig = headersConfig[0];
    const headerMap = new Map(
      rootHeaderConfig.headers.map((h: { key: string; value: string }) => [h.key, h.value])
    );

    // Required headers
    expect(headerMap.get("X-Frame-Options")).toBe("SAMEORIGIN");
    expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headerMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headerMap.get("Strict-Transport-Security")).toContain("max-age=63072000");
    expect(headerMap.get("Permissions-Policy")).toContain("camera=()");
    expect(headerMap.get("Permissions-Policy")).not.toContain("browsing-topics=()");
    expect(headerMap.get("X-DNS-Prefetch-Control")).toBe("on");
    expect(headerMap.get("X-XSS-Protection")).toBe("1; mode=block");
    expect(headerMap.get("Cross-Origin-Opener-Policy")).toBe("same-origin-allow-popups");

    // Content Security Policy audit
    const csp = headerMap.get("Content-Security-Policy") || "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("pagead2.googlesyndication.com");
    expect(csp).toContain("fundingchoicesmessages.google.com");
    expect(csp).toContain("*.googlesyndication.com");
    expect(csp).toContain("*.doubleclick.net");
    expect(csp).toContain("*.googleadservices.com");
    expect(csp).toContain("*.adtrafficquality.google");
    expect(csp).toContain("*.gstatic.com");
    expect(csp).toContain("vitals.vercel-insights.com");
    expect(csp).toContain("va.vercel-scripts.com");
    expect(csp).toContain("frame-ancestors 'self' https://adsense.google.com https://*.google.com");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
  });

  it("configures permanent redirects, ads.txt, custom 404 page, and valid state agency fallbacks", async () => {
    expect(nextConfig.redirects).toBeDefined();
    const redirects = await nextConfig.redirects!();
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/news/2025-2026-irs-tax-brackets-freelancers",
          destination: "/news/2026-irs-tax-brackets-standard-deduction-freelancers",
          permanent: true,
        }),
      ])
    );

    const adsTxtPath = path.join(process.cwd(), "public", "ads.txt");
    expect(fs.existsSync(adsTxtPath)).toBe(true);
    const adsTxt = fs.readFileSync(adsTxtPath, "utf8");
    expect(adsTxt).toContain("google.com, pub-3164350596356343, DIRECT, f08c47fec0942fa0");

    const notFoundPath = path.join(process.cwd(), "src", "app", "not-found.tsx");
    expect(fs.existsSync(notFoundPath)).toBe(true);

    const stateEnginePath = path.join(process.cwd(), "src", "lib", "engines", "stateTaxEngine.ts");
    const stateEngineSrc = fs.readFileSync(stateEnginePath, "utf8");
    expect(stateEngineSrc).not.toContain("https://www.tax.gov");
  });

  it("provides valid multi-resolution tab icon and iOS touch icon files", () => {
    const publicIco = path.join(process.cwd(), "public", "favicon.ico");
    const appIco = path.join(process.cwd(), "src", "app", "favicon.ico");
    const publicSvg = path.join(process.cwd(), "public", "icon.svg");
    const appSvg = path.join(process.cwd(), "src", "app", "icon.svg");
    const appleTouchIcon = path.join(process.cwd(), "public", "apple-touch-icon.png");

    expect(fs.existsSync(publicIco)).toBe(true);
    expect(fs.existsSync(appIco)).toBe(true);
    expect(fs.existsSync(publicSvg)).toBe(true);
    expect(fs.existsSync(appSvg)).toBe(true);
    expect(fs.existsSync(appleTouchIcon)).toBe(true);

    // Validate ICO binary header (0x0000 0x0001)
    const icoBuf = fs.readFileSync(publicIco);
    expect(icoBuf.readUInt16LE(0)).toBe(0);
    expect(icoBuf.readUInt16LE(2)).toBe(1); // Type 1 = Icon
    expect(icoBuf.readUInt16LE(4)).toBe(3); // 3 images: 16x16, 32x32, 48x48

    // Validate PNG signature for Apple Touch Icon (89 50 4E 47 0D 0A 1A 0A)
    const pngBuf = fs.readFileSync(appleTouchIcon);
    const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(pngBuf.subarray(0, 8).equals(pngSig)).toBe(true);

    // Validate SVG contains TaxEstimator Online brand colors
    const svgContent = fs.readFileSync(publicSvg, "utf8");
    expect(svgContent).toContain("#16503E"); // Spruce
    expect(svgContent).toContain("#059669"); // Emerald
    expect(svgContent).toContain("#D97706"); // Amber
  });

  it("ensures client preference cookies enforce SameSite=Lax with zero personal data leakage", () => {
    // Cookie module check
    const cookieUtilsPath = path.join(process.cwd(), "src", "lib", "utils", "cookieUtils.ts");
    expect(fs.existsSync(cookieUtilsPath)).toBe(true);
    const content = fs.readFileSync(cookieUtilsPath, "utf8");

    // Must mandate SameSite=Lax and Secure
    expect(content).toContain("SameSite=Lax");
    expect(content).toContain("Secure");
    expect(content).toContain("VALID_STATE_CODES");

    // Must not allow storing user financial details
    expect(content).not.toContain("gross1099Income");
    expect(content).not.toContain("w2Income");
    expect(content).not.toContain("netBusinessProfit");
    expect(content).not.toContain("ssn");
  });

  it("exposes core routes, news routes, and strictly the 10 indexed flagship state guides in sitemap.xml while excluding noindex state pages", async () => {
    const sitemapMod = await import("../app/sitemap");
    const sitemapFn = sitemapMod.default;
    const entries = sitemapFn();

    const { getAllStates } = await import("../lib/engines/stateTaxEngine");
    const { getAllNewsArticles } = await import("../lib/data/newsArticles");

    const allStates = getAllStates();
    const articles = getAllNewsArticles();
    const flagshipStates = allStates.filter((st) => st.hasCustomGuide === true);
    const secondaryStates = allStates.filter((st) => st.hasCustomGuide !== true);

    expect(flagshipStates).toHaveLength(10);
    expect(secondaryStates).toHaveLength(41);

    // 10 core routes + 10 indexed flagship state routes + N news routes
    expect(entries.length).toBe(10 + 10 + articles.length);

    const urls = entries.map((e) => e.url);

    // Core routes
    expect(urls).toContain("https://taxestimator.online");
    expect(urls).toContain("https://taxestimator.online/news");
    expect(urls).toContain("https://taxestimator.online/tools/freelance-tax-estimator");
    expect(urls).toContain("https://taxestimator.online/tools/stripe-fee-calculator");
    expect(urls).toContain("https://taxestimator.online/tools/hysa-compound-calculator");
    expect(urls).toContain("https://taxestimator.online/about");
    expect(urls).toContain("https://taxestimator.online/privacy");
    expect(urls).toContain("https://taxestimator.online/terms");
    expect(urls).toContain("https://taxestimator.online/disclaimer");
    expect(urls).toContain("https://taxestimator.online/contact");

    // News routes
    for (const article of articles) {
      expect(urls).toContain(`https://taxestimator.online/news/${article.slug}`);
    }

    // All 10 flagship state guides must be present
    const expectedFlagships = [
      "california",
      "texas",
      "new-york",
      "florida",
      "washington",
      "illinois",
      "pennsylvania",
      "massachusetts",
      "new-jersey",
      "colorado",
    ];
    for (const slug of expectedFlagships) {
      expect(urls).toContain(`https://taxestimator.online/tools/freelance-tax-estimator/${slug}`);
    }

    // Secondary noindex state pages must never appear in sitemap.xml
    expect(urls).not.toContain("https://taxestimator.online/tools/freelance-tax-estimator/district-of-columbia");
    expect(urls).not.toContain("https://taxestimator.online/tools/freelance-tax-estimator/alabama");
    expect(urls).not.toContain("https://taxestimator.online/tools/freelance-tax-estimator/wyoming");
    for (const sec of secondaryStates) {
      expect(urls).not.toContain(`https://taxestimator.online/tools/freelance-tax-estimator/${sec.slug}`);
    }

    // Every sitemap entry uses a valid ISO timestamp
    for (const entry of entries) {
      expect(typeof entry.lastModified).toBe("string");
      expect(Number.isNaN(Date.parse(String(entry.lastModified)))).toBe(false);
    }

    // State page component configures conditional robots indexing & TaxEstimator Online brand metadata
    const statePagePath = path.join(
      process.cwd(),
      "src",
      "app",
      "tools",
      "freelance-tax-estimator",
      "[state]",
      "page.tsx"
    );
    const statePageSource = fs.readFileSync(statePagePath, "utf8");
    expect(statePageSource).toContain("robots:");
    expect(statePageSource).toContain("hasCustomGuide");
    expect(statePageSource).toContain("TaxEstimator Online");
    expect(statePageSource).toContain("permanentRedirect");
    expect(statePageSource).not.toContain("CashPulse");
  });

  it("verifies AdSense head verification tags, Google Partner privacy disclosure, and clean article HTML semantics", () => {
    const layoutPath = path.join(process.cwd(), "src", "app", "layout.tsx");
    const layoutSource = fs.readFileSync(layoutPath, "utf8");
    expect(layoutSource).toContain("google-adsense-account");
    expect(layoutSource).toContain("<script");
    expect(layoutSource).toContain("adsbygoogle.js");
    expect(layoutSource).not.toContain("afterInteractive");

    const privacyPath = path.join(process.cwd(), "src", "app", "privacy", "page.tsx");
    const privacySource = fs.readFileSync(privacyPath, "utf8");
    expect(privacySource).toContain("policies.google.com/technologies/partner-sites");

    const articlePagePath = path.join(process.cwd(), "src", "app", "news", "[slug]", "page.tsx");
    const articlePageSource = fs.readFileSync(articlePagePath, "utf8");
    expect(articlePageSource).not.toContain("<main");
    expect(articlePageSource).not.toContain("Verified Author");
    expect(articlePageSource).not.toContain('"NewsArticle"');
  });
});
