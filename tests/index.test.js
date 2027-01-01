const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('index.html structure and content', () => {
    const htmlPath = path.join(__dirname, '..', 'index.html');
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');

    // Basic structure
    assert.ok(htmlContent.includes('<!DOCTYPE html>'), 'Has doctype declaration');
    assert.ok(htmlContent.includes('<html lang="en">'), 'Has html tag with language en');
    
    // Head section
    assert.ok(htmlContent.includes('<title>Rohan Varshney — Senior Software Engineer at Lyft | ROVA</title>'), 'Has correct title');
    assert.ok(htmlContent.includes('href="/favicon.ico"'), 'Has favicon reference');
    
    // Main Content
    assert.ok(htmlContent.includes('<h1 class="question">Rohan Varshney'), 'Has main heading');
    assert.ok(htmlContent.includes('src="./assets/freehand-signature-3.png"'), 'Has hand signature image');
    const headingIdx = htmlContent.indexOf('<h1 class="question">Rohan Varshney');
    const sigIdx = htmlContent.indexOf('src="./assets/freehand-signature-3.png"', headingIdx);
    const introIdx = htmlContent.indexOf('SENIOR SOFTWARE ENGINEER @ <span class="lyft-pink">LYFT</span>');
    assert.ok(headingIdx < sigIdx && sigIdx < introIdx, 'Places hand signature below name and above Lyft title');
    assert.ok(htmlContent.includes('.lyft-pink'), 'Has Lyft pink CSS class');
    assert.ok(htmlContent.includes('SENIOR SOFTWARE ENGINEER @ <span class="lyft-pink">LYFT</span>'), 'Has job title description with pink LYFT');
    assert.ok(htmlContent.includes('.amazon-orange'), 'Has Amazon orange CSS class');
    assert.ok(htmlContent.includes('.microsoft-blue'), 'Has Microsoft blue CSS class');
    const subIntroLine = 'EX-<span class="amazon-orange">AMAZON</span> &middot; EX-<span class="microsoft-blue">MICROSOFT</span>';
    assert.ok(htmlContent.includes(subIntroLine), 'Has EX-AMAZON · EX-MICROSOFT subtext with brand colors');
    const subIntroIdx = htmlContent.indexOf(subIntroLine);
    const metaIdx = htmlContent.indexOf('NYC &middot; Georgia Tech &middot; Data &amp; AI/ML Infra');
    const leftColIdx = htmlContent.indexOf('<div class="left-column">');
    const ambianceHostIdx = htmlContent.indexOf('data-ambiance-host');
    const dividerIdx = htmlContent.indexOf('<div class="divider"></div>');
    const rightColIdx = htmlContent.indexOf('<div class="right-column">');
    const workSectionIdx = htmlContent.indexOf('<h2 id="section-work" class="social-section-title">Work</h2>');
    assert.ok(introIdx < subIntroIdx && subIntroIdx < metaIdx && metaIdx < workSectionIdx, 'Places EX-AMAZON · EX-MICROSOFT and meta below Lyft title and above Work section');
    assert.ok(
        leftColIdx !== -1 &&
        leftColIdx < headingIdx &&
        metaIdx < ambianceHostIdx &&
        ambianceHostIdx < dividerIdx &&
        dividerIdx < rightColIdx &&
        rightColIdx < workSectionIdx,
        'Places hero identity inside .left-column above portrait and divider, with Work section in .right-column after divider'
    );
    
    // Profile Image
    assert.ok(htmlContent.includes('src="./assets/img/faces/rohan.jpg"'), 'Has profile picture');
    
    // Professional Links
    assert.ok(htmlContent.includes('href="resume.pdf"'), 'Has resume link');
    assert.ok(htmlContent.includes('href="https://linkedin.com/in/rohanvarshney"'), 'Has LinkedIn link');
    assert.ok(htmlContent.includes('href="https://github.com/rohanvarshney"'), 'Has GitHub link');
    
    // Personal Links
    assert.ok(htmlContent.includes('href="https://www.instagram.com/rohanvar"'), 'Has Instagram link');
    assert.ok(htmlContent.includes('href="https://open.spotify.com/user/rohanvar'), 'Has Spotify link');
    assert.ok(htmlContent.includes('href="https://beliapp.co/app/rohanvar"'), 'Has Beli app link');
    assert.ok(!htmlContent.includes('href="/culture/"'), 'Does not include Culture Card link');
    assert.ok(!htmlContent.includes('data-analytics-label="Culture Card"'), 'Removes Culture Card from Projects');
    
    // Sections and Taglines
    assert.ok(htmlContent.includes('<h2 id="section-work" class="social-section-title">Work</h2>'), 'Has Work section');
    assert.ok(htmlContent.includes('Moving data faster to the right places.'), 'Has Work tagline');
    assert.ok(htmlContent.includes('<h2 id="section-life" class="social-section-title">Life</h2>'), 'Has Life section');
    assert.ok(htmlContent.includes('Exploring new spots, tracks, and city corners.'), 'Has Life tagline');
    assert.ok(htmlContent.includes('<h2 id="section-music" class="social-section-title">Music</h2>'), 'Has Music section');
    assert.ok(htmlContent.includes('Moving crowds to the right frequencies.'), 'Has Music tagline');
    assert.ok(htmlContent.includes('<h2 id="section-code" class="social-section-title">Code</h2>'), 'Has Code section');
    assert.ok(htmlContent.includes('Taking ideas from concept to reality.'), 'Has Code tagline');

    const workIndex = htmlContent.indexOf('<h2 id="section-work" class="social-section-title">Work</h2>');
    const lifeIndex = htmlContent.indexOf('<h2 id="section-life" class="social-section-title">Life</h2>');
    const musicIndex = htmlContent.indexOf('<h2 id="section-music" class="social-section-title">Music</h2>');
    const codeIndex = htmlContent.indexOf('<h2 id="section-code" class="social-section-title">Code</h2>');
    const fuzzArchivesIndex = htmlContent.indexOf('data-analytics-label="FuzzArchives"');
    const spotkitIndex = htmlContent.indexOf('data-analytics-label="SpotKit"');
    const beliNormIndex = htmlContent.indexOf('data-analytics-label="Beli Ranking Normalization"');
    assert.ok(
        workIndex !== -1 &&
        lifeIndex !== -1 &&
        musicIndex !== -1 &&
        codeIndex !== -1 &&
        workIndex < lifeIndex &&
        lifeIndex < musicIndex &&
        musicIndex < codeIndex,
        'Sections appear in order: Work -> Life -> Music -> Code'
    );
    assert.ok(
        fuzzArchivesIndex > codeIndex &&
        spotkitIndex > fuzzArchivesIndex &&
        beliNormIndex > spotkitIndex,
        'Code items appear in order under Code section: FuzzArchives -> SpotKit -> Beli Ranking Normalization'
    );

    const instagramIndex = htmlContent.indexOf('data-analytics-label="Instagram"');
    const beliIndex = htmlContent.indexOf('data-analytics-label="Beli"');
    const spotifyIndex = htmlContent.indexOf('data-analytics-label="Spotify"');
    assert.ok(
        beliIndex > lifeIndex &&
        spotifyIndex > beliIndex &&
        instagramIndex > spotifyIndex &&
        instagramIndex < musicIndex,
        'Life items appear in order: Beli -> Spotify -> Instagram'
    );

    const djingIndex = htmlContent.indexOf('data-analytics-label="DJing"');
    const productionIndex = htmlContent.indexOf('data-analytics-label="Production"');
    const raasIndex = htmlContent.indexOf('data-analytics-label="Raas / Garba"');
    assert.ok(
        productionIndex > musicIndex &&
        djingIndex > productionIndex &&
        raasIndex > djingIndex &&
        raasIndex < codeIndex,
        'Music items appear in order: Production -> DJing -> Raas / Garba'
    );

    // Portfolio & Projects Links and Coming Soon Banner
    assert.ok(htmlContent.includes('data-analytics-label="Raas / Garba"'), 'Has Raas / Garba portfolio item');
    assert.match(htmlContent, /data-analytics-label="Raas \/ Garba"[\s\S]*?<svg\b[\s\S]*?dandiya-front[\s\S]*?dandiya-back[\s\S]*?<\/svg>[\s\S]*?<\/a>/, 'Raas / Garba uses adorned dandiya inline SVG with spiral stripes, crossover mask, and tassels');
    assert.ok(htmlContent.includes('data-analytics-label="FuzzArchives"'), 'Has FuzzArchives project item');
    assert.ok(htmlContent.includes('href="https://fuzzarchives.net"'), 'Home page links directly to FuzzArchives');
    assert.ok(htmlContent.includes('data-analytics-label="FuzzArchives" data-analytics-status="live"'), 'Tracks FuzzArchives as live');
    const fuzzArchivesLinks = htmlContent.match(/<a\b[^>]*href="https:\/\/fuzzarchives\.net"[^>]*>/gi) || [];
    assert.strictEqual(fuzzArchivesLinks.length, 3, 'Home page has 3 FuzzArchives links (desktop nav, mobile drawer, projects pill)');
    for (const linkTag of fuzzArchivesLinks) {
        assert.ok(
            linkTag.includes('data-analytics-event="fuzzarchives_click"'),
            `FuzzArchives link tracks fuzzarchives_click event: ${linkTag}`
        );
    }
    assert.ok(htmlContent.includes("url('./assets/img/kittylogo.png')"), 'FuzzArchives icon masks kittylogo.png');
    assert.match(htmlContent, /data-analytics-label="FuzzArchives"[\s\S]*?<span class="icon-mask icon-fuzzarchives" aria-hidden="true"><\/span>[\s\S]*?<\/a>/, 'FuzzArchives uses masked kittylogo.png span');
    assert.ok(htmlContent.includes('data-analytics-label="SpotKit"'), 'Has SpotKit project item');
    assert.ok(htmlContent.includes('data-analytics-event="project_link_click"'), 'Tracks SpotKit as project_link_click');
    assert.ok(htmlContent.includes('data-analytics-category="projects"'), 'Categorizes SpotKit under projects');
    assert.ok(htmlContent.includes('data-analytics-label="Beli Ranking Normalization"'), 'Has Beli Ranking Normalization project item');
    assert.ok(htmlContent.includes('href="https://rohanvarshney.github.io/beli-ranking-normalization/"'), 'Home page links directly to Beli Ranking Normalization');
    assert.ok(htmlContent.includes('data-analytics-label="Beli Ranking Normalization" data-analytics-status="live"'), 'Tracks Beli Ranking Normalization as live');
    assert.ok(!htmlContent.includes("showComingSoon(event, 'Beli Ranking Normalization')"), 'Beli Ranking Normalization no longer triggers coming soon banner');
    assert.match(htmlContent, /data-analytics-label="Beli Ranking Normalization"[\s\S]*?<svg\b[\s\S]*?<\/svg>[\s\S]*?<\/a>/, 'Beli Ranking Normalization uses an inline SVG bell curve icon');
    assert.ok(htmlContent.includes('data-analytics-label="DJing"'), 'Has DJing portfolio item');
    assert.match(htmlContent, /data-analytics-label="DJing"[\s\S]*?<svg\b[\s\S]*?<\/svg>[\s\S]*?<\/a>/, 'DJing uses an inline SVG DJ controller icon');
    assert.ok(htmlContent.includes('data-analytics-label="Production"'), 'Has Production portfolio item');
    assert.ok(htmlContent.includes('coming-soon-banner'), 'Has coming soon banner for unavailable links');
    assert.ok(htmlContent.includes('href="/raas/"'), 'Home page links directly to /raas/');
    assert.ok(htmlContent.includes('href="/dj/"'), 'Home page links directly to /dj/');
    assert.ok(htmlContent.includes('href="/production/"'), 'Home page links directly to /production/');
    assert.ok(htmlContent.includes('href="/SpotKit/"'), 'Home page links directly to /SpotKit/');
    assert.ok(htmlContent.includes('src="./assets/js/analytics.js"'), 'Includes shared analytics script');
    assert.ok(htmlContent.includes('data-analytics-event="resume_download"'), 'Tracks resume downloads');

    // Sticky top navigation, left page switcher, Projects dropdown, Resume CTA, and labeled Option A chips
    assert.ok(htmlContent.includes('<nav class="topnav" aria-label="Site">'), 'Homepage has sticky site top navigation');
    assert.ok(htmlContent.includes('class="nav-switcher" data-nav-dropdown'), 'Homepage topnav includes standardized page switcher dropdown');
    assert.ok(!htmlContent.includes('id="home-mobile-menu"'), 'Homepage removes legacy mobile-only drawer in favor of unified page switcher');
    assert.ok(!htmlContent.includes('data-analytics-label="Nav Home"'), 'Homepage right-side topnav omits redundant Home link');
    assert.ok(!htmlContent.includes('data-analytics-label="Nav Production"'), 'Homepage right-side topnav omits redundant Production link');
    assert.ok(!htmlContent.includes('data-analytics-label="Nav DJing"'), 'Homepage right-side topnav omits redundant DJing link');
    assert.ok(!htmlContent.includes('data-analytics-label="Nav Raas / Garba"'), 'Topnav omits Raas / Garba tab');
    assert.ok(htmlContent.includes('data-analytics-label="Nav Resume PDF"'), 'Topnav includes Resume CTA');

    const homeSwitcherMatch = htmlContent.match(/id="home-page-switcher"[\s\S]*?<div class="nav-switcher-mobile-sections">/);
    assert.ok(homeSwitcherMatch, 'Matches Home Switch Page section');
    assert.ok(homeSwitcherMatch[0].includes('data-analytics-label="Switcher Home"'), 'Home switcher includes Home item');
    assert.ok(homeSwitcherMatch[0].includes('data-analytics-label="Switcher Production"'), 'Home switcher includes Production item');
    assert.ok(homeSwitcherMatch[0].includes('data-analytics-label="Switcher DJing"'), 'Home switcher includes DJing item');
    assert.ok(!homeSwitcherMatch[0].includes('/raas/'), 'Home switcher omits unlisted Raas page');
    assert.ok(!homeSwitcherMatch[0].includes('<span class="nav-switcher-path">/</span>'), 'Home switcher omits / path');
    assert.ok(!homeSwitcherMatch[0].includes('<span class="nav-switcher-path">/production/</span>'), 'Home switcher omits /production/ path');
    assert.ok(!homeSwitcherMatch[0].includes('<span class="nav-switcher-path">/dj/</span>'), 'Home switcher omits /dj/ path');
    assert.ok(homeSwitcherMatch[0].includes('<span class="nav-switcher-path">Current</span>'), 'Home switcher marks Home as Current');
    assert.ok(homeSwitcherMatch[0].includes('data-analytics-label="Switcher Resume PDF"'), 'Home switcher includes Resume PDF link');
    assert.ok(homeSwitcherMatch[0].includes('<span class="nav-switcher-path">PDF &nearr;</span>'), 'Home switcher keeps PDF indicator');

    assert.ok(!htmlContent.includes('topnav-brand-name'), 'Homepage topnav brand omits full text name');
    assert.ok(htmlContent.includes('<img src="./assets/logo-nav.png" alt="RovA logo" class="topnav-logo"'), 'Homepage topnav brand includes RovA logo');
    assert.ok(htmlContent.includes('<img src="./assets/freehand-signature-3.png" alt="RovA signature" class="topnav-signature"'), 'Homepage topnav brand includes hand signature');
    assert.match(htmlContent, /@media \(max-width: 560px\)[\s\S]*?\.topnav-brand \.topnav-signature\s*\{\s*display:\s*none;/, 'Homepage hides .topnav-signature on narrow mobile viewports so topbar fits width');
    assert.match(htmlContent, /<a class="topnav-brand"[^>]*>[\s\S]*?class="topnav-logo"[\s\S]*?<span class="topnav-brand-dot" aria-hidden="true">&bull;<\/span>[\s\S]*?class="topnav-signature"/, 'Homepage topnav brand includes neutral bullet separator between logo and signature');
    assert.match(htmlContent, /\.topnav-brand\s*\{[^}]*border-radius:\s*999px;[^}]*background:\s*rgba\(0,\s*0,\s*0,\s*0\.035\);[^}]*border:\s*1px solid rgba\(0,\s*0,\s*0,\s*0\.1\);/, 'Homepage topnav brand uses light-theme translucent pill styling');
    assert.doesNotMatch(htmlContent, /filter:\s*invert\(1\)/, 'Homepage keeps dark ink logos without invert(1) on light background');
    assert.match(htmlContent, /\.topnav-brand-dot\s*\{[^}]*color:\s*rgba\(0,\s*0,\s*0,\s*0\.32\);/, 'Homepage topnav brand dot uses subtle neutral gray');
    assert.match(htmlContent, /@media \(max-width: 560px\)[\s\S]*?\.topnav-brand \.topnav-brand-dot\s*\{\s*display:\s*none;/, 'Homepage hides .topnav-brand-dot on narrow mobile viewports alongside .topnav-signature');

    assert.ok(htmlContent.includes('<div class="nav-switcher-label">Code</div>'), 'Mobile switcher uses Code label');
    assert.ok(htmlContent.includes('aria-controls="home-code-menu">\n            <span>Code</span>'), 'Topnav dropdown trigger uses Code label');
    const dropdownMatch = htmlContent.match(/<div id="home-code-menu"[\s\S]*?<\/div>/);
    assert.ok(dropdownMatch, 'Homepage topnav includes Code dropdown menu');
    assert.match(
        htmlContent,
        /\.nav-dropdown-menu\s*\{[^}]*width:\s*max-content;[^}]*max-width:\s*calc\(100vw - 24px\);/,
        'Homepage Projects dropdown shrink-wraps width to its items within viewport bounds'
    );
    assert.doesNotMatch(
        htmlContent,
        /\.nav-dropdown-menu\s*\{[^}]*width:\s*268px;/,
        'Homepage Projects dropdown does not hardcode an oversized 268px width'
    );
    assert.match(
        htmlContent,
        /\.topnav-links > li > a,\s*\.nav-dropdown-trigger\s*\{/,
        'Homepage top-level nav link styles are scoped to direct children so dropdown items keep flex layout and casing'
    );
    assert.match(
        htmlContent,
        /\.nav-dropdown-item\s*\{[^}]*display:\s*flex;[^}]*white-space:\s*nowrap;/,
        'Homepage Projects dropdown items use flex layout and nowrap sizing'
    );
    assert.ok(dropdownMatch[0].includes('data-analytics-label="Nav FuzzArchives"'), 'Projects dropdown lists FuzzArchives');
    assert.ok(dropdownMatch[0].includes('data-analytics-label="Nav SpotKit"'), 'Projects dropdown lists SpotKit');
    assert.ok(dropdownMatch[0].includes('data-analytics-label="Nav Beli Ranking Normalization"'), 'Projects dropdown lists Beli Normalization');
    assert.strictEqual((dropdownMatch[0].match(/<span class="nav-dropdown-arrow">&nearr;<\/span>/g) || []).length, 3, 'All 3 projects in dropdown use diagonal up-right arrow');
    assert.ok(dropdownMatch[0].includes('<span class="nav-dropdown-sub">Spotify utilities</span>'), 'SpotKit dropdown subtitle is simplified to Spotify utilities');
    assert.ok(!dropdownMatch[0].includes('/SpotKit/</span>'), 'SpotKit dropdown subtitle omits /SpotKit/ path');
    assert.match(htmlContent, /data-analytics-label="Nav Mobile FuzzArchives"[\s\S]*?<span class="nav-switcher-path">&nearr;<\/span>/, 'Switcher mobile section FuzzArchives link uses diagonal up-right arrow');
    assert.match(htmlContent, /data-analytics-label="Nav Mobile SpotKit"[\s\S]*?<span class="nav-switcher-path">&nearr;<\/span>/, 'Switcher mobile section SpotKit link uses diagonal up-right arrow');
    assert.match(htmlContent, /data-analytics-label="Nav Mobile Beli Ranking Normalization"[\s\S]*?<span class="nav-switcher-path">&nearr;<\/span>/, 'Switcher mobile section Beli Normalization link uses diagonal up-right arrow');
    assert.match(htmlContent, /data-analytics-label="SpotKit"[\s\S]*?<span class="pill-arrow" aria-hidden="true">&nearr;<\/span>/, 'Main Projects SpotKit pill uses diagonal up-right arrow');
    assert.strictEqual((htmlContent.match(/href="\/SpotKit\/" target="_blank" rel="noopener noreferrer"/g) || []).length, 3, 'All SpotKit links open in a new tab');

    assert.ok(!htmlContent.includes('fa fa-file"'), 'Homepage replaces generic fa-file icon on Resume');
    assert.ok(htmlContent.includes('class="link-pill link-pill-primary"'), 'Homepage highlights Resume with primary pill CTA');
    assert.ok(htmlContent.includes('<span class="pill-badge">PDF &nearr;</span>'), 'Homepage Resume pill includes PDF badge');
    assert.strictEqual((htmlContent.match(/class="link-pill link-pill-outline"/g) || []).length, 2, 'LinkedIn and GitHub use labeled outline pills');
    assert.strictEqual((htmlContent.match(/class="link-pill link-pill-outline-teal(?:\s|")/g) || []).length, 3, 'Personal links use teal outline pill cards');
    assert.strictEqual((htmlContent.match(/class="link-pill link-pill-portfolio(?:\s|")/g) || []).length, 3, 'Portfolio links use labeled portfolio pills');
    assert.strictEqual((htmlContent.match(/class="link-pill link-pill-project(?:\s|")/g) || []).length, 3, 'Project links use labeled project pills');
    assert.match(htmlContent, /\.social-icons a\.link-pill-primary svg\s*\{\s*fill:\s*none;\s*\}/, 'Resume pill SVG specificity overrides .social-icons a svg fill');
    assert.doesNotMatch(htmlContent, /\.link-pill-portfolio \.link-label\s*\{[^}]*font-weight:\s*bold;/, 'Portfolio pill labels are not bold');
    assert.doesNotMatch(htmlContent, /\.link-pill-project \.link-label\s*\{[^}]*font-weight:\s*bold;/, 'Default project pill labels are not bold');
    assert.match(htmlContent, /\.link-pill-featured \.link-label\s*\{\s*font-weight:\s*bold;\s*\}/, 'Featured pill labels are bold');
    assert.strictEqual((htmlContent.match(/link-pill-featured"/g) || []).length, 3, 'Instagram, Production, and FuzzArchives are marked with link-pill-featured');
    assert.ok(htmlContent.includes('class="link-pill link-pill-outline-teal link-pill-featured" aria-label="Instagram"'), 'Instagram pill is marked with link-pill-featured');
    assert.ok(htmlContent.includes('class="link-pill link-pill-portfolio link-pill-featured" aria-label="Production"'), 'Production pill is marked with link-pill-featured');
    assert.ok(htmlContent.includes('class="link-pill link-pill-project link-pill-featured"\n            aria-label="FuzzArchives"'), 'FuzzArchives pill is marked with link-pill-featured');

    const footerMatch = htmlContent.match(/<footer class="site-footer">[\s\S]*?<\/footer>/);
    assert.ok(footerMatch, 'Homepage has site-footer');
    assert.ok(footerMatch[0].includes('data-analytics-label="Footer Production"'), 'Homepage footer includes Production');
    assert.ok(footerMatch[0].includes('data-analytics-label="Footer DJing"'), 'Homepage footer includes DJing');
    assert.ok(footerMatch[0].includes('data-analytics-label="Footer Resume PDF"'), 'Homepage footer includes Resume');
    assert.ok(!footerMatch[0].includes('href="/raas/"'), 'Homepage footer omits /raas/ link');
    assert.ok(!footerMatch[0].includes('Footer Raas / Garba'), 'Homepage footer omits Raas / Garba link');

    const indexAnchors = htmlContent.match(/<a\b[^>]*>/gi) || [];
    assert.ok(indexAnchors.length >= 25, 'Homepage has topnav, mobile drawer, and body links');
    for (const tag of indexAnchors) {
        assert.ok(
            !/\btitle=/.test(tag),
            `Homepage anchor tag omits native title attribute: ${tag}`
        );
    }
});

test('raas/index.html structure and content', () => {
    const raasPath = path.join(__dirname, '..', 'raas', 'index.html');
    const raasContent = fs.readFileSync(raasPath, 'utf8');

    assert.ok(raasContent.includes('<!DOCTYPE html>'), 'Has doctype declaration');
    assert.ok(raasContent.includes('<title>Raas All Stars XII - XV | Rohan Varshney</title>'), 'Has correct title');
    assert.ok(raasContent.includes('<h1 class="title">Raas All Stars XII - XV<span class="cursor"></span></h1>'), 'Has correct main heading');
    assert.ok(raasContent.includes('id="statistics"'), 'Has Statistics section');
    assert.ok(raasContent.includes('Statistics'), 'Has Statistics heading');
    assert.ok(raasContent.includes('<div class="stat-value">22</div>'), 'Has 22 Team Mixes stat');
    assert.ok(raasContent.includes('<div class="stat-value">14</div>'), 'Has 14 Colleges & Teams stat');
    assert.ok(raasContent.includes('<div class="stat-value">87</div>'), 'Has 87 Bid Points Earned stat');
    assert.ok(raasContent.includes('National Champion Mixes'), 'Has National Champion Mixes card');
    assert.ok(raasContent.includes('aria-label="2 National Champion Mixes"'), 'Has 2 National Champion Mixes card label');
    assert.ok(raasContent.includes('<div class="stat-value">11</div>'), 'Has 11 Circuit Mixtapes stat');
    assert.ok(raasContent.includes('<div class="stat-label">Circuit Mixtapes</div>'), 'Has Circuit Mixtapes label without Ladders');
    assert.ok(raasContent.includes('<div class="stat-value">1,788</div>'), 'Has 1,788 Audio Bounces Exported stat');
    assert.ok(raasContent.includes('<div class="stat-label">Raas All Stars Mixes</div>'), 'Has Raas All Stars Mixes card');
    assert.ok(raasContent.includes('<div class="stat-value">6</div>'), 'Has 6 Years Mixing stat');
    assert.ok(raasContent.includes('<div class="stat-label">Years Mixing</div>'), 'Has Years Mixing card');
    assert.strictEqual(
        (raasContent.match(/class="stat-info-btn"/g) || []).length,
        8,
        'Has info button on all 8 stat cards'
    );
    assert.strictEqual(
        (raasContent.match(/class="stat-info-popover"/g) || []).length,
        8,
        'Has info elaboration popover on all 8 stat cards'
    );
    assert.strictEqual(
        (raasContent.match(/class="map-pin-trophy"/g) || []).length,
        1,
        'Has trophy pinpoint for National Champion Dirty South Dandiya'
    );
    assert.ok(!raasContent.includes('map-pin-star'), 'Replaces confusing star pins with trophy + dot pins');
    assert.strictEqual(
        (raasContent.match(/<g class="map-pin\b[^>]*data-state-fips="/g) || []).length,
        14,
        'All 14 map pins declare data-state-fips for state grouping'
    );
    assert.ok(
        raasContent.includes("Nat'l Champ") && raasContent.includes('legend-pin-dot'),
        'Map legend explains both National Champion trophy and Team dot pins'
    );
    assert.ok(raasContent.includes('.state-path-active'), 'Has interactive state-path-active styling');
    assert.match(
        raasContent,
        /<g id="us-states-layer">[\s\S]*?<\/g>\s*<g id="us-state-highlight-layer" aria-hidden="true"><\/g>\s*<g id="us-pins-layer">/,
        'Places #us-state-highlight-layer above #us-states-layer and below #us-pins-layer'
    );
    assert.match(
        raasContent,
        /\.state-path-highlight\s*\{[^}]*fill:\s*none;[^}]*stroke:\s*#111;[^}]*stroke-width:\s*2;[^}]*stroke-linejoin:\s*round;[^}]*pointer-events:\s*none;/,
        'Styles .state-path-highlight overlay outline without fill or pointer interception'
    );
    assert.match(
        raasContent,
        /@media \(max-width: 640px\)[\s\S]*?\.map-tooltip\s*\{[\s\S]*?position:\s*static;[\s\S]*?width:\s*100%;/,
        'Docks map tooltip full-width below map on mobile viewports to prevent overflow'
    );
    assert.ok(raasContent.includes('us-map-svg'), 'Has US heatmap SVG');
    assert.ok(raasContent.includes('map-tooltip'), 'Has map hover tooltip');

    const expectedPins = [
        ['GT Ramblin\' Raas', '2018, 2019, 2021, 2022'],
        ['UCF Knightraas', '2019, 2021, 2022'],
        ['Dirty South Dandiya', '2021, 2022'],
        ['Cornell Big Red Raas', '2021'],
        ['Columbia Raas', '2019, 2021'],
        ['UVA Hooraas', '2021'],
        ['VCU Ricochet Raas', '2021'],
        ['Pitt PantheRaas', '2019'],
        ['CMU Raasta', '2021'],
        ['UNC Tar Heel Raas', '2021'],
        ['UM SwaggeRaas', '2019'],
        ['UF Gatoraas', '2021'],
        ['SLU Raas', '2021'],
        ['UCRaas', '2021'],
    ];
    for (const [team, years] of expectedPins) {
        assert.ok(
            raasContent.includes(`data-team="${team}"`) && raasContent.includes(`data-years="${years}"`),
            `Has map pinpoint for ${team} (${years})`
        );
    }

    assert.ok(raasContent.includes('Fun Facts'), 'Has Fun Facts subsection');
    assert.match(raasContent, /\.fun-facts\s*\{[^}]*background-color:\s*#fff8f9;/, 'Fun Facts card uses crimson tint matching page palette');
    assert.match(raasContent, /\.fun-facts-title\s*\{[^}]*color:\s*#dc143c;/, 'Fun Facts title uses crimson');
    assert.match(raasContent, /\.fun-facts-list li::before\s*\{[^}]*color:\s*#dc143c;/, 'Fun Facts list bullets use crimson');
    assert.ok(!raasContent.includes('Discarded Segments'), 'Fun Facts does not mention Discarded Segments');
    assert.ok(!raasContent.includes('Qurbani'), 'GT Qurbani is removed from statistics and map');
    assert.ok(raasContent.includes('id="hall-of-fame"'), 'Has Hall Of Fame section');
    assert.ok(raasContent.includes('Hall of Fame'), 'Has Hall of Fame heading');
    assert.ok(raasContent.includes('class="hof-actions"') && raasContent.includes('class="hof-download-btn"'), 'Has Hall of Fame top-right Download button');
    assert.ok(raasContent.includes('href="#all-project-files"'), 'Hall of Fame Download button links to #all-project-files');
    assert.ok(raasContent.includes('id="all-project-files"'), 'All Project Files resource card has #all-project-files anchor');
    assert.ok(raasContent.includes('<ul class="hof-list">'), 'Hall Of Fame uses a bulletpoint list');
    assert.ok(!raasContent.includes('class="hof-card"'), 'Hall Of Fame does not use cards');
    assert.ok(raasContent.includes('Raas All Stars</a> Team Mixes (7)</h3>'), 'Has Raas All Stars Team Mixes (7) subsection');
    assert.ok(raasContent.includes('<h3 class="hof-group-title">Competition Mixtapes (11)</h3>'), 'Has Competition Mixtapes (11) subsection');
    assert.strictEqual((raasContent.match(/<details class="hof-group">/g) || []).length, 2, 'Both Hall of Fame groups are collapsible <details> drawers starting closed');
    assert.strictEqual((raasContent.match(/<summary class="hof-group-summary">/g) || []).length, 2, 'Both Hall of Fame groups have <summary> headers');
    assert.ok(raasContent.includes('See more') && raasContent.includes('See less'), 'Hall of Fame collapsible groups have See more / See less labels');
    for (const [label, badge] of [
        ['GT Ramblin\' Raas (2019&ndash;20 &middot; Raas All Stars XII)', 'MP3 <span class="hof-badge-arrow" aria-hidden="true">&darr;</span>'],
        ['Dirty South Dandiya (2021&ndash;22 &middot; Raas All Stars XIV)', 'MP3 <span class="hof-badge-arrow" aria-hidden="true">&darr;</span>'],
        ['Cornell Big Red Raas (2021&ndash;22 &middot; Raas All Stars XIV)', 'MP3 <span class="hof-badge-arrow" aria-hidden="true">&darr;</span>'],
        ['UVA Hooraas (2021&ndash;22 &middot; Raas All Stars XIV)', 'MP3 <span class="hof-badge-arrow" aria-hidden="true">&darr;</span>'],
        ['GT Ramblin\' Raas (2021&ndash;22 &middot; Raas All Stars XIV)', 'MP3 <span class="hof-badge-arrow" aria-hidden="true">&darr;</span>'],
        ['GT Ramblin\' Raas (2022&ndash;23 &middot; Raas All Stars XV)', 'MP3 <span class="hof-badge-arrow" aria-hidden="true">&darr;</span>'],
        ['Raas All Stars XII Mixtape (2020)', 'Full + 4 MP3s'],
        ['Raas All Stars XIII: Raas Reboot Mixtape (2021)', 'Full + 3 MP3s'],
        ['DTX Dandiya Mixtape (2022)', 'Full + 2 MP3s'],
        ['Raas Rampage Mixtape (2022)', 'Full + 3 MP3s'],
        ['Rangeelo Raas Mixtape (2022)', 'MP3 <span class="hof-badge-arrow" aria-hidden="true">&darr;</span>'],
        ['Raas Collab (2022)', 'Full + 9 MP3s'],
        ['Raas Rampage Mixtape (2023)', 'Full + 4 MP3s'],
        ['Raas Collab (2023)', 'Full + 3 MP3s'],
        ['Raas Chaos (2023)', '2 Track MP3s'],
        ['Raas All Stars XV Album (2023)', '2 Track MP3s'],
    ]) {
        assert.ok(raasContent.includes(`<strong>${label}</strong>`), `Hall of Fame lists ${label}`);
        assert.ok(raasContent.includes(badge), `Hall of Fame marks MP3 status (${badge}) for ${label}`);
    }
    assert.strictEqual(
        (raasContent.match(/<a href="#all-project-files" class="hof-badge hof-badge-mp3"/g) || []).length,
        16,
        'All 16 Hall of Fame MP3 badges are clickable links to #all-project-files'
    );
    assert.strictEqual(
        (raasContent.match(/<span class="hof-badge hof-badge-mp3"/g) || []).length,
        0,
        'No non-clickable span MP3 badges remain in Hall of Fame'
    );
    assert.strictEqual(
        (raasContent.match(/class="hof-badge hof-badge-external"[\s\S]*?SoundCloud <span class="hof-badge-arrow" aria-hidden="true">&nearr;<\/span>/g) || []).length,
        7,
        'All 7 SoundCloud links include diagonal arrow indicator'
    );
    assert.doesNotMatch(raasContent, /\.hof-theme\s*\{[^}]*border-radius:/, 'Hall of Fame themes render as plain inline text rather than pill buttons');
    assert.match(raasContent, /\.hof-group-summary\s*\{[^}]*display:\s*inline-flex;/, 'Hall of Fame group summary lays out title and toggle inline');
    assert.ok(raasContent.includes('<strong>GT Ramblin\' Raas (2022&ndash;23 &middot; Raas All Stars XV)</strong> <span class="hof-champ">3rd Place</span>'), 'Tags GT 2022-23 as 3rd Place');
    assert.ok(raasContent.includes('<strong>Dirty South Dandiya (2022&ndash;23 &middot; Raas All Stars XV)</strong>'), 'Hall of Fame lists DSD 2022-23');
    assert.ok(
        raasContent.includes('href="https://soundcloud.com/arunabh-chaudhuri/dirty-south-dandiya-ras-xv-2023-1st-place-ft-rova-1"') &&
        /\bSoundCloud\b/.test(raasContent) &&
        !raasContent.includes('SoundCloud Only'),
        'DSD 2022-23 links to SoundCloud'
    );
    assert.ok(
        raasContent.includes('href="https://soundcloud.com/djmawmba/ras-mixtape?in=user-478563090/sets/um"') &&
        raasContent.includes('data-analytics-label="Raas All Stars XII Mixtape SoundCloud"'),
        'Raas All Stars XII Mixtape links to SoundCloud'
    );
    assert.ok(
        raasContent.includes('href="https://soundcloud.com/v_c_beats/dtx-dandiya-mixtape-2022-ft-dj-cub3d-rova"') &&
        raasContent.includes('data-analytics-label="DTX Dandiya 2022 Mixtape SoundCloud"'),
        'DTX Dandiya Mixtape (2022) links to SoundCloud'
    );
    assert.ok(
        raasContent.includes('href="https://soundcloud.com/mirapedal/rangeelo-raas-2022-official-mixtape-ft-rova-rara?in=sckasturi/sets/raas-mixtapes-2022"') &&
        raasContent.includes('data-analytics-label="Rangeelo Raas 2022 Mixtape SoundCloud"'),
        'Rangeelo Raas Mixtape (2022) links to SoundCloud'
    );
    assert.ok(
        raasContent.includes('href="https://soundcloud.com/mirapedal/the-raas-chaos-official-mixtape-ft-rova"') &&
        raasContent.includes('data-analytics-label="Raas Chaos 2023 Mixtape SoundCloud"'),
        'Raas Chaos (2023) links to SoundCloud'
    );
    assert.ok(
        raasContent.includes('<strong>Raas All Stars XIV Album (2022)</strong>') &&
        raasContent.includes('href="https://soundcloud.com/raasallstars/sets/raas-all-stars-xiv-album"') &&
        raasContent.includes('data-analytics-label="Raas All Stars XIV Album SoundCloud"'),
        'Raas All Stars XIV Album (2022) links to SoundCloud'
    );
    assert.ok(
        raasContent.includes('href="https://soundcloud.com/raasallstars/sets/asmaan-official-ras-xv-album"') &&
        raasContent.includes('data-analytics-label="Raas All Stars XV Album SoundCloud"'),
        'Raas All Stars XV Album (2023) links to SoundCloud'
    );
    const themeAnnotations = [...raasContent.matchAll(/<span class="hof-theme">([^<]+)<\/span>/g)].map((m) => m[1]);
    assert.deepStrictEqual(
        themeAnnotations,
        ['School', 'Jungle Book', 'Birthday', 'Minions', 'Medieval', 'Under The Sea', 'Halftime Show'],
        'Annotates all 7 Raas All Stars team mixes with their themes in order'
    );
    assert.strictEqual(
        (raasContent.match(/href="https:\/\/raasallstars\.com"/g) || []).length,
        3,
        'Links out to official https://raasallstars.com website in hero, Hall of Fame, and Resources'
    );
    assert.ok(!/\bRAS\b/.test(raasContent), 'Replaces all visible uppercase RAS abbreviations with Raas All Stars');
    const hofLists = [...raasContent.matchAll(/<ul class="hof-list">([\s\S]*?)<\/ul>/g)];
    assert.strictEqual(hofLists.length, 2, 'Hall of Fame has 2 hof-list groups');
    assert.ok(hofLists.every((m) => !m[1].includes('&mdash;')), 'Hall Of Fame items omit descriptions after em dash');
    assert.ok(!hofLists[1][1].includes('&ndash;'), 'Competition Mixtapes use single calendar years without two-year season spans');
    assert.ok(raasContent.includes('id="resources"'), 'Has Resources section');
    assert.ok(raasContent.includes('Resources'), 'Has Resources heading');

    const statsIndex = raasContent.indexOf('id="statistics"');
    const hofIndex = raasContent.indexOf('id="hall-of-fame"');
    const mashupsIndex = raasContent.indexOf('id="mashups"');
    const resourcesIndex = raasContent.indexOf('id="resources"');
    assert.ok(
        statsIndex !== -1 && hofIndex !== -1 && mashupsIndex !== -1 && resourcesIndex !== -1 &&
        statsIndex < hofIndex && hofIndex < mashupsIndex && mashupsIndex < resourcesIndex,
        'Sections appear in order: Statistics -> Hall Of Fame -> Mashups -> Resources'
    );

    assert.ok(raasContent.includes('src="../assets/audio/catalog.js"'), 'Raas page loads catalog.js');
    assert.ok(raasContent.includes('src="../assets/js/portfolio.js"'), 'Raas page includes portfolio.js for audio player');
    assert.ok(
        raasContent.indexOf('../assets/audio/catalog.js') < raasContent.indexOf('../assets/js/portfolio.js'),
        'Raas page loads catalog.js before portfolio.js'
    );
    assert.ok(raasContent.includes('href="#mashups"'), 'Topnav links to Mashups section');
    assert.ok(raasContent.includes('data-audio-player'), 'Raas page has declarative audio player');
    assert.ok(raasContent.includes('data-audio-base="../assets/audio/"'), 'Raas player points to ../assets/audio/');
    assert.ok(!/<audio\b/i.test(raasContent), 'Raas page omits eager <audio> tags so initial load downloads 0 audio bytes');
    assert.ok(!/data-audio-file="[^"]*\.mp3"|\.mp3["']/i.test(raasContent), 'Raas HTML omits static .mp3 paths to reduce crawler exposure');
    for (const leaked of ['Chunalida', 'Chunari', 'Himali Vyas Naik', 'Post Malone', 'Calvin Harris']) {
        assert.ok(!raasContent.includes(leaked), `Raas HTML omits static unlicensed title/artist string: ${leaked}`);
    }

    const raasPlayerMatch = raasContent.match(/<article class="player"[\s\S]*?<\/article>/);
    assert.ok(raasPlayerMatch, 'Raas page has featured player article');
    assert.ok(raasPlayerMatch[0].includes('data-catalog-section="raas"'), 'Raas featured player declares data-catalog-section="raas"');
    assert.ok(raasPlayerMatch[0].includes('data-nosnippet'), 'Raas featured player marks data-nosnippet');
    assert.ok(raasPlayerMatch[0].includes('aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>'), 'Raas featured player waveform div is intact');
    assert.ok(raasPlayerMatch[0].includes('<span class="player-time" data-player-time aria-live="off">0:00</span>'), 'Raas featured player time span is intact');
    assert.ok(!raasPlayerMatch[0].includes('<li'), 'Raas featured player contains no list items');
    assert.ok(raasPlayerMatch[0].includes('data-playback-mode="loop" aria-pressed="false"'), 'Raas player includes Loop toggle defaulting to off');
    assert.ok(raasPlayerMatch[0].includes('data-playback-mode="continue" aria-pressed="true"'), 'Raas player includes Continue toggle defaulting to on');
    assert.ok(raasContent.includes('.player-mode-btn[aria-pressed="true"]'), 'Raas CSS styles active playback mode toggle');

    const raasListMatch = raasContent.match(/<ul class="release-list(?:\s+[^"]*)?" id="raas-release-list"[^>]*>([\s\S]*?)<\/ul>/);
    assert.ok(raasListMatch, 'Raas page has #raas-release-list container');
    assert.ok(
        raasContent.includes('class="release-list is-scrollable" id="raas-release-list" data-catalog-list="raas"'),
        'Marks Raas Mashups release list as scrollable and dynamically hydrated'
    );
    assert.ok(
        raasContent.includes('class="release-scroll-wrap is-scrollable" data-release-scroll-wrap data-nosnippet') &&
        raasContent.includes('data-release-scroll-cue') &&
        raasContent.includes('data-release-scroll-more') &&
        raasContent.includes('Scroll for more'),
        'Wraps Raas #raas-release-list with data-nosnippet, scroll-cue fade, and clickable Scroll for more button'
    );
    assert.ok(
        raasContent.includes('.release-list.is-scrollable::-webkit-scrollbar') &&
        raasContent.includes('max-height: 410px;'),
        'Raas inline CSS styles always-visible scrollbar and mid-card peek height'
    );
    assert.ok(
        !raasContent.includes('var(--'),
        'Raas inline CSS does not reference undefined CSS custom properties'
    );

    const raasAudioDir = path.join(__dirname, '..', 'assets', 'audio', 'mashups', 'raas');
    const raasDiskMp3s = fs.readdirSync(raasAudioDir)
        .filter((f) => !f.startsWith('.') && f.toLowerCase().endsWith('.mp3'))
        .map((f) => `mashups/raas/${f}`);
    assert.strictEqual(raasDiskMp3s.length, 12, 'Discovers all 12 Raas MP3 files under assets/audio/mashups/raas/');

    const catalogJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'audio', 'catalog.js'), 'utf8');
    const catalogSandbox = { window: {} };
    catalogSandbox.window = catalogSandbox;
    vm.runInContext(catalogJs, vm.createContext(catalogSandbox));
    const raasCatalog = catalogSandbox.__ROVA_AUDIO_CATALOG.raas;
    assert.strictEqual(raasCatalog.length, raasDiskMp3s.length, 'catalog.js raas list has one entry per Raas MP3 on disk');

    const raasRenderedFiles = new Set();
    for (const track of raasCatalog) {
        assert.ok(track.file.startsWith('mashups/raas/'), `Raas catalog only includes mashups/raas/ files: ${track.file}`);
        raasRenderedFiles.add(track.file);
        const fullMp3Path = path.join(__dirname, '..', 'assets', 'audio', ...track.file.split('/'));
        assert.ok(fs.existsSync(fullMp3Path), `Raas audio file exists on disk: ${track.file}`);
        const mp3Header = fs.readFileSync(fullMp3Path).subarray(0, 3).toString('ascii');
        assert.ok(mp3Header === 'ID3' || mp3Header.charCodeAt(0) === 0xff, `${track.file} has valid MP3/ID3 header`);
        assert.match(track.duration, /^\d+:\d{2}$/, `${track.file} has formatted duration`);
        assert.ok(track.title.length > 0, `${track.file} has non-empty title`);
        assert.ok(track.meta.length > 0, `${track.file} has non-empty meta`);
        assert.ok(!track.meta.includes('Raas Mashup ·'), `${track.file} omits redundant Raas Mashup prefix`);
        const peaks = track.peaks.split(',').map((n) => Number(n.trim()));
        assert.strictEqual(peaks.length, 80, `${track.file} data-peaks has 80 bars`);
        assert.ok(peaks.every((n) => Number.isInteger(n) && n >= 12 && n <= 100), `${track.file} peaks are integers in 12..100`);
    }
    for (const relFile of raasDiskMp3s) {
        assert.ok(raasRenderedFiles.has(relFile), `Every Raas MP3 on disk is in catalog.js: ${relFile}`);
    }

    const raasFiles = raasCatalog.map((t) => t.file);
    assert.strictEqual(raasFiles[0], 'mashups/raas/chunalida.mp3', 'Chunalida is first in Raas mashups');
    assert.strictEqual(raasFiles[1], 'mashups/raas/tongue-tied-greedy.mp3', 'Tongue Tied Greedy is second in Raas mashups');
    assert.strictEqual(raasFiles[5], 'mashups/raas/besharam-divya.mp3', 'Besharam Rang × Aavya Divya is sixth in Raas mashups');
    assert.ok(raasCatalog.some((t) => t.title === 'Besharam Rang × Aavya Divya'), 'Besharam Rang × Aavya Divya title is in catalog');
    assert.ok(raasCatalog.some((t) => t.title === 'Phool Phool × Jai Jai'), 'Phool Phool × Jai Jai title is in catalog');
    assert.ok(raasCatalog.some((t) => t.title === 'Sachi Re Mari (Live EDM Remix)'), 'Sachi Re Mari (Live EDM Remix) title is in catalog');
    assert.strictEqual(raasFiles[6], 'mashups/raas/vari-dna.mp3', 'VariD(o)NA is seventh in Raas mashups');

    assert.ok(raasContent.includes('<span class="resource-title">All Project Files &amp; Hall of Fame</span>'), 'Has All Project Files & Hall of Fame section');
    assert.ok(raasContent.includes('Hall of Fame MP3s and Logic Pro X project files'), 'All Project Files description mentions Hall of Fame MP3s');
    assert.ok(raasContent.includes('href="https://drive.google.com/drive/folders/1RIb04DsH7YmGpx7YLLmsJvrYgw7L4jKg?usp=sharing"'), 'Has All Project Files Google Drive link');
    assert.ok(raasContent.includes('data-analytics-label="All Project Files" data-analytics-status="live"'), 'Tracks All Project Files as live');
    assert.ok(raasContent.includes('View access by request only') && raasContent.includes('comment in your request'), 'Emphasizes view-access request and recommended comment for All Project Files');
    assert.ok(raasContent.includes('<span class="resource-title">How to In-House Mix for Raas</span>'), 'Has How to In-House Mix for Raas section');
    assert.ok(raasContent.includes('href="https://docs.google.com/document/d/1MljkjOZmstdsRXOnsO0Z_NJqpnJQsBKbyGvo37Y1dNg/edit?usp=sharing"'), 'Has How to In-House Mix for Raas Google Docs link');
    assert.ok(raasContent.includes('data-analytics-label="How to In-House Mix for Raas" data-analytics-status="live"'), 'Tracks How to In-House Mix for Raas as live');
    assert.ok(raasContent.includes('<span class="resource-title">ROVA Raas Sounds</span>'), 'Has ROVA Raas Sounds section');
    assert.ok(raasContent.includes('data-analytics-label="ROVA Raas Sounds" data-analytics-status="live"'), 'Tracks ROVA Raas Sounds as live');
    assert.ok(raasContent.includes('href="https://drive.google.com/drive/folders/1tneKiwTXmKsR8wzAICItM6zUChy3d5NX?usp=sharing"'), 'Has ROVA Raas Sounds Google Drive link');
    assert.ok(raasContent.includes('class="resource-card resource-card-embed"'), 'Has nested Spotify playlist resource card');
    assert.ok(raasContent.includes('<span class="resource-title">Raas &amp; Garba Playlist</span>'), 'Has Raas & Garba Playlist title');
    assert.ok(
        raasContent.includes('href="https://open.spotify.com/playlist/5QM4XZEV8vLRkLwHpTxPxP?si=15cacaca032f486a"') &&
        raasContent.includes('data-analytics-label="Raas &amp; Garba Spotify Playlist" data-analytics-status="live"'),
        'Has tracked outbound link to Spotify playlist'
    );
    assert.ok(
        raasContent.includes('src="https://open.spotify.com/embed/playlist/5QM4XZEV8vLRkLwHpTxPxP?utm_source=generator&amp;si=29a16ad001c64708"') &&
        raasContent.includes('height="352"') &&
        raasContent.includes('loading="lazy"') &&
        raasContent.includes('title="Spotify Embed: Raas &amp; Garba Playlist"'),
        'Has lazy-loaded Spotify playlist embed iframe with accessible title'
    );
    assert.ok(
        raasContent.includes('<span class="resource-title">Raas All Stars SoundCloud</span>') &&
        raasContent.includes('href="https://soundcloud.com/raasallstars"') &&
        raasContent.includes('data-analytics-label="Raas All Stars Official SoundCloud" data-analytics-status="live"'),
        'Has Raas All Stars SoundCloud resource card'
    );
    assert.ok(raasContent.includes('coming-soon-banner'), 'Has coming soon banner for unavailable links');
    assert.ok(raasContent.includes('src="../assets/logo-nav.png"'), 'Has main logo');
    assert.ok(raasContent.includes('src="../assets/freehand-signature-3.png"'), 'Has freehand signature logo');
    assert.ok(raasContent.includes('<nav class="topnav"'), 'Has sticky top navigation header');
    assert.ok(raasContent.includes('class="nav-switcher" data-nav-dropdown'), 'Raas topnav includes page switcher dropdown');
    assert.ok(raasContent.includes('data-analytics-label="Switcher Resume PDF"'), 'Raas page switcher includes Resume PDF link');
    const raasSwitcherMatch = raasContent.match(/id="raas-page-switcher"[\s\S]*?<div class="nav-switcher-mobile-sections">/);
    assert.ok(raasSwitcherMatch, 'Matches Raas Switch Page section');
    assert.ok(!raasSwitcherMatch[0].includes('<span class="nav-switcher-path">/</span>'), 'Raas switcher omits / path');
    assert.ok(!raasSwitcherMatch[0].includes('<span class="nav-switcher-path">/production/</span>'), 'Raas switcher omits /production/ path');
    assert.ok(!raasSwitcherMatch[0].includes('<span class="nav-switcher-path">/dj/</span>'), 'Raas switcher omits /dj/ path');
    assert.ok(raasSwitcherMatch[0].includes('fa fa-home'), 'Raas switcher includes Home icon');
    assert.ok(raasSwitcherMatch[0].includes('fa fa-microphone'), 'Raas switcher includes Production icon');
    assert.ok(raasSwitcherMatch[0].includes('switcher-dandiya-front'), 'Raas switcher includes Raas / Garba dandiya icon');
    assert.ok(raasSwitcherMatch[0].includes('<span class="nav-switcher-path">Current</span>'), 'Raas switcher keeps Current indicator');
    assert.ok(raasSwitcherMatch[0].includes('<span class="nav-switcher-path">PDF &nearr;</span>'), 'Raas switcher keeps PDF indicator');
    assert.match(raasContent, /\.nav-switcher-menu\s*\{[^}]*max-width:\s*calc\(100vw - 24px\);/, 'Raas switcher menu caps max-width to viewport');
    assert.match(raasContent, /@media \(max-width: 600px\)[\s\S]*?\.topnav-brand \.topnav-signature\s*\{\s*display:\s*none;/, 'Raas hides .topnav-signature on narrow mobile viewports');
    assert.match(raasContent, /<a class="topnav-brand"[^>]*>[\s\S]*?class="topnav-logo"[\s\S]*?<span class="topnav-brand-dot" aria-hidden="true">&bull;<\/span>[\s\S]*?class="topnav-signature"/, 'Raas topnav brand includes neutral bullet separator between logo and signature');
    assert.match(raasContent, /\.topnav-brand\s*\{[^}]*border-radius:\s*999px;[^}]*background:\s*rgba\(0,\s*0,\s*0,\s*0\.035\);[^}]*border:\s*1px solid rgba\(0,\s*0,\s*0,\s*0\.1\);/, 'Raas topnav brand uses light-theme translucent pill styling');
    assert.match(raasContent, /\.topnav-brand-dot\s*\{[^}]*color:\s*rgba\(0,\s*0,\s*0,\s*0\.32\);/, 'Raas topnav brand dot uses subtle neutral gray');
    assert.match(raasContent, /@media \(max-width: 600px\)[\s\S]*?\.topnav-brand \.topnav-brand-dot\s*\{\s*display:\s*none;/, 'Raas hides .topnav-brand-dot on narrow mobile viewports alongside .topnav-signature');
    assert.match(raasContent, /\.topnav-inner\s*\{[^}]*max-width:\s*920px;/, 'Raas topnav-inner widens to 920px so nav links stay on one line');
    assert.match(raasContent, /\.topnav-links a\s*\{[^}]*white-space:\s*nowrap;/, 'Raas topnav-links prevent multi-word items like Hall Of Fame from wrapping');
    assert.ok(raasContent.includes('href="#statistics"'), 'Topnav links to Statistics section');
    assert.ok(raasContent.includes('href="#hall-of-fame"'), 'Topnav links to Hall Of Fame section');
    assert.ok(raasContent.includes('href="#resources"'), 'Topnav links to Resources section');
    assert.ok(raasContent.includes('src="../assets/js/analytics.js"'), 'Includes shared analytics script');
    assert.ok(raasContent.includes('data-analytics-event="raas_resource_click"'), 'Tracks Raas resource clicks');
    assert.ok(raasContent.includes('<footer class="footer">'), 'Has semantic footer matching DJ/Production pages');
    assert.ok(raasContent.includes('class="footer-links"'), 'Footer has footer-links container');
    assert.ok(raasContent.includes('class="footer-social"'), 'Footer has footer-social container');
    assert.ok(raasContent.includes('href="../production/"'), 'Footer cross-links to Production');
    assert.ok(raasContent.includes('href="../dj/"'), 'Footer cross-links to DJing');
    assert.ok(
        raasContent.indexOf('data-analytics-label="Footer Production"') <
        raasContent.indexOf('data-analytics-label="Footer DJing"'),
        'Raas footer links Production before DJing'
    );
    assert.ok(
        raasContent.includes('class="footer-disclaimer"') &&
        raasContent.includes('unmonetized portfolio previews demonstrating historical collegiate mixing work') &&
        raasContent.includes('not for sale, licensing, or redistribution') &&
        raasContent.includes('mailto:rohanvar@gmail.com?subject=Audio%20Removal%20Request'),
        'Raas footer includes aligned portfolio preview copyright & removal notice'
    );
});

test('dj/index.html structure and content', () => {
    const djPath = path.join(__dirname, '..', 'dj', 'index.html');
    const djContent = fs.readFileSync(djPath, 'utf8');

    assert.ok(djContent.includes('<!DOCTYPE html>'), 'Has doctype declaration');
    assert.ok(djContent.includes('<title>DJ ROVA — Bookings | Rohan Varshney</title>'), 'Has correct title');
    assert.ok(djContent.includes('data-contact-email='), 'Has data-contact-email attribute');
    assert.ok(djContent.includes('id="sound"'), 'Has Sound section');
    assert.ok(!djContent.includes('id="listen"'), 'Removes Listen section');
    assert.ok(djContent.includes('id="events"'), 'Has Events section');
    assert.ok(!djContent.includes('id="gigs"') && !djContent.includes('Selected Gigs') && !djContent.includes('href="#gigs"'), 'Removes Selected Gigs section and nav link');
    assert.ok(djContent.includes('id="press"'), 'Has Press Kit section');
    assert.ok(djContent.includes('id="faq"'), 'Has FAQ section');
    const djFaqMatch = djContent.match(/<section[^>]*id="faq"[\s\S]*?<\/section>/);
    assert.ok(djFaqMatch, 'Matches DJ FAQ section');
    assert.ok(
        !/(?:—|&mdash;|&#8212;|&#x2014;)/i.test(djFaqMatch[0]),
        'DJ FAQ section contains no em dashes'
    );
    assert.ok(djContent.includes('id="book"'), 'Has Booking section');
    assert.ok(
        djContent.includes('<h2 class="contact-title">Let&rsquo;s give your night <span>motion.</span></h2>'),
        'Booking heading reads Let’s give your night motion.'
    );
    assert.ok(djContent.includes('data-mailto-form'), 'Has mailto inquiry form');
    assert.ok(djContent.includes('data-share'), 'Has share button');
    assert.ok(djContent.includes('title="Copy page URL"'), 'DJ share button advertises copying the page URL');
    assert.ok(djContent.includes('id="coming-soon-banner"'), 'DJ page has toast banner element');
    assert.ok(!djContent.includes('data-waveform'), 'Removes placeholder waveform visual');
    assert.ok(!djContent.includes('class="player"'), 'Removes featured mix player placeholder');
    assert.ok(!djContent.includes('mix-card'), 'Removes mix card placeholders');
    assert.ok(!djContent.includes('Brooklyn After Hours'), 'Removes Brooklyn After Hours placeholder set');
    assert.ok(!djContent.includes('Mixcloud'), 'Removes Mixcloud placeholder link');
    assert.ok(djContent.includes('data-bio-tab="short"'), 'Has short bio tab');
    assert.ok(djContent.includes('data-bio-tab="long"'), 'Has long bio tab');
    assert.ok(djContent.includes('class="dj-rig"'), 'Has live DJ rig visual');
    assert.ok(djContent.includes('<header class="hero hero-dj">'), 'DJ hero uses hero-dj class for horizontal console proportions');
    assert.ok(djContent.includes('src="../assets/img/faces/dj1.JPG"'), 'Deck A displays dj1.JPG artwork');
    assert.ok(djContent.includes('src="../assets/img/faces/dj2.JPG"'), 'Deck B displays dj2.JPG artwork');

    const deckAMatch = djContent.match(/<div class="dj-deck is-a">([\s\S]*?)<div class="dj-mixer">/);
    assert.ok(deckAMatch, 'Finds Deck A block before mixer');
    assert.ok(
        deckAMatch[1].indexOf('dj1.JPG') < deckAMatch[1].indexOf('class="dj-deck-wheel"') &&
        deckAMatch[1].indexOf('class="dj-deck-wheel"') < deckAMatch[1].indexOf('class="dj-platter"'),
        'Deck A places dj1.JPG panel on the outer left of the circle platter'
    );

    const deckBMatch = djContent.match(/<div class="dj-deck is-b">([\s\S]*?)<div class="dj-xfader">/);
    assert.ok(deckBMatch, 'Finds Deck B block before crossfader');
    assert.ok(
        deckBMatch[1].indexOf('class="dj-deck-wheel"') < deckBMatch[1].indexOf('class="dj-platter"') &&
        deckBMatch[1].indexOf('class="dj-platter"') < deckBMatch[1].indexOf('dj2.JPG'),
        'Deck B places dj2.JPG panel on the outer right of the circle platter'
    );

    const cssContent = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');
    assert.match(
        cssContent,
        /\.dj-deck\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:/,
        'CSS styles .dj-deck as a horizontal 2-column grid'
    );
    assert.match(
        cssContent,
        /\.dj-deck-art\s*\{[^}]*aspect-ratio:\s*14\s*\/\s*15;/,
        'CSS zooms out .dj-deck-art to 14/15 aspect ratio'
    );
    assert.match(
        cssContent,
        /\.dj-deck\.is-a\s+\.dj-deck-art\s+img\s*\{[^}]*object-position:\s*center\s+90%;/,
        'CSS frames Deck A artwork lower to show both Rohan and the DJ controller'
    );
    assert.ok(!djContent.includes('Press photo placeholder'), 'Replaces static press photo placeholder');
    assert.ok(djContent.includes('src="../assets/logo-nav.png"'), 'Has main logo in header');
    assert.ok(djContent.includes('src="../assets/freehand-signature-3.png"'), 'Has freehand signature logo in header');
    assert.ok(djContent.includes('href="../production/"'), 'Cross-links to Production');
    assert.ok(
        djContent.includes('href="../production/#collab"') && djContent.includes('data-analytics-label="Booking Production Link"'),
        'DJ booking form cross-links to Production collab form'
    );
    assert.ok(djContent.includes('class="nav-switcher" data-nav-dropdown'), 'DJ topnav includes page switcher dropdown');
    assert.ok(djContent.includes('data-analytics-label="Switcher Resume PDF"'), 'DJ page switcher includes Resume PDF link');
    const djSwitcherMatch = djContent.match(/id="dj-page-switcher"[\s\S]*?<div class="nav-switcher-mobile-sections">/);
    assert.ok(djSwitcherMatch, 'Matches DJ Switch Page section');
    assert.ok(!djSwitcherMatch[0].includes('<span class="nav-switcher-path">/</span>'), 'DJ switcher omits / path');
    assert.ok(!djSwitcherMatch[0].includes('<span class="nav-switcher-path">/production/</span>'), 'DJ switcher omits /production/ path');
    assert.ok(!djSwitcherMatch[0].includes('<span class="nav-switcher-path">/dj/</span>'), 'DJ switcher omits /dj/ path');
    assert.ok(djSwitcherMatch[0].includes('fa fa-home'), 'DJ switcher includes Home icon');
    assert.ok(djSwitcherMatch[0].includes('fa fa-microphone'), 'DJ switcher includes Production icon');
    assert.ok(djSwitcherMatch[0].includes('<span class="nav-switcher-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'), 'DJ switcher includes DJing icon');
    assert.ok(djSwitcherMatch[0].includes('<span class="nav-switcher-path">Current</span>'), 'DJ switcher keeps Current indicator');
    assert.ok(djSwitcherMatch[0].includes('<span class="nav-switcher-path">PDF &nearr;</span>'), 'DJ switcher keeps PDF indicator');
    assert.match(cssContent, /\.nav-switcher-menu\s*\{[^}]*max-width:\s*calc\(100vw - 24px\);/, 'Portfolio switcher menu caps max-width to viewport');
    assert.match(cssContent, /@media \(max-width: 560px\)[\s\S]*?\.topnav-brand \.topnav-signature\s*\{\s*display:\s*none;/, 'Portfolio CSS hides .topnav-signature on narrow mobile viewports');
    assert.match(djContent, /<a class="topnav-brand"[^>]*>[\s\S]*?class="topnav-logo"[\s\S]*?<span class="topnav-brand-dot" aria-hidden="true">&bull;<\/span>[\s\S]*?class="topnav-signature"/, 'DJ topnav brand includes neutral bullet separator between logo and signature');
    assert.match(cssContent, /\.topnav-brand\s*\{[^}]*border-radius:\s*999px;[^}]*background:\s*rgba\(0,\s*0,\s*0,\s*0\.035\);[^}]*border:\s*1px solid rgba\(0,\s*0,\s*0,\s*0\.1\);/, 'Portfolio CSS topnav brand uses light-theme translucent pill styling');
    assert.match(cssContent, /\.topnav-brand-dot\s*\{[^}]*color:\s*rgba\(0,\s*0,\s*0,\s*0\.32\);/, 'Portfolio CSS topnav brand dot uses subtle neutral gray');
    assert.match(cssContent, /@media \(max-width: 560px\)[\s\S]*?\.topnav-brand \.topnav-brand-dot\s*\{\s*display:\s*none;/, 'Portfolio CSS hides .topnav-brand-dot on narrow mobile viewports alongside .topnav-signature');
    assert.ok(!djContent.includes('href="../raas/"') && !djContent.includes('/raas/'), 'Does not link to Raas / Garba from DJing page');
    assert.ok(djContent.includes('src="../assets/js/analytics.js"'), 'Includes analytics script');
    assert.ok(djContent.includes('src="../assets/js/portfolio.js"'), 'Includes portfolio script');

    // Updated genres, bio, location, Serato setup, and placeholder removal
    assert.ok(djContent.includes('house (disco, tech, progressive)'), 'Includes house (disco, tech, progressive)');
    assert.ok(djContent.includes('throwbacks'), 'Includes throwbacks');
    assert.ok(!djContent.includes('Desi house') && !djContent.includes('Desi House'), 'Removes Desi house references');
    assert.ok(!djContent.includes('Afrobeats') && !djContent.includes('Hip-Hop / Afro'), 'Removes Afrobeats references');
    assert.ok(djContent.includes('built on years of production.'), 'Includes years of production');
    assert.ok(!djContent.includes('national-champion'), 'Removes national-champion reference');
    assert.ok(djContent.includes('<i class="fa fa-map-marker" aria-hidden="true"></i>Brooklyn, NYC'), 'Includes Brooklyn, NYC');
    assert.ok(!djContent.includes('Travels nationwide'), 'Removes Travels nationwide');
    assert.ok(djContent.includes('Serato DJ Pro'), 'Includes Serato DJ Pro in Tech Rider');
    assert.ok(!djContent.includes('Rekordbox'), 'Removes Rekordbox reference');

    const djHeroMatch = djContent.match(/<header class="hero hero-dj">[\s\S]*?<\/header>/);
    assert.ok(djHeroMatch, 'Matches DJ hero header block');
    assert.ok(djHeroMatch[0].includes('Open-Format'), 'DJ hero meta-row uses Open-Format');
    assert.ok(djHeroMatch[0].includes('ROVA LIVE SET'), 'DJ rig top bar uses ROVA LIVE SET');
    assert.ok(djHeroMatch[0].includes('<span class="dj-deck-state">CUE</span>'), 'Deck B platter hub uses CUE');
    assert.ok(djHeroMatch[0].includes('<span class="dj-deck-bpm">8A &middot; 126 BPM</span>'), 'Deck B metadata uses 8A · 126 BPM');
    assert.ok(!/serato dj pro/i.test(djHeroMatch[0]), 'DJ hero omits Serato DJ Pro software jargon');
    assert.ok(!djHeroMatch[0].includes('SYNC'), 'DJ hero omits SYNC label');
    assert.ok(djContent.includes('data-contact-email="rohanvar@gmail.com"'), 'Uses rohanvar@gmail.com as booking email');
    assert.ok(!djContent.includes('bookings@example.com'), 'Removes bookings@example.com placeholder');

    assert.ok(djContent.includes('</span> Now booking</div>'), 'Status chip reads Now booking');
    assert.ok(!djContent.includes('Now booking 2026'), 'Removes date range from status chip');

    assert.ok(
        djContent.includes('Open-format DJ blending <strong>Bollywood, house, hip-hop &amp; throwbacks</strong> into seamless,\n          high-energy sets &mdash; built on years of production.'),
        'Hero lead uses concise copy'
    );
    assert.ok(!djContent.includes('drop the dhol'), 'Removes drop the dhol from hero lead');

    const chipsMatch = djContent.match(/<div class="chips">([\s\S]*?)<\/div>/);
    assert.ok(chipsMatch, 'Has What you\'ll hear chips');
    assert.ok(chipsMatch[1].includes('<span class="chip">Pop</span>'), 'Chips include Pop');
    assert.ok(chipsMatch[1].includes('<span class="chip">Punjabi</span>'), 'Chips include Punjabi');
    assert.ok(chipsMatch[1].includes('<span class="chip">Electronic</span>'), 'Chips include Electronic');
    assert.ok(!chipsMatch[1].includes('Bhangra'), 'Chips exclude Bhangra');

    const eventsMatch = djContent.match(/<section[^>]*id="events"[\s\S]*?<\/section>/);
    assert.ok(eventsMatch, 'Has Events section');
    assert.ok(eventsMatch[0].includes('class="grid-2"'), 'Events section uses grid-2');
    assert.strictEqual((eventsMatch[0].match(/class="tile"/g) || []).length, 4, 'Events section has 4 cards');
    assert.ok(!eventsMatch[0].includes('Weddings &amp; Sangeets'), 'Events section removes Weddings & Sangeets');
    assert.ok(!eventsMatch[0].includes('College &amp; Showcases'), 'Events section removes College & Showcases');
    assert.ok(!eventsMatch[0].includes('Corporate &amp; Brand'), 'Events section removes Corporate & Brand');
    assert.ok(eventsMatch[0].includes('House &amp; Apartment Parties'), 'Events section highlights House & Apartment Parties');
    assert.ok(!/wedding|sangeet|corporate|conference/i.test(djContent), 'DJ page removes formal wedding/conference copy');
    assert.ok(djContent.includes('Plug-and-play setup'), 'DJ page highlights plug-and-play setup');

    assert.ok(!djContent.includes('id="testimonials"') && !djContent.includes('Kind Words'), 'Removes Kind Words section');
    assert.ok(!djContent.includes('ig.me/m/'), 'DJ page does not use broken ig.me/m/ links');
    assert.ok(djContent.includes('href="https://www.instagram.com/rohanvar"'), 'DJ page links to instagram.com/rohanvar');

    const djWithoutFooter = djContent.replace(/<footer[\s\S]*?<\/footer>/, '');
    assert.ok(!/raas|garba|navratri|collegiate/i.test(djWithoutFooter), 'DJ page body copy is agnostic of Raas/Garba');
    assert.ok(!/soundcloud/i.test(djContent), 'Removes all SoundCloud links and references');

    const leftoverPlaceholders = [
        '[Spring',
        '[City',
        '[Featured',
        '[60]',
        '[2026]',
        '[Sangeet',
        '[Desi',
        '[Navratri',
        '[Open',
        '[Dec',
        '[Venue',
        '[Name',
        '[Update',
        '[DDJ',
        '[region]',
        '[weddings',
    ];
    for (const token of leftoverPlaceholders) {
        assert.ok(!djContent.includes(token), `Removes leftover placeholder token: ${token}`);
    }
});

test('production/index.html structure and content', () => {
    const prodPath = path.join(__dirname, '..', 'production', 'index.html');
    const prodContent = fs.readFileSync(prodPath, 'utf8');

    assert.ok(prodContent.includes('<!DOCTYPE html>'), 'Has doctype declaration');
    assert.ok(prodContent.includes('<title>ROVA Production — Collabs, Remixes &amp; Custom Mixes | Rohan Varshney</title>'), 'Has correct title');
    assert.ok(prodContent.includes('data-contact-email='), 'Has data-contact-email attribute');
    assert.ok(prodContent.includes('id="releases"'), 'Has Releases section');
    assert.ok(prodContent.includes('id="services"'), 'Has Services section');
    assert.ok(!prodContent.includes('id="process"') && !prodContent.includes('How It Works') && !prodContent.includes('href="#process"'), 'Removes How It Works section and nav link');
    assert.ok(!prodContent.includes('id="credits"') && !prodContent.includes('Experience &amp; Toolkit') && !prodContent.includes('href="#credits"'), 'Removes Experience & Toolkit section and nav link');
    assert.ok(!prodContent.includes('id="testimonials"') && !prodContent.includes('Kind Words'), 'Removes Kind Words section');
    assert.ok(!prodContent.includes('ig.me/m/'), 'Production page does not use broken ig.me/m/ links');
    assert.ok(prodContent.includes('href="https://www.instagram.com/rohanvar"'), 'Production page links to instagram.com/rohanvar');
    assert.ok(!prodContent.includes('id="faq"') && !prodContent.includes('href="#faq"'), 'Removes FAQ section and nav link');
    assert.ok(prodContent.includes('id="collab"'), 'Has Collab section');
    assert.ok(prodContent.includes('data-mailto-form'), 'Has mailto collab form');
    assert.ok(prodContent.includes('data-share'), 'Has share button');
    assert.ok(prodContent.includes('title="Copy page URL"'), 'Production share button advertises copying the page URL');
    assert.ok(prodContent.includes('id="coming-soon-banner"'), 'Production page has toast banner element');
    assert.ok(prodContent.includes('data-filter-group'), 'Has release filter buttons');
    assert.ok(!prodContent.includes('data-filter="all"'), 'Removes All top-level release filter chip');
    assert.ok(
        prodContent.includes('<button type="button" class="chip" data-filter="original" aria-pressed="true">Originals</button>'),
        'Defaults top-level release filter to Originals'
    );
    assert.ok(
        prodContent.includes('<button type="button" class="chip" data-filter="mix" aria-pressed="false">Mixes &amp; Edits</button>'),
        'Includes Mixes & Edits release filter chip'
    );
    assert.ok(
        prodContent.includes('<button type="button" class="chip" data-filter="mashup" aria-pressed="false">Mashups</button>'),
        'Includes Mashups release filter chip'
    );
    assert.ok(!prodContent.includes('data-filter="remix"'), 'Removes separate remix release filter chip');
    assert.ok(!prodContent.includes('data-filter="performance"'), 'Removes separate performance release filter chip');
    assert.ok(!prodContent.includes('>Performance Mixes</button>'), 'Removes Performance Mixes filter chip label');
    assert.ok(prodContent.includes('class="arrangement"'), 'Has studio arrangement DAW visual');
    assert.ok(prodContent.includes('src="../assets/logo-nav.png"'), 'Has main logo in header');
    assert.ok(prodContent.includes('src="../assets/freehand-signature-3.png"'), 'Has freehand signature logo in header');
    assert.match(prodContent, /<a class="topnav-brand"[^>]*>[\s\S]*?class="topnav-logo"[\s\S]*?<span class="topnav-brand-dot" aria-hidden="true">&bull;<\/span>[\s\S]*?class="topnav-signature"/, 'Production topnav brand includes neutral bullet separator between logo and signature');
    assert.ok(prodContent.includes('href="../dj/"'), 'Cross-links to DJing');
    assert.ok(prodContent.includes('class="nav-switcher" data-nav-dropdown'), 'Production topnav includes page switcher dropdown');
    assert.ok(prodContent.includes('data-analytics-label="Switcher Resume PDF"'), 'Production page switcher includes Resume PDF link');
    const prodSwitcherMatch = prodContent.match(/id="production-page-switcher"[\s\S]*?<div class="nav-switcher-mobile-sections">/);
    assert.ok(prodSwitcherMatch, 'Matches Production Switch Page section');
    assert.ok(!prodSwitcherMatch[0].includes('<span class="nav-switcher-path">/</span>'), 'Production switcher omits / path');
    assert.ok(!prodSwitcherMatch[0].includes('<span class="nav-switcher-path">/production/</span>'), 'Production switcher omits /production/ path');
    assert.ok(!prodSwitcherMatch[0].includes('<span class="nav-switcher-path">/dj/</span>'), 'Production switcher omits /dj/ path');
    assert.ok(prodSwitcherMatch[0].includes('fa fa-home'), 'Production switcher includes Home icon');
    assert.ok(prodSwitcherMatch[0].includes('fa fa-microphone'), 'Production switcher includes Production icon');
    assert.ok(prodSwitcherMatch[0].includes('<span class="nav-switcher-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'), 'Production switcher includes DJing icon');
    assert.ok(prodSwitcherMatch[0].includes('<span class="nav-switcher-path">Current</span>'), 'Production switcher keeps Current indicator');
    assert.ok(prodSwitcherMatch[0].includes('<span class="nav-switcher-path">PDF &nearr;</span>'), 'Production switcher keeps PDF indicator');
    assert.ok(!prodContent.includes('href="../raas/"') && !prodContent.includes('/raas/'), 'Does not link to Raas / Garba from Production page');
    assert.ok(
        prodContent.includes('class="footer-disclaimer"') &&
        prodContent.includes('unmonetized portfolio previews demonstrating arrangement and production work') &&
        prodContent.includes('not for sale, licensing, or redistribution') &&
        prodContent.includes('Paid services apply to original work or client-cleared stems only') &&
        prodContent.includes('mailto:rohanvar@gmail.com?subject=Audio%20Removal%20Request'),
        'Production footer includes aligned portfolio preview copyright & removal notice'
    );
    assert.ok(prodContent.includes('src="../assets/js/analytics.js"'), 'Includes analytics script');
    assert.ok(prodContent.includes('src="../assets/audio/catalog.js"'), 'Includes audio catalog script');
    assert.ok(prodContent.includes('src="../assets/js/portfolio.js"'), 'Includes portfolio script');
    assert.ok(
        prodContent.indexOf('../assets/audio/catalog.js') < prodContent.indexOf('../assets/js/portfolio.js'),
        'Production page loads catalog.js before portfolio.js'
    );
    assert.ok(
        prodContent.includes('Originals, remixes, mashups &amp; edits &mdash; <strong>crafted with headphones, built for speakers.</strong>'),
        'Production hero lead uses updated copy'
    );
    assert.ok(
        prodContent.includes('href="https://open.spotify.com/artist/4rzG9xC24GurQlOwEtqB7x?si=WoP-2OcWT6aess5ZswiUzA" target="_blank" rel="noopener noreferrer"\n            data-analytics-event="social_link_click" data-analytics-category="production" data-analytics-label="Hero Listen" data-analytics-status="live">\n            <i class="fa fa-spotify" aria-hidden="true"></i> Listen'),
        'Production Hero Listen button links to Spotify artist profile with Spotify icon'
    );
    assert.ok(
        prodContent.includes('href="https://open.spotify.com/artist/4rzG9xC24GurQlOwEtqB7x?si=WoP-2OcWT6aess5ZswiUzA" target="_blank" rel="noopener noreferrer"\n      data-analytics-event="social_link_click" data-analytics-category="production" data-analytics-label="Mobile Listen" data-analytics-status="live">\n      <i class="fa fa-spotify" aria-hidden="true"></i> Listen'),
        'Production Mobile Listen button links to Spotify artist profile with Spotify icon'
    );
    assert.ok(!prodContent.includes('fa-headphones'), 'Production Listen buttons no longer use headphones icon');
    assert.ok(!prodContent.includes('Start with the featured track.'), 'Removes static featured-track kicker copy');
    assert.ok(!prodContent.includes('Press play on any track or browse by category.'), 'Releases section omits redundant kicker copy');
    assert.ok(!prodContent.includes('Desi melodies over club-ready drums.'), 'Removes Desi melodies over club-ready drums sentence');
    assert.ok(prodContent.includes('Official remixes and club/extended edits using artist- or label-supplied stems.'), 'Remixes & Edits card specifies client/label-supplied stems');
    assert.ok(prodContent.includes('<div class="tile-title">DJ Tools &amp; Transitions</div>'), 'Uses DJ Tools & Transitions service title');
    assert.ok(prodContent.includes('Key-matched transitions, intro/outro edits, and live-set blends from client-supplied tracks.'), 'DJ Tools & Transitions card specifies client-supplied tracks');
    assert.ok(prodContent.includes('<option>Official remix or edit (with stems)</option>'), 'Collab form clarifies official remix/edit with stems');
    assert.ok(prodContent.includes('<option>DJ transition / live-set tool</option>'), 'Collab form uses DJ transition / live-set tool option');
    assert.ok(prodContent.includes('"DJ Transitions & Live-Set Tools"'), 'JSON-LD serviceType uses DJ Transitions & Live-Set Tools');
    assert.ok(
        prodContent.includes('Show openers, mixtape intros, and custom SFX.'),
        'Intros & Sound Design card uses updated copy'
    );
    const budgetSelectMatch = prodContent.match(/<select id="c-budget" name="budget">([\s\S]*?)<\/select>/);
    assert.ok(budgetSelectMatch, 'Has #c-budget select');
    const budgetOptions = [...budgetSelectMatch[1].matchAll(/<option[^>]*>([^<]+)<\/option>/g)].map((m) => m[1]);
    assert.deepStrictEqual(
        budgetOptions,
        ['&mdash;', 'Open to splits / collab', '$25', '$50', '$100', '$200', '$300', '$500', '$750', '$1,000+'],
        'Budget dropdown lists expected Fibonacci-style progression up to $1,000+'
    );

    const prodWithoutFooter = prodContent.replace(/<footer[\s\S]*?<\/footer>/, '');
    assert.ok(
        !/raas|garba|dandiya|national-champion|collegiate/i.test(prodWithoutFooter),
        'Production page body copy is agnostic of Raas/Garba'
    );
    assert.ok(!prodContent.includes('data-subfilter="raas"'), 'Production page excludes Raas sub-filter chip');
    assert.ok(!prodContent.includes('mashups/raas/'), 'Production page excludes mashups/raas/ tracks');
    assert.ok(!/soundcloud/i.test(prodContent), 'Removes all SoundCloud links and references');
    assert.ok(prodContent.includes('All Genres'), 'Production hero uses All Genres');
    assert.ok(!prodContent.includes('Desi &times; Electronic &times; Hip-Hop'), 'Removes Desi x Electronic x Hip-Hop');
    assert.ok(prodContent.includes('Logic Pro X'), 'Production uses Logic Pro X');
    assert.ok(prodContent.includes('ROVA_session_final_v44.logicx'), 'Arrangement visual uses .logicx project file');
    assert.ok(!/ableton|fl studio|\.als\b/i.test(prodContent), 'Removes Ableton Live, FL Studio, and .als references');

    // Featured player shell + Spotify embeds for Originals + dynamic catalog.js hydration
    assert.ok(prodContent.includes('data-player-kicker>Featured Track</div>'), 'Emphasizes featured player as Featured Track');
    assert.ok(prodContent.includes('<div class="cover" data-player-cover aria-hidden="true">MASHUP</div>'), 'Featured player shows MASHUP cover');
    assert.ok(!prodContent.includes('.mp3'), 'Production HTML omits static .mp3 paths to reduce crawler exposure');
    for (const leaked of ['Move Like I Do', 'Moves Like Jagger', 'Maroon 5', 'Aaj Ki Raat', 'Linkin Park', 'Kendrick Lamar']) {
        assert.ok(!prodContent.includes(leaked), `Production HTML omits static unlicensed title/artist string: ${leaked}`);
    }
    const featuredPlayerMatch = prodContent.match(/<article class="player"[\s\S]*?<\/article>/);
    assert.ok(featuredPlayerMatch, 'Has featured player article');
    assert.ok(featuredPlayerMatch[0].includes('data-catalog-section="production"'), 'Featured player declares data-catalog-section="production"');
    assert.ok(featuredPlayerMatch[0].includes('data-nosnippet'), 'Featured player marks data-nosnippet');
    assert.ok(featuredPlayerMatch[0].includes('aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>'), 'Featured player waveform div is intact');
    assert.ok(featuredPlayerMatch[0].includes('<span class="player-time" data-player-time aria-live="off">0:00</span>'), 'Featured player time span is intact');
    assert.ok(!featuredPlayerMatch[0].includes('<li'), 'Featured player contains no list items');
    assert.ok(!featuredPlayerMatch[0].includes('data-category='), 'Featured player has no data-category so category filters never hide it');
    assert.ok(featuredPlayerMatch[0].includes('data-playback-mode="loop" aria-pressed="false"'), 'Production player includes Loop toggle defaulting to off');
    assert.ok(featuredPlayerMatch[0].includes('data-playback-mode="continue" aria-pressed="true"'), 'Production player includes Continue toggle defaulting to on');
    assert.ok(
        prodContent.indexOf('<article class="player"') < prodContent.indexOf('id="release-list"'),
        'Featured player appears above the filterable release list'
    );
    assert.ok(
        !prodContent.includes('data-subfilter-group='),
        'Removes mashup sub-filter subsection in favor of a single scrollable list'
    );
    assert.ok(
        prodContent.includes('class="release-list is-scrollable" id="release-list" data-scroll-categories="original mashup" data-catalog-list="production"'),
        'Marks release list as scrollable and dynamically hydrated'
    );
    assert.ok(
        prodContent.includes('class="chips release-filters"') && !prodContent.includes('style="margin:22px 0 14px"'),
        'Uses .chips.release-filters CSS class instead of inline margin for mobile-friendly spacing'
    );
    assert.ok(
        prodContent.includes('class="release-scroll-wrap is-scrollable" data-release-scroll-wrap data-nosnippet') &&
        prodContent.includes('data-release-scroll-cue') &&
        prodContent.includes('data-release-scroll-more') &&
        prodContent.includes('Scroll for more'),
        'Wraps #release-list with data-nosnippet, scroll-cue fade, and clickable Scroll for more button'
    );
    assert.ok(!prodContent.includes('house-pool-party.mp3'), 'Removes all usage of house-pool-party.mp3');
    assert.ok(!prodContent.includes('Featured house pool party Spotify'), 'Removes Featured house pool party Spotify link');
    assert.ok(!prodContent.includes('href="https://open.spotify.com/track/6IoqO8jmnH9Ml3BTGxDk1B"'), 'Removes featured house pool party external Spotify link');
    assert.ok(!prodContent.includes('ab67616d0000b27358f8a361049a1700f49af6b8'), 'Removes house pool party cover art');

    const spotifyEmbeds = [
        { id: 'track/6IoqO8jmnH9Ml3BTGxDk1B', height: '152', title: 'Spotify Embed: house pool party' },
        { id: 'track/1IG988cgn1YSuc0lhyk1uG', height: '152', title: 'Spotify Embed: rainy overpass' },
        { id: 'track/2NtjENcey2LS5lbxTWFeaI', height: '152', title: 'Spotify Embed: DAWN OF THE DATASTREAM' },
        { id: 'track/5WQWrRPrLNgfz5GdYFEOHl', height: '152', title: 'Spotify Embed: TO THE SKY' },
        { id: 'track/2zVLZrvwip3X4aVquQloNX', height: '152', title: 'Spotify Embed: home' },
        { id: 'album/2LE5QkOtkIjlmskNcmO7iO', height: '352', title: 'Spotify Embed: rough drafts (2024 - 2025)' },
    ];
    for (const embed of spotifyEmbeds) {
        assert.ok(
            prodContent.includes(`src="https://open.spotify.com/embed/${embed.id}?utm_source=generator"`),
            `Includes Spotify embed iframe for ${embed.title}`
        );
        assert.ok(
            prodContent.includes(`height="${embed.height}" title="${embed.title}"`),
            `Sets height="${embed.height}" and accessible title for ${embed.title}`
        );
    }
    assert.strictEqual(
        (prodContent.match(/data-category="original"/g) || []).length,
        6,
        'All 6 original items exist'
    );
    assert.strictEqual(
        (prodContent.match(/<li class="release release-embed" data-category="original">/g) || []).length,
        6,
        'Wraps all 6 Spotify Originals in filterable .release.release-embed items'
    );
    assert.strictEqual(
        (prodContent.match(/class="spotify-embed"[^>]*loading="lazy"/g) || []).length,
        6,
        'Lazy-loads all 6 Spotify embed iframes'
    );

    const audioRoot = path.join(__dirname, '..', 'assets', 'audio');
    const diskMp3s = [];
    function walkMp3s(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            if (entry.name.startsWith('.')) continue;
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walkMp3s(full);
            else if (entry.isFile() && entry.name.toLowerCase().endsWith('.mp3')) {
                const rel = path.relative(audioRoot, full).split(path.sep).join('/');
                if (!rel.startsWith('mashups/raas/')) {
                    diskMp3s.push(rel);
                }
            }
        }
    }
    walkMp3s(audioRoot);
    assert.strictEqual(diskMp3s.length, 23, 'Discovers all 23 non-Raas uploaded MP3 files under assets/audio/');

    const catalogJs = fs.readFileSync(path.join(audioRoot, 'catalog.js'), 'utf8');
    const catalogSandbox = { window: {} };
    catalogSandbox.window = catalogSandbox;
    vm.runInContext(catalogJs, vm.createContext(catalogSandbox));
    const prodCatalog = catalogSandbox.__ROVA_AUDIO_CATALOG.production;
    assert.strictEqual(prodCatalog.length, diskMp3s.length, 'catalog.js production list has one entry per non-Raas MP3 on disk');

    const moveLikeIDo = prodCatalog.find((t) => t.file === 'mashups/western/move-like-i-do.mp3');
    assert.ok(moveLikeIDo && moveLikeIDo.featured, 'Move Like I Do is featured in production catalog');
    assert.strictEqual(moveLikeIDo.title, 'Move Like I Do', 'Has Move Like I Do title in catalog');
    assert.strictEqual(moveLikeIDo.duration, '2:52', 'Sets 2:52 duration for Move Like I Do');
    assert.ok(
        moveLikeIDo.meta.includes('Moves Like Jagger (Maroon 5) × Like I Do (David Guetta & Martin Garrix)'),
        'Describes Move Like I Do mashup tracks in catalog'
    );

    const expectedCategoryBySection = {
        mashups: 'mashup',
        remixes: 'mix',
        performances: 'mix',
    };
    const prodListMatch = prodContent.match(/<ul class="release-list(?:\s+[^"]*)?" id="release-list"[^>]*>([\s\S]*?)<\/ul>/);
    assert.ok(prodListMatch, 'Production page has #release-list container');
    assert.ok(!prodListMatch[1].includes('data-audio-file='), 'Production #release-list HTML contains no static audio rows');

    const renderedFiles = new Set();
    for (const track of prodCatalog) {
        renderedFiles.add(track.file);
        const fullMp3Path = path.join(audioRoot, ...track.file.split('/'));
        assert.ok(fs.existsSync(fullMp3Path), `Audio file exists on disk: ${track.file}`);
        const mp3Header = fs.readFileSync(fullMp3Path).subarray(0, 3).toString('ascii');
        assert.ok(mp3Header === 'ID3' || mp3Header.charCodeAt(0) === 0xff, `${track.file} has valid MP3/ID3 header`);

        const parts = track.file.split('/');
        const expectedCategory = expectedCategoryBySection[parts[0]];
        assert.strictEqual(track.category, expectedCategory, `${track.file} has category="${expectedCategory}"`);
        if (parts[0] === 'mashups' && parts.length > 2) {
            const expectedSub = parts[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
            assert.strictEqual(track.subcategory, expectedSub, `${track.file} has subcategory="${expectedSub}"`);
        }
        assert.match(track.duration, /^\d+:\d{2}$/, `${track.file} has formatted duration`);
        assert.ok(track.title.length > 0, `${track.file} has non-empty title`);
        assert.ok(track.meta.length > 0, `${track.file} has non-empty meta`);
        const peaks = track.peaks.split(',').map((n) => Number(n.trim()));
        assert.strictEqual(peaks.length, 80, `${track.file} data-peaks has 80 bars`);
        assert.ok(peaks.every((n) => Number.isInteger(n) && n >= 12 && n <= 100), `${track.file} peaks are integers in 12..100`);
    }
    for (const relFile of diskMp3s) {
        assert.ok(renderedFiles.has(relFile), `Every MP3 on disk is in production catalog: ${relFile}`);
    }

    const westernFiles = prodCatalog
        .filter((t) => t.file.startsWith('mashups/western/'))
        .map((t) => t.file);
    assert.strictEqual(westernFiles[0], 'mashups/western/move-like-i-do.mp3', 'Move Like I Do is first in Western mashups');
    assert.strictEqual(westernFiles[1], 'mashups/western/the-floor-has-levels.mp3', 'The Floor Has Levels is second in Western mashups');

    const fusionFiles = prodCatalog
        .filter((t) => t.file.startsWith('mashups/indo-western-fusion/'))
        .map((t) => t.file);
    assert.strictEqual(fusionFiles[0], 'mashups/indo-western-fusion/beautiful-raat.mp3', 'Beautiful Raat is first in Indo-Western Fusion mashups');
    assert.strictEqual(fusionFiles[2], 'mashups/indo-western-fusion/tere-pyaar-i-want-you.mp3', 'Tere Pyaar × I Want You is third in Indo-Western Fusion mashups');
    assert.strictEqual(fusionFiles[6], 'mashups/indo-western-fusion/ye-mera-dil-enless-summer.mp3', 'Ye Mera Dil × Endless Summer is seventh in Indo-Western Fusion mashups');
    assert.strictEqual(fusionFiles[9], 'mashups/indo-western-fusion/don-n-night.mp3', "Don 'N' Night is tenth in Indo-Western Fusion mashups");
    assert.strictEqual(fusionFiles[10], 'mashups/indo-western-fusion/lrad-zindigani.mp3', 'LRAD Zindagani is eleventh in Indo-Western Fusion mashups');

    const cssContent = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');
    assert.ok(cssContent.includes('.player-links a[hidden]'), 'CSS hides hidden player Spotify link');
    assert.ok(cssContent.includes('.player-mode-btn[aria-pressed="true"]'), 'CSS styles active playback mode toggle');
    assert.ok(cssContent.includes('.release.release-embed[hidden]'), 'CSS hides filtered-out Spotify embed rows');
    assert.match(cssContent, /\.release\s*\{[^}]*flex-shrink:\s*0;/, 'CSS prevents flex shrinking of .release items inside scrollable list');
    assert.ok(cssContent.includes('.release-list.is-scrollable::-webkit-scrollbar'), 'CSS styles always-visible custom scrollbar for scrollable release list');
    assert.match(cssContent, /\.release-list\.is-scrollable\s*\{[^}]*max-height:\s*410px;/, 'CSS sets mid-card peek height on scrollable release list');
    assert.ok(cssContent.includes('.release-scroll-cue') && cssContent.includes('.release-scroll-btn'), 'CSS styles bottom fade cue and clickable scroll pill button');
    assert.match(cssContent, /@media\s*\(max-width:\s*560px\)[\s\S]*\.chips\.release-filters[\s\S]*\.release-list\.is-scrollable/, 'CSS includes mobile-friendly margins and scroll container sizing');
    assert.ok(cssContent.includes('.chips[hidden]'), 'CSS hides hidden sub-filter chip groups');

    // Real 80-bar waveform peaks in catalog and empty-state banner instead of placeholder cards
    assert.ok(prodContent.includes('href="https://open.spotify.com/artist/4rzG9xC24GurQlOwEtqB7x"'), 'Footer links to ROVA Spotify artist profile');
    assert.ok(prodContent.includes('data-analytics-label="Footer Spotify" data-analytics-status="live"'), 'Tracks Footer Spotify link as live');
    assert.ok(!prodContent.includes('data-coming-soon="Spotify artist profile"'), 'Removes coming-soon from Footer Spotify link');
    assert.ok(prodContent.includes('data-contact-email="rohanvar@gmail.com"'), 'Configures rohanvar@gmail.com as Production contact email');
    assert.ok(!prodContent.includes('collabs@example.com'), 'Removes collabs@example.com placeholder');
    assert.ok(prodContent.includes('data-audio-player'), 'Has declarative audio player container');
    assert.ok(
        prodContent.includes('data-audio-base="../assets/audio/"'),
        'Points audio player base URL to same-origin ../assets/audio/ directory'
    );
    assert.ok(!/<audio\b/i.test(prodContent), 'Omits eager <audio> tags so initial page load downloads 0 audio bytes');
    assert.ok(!fs.existsSync(path.join(__dirname, '..', 'assets', 'audio', 'house-pool-party.mp3')), 'assets/audio/house-pool-party.mp3 is removed from disk');

    assert.ok(prodContent.includes('data-filter-empty="#release-empty"'), 'Wires empty-state banner to release filter group');
    assert.ok(prodContent.includes('id="release-empty"'), 'Has release-empty coming-soon banner');
    for (const placeholder of [
        '[Artist &ndash; Song]',
        '[Bollywood Hit]',
        '[Custom Performance Mix]',
        '[Song] (ROVA Desi House Edit)',
        '[Competition Mixtape Intro]',
        'Release 06 YouTube',
    ]) {
        assert.ok(!prodContent.includes(placeholder), `Removes placeholder release card: ${placeholder}`);
    }
});

test('assets/js/analytics.js configuration and 100% link coverage', () => {
    const analyticsPath = path.join(__dirname, '..', 'assets', 'js', 'analytics.js');
    const analyticsContent = fs.readFileSync(analyticsPath, 'utf8');

    assert.ok(analyticsContent.includes("var GA_MEASUREMENT_ID = 'G-8RL9F3RF9E';"), 'Configures live GA_MEASUREMENT_ID');
    assert.ok(analyticsContent.includes('googletagmanager.com/gtag/js'), 'Checks for gtag/js Google tag loader');
    assert.ok(analyticsContent.includes('window.trackAnalyticsEvent'), 'Exposes trackAnalyticsEvent helper');
    assert.ok(analyticsContent.includes("querySelectorAll('a[href]')"), 'Automatically binds to all a[href] elements');

    const filesToCheck = [
        path.join(__dirname, '..', 'index.html'),
        path.join(__dirname, '..', 'raas', 'index.html'),
        path.join(__dirname, '..', 'dj', 'index.html'),
        path.join(__dirname, '..', 'production', 'index.html'),
    ];

    for (const filePath of filesToCheck) {
        const content = fs.readFileSync(filePath, 'utf8');
        assert.match(
            content,
            /<head>\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-8RL9F3RF9E"><\/script>\s*<script>\s*window\.dataLayer = window\.dataLayer \|\| \[\];\s*function gtag\(\)\{dataLayer\.push\(arguments\);\}\s*gtag\('js', new Date\(\)\);\s*gtag\('config', 'G-8RL9F3RF9E'\);\s*<\/script>/,
            `${filePath} includes Google tag snippet immediately after <head>`
        );
        assert.strictEqual(
            (content.match(/googletagmanager\.com\//g) || []).length,
            1,
            `${filePath} includes exactly one Google tag`
        );

        const anchorTags = content.match(/<a\b[^>]*>/gi) || [];
        assert.ok(anchorTags.length > 0, `${path.basename(filePath)} has anchor tags`);

        for (const tag of anchorTags) {
            assert.ok(
                tag.includes('data-analytics-event='),
                `Every <a> tag in ${filePath} has data-analytics-event: ${tag}`
            );
            assert.ok(
                tag.includes('data-analytics-label='),
                `Every <a> tag in ${filePath} has data-analytics-label: ${tag}`
            );
        }
    }
});

test('assets/js/portfolio.js share button copies URL and shows banner', async () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    assert.ok(!portfolioJs.includes('navigator.share'), 'portfolio.js does not use native navigator.share');

    function runShareScenario({ href, clipboardWriteText, execCommand }) {
        let domReadyHandler = null;
        let shareClickHandler = null;
        let lastTextarea = null;
        let shareSheetCalls = 0;
        const copiedByClipboard = [];
        const trackedEvents = [];
        const bannerClasses = new Set();
        const bannerText = { textContent: 'Coming soon!' };
        const timers = [];
        let nextTimerId = 1;

        const shareButton = {
            addEventListener(type, fn) {
                if (type === 'click') {
                    shareClickHandler = fn;
                }
            },
        };

        const banner = {
            classList: {
                add(cls) { bannerClasses.add(cls); },
                remove(cls) { bannerClasses.delete(cls); },
                contains(cls) { return bannerClasses.has(cls); },
            },
        };

        const sandbox = {
            location: { href },
            isSecureContext: true,
            trackAnalyticsEvent(name, params) {
                trackedEvents.push({ name, params });
            },
            navigator: {
                share() {
                    shareSheetCalls++;
                    return Promise.resolve();
                },
                clipboard: {
                    writeText(text) {
                        copiedByClipboard.push(text);
                        return clipboardWriteText(text);
                    },
                },
            },
            document: {
                title: 'DJ ROVA — Bookings | Rohan Varshney',
                body: {
                    getAttribute() { return ''; },
                    appendChild() {},
                    removeChild() {},
                },
                addEventListener(type, fn) {
                    if (type === 'DOMContentLoaded') {
                        domReadyHandler = fn;
                    }
                },
                querySelector() { return null; },
                querySelectorAll(selector) {
                    return selector === '[data-share]' ? [shareButton] : [];
                },
                getElementById(id) {
                    if (id === 'coming-soon-banner') return banner;
                    if (id === 'coming-soon-text') return bannerText;
                    return null;
                },
                createElement(tag) {
                    assert.strictEqual(tag, 'textarea');
                    lastTextarea = {
                        value: '',
                        style: {},
                        setAttribute() {},
                        select() {},
                        setSelectionRange() {},
                    };
                    return lastTextarea;
                },
                execCommand(cmd) {
                    return execCommand ? execCommand(cmd, lastTextarea ? lastTextarea.value : '') : false;
                },
            },
            setTimeout(fn, delay) {
                const entry = { id: nextTimerId++, fn, delay, cleared: false };
                timers.push(entry);
                return entry.id;
            },
            clearTimeout(id) {
                const entry = timers.find((t) => t.id === id);
                if (entry) entry.cleared = true;
            },
        };
        sandbox.window = sandbox;

        vm.createContext(sandbox);
        vm.runInContext(portfolioJs, sandbox);
        assert.strictEqual(typeof domReadyHandler, 'function', 'Registers DOMContentLoaded handler');
        domReadyHandler();
        assert.strictEqual(typeof shareClickHandler, 'function', 'Binds click handler to [data-share]');

        let prevented = false;
        shareClickHandler({
            preventDefault() {
                prevented = true;
            },
        });

        return {
            get prevented() { return prevented; },
            get shareSheetCalls() { return shareSheetCalls; },
            copiedByClipboard,
            trackedEvents,
            bannerClasses,
            bannerText,
            timers,
            get lastTextareaValue() { return lastTextarea ? lastTextarea.value : null; },
        };
    }

    // 1. Copies hash-stripped URL via navigator.clipboard even when navigator.share exists
    const clipboardSuccess = runShareScenario({
        href: 'https://rohanvarshney.github.io/dj/#book',
        clipboardWriteText: () => Promise.resolve(),
    });
    await new Promise((resolve) => setImmediate(resolve));

    assert.strictEqual(clipboardSuccess.prevented, true, 'Prevents default button behavior');
    assert.strictEqual(clipboardSuccess.shareSheetCalls, 0, 'Never invokes navigator.share');
    assert.deepStrictEqual(
        clipboardSuccess.copiedByClipboard,
        ['https://rohanvarshney.github.io/dj/'],
        'Copies current URL without hash fragment'
    );
    assert.strictEqual(clipboardSuccess.bannerClasses.has('visible'), true, 'Shows toast banner');
    assert.strictEqual(
        clipboardSuccess.bannerText.textContent,
        'Page URL copied to clipboard.',
        'Displays clipboard confirmation message in banner'
    );
    assert.deepStrictEqual(
        JSON.parse(JSON.stringify(clipboardSuccess.trackedEvents)),
        [{ name: 'portfolio_share', params: { event_category: 'share', event_label: 'DJ ROVA — Bookings | Rohan Varshney' } }],
        'Tracks portfolio_share analytics event'
    );
    assert.strictEqual(clipboardSuccess.timers.length, 1, 'Schedules auto-hide timeout');
    assert.strictEqual(clipboardSuccess.timers[0].delay, 3800, 'Auto-hides banner after 3800ms');
    clipboardSuccess.timers[0].fn();
    assert.strictEqual(clipboardSuccess.bannerClasses.has('visible'), false, 'Hides banner when timeout fires');

    // 2. Falls back to execCommand('copy') when clipboard.writeText rejects and succeeds
    let fallbackCopiedText = null;
    const fallbackSuccess = runShareScenario({
        href: 'https://rohanvarshney.github.io/production/#collab',
        clipboardWriteText: () => Promise.reject(new Error('Permission denied')),
        execCommand(cmd, value) {
            assert.strictEqual(cmd, 'copy');
            fallbackCopiedText = value;
            return true;
        },
    });
    await new Promise((resolve) => setImmediate(resolve));

    assert.strictEqual(fallbackSuccess.shareSheetCalls, 0, 'Never invokes navigator.share on fallback');
    assert.strictEqual(
        fallbackCopiedText,
        'https://rohanvarshney.github.io/production/',
        'Fallback copies URL without hash fragment via execCommand'
    );
    assert.strictEqual(fallbackSuccess.bannerClasses.has('visible'), true, 'Shows banner on fallback success');
    assert.strictEqual(
        fallbackSuccess.bannerText.textContent,
        'Page URL copied to clipboard.',
        'Displays clipboard confirmation message on fallback success'
    );

    // 3. Displays manual link fallback banner if both clipboard API and execCommand fail
    const fallbackFailure = runShareScenario({
        href: 'https://rohanvarshney.github.io/production/',
        clipboardWriteText: () => Promise.reject(new Error('Permission denied')),
        execCommand: () => false,
    });
    await new Promise((resolve) => setImmediate(resolve));

    assert.strictEqual(fallbackFailure.bannerClasses.has('visible'), true, 'Shows banner when copy fails');
    assert.strictEqual(
        fallbackFailure.bannerText.textContent,
        'Copy this link: https://rohanvarshney.github.io/production/',
        'Displays fallback URL banner message when copy fails'
    );
});

test('assets/js/analytics.js tracks click and middle-click (auxclick) with normalized link_url', () => {
    const analyticsPath = path.join(__dirname, '..', 'assets', 'js', 'analytics.js');
    const analyticsJs = fs.readFileSync(analyticsPath, 'utf8');

    function runAnalyticsScenario(pageUrl, linkSpecs) {
        let domReadyHandler = null;
        const gtagCalls = [];
        const links = linkSpecs.map((spec) => {
            const listeners = {};
            const attrs = Object.assign({}, spec.attrs);
            return {
                textContent: spec.textContent || '',
                getAttribute(name) {
                    return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
                },
                addEventListener(type, fn) {
                    listeners[type] = fn;
                },
                trigger(type, eventObj) {
                    if (listeners[type]) {
                        listeners[type](eventObj);
                    }
                },
            };
        });

        const parsed = new URL(pageUrl);
        const sandbox = {
            URL,
            dataLayer: [],
            gtag(...args) {
                gtagCalls.push(args);
            },
            location: {
                href: parsed.href,
                pathname: parsed.pathname,
                origin: parsed.origin,
            },
            document: {
                querySelector() {
                    return {};
                },
                querySelectorAll(selector) {
                    return selector === 'a[href]' ? links : [];
                },
                addEventListener(type, fn) {
                    if (type === 'DOMContentLoaded') {
                        domReadyHandler = fn;
                    }
                },
            },
        };
        sandbox.window = sandbox;

        vm.runInNewContext(analyticsJs, sandbox);
        assert.ok(domReadyHandler, 'Registers DOMContentLoaded listener');
        domReadyHandler();

        return { links, gtagCalls };
    }

    // 1. Click, middle-click (button 1), and non-middle auxclick (button 2)
    const homeScenario = runAnalyticsScenario('https://rohanvarshney.github.io/', [
        {
            attrs: {
                href: 'resume.pdf',
                'data-analytics-event': 'resume_download',
                'data-analytics-category': 'professional',
                'data-analytics-label': 'Resume PDF',
            },
        },
        {
            attrs: {
                href: '/dj',
                'data-analytics-event': 'portfolio_link_click',
                'data-analytics-category': 'portfolio',
                'data-analytics-label': 'DJing',
                'data-analytics-status': 'live',
            },
        },
        {
            attrs: {
                href: 'https://linkedin.com/in/rohanvarshney',
                'data-analytics-event': 'social_link_click',
                'data-analytics-category': 'professional',
                'data-analytics-label': 'LinkedIn',
            },
        },
        {
            attrs: {
                href: '#',
                'data-analytics-event': 'dj_mix_click',
                'data-analytics-category': 'dj',
                'data-analytics-label': 'Featured Mixcloud',
                'data-analytics-status': 'coming_soon',
            },
        },
    ]);

    homeScenario.links[0].trigger('click');
    homeScenario.links[0].trigger('auxclick', { button: 1 });
    homeScenario.links[0].trigger('auxclick', { button: 2 }); // right-click should be ignored
    homeScenario.links[1].trigger('click');
    homeScenario.links[2].trigger('auxclick', { button: 1 });
    homeScenario.links[3].trigger('click');

    assert.deepStrictEqual(
        JSON.parse(JSON.stringify(homeScenario.gtagCalls)),
        [
            [
                'event',
                'resume_download',
                {
                    page_path: '/',
                    page_location: 'https://rohanvarshney.github.io/',
                    transport_type: 'beacon',
                    event_category: 'professional',
                    event_label: 'Resume PDF',
                    link_url: 'https://rohanvarshney.github.io/resume.pdf',
                    link_status: 'live',
                },
            ],
            [
                'event',
                'resume_download',
                {
                    page_path: '/',
                    page_location: 'https://rohanvarshney.github.io/',
                    transport_type: 'beacon',
                    event_category: 'professional',
                    event_label: 'Resume PDF',
                    link_url: 'https://rohanvarshney.github.io/resume.pdf',
                    link_status: 'live',
                },
            ],
            [
                'event',
                'portfolio_link_click',
                {
                    page_path: '/',
                    page_location: 'https://rohanvarshney.github.io/',
                    transport_type: 'beacon',
                    event_category: 'portfolio',
                    event_label: 'DJing',
                    link_url: 'https://rohanvarshney.github.io/dj/',
                    link_status: 'live',
                },
            ],
            [
                'event',
                'social_link_click',
                {
                    page_path: '/',
                    page_location: 'https://rohanvarshney.github.io/',
                    transport_type: 'beacon',
                    event_category: 'professional',
                    event_label: 'LinkedIn',
                    link_url: 'https://linkedin.com/in/rohanvarshney',
                    link_status: 'live',
                },
            ],
            [
                'event',
                'dj_mix_click',
                {
                    page_path: '/',
                    page_location: 'https://rohanvarshney.github.io/',
                    transport_type: 'beacon',
                    event_category: 'dj',
                    event_label: 'Featured Mixcloud',
                    link_url: '#',
                    link_status: 'coming_soon',
                },
            ],
        ],
        'Tracks click and middle-click (button 1) with normalized link_url while ignoring right-click auxclick'
    );

    // 2. Relative links from subpages normalize consistently
    const subpageScenario = runAnalyticsScenario('https://rohanvarshney.github.io/raas/', [
        { attrs: { href: '../dj/', 'data-analytics-event': 'portfolio_link_click', 'data-analytics-label': 'Footer DJing' } },
        { attrs: { href: '../', 'data-analytics-event': 'navigation_click', 'data-analytics-label': 'Home' } },
        { attrs: { href: '../assets/logo-transparent.png', 'data-analytics-event': 'press_download', 'data-analytics-label': 'Logo PNG' } },
        { attrs: { href: '#statistics', 'data-analytics-event': 'navigation_click', 'data-analytics-label': 'Nav Statistics' } },
        { attrs: { href: 'mailto:rohanvar@gmail.com?subject=DJ%20Booking', 'data-analytics-event': 'contact_click', 'data-analytics-label': 'Booking Email' } },
    ]);

    subpageScenario.links.forEach((link) => link.trigger('click'));

    assert.deepStrictEqual(
        subpageScenario.gtagCalls.map((call) => call[2].link_url),
        [
            'https://rohanvarshney.github.io/dj/',
            'https://rohanvarshney.github.io/',
            'https://rohanvarshney.github.io/assets/logo-transparent.png',
            '#statistics',
            'mailto:rohanvar@gmail.com?subject=DJ%20Booking',
        ],
        'Normalizes relative directory/file links while preserving anchors and mailto URLs'
    );
});

test('SEO metadata, JSON-LD schema, favicons, optimized images, sitemap.xml, and robots.txt', () => {
    const pages = [
        { file: 'index.html', url: 'https://rohanvarshney.github.io/', ogImage: 'og-home.jpg', hasPortfolioJs: false },
        { file: path.join('dj', 'index.html'), url: 'https://rohanvarshney.github.io/dj/', ogImage: 'og-dj.jpg', hasPortfolioJs: true },
        { file: path.join('production', 'index.html'), url: 'https://rohanvarshney.github.io/production/', ogImage: 'og-production.jpg', hasPortfolioJs: true },
        { file: path.join('raas', 'index.html'), url: 'https://rohanvarshney.github.io/raas/', ogImage: 'og-raas.jpg', hasPortfolioJs: true },
    ];

    for (const page of pages) {
        const content = fs.readFileSync(path.join(__dirname, '..', page.file), 'utf8');
        const descMatch = content.match(/<meta name="description" content="([^"]+)">/);
        assert.ok(descMatch && descMatch[1].length >= 50, `${page.file} has meta description (>= 50 chars)`);
        if (page.file === path.join('dj', 'index.html')) {
            assert.ok(descMatch[1].length <= 160, `${page.file} meta description is <= 160 chars (${descMatch[1].length})`);
        }
        assert.ok(content.includes('<meta name="author" content="Rohan Varshney">'), `${page.file} has author meta tag`);
        assert.ok(content.includes('<meta name="robots" content="index, follow, max-image-preview:large">'), `${page.file} has robots meta tag`);
        assert.ok(content.includes('<meta name="theme-color" content="#dc143c">'), `${page.file} has theme-color meta tag`);
        assert.ok(content.includes(`<link rel="canonical" href="${page.url}">`), `${page.file} has canonical URL`);
        assert.ok(content.includes('<meta property="og:locale" content="en_US">'), `${page.file} has og:locale`);
        assert.ok(content.includes('<meta property="og:site_name" content="Rohan Varshney">'), `${page.file} has og:site_name`);
        assert.ok(content.includes(`<meta property="og:url" content="${page.url}">`), `${page.file} has og:url`);
        assert.match(content, /<meta property="og:title" content="[^"]+">/, `${page.file} has og:title`);
        assert.match(content, /<meta property="og:description" content="[^"]+">/, `${page.file} has og:description`);
        assert.ok(
            content.includes(`<meta property="og:image" content="https://rohanvarshney.github.io/assets/img/${page.ogImage}">`),
            `${page.file} uses dedicated 1200x630 og:image (${page.ogImage})`
        );
        assert.ok(content.includes('<meta property="og:image:width" content="1200">'), `${page.file} has og:image:width`);
        assert.ok(content.includes('<meta property="og:image:height" content="630">'), `${page.file} has og:image:height`);
        assert.match(content, /<meta property="og:image:alt" content="[^"]+">/, `${page.file} has og:image:alt`);
        assert.ok(content.includes('<meta name="twitter:card" content="summary_large_image">'), `${page.file} has twitter:card`);
        assert.ok(
            content.includes(`<meta name="twitter:image" content="https://rohanvarshney.github.io/assets/img/${page.ogImage}">`),
            `${page.file} uses dedicated twitter:image (${page.ogImage})`
        );
        assert.match(content, /<meta name="twitter:image:alt" content="[^"]+">/, `${page.file} has twitter:image:alt`);
        assert.ok(content.includes('sizes="48x48"') && content.includes('sizes="96x96"') && content.includes('sizes="192x192"'), `${page.file} declares multi-size PNG favicons`);
        assert.ok(content.includes('sizes="180x180"') && content.includes('apple-touch-icon.png'), `${page.file} declares 180x180 apple-touch-icon`);
        assert.match(content, /analytics\.js" defer><\/script>/, `${page.file} defers analytics.js`);
        if (page.hasPortfolioJs) {
            assert.match(content, /portfolio\.js" defer><\/script>/, `${page.file} defers portfolio.js`);
        }

        const jsonLdMatch = content.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
        assert.ok(jsonLdMatch, `${page.file} has JSON-LD structured data`);
        const jsonLd = JSON.parse(jsonLdMatch[1]);
        assert.ok(Array.isArray(jsonLd['@graph']), `${page.file} JSON-LD uses @graph`);
    }

    const indexContent = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    assert.ok(
        indexContent.includes('<meta name="msvalidate.01" content="67C6AC61A5185ACBF041E94DD59EC41D">'),
        'index.html includes Bing Webmaster Tools verification meta tag'
    );
    const indexJsonLd = JSON.parse(indexContent.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
    const websiteNode = indexJsonLd['@graph'].find((node) => node['@type'] === 'WebSite');
    const personNode = indexJsonLd['@graph'].find((node) => node['@type'] === 'Person');
    assert.strictEqual(websiteNode['@id'], 'https://rohanvarshney.github.io/#website', 'WebSite schema sets canonical @id');
    assert.strictEqual(websiteNode.name, 'Rohan Varshney', 'WebSite schema sets site name');
    assert.strictEqual(websiteNode.url, 'https://rohanvarshney.github.io/', 'WebSite schema sets root URL');
    assert.strictEqual(personNode['@id'], 'https://rohanvarshney.github.io/#person', 'Person schema sets canonical @id');
    assert.strictEqual(personNode.name, 'Rohan Varshney', 'Person schema sets name');
    assert.strictEqual(personNode.jobTitle, 'Senior Software Engineer', 'Person schema sets jobTitle');
    assert.strictEqual(personNode.worksFor.name, 'Lyft', 'Person schema sets worksFor Lyft');
    assert.ok(personNode.sameAs.includes('https://linkedin.com/in/rohanvarshney'), 'Person schema links LinkedIn');
    assert.ok(personNode.sameAs.includes('https://github.com/rohanvarshney'), 'Person schema links GitHub');

    const djJsonLd = JSON.parse(
        fs.readFileSync(path.join(__dirname, '..', 'dj', 'index.html'), 'utf8')
            .match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]
    );
    const djFaq = djJsonLd['@graph'].find((n) => n['@type'] === 'FAQPage');
    assert.ok(djFaq && Array.isArray(djFaq.mainEntity) && djFaq.mainEntity.length === 6, 'dj/index.html JSON-LD includes 6 FAQPage items');
    assert.ok(djJsonLd['@graph'].some((n) => Array.isArray(n['@type']) && n['@type'].includes('Service')), 'dj/index.html JSON-LD includes Service');
    assert.ok(djJsonLd['@graph'].some((n) => n['@type'] === 'BreadcrumbList'), 'dj/index.html JSON-LD includes BreadcrumbList');

    const prodJsonLd = JSON.parse(
        fs.readFileSync(path.join(__dirname, '..', 'production', 'index.html'), 'utf8')
            .match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]
    );
    const prodList = prodJsonLd['@graph'].find((n) => n['@type'] === 'ItemList');
    assert.ok(prodList && prodList.itemListElement.length >= 5, 'production/index.html JSON-LD includes ItemList of releases');
    assert.ok(prodJsonLd['@graph'].some((n) => n['@type'] === 'Service'), 'production/index.html JSON-LD includes Service');
    assert.ok(prodJsonLd['@graph'].some((n) => n['@type'] === 'BreadcrumbList'), 'production/index.html JSON-LD includes BreadcrumbList');

    const raasJsonLd = JSON.parse(
        fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8')
            .match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]
    );
    assert.ok(raasJsonLd['@graph'].some((n) => n['@type'] === 'CollectionPage'), 'raas/index.html JSON-LD includes CollectionPage');
    assert.ok(raasJsonLd['@graph'].some((n) => n['@type'] === 'BreadcrumbList'), 'raas/index.html JSON-LD includes BreadcrumbList');

    const djingContent = fs.readFileSync(path.join(__dirname, '..', 'djing', 'index.html'), 'utf8');
    assert.ok(djingContent.includes('<meta name="robots" content="noindex, follow">'), 'djing/index.html redirect stub sets noindex, follow');

    const sitemap = fs.readFileSync(path.join(__dirname, '..', 'sitemap.xml'), 'utf8');
    for (const page of pages) {
        assert.ok(sitemap.includes(`<loc>${page.url}</loc>`), `sitemap.xml includes ${page.url}`);
    }
    assert.ok(!sitemap.includes('/culture/'), 'sitemap.xml excludes removed /culture/ page');
    assert.ok(sitemap.includes('<loc>https://rohanvarshney.github.io/resume.pdf</loc>'), 'sitemap.xml includes resume.pdf');
    assert.ok(sitemap.includes('<loc>https://rohanvarshney.github.io/SpotKit/</loc>'), 'sitemap.xml includes SpotKit');
    assert.ok(sitemap.includes('<loc>https://rohanvarshney.github.io/beli-ranking-normalization/</loc>'), 'sitemap.xml includes beli-ranking-normalization');
    assert.strictEqual((sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || []).length, 7, 'sitemap.xml sets valid YYYY-MM-DD lastmod on all 7 URLs');

    const robots = fs.readFileSync(path.join(__dirname, '..', 'robots.txt'), 'utf8');
    assert.ok(robots.includes('User-agent: *'), 'robots.txt allows all user agents');
    assert.ok(robots.includes('Allow: /'), 'robots.txt allows root');
    assert.ok(robots.includes('Disallow: /assets/audio/'), 'robots.txt disallows raw audio directory indexing');
    assert.ok(robots.includes('Sitemap: https://rohanvarshney.github.io/sitemap.xml'), 'robots.txt points to sitemap.xml');

    for (const icoRel of ['favicon.ico', path.join('assets', 'img', 'logo.ico')]) {
        const icoBuf = fs.readFileSync(path.join(__dirname, '..', icoRel));
        assert.strictEqual(icoBuf.readUInt32BE(0), 0x00000100, `${icoRel} has valid binary ICO header`);
    }
    for (const pngRel of [
        path.join('assets', 'img', 'favicon-48x48.png'),
        path.join('assets', 'img', 'favicon-96x96.png'),
        path.join('assets', 'img', 'favicon-192x192.png'),
        path.join('assets', 'img', 'apple-touch-icon.png'),
    ]) {
        assert.ok(fs.existsSync(path.join(__dirname, '..', pngRel)), `${pngRel} exists`);
    }
    for (const imgRel of [
        path.join('assets', 'img', 'faces', 'rohan.jpg'),
        path.join('assets', 'img', 'faces', 'dj1.JPG'),
        path.join('assets', 'img', 'faces', 'dj2.JPG'),
        ...pages.map((p) => path.join('assets', 'img', p.ogImage)),
    ]) {
        const sz = fs.statSync(path.join(__dirname, '..', imgRel)).size;
        assert.ok(sz > 0 && sz < 300 * 1024, `${imgRel} is optimized under 300KB (${Math.round(sz / 1024)}KB)`);
    }
});

test('assets/js/portfolio.js audio player lazy-loads tracks, scrubs, switches tracks, and handles errors', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    function createMockClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(cls) { set.add(cls); },
            remove(cls) { set.delete(cls); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls);
                else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function createMockElement(tag, { attrs = {}, classes = [], textContent = '' } = {}) {
        const attrMap = Object.assign({}, attrs);
        const listeners = {};
        const children = [];
        let _text = textContent;
        const el = {
            tagName: tag.toUpperCase(),
            style: {},
            hidden: false,
            children,
            classList: createMockClassList(classes),
            parentRow: null,
            get className() { return attrMap.class || ''; },
            set className(val) { attrMap.class = val; },
            get textContent() { return _text; },
            set textContent(val) {
                _text = String(val);
                if (val === '') children.length = 0;
            },
            getAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name) ? attrMap[name] : null;
            },
            setAttribute(name, val) {
                attrMap[name] = String(val);
            },
            removeAttribute(name) {
                delete attrMap[name];
            },
            hasAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name);
            },
            appendChild(child) {
                if (child && child._isFragment) {
                    child.children.forEach((c) => children.push(c));
                } else {
                    children.push(child);
                }
                return child;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            trigger(type, eventObj) {
                (listeners[type] || []).forEach((fn) => fn(eventObj || {}));
            },
            closest(selector) {
                return selector === '.release' ? el.parentRow : null;
            },
            querySelectorAll(selector) {
                if (selector === 'span') return children;
                return [];
            },
            querySelector(selector) {
                if (selector === 'i') return children.find((c) => c.tagName === 'I') || null;
                return null;
            },
        };
        return el;
    }

    const playBtnIcon = createMockElement('i', { attrs: { class: 'fa fa-play' } });
    const playBtn = createMockElement('button', { attrs: { 'data-play-toggle': '' } });
    playBtn.appendChild(playBtnIcon);

    const wave = createMockElement('div', {
        attrs: {
            'data-waveform': '',
            'data-seed': '42',
            'data-bars': '10',
            'data-progress': '0',
            role: 'slider',
        },
    });
    wave.getBoundingClientRect = () => ({ left: 100, width: 200 });

    const coverEl = createMockElement('div', { attrs: { 'data-player-cover': '' }, classes: ['cover'], textContent: 'MASHUP' });

    const kickerEl = createMockElement('div', { attrs: { 'data-player-kicker': '' }, textContent: 'Featured Track' });
    const titleEl = createMockElement('h3', { attrs: { 'data-player-title': '' }, textContent: 'Move Like I Do' });
    const metaEl = createMockElement('div', {
        attrs: { 'data-player-meta': '' },
        textContent: 'Mashup · Moves Like Jagger (Maroon 5) × Like I Do (David Guetta & Martin Garrix)',
    });
    const timeEl = createMockElement('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 2:52' });
    const spotifyEl = createMockElement('a', {
        attrs: {
            'data-player-spotify': '',
            href: '#',
        },
    });
    spotifyEl.hidden = true;

    function makeReleaseRow({ file, title, meta, duration, seed, peaks, spotifyHref, imgSrc, active }) {
        const row = createMockElement('li', {
            attrs: Object.assign(
                { 'data-audio-file': file, 'data-seed': seed },
                duration ? { 'data-track-duration': duration } : {},
                peaks ? { 'data-peaks': peaks } : {}
            ),
            classes: active ? ['release', 'is-active'] : ['release'],
        });
        const rowCoverImg = imgSrc ? createMockElement('img', { attrs: { src: imgSrc, alt: title + ' cover art' } }) : null;
        const rowCover = createMockElement('div', {
            classes: imgSrc ? ['cover', 'has-art'] : ['cover'],
            textContent: imgSrc ? '' : 'MASHUP',
        });
        if (rowCoverImg) {
            rowCover.appendChild(rowCoverImg);
        }
        const rowTitle = createMockElement('div', { textContent: title });
        const rowMeta = createMockElement('div', { textContent: meta });
        const rowBtnIcon = createMockElement('i', { attrs: { class: 'fa fa-play' } });
        const rowBtn = createMockElement('button', { attrs: { 'data-release-play': '' } });
        rowBtn.appendChild(rowBtnIcon);
        rowBtn.parentRow = row;
        const rowSpotify = spotifyHref ? createMockElement('a', { attrs: { href: spotifyHref } }) : null;

        row.querySelector = (sel) => {
            if (sel === '.release-title') return rowTitle;
            if (sel === '.release-meta') return rowMeta;
            if (sel === '.cover img') return rowCoverImg;
            if (sel === '.cover') return rowCover;
            if (sel === '.release-links a[href^="http"]') return rowSpotify;
            return null;
        };
        return { row, rowBtn, rowBtnIcon };
    }

    const track1 = makeReleaseRow({
        file: 'mashups/western/move like i do.mp3',
        title: 'Move Like I Do',
        meta: 'Mashup · Western · Moves Like Jagger (Maroon 5) × Like I Do (David Guetta & Martin Garrix) · 2:52',
        duration: '2:52',
        seed: '29',
        active: true,
    });
    const track2 = makeReleaseRow({
        file: 'demo-spotify-track.mp3',
        title: 'rainy overpass',
        meta: 'Original · 1:38 · 2025',
        duration: '1:38',
        seed: '17',
        peaks: '20, 40, 80, 100, 60, 30, 50, 90, 70, 10',
        spotifyHref: 'https://open.spotify.com/track/1IG988cgn1YSuc0lhyk1uG',
        imgSrc: 'https://i.scdn.co/image/track2',
        active: false,
    });
    const mashupTrack = makeReleaseRow({
        file: 'demo-mashup.mp3',
        title: 'Demo Mashup',
        meta: 'Mashup · Track A × Track B',
        seed: '31',
        active: false,
    });

    const releaseList = createMockElement('ul', { attrs: { id: 'release-list' } });
    releaseList.querySelector = (sel) => {
        if (sel === '.release.is-active') return [track1.row, track2.row, mashupTrack.row].find((r) => r.classList.contains('is-active')) || null;
        if (sel === '.release[data-audio-file], .release[data-audio-src]') return track1.row;
        return null;
    };
    releaseList.querySelectorAll = (sel) => {
        if (sel === '[data-release-play]') return [track1.rowBtn, track2.rowBtn, mashupTrack.rowBtn];
        if (sel === '.release.is-active') return [track1.row, track2.row, mashupTrack.row].filter((r) => r.classList.contains('is-active'));
        return [];
    };

    const player = createMockElement('article', {
        attrs: {
            'data-audio-player': '',
            'data-audio-base': '../assets/audio/',
            'data-audio-file': 'mashups/western/move like i do.mp3',
            'data-track-title': 'Move Like I Do',
            'data-track-duration': '2:52',
            'data-track-list': '#release-list',
        },
    });
    player.querySelector = (sel) => {
        if (sel === '[data-play-toggle]') return playBtn;
        if (sel === '[data-waveform]') return wave;
        if (sel === '[data-player-cover]') return coverEl;
        if (sel === '[data-player-kicker]') return kickerEl;
        if (sel === '[data-player-title]') return titleEl;
        if (sel === '[data-player-meta]') return metaEl;
        if (sel === '[data-player-time]') return timeEl;
        if (sel === '[data-player-spotify]') return spotifyEl;
        return null;
    };

    const banner = createMockElement('div');
    const bannerText = createMockElement('span', { textContent: 'Coming soon!' });
    const trackedEvents = [];
    const createdAudios = [];
    let domReadyHandler = null;

    class MockAudio {
        constructor() {
            this.preload = '';
            this.src = '';
            this.currentTime = 0;
            this.duration = NaN;
            this.paused = true;
            this.ended = false;
            this._listeners = {};
            this.playCalls = 0;
            this.pauseCalls = 0;
            createdAudios.push(this);
        }
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) {
            (this._listeners[type] || []).forEach((fn) => fn({}));
        }
        play() {
            this.playCalls++;
            this.paused = false;
            this.ended = false;
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.pauseCalls++;
            this.paused = true;
            this.emit('pause');
        }
        load() {}
    }

    const sandbox = {
        Audio: MockAudio,
        location: { href: 'https://rohanvarshney.github.io/production/' },
        isSecureContext: true,
        trackAnalyticsEvent(name, params) {
            trackedEvents.push({ name, params });
        },
        document: {
            title: 'ROVA Production',
            body: { getAttribute() { return ''; } },
            addEventListener(type, fn) {
                if (type === 'DOMContentLoaded') domReadyHandler = fn;
            },
            querySelector(sel) {
                if (sel === '#release-list') return releaseList;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === '[data-waveform]') return [wave];
                if (sel === '[data-audio-player]') return [player];
                return [];
            },
            getElementById(id) {
                if (id === 'coming-soon-banner') return banner;
                if (id === 'coming-soon-text') return bannerText;
                return null;
            },
            createDocumentFragment() {
                return { _isFragment: true, children: [], appendChild(c) { this.children.push(c); } };
            },
            createElement(tag) {
                return createMockElement(tag);
            },
        },
        setTimeout() { return 1; },
        clearTimeout() {},
    };
    sandbox.window = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(portfolioJs, sandbox);
    domReadyHandler();

    // 1. Zero Audio instances created on page load
    assert.strictEqual(createdAudios.length, 0, 'Does not instantiate Audio on initial page load');
    assert.strictEqual(wave.children.length, 10, 'Renders waveform bars on page load');

    // 2. Clicking Play lazy-loads mashups/western/move like i do.mp3 from ../assets/audio/ (URL-encoded)
    playBtn.trigger('click');
    assert.strictEqual(createdAudios.length, 1, 'Creates Audio lazily on first Play click');
    const audio = createdAudios[0];
    assert.strictEqual(audio.preload, 'none', 'Sets preload="none" on Audio instance');
    assert.strictEqual(
        audio.src,
        '../assets/audio/mashups/western/move%20like%20i%20do.mp3',
        'Loads MP3 from ../assets/audio/ base + URL-encoded data-audio-file'
    );
    assert.strictEqual(audio.playCalls, 1, 'Starts playback');
    assert.strictEqual(playBtn.getAttribute('aria-pressed'), 'true', 'Updates featured play button aria-pressed');
    assert.strictEqual(track1.rowBtn.getAttribute('aria-pressed'), 'true', 'Syncs active row play button');
    assert.strictEqual(kickerEl.textContent, 'Featured Track', 'Keeps Featured Track kicker');
    assert.strictEqual(trackedEvents[0].name, 'production_audio_play', 'Tracks production_audio_play GA4 event');

    // 3. Timeupdate updates waveform progress and time readout
    audio.duration = 172;
    audio.currentTime = 65;
    audio.emit('loadedmetadata');
    audio.emit('timeupdate');
    assert.strictEqual(timeEl.textContent, '1:05 / 2:52', 'Updates time readout during playback');
    assert.strictEqual(wave.getAttribute('aria-valuenow'), '38', 'Updates slider aria-valuenow');
    assert.ok(wave.children[0].classList.contains('played'), 'Marks elapsed waveform bars as played');
    assert.ok(!wave.children[9].classList.contains('played'), 'Leaves future waveform bars unplayed');

    // 4. Clicking waveform seeks proportionally (left=100, width=200, clientX=200 -> 50%)
    wave.trigger('click', { clientX: 200 });
    assert.strictEqual(audio.currentTime, 86, 'Seeks audio.currentTime when waveform is clicked');

    // Clicking active row play button pauses and keeps Featured Track kicker
    track1.rowBtn.trigger('click');
    assert.strictEqual(audio.paused, true, 'Pauses when clicking active row play button');
    assert.strictEqual(kickerEl.textContent, 'Featured Track', 'Preserves Featured Track kicker for active row');

    // 5. Clicking another row switches track, updates UI & peaks, and plays new MP3
    track2.rowBtn.trigger('click');
    assert.strictEqual(titleEl.textContent, 'rainy overpass', 'Updates featured player title');
    assert.strictEqual(kickerEl.textContent, 'Now playing', 'Updates kicker to Now playing');
    assert.strictEqual(
        spotifyEl.getAttribute('href'),
        'https://open.spotify.com/track/1IG988cgn1YSuc0lhyk1uG',
        'Updates featured Spotify link'
    );
    assert.strictEqual(
        audio.src,
        '../assets/audio/demo-spotify-track.mp3',
        'Switches audio.src to newly selected track'
    );
    assert.strictEqual(wave.children[3].style.height, '100%', 'Renders custom data-peaks heights when provided');
    assert.ok(track2.row.classList.contains('is-active'), 'Marks selected row as active');
    assert.ok(!track1.row.classList.contains('is-active'), 'Clears active class from previous row');

    // Clicking active row play button again pauses
    track2.rowBtn.trigger('click');
    assert.strictEqual(audio.paused, true, 'Pauses when clicking active row play button again');

    // 6. Audio error on Spotify-linked track resets state and shows Spotify fallback toast
    audio.currentTime = 0;
    audio.emit('error');
    assert.strictEqual(playBtn.getAttribute('aria-pressed'), 'false', 'Resets play button state on audio error');
    assert.strictEqual(banner.classList.contains('visible'), true, 'Shows fallback toast on audio error');
    assert.ok(bannerText.textContent.includes('listen on Spotify'), 'Displays Spotify fallback message when track has Spotify link');

    // 7. Switching to non-Spotify mashup row hides Spotify pill, omits unknown duration, and uses non-Spotify error toast
    mashupTrack.rowBtn.trigger('click');
    assert.strictEqual(titleEl.textContent, 'Demo Mashup', 'Updates featured player title to mashup');
    assert.strictEqual(kickerEl.textContent, 'Now playing', 'Updates kicker to Now playing');
    assert.strictEqual(spotifyEl.hidden, true, 'Hides Spotify link for non-Spotify mashup');
    assert.strictEqual(timeEl.textContent, '0:00', 'Omits / 0:00 when track duration is not yet known');
    assert.strictEqual(audio.src, '../assets/audio/demo-mashup.mp3', 'Loads mashup MP3 from ../assets/audio/');
    audio.currentTime = 0;
    audio.emit('error');
    assert.strictEqual(
        bannerText.textContent,
        'Audio preview unavailable right now; check back soon.',
        'Displays non-Spotify fallback message when track has no Spotify link'
    );
});

test('assets/js/portfolio.js category filters show coming-soon banner for empty categories', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    let domReadyHandler = null;

    function makeChip(filter, label, pressed) {
        const attrs = { 'data-filter': filter, 'aria-pressed': String(pressed) };
        let clickHandler = null;
        return {
            textContent: label,
            getAttribute(name) { return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null; },
            setAttribute(name, val) { attrs[name] = String(val); },
            addEventListener(type, fn) { if (type === 'click') clickHandler = fn; },
            click() { if (clickHandler) clickHandler(); },
        };
    }

    function makeItem(category) {
        return {
            hidden: false,
            getAttribute(name) { return name === 'data-category' ? category : null; },
        };
    }

    const chips = [
        makeChip('all', 'All', true),
        makeChip('original', 'Originals', false),
        makeChip('remix', 'Remixes & Edits', false),
        makeChip('mashup', 'Mashups', false),
    ];
    const items = [makeItem('original'), makeItem('original')];
    const emptyTitle = { textContent: 'More releases on the way' };
    const emptyEl = {
        hidden: true,
        querySelector(sel) { return sel === '[data-empty-title]' ? emptyTitle : null; },
    };
    const filterGroup = {
        getAttribute(name) {
            if (name === 'data-filter-group') return '#release-list';
            if (name === 'data-filter-empty') return '#release-empty';
            return null;
        },
        querySelectorAll(sel) { return sel === '[data-filter]' ? chips : []; },
    };

    const sandbox = {
        location: { href: 'https://rohanvarshney.github.io/production/' },
        isSecureContext: true,
        document: {
            title: 'ROVA Production',
            body: { getAttribute() { return ''; } },
            addEventListener(type, fn) { if (type === 'DOMContentLoaded') domReadyHandler = fn; },
            querySelector(sel) { return sel === '#release-empty' ? emptyEl : null; },
            querySelectorAll(sel) {
                if (sel === '[data-filter-group]') return [filterGroup];
                if (sel === '#release-list [data-category]') return items;
                return [];
            },
            getElementById() { return null; },
        },
        setTimeout() { return 1; },
        clearTimeout() {},
    };
    sandbox.window = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(portfolioJs, sandbox);
    domReadyHandler();

    assert.strictEqual(emptyEl.hidden, true, 'Empty banner starts hidden when items are visible');

    chips[1].click(); // Originals
    assert.strictEqual(items.every((i) => !i.hidden), true, 'Originals filter keeps original items visible');
    assert.strictEqual(emptyEl.hidden, true, 'Empty banner stays hidden when category has items');

    chips[2].click(); // Remixes & Edits
    assert.strictEqual(items.every((i) => i.hidden), true, 'Remixes filter hides non-matching items');
    assert.strictEqual(emptyEl.hidden, false, 'Empty banner becomes visible when category has 0 items');
    assert.strictEqual(emptyTitle.textContent, 'Remixes & Edits: coming soon', 'Updates banner title to selected category');

    chips[3].click(); // Mashups
    assert.strictEqual(emptyEl.hidden, false, 'Empty banner stays visible for Mashups');
    assert.strictEqual(emptyTitle.textContent, 'Mashups: coming soon', 'Updates banner title to Mashups');

    chips[0].click(); // All
    assert.strictEqual(items.every((i) => !i.hidden), true, 'All filter restores all items');
    assert.strictEqual(emptyEl.hidden, true, 'All filter hides empty banner');
});

test('assets/js/portfolio.js mashup sub-filters toggle visibility and filter by subcategory', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    let domReadyHandler = null;

    function makeChip(attrName, value, label, pressed) {
        const attrs = { [attrName]: value, 'aria-pressed': String(pressed) };
        let clickHandler = null;
        return {
            textContent: label,
            getAttribute(name) { return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null; },
            setAttribute(name, val) { attrs[name] = String(val); },
            addEventListener(type, fn) { if (type === 'click') clickHandler = fn; },
            click() { if (clickHandler) clickHandler(); },
        };
    }

    function makeItem(category, subcategory) {
        return {
            hidden: false,
            getAttribute(name) {
                if (name === 'data-category') return category;
                if (name === 'data-subcategory') return subcategory || null;
                return null;
            },
        };
    }

    const chips = [
        makeChip('data-filter', 'all', 'All', true),
        makeChip('data-filter', 'mashup', 'Mashups', false),
        makeChip('data-filter', 'remix', 'Remixes & Edits', false),
    ];
    const subChips = [
        makeChip('data-subfilter', 'all', 'All Mashups', true),
        makeChip('data-subfilter', 'western', 'Western', false),
        makeChip('data-subfilter', 'indo-western-fusion', 'Indo-Western Fusion', false),
    ];
    const items = [
        makeItem('mashup', 'western'),
        makeItem('mashup', 'indo-western-fusion'),
        makeItem('remix', null),
    ];

    const filterGroup = {
        getAttribute(name) { return name === 'data-filter-group' ? '#release-list' : null; },
        querySelectorAll(sel) { return sel === '[data-filter]' ? chips : []; },
    };
    const subFilterGroup = {
        hidden: true,
        getAttribute(name) {
            if (name === 'data-subfilter-group') return '#release-list';
            if (name === 'data-subfilter-for') return 'mashup';
            return null;
        },
        querySelectorAll(sel) { return sel === '[data-subfilter]' ? subChips : []; },
    };

    const sandbox = {
        location: { href: 'https://rohanvarshney.github.io/production/' },
        isSecureContext: true,
        document: {
            title: 'ROVA Production',
            body: { getAttribute() { return ''; } },
            addEventListener(type, fn) { if (type === 'DOMContentLoaded') domReadyHandler = fn; },
            querySelector() { return null; },
            querySelectorAll(sel) {
                if (sel === '[data-filter-group]') return [filterGroup];
                if (sel === '[data-subfilter-group]') return [subFilterGroup];
                if (sel === '#release-list [data-category]') return items;
                return [];
            },
            getElementById() { return null; },
        },
        setTimeout() { return 1; },
        clearTimeout() {},
    };
    sandbox.window = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(portfolioJs, sandbox);
    domReadyHandler();

    assert.strictEqual(subFilterGroup.hidden, true, 'Mashup sub-filter starts hidden');

    chips[1].click(); // Mashups
    assert.strictEqual(subFilterGroup.hidden, false, 'Reveals mashup sub-filter when Mashups is selected');
    assert.strictEqual(items[0].hidden, false, 'Shows western mashup');
    assert.strictEqual(items[1].hidden, false, 'Shows indo-western-fusion mashup');
    assert.strictEqual(items[2].hidden, true, 'Hides remix');

    subChips[1].click(); // Western
    assert.strictEqual(items[0].hidden, false, 'Keeps western mashup visible');
    assert.strictEqual(items[1].hidden, true, 'Hides indo-western-fusion mashup');
    assert.strictEqual(subChips[1].getAttribute('aria-pressed'), 'true', 'Marks Western chip active');

    chips[2].click(); // Remixes & Edits
    assert.strictEqual(subFilterGroup.hidden, true, 'Hides mashup sub-filter when switching to Remixes');
    assert.strictEqual(subChips[0].getAttribute('aria-pressed'), 'true', 'Resets sub-filter to All Mashups');
    assert.strictEqual(items[2].hidden, false, 'Shows remix');
});

test('assets/js/portfolio.js applies initially pressed non-all filter on page load', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    let domReadyHandler = null;

    function makeChip(attrName, value, label, pressed) {
        const attrs = { [attrName]: value, 'aria-pressed': String(pressed) };
        let clickHandler = null;
        return {
            textContent: label,
            getAttribute(name) { return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null; },
            setAttribute(name, val) { attrs[name] = String(val); },
            addEventListener(type, fn) { if (type === 'click') clickHandler = fn; },
            click() { if (clickHandler) clickHandler(); },
        };
    }

    function makeItem(category, subcategory) {
        return {
            hidden: false,
            getAttribute(name) {
                if (name === 'data-category') return category;
                if (name === 'data-subcategory') return subcategory || null;
                return null;
            },
        };
    }

    const chips = [
        makeChip('data-filter', 'original', 'Originals', true),
        makeChip('data-filter', 'mix', 'Mixes & Edits', false),
        makeChip('data-filter', 'mashup', 'Mashups', false),
    ];
    const subChips = [
        makeChip('data-subfilter', 'all', 'All Mashups', true),
        makeChip('data-subfilter', 'western', 'Western', false),
    ];
    const items = [
        makeItem('original', null),
        makeItem('mix', null),
        makeItem('mashup', 'western'),
        makeItem('mix', null),
    ];
    const emptyEl = { hidden: false, querySelector() { return null; } };
    const scrollWrapClasses = new Set(['release-scroll-wrap', 'is-scrollable']);
    const scrollCueEl = { hidden: false };
    let scrollMoreClickHandler = null;
    const scrollMoreBtn = {
        addEventListener(type, fn) { if (type === 'click') scrollMoreClickHandler = fn; },
        click() { if (scrollMoreClickHandler) scrollMoreClickHandler(); },
    };
    const scrollWrap = {
        classList: {
            toggle(cls, force) {
                const shouldAdd = force !== undefined ? Boolean(force) : !scrollWrapClasses.has(cls);
                if (shouldAdd) scrollWrapClasses.add(cls);
                else scrollWrapClasses.delete(cls);
                return shouldAdd;
            },
            contains(cls) { return scrollWrapClasses.has(cls); },
        },
        querySelector(sel) {
            if (sel === '[data-release-scroll-cue]') return scrollCueEl;
            if (sel === '[data-release-scroll-more]') return scrollMoreBtn;
            return null;
        },
    };
    const releaseListClasses = new Set(['release-list', 'is-scrollable']);
    let releaseListScrollHandler = null;
    const releaseList = {
        scrollTop: 120,
        clientHeight: 410,
        scrollHeight: 1162,
        parentElement: scrollWrap,
        closest(sel) { return sel === '[data-release-scroll-wrap]' ? scrollWrap : null; },
        addEventListener(type, fn) { if (type === 'scroll') releaseListScrollHandler = fn; },
        getAttribute(name) {
            return name === 'data-scroll-categories' ? 'original mashup' : null;
        },
        classList: {
            toggle(cls, force) {
                const shouldAdd = force !== undefined ? Boolean(force) : !releaseListClasses.has(cls);
                if (shouldAdd) releaseListClasses.add(cls);
                else releaseListClasses.delete(cls);
                return shouldAdd;
            },
            contains(cls) {
                return releaseListClasses.has(cls);
            },
        },
    };
    const filterGroup = {
        getAttribute(name) {
            if (name === 'data-filter-group') return '#release-list';
            if (name === 'data-filter-empty') return '#release-empty';
            return null;
        },
        querySelectorAll(sel) { return sel === '[data-filter]' ? chips : []; },
    };
    const subFilterGroup = {
        hidden: false,
        getAttribute(name) {
            if (name === 'data-subfilter-group') return '#release-list';
            if (name === 'data-subfilter-for') return 'mashup';
            return null;
        },
        querySelectorAll(sel) { return sel === '[data-subfilter]' ? subChips : []; },
    };

    const sandbox = {
        location: { href: 'https://rohanvarshney.github.io/production/' },
        isSecureContext: true,
        document: {
            title: 'ROVA Production',
            body: { getAttribute() { return ''; } },
            addEventListener(type, fn) { if (type === 'DOMContentLoaded') domReadyHandler = fn; },
            querySelector(sel) {
                if (sel === '#release-empty') return emptyEl;
                if (sel === '#release-list') return releaseList;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === '[data-filter-group]') return [filterGroup];
                if (sel === '[data-subfilter-group]') return [subFilterGroup];
                if (sel === '#release-list [data-category]') return items;
                return [];
            },
            getElementById() { return null; },
        },
        setTimeout() { return 1; },
        clearTimeout() {},
    };
    sandbox.window = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(portfolioJs, sandbox);
    domReadyHandler();

    assert.strictEqual(items[0].hidden, false, 'Original item is visible on initial load');
    assert.strictEqual(items[1].hidden, true, 'First mix item (remix) is hidden on initial load');
    assert.strictEqual(items[2].hidden, true, 'Mashup item is hidden on initial load');
    assert.strictEqual(items[3].hidden, true, 'Second mix item (performance mix) is hidden on initial load');
    assert.strictEqual(subFilterGroup.hidden, true, 'Mashup sub-filter stays hidden on initial load');
    assert.strictEqual(emptyEl.hidden, true, 'Empty banner stays hidden when Originals has items');
    assert.strictEqual(releaseList.classList.contains('is-scrollable'), true, 'Marks #release-list scrollable when Originals is active on initial load');
    assert.strictEqual(releaseList.scrollTop, 0, 'Resets #release-list scrollTop on initial filter');
    assert.strictEqual(scrollWrap.classList.contains('is-scrollable'), true, 'Marks scroll wrapper as scrollable for Originals');
    assert.strictEqual(scrollWrap.classList.contains('is-at-end'), false, 'Clears is-at-end when Originals can scroll');
    assert.strictEqual(scrollCueEl.hidden, false, 'Shows Scroll for more cue when Originals has overflow');

    scrollMoreBtn.click();
    assert.ok(releaseList.scrollTop > 0, 'Clicking Scroll for more advances scrollTop');

    releaseList.scrollTop = 760;
    if (releaseListScrollHandler) releaseListScrollHandler();
    assert.strictEqual(scrollWrap.classList.contains('is-at-end'), true, 'Marks scroll wrapper is-at-end at bottom of list');
    assert.strictEqual(scrollCueEl.hidden, true, 'Hides Scroll for more cue at bottom of list');

    chips[1].click(); // Mixes & Edits
    assert.strictEqual(items[0].hidden, true, 'Hides original when Mixes & Edits is selected');
    assert.strictEqual(items[1].hidden, false, 'Shows first mix item (remix) when Mixes & Edits is selected');
    assert.strictEqual(items[2].hidden, true, 'Hides mashup when Mixes & Edits is selected');
    assert.strictEqual(items[3].hidden, false, 'Shows second mix item (performance mix) when Mixes & Edits is selected');
    assert.strictEqual(releaseList.classList.contains('is-scrollable'), false, 'Removes .is-scrollable when Mixes & Edits is selected');
    assert.strictEqual(scrollWrap.classList.contains('is-scrollable'), false, 'Removes .is-scrollable from scroll wrapper when Mixes & Edits is selected');
    assert.strictEqual(scrollCueEl.hidden, true, 'Hides Scroll for more cue on non-scrollable Mixes & Edits tab');

    releaseList.scrollTop = 180;
    chips[2].click(); // Mashups
    assert.strictEqual(items[0].hidden, true, 'Hides original when Mashups is selected');
    assert.strictEqual(items[1].hidden, true, 'Hides first mix item when Mashups is selected');
    assert.strictEqual(items[2].hidden, false, 'Shows mashup when Mashups is selected');
    assert.strictEqual(items[3].hidden, true, 'Hides second mix item when Mashups is selected');
    assert.strictEqual(subFilterGroup.hidden, false, 'Shows mashup sub-filter when Mashups is selected');
    assert.strictEqual(releaseList.classList.contains('is-scrollable'), true, 'Adds .is-scrollable when Mashups is selected');
    assert.strictEqual(releaseList.scrollTop, 0, 'Resets #release-list scrollTop when switching categories');
    assert.strictEqual(scrollWrap.classList.contains('is-scrollable'), true, 'Restores .is-scrollable on scroll wrapper for Mashups');
    assert.strictEqual(scrollWrap.classList.contains('is-at-end'), false, 'Clears is-at-end when switching to Mashups');
    assert.strictEqual(scrollCueEl.hidden, false, 'Shows Scroll for more cue for Mashups');
});

test('assets/js/portfolio.js initializes standalone release scroll wrappers without filter groups (Raas page)', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    let domReadyHandler = null;
    const scrollWrapClasses = new Set(['release-scroll-wrap', 'is-scrollable']);
    const scrollCueEl = { hidden: false };
    let scrollMoreClickHandler = null;
    const scrollMoreBtn = {
        addEventListener(type, fn) { if (type === 'click') scrollMoreClickHandler = fn; },
        click() { if (scrollMoreClickHandler) scrollMoreClickHandler(); },
    };
    let listScrollHandler = null;
    const listClasses = new Set(['release-list', 'is-scrollable']);
    const releaseList = {
        scrollTop: 0,
        clientHeight: 410,
        scrollHeight: 980,
        addEventListener(type, fn) { if (type === 'scroll') listScrollHandler = fn; },
        classList: {
            contains(cls) { return listClasses.has(cls); },
        },
    };
    const scrollWrap = {
        classList: {
            toggle(cls, force) {
                const shouldAdd = force !== undefined ? Boolean(force) : !scrollWrapClasses.has(cls);
                if (shouldAdd) scrollWrapClasses.add(cls);
                else scrollWrapClasses.delete(cls);
                return shouldAdd;
            },
            contains(cls) { return scrollWrapClasses.has(cls); },
        },
        querySelector(sel) {
            if (sel === '.release-list') return releaseList;
            if (sel === '[data-release-scroll-cue]') return scrollCueEl;
            if (sel === '[data-release-scroll-more]') return scrollMoreBtn;
            return null;
        },
    };

    const sandbox = {
        location: { href: 'https://rohanvarshney.github.io/raas/' },
        isSecureContext: true,
        document: {
            title: 'Raas All Stars XII - XV | Rohan Varshney',
            body: { getAttribute() { return ''; } },
            addEventListener(type, fn) { if (type === 'DOMContentLoaded') domReadyHandler = fn; },
            querySelector() { return null; },
            querySelectorAll(sel) {
                if (sel === '[data-release-scroll-wrap]') return [scrollWrap];
                return [];
            },
            getElementById() { return null; },
        },
        setTimeout() { return 1; },
        clearTimeout() {},
    };
    sandbox.window = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(portfolioJs, sandbox);
    domReadyHandler();

    assert.strictEqual(scrollWrap.classList.contains('is-scrollable'), true, 'Keeps standalone scroll wrapper scrollable on initial load');
    assert.strictEqual(scrollWrap.classList.contains('is-at-end'), false, 'Clears is-at-end when standalone list has overflow');
    assert.strictEqual(scrollCueEl.hidden, false, 'Shows Scroll for more cue on standalone list');

    scrollMoreBtn.click();
    assert.ok(releaseList.scrollTop > 0, 'Clicking Scroll for more advances scrollTop on standalone list');

    releaseList.scrollTop = 570;
    if (listScrollHandler) listScrollHandler();
    assert.strictEqual(scrollWrap.classList.contains('is-at-end'), true, 'Marks standalone scroll wrapper is-at-end at bottom');
    assert.strictEqual(scrollCueEl.hidden, true, 'Hides Scroll for more cue at bottom of standalone list');
});

test('assets/css/portfolio.css hero graphics animate on mobile and reduced motion', () => {
    const cssPath = path.join(__dirname, '..', 'assets', 'css', 'portfolio.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');

    const reducedMotionMatch = cssContent.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?\n)\}/);
    assert.ok(reducedMotionMatch, 'Has @media (prefers-reduced-motion: reduce) block');
    assert.ok(reducedMotionMatch[1].includes('scroll-behavior: auto;'), 'Keeps scroll-behavior: auto in reduced-motion');
    assert.ok(reducedMotionMatch[1].includes('.reveal'), 'Keeps .reveal immediate visibility in reduced-motion');
    assert.ok(!reducedMotionMatch[1].includes('animation: none !important'), 'Does not globally disable hero graphic animations in reduced-motion');

    assert.match(
        cssContent,
        /\.hero-visual\s*\{[^}]*min-width:\s*0;/,
        'Sets min-width: 0 on .hero-visual for mobile grid containment'
    );
    assert.match(
        cssContent,
        /\.arr-meters span\s*\{[^}]*height:\s*100%;/,
        'Sets height: 100% on .arr-meters span so meter bars do not collapse under align-items: flex-end'
    );
    assert.match(
        cssContent,
        /@keyframes playhead\s*\{[\s\S]*?from\s*\{\s*left:\s*0%;\s*\}[\s\S]*?to\s*\{\s*left:\s*100%;\s*\}/,
        'Uses percentage-only units in @keyframes playhead for Safari compatibility'
    );

    const mobileMatch = cssContent.match(/@media\s*\(max-width:\s*560px\)\s*\{([\s\S]*?\n)\}/);
    assert.ok(mobileMatch, 'Has @media (max-width: 560px) block');
    assert.match(mobileMatch[1], /\.arr-ruler\s*\{[^}]*grid-template-columns:\s*50px repeat\(8,\s*1fr\);/, 'Aligns .arr-ruler to 50px on mobile');
    assert.match(mobileMatch[1], /\.arr-lane\s*\{[^}]*grid-template-columns:\s*50px 1fr;/, 'Aligns .arr-lane to 50px on mobile');
    assert.match(mobileMatch[1], /\.playhead\s*\{[^}]*left:\s*50px;/, 'Aligns .playhead track start to 50px on mobile');
});

test('waveform downsamples to mobile width so finger tap aligns with played bars', () => {
    const cssPath = path.join(__dirname, '..', 'assets', 'css', 'portfolio.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    const raasPath = path.join(__dirname, '..', 'raas', 'index.html');
    const raasContent = fs.readFileSync(raasPath, 'utf8');

    [
        { label: 'assets/css/portfolio.css', content: cssContent },
        { label: 'raas/index.html', content: raasContent },
    ].forEach(({ label, content }) => {
        const waveSpanMatch = content.match(/\.waveform span\s*\{([^}]*)\}/);
        assert.ok(waveSpanMatch, `${label} defines .waveform span`);
        assert.match(waveSpanMatch[1], /min-width:\s*0;/, `${label} sets min-width: 0 on .waveform span`);
        assert.doesNotMatch(waveSpanMatch[1], /min-width:\s*2px;/, `${label} does not force min-width: 2px on .waveform span`);

        const audioWaveMatch = content.match(/\[data-audio-player\]\s*\.waveform\s*\{([^}]*)\}/);
        assert.ok(audioWaveMatch, `${label} defines [data-audio-player] .waveform`);
        assert.match(audioWaveMatch[1], /touch-action:\s*pan-y;/, `${label} sets touch-action: pan-y on interactive waveform`);
        assert.match(content, /\[data-audio-player\]\s*\.waveform\.is-scrubbing\s*\{/, `${label} styles active .waveform.is-scrubbing state`);
    });

    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(jsPath, 'utf8');

    function createMockClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(c) { set.add(c); },
            remove(c) { set.delete(c); },
            toggle(c, force) {
                if (force === undefined) {
                    if (set.has(c)) { set.delete(c); return false; }
                    set.add(c); return true;
                }
                if (force) set.add(c); else set.delete(c);
                return force;
            },
            contains(c) { return set.has(c); },
        };
    }

    function createMockElement(tag, { attrs = {}, classes = [], textContent = '' } = {}) {
        const attrMap = Object.assign({}, attrs);
        const listeners = {};
        const children = [];
        let _text = textContent;
        const el = {
            tagName: tag.toUpperCase(),
            style: {},
            hidden: false,
            children,
            classList: createMockClassList(classes),
            get className() { return attrMap.class || ''; },
            set className(val) { attrMap.class = val; },
            get textContent() { return _text; },
            set textContent(val) {
                _text = String(val);
                if (val === '') children.length = 0;
            },
            getAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name) ? attrMap[name] : null;
            },
            setAttribute(name, val) {
                attrMap[name] = String(val);
            },
            removeAttribute(name) {
                delete attrMap[name];
            },
            hasAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name);
            },
            appendChild(child) {
                if (child && child._isFragment) {
                    child.children.forEach((c) => children.push(c));
                } else {
                    children.push(child);
                }
                return child;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            trigger(type, eventObj) {
                (listeners[type] || []).forEach((fn) => fn(eventObj || {}));
            },
            querySelectorAll(selector) {
                if (selector === 'span') return children;
                return [];
            },
            querySelector() {
                return null;
            },
        };
        return el;
    }

    const peaks80 = Array.from({ length: 80 }, (_, i) => ((i % 10) + 1) * 10).join(',');
    let waveRect = { left: 100, width: 160 };
    const wave = createMockElement('div', {
        attrs: {
            'data-waveform': '',
            'data-peaks': peaks80,
            'data-bars': '80',
            'data-progress': '0',
            role: 'slider',
        },
    });
    wave.getBoundingClientRect = () => waveRect;

    const playBtn = createMockElement('button', { attrs: { 'data-play-toggle': '' } });
    const player = createMockElement('article', {
        attrs: {
            'data-audio-player': '',
            'data-audio-base': '../assets/audio/',
            'data-audio-file': 'test-track.mp3',
            'data-track-title': 'Test Track',
            'data-track-duration': '2:00',
        },
    });
    player.querySelector = (sel) => {
        if (sel === '[data-play-toggle]') return playBtn;
        if (sel === '[data-waveform]') return wave;
        return null;
    };

    const createdAudios = [];
    class MockAudio {
        constructor() {
            this.preload = '';
            this.src = '';
            this.currentTime = 0;
            this.duration = 120;
            this.paused = true;
            this.ended = false;
            this._listeners = {};
            createdAudios.push(this);
        }
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) {
            (this._listeners[type] || []).forEach((fn) => fn({}));
        }
        play() {
            this.paused = false;
            this.ended = false;
            this.emit('loadedmetadata');
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
            this.emit('pause');
        }
    }

    let resizeObserverCallback = null;
    const observedTargets = [];
    class MockResizeObserver {
        constructor(cb) {
            resizeObserverCallback = cb;
        }
        observe(target) {
            observedTargets.push(target);
        }
    }

    let domReadyHandler = null;
    const sandbox = {
        Audio: MockAudio,
        ResizeObserver: MockResizeObserver,
        getComputedStyle() {
            return { columnGap: '2px', gap: '2px' };
        },
        location: { href: 'https://rohanvarshney.github.io/production/' },
        isSecureContext: true,
        document: {
            title: 'ROVA Production',
            body: { getAttribute() { return ''; } },
            addEventListener(type, fn) {
                if (type === 'DOMContentLoaded') domReadyHandler = fn;
            },
            querySelector() { return null; },
            querySelectorAll(sel) {
                if (sel === '[data-waveform]') return [wave];
                if (sel === '[data-audio-player]') return [player];
                return [];
            },
            getElementById() { return null; },
            createDocumentFragment() {
                return { _isFragment: true, children: [], appendChild(c) { this.children.push(c); } };
            },
            createElement(tag) {
                return createMockElement(tag);
            },
        },
        setTimeout() { return 1; },
        clearTimeout() {},
    };
    sandbox.window = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(portfolioJs, sandbox);
    domReadyHandler();

    // Mobile width 160px with 2px bars + 2px gap -> Math.floor((160 + 2) / 4) = 40 bars
    assert.strictEqual(wave.children.length, 40, 'Downsamples 80 peaks to 40 bars at 160px mobile width');
    assert.deepStrictEqual(observedTargets, [wave], 'Observes waveform with ResizeObserver');

    // Click at 25% of visible width (left=100, width=160, clientX=140 -> ratio 0.25)
    wave.trigger('click', { clientX: 140 });
    assert.strictEqual(createdAudios.length, 1, 'Creates Audio instance on seek');
    assert.strictEqual(createdAudios[0].currentTime, 30, 'Seeks audio.currentTime to 25% of 120s');
    const playedAt25 = wave.children.filter((bar) => bar.classList.contains('played')).length;
    assert.strictEqual(playedAt25, 10, 'Marks 10 of 40 bars (25%) as played when tapping at 25%');

    // Click at 50% of visible width (clientX=180 -> ratio 0.5)
    wave.trigger('click', { clientX: 180 });
    assert.strictEqual(createdAudios[0].currentTime, 60, 'Seeks audio.currentTime to 50% of 120s');
    const playedAt50 = wave.children.filter((bar) => bar.classList.contains('played')).length;
    assert.strictEqual(playedAt50, 20, 'Marks 20 of 40 bars (50%) as played when tapping at 50%');

    // Widen container to desktop width (500px) and trigger ResizeObserver
    waveRect = { left: 100, width: 500 };
    resizeObserverCallback([{ target: wave }]);
    assert.strictEqual(wave.children.length, 80, 'Restores all 80 bars when widened to desktop width');
    const playedAfterResize = wave.children.filter((bar) => bar.classList.contains('played')).length;
    assert.strictEqual(playedAfterResize, 40, 'Preserves 50% played bar ratio (40 of 80 bars) after resize');
});

test('assets/js/portfolio.js syncs song title and controls to Media Session and document.title', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    function runPlayerScenario({ category, pageUrl, initialDocTitle }) {
        function createMockClassList(initial = []) {
            const set = new Set(initial);
            return {
                add(c) { set.add(c); },
                remove(c) { set.delete(c); },
                toggle(c, force) {
                    if (force === undefined) {
                        if (set.has(c)) { set.delete(c); return false; }
                        set.add(c); return true;
                    }
                    if (force) set.add(c); else set.delete(c);
                    return force;
                },
                contains(c) { return set.has(c); },
            };
        }

        function createMockElement(tag, { attrs = {}, classes = [], textContent = '' } = {}) {
            const attrMap = Object.assign({}, attrs);
            const listeners = {};
            const children = [];
            let _text = textContent;
            const el = {
                tagName: tag.toUpperCase(),
                style: {},
                hidden: false,
                children,
                classList: createMockClassList(classes),
                get className() { return attrMap.class || ''; },
                set className(val) { attrMap.class = val; },
                get textContent() { return _text; },
                set textContent(val) {
                    _text = String(val);
                    if (val === '') children.length = 0;
                },
                getAttribute(name) {
                    return Object.prototype.hasOwnProperty.call(attrMap, name) ? attrMap[name] : null;
                },
                setAttribute(name, val) {
                    attrMap[name] = String(val);
                },
                removeAttribute(name) {
                    delete attrMap[name];
                },
                hasAttribute(name) {
                    return Object.prototype.hasOwnProperty.call(attrMap, name);
                },
                appendChild(child) {
                    if (child && child._isFragment) {
                        child.children.forEach((c) => children.push(c));
                    } else {
                        children.push(child);
                    }
                    return child;
                },
                addEventListener(type, fn) {
                    listeners[type] = listeners[type] || [];
                    listeners[type].push(fn);
                },
                trigger(type, eventObj) {
                    (listeners[type] || []).forEach((fn) => fn(eventObj || {}));
                },
                querySelectorAll(selector) {
                    if (selector === 'span') return children;
                    return [];
                },
                querySelector() {
                    return null;
                },
            };
            return el;
        }

        function makeRow({ file, title, meta, duration, active }) {
            const row = createMockElement('li', {
                attrs: { 'data-audio-file': file, 'data-track-duration': duration, 'data-seed': '11' },
                classes: active ? ['release', 'is-active'] : ['release'],
            });
            const rowTitle = createMockElement('div', { textContent: title });
            const rowMeta = createMockElement('div', { textContent: meta });
            const rowBtn = createMockElement('button', { attrs: { 'data-release-play': '' } });
            row.querySelector = (sel) => {
                if (sel === '.release-title') return rowTitle;
                if (sel === '.release-meta') return rowMeta;
                return null;
            };
            return { row, rowBtn };
        }

        const row1 = makeRow({
            file: 'mashups/indo-western-fusion/airplanes-945.mp3',
            title: 'Airplanes × 9:45',
            meta: 'Mashup · Indo-Western Fusion · 2:48',
            duration: '2:48',
            active: true,
        });
        const row2 = makeRow({
            file: 'mashups/indo-western-fusion/beautiful-raat.mp3',
            title: 'Beautiful Raat',
            meta: 'Mashup · Indo-Western Fusion · 3:21',
            duration: '3:21',
            active: false,
        });

        const releaseList = createMockElement('ul', { attrs: { id: 'release-list' } });
        releaseList.querySelector = (sel) => {
            if (sel === '.release.is-active') return [row1.row, row2.row].find((r) => r.classList.contains('is-active')) || null;
            return null;
        };
        releaseList.querySelectorAll = (sel) => {
            if (sel === '[data-release-play]') return [row1.rowBtn, row2.rowBtn];
            if (sel === '.release.is-active') return [row1.row, row2.row].filter((r) => r.classList.contains('is-active'));
            if (sel === '.release[data-audio-file], .release[data-audio-src]') return [row1.row, row2.row];
            return [];
        };

        const playBtn = createMockElement('button', { attrs: { 'data-play-toggle': '' } });
        const wave = createMockElement('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
        wave.getBoundingClientRect = () => ({ left: 0, width: 200 });
        const titleEl = createMockElement('h3', { attrs: { 'data-player-title': '' }, textContent: 'Airplanes × 9:45' });
        const coverEl = createMockElement('div', { attrs: { 'data-player-cover': '' }, textContent: 'MASHUP' });

        const player = createMockElement('article', {
            attrs: {
                'data-audio-player': '',
                'data-audio-base': '../assets/audio/',
                'data-analytics-category': category,
                'data-audio-file': 'mashups/indo-western-fusion/airplanes-945.mp3',
                'data-track-title': 'Airplanes × 9:45',
                'data-track-duration': '2:48',
                'data-track-list': '#release-list',
            },
        });
        player.querySelector = (sel) => {
            if (sel === '[data-play-toggle]') return playBtn;
            if (sel === '[data-waveform]') return wave;
            if (sel === '[data-player-title]') return titleEl;
            if (sel === '[data-player-cover]') return coverEl;
            return null;
        };

        const createdAudios = [];
        class MockAudio {
            constructor() {
                this.preload = '';
                this.src = '';
                this.currentTime = 0;
                this.duration = 168;
                this.playbackRate = 1;
                this.paused = true;
                this.ended = false;
                this._listeners = {};
                createdAudios.push(this);
            }
            addEventListener(type, fn) {
                this._listeners[type] = this._listeners[type] || [];
                this._listeners[type].push(fn);
            }
            emit(type) {
                (this._listeners[type] || []).forEach((fn) => fn({}));
            }
            play() {
                this.paused = false;
                this.ended = false;
                this.emit('loadedmetadata');
                this.emit('playing');
                return Promise.resolve();
            }
            pause() {
                this.paused = true;
                this.emit('pause');
            }
        }

        const actionHandlers = {};
        const positionStates = [];
        const mediaSession = {
            metadata: null,
            playbackState: 'none',
            setActionHandler(action, fn) {
                actionHandlers[action] = fn;
            },
            setPositionState(state) {
                positionStates.push(state);
            },
        };

        class MockMediaMetadata {
            constructor(init) {
                Object.assign(this, init);
            }
        }

        let domReadyHandler = null;
        const sandbox = {
            Audio: MockAudio,
            MediaMetadata: MockMediaMetadata,
            URL,
            navigator: { mediaSession },
            location: { href: pageUrl },
            isSecureContext: true,
            document: {
                title: initialDocTitle,
                body: { getAttribute() { return ''; } },
                addEventListener(type, fn) {
                    if (type === 'DOMContentLoaded') domReadyHandler = fn;
                },
                querySelector(sel) {
                    if (sel === '#release-list') return releaseList;
                    return null;
                },
                querySelectorAll(sel) {
                    if (sel === '[data-waveform]') return [wave];
                    if (sel === '[data-audio-player]') return [player];
                    return [];
                },
                getElementById() { return null; },
                createDocumentFragment() {
                    return { _isFragment: true, children: [], appendChild(c) { this.children.push(c); } };
                },
                createElement(tag) {
                    return createMockElement(tag);
                },
            },
            setTimeout() { return 1; },
            clearTimeout() {},
        };
        sandbox.window = sandbox;

        vm.createContext(sandbox);
        vm.runInContext(portfolioJs, sandbox);
        domReadyHandler();

        return { sandbox, playBtn, wave, createdAudios, mediaSession, actionHandlers, positionStates };
    }

    const prod = runPlayerScenario({
        category: 'production',
        pageUrl: 'https://rohanvarshney.github.io/production/',
        initialDocTitle: 'ROVA Production — Collabs, Remixes & Custom Mixes | Rohan Varshney',
    });

    prod.playBtn.trigger('click');
    assert.strictEqual(prod.mediaSession.playbackState, 'playing', 'Sets mediaSession.playbackState to playing');
    assert.strictEqual(prod.mediaSession.metadata.title, 'Airplanes × 9:45', 'Sets mediaSession.metadata.title to playing song');
    assert.strictEqual(prod.mediaSession.metadata.artist, 'ROVA', 'Sets mediaSession.metadata.artist to ROVA');
    assert.strictEqual(prod.mediaSession.metadata.album, 'ROVA Production', 'Sets mediaSession.metadata.album for production');
    assert.strictEqual(
        prod.mediaSession.metadata.artwork[0].src,
        'https://rohanvarshney.github.io/assets/img/media-artwork.png',
        'Resolves fallback square signature artwork URL relative to page'
    );
    assert.strictEqual(
        prod.mediaSession.metadata.artwork[0].sizes,
        '512x512',
        'Includes 512x512 square dimensions on Media Session artwork'
    );
    assert.strictEqual(prod.sandbox.document.title, '▶ Airplanes × 9:45 | ROVA', 'Updates document.title while playing');
    assert.ok(prod.positionStates.length >= 1, 'Reports duration/position to mediaSession.setPositionState');

    // Test Media Session action handlers: seekto, seekforward, seekbackward, nexttrack, previoustrack, pause, play
    const audio = prod.createdAudios[0];
    prod.actionHandlers.seekto({ seekTime: 50 });
    assert.strictEqual(audio.currentTime, 50, 'Handles mediaSession seekto');
    prod.actionHandlers.seekforward({ seekOffset: 10 });
    assert.strictEqual(audio.currentTime, 60, 'Handles mediaSession seekforward');
    prod.actionHandlers.seekbackward({ seekOffset: 15 });
    assert.strictEqual(audio.currentTime, 45, 'Handles mediaSession seekbackward');

    prod.actionHandlers.nexttrack();
    assert.strictEqual(prod.mediaSession.metadata.title, 'Beautiful Raat', 'Updates mediaSession title on nexttrack');
    assert.strictEqual(prod.sandbox.document.title, '▶ Beautiful Raat | ROVA', 'Updates document.title on nexttrack');

    prod.actionHandlers.previoustrack();
    assert.strictEqual(prod.mediaSession.metadata.title, 'Airplanes × 9:45', 'Restores previous track on previoustrack');

    prod.actionHandlers.pause();
    assert.strictEqual(prod.mediaSession.playbackState, 'paused', 'Sets mediaSession.playbackState to paused');
    assert.strictEqual(
        prod.sandbox.document.title,
        'ROVA Production — Collabs, Remixes & Custom Mixes | Rohan Varshney',
        'Restores original document.title when paused'
    );

    prod.actionHandlers.play();
    assert.strictEqual(prod.mediaSession.playbackState, 'playing', 'Resumes playback on mediaSession play');

    const raas = runPlayerScenario({
        category: 'raas',
        pageUrl: 'https://rohanvarshney.github.io/raas/',
        initialDocTitle: 'Raas All Stars XII - XV | Rohan Varshney',
    });
    raas.playBtn.trigger('click');
    assert.strictEqual(raas.mediaSession.metadata.album, 'ROVA Raas', 'Uses ROVA Raas album on Raas page');
    assert.strictEqual(raas.sandbox.document.title, '▶ Airplanes × 9:45 | ROVA', 'Updates Raas tab title while playing');
});

test('assets/js/portfolio.js playback mode toggles loop, continue within visible selection, or off', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    function createMockClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(c) { set.add(c); },
            remove(c) { set.delete(c); },
            toggle(c, force) {
                if (force === undefined) {
                    if (set.has(c)) { set.delete(c); return false; }
                    set.add(c); return true;
                }
                if (force) set.add(c); else set.delete(c);
                return Boolean(force);
            },
            contains(c) { return set.has(c); },
        };
    }

    function createMockElement(tag, { attrs = {}, classes = [], textContent = '' } = {}) {
        const attrMap = Object.assign({}, attrs);
        const listeners = {};
        const children = [];
        let _text = textContent;
        return {
            tagName: tag.toUpperCase(),
            style: {},
            hidden: false,
            children,
            classList: createMockClassList(classes),
            get className() { return attrMap.class || ''; },
            set className(val) { attrMap.class = val; },
            get textContent() { return _text; },
            set textContent(val) {
                _text = String(val);
                if (val === '') children.length = 0;
            },
            getAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name) ? attrMap[name] : null;
            },
            setAttribute(name, val) {
                attrMap[name] = String(val);
            },
            removeAttribute(name) {
                delete attrMap[name];
            },
            hasAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name);
            },
            appendChild(child) {
                if (child && child._isFragment) {
                    child.children.forEach((c) => children.push(c));
                } else {
                    children.push(child);
                }
                return child;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            trigger(type, eventObj) {
                (listeners[type] || []).forEach((fn) => fn(eventObj || {}));
            },
            querySelectorAll(selector) {
                if (selector === 'span') return children;
                return [];
            },
            querySelector() {
                return null;
            },
        };
    }

    function makeRow({ file, title, meta, duration, active, hidden = false }) {
        const row = createMockElement('li', {
            attrs: { 'data-audio-file': file, 'data-track-duration': duration, 'data-seed': '11' },
            classes: active ? ['release', 'is-active'] : ['release'],
        });
        row.hidden = hidden;
        const rowTitle = createMockElement('div', { textContent: title });
        const rowMeta = createMockElement('div', { textContent: meta });
        const rowBtn = createMockElement('button', { attrs: { 'data-release-play': '' } });
        row.querySelector = (sel) => {
            if (sel === '.release-title') return rowTitle;
            if (sel === '.release-meta') return rowMeta;
            return null;
        };
        return { row, rowBtn };
    }

    const row1 = makeRow({ file: 'mashups/western/a.mp3', title: 'Track A', meta: 'Meta A', duration: '1:00', active: true });
    const row2 = makeRow({ file: 'mashups/western/b.mp3', title: 'Track B (Hidden)', meta: 'Meta B', duration: '1:10', active: false, hidden: true });
    const row3 = makeRow({ file: 'mashups/western/c.mp3', title: 'Track C', meta: 'Meta C', duration: '1:20', active: false });

    const releaseList = createMockElement('ul', { attrs: { id: 'release-list' } });
    releaseList.querySelector = (sel) => {
        if (sel === '.release.is-active') return [row1.row, row2.row, row3.row].find((r) => r.classList.contains('is-active')) || null;
        return null;
    };
    releaseList.querySelectorAll = (sel) => {
        if (sel === '[data-release-play]') return [row1.rowBtn, row2.rowBtn, row3.rowBtn];
        if (sel === '.release.is-active') return [row1.row, row2.row, row3.row].filter((r) => r.classList.contains('is-active'));
        if (sel === '.release[data-audio-file], .release[data-audio-src]') return [row1.row, row2.row, row3.row];
        return [];
    };

    const playBtn = createMockElement('button', { attrs: { 'data-play-toggle': '' } });
    const loopBtn = createMockElement('button', { attrs: { 'data-playback-mode': 'loop', 'aria-pressed': 'false' } });
    const continueBtn = createMockElement('button', { attrs: { 'data-playback-mode': 'continue', 'aria-pressed': 'false' } });
    const wave = createMockElement('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
    wave.getBoundingClientRect = () => ({ left: 0, width: 200 });
    const titleEl = createMockElement('h3', { attrs: { 'data-player-title': '' }, textContent: 'Track A' });
    const timeEl = createMockElement('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 1:00' });

    const player = createMockElement('article', {
        attrs: {
            'data-audio-player': '',
            'data-audio-base': '../assets/audio/',
            'data-audio-file': 'mashups/western/a.mp3',
            'data-track-title': 'Track A',
            'data-track-duration': '1:00',
            'data-track-list': '#release-list',
        },
    });
    player.querySelector = (sel) => {
        if (sel === '[data-play-toggle]') return playBtn;
        if (sel === '[data-waveform]') return wave;
        if (sel === '[data-player-title]') return titleEl;
        if (sel === '[data-player-time]') return timeEl;
        return null;
    };
    player.querySelectorAll = (sel) => {
        if (sel === '[data-playback-mode]') return [loopBtn, continueBtn];
        return [];
    };

    const createdAudios = [];
    class MockAudio {
        constructor() {
            this.preload = '';
            this.src = '';
            this.loop = false;
            this.currentTime = 0;
            this.duration = 60;
            this.paused = true;
            this.ended = false;
            this._listeners = {};
            this.playCalls = 0;
            createdAudios.push(this);
        }
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) {
            (this._listeners[type] || []).forEach((fn) => fn({}));
        }
        play() {
            this.playCalls++;
            this.paused = false;
            this.ended = false;
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
            this.emit('pause');
        }
    }

    let domReadyHandler = null;
    const sandbox = {
        Audio: MockAudio,
        location: { href: 'https://rohanvarshney.github.io/production/' },
        isSecureContext: true,
        document: {
            title: 'ROVA Production',
            body: { getAttribute() { return ''; } },
            addEventListener(type, fn) {
                if (type === 'DOMContentLoaded') domReadyHandler = fn;
            },
            querySelector(sel) {
                if (sel === '#release-list') return releaseList;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === '[data-waveform]') return [wave];
                if (sel === '[data-audio-player]') return [player];
                return [];
            },
            getElementById() { return null; },
            createDocumentFragment() {
                return { _isFragment: true, children: [], appendChild(c) { this.children.push(c); } };
            },
            createElement(tag) {
                return createMockElement(tag);
            },
        },
        setTimeout() { return 1; },
        clearTimeout() {},
    };
    sandbox.window = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(portfolioJs, sandbox);
    domReadyHandler();

    // 1. Default mode is off: track ends and stops without replaying or advancing
    playBtn.trigger('click');
    const audio = createdAudios[0];
    assert.strictEqual(audio.loop, false, 'Audio loop defaults to false');
    assert.strictEqual(loopBtn.getAttribute('aria-pressed'), 'false', 'Loop button defaults to unpressed');
    assert.strictEqual(continueBtn.getAttribute('aria-pressed'), 'false', 'Continue button defaults to unpressed');
    audio.currentTime = 60;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(audio.playCalls, 1, 'Off mode does not replay on ended');
    assert.strictEqual(titleEl.textContent, 'Track A', 'Off mode does not switch track on ended');

    // 2. Toggle Loop ON: keeps native audio.loop disabled so Loop replays fire ended and get tracked
    loopBtn.trigger('click');
    assert.strictEqual(loopBtn.getAttribute('aria-pressed'), 'true', 'Loop button becomes pressed');
    assert.strictEqual(continueBtn.getAttribute('aria-pressed'), 'false', 'Continue button stays unpressed');
    assert.strictEqual(audio.loop, false, 'Keeps native audio.loop disabled so Loop replays fire ended and get tracked');
    audio.currentTime = 60;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(audio.playCalls, 2, 'Loop mode replays same track on ended');
    assert.strictEqual(audio.currentTime, 0, 'Loop mode resets currentTime to 0');
    assert.strictEqual(titleEl.textContent, 'Track A', 'Loop mode keeps same track');

    // 3. Click Continue while Loop is active: mutually exclusive switch
    continueBtn.trigger('click');
    assert.strictEqual(loopBtn.getAttribute('aria-pressed'), 'false', 'Switching to Continue deactivates Loop');
    assert.strictEqual(continueBtn.getAttribute('aria-pressed'), 'true', 'Continue button becomes pressed');
    assert.strictEqual(audio.loop, false, 'Disables native audio.loop when Continue is active');

    // 4. Continue skips hidden row2 and advances from Track A -> Track C
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(titleEl.textContent, 'Track C', 'Continue skips hidden row and advances to Track C');
    assert.strictEqual(audio.src, '../assets/audio/mashups/western/c.mp3', 'Loads next visible track MP3');

    // 5. Continue wraps from last visible track (Track C) -> first visible track (Track A)
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(titleEl.textContent, 'Track A', 'Continue wraps from last visible track to first visible track');

    // 6. If active track (Track A) becomes hidden by a filter switch, Continue advances to first visible track (Track C)
    row1.row.hidden = true;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(titleEl.textContent, 'Track C', 'Continue moves into visible selection if active track was hidden');

    // 7. If only 1 visible playable track exists and it is active, Continue stops cleanly rather than looping
    const playCallsBeforeSingleStop = audio.playCalls;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(audio.playCalls, playCallsBeforeSingleStop, 'Continue stops cleanly when only 1 visible track exists');

    // 8. If 0 visible playable tracks exist, Continue stops cleanly
    row3.row.hidden = true;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(audio.playCalls, playCallsBeforeSingleStop, 'Continue stops cleanly when 0 visible playable tracks exist');

    // 9. Clicking active Continue toggles mode back to off
    row1.row.hidden = false;
    row3.row.hidden = false;
    continueBtn.trigger('click');
    assert.strictEqual(loopBtn.getAttribute('aria-pressed'), 'false', 'Loop remains unpressed when toggling Continue off');
    assert.strictEqual(continueBtn.getAttribute('aria-pressed'), 'false', 'Clicking active Continue returns to off');
    const playCallsBeforeOff = audio.playCalls;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(audio.playCalls, playCallsBeforeOff, 'Off mode stops cleanly after toggling Continue off');
});

test('assets/js/portfolio.js featured player defaults to loop on 1-song view and auto-switches to continue when clicking multi-song list row unless manually overridden', () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    function runFeaturedLoopScenario({ overrideModeFirst }) {
        function createMockClassList(initial = []) {
            const set = new Set(initial);
            return {
                add(c) { set.add(c); },
                remove(c) { set.delete(c); },
                toggle(c, force) {
                    if (force === undefined) {
                        if (set.has(c)) { set.delete(c); return false; }
                        set.add(c); return true;
                    }
                    if (force) set.add(c); else set.delete(c);
                    return Boolean(force);
                },
                contains(c) { return set.has(c); },
            };
        }

        function createMockElement(tag, { attrs = {}, classes = [], textContent = '' } = {}) {
            const attrMap = Object.assign({}, attrs);
            const listeners = {};
            const children = [];
            let _text = textContent;
            return {
                tagName: tag.toUpperCase(),
                style: {},
                hidden: false,
                children,
                classList: createMockClassList(classes),
                get textContent() { return _text; },
                set textContent(val) {
                    _text = String(val);
                    if (val === '') children.length = 0;
                },
                getAttribute(name) {
                    return Object.prototype.hasOwnProperty.call(attrMap, name) ? attrMap[name] : null;
                },
                setAttribute(name, val) {
                    attrMap[name] = String(val);
                },
                removeAttribute(name) {
                    delete attrMap[name];
                },
                appendChild(child) {
                    if (child && child._isFragment) {
                        child.children.forEach((c) => children.push(c));
                    } else {
                        children.push(child);
                    }
                    return child;
                },
                addEventListener(type, fn) {
                    listeners[type] = listeners[type] || [];
                    listeners[type].push(fn);
                },
                trigger(type, eventObj) {
                    (listeners[type] || []).forEach((fn) => fn(eventObj || {}));
                },
                querySelectorAll(selector) {
                    if (selector === 'span') return children;
                    return [];
                },
                querySelector() {
                    return null;
                },
            };
        }

        function makeRow({ file, title, hidden = false }) {
            const row = createMockElement('li', {
                attrs: { 'data-audio-file': file, 'data-track-duration': '2:00', 'data-seed': '11' },
                classes: ['release'],
            });
            row.hidden = hidden;
            const rowTitle = createMockElement('div', { textContent: title });
            const rowBtn = createMockElement('button', { attrs: { 'data-release-play': '' } });
            rowBtn.closest = (sel) => (sel === '.release' ? row : null);
            row.querySelector = (sel) => {
                if (sel === '.release-title') return rowTitle;
                return null;
            };
            return { row, rowBtn };
        }

        // Start with only hidden playable rows (like Originals view on Production)
        const row1 = makeRow({ file: 'mashups/western/a.mp3', title: 'Track A', hidden: true });
        const row2 = makeRow({ file: 'mashups/western/b.mp3', title: 'Track B', hidden: true });

        const releaseList = createMockElement('ul', { attrs: { id: 'release-list' } });
        releaseList.querySelector = () => null;
        releaseList.querySelectorAll = (sel) => {
            if (sel === '[data-release-play]') return [row1.rowBtn, row2.rowBtn];
            if (sel === '.release.is-active') return [row1.row, row2.row].filter((r) => r.classList.contains('is-active'));
            if (sel === '.release[data-audio-file], .release[data-audio-src]') return [row1.row, row2.row];
            return [];
        };

        const playBtn = createMockElement('button', { attrs: { 'data-play-toggle': '' } });
        const loopBtn = createMockElement('button', { attrs: { 'data-playback-mode': 'loop', 'aria-pressed': 'true' } });
        const continueBtn = createMockElement('button', { attrs: { 'data-playback-mode': 'continue', 'aria-pressed': 'false' } });
        const wave = createMockElement('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
        const titleEl = createMockElement('h3', { attrs: { 'data-player-title': '' }, textContent: 'Move Like I Do' });
        const timeEl = createMockElement('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 2:52' });

        const player = createMockElement('article', {
            attrs: {
                'data-audio-player': '',
                'data-audio-base': '../assets/audio/',
                'data-audio-file': 'mashups/western/move-like-i-do.mp3',
                'data-track-title': 'Move Like I Do',
                'data-track-duration': '2:52',
                'data-track-list': '#release-list',
            },
        });
        player.querySelector = (sel) => {
            if (sel === '[data-play-toggle]') return playBtn;
            if (sel === '[data-waveform]') return wave;
            if (sel === '[data-player-title]') return titleEl;
            if (sel === '[data-player-time]') return timeEl;
            return null;
        };
        player.querySelectorAll = (sel) => {
            if (sel === '[data-playback-mode]') return [loopBtn, continueBtn];
            return [];
        };

        const playCalls = [];
        let playerState = { isActive: false, isPlaying: false, playbackMode: 'loop' };
        let domReadyHandler = null;

        const sandbox = {
            location: { href: 'https://rohanvarshney.github.io/production/' },
            isSecureContext: true,
            SitePlayer: {
                attachPagePlayer() {},
                detachPagePlayer() {},
                getState: () => playerState,
                setPlaybackMode(mode) { playerState.playbackMode = mode; },
                playFromPage(payload) {
                    playCalls.push(payload);
                    playerState = {
                        isActive: true,
                        isPlaying: true,
                        source: payload.source,
                        track: payload.track,
                        playbackMode: payload.playbackMode,
                    };
                },
            },
            document: {
                title: 'ROVA Production',
                body: { getAttribute() { return ''; } },
                addEventListener(type, fn) {
                    if (type === 'DOMContentLoaded') domReadyHandler = fn;
                },
                querySelector(sel) {
                    if (sel === '#release-list') return releaseList;
                    return null;
                },
                querySelectorAll(sel) {
                    if (sel === '[data-waveform]') return [wave];
                    if (sel === '[data-audio-player]') return [player];
                    return [];
                },
                getElementById() { return null; },
                createDocumentFragment() {
                    return { _isFragment: true, children: [], appendChild(c) { this.children.push(c); } };
                },
                createElement(tag) {
                    return createMockElement(tag);
                },
            },
            setTimeout() { return 1; },
            clearTimeout() {},
        };
        sandbox.window = sandbox;

        vm.createContext(sandbox);
        vm.runInContext(portfolioJs, sandbox);
        domReadyHandler();

        // 1. Playing featured track with 1-song fallback queue uses Loop
        playBtn.trigger('click');
        assert.strictEqual(playCalls[0].queue.length, 1, 'Featured track has 1-song queue when list rows are hidden');
        assert.strictEqual(playCalls[0].playbackMode, 'loop', 'Featured track defaults to loop');
        assert.strictEqual(loopBtn.getAttribute('aria-pressed'), 'true', 'Loop button stays pressed');

        if (overrideModeFirst) {
            // Explicitly toggle Loop off and back on so user intent is recorded
            loopBtn.trigger('click');
            loopBtn.trigger('click');
        }

        // 2. Reveal multi-song list and click a list row
        row1.row.hidden = false;
        row2.row.hidden = false;
        row1.rowBtn.trigger('click');
        return { lastCall: playCalls[playCalls.length - 1], loopBtn, continueBtn };
    }

    const autoRes = runFeaturedLoopScenario({ overrideModeFirst: false });
    assert.strictEqual(autoRes.lastCall.queue.length, 2, 'Revealed list provides multi-song queue');
    assert.strictEqual(autoRes.lastCall.playbackMode, 'continue', 'Auto-switches to continue when clicking into multi-song list');
    assert.strictEqual(autoRes.continueBtn.getAttribute('aria-pressed'), 'true', 'Continue button becomes pressed');
    assert.strictEqual(autoRes.loopBtn.getAttribute('aria-pressed'), 'false', 'Loop button becomes unpressed');

    const manualRes = runFeaturedLoopScenario({ overrideModeFirst: true });
    assert.strictEqual(manualRes.lastCall.playbackMode, 'loop', 'Preserves manual Loop choice when clicking list row');
    assert.strictEqual(manualRes.loopBtn.getAttribute('aria-pressed'), 'true', 'Loop button stays pressed after manual override');
});

test('assets/js/portfolio.js tracks full audio player lifecycle, loop/continue auto-plays, pauses, seeks, errors, and filter clicks', async () => {
    const portfolioPath = path.join(__dirname, '..', 'assets', 'js', 'portfolio.js');
    const portfolioJs = fs.readFileSync(portfolioPath, 'utf8');

    function createMockClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(c) { set.add(c); },
            remove(c) { set.delete(c); },
            toggle(c, force) {
                if (force === undefined) {
                    if (set.has(c)) { set.delete(c); return false; }
                    set.add(c); return true;
                }
                if (force) set.add(c); else set.delete(c);
                return Boolean(force);
            },
            contains(c) { return set.has(c); },
        };
    }

    function createMockElement(tag, { attrs = {}, classes = [], textContent = '' } = {}) {
        const attrMap = Object.assign({}, attrs);
        const listeners = {};
        const children = [];
        let _text = textContent;
        return {
            tagName: tag.toUpperCase(),
            style: {},
            hidden: false,
            children,
            classList: createMockClassList(classes),
            get className() { return attrMap.class || ''; },
            set className(val) { attrMap.class = val; },
            get textContent() { return _text; },
            set textContent(val) {
                _text = String(val);
                if (val === '') children.length = 0;
            },
            getAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name) ? attrMap[name] : null;
            },
            setAttribute(name, val) {
                attrMap[name] = String(val);
            },
            removeAttribute(name) {
                delete attrMap[name];
            },
            hasAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name);
            },
            appendChild(child) {
                if (child && child._isFragment) {
                    child.children.forEach((c) => children.push(c));
                } else {
                    children.push(child);
                }
                return child;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            trigger(type, eventObj) {
                (listeners[type] || []).forEach((fn) => fn(eventObj || {}));
            },
            querySelectorAll(selector) {
                if (selector === 'span') return children;
                return [];
            },
            querySelector() {
                return null;
            },
        };
    }

    function runFullScenario({ analyticsEvent, analyticsCategory, pageUrl }) {
        const trackedEvents = [];
        const createdAudios = [];
        let rejectNextPlayWith = null;

        function makeRow({ file, title, category, subcategory, duration, active }) {
            const row = createMockElement('li', {
                attrs: Object.assign(
                    {
                        'data-category': category,
                        'data-audio-file': file,
                        'data-track-duration': duration,
                        'data-seed': '11',
                    },
                    subcategory ? { 'data-subcategory': subcategory } : {}
                ),
                classes: active ? ['release', 'is-active'] : ['release'],
            });
            const rowTitle = createMockElement('div', { textContent: title });
            const rowMeta = createMockElement('div', { textContent: title + ' meta' });
            const rowBtn = createMockElement('button', { attrs: { 'data-release-play': '' } });
            row.querySelector = (sel) => {
                if (sel === '.release-title') return rowTitle;
                if (sel === '.release-meta') return rowMeta;
                return null;
            };
            return { row, rowBtn };
        }

        const row1 = makeRow({
            file: 'mashups/western/move-like-i-do.mp3',
            title: 'Move Like I Do',
            category: 'mashup',
            subcategory: 'western',
            duration: '2:52',
            active: true,
        });
        const row2 = makeRow({
            file: 'mashups/western/the-floor-has-levels.mp3',
            title: 'The Floor Has Levels',
            category: 'mashup',
            subcategory: 'western',
            duration: '4:04',
            active: false,
        });

        const releaseList = createMockElement('ul', { attrs: { id: 'release-list' } });
        releaseList.querySelector = (sel) => {
            if (sel === '.release.is-active') return [row1.row, row2.row].find((r) => r.classList.contains('is-active')) || null;
            return null;
        };
        releaseList.querySelectorAll = (sel) => {
            if (sel === '[data-release-play]') return [row1.rowBtn, row2.rowBtn];
            if (sel === '.release.is-active') return [row1.row, row2.row].filter((r) => r.classList.contains('is-active'));
            if (sel === '.release[data-audio-file], .release[data-audio-src]') return [row1.row, row2.row];
            return [];
        };

        row1.rowBtn.closest = (sel) => (sel === '.release' ? row1.row : null);
        row2.rowBtn.closest = (sel) => (sel === '.release' ? row2.row : null);

        const playBtn = createMockElement('button', { attrs: { 'data-play-toggle': '' } });
        const loopBtn = createMockElement('button', { attrs: { 'data-playback-mode': 'loop', 'aria-pressed': 'false' } });
        const continueBtn = createMockElement('button', { attrs: { 'data-playback-mode': 'continue', 'aria-pressed': 'false' } });
        const wave = createMockElement('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
        wave.getBoundingClientRect = () => ({ left: 0, width: 200 });
        const titleEl = createMockElement('h3', { attrs: { 'data-player-title': '' }, textContent: 'Move Like I Do' });
        const timeEl = createMockElement('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 2:52' });

        const playerAttrs = {
            'data-audio-player': '',
            'data-audio-base': '../assets/audio/',
            'data-audio-file': 'mashups/western/move-like-i-do.mp3',
            'data-track-title': 'Move Like I Do',
            'data-track-duration': '2:52',
            'data-track-list': '#release-list',
        };
        if (analyticsEvent) playerAttrs['data-analytics-event'] = analyticsEvent;
        if (analyticsCategory) playerAttrs['data-analytics-category'] = analyticsCategory;

        const player = createMockElement('article', { attrs: playerAttrs });
        player.querySelector = (sel) => {
            if (sel === '[data-play-toggle]') return playBtn;
            if (sel === '[data-waveform]') return wave;
            if (sel === '[data-player-title]') return titleEl;
            if (sel === '[data-player-time]') return timeEl;
            return null;
        };
        player.querySelectorAll = (sel) => {
            if (sel === '[data-playback-mode]') return [loopBtn, continueBtn];
            return [];
        };

        const chips = [
            createMockElement('button', { attrs: { 'data-filter': 'all', 'aria-pressed': 'true' }, textContent: 'All' }),
            createMockElement('button', { attrs: { 'data-filter': 'original', 'aria-pressed': 'false' }, textContent: 'Originals' }),
            createMockElement('button', { attrs: { 'data-filter': 'mashup', 'aria-pressed': 'false' }, textContent: 'Mashups' }),
        ];
        const subChips = [
            createMockElement('button', { attrs: { 'data-subfilter': 'all', 'aria-pressed': 'true' }, textContent: 'All Mashups' }),
            createMockElement('button', { attrs: { 'data-subfilter': 'western', 'aria-pressed': 'false' }, textContent: 'Western' }),
        ];
        const filterGroup = createMockElement('div', {
            attrs: { 'data-filter-group': '#release-list' },
        });
        filterGroup.querySelectorAll = (sel) => (sel === '[data-filter]' ? chips : []);
        const subFilterGroup = createMockElement('div', {
            attrs: { 'data-subfilter-group': '#release-list', 'data-subfilter-for': 'mashup' },
        });
        subFilterGroup.hidden = true;
        subFilterGroup.querySelectorAll = (sel) => (sel === '[data-subfilter]' ? subChips : []);

        class MockAudio {
            constructor() {
                this.preload = '';
                this.src = '';
                this.loop = false;
                this.currentTime = 0;
                this.duration = 100;
                this.playbackRate = 1;
                this.paused = true;
                this.ended = false;
                this.error = null;
                this._listeners = {};
                createdAudios.push(this);
            }
            addEventListener(type, fn) {
                this._listeners[type] = this._listeners[type] || [];
                this._listeners[type].push(fn);
            }
            emit(type) {
                (this._listeners[type] || []).forEach((fn) => fn({}));
            }
            play() {
                if (rejectNextPlayWith) {
                    const err = rejectNextPlayWith;
                    rejectNextPlayWith = null;
                    return Promise.reject(err);
                }
                this.paused = false;
                this.ended = false;
                this.emit('loadedmetadata');
                this.emit('playing');
                return Promise.resolve();
            }
            pause() {
                this.paused = true;
                this.emit('pause');
            }
        }

        const actionHandlers = {};
        const mediaSession = {
            metadata: null,
            playbackState: 'none',
            setActionHandler(action, fn) { actionHandlers[action] = fn; },
            setPositionState() {},
        };
        class MockMediaMetadata {
            constructor(init) { Object.assign(this, init); }
        }

        let domReadyHandler = null;
        const sandbox = {
            Audio: MockAudio,
            MediaMetadata: MockMediaMetadata,
            URL,
            navigator: { mediaSession },
            location: { href: pageUrl },
            isSecureContext: true,
            trackAnalyticsEvent(name, params) {
                trackedEvents.push({ name, params });
            },
            document: {
                title: 'ROVA',
                body: { getAttribute() { return ''; } },
                addEventListener(type, fn) { if (type === 'DOMContentLoaded') domReadyHandler = fn; },
                querySelector(sel) { return sel === '#release-list' ? releaseList : null; },
                querySelectorAll(sel) {
                    if (sel === '[data-waveform]') return [wave];
                    if (sel === '[data-audio-player]') return [player];
                    if (sel === '[data-filter-group]') return [filterGroup];
                    if (sel === '[data-subfilter-group]') return [subFilterGroup];
                    if (sel === '#release-list [data-category]') return [row1.row, row2.row];
                    return [];
                },
                getElementById() { return null; },
                createDocumentFragment() {
                    return { _isFragment: true, children: [], appendChild(c) { this.children.push(c); } };
                },
                createElement(tag) { return createMockElement(tag); },
            },
            setTimeout() { return 1; },
            clearTimeout() {},
        };
        sandbox.window = sandbox;

        vm.createContext(sandbox);
        vm.runInContext(portfolioJs, sandbox);
        domReadyHandler();

        return {
            trackedEvents,
            createdAudios,
            playBtn,
            loopBtn,
            continueBtn,
            wave,
            row1,
            row2,
            chips,
            subChips,
            actionHandlers,
            setRejectNextPlay(err) { rejectNextPlayWith = err; },
        };
    }

    const prod = runFullScenario({ pageUrl: 'https://rohanvarshney.github.io/production/' });

    // Initial page load does not fire filter click events
    assert.strictEqual(prod.trackedEvents.length, 0, 'Does not emit analytics events on initial load');

    // 1. Main player play
    prod.playBtn.trigger('click');
    const audio = prod.createdAudios[0];
    assert.strictEqual(prod.trackedEvents[0].name, 'production_audio_play');
    assert.deepStrictEqual(
        {
            play_source: prod.trackedEvents[0].params.play_source,
            track_file: prod.trackedEvents[0].params.track_file,
            track_category: prod.trackedEvents[0].params.track_category,
            track_subcategory: prod.trackedEvents[0].params.track_subcategory,
            track_position: prod.trackedEvents[0].params.track_position,
            is_featured: prod.trackedEvents[0].params.is_featured,
            playback_mode: prod.trackedEvents[0].params.playback_mode,
            loop_count: prod.trackedEvents[0].params.loop_count,
        },
        {
            play_source: 'main_player',
            track_file: 'mashups/western/move-like-i-do.mp3',
            track_category: 'mashup',
            track_subcategory: 'western',
            track_position: 1,
            is_featured: true,
            playback_mode: 'off',
            loop_count: 0,
        },
        'Tracks initial main_player play with full metadata'
    );

    // 2. Seek via waveform click & keyboard
    audio.currentTime = 20;
    prod.wave.trigger('click', { clientX: 100 }); // 50% of 200px -> 50s
    const clickSeekEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(clickSeekEvt.name, 'production_audio_seek');
    assert.strictEqual(clickSeekEvt.params.seek_source, 'waveform_click');
    assert.strictEqual(clickSeekEvt.params.from_seconds, 20);
    assert.strictEqual(clickSeekEvt.params.to_seconds, 50);

    prod.wave.trigger('keydown', { key: 'ArrowRight', preventDefault() {} });
    const keySeekEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(keySeekEvt.name, 'production_audio_seek');
    assert.strictEqual(keySeekEvt.params.seek_source, 'waveform_keyboard');
    assert.strictEqual(keySeekEvt.params.from_seconds, 50);
    assert.strictEqual(keySeekEvt.params.to_seconds, 55);

    // 3. Pause via active row button -> emits production_audio_pause with progress
    prod.row1.rowBtn.trigger('click');
    const pauseEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(pauseEvt.name, 'production_audio_pause');
    assert.strictEqual(pauseEvt.params.pause_source, 'track_list_row');
    assert.strictEqual(pauseEvt.params.position_seconds, 55);
    assert.strictEqual(pauseEvt.params.duration_seconds, 100);
    assert.strictEqual(pauseEvt.params.percent_played, 55);

    // 4. Resume via main player button -> emits production_audio_resume (not play)
    prod.playBtn.trigger('click');
    const resumeEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(resumeEvt.name, 'production_audio_resume');
    assert.strictEqual(resumeEvt.params.play_source, 'main_player');

    // 5. Loop mode toggle + 2 automatic loop replays
    prod.loopBtn.trigger('click');
    const loopModeEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(loopModeEvt.name, 'production_audio_mode_change');
    assert.strictEqual(loopModeEvt.params.previous_mode, 'off');
    assert.strictEqual(loopModeEvt.params.playback_mode, 'loop');
    assert.strictEqual(loopModeEvt.params.button_clicked, 'loop');

    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    const loop1Complete = prod.trackedEvents[prod.trackedEvents.length - 2];
    const loop1Play = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(loop1Complete.name, 'production_audio_complete');
    assert.strictEqual(loop1Complete.params.loop_count, 0);
    assert.strictEqual(loop1Complete.params.percent_played, 100);
    assert.strictEqual(loop1Play.name, 'production_audio_play');
    assert.strictEqual(loop1Play.params.play_source, 'loop_auto');
    assert.strictEqual(loop1Play.params.loop_count, 1);

    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    const loop2Complete = prod.trackedEvents[prod.trackedEvents.length - 2];
    const loop2Play = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(loop2Complete.name, 'production_audio_complete');
    assert.strictEqual(loop2Complete.params.loop_count, 1);
    assert.strictEqual(loop2Play.name, 'production_audio_play');
    assert.strictEqual(loop2Play.params.play_source, 'loop_auto');
    assert.strictEqual(loop2Play.params.loop_count, 2);

    // 6. Switch to Continue mode + automatic next track on ended
    prod.continueBtn.trigger('click');
    const contModeEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(contModeEvt.name, 'production_audio_mode_change');
    assert.strictEqual(contModeEvt.params.previous_mode, 'loop');
    assert.strictEqual(contModeEvt.params.playback_mode, 'continue');

    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    const contComplete = prod.trackedEvents[prod.trackedEvents.length - 2];
    const contPlay = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(contComplete.name, 'production_audio_complete');
    assert.strictEqual(contComplete.params.track_file, 'mashups/western/move-like-i-do.mp3');
    assert.strictEqual(contPlay.name, 'production_audio_play');
    assert.strictEqual(contPlay.params.play_source, 'continue_auto');
    assert.strictEqual(contPlay.params.playback_mode, 'continue');
    assert.strictEqual(contPlay.params.track_file, 'mashups/western/the-floor-has-levels.mp3');
    assert.strictEqual(contPlay.params.track_position, 2);
    assert.strictEqual(contPlay.params.is_featured, false);
    assert.strictEqual(contPlay.params.loop_count, 0);

    // 7. Toggle Continue off -> ended -> fresh play is production_audio_play (not resume)
    prod.continueBtn.trigger('click');
    const offModeEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(offModeEvt.name, 'production_audio_mode_change');
    assert.strictEqual(offModeEvt.params.playback_mode, 'off');

    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].name, 'production_audio_complete');

    prod.playBtn.trigger('click');
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].name, 'production_audio_play');

    // 8. Switching rows while playing does not emit spurious pause
    const lenBeforeRowSwitch = prod.trackedEvents.length;
    prod.row1.rowBtn.trigger('click');
    const rowSwitchEvts = prod.trackedEvents.slice(lenBeforeRowSwitch);
    assert.strictEqual(rowSwitchEvts.length, 1, 'Row switch while playing emits only 1 event');
    assert.strictEqual(rowSwitchEvts[0].name, 'production_audio_play');
    assert.strictEqual(rowSwitchEvts[0].params.play_source, 'track_list_row');

    // 9. Media Session handlers track next, prev, seekto, pause, play (resume)
    prod.actionHandlers.nexttrack();
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].params.play_source, 'media_session_next');
    prod.actionHandlers.previoustrack();
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].params.play_source, 'media_session_prev');
    prod.actionHandlers.seekto({ seekTime: 40 });
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].name, 'production_audio_seek');
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].params.seek_source, 'media_session_seekto');
    prod.actionHandlers.pause();
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].name, 'production_audio_pause');
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].params.pause_source, 'media_session_pause');
    prod.actionHandlers.play();
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].name, 'production_audio_resume');
    assert.strictEqual(prod.trackedEvents[prod.trackedEvents.length - 1].params.play_source, 'media_session_play');

    // 10. Errors: media_error, play_rejected, and AbortError ignored
    audio.currentTime = 0;
    audio.error = { code: 4 };
    audio.emit('error');
    const mediaErrEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(mediaErrEvt.name, 'production_audio_error');
    assert.strictEqual(mediaErrEvt.params.error_type, 'media_error');
    assert.strictEqual(mediaErrEvt.params.error_code, 4);

    audio.paused = true;
    prod.setRejectNextPlay(Object.assign(new Error('Not allowed'), { name: 'NotAllowedError' }));
    prod.playBtn.trigger('click');
    await Promise.resolve();
    const rejErrEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(rejErrEvt.name, 'production_audio_error');
    assert.strictEqual(rejErrEvt.params.error_type, 'play_rejected');
    assert.strictEqual(rejErrEvt.params.error_name, 'NotAllowedError');

    const countBeforeAbort = prod.trackedEvents.length;
    audio.paused = true;
    prod.setRejectNextPlay(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
    prod.playBtn.trigger('click');
    await Promise.resolve();
    assert.strictEqual(prod.trackedEvents.length - countBeforeAbort, 1, 'AbortError does not emit production_audio_error');

    // 11. Filter & sub-filter clicks emit release_filter_click
    prod.chips[2].trigger('click');
    const catFilterEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(catFilterEvt.name, 'release_filter_click');
    assert.strictEqual(catFilterEvt.params.filter_type, 'category');
    assert.strictEqual(catFilterEvt.params.filter_value, 'mashup');
    assert.strictEqual(catFilterEvt.params.event_label, 'Mashups');

    prod.subChips[1].trigger('click');
    const subFilterEvt = prod.trackedEvents[prod.trackedEvents.length - 1];
    assert.strictEqual(subFilterEvt.name, 'release_filter_click');
    assert.strictEqual(subFilterEvt.params.filter_type, 'subcategory');
    assert.strictEqual(subFilterEvt.params.filter_value, 'western');
    assert.strictEqual(subFilterEvt.params.event_label, 'Western');

    // 12. Raas player uses raas_audio_* event prefix and event_category: 'raas'
    const raas = runFullScenario({
        analyticsEvent: 'raas_audio_play',
        analyticsCategory: 'raas',
        pageUrl: 'https://rohanvarshney.github.io/raas/',
    });
    raas.playBtn.trigger('click');
    assert.strictEqual(raas.trackedEvents[0].name, 'raas_audio_play');
    assert.strictEqual(raas.trackedEvents[0].params.event_category, 'raas');
    raas.loopBtn.trigger('click');
    assert.strictEqual(raas.trackedEvents[1].name, 'raas_audio_mode_change');
    raas.createdAudios[0].paused = true;
    raas.createdAudios[0].ended = true;
    raas.createdAudios[0].emit('ended');
    assert.strictEqual(raas.trackedEvents[2].name, 'raas_audio_complete');
    assert.strictEqual(raas.trackedEvents[3].name, 'raas_audio_play');
    assert.strictEqual(raas.trackedEvents[3].params.play_source, 'loop_auto');
});

test('arrangement bottom waveform renders 40 centered bars, follows arrangement stems, and switches to live playback', () => {
    const prodHtml = fs.readFileSync(path.join(__dirname, '..', 'production', 'index.html'), 'utf8');
    const cssContent = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');

    const arrMetersMatch = prodHtml.match(/<div class="arr-meters" data-arr-waveform>([\s\S]*?)<\/div>/);
    assert.ok(arrMetersMatch, 'production/index.html has .arr-meters[data-arr-waveform]');
    const spanMatches = arrMetersMatch[1].match(/<span\b/g) || [];
    assert.strictEqual(spanMatches.length, 40, 'production/index.html renders 40 bars inside .arr-meters');

    assert.match(cssContent, /\.arr-meters\s*\{[^}]*align-items:\s*center;/, 'CSS centers .arr-meters bars');
    assert.match(cssContent, /\.arr-meters span\s*\{[^}]*transform-origin:\s*center;/, 'CSS sets transform-origin: center on .arr-meters span');
    assert.match(cssContent, /\.arr-meters\.is-dynamic span\s*\{[^}]*animation:\s*none;/, 'CSS disables fallback animation when .is-dynamic is active');

    function createMockClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(cls) { set.add(cls); },
            remove(cls) { set.delete(cls); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls);
                else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function createEl(tag, { attrs = {}, classes = [], textContent = '', style = {} } = {}) {
        const attrMap = Object.assign({}, attrs);
        const listeners = {};
        const children = [];
        return {
            tagName: tag.toUpperCase(),
            style: Object.assign({}, style),
            hidden: false,
            children,
            classList: createMockClassList(classes),
            textContent,
            clientWidth: 200,
            getAttribute(name) {
                return Object.prototype.hasOwnProperty.call(attrMap, name) ? attrMap[name] : null;
            },
            setAttribute(name, val) { attrMap[name] = String(val); },
            removeAttribute(name) { delete attrMap[name]; },
            hasAttribute(name) { return Object.prototype.hasOwnProperty.call(attrMap, name); },
            addEventListener(type, fn) {
                if (!listeners[type]) listeners[type] = [];
                listeners[type].push(fn);
            },
            trigger(type, ev = {}) {
                (listeners[type] || []).forEach((fn) => fn(Object.assign({ preventDefault() {} }, ev)));
            },
            querySelector(sel) {
                if (sel === '.arr-label') return children.find((c) => c.classList.contains('arr-label')) || null;
                if (sel === '.playhead') return children.find((c) => c.classList.contains('playhead')) || null;
                if (sel === '[data-play-toggle]') return playBtn;
                if (sel === '[data-waveform]') return playerWave;
                if (sel === 'i') return playBtnIcon;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === 'span') return children.filter((c) => c.tagName === 'SPAN');
                if (sel === '.arr-lane') return children.filter((c) => c.classList.contains('arr-lane'));
                if (sel === '.clip') return children.filter((c) => c.classList.contains('clip'));
                return [];
            },
            closest(sel) {
                if (sel === '.arrangement') return arrangement;
                return null;
            },
            appendChild(child) { children.push(child); return child; },
        };
    }

    // Build mock arrangement with 40 bars and lanes:
    // Drop around 62.5%..99% (drums, bass, dhol, vox) vs sparse breakdown around 50%..62% (dhol, vox only)
    const arrMeters = createEl('div', { classes: ['arr-meters'], attrs: { 'data-arr-waveform': '' } });
    for (let i = 0; i < 40; i++) {
        arrMeters.appendChild(createEl('span'));
    }

    const playhead = createEl('div', { classes: ['playhead'] });
    const arrangement = createEl('div', { classes: ['arrangement'] });
    arrangement.appendChild(playhead);
    arrangement.appendChild(arrMeters);

    function makeLane(label, clips) {
        const lane = createEl('div', { classes: ['arr-lane'] });
        lane.appendChild(createEl('span', { classes: ['arr-label'], textContent: label }));
        for (const [left, width] of clips) {
            lane.appendChild(createEl('span', { classes: ['clip'], style: { left: `${left}%`, width: `${width}%` } }));
        }
        arrangement.appendChild(lane);
    }
    makeLane('Drums', [[12.5, 37], [62.5, 37]]);
    makeLane('Bass', [[25, 25], [62.5, 37]]);
    makeLane('Dhol', [[0, 12], [50, 12], [75, 25]]);
    makeLane('Synth', [[0, 50], [62.5, 12]]);
    makeLane('Vox', [[12.5, 25], [50, 50]]);
    makeLane('FX', [[46, 4], [96, 4]]);

    // Mock audio player
    const playBtnIcon = { className: 'fa fa-play' };
    const playBtn = createEl('button', { attrs: { 'data-play-toggle': '' } });
    const playerWave = createEl('div', {
        attrs: {
            'data-waveform': '',
            'data-bars': '80',
            'data-peaks': Array.from({ length: 80 }, () => 85).join(','),
        },
    });
    const player = createEl('article', {
        attrs: {
            'data-audio-player': '',
            'data-audio-base': '../assets/audio/',
            'data-audio-file': 'mashups/western/move-like-i-do.mp3',
            'data-track-title': 'Move Like I Do',
            'data-track-duration': '2:52',
        },
    });

    let domReadyHandler = null;
    let rafCallback = null;
    let playheadLeftPx = 150; // 75% (drop: Drums + Bass + Dhol + Vox)
    const createdAudios = [];

    function MockAudio() {
        const listeners = {};
        const inst = {
            src: '',
            preload: 'none',
            loop: false,
            paused: true,
            ended: false,
            currentTime: 10,
            duration: 120,
            addEventListener(type, fn) {
                if (!listeners[type]) listeners[type] = [];
                listeners[type].push(fn);
            },
            emit(type) { (listeners[type] || []).forEach((fn) => fn()); },
            play() {
                this.paused = false;
                this.ended = false;
                this.emit('playing');
                return Promise.resolve();
            },
            pause() {
                this.paused = true;
                this.emit('pause');
            },
        };
        createdAudios.push(inst);
        return inst;
    }

    const sandbox = {
        window: {
            location: { href: 'https://rohanvarshney.github.io/production/', protocol: 'https:', origin: 'https://rohanvarshney.github.io' },
            Audio: MockAudio,
            requestAnimationFrame(cb) { rafCallback = cb; return 1; },
            getComputedStyle(el, pseudo) {
                if (el === playhead && pseudo === '::before') {
                    return { left: `${playheadLeftPx}px` };
                }
                return {};
            },
        },
        document: {
            title: 'ROVA Production',
            hidden: false,
            body: { getAttribute() { return 'rohanvar@gmail.com'; } },
            addEventListener(type, fn) { if (type === 'DOMContentLoaded') domReadyHandler = fn; },
            querySelectorAll(sel) {
                if (sel === '[data-arr-waveform]') return [arrMeters];
                if (sel === '[data-audio-player]') return [player];
                return [];
            },
            querySelector() { return null; },
            createDocumentFragment() {
                const children = [];
                return { children, appendChild(c) { children.push(c); } };
            },
            createElement(tag) { return createEl(tag); },
        },
        navigator: { userAgent: 'Mozilla/5.0' },
        performance: { now: () => 1000 },
        Promise,
        Math,
        Date,
        setTimeout,
        clearTimeout,
    };
    sandbox.window.document = sandbox.document;
    sandbox.window.navigator = sandbox.navigator;

    vm.runInNewContext(portfolioJs, sandbox);
    assert.ok(domReadyHandler, 'Registers DOMContentLoaded handler');
    domReadyHandler();

    assert.strictEqual(arrMeters.classList.contains('is-dynamic'), true, 'Adds .is-dynamic to .arr-meters');
    assert.strictEqual(arrMeters.classList.contains('is-live'), false, 'Starts without .is-live when idle');

    const initialScales = arrMeters.children.map((bar) => {
        const m = String(bar.style.transform || '').match(/scaleY\(([0-9.]+)\)/);
        assert.ok(m, 'Each bar has scaleY(...) transform');
        return Number(m[1]);
    });
    const uniqueScales = new Set(initialScales);
    assert.ok(uniqueScales.size >= 10, 'Initial 40 bars have varied non-repeating heights');

    // Compare drop energy (75% = 150px) vs sparse breakdown (55% = 110px)
    assert.ok(typeof rafCallback === 'function', 'Schedules requestAnimationFrame loop');
    playheadLeftPx = 150;
    for (let t = 1100; t <= 2100; t += 50) {
        rafCallback(t);
    }
    const dropAvg = arrMeters.children.reduce((acc, b) => acc + Number(b.style.transform.match(/scaleY\(([0-9.]+)\)/)[1]), 0) / 40;

    playheadLeftPx = 110;
    for (let t = 2200; t <= 4200; t += 50) {
        rafCallback(t);
    }
    const breakdownAvg = arrMeters.children.reduce((acc, b) => acc + Number(b.style.transform.match(/scaleY\(([0-9.]+)\)/)[1]), 0) / 40;
    assert.ok(dropAvg > breakdownAvg, `Drop energy (${dropAvg.toFixed(3)}) exceeds breakdown energy (${breakdownAvg.toFixed(3)})`);

    // Start playing a Releases track -> .is-live toggles on; pause -> toggles off
    playBtn.trigger('click');
    rafCallback(4300);
    assert.strictEqual(arrMeters.classList.contains('is-live'), true, 'Adds .is-live when Releases track is playing');

    createdAudios[0].pause();
    rafCallback(4400);
    assert.strictEqual(arrMeters.classList.contains('is-live'), false, 'Removes .is-live when Releases track is paused');
});

test('secondary #006778 teal color motif across portfolio pages and assets', () => {
    const cssContent = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');
    assert.ok(cssContent.includes('--red: #dc143c;'), 'Preserves crimson primary --red token');
    assert.ok(cssContent.includes('--teal: #006778;'), 'Defines #006778 secondary --teal token');
    assert.ok(cssContent.includes('--teal-soft: #eef7f8;'), 'Defines --teal-soft tint token');
    assert.ok(cssContent.includes('color: var(--teal);'), 'Applies var(--teal) to secondary UI accents');

    const indexContent = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    assert.ok(
        indexContent.includes('<meta name="msvalidate.01" content="67C6AC61A5185ACBF041E94DD59EC41D">'),
        'index.html includes Bing Webmaster Tools verification meta tag'
    );
    assert.ok(indexContent.includes('#dc143c'), 'Homepage keeps #dc143c primary color');
    assert.ok(indexContent.includes('#006778'), 'Homepage includes #006778 secondary teal motif');
    const lifeSectionMatch = indexContent.match(/<h2 id="section-life" class="social-section-title">Life<\/h2>[\s\S]*?<div class="(social-icons[^"]*)">/);
    assert.strictEqual(
        lifeSectionMatch && lifeSectionMatch[1],
        'social-icons social-icons-teal',
        'Homepage applies teal motif to Life icon row'
    );
    const codeSectionMatch = indexContent.match(/<h2 id="section-code" class="social-section-title">Code<\/h2>[\s\S]*?<div class="(social-icons[^"]*)">/);
    assert.strictEqual(
        codeSectionMatch && codeSectionMatch[1],
        'social-icons social-icons-teal',
        'Homepage applies teal motif to Code icon row'
    );

    const raasContent = fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8');
    assert.ok(raasContent.includes('#dc143c'), 'Raas page keeps #dc143c primary color');
    assert.ok(raasContent.includes('#006778'), 'Raas page includes #006778 secondary teal motif');
    assert.ok(raasContent.includes('id="heat-glow-teal"'), 'Raas map defines teal radial glow for featured championship pins');

    const djContent = fs.readFileSync(path.join(__dirname, '..', 'dj', 'index.html'), 'utf8');
    assert.ok(djContent.includes('#00869c') && djContent.includes('#4bc3d6'), 'DJ Deck B waveform uses unified #006778 teal family');
    assert.ok(!djContent.includes('#00c2a8'), 'DJ Deck B waveform removes off-hue #00c2a8 cyan');

    assert.match(cssContent, /\.cursor\s*\{[^}]*background-color:\s*var\(--red\);/, 'Portfolio .cursor uses var(--red)');
    assert.match(indexContent, /\.cursor\s*\{[^}]*background-color:\s*#dc143c;/, 'Homepage .cursor uses #dc143c red');
    assert.match(raasContent, /\.cursor\s*\{[^}]*background-color:\s*#dc143c;/, 'Raas .cursor uses #dc143c red');
});

test('assets/js/portfolio.js initNavDropdowns toggles, closes on outside click, Escape, and link click', () => {
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');
    const docListeners = {};
    let triggerFocused = false;
    let menuLinkClickHandler = null;
    let toggleClickHandler = null;

    const trigger = {
        attrs: { 'aria-expanded': 'false' },
        setAttribute(k, v) { this.attrs[k] = v; },
        getAttribute(k) { return this.attrs[k]; },
        addEventListener(type, fn) { if (type === 'click') toggleClickHandler = fn; },
        focus() { triggerFocused = true; },
    };
    const menuLink = {
        addEventListener(type, fn) { if (type === 'click') menuLinkClickHandler = fn; },
    };
    const menu = {
        hidden: true,
        querySelectorAll(sel) { return sel === 'a[href]' ? [menuLink] : []; },
    };
    const classes = new Set();
    const dropdown = {
        contains(target) { return target === trigger || target === menuLink; },
        querySelector(sel) {
            if (sel === '[data-nav-dropdown-toggle]') return trigger;
            if (sel === '[data-nav-dropdown-menu]') return menu;
            return null;
        },
        classList: {
            toggle(cls, force) {
                if (force) classes.add(cls);
                else classes.delete(cls);
            },
            contains(cls) { return classes.has(cls); },
        },
    };

    const sandbox = {
        document: {
            body: { getAttribute() { return ''; } },
            querySelector() { return null; },
            addEventListener(type, fn) {
                docListeners[type] = docListeners[type] || [];
                docListeners[type].push(fn);
            },
            querySelectorAll(sel) {
                if (sel === '[data-nav-dropdown]') return [dropdown];
                return [];
            },
        },
        window: {
            location: { href: 'https://rohanvarshney.github.io/dj/' },
            addEventListener() {},
        },
        navigator: {},
    };

    vm.runInNewContext(portfolioJs, sandbox);
    docListeners.DOMContentLoaded.forEach((fn) => fn());

    assert.ok(toggleClickHandler, 'Binds click handler to dropdown toggle');
    assert.strictEqual(menu.hidden, true);
    assert.strictEqual(trigger.getAttribute('aria-expanded'), 'false');

    // Open
    toggleClickHandler({ stopPropagation() {} });
    assert.strictEqual(menu.hidden, false);
    assert.strictEqual(trigger.getAttribute('aria-expanded'), 'true');
    assert.ok(dropdown.classList.contains('is-open'));

    // Close via Escape and restore focus
    docListeners.keydown.forEach((fn) => fn({ key: 'Escape' }));
    assert.strictEqual(menu.hidden, true);
    assert.strictEqual(trigger.getAttribute('aria-expanded'), 'false');
    assert.strictEqual(triggerFocused, true);

    // Re-open and close via outside click
    toggleClickHandler({ stopPropagation() {} });
    assert.strictEqual(menu.hidden, false);
    docListeners.click.forEach((fn) => fn({ target: {} }));
    assert.strictEqual(menu.hidden, true);

    // Re-open and close via menu link click
    toggleClickHandler({ stopPropagation() {} });
    assert.strictEqual(menu.hidden, false);
    menuLinkClickHandler();
    assert.strictEqual(menu.hidden, true);
});

test('raas/index.html initRaasMap supports state tap multi-team popup, champion trophy, desktop clamping, and mobile dock', async () => {
    const raasContent = fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8');
    const mapFnMatch = raasContent.match(/\(function initRaasMap\(\) \{[\s\S]*?\n    \}\)\(\);/);
    assert.ok(mapFnMatch, 'Finds initRaasMap IIFE in raas/index.html');

    function makeClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(...cls) { cls.forEach((c) => set.add(c)); },
            remove(...cls) { cls.forEach((c) => set.delete(c)); },
            toggle(c, force) {
                if (force === undefined) {
                    if (set.has(c)) { set.delete(c); return false; }
                    set.add(c); return true;
                }
                if (force) { set.add(c); return true; }
                set.delete(c); return false;
            },
            contains(c) { return set.has(c); },
        };
    }

    function createMockNode(tag, attrs = {}) {
        const listeners = {};
        const attrMap = { ...attrs };
        const node = {
            tagName: tag.toUpperCase(),
            children: [],
            childNodes: [],
            textContent: '',
            style: {},
            offsetWidth: 280,
            offsetHeight: 160,
            classList: makeClassList((attrs.class || '').split(/\s+/).filter(Boolean)),
            setAttribute(k, v) {
                attrMap[k] = String(v);
                if (k === 'class') {
                    this.classList = makeClassList(String(v).split(/\s+/).filter(Boolean));
                }
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            appendChild(child) {
                if (child.tagName === 'FRAGMENT') {
                    child.children.forEach((c) => this.appendChild(c));
                    return child;
                }
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            get firstChild() { return this.children[0] || null; },
            querySelector(sel) {
                if (sel === '.map-pin-core') return this.children.find((c) => c.classList.contains('map-pin-core')) || null;
                if (sel === '.map-pin-halo') return this.children.find((c) => c.classList.contains('map-pin-halo')) || null;
                return null;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            dispatch(type, evt = {}) {
                (listeners[type] || []).forEach((fn) => fn({ stopPropagation() {}, preventDefault() {}, ...evt }));
            },
            getAllText() {
                let out = this.textContent || '';
                for (const c of this.children) {
                    out += (out ? ' ' : '') + c.getAllText();
                }
                return out;
            },
        };
        return node;
    }

    // Parse all 14 .map-pin elements from raas/index.html
    const pinRegex = /<g class="([^"]*map-pin[^"]*)"[^>]*>[\s\S]*?<\/g>\s*(?=<g class="map-pin"|<\/g>)/g;
    const pinMatches = [...raasContent.matchAll(/<g (class="map-pin[^"]*"[\s\S]*?)>\s*([\s\S]*?)<circle cx="[^"]+" cy="[^"]+" r="(?:18|20)" fill="transparent" \/>\s*<\/g>/g)];
    assert.strictEqual(pinMatches.length, 14, 'Parses all 14 map pins from raas/index.html');

    const pinNodes = pinMatches.map((m) => {
        const openAttrs = m[1];
        const inner = m[2];
        const attrs = {};
        for (const am of openAttrs.matchAll(/([\w-]+)="([^"]*)"/g)) {
            attrs[am[1]] = am[2];
        }
        const pinNode = createMockNode('g', attrs);
        const coreMatch = inner.match(/<circle class="map-pin-core" cx="([^"]+)" cy="([^"]+)"/);
        if (coreMatch) {
            pinNode.appendChild(createMockNode('circle', { class: 'map-pin-core', cx: coreMatch[1], cy: coreMatch[2] }));
        }
        return pinNode;
    });

    let wrapperWidth = 800;
    let mobileViewport = false;
    const mapWrapper = createMockNode('div', { id: 'map-wrapper' });
    mapWrapper.getBoundingClientRect = () => ({ width: wrapperWidth, height: wrapperWidth * (610 / 975) });

    const tooltip = createMockNode('div', { id: 'map-tooltip' });
    const tooltipState = createMockNode('span', { id: 'tooltip-state' });
    const tooltipSummary = createMockNode('span', { id: 'tooltip-summary' });
    const tooltipList = createMockNode('div', { id: 'tooltip-list' });
    const tooltipClose = createMockNode('button', { id: 'tooltip-close' });
    const statesLayer = createMockNode('g', { id: 'us-states-layer' });
    const stateHighlightLayer = createMockNode('g', { id: 'us-state-highlight-layer' });

    const byId = {
        'map-wrapper': mapWrapper,
        'map-tooltip': tooltip,
        'tooltip-state': tooltipState,
        'tooltip-summary': tooltipSummary,
        'tooltip-list': tooltipList,
        'tooltip-close': tooltipClose,
        'us-states-layer': statesLayer,
        'us-state-highlight-layer': stateHighlightLayer,
    };

    const docListeners = {};
    const winListeners = {};
    const mockTopology = {
        arcs: [
            [[10, 10], [50, 10], [50, 50], [10, 50], [10, 10]],
        ],
        objects: {
            states: {
                geometries: [
                    { id: 12, type: 'Polygon', arcs: [[0]], properties: { name: 'Florida' } },
                    { id: 48, type: 'Polygon', arcs: [[0]], properties: { name: 'Texas' } },
                    { id: '06', type: 'Polygon', arcs: [[0]], properties: { name: 'California' } },
                    { id: 36, type: 'Polygon', arcs: [[0]], properties: { name: 'New York' } },
                    { id: 99, type: 'Polygon', arcs: [[0]], properties: { name: 'Inactive' } },
                ],
            },
        },
    };

    const sandbox = {
        document: {
            getElementById(id) { return byId[id] || null; },
            querySelectorAll(sel) { return sel === '.map-pin' ? pinNodes : []; },
            createElement(tag) { return createMockNode(tag); },
            createElementNS(_ns, tag) { return createMockNode(tag); },
            createDocumentFragment() {
                const frag = createMockNode('fragment');
                return frag;
            },
            addEventListener(type, fn) {
                docListeners[type] = docListeners[type] || [];
                docListeners[type].push(fn);
            },
        },
        window: {
            matchMedia(q) {
                if (q === '(max-width: 640px)') return { matches: mobileViewport };
                if (q === '(hover: hover) and (pointer: fine)') return { matches: !mobileViewport };
                return { matches: false };
            },
            addEventListener(type, fn) {
                winListeners[type] = winListeners[type] || [];
                winListeners[type].push(fn);
            },
        },
        fetch() {
            return Promise.resolve({
                ok: true,
                json() { return Promise.resolve(mockTopology); },
            });
        },
        setTimeout,
        clearTimeout,
    };

    vm.runInNewContext(mapFnMatch[0], sandbox);
    // Allow fetch promise microtasks to flush
    await new Promise((resolve) => setTimeout(resolve, 10));

    const statePaths = statesLayer.children;
    const flPath = statePaths.find((p) => p.getAttribute('data-state-fips') === '12');
    const txPath = statePaths.find((p) => p.getAttribute('data-state-fips') === '48');
    const caPath = statePaths.find((p) => p.getAttribute('data-state-fips') === '06');
    const nyPath = statePaths.find((p) => p.getAttribute('data-state-fips') === '36');
    const inactivePath = statePaths.find((p) => p.getAttribute('data-state-fips') === '99');

    assert.ok(flPath.classList.contains('state-path-active'), 'Florida path is marked interactive');
    assert.strictEqual(inactivePath.classList.contains('state-path-active'), false, 'Inactive state is not interactive');

    // 1) Tapping Florida opens multi-team popup with all 3 FL teams
    const initialStatesOrder = statesLayer.children.map((p) => p.getAttribute('data-state-fips'));
    flPath.dispatch('click');
    assert.ok(tooltip.classList.contains('visible'), 'Tooltip becomes visible on Florida tap');
    assert.strictEqual(tooltipState.textContent, 'Florida');
    assert.strictEqual(tooltipSummary.textContent, '3 Teams • 5 Mixes');
    assert.strictEqual(tooltipList.children.length, 3, 'Lists all 3 Florida teams');
    const flText = tooltipList.getAllText();
    assert.ok(
        flText.includes('UCF Knightraas') && flText.includes('UF Gatoraas') && flText.includes('UM SwaggeRaas'),
        'Florida popup shows UCF, UF, and UM'
    );
    assert.deepStrictEqual(
        statesLayer.children.map((p) => p.getAttribute('data-state-fips')),
        initialStatesOrder,
        'Preserves #us-states-layer DOM order when selecting a state'
    );
    assert.strictEqual(stateHighlightLayer.children.length, 1, 'Renders selected state outline in #us-state-highlight-layer');
    assert.strictEqual(stateHighlightLayer.children[0].getAttribute('data-state-fips'), '12');
    assert.strictEqual(stateHighlightLayer.children[0].getAttribute('d'), flPath.getAttribute('d'));
    assert.ok(stateHighlightLayer.children[0].classList.contains('state-path-highlight'));

    // 2) Tapping a specific pin in Florida highlights that team inside the state popup
    const ufPin = pinNodes.find((p) => p.getAttribute('data-team') === 'UF Gatoraas');
    ufPin.dispatch('click');
    const highlightedItem = tooltipList.children.find((item) => item.classList.contains('is-highlighted'));
    assert.ok(highlightedItem && highlightedItem.getAllText().includes('UF Gatoraas'), 'Highlights tapped team in multi-team popup');

    // 3) Tapping Texas shows Dirty South Dandiya with 2x National Champion badge
    txPath.dispatch('click');
    assert.strictEqual(tooltipState.textContent, 'Texas');
    assert.ok(tooltipList.getAllText().includes('Dirty South Dandiya') && tooltipList.getAllText().includes('2× National Champion'));
    assert.strictEqual(stateHighlightLayer.children.length, 1, 'Replaces previous highlight outline when selecting Texas');
    assert.strictEqual(stateHighlightLayer.children[0].getAttribute('data-state-fips'), '48');

    // Hovering another active state while Texas is pinned shows hovered outline underneath pinned Texas outline
    nyPath.dispatch('mouseenter');
    assert.deepStrictEqual(
        stateHighlightLayer.children.map((p) => p.getAttribute('data-state-fips')),
        ['36', '48'],
        'Renders hovered state outline beneath pinned state outline'
    );
    nyPath.dispatch('mouseleave');
    assert.deepStrictEqual(
        stateHighlightLayer.children.map((p) => p.getAttribute('data-state-fips')),
        ['48'],
        'Removes hovered state outline on mouseleave while keeping pinned state outline'
    );

    // 4) Desktop clamping prevents left/right overflow on edge states (CA & NY)
    caPath.dispatch('click');
    const caLeft = parseFloat(tooltip.style.left);
    assert.ok(caLeft >= 8, `California tooltip left (${caLeft}) is clamped >= 8px`);

    nyPath.dispatch('click');
    const nyLeft = parseFloat(tooltip.style.left);
    assert.ok(nyLeft + tooltip.offsetWidth <= wrapperWidth - 8, `New York tooltip right (${nyLeft + tooltip.offsetWidth}) stays within wrapper (${wrapperWidth - 8})`);

    // 5) Mobile viewport clears inline coordinates so docked CSS card takes over, and close button hides it
    mobileViewport = true;
    (winListeners.resize || []).forEach((fn) => fn());
    assert.strictEqual(tooltip.style.left, '', 'Clears inline left on mobile viewport');
    assert.strictEqual(tooltip.style.top, '', 'Clears inline top on mobile viewport');

    tooltipClose.dispatch('click');
    assert.strictEqual(tooltip.classList.contains('visible'), false, 'Close button hides state popup');
    assert.strictEqual(stateHighlightLayer.children.length, 0, 'Clears #us-state-highlight-layer when closing popup');
});

test('portrait ambiance: index.html integration, 16 styles, random load selection, 4s auto-cycle, and no user slider/click controls', () => {
    const htmlPath = path.join(__dirname, '..', 'index.html');
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    assert.ok(htmlContent.includes('src="./assets/js/portrait-ambiance.js"'), 'index.html loads portrait-ambiance.js');
    assert.ok(htmlContent.includes('data-ambiance-host'), 'index.html includes data-ambiance-host');
    assert.ok(htmlContent.includes('class="ambiance-canvas"'), 'index.html includes .ambiance-canvas');
    assert.ok(!htmlContent.includes('ambiance-selector'), 'index.html omits .ambiance-selector');
    assert.ok(!htmlContent.includes('ambiance-spectrum'), 'index.html omits .ambiance-spectrum');
    assert.ok(!htmlContent.includes('data-ambiance-track'), 'index.html omits data-ambiance-track');
    assert.ok(!htmlContent.includes('data-ambiance-cursor'), 'index.html omits data-ambiance-cursor');
    assert.ok(!htmlContent.includes('data-ambiance-timer-cursor'), 'index.html omits data-ambiance-timer-cursor');
    assert.ok(!htmlContent.includes('role="slider"'), 'index.html omits role="slider"');
    assert.doesNotMatch(htmlContent, /\.image-wrapper\.has-ambiance \.profile-image\s*\{[^}]*cursor:\s*pointer;/, 'Portrait image does not show pointer cursor');

    function createMockClassList() {
        const set = new Set();
        return {
            add(c) { set.add(c); },
            remove(c) { set.delete(c); },
            contains(c) { return set.has(c); }
        };
    }

    function createMockEl(rect) {
        const listeners = {};
        const attrs = {};
        return {
            style: {},
            classList: createMockClassList(),
            setAttribute(k, v) { attrs[k] = String(v); },
            getAttribute(k) { return attrs[k]; },
            addEventListener(type, fn) {
                if (!listeners[type]) listeners[type] = [];
                listeners[type].push(fn);
            },
            removeEventListener(type, fn) {
                if (!listeners[type]) return;
                listeners[type] = listeners[type].filter((f) => f !== fn);
            },
            dispatch(type, eventObj) {
                const ev = Object.assign({ preventDefault() {} }, eventObj || {});
                (listeners[type] || []).forEach((fn) => fn(ev));
            },
            getBoundingClientRect() {
                return rect || { left: 0, top: 0, width: 400, height: 267 };
            }
        };
    }

    function createMockCanvasCtx() {
        const gradStub = { addColorStop() {} };
        return {
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() {},
            closePath() {},
            moveTo() {},
            lineTo() {},
            arc() {},
            arcTo() {},
            fill() {},
            stroke() {},
            fillText() {},
            createLinearGradient() { return gradStub; },
            createRadialGradient() { return gradStub; }
        };
    }

    function bootWithRandom(randomValueOrFn) {
        const getRand = typeof randomValueOrFn === 'function' ? randomValueOrFn : () => randomValueOrFn;
        const host = createMockEl();
        const wrapper = createMockEl({ left: 0, top: 0, width: 400, height: 267 });
        const canvas = createMockEl({ left: -64, top: -64, width: 528, height: 395 });
        const ctx = createMockCanvasCtx();
        canvas.getContext = () => ctx;
        const image = createMockEl();

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const analyticsCalls = [];
        const docListeners = {};
        const cancelledRafIds = [];
        let nextRafId = 10;

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => nextRafId++,
            cancelAnimationFrame: (id) => { cancelledRafIds.push(id); },
            trackAnalyticsEvent: (name, params) => analyticsCalls.push({ name, params })
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                activeElement: null,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener(type, fn) {
                    if (!docListeners[type]) docListeners[type] = [];
                    docListeners[type].push(fn);
                },
                removeEventListener() {}
            },
            Math: Object.create(Math, {
                random: { value: () => getRand() }
            })
        };

        vm.runInNewContext(jsContent, sandbox);
        return {
            api: winObj.PortraitAmbiance,
            host,
            wrapper,
            image,
            analyticsCalls,
            cancelledRafIds
        };
    }

    // 1. Verify all 16 styles exist and random initial selection works
    const boot0 = bootWithRandom(0.0);
    assert.strictEqual(boot0.api.STYLES.length, 16, 'Exports all 16 ambiance styles');
    assert.strictEqual(boot0.api.SELECTOR_HIDE_DELAY_MS, undefined, 'Does not expose SELECTOR_HIDE_DELAY_MS');
    assert.strictEqual(boot0.host.getAttribute('data-ambiance-style'), boot0.api.STYLES[0].id);

    const boot8 = bootWithRandom(0.5);
    assert.strictEqual(boot8.host.getAttribute('data-ambiance-style'), boot8.api.STYLES[8].id);

    const boot15 = bootWithRandom(0.99);
    assert.strictEqual(boot15.host.getAttribute('data-ambiance-style'), boot15.api.STYLES[15].id);

    // 2. Verify clicking portrait image does nothing (no style change, no timer change, no analytics)
    const ctrl = boot0.api.init();
    assert.ok(ctrl, 'Controller initializes without slider DOM nodes');
    assert.strictEqual(ctrl.isSelectorVisible, undefined, 'Does not expose isSelectorVisible');
    assert.strictEqual(ctrl.showSelector, undefined, 'Does not expose showSelector');
    assert.strictEqual(ctrl.hideSelector, undefined, 'Does not expose hideSelector');

    const indexBeforeClick = ctrl.getActiveIndex();
    const timerBeforeClick = ctrl.getTimerElapsed();
    boot0.image.dispatch('click');
    assert.strictEqual(ctrl.getActiveIndex(), indexBeforeClick, 'Clicking portrait image does not change style');
    assert.strictEqual(ctrl.getTimerElapsed(), timerBeforeClick, 'Clicking portrait image does not alter timer');
    assert.strictEqual(boot0.analyticsCalls.length, 0, 'Clicking portrait image fires no analytics');

    // 3. Verify rendering across all 16 styles executes without throwing
    for (let i = 0; i < 16; i++) {
        ctrl.setStyleIndex(i);
        ctrl.renderFrame(0.016);
    }
    ctrl.destroy();

    // 4. Verify 4-second random auto-cycle timer and clean destroy()
    let nextRand = 0.0;
    const timerBoot = bootWithRandom(() => nextRand);
    const timerCtrl = timerBoot.api.init();
    assert.strictEqual(timerBoot.api.AUTO_CYCLE_SECONDS, 4, 'Exposes 4-second auto-cycle interval');
    assert.strictEqual(timerCtrl.getActiveIndex(), 0, 'Starts on index 0');

    // Advance 2.0 seconds -> active style unchanged
    timerCtrl.renderFrame(2.0);
    assert.strictEqual(timerCtrl.getActiveIndex(), 0, 'Style does not change before 4s');

    // Advance past 4s -> wraps timer, switches to pure random style (index 12) without firing analytics
    nextRand = 0.78; // floor(0.78 * 16) = 12
    timerCtrl.renderFrame(2.1);
    assert.ok(timerCtrl.getTimerElapsed() < 0.25, `Timer wraps near 0 after 4s (got ${timerCtrl.getTimerElapsed()})`);
    assert.strictEqual(timerCtrl.getActiveIndex(), 12, 'Auto-cycle switches to pure random style on 4s tick');
    assert.strictEqual(timerBoot.host.getAttribute('data-ambiance-style'), timerBoot.api.STYLES[12].id);
    assert.strictEqual(timerBoot.analyticsCalls.length, 0, 'Auto-cycle does not fire manual analytics event');

    const cancelledBeforeDestroy = timerBoot.cancelledRafIds.length;
    timerCtrl.destroy();
    assert.strictEqual(timerBoot.cancelledRafIds.length, cancelledBeforeDestroy + 1, 'destroy() cancels animation frame');
});

test('portrait ambiance ambilight-bleed feathers within canvas bounds without rectangular clipping', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runAmbilightAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const gradients = [];

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        canvas.getContext = () => ({
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() {},
            closePath() {},
            moveTo() {},
            lineTo() {},
            arc() {},
            arcTo() {},
            fill() {},
            stroke() {},
            fillText() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient(x0, y0, r0, x1, y1, r1) {
                const entry = { x0, y0, r0, x1, y1, r1, stops: [] };
                gradients.push(entry);
                return {
                    addColorStop(offset, color) {
                        entry.stops.push({ offset, color });
                    },
                };
            },
        });

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.2 => floor(0.2 * 16) = 3 ('ambilight-bleed')
            Math: Object.create(Math, { random: { value: () => 0.2 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'ambilight-bleed');

        gradients.length = 0;
        ctrl.renderFrame(0.016);
        ctrl.renderFrame(1.5);
        ctrl.renderFrame(3.0);
        ctrl.destroy();

        assert.strictEqual(gradients.length, 15, `Draws 5 blobs per frame across 3 frames (${w}x${h}, pad=${pad})`);
        for (const g of gradients) {
            assert.ok(g.x1 - g.r1 >= 0, `Left edge stays inside canvas (${g.x1} - ${g.r1} >= 0)`);
            assert.ok(g.y1 - g.r1 >= 0, `Top edge stays inside canvas (${g.y1} - ${g.r1} >= 0)`);
            assert.ok(g.x1 + g.r1 <= totalW, `Right edge stays inside canvas (${g.x1} + ${g.r1} <= ${totalW})`);
            assert.ok(g.y1 + g.r1 <= totalH, `Bottom edge stays inside canvas (${g.y1} + ${g.r1} <= ${totalH})`);
            assert.ok(g.stops.length >= 4, 'Uses multi-stop smooth feathering');
            const peakMatch = g.stops[0].color.match(/,\s*([0-9.]+)\)$/);
            assert.ok(peakMatch && parseFloat(peakMatch[1]) >= 0.55, `Peak stop alpha (${g.stops[0].color}) is >= 0.55 for clear prominence`);
            const lastStop = g.stops[g.stops.length - 1];
            assert.strictEqual(lastStop.offset, 1, 'Final stop reaches offset 1');
            assert.ok(lastStop.color.endsWith(', 0)'), `Final stop fades completely to 0 alpha (${lastStop.color})`);
        }

        for (let b = 0; b < 5; b++) {
            const pts = [gradients[b], gradients[5 + b], gradients[10 + b]];
            const maxDist = Math.max(
                Math.hypot(pts[1].x1 - pts[0].x1, pts[1].y1 - pts[0].y1),
                Math.hypot(pts[2].x1 - pts[0].x1, pts[2].y1 - pts[0].y1),
                Math.hypot(pts[2].x1 - pts[1].x1, pts[2].y1 - pts[1].y1)
            );
            assert.ok(maxDist >= 12, `Blob ${b} moves measurably across frames (${maxDist.toFixed(1)}px >= 12px at ${w}x${h})`);
        }
    }

    // Desktop (pad=64) and mobile (pad=32)
    runAmbilightAtSize(400, 267, 64);
    runAmbilightAtSize(340, 227, 32);
});

test('portrait ambiance terminal-dust renders legible semibold glyphs within canvas bounds', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runTerminalDustAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const drawnGlyphs = [];

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            font: '',
            fillStyle: '',
            textAlign: '',
            textBaseline: '',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() {},
            closePath() {},
            moveTo() {},
            lineTo() {},
            arc() {},
            arcTo() {},
            fill() {},
            stroke() {},
            fillText(text, x, y) {
                drawnGlyphs.push({ text, x, y, font: ctx.font, fillStyle: ctx.fillStyle });
            },
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.35 => floor(0.35 * 16) = 5 ('terminal-dust')
            Math: Object.create(Math, { random: { value: () => 0.35 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'terminal-dust');

        drawnGlyphs.length = 0;
        ctrl.renderFrame(0.016);
        ctrl.destroy();

        assert.strictEqual(drawnGlyphs.length, 52, `Renders 52 glyphs/tokens per frame (${w}x${h}, pad=${pad})`);

        let maxAlpha = 0;
        let primaryCount = 0;
        let codeTokenCount = 0;
        const renderedTexts = [];
        for (const g of drawnGlyphs) {
            const fontMatch = g.font.match(/^600\s+([0-9.]+)px\s+/);
            assert.ok(fontMatch, `Uses 600 semibold font weight: ${g.font}`);
            const fontSize = parseFloat(fontMatch[1]);
            renderedTexts.push(g.text);

            if (g.text.length === 1) {
                primaryCount += 1;
                assert.ok(fontSize >= 13, `Primary glyph uses >= 13px font size: ${g.font}`);
            } else {
                codeTokenCount += 1;
                assert.ok(fontSize >= 8 && fontSize <= 11, `Code token "${g.text}" uses smaller 8-11px font size: ${g.font}`);
                const estHalfW = g.text.length * fontSize * 0.32;
                assert.ok(g.x - estHalfW >= 0 && g.x + estHalfW <= totalW, `Code token "${g.text}" stays horizontally within [0, ${totalW}]`);
            }

            assert.ok(g.x >= 0 && g.x <= totalW, `Glyph x=${g.x} stays within [0, ${totalW}]`);
            assert.ok(g.y >= 0 && g.y <= totalH, `Glyph y=${g.y} stays within [0, ${totalH}]`);

            const alphaMatch = g.fillStyle.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/);
            assert.ok(alphaMatch, `Uses rgba fillStyle: ${g.fillStyle}`);
            maxAlpha = Math.max(maxAlpha, parseFloat(alphaMatch[1]));
        }
        assert.strictEqual(primaryCount, 34, 'Renders 34 primary single-char glyphs');
        assert.strictEqual(codeTokenCount, 18, 'Renders 18 smaller multi-char code tokens');
        assert.ok(renderedTexts.some((t) => /^[01]{4,5}$/.test(t)), 'Includes Matrix-style binary strings');
        assert.ok(renderedTexts.includes('<T>'), 'Includes <T> code tag');
        assert.ok(renderedTexts.includes('https://'), 'Includes https:// URL token');
        assert.ok(maxAlpha >= 0.45, `Peak rendered alpha (${maxAlpha}) is >= 0.45 for clear legibility`);
    }

    runTerminalDustAtSize(400, 267, 64);
    runTerminalDustAtSize(340, 227, 32);
});

test('portrait ambiance halftone-aura renders clearly visible dots within canvas bounds', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runHalftoneAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const drawnDots = [];
        let pendingArc = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() { pendingArc = null; },
            closePath() {},
            moveTo() {},
            lineTo() {},
            arc(x, y, radius) { pendingArc = { x, y, radius }; },
            arcTo() {},
            fill() {
                if (pendingArc) {
                    drawnDots.push({ ...pendingArc, fillStyle: ctx.fillStyle });
                }
            },
            stroke() {},
            fillText() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.28 => floor(0.28 * 16) = 4 ('halftone-aura')
            Math: Object.create(Math, { random: { value: () => 0.28 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'halftone-aura');

        drawnDots.length = 0;
        ctrl.renderFrame(0.016);
        ctrl.destroy();

        assert.ok(drawnDots.length > 50, `Renders halftone dot matrix (${drawnDots.length} dots at ${w}x${h}, pad=${pad})`);

        let maxAlpha = 0;
        let maxRadius = 0;
        for (const d of drawnDots) {
            assert.ok(d.x >= 0 && d.x <= totalW, `Dot x=${d.x} stays within [0, ${totalW}]`);
            assert.ok(d.y >= 0 && d.y <= totalH, `Dot y=${d.y} stays within [0, ${totalH}]`);
            const alphaMatch = d.fillStyle.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/);
            assert.ok(alphaMatch, `Uses rgba fillStyle: ${d.fillStyle}`);
            maxAlpha = Math.max(maxAlpha, parseFloat(alphaMatch[1]));
            maxRadius = Math.max(maxRadius, d.radius);
        }
        assert.ok(maxAlpha >= 0.55, `Peak dot alpha (${maxAlpha}) is >= 0.55 for clear visibility`);
        assert.ok(maxRadius >= 1.8, `Max dot radius (${maxRadius}) is >= 1.8px for clear visibility`);
    }

    runHalftoneAtSize(400, 267, 64);
    runHalftoneAtSize(340, 227, 32);
});

test('portrait ambiance vinyl-grooves renders unclipped vinyl crescents, strobe dots, and cue ticks within canvas bounds', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runVinylAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const grooveArcs = [];
        const strobeDots = [];
        const cueTicks = [];
        let pendingArc = null;
        let pendingLine = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            lineCap: 'butt',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() {
                pendingArc = null;
                pendingLine = null;
            },
            closePath() {},
            moveTo(x, y) {
                pendingLine = { x1: x, y1: y, x2: x, y2: y };
            },
            lineTo(x, y) {
                if (pendingLine) {
                    pendingLine.x2 = x;
                    pendingLine.y2 = y;
                }
            },
            arc(cx, cy, r, startA, endA) {
                pendingArc = { cx, cy, r, startA, endA };
            },
            arcTo() {},
            fill() {
                if (pendingArc && Math.abs((pendingArc.endA - pendingArc.startA) - Math.PI * 2) < 1e-6) {
                    strobeDots.push({ ...pendingArc, fillStyle: ctx.fillStyle });
                }
            },
            stroke() {
                if (pendingArc) {
                    grooveArcs.push({ ...pendingArc, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
                } else if (pendingLine) {
                    cueTicks.push({ ...pendingLine, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
                }
            },
            fillText() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.58 => floor(0.58 * 16) = 9 ('vinyl-grooves')
            Math: Object.create(Math, { random: { value: () => 0.58 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'vinyl-grooves');

        grooveArcs.length = 0;
        strobeDots.length = 0;
        cueTicks.length = 0;
        ctrl.renderFrame(0.016);
        ctrl.destroy();

        assert.strictEqual(grooveArcs.length, 12, `Renders 12 concentric groove arcs (${w}x${h}, pad=${pad})`);
        let maxGrooveAlpha = 0;
        for (const g of grooveArcs) {
            const alphaMatch = g.strokeStyle.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/);
            assert.ok(alphaMatch, `Uses rgba strokeStyle: ${g.strokeStyle}`);
            maxGrooveAlpha = Math.max(maxGrooveAlpha, parseFloat(alphaMatch[1]));

            for (let s = 0; s <= 8; s++) {
                const ang = g.startA + (g.endA - g.startA) * (s / 8);
                const px = g.cx + Math.cos(ang) * g.r;
                const py = g.cy + Math.sin(ang) * g.r;
                assert.ok(px >= 0 && px <= totalW, `Groove point x=${px.toFixed(2)} stays within [0, ${totalW}]`);
                assert.ok(py >= 0 && py <= totalH, `Groove point y=${py.toFixed(2)} stays within [0, ${totalH}]`);
            }
        }
        assert.ok(maxGrooveAlpha >= 0.45, `Peak groove stroke alpha (${maxGrooveAlpha}) is >= 0.45`);

        assert.strictEqual(strobeDots.length, 28, `Renders 28 strobe dots (${w}x${h}, pad=${pad})`);
        for (const d of strobeDots) {
            assert.ok(d.r >= 1.7, `Strobe dot radius (${d.r}) is >= 1.7px`);
            assert.ok(d.cx >= 0 && d.cx <= totalW, `Strobe dot x=${d.cx.toFixed(2)} stays within [0, ${totalW}]`);
            assert.ok(d.cy >= 0 && d.cy <= totalH, `Strobe dot y=${d.cy.toFixed(2)} stays within [0, ${totalH}]`);
        }

        assert.strictEqual(cueTicks.length, 2, `Renders 2 radial cue ticks (${w}x${h}, pad=${pad})`);
        for (const c of cueTicks) {
            assert.ok(c.x1 >= 0 && c.x1 <= totalW && c.x2 >= 0 && c.x2 <= totalW, 'Cue tick x stays within canvas');
            assert.ok(c.y1 >= 0 && c.y1 <= totalH && c.y2 >= 0 && c.y2 <= totalH, 'Cue tick y stays within canvas');
        }
    }

    runVinylAtSize(400, 267, 64);
    runVinylAtSize(340, 227, 32);
});

test('portrait ambiance edge-wave-dust keeps wave ends inside flat top edge and fades crest ends to zero', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runEdgeWaveAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const crestPaths = [];
        const ribbonPaths = [];
        let currentPoints = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() {
                currentPoints = [];
            },
            closePath() {},
            moveTo(x, y) {
                if (currentPoints) currentPoints.push({ x, y });
            },
            lineTo(x, y) {
                if (currentPoints) currentPoints.push({ x, y });
            },
            arc() {
                currentPoints = null;
            },
            arcTo() {},
            fill() {
                if (currentPoints && currentPoints.length > 0) {
                    ribbonPaths.push({ points: currentPoints, fillStyle: ctx.fillStyle });
                }
            },
            stroke() {
                if (currentPoints && currentPoints.length > 0) {
                    crestPaths.push({ points: currentPoints, strokeStyle: ctx.strokeStyle });
                }
            },
            fillText() {},
            createLinearGradient(x0, y0, x1, y1) {
                const entry = { x0, y0, x1, y1, stops: [] };
                return {
                    addColorStop(offset, color) {
                        entry.stops.push({ offset, color });
                    },
                    _entry: entry,
                };
            },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.08 => floor(0.08 * 16) = 1 ('edge-wave-dust')
            Math: Object.create(Math, { random: { value: () => 0.08 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'edge-wave-dust');

        crestPaths.length = 0;
        ribbonPaths.length = 0;
        ctrl.renderFrame(0.016);
        ctrl.destroy();

        assert.strictEqual(crestPaths.length, 2, `Strokes 2 crest paths (${w}x${h}, pad=${pad})`);
        assert.strictEqual(ribbonPaths.length, 2, `Fills 2 wave ribbons (${w}x${h}, pad=${pad})`);

        for (const r of ribbonPaths) {
            for (const pt of r.points) {
                assert.ok(pt.x >= pad + 16 && pt.x <= pad + w - 16, `Ribbon x=${pt.x} stays inside flat top edge`);
            }
        }

        for (const c of crestPaths) {
            for (const pt of c.points) {
                assert.ok(pt.x >= pad + 16 && pt.x <= pad + w - 16, `Crest x=${pt.x} stays inside flat top edge`);
            }
            const first = c.points[0];
            const last = c.points[c.points.length - 1];
            assert.ok(first.y >= pad, `Crest start y=${first.y} tucks into portrait edge (>= ${pad})`);
            assert.ok(last.y >= pad, `Crest end y=${last.y} tucks into portrait edge (>= ${pad})`);

            assert.ok(c.strokeStyle && c.strokeStyle._entry, 'Crest stroke uses a horizontal linear gradient');
            const g = c.strokeStyle._entry;
            assert.ok(g.x0 < g.x1, `Crest gradient runs horizontally (${g.x0} < ${g.x1})`);
            assert.strictEqual(g.stops[0].offset, 0, 'Crest gradient starts at offset 0');
            assert.ok(g.stops[0].color.endsWith(', 0)'), `Crest gradient start fades to 0 alpha (${g.stops[0].color})`);
            const lastStop = g.stops[g.stops.length - 1];
            assert.strictEqual(lastStop.offset, 1, 'Crest gradient ends at offset 1');
            assert.ok(lastStop.color.endsWith(', 0)'), `Crest gradient end fades to 0 alpha (${lastStop.color})`);
        }
    }

    runEdgeWaveAtSize(400, 267, 64);
    runEdgeWaveAtSize(340, 227, 32);
});

test('portrait ambiance data-flow-dashes renders dense multi-color gradient streaks and leading sparks within bounds', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runDataFlowAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const streaks = [];
        const sparks = [];
        let pendingLine = null;
        let pendingArc = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            lineCap: 'butt',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() {
                pendingLine = null;
                pendingArc = null;
            },
            closePath() {},
            moveTo(x, y) {
                pendingLine = { x1: x, y1: y, x2: x, y2: y };
            },
            lineTo(x, y) {
                if (pendingLine) {
                    pendingLine.x2 = x;
                    pendingLine.y2 = y;
                }
            },
            arc(cx, cy, r) {
                pendingArc = { cx, cy, r };
            },
            arcTo() {},
            fill() {
                if (pendingArc) {
                    sparks.push({ ...pendingArc, fillStyle: ctx.fillStyle });
                }
            },
            stroke() {
                if (pendingLine) {
                    streaks.push({ ...pendingLine, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
                }
            },
            fillText() {},
            createLinearGradient(x0, y0, x1, y1) {
                const entry = { x0, y0, x1, y1, stops: [] };
                return {
                    addColorStop(offset, color) {
                        entry.stops.push({ offset, color });
                    },
                    _entry: entry,
                };
            },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.45 => floor(0.45 * 16) = 7 ('data-flow-dashes')
            Math: Object.create(Math, { random: { value: () => 0.45 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'data-flow-dashes');

        streaks.length = 0;
        sparks.length = 0;
        ctrl.renderFrame(0.016);
        ctrl.destroy();

        assert.strictEqual(streaks.length, 76, `Renders 76 data-flow streaks (${w}x${h}, pad=${pad})`);
        assert.strictEqual(sparks.length, 76, `Renders 76 leading spark dots (${w}x${h}, pad=${pad})`);

        const distinctColors = new Set();
        for (const s of streaks) {
            assert.ok(s.x1 >= 0 && s.x1 <= totalW && s.x2 >= 0 && s.x2 <= totalW, 'Streak x stays within canvas');
            assert.ok(s.y1 >= 0 && s.y1 <= totalH && s.y2 >= 0 && s.y2 <= totalH, 'Streak y stays within canvas');
            assert.ok(s.strokeStyle && s.strokeStyle._entry && s.strokeStyle._entry.stops.length === 2, 'Streak uses 2-stop gradient');
            const tipColor = s.strokeStyle._entry.stops[1].color;
            const rgbMatch = tipColor.match(/^rgba\(\s*(\d+,\s*\d+,\s*\d+),/);
            assert.ok(rgbMatch, `Valid rgba tip color: ${tipColor}`);
            distinctColors.add(rgbMatch[1].replace(/\s+/g, ''));
        }
        assert.ok(distinctColors.size >= 6, `Uses at least 6 distinct colors (got ${distinctColors.size})`);

        for (const sp of sparks) {
            assert.ok(sp.cx >= 0 && sp.cx <= totalW, `Spark x=${sp.cx} stays within [0, ${totalW}]`);
            assert.ok(sp.cy >= 0 && sp.cy <= totalH, `Spark y=${sp.cy} stays within [0, ${totalH}]`);
        }
    }

    runDataFlowAtSize(400, 267, 64);
    runDataFlowAtSize(340, 227, 32);
});

test('portrait ambiance drifting-motes renders prominent multi-color orbs, halos, and bokeh rings within bounds', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runMotesAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const filledCircles = [];
        const strokedRings = [];
        let pendingArc = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() { pendingArc = null; },
            closePath() {},
            moveTo() {},
            lineTo() {},
            arc(cx, cy, r) { pendingArc = { cx, cy, r }; },
            arcTo() {},
            fill() {
                if (pendingArc) filledCircles.push({ ...pendingArc, color: ctx.fillStyle });
            },
            stroke() {
                if (pendingArc) strokedRings.push({ ...pendingArc, color: ctx.strokeStyle });
            },
            fillText() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.02 => floor(0.02 * 16) = 0 ('drifting-motes')
            Math: Object.create(Math, { random: { value: () => 0.02 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'drifting-motes');

        filledCircles.length = 0;
        strokedRings.length = 0;
        ctrl.renderFrame(0.016);
        ctrl.destroy();

        assert.ok(filledCircles.length >= 78, `Renders >= 78 filled orbs & halos (got ${filledCircles.length} at ${w}x${h}, pad=${pad})`);
        assert.ok(strokedRings.length >= 10, `Renders >= 10 stroked bokeh rings (got ${strokedRings.length} at ${w}x${h}, pad=${pad})`);

        const distinctColors = new Set();
        for (const c of [...filledCircles, ...strokedRings]) {
            assert.ok(c.cx >= 0 && c.cx <= totalW, `Mote x=${c.cx} stays within [0, ${totalW}]`);
            assert.ok(c.cy >= 0 && c.cy <= totalH, `Mote y=${c.cy} stays within [0, ${totalH}]`);
            const rgbMatch = c.color.match(/^rgba\(\s*(\d+,\s*\d+,\s*\d+),/);
            assert.ok(rgbMatch, `Valid rgba color: ${c.color}`);
            distinctColors.add(rgbMatch[1].replace(/\s+/g, ''));
        }
        assert.ok(distinctColors.size >= 6, `Uses at least 6 distinct colors (got ${distinctColors.size})`);
    }

    runMotesAtSize(400, 267, 64);
    runMotesAtSize(340, 227, 32);
});

test('portrait ambiance phase-scope renders smooth overlapping waves without color shifts or popping dots', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runPhaseScopeAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const waveStrokes = [];
        let arcCalls = 0;
        let currentPoints = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            lineCap: 'butt',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() { currentPoints = []; },
            closePath() {},
            moveTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            lineTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            arc() { arcCalls += 1; currentPoints = null; },
            arcTo() {},
            fill() {},
            stroke() {
                if (currentPoints && currentPoints.length > 0) {
                    waveStrokes.push({
                        points: currentPoints,
                        strokeStyle: ctx.strokeStyle,
                        lineWidth: ctx.lineWidth,
                    });
                }
            },
            fillText() {},
            createLinearGradient(x0, y0, x1, y1) {
                const entry = { x0, y0, x1, y1, stops: [] };
                return {
                    addColorStop(offset, color) { entry.stops.push({ offset, color }); },
                    _entry: entry,
                };
            },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.76 => floor(0.76 * 16) = 12 ('phase-scope')
            Math: Object.create(Math, { random: { value: () => 0.76 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'phase-scope');

        const maxSpans = [0, 0, 0, 0];
        for (const dt of [0.016, 1.0, 2.0, 3.0, 4.0]) {
            waveStrokes.length = 0;
            arcCalls = 0;
            ctrl.setStyleIndex(12);
            ctrl.renderFrame(dt);

            assert.strictEqual(arcCalls, 0, `Draws 0 popping dots on frame dt=${dt}`);
            assert.strictEqual(waveStrokes.length, 4, `Strokes 4 wave paths on frame dt=${dt}`);

            const frameColors = waveStrokes.map((s, idx) => {
                assert.strictEqual(s.lineWidth, 1.8, `Uses steady 1.8px lineWidth on frame dt=${dt}`);
                const ys = s.points.map((pt) => pt.y);
                for (const pt of s.points) {
                    assert.ok(
                        pt.x >= 0 && pt.x <= totalW && pt.y >= 0 && pt.y <= totalH,
                        `Wave ${idx} point (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) stays within [${totalW}x${totalH}]`
                    );
                    if (idx < 2) {
                        assert.ok(pt.y < pad, `Top wave ${idx} stays above portrait (${pt.y.toFixed(1)} < ${pad})`);
                    } else {
                        assert.ok(pt.y > pad + h, `Bottom wave ${idx} stays below portrait (${pt.y.toFixed(1)} > ${pad + h})`);
                    }
                }
                const span = Math.max(...ys) - Math.min(...ys);
                if (span > maxSpans[idx]) maxSpans[idx] = span;

                const tip = s.strokeStyle._entry.stops[1].color;
                const m = tip.match(/^rgba\(\s*(\d+,\s*\d+,\s*\d+),/);
                return m[1].replace(/\s+/g, '');
            });
            assert.deepStrictEqual(
                frameColors,
                ['220,20,60', '0,103,120', '220,20,60', '0,103,120'],
                `Keeps steady crimson and teal colors across frame dt=${dt}`
            );
        }

        assert.ok(
            maxSpans[0] >= maxSpans[1] * 1.45,
            `Top crimson carrier span (${maxSpans[0].toFixed(1)}px) >= 1.45x top teal ripple (${maxSpans[1].toFixed(1)}px)`
        );
        assert.ok(
            maxSpans[3] >= maxSpans[2] * 1.45,
            `Bottom teal carrier span (${maxSpans[3].toFixed(1)}px) >= 1.45x bottom crimson ripple (${maxSpans[2].toFixed(1)}px)`
        );

        // Verify speed contrast across short consecutive steps
        let prevYs = null;
        const velAccum = [0, 0, 0, 0];
        for (let step = 0; step < 12; step++) {
            waveStrokes.length = 0;
            ctrl.setStyleIndex(12);
            ctrl.renderFrame(0.08);
            const curYs = waveStrokes.map((s) => s.points.map((pt) => pt.y));
            if (prevYs) {
                for (let idx = 0; idx < 4; idx++) {
                    let sumDelta = 0;
                    for (let p = 0; p < curYs[idx].length; p++) {
                        sumDelta += Math.abs(curYs[idx][p] - prevYs[idx][p]);
                    }
                    velAccum[idx] += sumDelta / curYs[idx].length;
                }
            }
            prevYs = curYs;
        }
        assert.ok(
            velAccum[1] > velAccum[0],
            `Top teal ripple velocity (${velAccum[1].toFixed(2)}) exceeds top crimson carrier (${velAccum[0].toFixed(2)})`
        );
        assert.ok(
            velAccum[2] > velAccum[3],
            `Bottom crimson ripple velocity (${velAccum[2].toFixed(2)}) exceeds bottom teal carrier (${velAccum[3].toFixed(2)})`
        );

        ctrl.destroy();
    }

    runPhaseScopeAtSize(400, 267, 64);
    runPhaseScopeAtSize(340, 227, 32);
});

test('portrait ambiance midi-roll renders vertical waterfall across 5 columns per side within bounds', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runMidiRollAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const paths = [];
        const arcs = [];
        let currentPoints = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            lineCap: 'butt',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() { currentPoints = []; },
            closePath() {},
            moveTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            lineTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            arc(x, y, r) {
                arcs.push({ x, y, r });
                currentPoints = null;
            },
            arcTo(x1, y1, x2, y2) {
                if (currentPoints) {
                    currentPoints.push({ x: x1, y: y1 });
                    currentPoints.push({ x: x2, y: y2 });
                }
            },
            fill() {
                if (currentPoints && currentPoints.length > 0) {
                    paths.push({ kind: 'fill', points: currentPoints });
                }
            },
            stroke() {
                if (currentPoints && currentPoints.length > 0) {
                    paths.push({ kind: 'stroke', points: currentPoints });
                }
            },
            fillText() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.65 => floor(0.65 * 16) = 10 ('midi-roll')
            Math: Object.create(Math, { random: { value: () => 0.65 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'midi-roll');

        const leftColsSeen = new Set();
        const rightColsSeen = new Set();
        let sawLeftPlayhead = false;
        let sawRightPlayhead = false;
        let sawLeftGuides = 0;
        let sawRightGuides = 0;
        const playheadY = pad + h * 0.5;

        // Step through >16 beats (8s at 2.1 bps = 16.8 beats)
        for (let step = 0; step < 34; step++) {
            paths.length = 0;
            arcs.length = 0;
            ctrl.setStyleIndex(10);
            ctrl.renderFrame(0.25);

            for (const p of paths) {
                for (const pt of p.points) {
                    assert.ok(
                        pt.x >= 0 && pt.x <= totalW && pt.y >= 0 && pt.y <= totalH,
                        `Path point (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) stays within [${totalW}x${totalH}]`
                    );
                }

                // Vertical lane guides (2-point vertical strokes)
                if (p.kind === 'stroke' && p.points.length === 2) {
                    const [a, b] = p.points;
                    if (Math.abs(a.x - b.x) < 0.01 && Math.abs(b.y - a.y) > h * 0.5) {
                        if (a.x < pad) sawLeftGuides += 1;
                        if (a.x > pad + w) sawRightGuides += 1;
                    }
                    if (Math.abs(a.y - playheadY) < 0.5 && Math.abs(b.y - playheadY) < 0.5) {
                        if (a.x <= pad && b.x < pad) sawLeftPlayhead = true;
                        if (a.x >= pad + w && b.x > pad + w) sawRightPlayhead = true;
                    }
                }

                // Rounded note blocks (arcTo paths)
                if (p.kind === 'fill' && p.points.length >= 8) {
                    const xs = p.points.map((pt) => pt.x);
                    const centerX = Math.round(Math.min(...xs) + Math.max(...xs)) / 2;
                    if (centerX < pad) leftColsSeen.add(centerX);
                    if (centerX > pad + w) rightColsSeen.add(centerX);
                }
            }

            for (const a of arcs) {
                assert.ok(
                    a.x - a.r >= -1 && a.x + a.r <= totalW + 1 && a.y - a.r >= -1 && a.y + a.r <= totalH + 1,
                    `Arc (${a.x.toFixed(1)}, ${a.y.toFixed(1)}, r=${a.r.toFixed(1)}) stays within [${totalW}x${totalH}]`
                );
            }
        }

        assert.ok(sawLeftGuides >= 5, 'Renders 5 vertical lane guides on left side');
        assert.ok(sawRightGuides >= 5, 'Renders 5 vertical lane guides on right side');
        assert.ok(sawLeftPlayhead, 'Renders horizontal playhead on left side');
        assert.ok(sawRightPlayhead, 'Renders horizontal playhead on right side');
        assert.strictEqual(leftColsSeen.size, 5, `Notes appear across all 5 left columns (saw ${leftColsSeen.size})`);
        assert.strictEqual(rightColsSeen.size, 5, `Notes appear across all 5 right columns (saw ${rightColsSeen.size})`);

        // Verify upward drift on left and downward drift on right across a small delta
        const getSideBlocks = () => paths
            .filter((p) => p.kind === 'fill' && p.points.length >= 8)
            .map((p) => {
                const xs = p.points.map((pt) => pt.x);
                const ys = p.points.map((pt) => pt.y);
                return {
                    cx: (Math.min(...xs) + Math.max(...xs)) * 0.5,
                    cy: (Math.min(...ys) + Math.max(...ys)) * 0.5,
                };
            });

        paths.length = 0;
        ctrl.setStyleIndex(10);
        ctrl.renderFrame(0.05);
        const blocksA = getSideBlocks();

        paths.length = 0;
        ctrl.setStyleIndex(10);
        ctrl.renderFrame(0.05);
        const blocksB = getSideBlocks();

        const leftA = blocksA.filter((b) => b.cx < pad);
        const leftB = blocksB.filter((b) => b.cx < pad);
        const rightA = blocksA.filter((b) => b.cx > pad + w);
        const rightB = blocksB.filter((b) => b.cx > pad + w);

        assert.ok(leftA.length > 0 && leftA.length === leftB.length, 'Left blocks present across consecutive frames');
        assert.ok(rightA.length > 0 && rightA.length === rightB.length, 'Right blocks present across consecutive frames');

        const leftDeltaY = leftB.reduce((acc, b, idx) => acc + (b.cy - leftA[idx].cy), 0) / leftB.length;
        const rightDeltaY = rightB.reduce((acc, b, idx) => acc + (b.cy - rightA[idx].cy), 0) / rightB.length;
        assert.ok(leftDeltaY < -0.5, `Left-side notes drift upward (avg dy=${leftDeltaY.toFixed(2)})`);
        assert.ok(rightDeltaY > 0.5, `Right-side notes drift downward (avg dy=${rightDeltaY.toFixed(2)})`);

        ctrl.destroy();
    }

    runMidiRollAtSize(400, 267, 64);
    runMidiRollAtSize(340, 227, 32);
});

test('portrait ambiance spectrum-eq exhibits dynamic bar-length contrast and side speed variation', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runSpectrumEqAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const bars = [];
        const arcs = [];
        let currentPoints = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            lineCap: 'butt',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() { currentPoints = []; },
            closePath() {},
            moveTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            lineTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            arc(x, y, r) {
                arcs.push({ x, y, r });
                currentPoints = null;
            },
            arcTo() {},
            fill() {},
            stroke() {
                if (currentPoints && currentPoints.length === 2) {
                    const [a, b] = currentPoints;
                    bars.push({
                        ax: a.x,
                        ay: a.y,
                        bx: b.x,
                        by: b.y,
                        len: Math.hypot(b.x - a.x, b.y - a.y),
                    });
                }
            },
            fillText() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.51 => floor(0.51 * 16) = 8 ('spectrum-eq')
            Math: Object.create(Math, { random: { value: () => 0.51 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(winObj.PortraitAmbiance.STYLES[ctrl.getActiveIndex()].id, 'spectrum-eq');

        let globalMin = Infinity;
        let globalMax = 0;
        const sideSpeedAccum = [0, 0, 0, 0];
        const sideCount = [0, 0, 0, 0];
        let prevLens = null;

        for (let step = 0; step < 24; step++) {
            bars.length = 0;
            arcs.length = 0;
            ctrl.setStyleIndex(8);
            ctrl.renderFrame(0.08);

            assert.strictEqual(bars.length, 48, `Draws 48 equalizer bars on step ${step}`);
            assert.strictEqual(arcs.length, 48, `Draws 48 peak-hold caps on step ${step}`);

            for (const b of bars) {
                assert.ok(
                    b.bx >= 0 && b.bx <= totalW && b.by >= 0 && b.by <= totalH,
                    `Bar tip (${b.bx.toFixed(1)}, ${b.by.toFixed(1)}) stays within [${totalW}x${totalH}]`
                );
                if (b.len < globalMin) globalMin = b.len;
                if (b.len > globalMax) globalMax = b.len;
            }
            for (const a of arcs) {
                assert.ok(
                    a.x - a.r >= 0 && a.x + a.r <= totalW && a.y - a.r >= 0 && a.y + a.r <= totalH,
                    `Peak cap (${a.x.toFixed(1)}, ${a.y.toFixed(1)}) stays within [${totalW}x${totalH}]`
                );
            }

            const curLens = bars.map((b) => b.len);
            if (prevLens) {
                for (let i = 0; i < 48; i++) {
                    const frac = i / 48;
                    const sideIdx = frac < 0.28 ? 0 : frac < 0.50 ? 1 : frac < 0.78 ? 2 : 3;
                    sideSpeedAccum[sideIdx] += Math.abs(curLens[i] - prevLens[i]);
                    sideCount[sideIdx] += 1;
                }
            }
            prevLens = curLens;
        }

        const minRequiredSpan = pad >= 64 ? 14 : 7;
        assert.ok(
            globalMax - globalMin >= minRequiredSpan,
            `Spectrum EQ bar-length span (${(globalMax - globalMin).toFixed(1)}px) >= ${minRequiredSpan}px`
        );

        const avgSideDelta = sideSpeedAccum.map((sum, idx) => sum / sideCount[idx]);
        assert.ok(
            avgSideDelta[1] > avgSideDelta[3] * 1.4,
            `Right side flutter (${avgSideDelta[1].toFixed(2)}) moves faster than left side bass (${avgSideDelta[3].toFixed(2)})`
        );

        ctrl.destroy();
    }

    runSpectrumEqAtSize(400, 267, 64);
    runSpectrumEqAtSize(340, 227, 32);
});

test('portrait ambiance: 16 styles stay decoupled from audio while portrait transforms into animated cassette tape on playback', () => {
    const htmlPath = path.join(__dirname, '..', 'index.html');
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    assert.ok(htmlContent.includes('class="portrait-cassette"'), 'index.html includes .portrait-cassette');
    assert.ok(htmlContent.includes('data-portrait-cassette'), 'index.html includes data-portrait-cassette');
    assert.ok(htmlContent.includes('viewBox="0 0 600 400"'), 'Cassette SVG uses 3:2 viewBox matching portrait');
    assert.ok(htmlContent.includes('data-cassette-reel="left"'), 'Cassette SVG includes left reel');
    assert.ok(htmlContent.includes('data-cassette-reel="right"'), 'Cassette SVG includes right reel');
    assert.ok(htmlContent.includes('data-cassette-tape="left"'), 'Cassette SVG includes left tape pack');
    assert.ok(htmlContent.includes('data-cassette-tape="right"'), 'Cassette SVG includes right tape pack');
    assert.ok(htmlContent.includes('data-cassette-title'), 'Cassette SVG includes track title element');
    assert.match(htmlContent, /<text x="64" y="232"[^>]*>INDEX<\/text>/, 'Cassette INDEX label sits clear of reel housing');
    assert.match(htmlContent, /<text x="116" y="232" data-cassette-title\b/, 'Cassette track title sits clear of reel housing');
    assert.ok(htmlContent.includes('https://fonts.googleapis.com/css2?family=Caveat'), 'index.html loads Caveat handwritten font for cassette title');
    assert.match(htmlContent, /<text[^>]*data-cassette-title[^>]*font-family="'Caveat',[^"]*cursive"/, 'Cassette track title uses handwritten font stack');
    const labelClipMatch = htmlContent.match(/<g clip-path="url\(#cassette-label-clip\)">([\s\S]*?)<\/g>/);
    assert.ok(labelClipMatch, 'Cassette SVG includes label clip group');
    assert.strictEqual((labelClipMatch[1].match(/<line\b/g) || []).length, 1, 'Cassette INDEX section uses 1 horizontal divider for 2 rows');
    assert.ok(htmlContent.includes('.image-wrapper.is-cassette-playing .portrait-cassette'), 'CSS transitions cassette visibility');
    assert.ok(htmlContent.includes('.image-wrapper.is-cassette-playing .profile-image'), 'CSS fades portrait image when cassette is active');

    const expectedNewIds = [
        'spectrum-eq',
        'vinyl-grooves',
        'midi-roll',
        'beatgrid-cues',
        'phase-scope',
        'vu-meters',
        'dj-cue-pulses',
        'harmonic-staves',
    ];

    function runAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const attrs = {};
        let liveBandCalls = 0;
        let liveLevelCalls = 0;
        let playerState = {
            isPlaying: false,
            currentTime: 0,
            duration: 0,
            track: null,
        };

        const makeEl = (rect) => {
            const elAttrs = {};
            const classSet = new Set();
            return {
                style: {},
                textContent: '',
                classList: {
                    add(c) { classSet.add(c); },
                    remove(c) { classSet.delete(c); },
                    contains(c) { return classSet.has(c); },
                },
                setAttribute(k, v) {
                    elAttrs[k] = String(v);
                    if (rect && rect._isHost) attrs[k] = String(v);
                },
                getAttribute(k) { return elAttrs[k]; },
                addEventListener() {},
                removeEventListener() {},
                getBoundingClientRect: () => rect,
            };
        };

        const host = makeEl({ left: 0, top: 0, width: w, height: h, _isHost: true });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });
        const leftReel = makeEl();
        const rightReel = makeEl();
        const leftTape = makeEl();
        const rightTape = makeEl();
        const titleEl = makeEl();

        wrapper.querySelector = (sel) => {
            if (sel === '[data-cassette-reel="left"]') return leftReel;
            if (sel === '[data-cassette-reel="right"]') return rightReel;
            if (sel === '[data-cassette-tape="left"]') return leftTape;
            if (sel === '[data-cassette-tape="right"]') return rightTape;
            if (sel === '[data-cassette-title]') return titleEl;
            return null;
        };

        canvas.getContext = () => ({
            font: '',
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            lineCap: 'butt',
            textAlign: '',
            textBaseline: '',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() {},
            closePath() {},
            moveTo() {},
            lineTo() {},
            arc() {},
            arcTo() {},
            fill() {},
            stroke() {},
            fillText() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        });

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
            SitePlayer: {
                sampleLiveAudioBands: () => { liveBandCalls += 1; return null; },
                sampleLiveAudioLevel: () => { liveLevelCalls += 1; return null; },
                getState: () => playerState,
            },
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            Math: Object.create(Math, { random: { value: () => 0.5 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ids = winObj.PortraitAmbiance.STYLES.map((s) => s.id);
        for (const id of expectedNewIds) {
            assert.ok(ids.includes(id), `Includes new style ID: ${id}`);
        }

        const ctrl = winObj.PortraitAmbiance.init();
        assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), false, 'Starts without cassette class when paused');
        assert.strictEqual(host.getAttribute('data-portrait-cassette'), 'idle', 'Starts idle when SitePlayer is not playing');

        // Render all 16 styles idle
        for (let i = 0; i < 16; i++) {
            ctrl.setStyleIndex(i);
            ctrl.renderFrame(0.016);
        }

        // Activate live SitePlayer playback
        playerState = {
            isPlaying: true,
            currentTime: 42,
            duration: 100,
            track: {
                title: 'Move Like I Do',
                url: 'https://rohanvarshney.github.io/assets/audio/mashups/western/move-like-i-do.mp3',
            },
        };

        ctrl.renderFrame(0.05);
        const firstCassette = ctrl.getCassetteState();
        assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), true, 'Adds is-cassette-playing when music plays');
        assert.strictEqual(host.getAttribute('data-portrait-cassette'), 'playing', 'Sets data-portrait-cassette to playing');
        assert.strictEqual(titleEl.textContent, 'Move Like I Do', 'Writes active track title onto cassette label');
        assert.strictEqual(leftTape.getAttribute('r'), '88.9', 'Shrinks left tape spool based on 42% progress');
        assert.strictEqual(rightTape.getAttribute('r'), '83.1', 'Grows right tape spool based on 42% progress');

        const firstLeftTransform = leftReel.getAttribute('transform');
        const firstRightTransform = rightReel.getAttribute('transform');
        assert.ok(firstLeftTransform && firstLeftTransform.startsWith('rotate('), 'Rotates left cassette wheel');
        assert.ok(firstRightTransform && firstRightTransform.startsWith('rotate('), 'Rotates right cassette wheel');

        // Render another frame and confirm both wheels keep spinning
        ctrl.renderFrame(0.1);
        const secondCassette = ctrl.getCassetteState();
        assert.notStrictEqual(secondCassette.leftAngle, firstCassette.leftAngle, 'Left wheel angle advances while playing');
        assert.notStrictEqual(secondCassette.rightAngle, firstCassette.rightAngle, 'Right wheel angle advances while playing');
        assert.notStrictEqual(leftReel.getAttribute('transform'), firstLeftTransform, 'Left wheel transform updates');
        assert.notStrictEqual(rightReel.getAttribute('transform'), firstRightTransform, 'Right wheel transform updates');

        // Background ambiance remains decoupled from live audio sampling
        assert.strictEqual(liveBandCalls, 0, 'Backgrounds do not sample live audio bands');
        assert.strictEqual(liveLevelCalls, 0, 'Backgrounds do not sample live audio level');

        // Pause playback and confirm clean return to portrait + stationary wheels
        const pausedLeftAngle = secondCassette.leftAngle;
        const pausedRightAngle = secondCassette.rightAngle;
        playerState = { isPlaying: false, currentTime: 42, duration: 100, track: playerState.track };
        ctrl.renderFrame(0.05);
        assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), false, 'Removes is-cassette-playing when paused');
        assert.strictEqual(host.getAttribute('data-portrait-cassette'), 'idle', 'Returns data-portrait-cassette to idle when paused');
        assert.strictEqual(ctrl.getCassetteState().leftAngle, pausedLeftAngle, 'Left wheel stops spinning when paused');
        assert.strictEqual(ctrl.getCassetteState().rightAngle, pausedRightAngle, 'Right wheel stops spinning when paused');

        ctrl.destroy();
    }

    runAtSize(400, 267, 64);
    runAtSize(340, 227, 32);
});

test('portrait ambiance skips redundant DOM writes, pauses rAF when hidden/offscreen, and caps at 60fps', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    let cassetteAttrCalls = 0;
    let classAddCalls = 0;
    let classRemoveCalls = 0;
    let clearRectCalls = 0;
    let playerState = { isPlaying: false, currentTime: 0, duration: 0, track: null };

    const docListeners = {};
    let nextRafId = 10;
    let activeRafId = 0;
    let rafCallback = null;
    const cancelledRafIds = [];
    let ioCallback = null;
    let ioOptions = null;
    let ioObserved = null;
    let ioDisconnected = false;

    const makeEl = (rect) => {
        const elAttrs = {};
        const classSet = new Set();
        return {
            style: {},
            textContent: '',
            classList: {
                add(c) { classSet.add(c); if (c === 'is-cassette-playing') classAddCalls += 1; },
                remove(c) { classSet.delete(c); if (c === 'is-cassette-playing') classRemoveCalls += 1; },
                contains(c) { return classSet.has(c); },
            },
            setAttribute(k, v) {
                elAttrs[k] = String(v);
                if (k === 'data-portrait-cassette') cassetteAttrCalls += 1;
            },
            getAttribute(k) { return elAttrs[k]; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        };
    };

    const host = makeEl({ left: 0, top: 0, width: 400, height: 267 });
    const wrapper = makeEl({ left: 0, top: 0, width: 400, height: 267 });
    const canvas = makeEl({ left: -64, top: -64, width: 528, height: 395 });
    const image = makeEl({ left: 0, top: 0, width: 400, height: 267 });

    canvas.getContext = () => ({
        font: '',
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        lineCap: 'butt',
        textAlign: '',
        textBaseline: '',
        save() {},
        restore() {},
        setTransform() {},
        clearRect() { clearRectCalls += 1; },
        beginPath() {},
        closePath() {},
        moveTo() {},
        lineTo() {},
        arc() {},
        arcTo() {},
        fill() {},
        stroke() {},
        fillText() {},
        createLinearGradient() { return { addColorStop() {} }; },
        createRadialGradient() { return { addColorStop() {} }; },
    });

    host.querySelector = (sel) => {
        if (sel === '.image-wrapper') return wrapper;
        if (sel === '[data-ambiance-canvas]') return canvas;
        if (sel === '.profile-image') return image;
        return null;
    };

    class MockIntersectionObserver {
        constructor(cb, opts) {
            ioCallback = cb;
            ioOptions = opts;
        }
        observe(el) { ioObserved = el; }
        disconnect() { ioDisconnected = true; }
    }

    const winObj = {
        devicePixelRatio: 1,
        matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
        addEventListener() {},
        removeEventListener() {},
        IntersectionObserver: MockIntersectionObserver,
        requestAnimationFrame(cb) {
            activeRafId = nextRafId++;
            rafCallback = cb;
            return activeRafId;
        },
        cancelAnimationFrame(id) {
            cancelledRafIds.push(id);
            if (id === activeRafId) {
                activeRafId = 0;
                rafCallback = null;
            }
        },
        SitePlayer: {
            getState: () => playerState,
        },
    };
    winObj.window = winObj;

    const docObj = {
        readyState: 'complete',
        hidden: false,
        querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
        addEventListener(type, fn) { docListeners[type] = fn; },
        removeEventListener(type) { delete docListeners[type]; },
    };

    const sandbox = {
        window: winObj,
        document: docObj,
        Math: Object.create(Math, { random: { value: () => 0.1 } }),
    };

    vm.runInNewContext(jsContent, sandbox);
    const ctrl = winObj.PortraitAmbiance.init();

    // 1. Redundant idle DOM writes are skipped
    const initialAttrCalls = cassetteAttrCalls;
    const initialRemoveCalls = classRemoveCalls;
    for (let i = 0; i < 10; i++) {
        ctrl.renderFrame(0.016);
    }
    assert.strictEqual(cassetteAttrCalls, initialAttrCalls, 'Skips redundant data-portrait-cassette writes across idle frames');
    assert.strictEqual(classRemoveCalls, initialRemoveCalls, 'Skips redundant classList.remove writes across idle frames');

    playerState = { isPlaying: true, currentTime: 10, duration: 100, track: { title: 'Test' } };
    ctrl.renderFrame(0.016);
    assert.strictEqual(cassetteAttrCalls, initialAttrCalls + 1, 'Updates data-portrait-cassette on transition to playing');
    assert.strictEqual(classAddCalls, 1, 'Adds is-cassette-playing on transition to playing');
    ctrl.renderFrame(0.016);
    assert.strictEqual(cassetteAttrCalls, initialAttrCalls + 1, 'Skips redundant writes while playing continues');

    // 2. 60fps cap skips 120Hz sub-15ms frames
    clearRectCalls = 0;
    assert.ok(typeof rafCallback === 'function', 'Schedules rAF loop on init');
    rafCallback(1000);
    assert.strictEqual(clearRectCalls, 1, 'Renders first tick frame');
    rafCallback(1008);
    assert.strictEqual(clearRectCalls, 1, 'Skips 8ms (120Hz) sub-threshold tick without dropping rAF');
    assert.ok(activeRafId > 0, 'Keeps rAF scheduled after skipped 120Hz tick');
    rafCallback(1017);
    assert.strictEqual(clearRectCalls, 2, 'Renders once >= 15ms has elapsed');

    // 3. visibilitychange cancels and resumes rAF
    const rafBeforeHide = activeRafId;
    docObj.hidden = true;
    docListeners.visibilitychange();
    assert.ok(cancelledRafIds.includes(rafBeforeHide), 'Cancels rAF when document becomes hidden');
    assert.strictEqual(activeRafId, 0, 'Leaves no active rAF while hidden');

    docObj.hidden = false;
    docListeners.visibilitychange();
    assert.ok(activeRafId > 0, 'Resumes rAF when document becomes visible');

    // 4. IntersectionObserver with rootMargin 120px pauses off-screen and resumes on re-entry
    assert.strictEqual(ioObserved, host, 'Observes portrait host with IntersectionObserver');
    assert.strictEqual(ioOptions && ioOptions.rootMargin, '120px', 'Uses 120px rootMargin preload buffer');

    const rafBeforeOffscreen = activeRafId;
    ioCallback([{ isIntersecting: false }]);
    assert.ok(cancelledRafIds.includes(rafBeforeOffscreen), 'Cancels rAF when portrait scrolls off-screen');
    assert.strictEqual(activeRafId, 0, 'Leaves no active rAF while off-screen');

    playerState = { isPlaying: false, currentTime: 10, duration: 100, track: { title: 'Test' } };
    ioCallback([{ isIntersecting: true }]);
    assert.ok(activeRafId > 0, 'Resumes rAF when portrait re-enters view');
    assert.strictEqual(host.getAttribute('data-portrait-cassette'), 'idle', 'Syncs cassette state upon re-entering view');

    ctrl.destroy();
    assert.strictEqual(ioDisconnected, true, 'Disconnects IntersectionObserver on destroy');
});

test('SitePlayer.sampleLiveAudioBands returns multi-band energy when playing and null when paused', async () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');

    function makeNode(tagName, attrs = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        return {
            tagName: tagName.toUpperCase(),
            id: attrMap.id || '',
            style: {},
            hidden: false,
            disabled: false,
            textContent: '',
            children: [],
            childNodes: [],
            className: attrMap.class || '',
            classList: {
                add() {},
                remove() {},
                toggle() { return false; },
                contains() { return false; },
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            querySelector() { return null; },
            querySelectorAll() { return []; },
        };
    }

    class MockAudio {
        constructor() {
            this.src = '';
            this.preload = '';
            this.loop = false;
            this.paused = true;
            this.ended = false;
            this.currentTime = 30;
            this.duration = 120;
            this._listeners = {};
        }
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) { (this._listeners[type] || []).forEach((fn) => fn()); }
        play() {
            this.paused = false;
            this.ended = false;
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
            this.emit('pause');
        }
    }

    const body = makeNode('body');
    const head = makeNode('head');
    const sandbox = {
        window: null,
        document: {
            readyState: 'complete',
            title: 'Home | Rohan Varshney',
            body,
            head,
            createElement: (tag) => makeNode(tag),
            querySelector: () => null,
            querySelectorAll: () => [],
            getElementById: () => null,
            addEventListener() {},
        },
        navigator: {},
        location: new URL('https://rohanvarshney.github.io/production/'),
        history: { replaceState() {}, pushState() {} },
        Audio: MockAudio,
        URL,
        Set,
        Promise,
        setTimeout,
        clearTimeout,
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(sitePlayerJs, sandbox);

    assert.strictEqual(sandbox.SitePlayer.sampleLiveAudioBands(24, 1.0), null, 'Returns null when idle');

    await sandbox.SitePlayer.playFromPage({
        track: {
            url: 'https://rohanvarshney.github.io/assets/audio/mashups/western/move-like-i-do.mp3',
            title: 'Move Like I Do',
            peaks: '30,50,70,90,60,40',
        },
        queue: [],
        source: { pagePath: '/production/', pageLabel: 'Production', analyticsCategory: 'production' },
    });

    const bandsRes = sandbox.SitePlayer.sampleLiveAudioBands(24, 1.25);
    assert.ok(bandsRes, 'Returns band data while playing');
    assert.strictEqual(bandsRes.bands.length, 24, 'Returns requested 24 frequency bands');
    assert.ok(bandsRes.level >= 0.1 && bandsRes.level <= 1, `Normalized level in [0.1, 1] (got ${bandsRes.level})`);
    assert.ok(bandsRes.bass > 0 && bandsRes.mid > 0 && bandsRes.treble > 0, 'Populates bass, mid, and treble energies');
    assert.ok(bandsRes.bands.every((v) => v >= 0 && v <= 1), 'All band values are normalized in [0, 1]');
    assert.strictEqual(bandsRes.progress, 0.25, 'Computes playback progress from currentTime / duration');

    sandbox.SitePlayer.pause();
    assert.strictEqual(sandbox.SitePlayer.sampleLiveAudioBands(24, 1.5), null, 'Returns null again when paused');
});

test('index.html responsive layout, sticky portrait, and mobile spacing rules', () => {
    const htmlPath = path.join(__dirname, '..', 'index.html');
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');

    const styleMatch = htmlContent.match(/<style>([\s\S]*?)<\/style>/);
    assert.ok(styleMatch, 'index.html has inline <style> block');
    const css = styleMatch[1];

    // Sticky portrait stage on desktop and static reset on stacked mobile/tablet
    assert.match(css, /\.portrait-stage\s*\{[^}]*position:\s*sticky;/, '.portrait-stage uses position: sticky on desktop');
    assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.portrait-stage\s*\{[^}]*position:\s*static;/, '.portrait-stage resets to position: static at <= 820px');

    // Container omits min-height: 80vh and aligns max-width to 1120px
    const containerMatch = css.match(/\.container\s*\{([^}]*)\}/);
    assert.ok(containerMatch, 'Found .container rule');
    assert.ok(containerMatch[1].includes('max-width: 1120px;'), '.container aligns max-width to 1120px');
    assert.ok(!containerMatch[1].includes('min-height: 80vh'), '.container omits min-height: 80vh');

    // Columns use min-width: 0 on desktop and clean stacked reset at <= 820px
    assert.match(css, /\.left-column\s*\{[^}]*min-width:\s*0;/, '.left-column sets min-width: 0');
    assert.match(css, /\.right-column\s*\{[^}]*min-width:\s*0;/, '.right-column sets min-width: 0');
    assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.left-column\s*\{[^}]*flex:\s*none;/, '.left-column resets flex: none at <= 820px');
    assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.right-column\s*\{[^}]*flex:\s*none;[^}]*padding:\s*0;/, '.right-column resets flex: none and padding: 0 at <= 820px');

    // Switcher menu overlays cleanly and scrolls within viewport
    assert.match(css, /\.nav-switcher-menu\s*\{[^}]*position:\s*absolute;[^}]*overflow-y:\s*auto;/, '.nav-switcher-menu uses position: absolute and overflow-y: auto');

    // Media queries appear in descending order: 1024px -> 820px -> 560px
    const idx1024 = css.indexOf('@media (max-width: 1024px)');
    const idx820 = css.indexOf('@media (max-width: 820px)');
    const idx560 = css.indexOf('@media (max-width: 560px)');
    assert.ok(idx1024 !== -1 && idx820 !== -1 && idx560 !== -1, 'All three responsive breakpoints exist');
    assert.ok(idx1024 < idx820 && idx820 < idx560, 'Media queries appear in descending order: 1024px -> 820px -> 560px');

    // Consistent 4px section heading-to-tagline gap & readable typography hierarchy
    assert.match(css, /body\s*\{[^}]*font-family:\s*ui-monospace,[^;]*'Courier New'/, 'body uses ui-monospace ahead of Courier New');
    assert.match(css, /\.social-section-title\s*\{[^}]*font-family:\s*-apple-system,/, '.social-section-title uses system sans-serif stack');
    assert.match(css, /\.social-section-title\s*\{[^}]*font-size:\s*0\.99rem;[^}]*color:\s*#111;[^}]*margin-bottom:\s*4px;[^}]*font-weight:\s*700;/, '.social-section-title uses high-contrast #111, 0.99rem, 700 weight, and 4px bottom margin');
    assert.match(css, /\.social-section-head \.social-section-title\s*\{\s*margin-bottom:\s*0;\s*\}/, '.social-section-head .social-section-title resets bottom margin to 0');
    assert.match(css, /\.social-section-tagline\s*\{[^}]*color:\s*#3d3d3d;/, '.social-section-tagline uses #3d3d3d so section titles lead visually');
    assert.match(css, /\.link-pill\s*\{[^}]*font-family:\s*-apple-system,[^}]*font-size:\s*0\.86rem;/, '.link-pill uses system sans-serif and 0.86rem font size');

    // Mobile/tablet divider top margin clears .ambiance-canvas bottom extension
    assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.divider\s*\{[^}]*margin:\s*36px 0 24px;/, '.divider clears 36px ambiance canvas at <= 820px');
    assert.match(css, /@media \(max-width: 560px\)[\s\S]*?\.divider\s*\{[^}]*margin:\s*32px 0 20px;/, '.divider clears 32px ambiance canvas at <= 560px');

    // Hero identity clears .ambiance-canvas top extension and preserves horizontal ambiance clearance on mobile
    assert.match(css, /\.hero-identity\s*\{[^}]*max-width:\s*400px;[^}]*margin-bottom:\s*84px;/, '.hero-identity aligns to 400px and clears 64px ambiance canvas on desktop');
    assert.match(css, /@media \(max-width: 1024px\)[\s\S]*?\.hero-identity\s*\{[^}]*margin-bottom:\s*68px;/, '.hero-identity clears 48px ambiance canvas at <= 1024px');
    assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.hero-identity\s*\{[^}]*max-width:\s*none;[^}]*margin-bottom:\s*56px;/, '.hero-identity resets max-width and clears 36px ambiance canvas at <= 820px');
    assert.match(css, /@media \(max-width: 820px\)[\s\S]*?\.portrait-stage\s*\{[^}]*padding:\s*0 20px;/, '.portrait-stage preserves 20px horizontal padding at <= 820px');
    assert.match(css, /@media \(max-width: 560px\)[\s\S]*?\.hero-identity\s*\{[^}]*margin-bottom:\s*50px;/, '.hero-identity clears 32px ambiance canvas at <= 560px');
    assert.match(css, /@media \(max-width: 560px\)[\s\S]*?\.portrait-stage\s*\{[^}]*padding:\s*0 16px;/, '.portrait-stage preserves 16px horizontal padding at <= 560px');
});


test('all 4 HTML pages load persistent-player.css and deferred site-player.js with 0 eager audio tags', () => {
    const pages = [
        { file: path.join(__dirname, '..', 'index.html'), prefix: './' },
        { file: path.join(__dirname, '..', 'production', 'index.html'), prefix: '../' },
        { file: path.join(__dirname, '..', 'raas', 'index.html'), prefix: '../' },
        { file: path.join(__dirname, '..', 'dj', 'index.html'), prefix: '../' },
    ];

    for (const page of pages) {
        const html = fs.readFileSync(page.file, 'utf8');
        assert.ok(
            html.includes(`href="${page.prefix}assets/css/persistent-player.css"`),
            `${page.file} loads persistent-player.css`
        );
        assert.ok(
            html.includes(`<script src="${page.prefix}assets/js/site-player.js" defer></script>`),
            `${page.file} defers site-player.js`
        );
        assert.ok(!/<audio\b/i.test(html), `${page.file} has 0 eager <audio> tags`);
    }
});

test('assets/css/persistent-player.css hides source badge and runtime on mobile and allows 2-line track title', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'persistent-player.css'), 'utf8');
    const mobileIdx = css.indexOf('@media (max-width: 560px)');
    assert.ok(mobileIdx !== -1, 'Has @media (max-width: 560px) block');

    const desktopCss = css.slice(0, mobileIdx);
    const mobileCss = css.slice(mobileIdx);

    assert.doesNotMatch(desktopCss, /\.site-player-source[^{]*\{[^}]*display:\s*none;/, 'Keeps .site-player-source visible on desktop');
    assert.doesNotMatch(desktopCss, /\.site-player-time[^{]*\{[^}]*display:\s*none;/, 'Keeps .site-player-time visible on desktop');

    assert.match(
        mobileCss,
        /\.site-player-source,\s*\.site-player-time\s*\{\s*display:\s*none;\s*\}/,
        'Hides .site-player-source and .site-player-time on <= 560px mobile viewports'
    );
    assert.match(
        mobileCss,
        /\.site-player-title\s*\{[^}]*white-space:\s*normal;[^}]*-webkit-line-clamp:\s*2;/,
        'Allows .site-player-title to wrap up to 2 lines on mobile'
    );
    assert.match(
        css,
        /\.site-player-progress::before\s*\{[^}]*top:\s*-16px;[^}]*bottom:\s*-4px;/,
        'Adds overhanging touch hit-zone ::before on .site-player-progress'
    );
    assert.match(
        css,
        /@media \(pointer:\s*coarse\),\s*\(max-width:\s*720px\)[\s\S]*?\.site-player-progress::before\s*\{[^}]*top:\s*-22px;[^}]*bottom:\s*-4px;/,
        'Expands overhanging touch hit-zone on coarse/mobile viewports'
    );
    assert.match(
        css,
        /@media \(pointer:\s*coarse\),\s*\(max-width:\s*720px\)[\s\S]*?\.site-player-progress-fill::after\s*\{[^}]*transform:\s*translateY\(-50%\)\s*scale\(1\);/,
        'Keeps scrub thumb always visible on touch devices'
    );
    assert.match(
        css,
        /\.site-player-progress\.is-scrubbing\s+\.site-player-progress-fill::after\s*\{[^}]*scale\(1\.35\)/,
        'Enlarges scrub thumb while actively scrubbing'
    );
});

test('assets/js/site-player.js SitePlayer lazy-loads audio, stays visible when paused, dismisses on ×, steps queue, and scrubs', () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');

    function makeClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(...cls) { cls.forEach((c) => set.add(c)); },
            remove(...cls) { cls.forEach((c) => set.delete(c)); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls);
                else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function makeNode(tag, attrs = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        const node = {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            children: [],
            childNodes: [],
            attributes: [],
            style: {},
            hidden: false,
            disabled: false,
            parentNode: null,
            classList: makeClassList((attrs.class || '').split(/\s+/).filter(Boolean)),
            _text: '',
            get textContent() { return this._text; },
            set textContent(v) {
                this._text = String(v);
                if (v === '') {
                    this.children = [];
                    this.childNodes = [];
                }
            },
            set innerHTML(html) {
                this._innerHTML = html;
                // Build expected mini-player controls for querySelector lookups
                this._byAttr = {
                    '[data-sp-progress]': makeNode('div', { 'data-sp-progress': '', role: 'slider' }),
                    '[data-sp-progress-fill]': makeNode('div', { 'data-sp-progress-fill': '' }),
                    '[data-sp-prev]': makeNode('button', { 'data-sp-prev': '' }),
                    '[data-sp-play]': (() => {
                        const btn = makeNode('button', { 'data-sp-play': '' });
                        btn.appendChild(makeNode('i', { class: 'fa fa-play' }));
                        return btn;
                    })(),
                    '[data-sp-next]': makeNode('button', { 'data-sp-next': '' }),
                    '[data-sp-cover]': makeNode('div', { 'data-sp-cover': '' }),
                    '[data-sp-title]': makeNode('span', { 'data-sp-title': '' }),
                    '[data-sp-source]': makeNode('a', { 'data-sp-source': '', href: '/' }),
                    '[data-sp-meta]': makeNode('div', { 'data-sp-meta': '' }),
                    '[data-sp-time]': makeNode('span', { 'data-sp-time': '' }),
                    '[data-sp-close]': makeNode('button', { 'data-sp-close': '' }),
                };
                this._modeButtons = [
                    makeNode('button', { 'data-sp-mode': 'loop', 'aria-pressed': 'false' }),
                    makeNode('button', { 'data-sp-mode': 'continue', 'aria-pressed': 'true' }),
                ];
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) {
                attrMap[k] = String(v);
                if (k === 'id') this.id = String(v);
            },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            trigger(type, ev = {}) {
                (listeners[type] || []).forEach((fn) => fn(ev));
            },
            getBoundingClientRect() { return { left: 0, width: 200 }; },
            querySelector(sel) {
                if (this._byAttr && this._byAttr[sel]) return this._byAttr[sel];
                if (sel === 'i') return this.children.find((c) => c.tagName === 'I') || null;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === '[data-sp-mode]') return this._modeButtons || [];
                return [];
            },
        };
        return node;
    }

    const audioInstances = [];
    class MockAudio {
        constructor() {
            this.src = '';
            this.preload = '';
            this.loop = false;
            this.paused = true;
            this.ended = false;
            this.currentTime = 0;
            this.duration = 120;
            this.playbackRate = 1;
            this._listeners = {};
            audioInstances.push(this);
        }
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) {
            (this._listeners[type] || []).forEach((fn) => fn());
        }
        play() {
            this.paused = false;
            this.ended = false;
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
            this.emit('pause');
        }
    }

    const trackedEvents = [];
    const mediaSession = {
        metadata: null,
        playbackState: 'none',
        _handlers: {},
        setActionHandler(action, fn) { this._handlers[action] = fn; },
        setPositionState() {},
    };

    const body = makeNode('body');
    const head = makeNode('head');
    const mockDoc = {
        readyState: 'loading',
        title: 'ROVA Production | Rohan Varshney',
        body,
        head,
        documentElement: { style: {} },
        createElement: (tag) => makeNode(tag),
        getElementById: (id) => body.children.find((c) => c.id === id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {},
    };

    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0', mediaSession },
        Audio: MockAudio,
        MediaMetadata: function (data) { Object.assign(this, data); },
        URL,
        setTimeout,
        clearTimeout,
        trackAnalyticsEvent: (name, params) => trackedEvents.push({ name, params }),
        bindAnalyticsLinks: () => {},
    };
    sandbox.window = sandbox;

    vm.runInNewContext(sitePlayerJs, sandbox);
    const SitePlayer = sandbox.SitePlayer;

    assert.strictEqual(audioInstances.length, 0, 'Creates 0 Audio instances before play');
    assert.strictEqual(SitePlayer.isActive(), false, 'Initially inactive');

    const queue = [
        {
            url: 'https://example.com/assets/audio/track-1.mp3',
            trackFile: 'track-1.mp3',
            title: 'Track One',
            meta: 'Mashup · 2:00',
            durationLabel: '2:00',
            coverText: 'MASHUP',
            peaks: '20,60,90',
            seed: '11',
            isFeatured: true,
        },
        {
            url: 'https://example.com/assets/audio/track-2.mp3',
            trackFile: 'track-2.mp3',
            title: 'Track Two',
            meta: 'Mashup · 3:00',
            durationLabel: '3:00',
            coverText: 'MASHUP',
            peaks: '30,80,40',
            seed: '22',
            isFeatured: false,
        },
    ];

    const prodSource = {
        pagePath: '/production/',
        pageLabel: 'Production',
        sectionHash: '#releases',
        analyticsCategory: 'production',
        playEventName: 'production_audio_play',
        audioEventPrefix: 'production_audio',
        album: 'ROVA Production',
    };

    SitePlayer.playFromPage({
        source: prodSource,
        track: queue[0],
        queue,
        queueIndex: 0,
        playbackMode: 'continue',
        playSource: 'main_player',
    });

    assert.strictEqual(audioInstances.length, 1, 'Lazily creates 1 Audio instance on play');
    assert.strictEqual(SitePlayer.isActive(), true, 'Becomes active on play');
    assert.strictEqual(SitePlayer.isPlaying(), true, 'Is playing');
    assert.ok(body.classList.contains('has-site-player'), 'Adds has-site-player to body');
    const bar = mockDoc.getElementById('site-player-bar');
    assert.ok(bar && bar.hidden === false, 'Mini-player bar is visible');
    assert.strictEqual(mockDoc.title, '\u25B6 Track One | ROVA', 'Updates document.title while playing');

    // Pause -> bar stays visible!
    SitePlayer.pause('mini_player');
    assert.strictEqual(SitePlayer.isPlaying(), false, 'Paused');
    assert.strictEqual(SitePlayer.isActive(), true, 'Remains active when paused');
    assert.strictEqual(bar.hidden, false, 'Mini-player stays visible when paused');
    assert.ok(body.classList.contains('has-site-player'), 'Body keeps has-site-player when paused');
    assert.strictEqual(mockDoc.title, 'ROVA Production | Rohan Varshney', 'Restores document.title on pause');

    // Simulate navigating to Home (no inline page player attached) and pressing Next on mini-player
    SitePlayer.setBaseTitle('Rohan Varshney — Home');
    bar.querySelector('[data-sp-next]').trigger('click');
    assert.strictEqual(SitePlayer.getState().track.title, 'Track Two', 'Steps to next track in snapshotted queue');
    assert.strictEqual(SitePlayer.isPlaying(), true, 'Resumes playback on next track');

    // Scrubbing via progress bar click and keyboard
    bar.querySelector('[data-sp-progress]').trigger('click', { clientX: 100 });
    assert.strictEqual(audioInstances[0].currentTime, 60, 'Click scrub sets currentTime to 50% (60s)');
    bar.querySelector('[data-sp-progress]').trigger('keydown', { key: 'ArrowRight', preventDefault() {} });
    assert.strictEqual(audioInstances[0].currentTime, 65, 'ArrowRight seeks forward 5s');
    bar.querySelector('[data-sp-progress]').trigger('keydown', { key: 'Home', preventDefault() {} });
    assert.strictEqual(audioInstances[0].currentTime, 0, 'Home seeks to 0s');

    // Re-attaching a page player on /raas/ (different page) leaves /raas/ untouched,
    // while attaching on /production/ (same source page) hydrates immediately.
    let raasSynced = null;
    SitePlayer.attachPagePlayer({
        pagePath: '/raas/',
        syncFromState: (st) => { raasSynced = st; },
    });
    assert.strictEqual(raasSynced, null, 'Does not push Production state to Raas page on attach');

    let prodSynced = null;
    SitePlayer.attachPagePlayer({
        pagePath: '/production/',
        syncFromState: (st) => { prodSynced = st; },
    });
    assert.ok(prodSynced && prodSynced.track.title === 'Track Two', 'Hydrates matching page player on attach');

    // Dismissing with × stops playback, hides bar, restores Home base title, resets MediaSession
    bar.querySelector('[data-sp-close]').trigger('click');
    assert.strictEqual(SitePlayer.isActive(), false, 'Deactivates on × dismiss');
    assert.strictEqual(SitePlayer.isPlaying(), false, 'Stops playback on × dismiss');
    assert.strictEqual(bar.hidden, true, 'Hides mini-player bar on × dismiss');
    assert.ok(!body.classList.contains('has-site-player'), 'Removes has-site-player class on × dismiss');
    assert.strictEqual(mockDoc.title, 'Rohan Varshney — Home', 'Restores current page baseDocTitle on dismiss');
    assert.strictEqual(mediaSession.playbackState, 'none', 'Resets MediaSession playbackState to none');
    assert.ok(trackedEvents.some((e) => e.name === 'persistent_player_dismiss'), 'Tracks persistent_player_dismiss');
});

test('assets/js/site-player.js SiteRouter intercepts internal links, preserves audio, runs cleanups, and tracks page_view', async () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');

    const pushStateCalls = [];
    const gtagCalls = [];
    let cleanupCount = 0;
    let portfolioUnmounts = 0;
    let portfolioMounts = 0;
    let ambianceDestroys = 0;
    let ambianceInits = 0;
    let analyticsBinds = 0;

    function makeSimpleEl(tag, attrs = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        return {
            tagName: tag.toUpperCase(),
            attributes: Object.keys(attrMap).map((name) => ({ name, value: attrMap[name] })),
            children: [],
            childNodes: [],
            style: {},
            classList: {
                _set: new Set((attrs.class || '').split(/\s+/).filter(Boolean)),
                add(c) { this._set.add(c); },
                remove(c) { this._set.delete(c); },
                contains(c) { return this._set.has(c); },
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            insertBefore(child, ref) {
                child.parentNode = this;
                const idx = this.children.indexOf(ref);
                if (idx === -1) this.children.push(child);
                else this.children.splice(idx, 0, child);
                this.childNodes = this.children;
                return child;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
                if (type === 'load') fn();
            },
            querySelectorAll() { return []; },
        };
    }

    const head = makeSimpleEl('head');
    const body = makeSimpleEl('body', { 'data-contact-email': 'rohanvar@gmail.com' });
    const playerBar = makeSimpleEl('aside', { id: 'site-player-bar', 'data-site-player-root': 'true' });
    body.appendChild(playerBar);
    const oldContent = makeSimpleEl('main');
    body.appendChild(oldContent);

    const mockDoc = {
        readyState: 'loading',
        title: 'Production | ROVA',
        head,
        body,
        documentElement: { style: { scrollBehavior: 'smooth' } },
        createElement: (tag) => makeSimpleEl(tag),
        importNode: (node) => node,
        getElementById: (id) => (id === 'site-player-bar' ? playerBar : null),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {},
    };

    const nextBody = makeSimpleEl('body');
    nextBody.appendChild(makeSimpleEl('main', { id: 'home-main' }));
    const nextDoc = {
        title: 'Rohan Varshney — Home',
        head: {
            querySelectorAll: () => [],
        },
        body: nextBody,
        querySelector: (sel) => {
            if (sel === 'meta[http-equiv="refresh"]') return null;
            return null;
        },
        querySelectorAll: (sel) => {
            if (sel === 'script[src]') {
                return [
                    makeSimpleEl('script', { src: './assets/js/portrait-ambiance.js' }),
                ];
            }
            return [];
        },
    };

    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0' },
        location: new URL('https://rohanvarshney.github.io/production/'),
        history: {
            pushState(st, title, url) {
                pushStateCalls.push({ st, title, url });
                sandbox.location = new URL(url, 'https://rohanvarshney.github.io/');
            },
        },
        fetch: async () => ({
            ok: true,
            headers: { get: () => 'text/html; charset=utf-8' },
            text: async () => '<html></html>',
        }),
        DOMParser: class {
            parseFromString() { return nextDoc; }
        },
        URL,
        setTimeout,
        clearTimeout,
        scrollTo: () => {},
        gtag: (cmd, name, params) => gtagCalls.push({ cmd, name, params }),
        bindAnalyticsLinks: () => { analyticsBinds += 1; },
        PortfolioPage: {
            mount: () => { portfolioMounts += 1; },
            unmount: () => { portfolioUnmounts += 1; },
        },
        PortraitAmbiance: {
            init: () => { ambianceInits += 1; },
            destroy: () => { ambianceDestroys += 1; },
        },
    };
    sandbox.window = sandbox;

    vm.runInNewContext(sitePlayerJs, sandbox);
    const SiteRouter = sandbox.SiteRouter;

    // Click interception checks
    const makeAnchor = (href, attrs = {}) => ({
        href: new URL(href, 'https://rohanvarshney.github.io/production/').href,
        getAttribute: (k) => (k === 'href' ? href : (attrs[k] || null)),
        hasAttribute: (k) => Object.prototype.hasOwnProperty.call(attrs, k),
    });

    assert.strictEqual(
        SiteRouter.shouldInterceptClick({ button: 0 }, makeAnchor('../')),
        true,
        'Intercepts internal relative navigation to /'
    );
    assert.strictEqual(
        SiteRouter.shouldInterceptClick({ button: 0 }, makeAnchor('../raas/')),
        true,
        'Intercepts internal navigation to /raas/'
    );
    assert.strictEqual(
        SiteRouter.shouldInterceptClick({ button: 0 }, makeAnchor('#releases')),
        false,
        'Does not intercept same-page hash link'
    );
    assert.strictEqual(
        SiteRouter.shouldInterceptClick({ button: 0 }, makeAnchor('../resume.pdf')),
        false,
        'Does not intercept PDF download'
    );
    assert.strictEqual(
        SiteRouter.shouldInterceptClick({ button: 0 }, makeAnchor('https://open.spotify.com/artist/123')),
        false,
        'Does not intercept external origin'
    );
    assert.strictEqual(
        SiteRouter.shouldInterceptClick({ button: 0, metaKey: true }, makeAnchor('../dj/')),
        false,
        'Does not intercept cmd/meta-click'
    );
    assert.strictEqual(
        SiteRouter.shouldInterceptClick({ button: 0 }, makeAnchor('../dj/', { target: '_blank' })),
        false,
        'Does not intercept target="_blank"'
    );

    // Register a page cleanup hook and execute soft navigation
    sandbox.__registerPageCleanup(() => { cleanupCount += 1; });

    await SiteRouter.navigate('https://rohanvarshney.github.io/', { pushState: true });

    assert.strictEqual(pushStateCalls.length, 1, 'Pushes history state');
    assert.strictEqual(pushStateCalls[0].url, 'https://rohanvarshney.github.io/', 'Updates URL to Home');
    assert.strictEqual(cleanupCount, 1, 'Runs registered page cleanup');
    assert.strictEqual(portfolioUnmounts, 1, 'Unmounts previous PortfolioPage');
    assert.strictEqual(ambianceDestroys, 1, 'Destroys previous PortraitAmbiance');
    assert.strictEqual(ambianceInits, 1, 'Initializes PortraitAmbiance on Home');
    assert.strictEqual(portfolioMounts, 0, 'Does not mount PortfolioPage when Home omits portfolio.js');
    assert.strictEqual(analyticsBinds, 1, 'Re-binds analytics links');
    assert.ok(body.children.includes(playerBar), 'Preserves #site-player-bar across soft navigation');
    assert.ok(!body.children.includes(oldContent), 'Removes old page DOM');
    assert.strictEqual(mockDoc.title, 'Rohan Varshney — Home', 'Updates document.title');
    assert.strictEqual(gtagCalls.length, 1, 'Sends GA4 page_view');
    assert.strictEqual(gtagCalls[0].name, 'page_view', 'Event name is page_view');
});

test('assets/js/site-player.js SiteRouter syncHeadMeta updates og:* and twitter:* tags on soft navigation', async () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');

    function makeMetaEl(tag, attrs = {}) {
        const attrMap = { ...attrs };
        return {
            tagName: tag.toUpperCase(),
            attributes: Object.keys(attrMap).map((name) => ({ name, value: attrMap[name] })),
            children: [],
            childNodes: [],
            style: {},
            parentNode: null,
            classList: {
                _set: new Set(),
                add(c) { this._set.add(c); },
                remove(c) { this._set.delete(c); },
                contains(c) { return this._set.has(c); },
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            insertBefore(child, ref) {
                child.parentNode = this;
                const idx = this.children.indexOf(ref);
                if (idx === -1) this.children.push(child);
                else this.children.splice(idx, 0, child);
                this.childNodes = this.children;
                return child;
            },
            addEventListener() {},
            querySelectorAll(sel) {
                if (sel === 'meta[property^="og:"], meta[name^="twitter:"]') {
                    return this.children.filter((c) => {
                        if (c.tagName !== 'META') return false;
                        const prop = c.getAttribute('property') || '';
                        const name = c.getAttribute('name') || '';
                        return prop.startsWith('og:') || name.startsWith('twitter:');
                    });
                }
                return [];
            },
        };
    }

    const head = makeMetaEl('head');
    const curDesc = makeMetaEl('meta', { name: 'description', content: 'Home description' });
    const curCanon = makeMetaEl('link', { rel: 'canonical', href: 'https://rohanvarshney.github.io/' });
    const curOgTitle = makeMetaEl('meta', { property: 'og:title', content: 'Rohan Varshney — Senior Software Engineer at Lyft | ROVA' });
    const curOgUrl = makeMetaEl('meta', { property: 'og:url', content: 'https://rohanvarshney.github.io/' });
    const curOgImage = makeMetaEl('meta', { property: 'og:image', content: 'https://rohanvarshney.github.io/assets/img/og-home.jpg' });
    const curTwitterImage = makeMetaEl('meta', { name: 'twitter:image', content: 'https://rohanvarshney.github.io/assets/img/og-home.jpg' });
    const staleOgVideo = makeMetaEl('meta', { property: 'og:video', content: 'https://rohanvarshney.github.io/stale.mp4' });
    [curDesc, curCanon, curOgTitle, curOgUrl, curOgImage, curTwitterImage, staleOgVideo].forEach((el) => head.appendChild(el));

    const body = makeMetaEl('body');
    const playerBar = makeMetaEl('aside', { id: 'site-player-bar', 'data-site-player-root': 'true' });
    body.appendChild(playerBar);

    const mockDoc = {
        readyState: 'loading',
        title: 'Rohan Varshney — Senior Software Engineer at Lyft | ROVA',
        head,
        body,
        documentElement: { style: { scrollBehavior: 'smooth' } },
        createElement: (tag) => makeMetaEl(tag),
        importNode: (node) => node,
        getElementById: (id) => (id === 'site-player-bar' ? playerBar : null),
        querySelector: (sel) => {
            if (sel === 'meta[name="description"]') return curDesc;
            if (sel === 'link[rel="canonical"]') return curCanon;
            return null;
        },
        querySelectorAll: () => [],
        addEventListener: () => {},
    };

    const nextHead = makeMetaEl('head');
    const nextDesc = makeMetaEl('meta', { name: 'description', content: 'Raas & Garba mixing portfolio' });
    const nextCanon = makeMetaEl('link', { rel: 'canonical', href: 'https://rohanvarshney.github.io/raas/' });
    const nextOgTitle = makeMetaEl('meta', { property: 'og:title', content: 'Raas All Stars XII - XV | Rohan Varshney (ROVA)' });
    const nextOgUrl = makeMetaEl('meta', { property: 'og:url', content: 'https://rohanvarshney.github.io/raas/' });
    const nextOgImage = makeMetaEl('meta', { property: 'og:image', content: 'https://rohanvarshney.github.io/assets/img/og-raas.jpg' });
    const nextOgImageAlt = makeMetaEl('meta', { property: 'og:image:alt', content: 'Raas All Stars XII - XV mixing archive' });
    const nextTwitterImage = makeMetaEl('meta', { name: 'twitter:image', content: 'https://rohanvarshney.github.io/assets/img/og-raas.jpg' });
    [nextDesc, nextCanon, nextOgTitle, nextOgUrl, nextOgImage, nextOgImageAlt, nextTwitterImage].forEach((el) => nextHead.appendChild(el));

    const nextBody = makeMetaEl('body');
    nextBody.appendChild(makeMetaEl('main', { id: 'raas-main' }));

    const nextDoc = {
        title: 'Raas All Stars XII - XV | Rohan Varshney',
        head: nextHead,
        body: nextBody,
        querySelector: (sel) => {
            if (sel === 'meta[name="description"]') return nextDesc;
            if (sel === 'link[rel="canonical"]') return nextCanon;
            return null;
        },
        querySelectorAll: () => [],
    };

    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0' },
        location: new URL('https://rohanvarshney.github.io/'),
        history: {
            pushState(st, title, url) {
                sandbox.location = new URL(url, 'https://rohanvarshney.github.io/');
            },
        },
        fetch: async () => ({
            ok: true,
            headers: { get: () => 'text/html; charset=utf-8' },
            text: async () => '<html></html>',
        }),
        DOMParser: class {
            parseFromString() { return nextDoc; }
        },
        URL,
        setTimeout,
        clearTimeout,
        scrollTo: () => {},
    };
    sandbox.window = sandbox;

    vm.runInNewContext(sitePlayerJs, sandbox);
    await sandbox.SiteRouter.navigate('https://rohanvarshney.github.io/raas/', { pushState: true });

    assert.strictEqual(curDesc.getAttribute('content'), 'Raas & Garba mixing portfolio', 'Updates meta description');
    assert.strictEqual(curCanon.getAttribute('href'), 'https://rohanvarshney.github.io/raas/', 'Updates canonical link');
    assert.strictEqual(curOgTitle.getAttribute('content'), 'Raas All Stars XII - XV | Rohan Varshney (ROVA)', 'Updates og:title');
    assert.strictEqual(curOgUrl.getAttribute('content'), 'https://rohanvarshney.github.io/raas/', 'Updates og:url');
    assert.strictEqual(curOgImage.getAttribute('content'), 'https://rohanvarshney.github.io/assets/img/og-raas.jpg', 'Updates og:image');
    assert.strictEqual(curTwitterImage.getAttribute('content'), 'https://rohanvarshney.github.io/assets/img/og-raas.jpg', 'Updates twitter:image');
    assert.ok(!head.children.includes(staleOgVideo), 'Removes stale og:video tag not present on target page');

    const addedAlt = head.children.find((el) => el.getAttribute('property') === 'og:image:alt');
    assert.ok(addedAlt, 'Creates missing og:image:alt tag on target page');
    assert.strictEqual(addedAlt.getAttribute('content'), 'Raas All Stars XII - XV mixing archive', 'Sets content on newly created og:image:alt tag');
});

test('all 4 pages standardize topnav width, padding, border, and left page switcher', () => {
    const homeHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const prodHtml = fs.readFileSync(path.join(__dirname, '..', 'production', 'index.html'), 'utf8');
    const djHtml = fs.readFileSync(path.join(__dirname, '..', 'dj', 'index.html'), 'utf8');
    const raasHtml = fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8');
    const portfolioCss = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');

    for (const [label, cssSource] of [
        ['index.html', homeHtml],
        ['assets/css/portfolio.css', portfolioCss],
        ['raas/index.html', raasHtml],
    ]) {
        assert.match(
            cssSource,
            /\.topnav\s*\{[^}]*width:\s*100%;[^}]*border-bottom:\s*1px solid transparent;/,
            `${label} .topnav uses consistent full width and transparent bottom border`
        );
        assert.match(
            cssSource,
            /\.topnav-inner\s*\{[^}]*max-width:\s*920px;[^}]*padding:\s*10px 20px;/,
            `${label} .topnav-inner uses standardized 920px width and 10px 20px padding`
        );
        assert.match(
            cssSource,
            /\.nav-switcher-menu\s*\{[^}]*overflow-y:\s*auto;/,
            `${label} .nav-switcher-menu supports viewport overflow scrolling`
        );
    }

    for (const [label, pageHtml] of [
        ['index.html', homeHtml],
        ['production/index.html', prodHtml],
        ['dj/index.html', djHtml],
        ['raas/index.html', raasHtml],
    ]) {
        assert.ok(
            pageHtml.includes('class="topnav-brand"') && pageHtml.includes('class="nav-switcher" data-nav-dropdown'),
            `${label} renders standardized left-half brand pill and page switcher`
        );
    }
});

test('SiteRouter soft navigation from Home to Production avoids double-mounting portfolio.js so Production dropdown opens on first click', async () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');
    const ambianceJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js'), 'utf8');

    const docListeners = {};
    const makeEmitter = (tag, attrs = {}) => {
        const attrMap = { ...attrs };
        const listeners = {};
        return {
            tagName: tag.toUpperCase(),
            attributes: Object.keys(attrMap).map((name) => ({ name, value: attrMap[name] })),
            children: [],
            childNodes: [],
            style: {},
            hidden: Boolean(attrs.hidden),
            classList: {
                _set: new Set((attrs.class || '').split(/\s+/).filter(Boolean)),
                add(c) { this._set.add(c); },
                remove(c) { this._set.delete(c); },
                toggle(c, force) {
                    const next = typeof force === 'boolean' ? force : !this._set.has(c);
                    if (next) this._set.add(c);
                    else this._set.delete(c);
                    return next;
                },
                contains(c) { return this._set.has(c); },
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                if (child.tagName === 'SCRIPT' && child.src && /portfolio\.js(\?|$)/.test(child.src)) {
                    vm.runInContext(portfolioJs, context);
                }
                if (child._listeners && child._listeners.load) {
                    child._listeners.load.forEach((fn) => fn());
                }
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            insertBefore(child, ref) {
                child.parentNode = this;
                const idx = this.children.indexOf(ref);
                if (idx === -1) this.children.push(child);
                else this.children.splice(idx, 0, child);
                this.childNodes = this.children;
                return child;
            },
            _listeners: listeners,
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            removeEventListener(type, fn) {
                if (!listeners[type]) return;
                listeners[type] = listeners[type].filter((f) => f !== fn);
            },
            dispatchEvent(event) {
                (listeners[event.type] || []).slice().forEach((fn) => fn(event));
            },
            querySelectorAll() { return []; },
            querySelector() { return null; },
        };
    };

    const toggle = makeEmitter('button', { 'aria-expanded': 'false' });
    toggle.focus = () => {};
    const menuLink = makeEmitter('a', { href: '../' });
    const menu = makeEmitter('div', { hidden: true });
    menu.querySelectorAll = (sel) => (sel === 'a[href]' ? [menuLink] : []);

    const dropdown = makeEmitter('div', { class: 'nav-switcher' });
    dropdown.contains = (target) => target === dropdown || target === toggle || target === menu || target === menuLink;
    dropdown.querySelector = (sel) => {
        if (sel === '[data-nav-dropdown-toggle]') return toggle;
        if (sel === '[data-nav-dropdown-menu]') return menu;
        return null;
    };

    const head = makeEmitter('head');
    const body = makeEmitter('body', { 'data-contact-email': 'rohanvar@gmail.com' });
    const homeMain = makeEmitter('main', { id: 'home-main' });
    body.appendChild(homeMain);

    const nextBody = makeEmitter('body', { 'data-contact-email': 'rohanvar@gmail.com' });
    nextBody.appendChild(dropdown);

    const nextDoc = {
        title: 'ROVA Production',
        head: { querySelectorAll: () => [] },
        body: nextBody,
        querySelector: () => null,
        querySelectorAll: (sel) => {
            if (sel === 'script[src]') {
                return [makeEmitter('script', { src: '../assets/js/portfolio.js' })];
            }
            return [];
        },
    };

    const mockDoc = {
        readyState: 'complete',
        title: 'Rohan Varshney — Home',
        head,
        body,
        documentElement: { style: { scrollBehavior: 'smooth' } },
        createElement: (tag) => makeEmitter(tag),
        importNode: (node) => node,
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: (sel) => {
            if (sel === '[data-nav-dropdown]') {
                return body.children.includes(dropdown) ? [dropdown] : [];
            }
            return [];
        },
        addEventListener(type, fn) {
            docListeners[type] = docListeners[type] || [];
            docListeners[type].push(fn);
        },
        removeEventListener(type, fn) {
            if (!docListeners[type]) return;
            docListeners[type] = docListeners[type].filter((f) => f !== fn);
        },
    };

    let pendingCleanupRan = 0;
    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0' },
        location: new URL('https://rohanvarshney.github.io/'),
        history: {
            pushState(st, title, url) {
                sandbox.location = new URL(url, 'https://rohanvarshney.github.io/');
            },
        },
        fetch: async () => ({
            ok: true,
            headers: { get: () => 'text/html; charset=utf-8' },
            text: async () => '<html></html>',
        }),
        DOMParser: class {
            parseFromString() { return nextDoc; }
        },
        URL,
        setTimeout,
        clearTimeout,
        scrollTo: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        __pendingPageCleanups: [() => { pendingCleanupRan += 1; }],
    };
    sandbox.window = sandbox;
    const context = vm.createContext(sandbox);

    vm.runInContext(sitePlayerJs, context);

    await sandbox.SiteRouter.navigate('https://rohanvarshney.github.io/production/', { pushState: true });

    assert.strictEqual(pendingCleanupRan, 1, 'Drains and runs __pendingPageCleanups queued before site-player.js loaded');
    assert.strictEqual(sandbox.__siteRouterSuppressAutoMount, false, 'Clears __siteRouterSuppressAutoMount after navigation');

    // First click opens menu
    toggle.dispatchEvent({ type: 'click', stopPropagation() {} });
    assert.strictEqual(menu.hidden, false, 'First click opens Production dropdown menu');
    assert.strictEqual(toggle.getAttribute('aria-expanded'), 'true', 'Sets aria-expanded="true" on first click');
    assert.ok(dropdown.classList.contains('is-open'), 'Adds is-open class on first click');

    // Second click closes menu
    toggle.dispatchEvent({ type: 'click', stopPropagation() {} });
    assert.strictEqual(menu.hidden, true, 'Second click closes Production dropdown menu');
    assert.strictEqual(toggle.getAttribute('aria-expanded'), 'false', 'Sets aria-expanded="false" on second click');
    assert.ok(!dropdown.classList.contains('is-open'), 'Removes is-open class on second click');

    // Re-mounting PortfolioPage on the same DOM must not duplicate toggle listeners
    sandbox.PortfolioPage.mount();
    toggle.dispatchEvent({ type: 'click', stopPropagation() {} });
    assert.strictEqual(menu.hidden, false, 'Dropdown still opens on a single click after re-mount');

    // portrait-ambiance.js skips auto-init while __siteRouterSuppressAutoMount is true
    let hostLookups = 0;
    const ambianceSandbox = {
        window: null,
        document: {
            readyState: 'complete',
            querySelector: () => { hostLookups += 1; return null; },
            addEventListener: () => {},
        },
        __siteRouterSuppressAutoMount: true,
    };
    ambianceSandbox.window = ambianceSandbox;
    vm.runInNewContext(ambianceJs, ambianceSandbox);
    assert.strictEqual(hostLookups, 0, 'portrait-ambiance.js skips auto-init when __siteRouterSuppressAutoMount is true');
});

test('Production Continue mode advances from zerena (disco time) across Originals filter switch, soft-nav re-mount, and featured toggle', () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');

    function makeClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(...cls) { cls.forEach((c) => set.add(c)); },
            remove(...cls) { cls.forEach((c) => set.delete(c)); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls); else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function makeEl(tag, { attrs = {}, classes = [], textContent = '', hidden = false } = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        const node = {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            attributes: [],
            children: [],
            childNodes: [],
            style: {},
            hidden,
            disabled: false,
            parentNode: null,
            classList: makeClassList(classes),
            _text: textContent,
            get textContent() { return this._text; },
            set textContent(v) {
                this._text = String(v);
                if (v === '') {
                    this.children = [];
                    this.childNodes = [];
                }
            },
            set innerHTML(html) {
                this._innerHTML = html;
                this._byAttr = {
                    '[data-sp-progress]': makeEl('div', { attrs: { 'data-sp-progress': '', role: 'slider' } }),
                    '[data-sp-progress-fill]': makeEl('div', { attrs: { 'data-sp-progress-fill': '' } }),
                    '[data-sp-prev]': makeEl('button', { attrs: { 'data-sp-prev': '' } }),
                    '[data-sp-play]': (() => {
                        const btn = makeEl('button', { attrs: { 'data-sp-play': '' } });
                        btn.appendChild(makeEl('i', { attrs: { class: 'fa fa-play' } }));
                        return btn;
                    })(),
                    '[data-sp-next]': makeEl('button', { attrs: { 'data-sp-next': '' } }),
                    '[data-sp-cover]': makeEl('div', { attrs: { 'data-sp-cover': '' } }),
                    '[data-sp-title]': makeEl('span', { attrs: { 'data-sp-title': '' } }),
                    '[data-sp-source]': makeEl('a', { attrs: { 'data-sp-source': '', href: '/' } }),
                    '[data-sp-meta]': makeEl('div', { attrs: { 'data-sp-meta': '' } }),
                    '[data-sp-time]': makeEl('span', { attrs: { 'data-sp-time': '' } }),
                    '[data-sp-close]': makeEl('button', { attrs: { 'data-sp-close': '' } }),
                };
                this._modeButtons = [
                    makeEl('button', { attrs: { 'data-sp-mode': 'loop', 'aria-pressed': 'false' } }),
                    makeEl('button', { attrs: { 'data-sp-mode': 'continue', 'aria-pressed': 'true' } }),
                ];
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) {
                attrMap[k] = String(v);
                if (k === 'id') this.id = String(v);
            },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            trigger(type, ev = {}) {
                (listeners[type] || []).forEach((fn) => fn(ev));
            },
            getBoundingClientRect() { return { left: 0, width: 200 }; },
            querySelector(sel) {
                if (this._byAttr && this._byAttr[sel]) return this._byAttr[sel];
                if (sel === 'i') return this.children.find((c) => c.tagName === 'I') || null;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === '[data-sp-mode]') return this._modeButtons || [];
                if (sel === 'span') return this.children;
                return [];
            },
        };
        return node;
    }

    const audioInstances = [];
    class MockAudio {
        constructor() {
            this.src = '';
            this.preload = '';
            this.loop = false;
            this.paused = true;
            this.ended = false;
            this.currentTime = 0;
            this.duration = 114;
            this.playbackRate = 1;
            this._listeners = {};
            audioInstances.push(this);
        }
        load() {}
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) {
            (this._listeners[type] || []).forEach((fn) => fn({}));
        }
        play() {
            this.paused = false;
            this.ended = false;
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
            this.emit('pause');
        }
    }

    function buildProductionDom(doc) {
        const spotifyEmbedRow = makeEl('li', { attrs: { 'data-category': 'original' }, classes: ['release', 'release-embed'] });
        function makeReleaseRow({ file, title, meta, duration, category, active = false }) {
            const row = makeEl('li', {
                attrs: {
                    'data-category': category,
                    'data-audio-file': file,
                    'data-track-duration': duration,
                    'data-seed': '23',
                },
                classes: active ? ['release', 'is-active'] : ['release'],
            });
            const titleDiv = makeEl('div', { textContent: title });
            const metaDiv = makeEl('div', { textContent: meta });
            const coverDiv = makeEl('div', { textContent: category === 'mix' ? 'MIX' : 'MASHUP' });
            const btn = makeEl('button', { attrs: { 'data-release-play': '' } });
            btn.closest = (sel) => (sel === '.release' ? row : null);
            row.querySelector = (sel) => {
                if (sel === '.release-title') return titleDiv;
                if (sel === '.release-meta') return metaDiv;
                if (sel === '.cover') return coverDiv;
                return null;
            };
            return { row, btn };
        }

        const mashupRow = makeReleaseRow({
            file: 'mashups/western/move-like-i-do.mp3',
            title: 'Move Like I Do',
            meta: 'Mashup',
            duration: '2:52',
            category: 'mashup',
            active: true,
        });
        const ghoomarRow = makeReleaseRow({
            file: 'remixes/ghoomaremix.mp3',
            title: 'Ghoomar (ROVA Remix)',
            meta: 'Remix',
            duration: '2:07',
            category: 'mix',
        });
        const zerenaRow = makeReleaseRow({
            file: 'performances/zerena-time-to-disco.mp3',
            title: 'zerena (disco time)',
            meta: 'Performance Mix',
            duration: '1:54',
            category: 'mix',
        });

        const allRows = [spotifyEmbedRow, mashupRow.row, ghoomarRow.row, zerenaRow.row];
        const playableRows = [mashupRow.row, ghoomarRow.row, zerenaRow.row];
        const releaseList = makeEl('ul', { attrs: { id: 'release-list', 'data-scroll-categories': 'original mashup' } });
        releaseList.querySelector = (sel) => (sel === '.release.is-active' ? allRows.find((r) => r.classList.contains('is-active')) || null : null);
        releaseList.querySelectorAll = (sel) => {
            if (sel === '[data-release-play]') return [mashupRow.btn, ghoomarRow.btn, zerenaRow.btn];
            if (sel === '.release.is-active') return allRows.filter((r) => r.classList.contains('is-active'));
            if (sel === '.release[data-audio-file], .release[data-audio-src]') return playableRows;
            return [];
        };

        const playBtn = makeEl('button', { attrs: { 'data-play-toggle': '' } });
        const loopBtn = makeEl('button', { attrs: { 'data-playback-mode': 'loop', 'aria-pressed': 'true' } });
        const continueBtn = makeEl('button', { attrs: { 'data-playback-mode': 'continue', 'aria-pressed': 'false' } });
        const wave = makeEl('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
        const titleEl = makeEl('h3', { attrs: { 'data-player-title': '' }, textContent: 'Move Like I Do' });
        const metaEl = makeEl('div', { attrs: { 'data-player-meta': '' }, textContent: 'Mashup' });
        const timeEl = makeEl('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 2:52' });
        const player = makeEl('article', {
            attrs: {
                'data-audio-player': '',
                'data-audio-base': '../assets/audio/',
                'data-audio-file': 'mashups/western/move-like-i-do.mp3',
                'data-track-title': 'Move Like I Do',
                'data-track-duration': '2:52',
                'data-track-list': '#release-list',
            },
        });
        player.querySelector = (sel) => {
            if (sel === '[data-play-toggle]') return playBtn;
            if (sel === '[data-waveform]') return wave;
            if (sel === '[data-player-title]') return titleEl;
            if (sel === '[data-player-meta]') return metaEl;
            if (sel === '[data-player-time]') return timeEl;
            return null;
        };
        player.querySelectorAll = (sel) => (sel === '[data-playback-mode]' ? [loopBtn, continueBtn] : []);

        const chipOrig = makeEl('button', { attrs: { 'data-filter': 'original', 'aria-pressed': 'true' }, textContent: 'Originals' });
        const chipMix = makeEl('button', { attrs: { 'data-filter': 'mix', 'aria-pressed': 'false' }, textContent: 'Mixes & Edits' });
        const chipMashup = makeEl('button', { attrs: { 'data-filter': 'mashup', 'aria-pressed': 'false' }, textContent: 'Mashups' });
        const filterGroup = makeEl('div', {
            attrs: { 'data-filter-group': '#release-list', 'data-filter-empty': '#release-empty' },
        });
        filterGroup.querySelectorAll = (sel) => (sel === '[data-filter]' ? [chipOrig, chipMix, chipMashup] : []);

        doc._currentDom = {
            player, releaseList, allRows, playableRows, playBtn, loopBtn, continueBtn,
            chipOrig, chipMix, chipMashup, filterGroup, zerenaRow, ghoomarRow, mashupRow,
        };
    }

    const body = makeEl('body');
    const head = makeEl('head');
    const mockDoc = {
        readyState: 'loading',
        title: 'ROVA Production | Rohan Varshney',
        body,
        head,
        documentElement: { style: {} },
        createElement: (tag) => makeEl(tag),
        createDocumentFragment: () => ({ _isFragment: true, children: [], appendChild(c) { this.children.push(c); } }),
        getElementById: (id) => body.children.find((c) => c.id === id) || null,
        querySelector: (sel) => {
            if (sel === '#release-list') return mockDoc._currentDom.releaseList;
            return null;
        },
        querySelectorAll: (sel) => {
            const d = mockDoc._currentDom;
            if (sel === '[data-waveform]') return [d.player.querySelector('[data-waveform]')];
            if (sel === '[data-audio-player]') return [d.player];
            if (sel === '[data-filter-group]') return [d.filterGroup];
            if (sel === '[data-subfilter-group]') return [];
            if (sel === '#release-list [data-category]') return d.allRows;
            return [];
        },
        addEventListener: () => {},
    };
    buildProductionDom(mockDoc);

    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0' },
        location: new URL('https://rohanvarshney.github.io/production/'),
        Audio: MockAudio,
        URL,
        setTimeout,
        clearTimeout,
        addEventListener: () => {},
        removeEventListener: () => {},
    };
    sandbox.window = sandbox;

    vm.runInNewContext(sitePlayerJs, sandbox);
    vm.runInNewContext(portfolioJs, sandbox);

    // 1. Mount /production/ (defaults to Originals with 0 playable rows)
    sandbox.PortfolioPage.mount();
    let d = mockDoc._currentDom;
    assert.strictEqual(d.zerenaRow.row.hidden, true, 'Originals filter hides mix tracks on initial load');

    // Switch to Mixes & Edits and play zerena (disco time) -> auto-switches to Continue with 2-track queue
    d.chipMix.trigger('click');
    assert.strictEqual(d.zerenaRow.row.hidden, false, 'Mixes & Edits shows zerena');
    d.zerenaRow.btn.trigger('click');

    let spState = sandbox.SitePlayer.getState();
    assert.strictEqual(spState.track.title, 'zerena (disco time)');
    assert.strictEqual(spState.playbackMode, 'continue');
    assert.strictEqual(spState.queue.length, 2, 'Queue has both Mixes & Edits tracks');
    assert.strictEqual(spState.queueIndex, 1, 'zerena is index 1 in Mixes & Edits queue');

    // 2. Click Originals (0 playable rows) while zerena is playing -> queue MUST NOT be wiped
    d.chipOrig.trigger('click');
    spState = sandbox.SitePlayer.getState();
    assert.strictEqual(spState.queue.length, 2, 'Switching to Originals preserves 2-track Mixes & Edits queue');

    // 3. Simulate navigating away to Home and returning to /production/ (re-mount)
    sandbox.PortfolioPage.unmount();
    buildProductionDom(mockDoc);
    sandbox.PortfolioPage.mount();
    d = mockDoc._currentDom;

    assert.strictEqual(d.chipMix.getAttribute('aria-pressed'), 'true', 'Re-mounting selects playing track category (Mixes & Edits)');
    assert.strictEqual(d.chipOrig.getAttribute('aria-pressed'), 'false', 'Originals is not selected when Mixes & Edits track is active');
    spState = sandbox.SitePlayer.getState();
    assert.strictEqual(spState.queue.length, 2, 'Re-mount preserves 2-track queue');

    // 4. End zerena -> Continue advances to Ghoomar (ROVA Remix)
    const audio = audioInstances[0];
    audio.currentTime = 114;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');

    spState = sandbox.SitePlayer.getState();
    assert.strictEqual(spState.track.title, 'Ghoomar (ROVA Remix)', 'Continue advances from zerena to Ghoomar (ROVA Remix)');
    assert.strictEqual(sandbox.SitePlayer.isPlaying(), true, 'Next track starts playing automatically');

    // 5. Fresh mount on Originals: clicking Play on Featured populates full tracklist queue at its index and enables mini-player Prev/Next
    sandbox.SitePlayer.dismiss();
    sandbox.PortfolioPage.unmount();
    buildProductionDom(mockDoc);
    sandbox.PortfolioPage.mount();
    d = mockDoc._currentDom;

    d.playBtn.trigger('click');
    spState = sandbox.SitePlayer.getState();
    assert.strictEqual(spState.queue.length, 3, 'Featured play on Originals populates full tracklist queue immediately');
    assert.strictEqual(spState.queueIndex, 0, 'Featured play starts at featured track index');
    const miniBar = mockDoc.getElementById('site-player-bar');
    assert.strictEqual(miniBar.querySelector('[data-sp-next]').disabled, false, 'Mini-player Next button is enabled');
    d.continueBtn.trigger('click');
    spState = sandbox.SitePlayer.getState();
    assert.strictEqual(spState.playbackMode, 'continue', 'Continue toggled ON');
    const featAudio = audioInstances[audioInstances.length - 1];
    featAudio.currentTime = 114;
    featAudio.paused = true;
    featAudio.ended = true;
    featAudio.emit('ended');
    spState = sandbox.SitePlayer.getState();
    assert.strictEqual(spState.track.title, 'Ghoomar (ROVA Remix)', 'Continue advances from Featured track to next track in queue');
});

test('Featured player Continue mode plays from its index within the tracklist on both Production and Raas', () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');

    function makeClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(...cls) { cls.forEach((c) => set.add(c)); },
            remove(...cls) { cls.forEach((c) => set.delete(c)); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls); else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function makeEl(tag, { attrs = {}, classes = [], textContent = '', hidden = false } = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        const node = {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            attributes: [],
            children: [],
            childNodes: [],
            style: {},
            hidden,
            disabled: false,
            parentNode: null,
            classList: makeClassList(classes),
            _text: textContent,
            get textContent() { return this._text; },
            set textContent(v) {
                this._text = String(v);
                if (v === '') {
                    this.children = [];
                    this.childNodes = [];
                }
            },
            set innerHTML(html) {
                this._innerHTML = html;
                this._byAttr = {
                    '[data-sp-progress]': makeEl('div', { attrs: { 'data-sp-progress': '', role: 'slider' } }),
                    '[data-sp-progress-fill]': makeEl('div', { attrs: { 'data-sp-progress-fill': '' } }),
                    '[data-sp-prev]': makeEl('button', { attrs: { 'data-sp-prev': '' } }),
                    '[data-sp-play]': (() => {
                        const btn = makeEl('button', { attrs: { 'data-sp-play': '' } });
                        btn.appendChild(makeEl('i', { attrs: { class: 'fa fa-play' } }));
                        return btn;
                    })(),
                    '[data-sp-next]': makeEl('button', { attrs: { 'data-sp-next': '' } }),
                    '[data-sp-cover]': makeEl('div', { attrs: { 'data-sp-cover': '' } }),
                    '[data-sp-title]': makeEl('span', { attrs: { 'data-sp-title': '' } }),
                    '[data-sp-source]': makeEl('a', { attrs: { 'data-sp-source': '', href: '/' } }),
                    '[data-sp-meta]': makeEl('div', { attrs: { 'data-sp-meta': '' } }),
                    '[data-sp-time]': makeEl('span', { attrs: { 'data-sp-time': '' } }),
                    '[data-sp-close]': makeEl('button', { attrs: { 'data-sp-close': '' } }),
                };
                this._modeButtons = [
                    makeEl('button', { attrs: { 'data-sp-mode': 'loop', 'aria-pressed': 'false' } }),
                    makeEl('button', { attrs: { 'data-sp-mode': 'continue', 'aria-pressed': 'true' } }),
                ];
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) {
                attrMap[k] = String(v);
                if (k === 'id') this.id = String(v);
            },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            trigger(type, ev = {}) {
                (listeners[type] || []).forEach((fn) => fn(ev));
            },
            getBoundingClientRect() { return { left: 0, width: 200 }; },
            querySelector(sel) {
                if (this._byAttr && this._byAttr[sel]) return this._byAttr[sel];
                if (sel === 'i') return this.children.find((c) => c.tagName === 'I') || null;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === '[data-sp-mode]') return this._modeButtons || [];
                if (sel === 'span') return this.children;
                return [];
            },
        };
        return node;
    }

    const audioInstances = [];
    class MockAudio {
        constructor() {
            this.src = '';
            this.preload = '';
            this.loop = false;
            this.paused = true;
            this.ended = false;
            this.currentTime = 0;
            this.duration = 120;
            this.playbackRate = 1;
            this._listeners = {};
            audioInstances.push(this);
        }
        load() {}
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) {
            (this._listeners[type] || []).forEach((fn) => fn({}));
        }
        play() {
            this.paused = false;
            this.ended = false;
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
            this.emit('pause');
        }
    }

    function createHarness(initialUrl) {
        const body = makeEl('body');
        const head = makeEl('head');
        const mockDoc = {
            readyState: 'loading',
            title: 'ROVA',
            body,
            head,
            documentElement: { style: {} },
            createElement: (tag) => makeEl(tag),
            createDocumentFragment: () => ({ _isFragment: true, children: [], appendChild(c) { this.children.push(c); } }),
            getElementById: (id) => body.children.find((c) => c.id === id) || null,
            querySelector: (sel) => (mockDoc._querySelector ? mockDoc._querySelector(sel) : null),
            querySelectorAll: (sel) => (mockDoc._querySelectorAll ? mockDoc._querySelectorAll(sel) : []),
            addEventListener: () => {},
        };
        const sandbox = {
            window: null,
            document: mockDoc,
            navigator: { userAgent: 'Mozilla/5.0' },
            location: new URL(initialUrl),
            Audio: MockAudio,
            URL,
            setTimeout,
            clearTimeout,
            addEventListener: () => {},
            removeEventListener: () => {},
        };
        sandbox.window = sandbox;
        vm.runInNewContext(sitePlayerJs, sandbox);
        vm.runInNewContext(portfolioJs, sandbox);
        return { sandbox, mockDoc };
    }

    function makeRow({ file, title, category, subcategory = '', active = false }) {
        const row = makeEl('li', {
            attrs: {
                'data-category': category,
                'data-subcategory': subcategory,
                'data-audio-file': file,
                'data-track-duration': '2:00',
                'data-seed': '29',
            },
            classes: active ? ['release', 'is-active'] : ['release'],
        });
        const titleDiv = makeEl('div', { textContent: title });
        const metaDiv = makeEl('div', { textContent: category });
        const coverDiv = makeEl('div', { textContent: 'MASHUP' });
        const btn = makeEl('button', { attrs: { 'data-release-play': '' } });
        btn.closest = (sel) => (sel === '.release' ? row : null);
        row.querySelector = (sel) => {
            if (sel === '.release-title') return titleDiv;
            if (sel === '.release-meta') return metaDiv;
            if (sel === '.cover') return coverDiv;
            return null;
        };
        return { row, btn };
    }

    function mountProduction({ featuredFile, featuredTitle, mashupRowsConfig, defaultFilter = 'original' }) {
        const { sandbox, mockDoc } = createHarness('https://rohanvarshney.github.io/production/');
        const spotifyEmbedRow = makeEl('li', { attrs: { 'data-category': 'original' }, classes: ['release', 'release-embed'] });
        const mashupRows = mashupRowsConfig.map(makeRow);
        const mixRow = makeRow({
            file: 'remixes/ghoomaremix.mp3',
            title: 'Ghoomar (ROVA Remix)',
            category: 'mix',
        });
        const allRows = [spotifyEmbedRow, ...mashupRows.map((m) => m.row), mixRow.row];
        const playableRows = [...mashupRows.map((m) => m.row), mixRow.row];
        const releaseList = makeEl('ul', { attrs: { id: 'release-list', 'data-scroll-categories': 'original mashup' } });
        releaseList.querySelector = (sel) => (sel === '.release.is-active' ? allRows.find((r) => r.classList.contains('is-active')) || null : null);
        releaseList.querySelectorAll = (sel) => {
            if (sel === '[data-release-play]') return [...mashupRows.map((m) => m.btn), mixRow.btn];
            if (sel === '.release.is-active') return allRows.filter((r) => r.classList.contains('is-active'));
            if (sel === '.release[data-audio-file], .release[data-audio-src]') return playableRows;
            return [];
        };

        const playBtn = makeEl('button', { attrs: { 'data-play-toggle': '' } });
        const loopBtn = makeEl('button', { attrs: { 'data-playback-mode': 'loop', 'aria-pressed': 'true' } });
        const continueBtn = makeEl('button', { attrs: { 'data-playback-mode': 'continue', 'aria-pressed': 'false' } });
        const wave = makeEl('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
        const titleEl = makeEl('h3', { attrs: { 'data-player-title': '' }, textContent: featuredTitle });
        const metaEl = makeEl('div', { attrs: { 'data-player-meta': '' }, textContent: 'Mashup' });
        const timeEl = makeEl('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 2:52' });
        const player = makeEl('article', {
            attrs: {
                'data-audio-player': '',
                'data-audio-base': '../assets/audio/',
                'data-audio-file': featuredFile,
                'data-track-title': featuredTitle,
                'data-track-duration': '2:52',
                'data-track-list': '#release-list',
            },
        });
        player.querySelector = (sel) => {
            if (sel === '[data-play-toggle]') return playBtn;
            if (sel === '[data-waveform]') return wave;
            if (sel === '[data-player-title]') return titleEl;
            if (sel === '[data-player-meta]') return metaEl;
            if (sel === '[data-player-time]') return timeEl;
            return null;
        };
        player.querySelectorAll = (sel) => (sel === '[data-playback-mode]' ? [loopBtn, continueBtn] : []);

        const chipOrig = makeEl('button', { attrs: { 'data-filter': 'original', 'aria-pressed': String(defaultFilter === 'original') }, textContent: 'Originals' });
        const chipMix = makeEl('button', { attrs: { 'data-filter': 'mix', 'aria-pressed': String(defaultFilter === 'mix') }, textContent: 'Mixes & Edits' });
        const chipMashup = makeEl('button', { attrs: { 'data-filter': 'mashup', 'aria-pressed': String(defaultFilter === 'mashup') }, textContent: 'Mashups' });
        const filterGroup = makeEl('div', { attrs: { 'data-filter-group': '#release-list', 'data-filter-empty': '#release-empty' } });
        filterGroup.querySelectorAll = (sel) => (sel === '[data-filter]' ? [chipOrig, chipMix, chipMashup] : []);

        mockDoc._querySelector = (sel) => (sel === '#release-list' ? releaseList : null);
        mockDoc._querySelectorAll = (sel) => {
            if (sel === '[data-waveform]') return [wave];
            if (sel === '[data-audio-player]') return [player];
            if (sel === '[data-filter-group]') return [filterGroup];
            if (sel === '[data-subfilter-group]') return [];
            if (sel === '#release-list [data-category]') return allRows;
            return [];
        };

        sandbox.PortfolioPage.mount();
        return { sandbox, mockDoc, playBtn, loopBtn, continueBtn, chipOrig, chipMix, chipMashup, titleEl };
    }

    // 1. Production on Originals tab (default Loop): Play Featured -> set Continue on mini-player bar -> advances from index 0 to index 1
    const prod1 = mountProduction({
        featuredFile: 'mashups/western/move-like-i-do.mp3',
        featuredTitle: 'Move Like I Do',
        mashupRowsConfig: [
            { file: 'mashups/western/move-like-i-do.mp3', title: 'Move Like I Do', category: 'mashup', active: true },
            { file: 'mashups/western/the-floor-has-levels.mp3', title: 'The Floor Has Levels', category: 'mashup' },
        ],
    });
    prod1.playBtn.trigger('click');
    let st = prod1.sandbox.SitePlayer.getState();
    assert.strictEqual(st.queue.length, 2, 'Production Featured queues Mashups category tracks only');
    assert.strictEqual(st.queueIndex, 0, 'Production Featured starts at index 0');
    const prod1Bar = prod1.mockDoc.getElementById('site-player-bar');
    assert.strictEqual(prod1Bar.querySelector('[data-sp-next]').disabled, false, 'Mini-player Next is enabled on Featured play');
    prod1Bar.querySelectorAll('[data-sp-mode]')[1].trigger('click');
    assert.strictEqual(prod1.sandbox.SitePlayer.getState().playbackMode, 'continue', 'Mini-player Continue toggled ON');
    let audio = audioInstances[audioInstances.length - 1];
    audio.currentTime = 120;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    st = prod1.sandbox.SitePlayer.getState();
    assert.strictEqual(st.track.title, 'The Floor Has Levels', 'Production Featured + Continue advances to index 1');
    assert.strictEqual(st.queueIndex, 1);

    // 2. Production on Mixes & Edits tab: Play Featured queues Mashups (not Mixes & Edits), and browsing Mixes & Edits does not clobber queue
    const prod2 = mountProduction({
        featuredFile: 'mashups/western/move-like-i-do.mp3',
        featuredTitle: 'Move Like I Do',
        mashupRowsConfig: [
            { file: 'mashups/western/move-like-i-do.mp3', title: 'Move Like I Do', category: 'mashup', active: true },
            { file: 'mashups/western/the-floor-has-levels.mp3', title: 'The Floor Has Levels', category: 'mashup' },
        ],
        defaultFilter: 'mix',
    });
    prod2.playBtn.trigger('click');
    st = prod2.sandbox.SitePlayer.getState();
    assert.strictEqual(st.queue.length, 2, 'Playing Featured while on Mixes & Edits still queues Mashups tracklist');
    assert.strictEqual(st.queueIndex, 0);
    prod2.chipMix.trigger('click');
    st = prod2.sandbox.SitePlayer.getState();
    assert.strictEqual(st.queue.length, 2, 'Clicking Mixes & Edits filter does not clobber Mashups queue');
    assert.strictEqual(st.queue[1].title, 'The Floor Has Levels');

    // 3. Production with featured track at non-zero index (index 1 of 3, without .is-active class)
    const prod3 = mountProduction({
        featuredFile: 'mashups/western/the-floor-has-levels.mp3',
        featuredTitle: 'The Floor Has Levels',
        mashupRowsConfig: [
            { file: 'mashups/western/move-like-i-do.mp3', title: 'Move Like I Do', category: 'mashup' },
            { file: 'mashups/western/the-floor-has-levels.mp3', title: 'The Floor Has Levels', category: 'mashup' },
            { file: 'mashups/western/animalistic time.mp3', title: 'Animalistic Time', category: 'mashup' },
        ],
    });
    prod3.continueBtn.trigger('click');
    prod3.playBtn.trigger('click');
    st = prod3.sandbox.SitePlayer.getState();
    assert.strictEqual(st.queue.length, 3);
    assert.strictEqual(st.queueIndex, 1, 'Production Featured resolves non-zero index 1 in tracklist');
    audio = audioInstances[audioInstances.length - 1];
    audio.currentTime = 120;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    st = prod3.sandbox.SitePlayer.getState();
    assert.strictEqual(st.track.title, 'Animalistic Time', 'Continue advances from index 1 to index 2');
    assert.strictEqual(st.queueIndex, 2);

    // 4. Raas (/raas/): Featured at index 0 and non-zero index 1, toggling Loop <-> Continue from both main player and mini-player
    function mountRaas({ featuredFile, featuredTitle, rowsConfig }) {
        const { sandbox, mockDoc } = createHarness('https://rohanvarshney.github.io/raas/');
        const rows = rowsConfig.map(makeRow);
        const raasList = makeEl('ul', { attrs: { id: 'raas-release-list' } });
        raasList.querySelector = (sel) => (sel === '.release.is-active' ? rows.map((r) => r.row).find((r) => r.classList.contains('is-active')) || null : null);
        raasList.querySelectorAll = (sel) => {
            if (sel === '[data-release-play]') return rows.map((r) => r.btn);
            if (sel === '.release.is-active') return rows.map((r) => r.row).filter((r) => r.classList.contains('is-active'));
            if (sel === '.release[data-audio-file], .release[data-audio-src]') return rows.map((r) => r.row);
            return [];
        };

        const playBtn = makeEl('button', { attrs: { 'data-play-toggle': '' } });
        const loopBtn = makeEl('button', { attrs: { 'data-playback-mode': 'loop', 'aria-pressed': 'false' } });
        const continueBtn = makeEl('button', { attrs: { 'data-playback-mode': 'continue', 'aria-pressed': 'true' } });
        const wave = makeEl('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
        const titleEl = makeEl('h3', { attrs: { 'data-player-title': '' }, textContent: featuredTitle });
        const metaEl = makeEl('div', { attrs: { 'data-player-meta': '' }, textContent: 'Raas' });
        const timeEl = makeEl('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 2:38' });
        const player = makeEl('article', {
            attrs: {
                'data-audio-player': '',
                'data-audio-base': '../assets/audio/',
                'data-analytics-event': 'raas_audio_play',
                'data-analytics-category': 'raas',
                'data-audio-file': featuredFile,
                'data-track-title': featuredTitle,
                'data-track-duration': '2:38',
                'data-track-list': '#raas-release-list',
            },
        });
        player.querySelector = (sel) => {
            if (sel === '[data-play-toggle]') return playBtn;
            if (sel === '[data-waveform]') return wave;
            if (sel === '[data-player-title]') return titleEl;
            if (sel === '[data-player-meta]') return metaEl;
            if (sel === '[data-player-time]') return timeEl;
            return null;
        };
        player.querySelectorAll = (sel) => (sel === '[data-playback-mode]' ? [loopBtn, continueBtn] : []);

        mockDoc._querySelector = (sel) => (sel === '#raas-release-list' ? raasList : null);
        mockDoc._querySelectorAll = (sel) => {
            if (sel === '[data-waveform]') return [wave];
            if (sel === '[data-audio-player]') return [player];
            return [];
        };
        sandbox.PortfolioPage.mount();
        return { sandbox, mockDoc, playBtn, loopBtn, continueBtn };
    }

    const raas = mountRaas({
        featuredFile: 'mashups/raas/tongue-tied-greedy.mp3',
        featuredTitle: 'Tongue Tied Greedy',
        rowsConfig: [
            { file: 'mashups/raas/chunalida.mp3', title: 'Chunalida', category: 'mashup', subcategory: 'raas' },
            { file: 'mashups/raas/tongue-tied-greedy.mp3', title: 'Tongue Tied Greedy', category: 'mashup', subcategory: 'raas' },
            { file: 'mashups/raas/dankeroopty.mp3', title: 'Dankonteroopty', category: 'mashup', subcategory: 'raas' },
        ],
    });
    // Toggle Loop first, then Play, then toggle Continue via main player
    raas.loopBtn.trigger('click');
    raas.playBtn.trigger('click');
    st = raas.sandbox.SitePlayer.getState();
    assert.strictEqual(st.queue.length, 3, 'Raas Featured queues full #raas-release-list');
    assert.strictEqual(st.queueIndex, 1, 'Raas Featured starts at its exact index (1)');
    raas.continueBtn.trigger('click');
    audio = audioInstances[audioInstances.length - 1];
    audio.currentTime = 120;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');
    st = raas.sandbox.SitePlayer.getState();
    assert.strictEqual(st.track.title, 'Dankonteroopty', 'Raas Featured + Continue advances from index 1 to index 2');
    assert.strictEqual(st.queueIndex, 2);
});

test('SitePlayer handles Safari pause-at-end fallback, resets ended UI to 0:00 in off mode, and ignores empty updateQueue', async () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');

    function makeNode(tag, attrs = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        return {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            children: [],
            childNodes: [],
            style: {},
            hidden: false,
            disabled: false,
            parentNode: null,
            classList: {
                _s: new Set(),
                add(...c) { c.forEach((x) => this._s.add(x)); },
                remove(...c) { c.forEach((x) => this._s.delete(x)); },
                toggle(c, f) { if (f === undefined) { if (this._s.has(c)) { this._s.delete(c); return false; } this._s.add(c); return true; } if (f) this._s.add(c); else this._s.delete(c); return Boolean(f); },
                contains(c) { return this._s.has(c); },
            },
            _text: '',
            get textContent() { return this._text; },
            set textContent(v) { this._text = String(v); },
            set innerHTML(html) {
                this._byAttr = {
                    '[data-sp-progress]': makeNode('div', { 'data-sp-progress': '' }),
                    '[data-sp-progress-fill]': makeNode('div', { 'data-sp-progress-fill': '' }),
                    '[data-sp-prev]': makeNode('button', { 'data-sp-prev': '' }),
                    '[data-sp-play]': makeNode('button', { 'data-sp-play': '' }),
                    '[data-sp-next]': makeNode('button', { 'data-sp-next': '' }),
                    '[data-sp-cover]': makeNode('div', { 'data-sp-cover': '' }),
                    '[data-sp-title]': makeNode('span', { 'data-sp-title': '' }),
                    '[data-sp-source]': makeNode('a', { 'data-sp-source': '' }),
                    '[data-sp-meta]': makeNode('div', { 'data-sp-meta': '' }),
                    '[data-sp-time]': makeNode('span', { 'data-sp-time': '' }),
                    '[data-sp-close]': makeNode('button', { 'data-sp-close': '' }),
                };
                this._modeButtons = [
                    makeNode('button', { 'data-sp-mode': 'loop', 'aria-pressed': 'false' }),
                    makeNode('button', { 'data-sp-mode': 'continue', 'aria-pressed': 'true' }),
                ];
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); if (k === 'id') this.id = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) { child.parentNode = this; this.children.push(child); return child; },
            removeChild(child) { this.children = this.children.filter((c) => c !== child); },
            addEventListener(type, fn) { listeners[type] = listeners[type] || []; listeners[type].push(fn); },
            querySelector(sel) { return this._byAttr ? this._byAttr[sel] || null : null; },
            querySelectorAll(sel) { return sel === '[data-sp-mode]' ? this._modeButtons || [] : []; },
        };
    }

    const audioInstances = [];
    class MockAudio {
        constructor() {
            this.src = '';
            this.preload = '';
            this.loop = false;
            this.paused = true;
            this.ended = false;
            this.currentTime = 0;
            this.duration = 114;
            this._listeners = {};
            audioInstances.push(this);
        }
        load() {}
        addEventListener(type, fn) { this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); }
        emit(type) { (this._listeners[type] || []).forEach((fn) => fn()); }
        play() { this.paused = false; this.ended = false; this.emit('playing'); return Promise.resolve(); }
        pause() { this.paused = true; this.emit('pause'); }
    }

    const body = makeNode('body');
    const mockDoc = {
        readyState: 'loading',
        title: 'ROVA Production',
        body,
        head: makeNode('head'),
        documentElement: { style: {} },
        createElement: (tag) => makeNode(tag),
        getElementById: (id) => body.children.find((c) => c.id === id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {},
    };
    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0' },
        Audio: MockAudio,
        URL,
        setTimeout,
        clearTimeout,
    };
    sandbox.window = sandbox;
    vm.runInNewContext(sitePlayerJs, sandbox);

    const queue = [
        { url: 'https://example.com/a.mp3', trackFile: 'a.mp3', title: 'Track A', durationLabel: '1:54' },
        { url: 'https://example.com/b.mp3', trackFile: 'b.mp3', title: 'Track B', durationLabel: '2:07' },
    ];
    sandbox.SitePlayer.playFromPage({
        source: { pagePath: '/production/', pageLabel: 'Production', sectionHash: '#releases' },
        track: queue[0],
        queue,
        queueIndex: 0,
        playbackMode: 'continue',
    });

    // updateQueue([]) must not wipe an active queue
    sandbox.SitePlayer.updateQueue([], 'a.mp3');
    assert.strictEqual(sandbox.SitePlayer.getState().queue.length, 2, 'Ignores empty updateQueue([])');

    // Safari WebKit pause-at-end without ended event triggers Continue fallback
    const audio = audioInstances[0];
    audio.currentTime = 114;
    audio.paused = true;
    audio.ended = true;
    audio.emit('pause');

    await new Promise((r) => setTimeout(r, 180));
    assert.strictEqual(sandbox.SitePlayer.getState().track.title, 'Track B', 'Pause-at-end fallback advances to Track B');

    // In 'off' mode, ended resets bar time & progress to 0:00 / 0%
    sandbox.SitePlayer.setPlaybackMode('off', 'continue', 'mini_player');
    audio.currentTime = 114;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');

    const bar = mockDoc.getElementById('site-player-bar');
    assert.strictEqual(bar.querySelector('[data-sp-time]').textContent, '0:00 / 1:54', 'Resets mini-player time to 0:00 on ended in off mode');
    assert.strictEqual(bar.querySelector('[data-sp-progress-fill]').style.width, '0.00%', 'Resets mini-player progress fill to 0% on ended in off mode');
});

test('SitePlayer mini-player supports pointer drag scrubbing without timeupdate fighting the thumb', () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');

    function makeClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(...cls) { cls.forEach((c) => set.add(c)); },
            remove(...cls) { cls.forEach((c) => set.delete(c)); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls); else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function makeNode(tag, attrs = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        return {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            children: [],
            childNodes: [],
            style: {},
            hidden: false,
            disabled: false,
            parentNode: null,
            classList: makeClassList(),
            _text: '',
            get textContent() { return this._text; },
            set textContent(v) { this._text = String(v); },
            set innerHTML(html) {
                this._byAttr = {
                    '[data-sp-progress]': makeNode('div', { 'data-sp-progress': '' }),
                    '[data-sp-progress-fill]': makeNode('div', { 'data-sp-progress-fill': '' }),
                    '[data-sp-prev]': makeNode('button', { 'data-sp-prev': '' }),
                    '[data-sp-play]': makeNode('button', { 'data-sp-play': '' }),
                    '[data-sp-next]': makeNode('button', { 'data-sp-next': '' }),
                    '[data-sp-cover]': makeNode('div', { 'data-sp-cover': '' }),
                    '[data-sp-title]': makeNode('span', { 'data-sp-title': '' }),
                    '[data-sp-source]': makeNode('a', { 'data-sp-source': '' }),
                    '[data-sp-meta]': makeNode('div', { 'data-sp-meta': '' }),
                    '[data-sp-time]': makeNode('span', { 'data-sp-time': '' }),
                    '[data-sp-close]': makeNode('button', { 'data-sp-close': '' }),
                };
                this._modeButtons = [
                    makeNode('button', { 'data-sp-mode': 'loop', 'aria-pressed': 'false' }),
                    makeNode('button', { 'data-sp-mode': 'continue', 'aria-pressed': 'true' }),
                ];
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); if (k === 'id') this.id = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) { child.parentNode = this; this.children.push(child); return child; },
            removeChild(child) { this.children = this.children.filter((c) => c !== child); },
            addEventListener(type, fn) { listeners[type] = listeners[type] || []; listeners[type].push(fn); },
            trigger(type, ev = {}) { (listeners[type] || []).forEach((fn) => fn(ev)); },
            getBoundingClientRect() { return { left: 0, width: 200 }; },
            setPointerCapture() {},
            releasePointerCapture() {},
            querySelector(sel) { return this._byAttr ? this._byAttr[sel] || null : null; },
            querySelectorAll(sel) { return sel === '[data-sp-mode]' ? this._modeButtons || [] : []; },
        };
    }

    const audioInstances = [];
    class MockAudio {
        constructor() {
            this.src = '';
            this.preload = '';
            this.loop = false;
            this.paused = true;
            this.ended = false;
            this.currentTime = 20;
            this.duration = 200;
            this._listeners = {};
            audioInstances.push(this);
        }
        load() {}
        addEventListener(type, fn) { this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); }
        emit(type) { (this._listeners[type] || []).forEach((fn) => fn()); }
        play() { this.paused = false; this.ended = false; this.emit('playing'); return Promise.resolve(); }
        pause() { this.paused = true; this.emit('pause'); }
    }

    const trackedEvents = [];
    const body = makeNode('body');
    const mockDoc = {
        readyState: 'loading',
        title: 'ROVA Production',
        body,
        head: makeNode('head'),
        documentElement: { style: {} },
        createElement: (tag) => makeNode(tag),
        getElementById: (id) => body.children.find((c) => c.id === id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {},
    };
    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0' },
        Audio: MockAudio,
        URL,
        setTimeout,
        clearTimeout,
        trackAnalyticsEvent(name, params) { trackedEvents.push({ name, params }); },
    };
    sandbox.window = sandbox;
    vm.runInNewContext(sitePlayerJs, sandbox);

    sandbox.SitePlayer.playFromPage({
        source: { pagePath: '/production/', pageLabel: 'Production', sectionHash: '#releases', audioEventPrefix: 'production_audio' },
        track: { url: 'https://example.com/a.mp3', trackFile: 'a.mp3', title: 'Track A', durationLabel: '3:20' },
        queue: [{ url: 'https://example.com/a.mp3', trackFile: 'a.mp3', title: 'Track A', durationLabel: '3:20' }],
        queueIndex: 0,
        playbackMode: 'loop',
    });

    const bar = mockDoc.getElementById('site-player-bar');
    const progressEl = bar.querySelector('[data-sp-progress]');
    const fillEl = bar.querySelector('[data-sp-progress-fill]');
    const timeEl = bar.querySelector('[data-sp-time]');
    const audio = audioInstances[0];
    audio.currentTime = 20;

    // 1. pointerdown + pointermove previews without mutating audio.currentTime
    progressEl.trigger('pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 50 });
    assert.strictEqual(progressEl.classList.contains('is-scrubbing'), true, 'Adds is-scrubbing class on pointerdown');
    assert.strictEqual(fillEl.style.width, '25.00%', 'Previews 25% fill on pointerdown');
    assert.strictEqual(audio.currentTime, 20, 'Does not seek audio mid-drag on pointerdown');

    progressEl.trigger('pointermove', { pointerType: 'touch', pointerId: 1, clientX: 150 });
    assert.strictEqual(fillEl.style.width, '75.00%', 'Updates fill to 75% on pointermove');
    assert.strictEqual(progressEl.getAttribute('aria-valuenow'), '75', 'Updates aria-valuenow during drag');
    assert.strictEqual(timeEl.textContent, '2:30 / 3:20', 'Previews target time during drag');
    assert.strictEqual(audio.currentTime, 20, 'Does not seek audio mid-drag on pointermove');

    // timeupdate during active scrub must not overwrite finger preview
    audio.emit('timeupdate');
    assert.strictEqual(fillEl.style.width, '75.00%', 'timeupdate does not fight active scrub preview');

    // 2. pointerup commits seek and suppresses trailing synthetic click
    progressEl.trigger('pointerup', { pointerType: 'touch', pointerId: 1, clientX: 150 });
    assert.strictEqual(progressEl.classList.contains('is-scrubbing'), false, 'Removes is-scrubbing class on pointerup');
    assert.strictEqual(audio.currentTime, 150, 'Commits seek to 75% (150s) on pointerup');
    const seeksAfterUp = trackedEvents.filter((e) => e.name === 'production_audio_seek').length;
    progressEl.trigger('click', { clientX: 10 });
    assert.strictEqual(audio.currentTime, 150, 'Trailing click after pointerup is suppressed');
    assert.strictEqual(trackedEvents.filter((e) => e.name === 'production_audio_seek').length, seeksAfterUp, 'No duplicate seek event from trailing click');

    // 3. pointercancel restores live progress without seeking
    progressEl.trigger('pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 20 });
    assert.strictEqual(fillEl.style.width, '10.00%');
    progressEl.trigger('pointercancel', { pointerType: 'touch', pointerId: 2 });
    assert.strictEqual(progressEl.classList.contains('is-scrubbing'), false, 'Clears is-scrubbing on pointercancel');
    assert.strictEqual(audio.currentTime, 150, 'pointercancel does not seek audio');
    assert.strictEqual(fillEl.style.width, '75.00%', 'pointercancel restores live progress fill');
});

test('assets/js/portfolio.js in-page waveform supports pointer drag scrubbing in both SitePlayer and fallback modes', () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');

    function makeClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(...cls) { cls.forEach((c) => set.add(c)); },
            remove(...cls) { cls.forEach((c) => set.delete(c)); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls); else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function makeEl(tag, { attrs = {}, classes = [], textContent = '' } = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        const node = {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            children: [],
            childNodes: [],
            style: {},
            hidden: false,
            disabled: false,
            parentNode: null,
            classList: makeClassList(classes),
            _text: textContent,
            get textContent() { return this._text; },
            set textContent(v) {
                this._text = String(v);
                if (v === '') {
                    this.children = [];
                    this.childNodes = [];
                }
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); if (k === 'id') this.id = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                if (child && child._isFragment) {
                    child.children.forEach((c) => this.appendChild(c));
                    return child;
                }
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) { this.children = this.children.filter((c) => c !== child); },
            addEventListener(type, fn) { listeners[type] = listeners[type] || []; listeners[type].push(fn); },
            trigger(type, ev = {}) { (listeners[type] || []).forEach((fn) => fn(ev)); },
            getBoundingClientRect() { return { left: 0, width: 200 }; },
            setPointerCapture() {},
            releasePointerCapture() {},
            querySelector() { return null; },
            querySelectorAll(sel) { return sel === 'span' ? this.children : []; },
        };
        return node;
    }

    function runMode({ withSitePlayer }) {
        const audioInstances = [];
        class MockAudio {
            constructor() {
                this.src = '';
                this.preload = '';
                this.loop = false;
                this.paused = true;
                this.ended = false;
                this.currentTime = 20;
                this.duration = 100;
                this._listeners = {};
                audioInstances.push(this);
            }
            load() {}
            addEventListener(type, fn) { this._listeners[type] = this._listeners[type] || []; this._listeners[type].push(fn); }
            emit(type) { (this._listeners[type] || []).forEach((fn) => fn()); }
            play() { this.paused = false; this.ended = false; this.emit('playing'); return Promise.resolve(); }
            pause() { this.paused = true; this.emit('pause'); }
        }

        const trackedEvents = [];
        const playBtn = makeEl('button', { attrs: { 'data-play-toggle': '' } });
        const wave = makeEl('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
        const titleEl = makeEl('h3', { attrs: { 'data-player-title': '' }, textContent: 'Move Like I Do' });
        const timeEl = makeEl('span', { attrs: { 'data-player-time': '' }, textContent: '0:00 / 1:40' });
        const player = makeEl('article', {
            attrs: {
                'data-audio-player': '',
                'data-audio-base': '../assets/audio/',
                'data-audio-file': 'mashups/western/move-like-i-do.mp3',
                'data-track-title': 'Move Like I Do',
                'data-track-duration': '1:40',
            },
        });
        player.querySelector = (sel) => {
            if (sel === '[data-play-toggle]') return playBtn;
            if (sel === '[data-waveform]') return wave;
            if (sel === '[data-player-title]') return titleEl;
            if (sel === '[data-player-time]') return timeEl;
            return null;
        };
        player.querySelectorAll = () => [];

        const body = makeEl('body');
        const mockDoc = {
            readyState: 'loading',
            title: 'ROVA Production',
            body,
            head: makeEl('head'),
            documentElement: { style: {} },
            createElement: (tag) => makeEl(tag),
            createDocumentFragment: () => ({ _isFragment: true, children: [], appendChild(c) { this.children.push(c); } }),
            getElementById: (id) => body.children.find((c) => c.id === id) || null,
            querySelector: () => null,
            querySelectorAll(sel) {
                if (sel === '[data-waveform]') return [wave];
                if (sel === '[data-audio-player]') return [player];
                return [];
            },
            addEventListener: () => {},
        };

        const sandbox = {
            window: null,
            document: mockDoc,
            navigator: { userAgent: 'Mozilla/5.0' },
            location: new URL('https://rohanvarshney.github.io/production/'),
            Audio: MockAudio,
            URL,
            setTimeout,
            clearTimeout,
            addEventListener: () => {},
            removeEventListener: () => {},
            trackAnalyticsEvent(name, params) { trackedEvents.push({ name, params }); },
        };
        sandbox.window = sandbox;
        if (withSitePlayer) {
            vm.runInNewContext(sitePlayerJs, sandbox);
        }
        vm.runInNewContext(portfolioJs, sandbox);
        sandbox.PortfolioPage.mount();

        playBtn.trigger('click');
        const audio = audioInstances[0];
        audio.currentTime = 20;

        // Drag from 25% (50px) to 80% (160px)
        wave.trigger('pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 50 });
        assert.strictEqual(wave.classList.contains('is-scrubbing'), true, 'Waveform adds is-scrubbing on pointerdown');
        assert.strictEqual(audio.currentTime, 20, 'Waveform pointerdown does not seek mid-drag');

        wave.trigger('pointermove', { pointerType: 'touch', pointerId: 1, clientX: 160 });
        const playedCount = wave.children.filter((s) => s.classList.contains('played')).length;
        assert.strictEqual(playedCount, 8, 'Waveform previews 8/10 played bars during drag');
        assert.strictEqual(timeEl.textContent, '1:20 / 1:40', 'Waveform previews target time during drag');
        assert.strictEqual(audio.currentTime, 20, 'Waveform pointermove does not seek mid-drag');

        wave.trigger('pointerup', { pointerType: 'touch', pointerId: 1, clientX: 160 });
        assert.strictEqual(wave.classList.contains('is-scrubbing'), false, 'Waveform removes is-scrubbing on pointerup');
        assert.strictEqual(audio.currentTime, 80, 'Waveform commits seek to 80% (80s) on pointerup');
        const lastSeek = trackedEvents.filter((e) => e.name === 'production_audio_seek').pop();
        assert.strictEqual(lastSeek.params.seek_source, 'waveform_scrub', 'Tracks drag seek as waveform_scrub');

        // pointercancel restores live progress without seeking
        wave.trigger('pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 20 });
        wave.trigger('pointercancel', { pointerType: 'touch', pointerId: 2 });
        assert.strictEqual(wave.classList.contains('is-scrubbing'), false);
        assert.strictEqual(audio.currentTime, 80, 'Waveform pointercancel does not seek');
        assert.strictEqual(wave.children.filter((s) => s.classList.contains('played')).length, 8, 'Waveform pointercancel restores live bars');
    }

    runMode({ withSitePlayer: true });
    runMode({ withSitePlayer: false });
});

test('all 35 MP3s have clean ID3v2.3 portfolio metadata, zero DAW/Music tags, and intact MPEG audio sync', () => {
    const { stripId3Tags, parseId3v2Frames, decodeId3v2Frame } = require('../scripts/tag-audio-metadata');
    const { collectMp3Files } = require('../scripts/sync-audio-releases');
    const audioRoot = path.join(__dirname, '..', 'assets', 'audio');
    const mp3s = collectMp3Files(audioRoot).sort();
    assert.strictEqual(mp3s.length, 35, 'Finds all 35 MP3 files under assets/audio/');

    const catalogJs = fs.readFileSync(path.join(audioRoot, 'catalog.js'), 'utf8');
    const catalogSandbox = { window: {} };
    catalogSandbox.window = catalogSandbox;
    vm.runInContext(catalogJs, vm.createContext(catalogSandbox));
    const catalogByFile = new Map();
    for (const section of ['production', 'raas']) {
        for (const entry of catalogSandbox.__ROVA_AUDIO_CATALOG[section]) {
            catalogByFile.set(entry.file, { ...entry, section });
        }
    }

    const requiredIds = [
        'TIT2', 'TPE1', 'TPE2', 'TPE4', 'TALB', 'TPUB', 'TIT1', 'TIT3', 'TCON',
        'TOPE', 'TOAL', 'TOWN', 'TENC', 'TYER', 'TCOP', 'COMM', 'USER',
        'WOAR', 'WOAF', 'WPUB', 'WCOM', 'WCOP', 'WXXX', 'TXXX',
    ];
    const requiredTxxx = [
        'SOURCE_SITE', 'RIGHTS_CONTACT', 'USAGE', 'CREATOR', 'MIXED_BY',
        'CANONICAL_URL', 'SOURCE_REPO', 'SOURCE_PATH', 'CATEGORY',
        'SUBCATEGORY', 'ORIGINAL_SOURCES', 'BOOKING_URL',
    ];

    for (const filePath of mp3s) {
        const rel = path.relative(audioRoot, filePath).split(path.sep).join('/');
        const catalogEntry = catalogByFile.get(rel);
        assert.ok(catalogEntry, `${rel} exists in catalog.js`);

        const buf = fs.readFileSync(filePath);
        assert.strictEqual(buf.subarray(0, 3).toString('ascii'), 'ID3', `${rel} starts with ID3 header`);
        assert.strictEqual(buf[3], 3, `${rel} uses ID3v2.3`);
        assert.strictEqual(buf[4], 0, `${rel} uses ID3v2.3.0`);
        assert.notStrictEqual(buf.subarray(buf.length - 128, buf.length - 125).toString('ascii'), 'TAG', `${rel} has no trailing ID3v1 tag`);

        const frames = parseId3v2Frames(buf);
        const frameIds = frames.map((f) => f.id);
        for (const requiredId of requiredIds) {
            assert.ok(frameIds.includes(requiredId), `${rel} contains ${requiredId} frame`);
        }
        for (const forbiddenId of ['TSS', 'TEN', 'TT2', 'TSSE']) {
            assert.ok(!frameIds.includes(forbiddenId), `${rel} omits DAW/encoder frame ${forbiddenId}`);
        }

        const headerSize = ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
        const headerText = buf.subarray(0, 10 + headerSize).toString('latin1');
        for (const forbiddenStr of ['Logic Pro', 'Music 1.', 'iTunNORM', 'iTunPGAP', 'Software']) {
            assert.ok(!headerText.includes(forbiddenStr), `${rel} ID3 header omits "${forbiddenStr}"`);
        }

        const decoded = frames.map(decodeId3v2Frame);
        const byId = (id) => decoded.find((f) => f.id === id);
        const txxxMap = new Map(decoded.filter((f) => f.id === 'TXXX').map((f) => [f.description, f.value]));
        const wxxxMap = new Map(decoded.filter((f) => f.id === 'WXXX').map((f) => [f.description, f.url]));

        assert.strictEqual(byId('TPE1').text, 'ROVA (Rohan Varshney)', `${rel} TPE1`);
        assert.strictEqual(byId('TPE2').text, 'Rohan Varshney (ROVA)', `${rel} TPE2`);
        assert.strictEqual(byId('TPE4').text, 'ROVA (Rohan Varshney)', `${rel} TPE4`);
        assert.strictEqual(byId('TOWN').text, 'Rohan Varshney (ROVA)', `${rel} TOWN`);
        assert.strictEqual(byId('TPUB').text, 'ROVA \u00b7 rohanvarshney.github.io', `${rel} TPUB`);
        assert.strictEqual(byId('TENC').text, 'ROVA (rohanvarshney.github.io)', `${rel} TENC`);
        assert.strictEqual(byId('TYER').text, '2026', `${rel} TYER`);
        assert.ok(byId('TOPE').text.length > 0, `${rel} TOPE non-empty`);
        assert.ok(byId('TOAL').text.length > 0, `${rel} TOAL non-empty`);

        const userFrame = byId('USER');
        assert.strictEqual(userFrame.lang, 'eng', `${rel} USER lang`);
        assert.ok(
            userFrame.text.includes('Rohan Varshney (ROVA)') && userFrame.text.includes('rohanvar@gmail.com'),
            `${rel} USER contains attribution and contact`
        );

        const isRaas = catalogEntry.section === 'raas';
        const expectedSectionUrl = isRaas ? 'https://rohanvarshney.github.io/raas/' : 'https://rohanvarshney.github.io/production/';
        const expectedCanonicalUrl = isRaas
            ? `https://rohanvarshney.github.io/raas/?track=${encodeURIComponent(catalogEntry.id)}#mashups`
            : `https://rohanvarshney.github.io/production/?track=${encodeURIComponent(catalogEntry.id)}#releases`;

        assert.strictEqual(byId('WOAR').url, expectedSectionUrl, `${rel} WOAR`);
        assert.strictEqual(byId('WOAF').url, expectedCanonicalUrl, `${rel} WOAF matches catalog.js id`);
        assert.strictEqual(byId('WPUB').url, 'https://rohanvarshney.github.io/', `${rel} WPUB`);
        assert.strictEqual(byId('WCOM').url, 'https://rohanvarshney.github.io/dj/', `${rel} WCOM`);
        assert.strictEqual(byId('WCOP').url, expectedSectionUrl, `${rel} WCOP`);
        assert.strictEqual(wxxxMap.get('GITHUB_REPO'), 'https://github.com/rohanvarshney/rohanvarshney.github.io', `${rel} WXXX GITHUB_REPO`);
        assert.strictEqual(wxxxMap.get('BOOKING'), 'https://rohanvarshney.github.io/dj/', `${rel} WXXX BOOKING`);

        for (const key of requiredTxxx) {
            assert.ok(txxxMap.has(key) && txxxMap.get(key).length > 0, `${rel} includes TXXX ${key}`);
        }
        assert.strictEqual(txxxMap.get('CANONICAL_URL'), expectedCanonicalUrl, `${rel} TXXX CANONICAL_URL`);
        assert.strictEqual(txxxMap.get('SOURCE_PATH'), `assets/audio/${rel}`, `${rel} TXXX SOURCE_PATH`);

        const { audioPayload } = stripId3Tags(buf);
        assert.ok(audioPayload.length > 4 && audioPayload[0] === 0xff && (audioPayload[1] & 0xe0) === 0xe0, `${rel} MPEG payload starts with valid frame sync`);
    }
});

test('tag-audio-metadata.js parses original sources and round-trips USER and WXXX frames', () => {
    const {
        parseOriginalSources,
        buildId3v23Tag,
        parseId3v2Frames,
        decodeId3v2Frame,
    } = require('../scripts/tag-audio-metadata');

    assert.deepStrictEqual(
        parseOriginalSources('Moves Like Jagger (Maroon 5) × Like I Do (David Guetta & Martin Garrix)'),
        {
            originalArtists: 'Maroon 5 / David Guetta & Martin Garrix',
            originalTitles: 'Moves Like Jagger × Like I Do',
        }
    );
    assert.deepStrictEqual(
        parseOriginalSources('The Catalyst × Faint (Linkin Park)'),
        {
            originalArtists: 'Linkin Park',
            originalTitles: 'The Catalyst × Faint',
        }
    );
    assert.deepStrictEqual(
        parseOriginalSources('Rangilo Maro Dholna (Shubha Mudgal & Sukhwinder Singh) · Hype Edit'),
        {
            originalArtists: 'Shubha Mudgal & Sukhwinder Singh',
            originalTitles: 'Rangilo Maro Dholna',
        }
    );
    assert.deepStrictEqual(
        parseOriginalSources('Ghoomar (Shreya Ghoshal & Swaroop Khan) · Lounge Edit'),
        {
            originalArtists: 'Shreya Ghoshal & Swaroop Khan',
            originalTitles: 'Ghoomar',
        }
    );
    assert.deepStrictEqual(
        parseOriginalSources("It's The Time To Disco (Vasundhara Das, KK, Shaan & Loy Mendonsa) · Custom Stage Routine"),
        {
            originalArtists: 'Vasundhara Das, KK, Shaan & Loy Mendonsa',
            originalTitles: "It's The Time To Disco",
        }
    );
    assert.deepStrictEqual(
        parseOriginalSources('Western Mashup'),
        {
            originalArtists: '',
            originalTitles: '',
        }
    );

    const tagBuf = buildId3v23Tag([
        { id: 'USER', type: 'user', lang: 'eng', text: 'Portfolio preview by Rohan Varshney (ROVA).' },
        { id: 'WXXX', type: 'wxxx', description: 'GITHUB_REPO', url: 'https://github.com/rohanvarshney/rohanvarshney.github.io' },
        { id: 'WXXX', type: 'wxxx', description: 'UNICODE_DESC_\u2605', url: 'https://rohanvarshney.github.io/dj/' },
    ]);
    const decoded = parseId3v2Frames(tagBuf).map(decodeId3v2Frame);
    assert.deepStrictEqual(decoded[0], {
        id: 'USER',
        type: 'user',
        lang: 'eng',
        text: 'Portfolio preview by Rohan Varshney (ROVA).',
    });
    assert.deepStrictEqual(decoded[1], {
        id: 'WXXX',
        type: 'wxxx',
        description: 'GITHUB_REPO',
        url: 'https://github.com/rohanvarshney/rohanvarshney.github.io',
    });
    assert.deepStrictEqual(decoded[2], {
        id: 'WXXX',
        type: 'wxxx',
        description: 'UNICODE_DESC_\u2605',
        url: 'https://rohanvarshney.github.io/dj/',
    });
});

test('portfolio.js hydrateAudioCatalogs() dynamically populates featured player and release list idempotently', () => {
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');

    function makeNode(tag, attrs = {}) {
        const attrMap = { ...attrs };
        const classes = new Set((attrs.class || '').split(/\s+/).filter(Boolean));
        const node = {
            tagName: tag.toUpperCase(),
            children: [],
            hidden: false,
            style: {},
            parentNode: null,
            _textContent: '',
            get className() {
                return [...classes].join(' ');
            },
            set className(val) {
                classes.clear();
                String(val || '').split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
            },
            get textContent() {
                return this._textContent;
            },
            set textContent(val) {
                this._textContent = String(val);
                if (val === '') this.children = [];
            },
            classList: {
                add(c) { classes.add(c); },
                remove(c) { classes.delete(c); },
                toggle(c, f) {
                    const next = typeof f === 'boolean' ? f : !classes.has(c);
                    if (next) classes.add(c); else classes.delete(c);
                    return next;
                },
                contains(c) { return classes.has(c); },
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                if (child && child._isFragment) {
                    child.children.slice().forEach((c) => node.appendChild(c));
                    return child;
                }
                child.parentNode = node;
                node.children.push(child);
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                node.children = node.children.filter((c) => c !== child);
            },
            addEventListener() {},
            removeEventListener() {},
            querySelector(sel) {
                const all = node.querySelectorAll(sel);
                return all[0] || null;
            },
            querySelectorAll(sel) {
                const results = [];
                function visit(n) {
                    for (const child of n.children || []) {
                        if (matches(child, sel)) results.push(child);
                        visit(child);
                    }
                }
                visit(node);
                return results;
            },
        };
        return node;
    }

    function matches(n, sel) {
        return sel.split(',').some((part) => {
            const s = part.trim();
            if (s === '[data-catalog-generated="true"]') return n.getAttribute('data-catalog-generated') === 'true';
            if (s === '[data-player-cover]') return n.hasAttribute('data-player-cover');
            if (s === '[data-player-title]') return n.hasAttribute('data-player-title');
            if (s === '[data-player-meta]') return n.hasAttribute('data-player-meta');
            if (s === '[data-play-toggle]') return n.hasAttribute('data-play-toggle');
            if (s === '[data-waveform]') return n.hasAttribute('data-waveform');
            if (s === '[data-player-time]') return n.hasAttribute('data-player-time');
            if (s === '[data-release-play]') return n.hasAttribute('data-release-play');
            if (s === '[data-playback-mode]') return n.hasAttribute('data-playback-mode');
            if (s === '.release[data-audio-file], .release[data-audio-src]') return n.classList.contains('release') && n.hasAttribute('data-audio-file');
            if (s === '.release.is-active') return n.classList.contains('release') && n.classList.contains('is-active');
            if (s === '.release-title') return n.classList.contains('release-title');
            if (s === '.release-meta') return n.classList.contains('release-meta');
            if (s === '.cover') return n.classList.contains('cover');
            if (s === '.cover img') return false;
            if (s === 'i') return n.tagName === 'I';
            return false;
        });
    }

    const coverEl = makeNode('div', { 'data-player-cover': '' });
    const titleEl = makeNode('h3', { 'data-player-title': '' });
    const metaEl = makeNode('div', { 'data-player-meta': '' });
    const playBtn = makeNode('button', { 'data-play-toggle': '' });
    const waveEl = makeNode('div', { 'data-waveform': '', 'data-bars': '80', 'data-progress': '0' });
    const timeEl = makeNode('span', { 'data-player-time': '' });
    const player = makeNode('article', {
        class: 'player',
        'data-audio-player': '',
        'data-catalog-section': 'production',
        'data-audio-base': '../assets/audio/',
        'data-track-list': '#release-list',
    });
    [coverEl, titleEl, metaEl, playBtn, waveEl, timeEl].forEach((c) => player.appendChild(c));

    const spotifyEmbedLi = makeNode('li', { class: 'release release-embed', 'data-category': 'original' });
    const releaseList = makeNode('ul', { id: 'release-list', 'data-catalog-list': 'production' });
    releaseList.appendChild(spotifyEmbedLi);

    const sandbox = {
        __ROVA_AUDIO_CATALOG: {
            production: [
                {
                    file: 'mashups/western/move-like-i-do.mp3',
                    category: 'mashup',
                    subcategory: 'western',
                    subLabel: 'Western',
                    cover: 'MASHUP',
                    title: 'Move Like I Do',
                    meta: 'Mashup · Test · 2:52',
                    duration: '2:52',
                    peaks: '20,40,60,80',
                    seed: 29,
                    featured: true,
                },
                {
                    file: 'remixes/ghoomaremix.mp3',
                    category: 'mix',
                    subcategory: null,
                    subLabel: null,
                    cover: 'REMIX',
                    title: 'Ghoomar (ROVA Remix)',
                    meta: 'Remix · Test · 2:07',
                    duration: '2:07',
                    peaks: '15,30,45,60',
                    seed: 524,
                    featured: false,
                },
            ],
        },
        document: {
            readyState: 'complete',
            title: 'ROVA Production',
            body: makeNode('body'),
            createElement: (tag) => makeNode(tag),
            createDocumentFragment: () => ({ _isFragment: true, children: [], appendChild(c) { this.children.push(c); } }),
            querySelector: (sel) => (sel === '#release-list' ? releaseList : null),
            querySelectorAll(sel) {
                if (sel === '[data-audio-player][data-catalog-section]' || sel === '[data-audio-player]') return [player];
                if (sel === '[data-catalog-list]') return [releaseList];
                if (sel === '[data-waveform]') return [waveEl];
                return [];
            },
            addEventListener() {},
            removeEventListener() {},
        },
        setTimeout,
        clearTimeout,
        addEventListener() {},
        removeEventListener() {},
    };
    sandbox.window = sandbox;
    vm.runInContext(portfolioJs, vm.createContext(sandbox));

    assert.strictEqual(player.getAttribute('data-audio-file'), 'mashups/western/move-like-i-do.mp3', 'Hydrates featured data-audio-file');
    assert.strictEqual(titleEl.textContent, 'Move Like I Do', 'Hydrates featured title');
    assert.strictEqual(timeEl.textContent, '0:00 / 2:52', 'Hydrates featured time');
    assert.strictEqual(releaseList.children.length, 3, 'Preserves static Spotify embed row and appends 2 catalog rows');
    assert.strictEqual(releaseList.children[0], spotifyEmbedLi, 'Static Spotify embed remains first');
    assert.strictEqual(releaseList.children[1].getAttribute('data-audio-file'), 'mashups/western/move-like-i-do.mp3');
    assert.strictEqual(releaseList.children[2].getAttribute('data-audio-file'), 'remixes/ghoomaremix.mp3');

    // Re-mounting is idempotent (does not duplicate generated rows)
    sandbox.PortfolioPage.mount();
    assert.strictEqual(releaseList.children.length, 3, 'Repeated mount() replaces generated rows without duplicating');
});

test('Core Web Vitals, self-hosted icons, progressive reveal, manifest, 404, llms.txt, unified JSON-LD, and PDF metadata', () => {
    const pages = [
        'index.html',
        path.join('dj', 'index.html'),
        path.join('production', 'index.html'),
        path.join('raas', 'index.html'),
    ];
    const allIconClasses = new Set();

    for (const relPath of pages) {
        const html = fs.readFileSync(path.join(__dirname, '..', relPath), 'utf8');
        assert.ok(!html.includes('maxcdn.bootstrapcdn.com'), `${relPath} removes external Font Awesome CDN`);
        assert.ok(!html.includes('IE=edge'), `${relPath} removes obsolete X-UA-Compatible meta`);
        assert.ok(!html.includes('shrink-to-fit=no'), `${relPath} removes obsolete shrink-to-fit=no`);
        assert.ok(!html.includes('logo.ico'), `${relPath} removes duplicate logo.ico link`);
        assert.ok(html.includes('icons.css'), `${relPath} loads self-hosted icons.css`);
        assert.ok(html.includes('rel="manifest" href="/site.webmanifest"'), `${relPath} links site.webmanifest`);

        for (const m of html.matchAll(/\bfa-([a-z0-9-]+)\b/g)) {
            if (m[1] !== 'spin') {
                allIconClasses.add(`fa-${m[1]}`);
            }
        }

        const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
        const webPageNode = jsonLd['@graph'].find((n) => ['ProfilePage', 'WebPage', 'CollectionPage'].includes(n['@type']));
        assert.ok(webPageNode && webPageNode.inLanguage === 'en-US', `${relPath} JSON-LD sets inLanguage`);
        assert.ok(webPageNode && /^\d{4}-\d{2}-\d{2}$/.test(webPageNode.dateModified || ''), `${relPath} JSON-LD sets dateModified`);
        assert.ok(webPageNode && webPageNode.primaryImageOfPage && webPageNode.primaryImageOfPage.url, `${relPath} JSON-LD sets primaryImageOfPage`);
    }

    for (const jsRel of [path.join('assets', 'js', 'portfolio.js'), path.join('assets', 'js', 'site-player.js')]) {
        const js = fs.readFileSync(path.join(__dirname, '..', jsRel), 'utf8');
        for (const m of js.matchAll(/\bfa-([a-z0-9-]+)\b/g)) {
            if (m[1] !== 'spin') {
                allIconClasses.add(`fa-${m[1]}`);
            }
        }
    }

    const iconsCss = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'icons.css'), 'utf8');
    for (const cls of allIconClasses) {
        assert.ok(iconsCss.includes(`.${cls}::before`), `icons.css defines .${cls}::before`);
    }
    assert.ok(iconsCss.includes('.fa-spin'), 'icons.css defines .fa-spin');

    // Progressive .reveal default visibility
    const portfolioCss = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');
    assert.match(portfolioCss, /\.reveal\s*\{[^}]*opacity:\s*1;/, '.reveal defaults to visible (opacity: 1)');
    assert.match(portfolioCss, /html\.js-reveal\s+\.reveal:not\(\.in\)\s*\{[^}]*opacity:\s*0;/, 'Only hides .reveal when html.js-reveal is active');

    // Optimized images & self-hosted us-atlas TopoJSON
    assert.ok(fs.statSync(path.join(__dirname, '..', 'assets', 'logo-nav.png')).size < 20 * 1024, 'assets/logo-nav.png is under 20KB');
    assert.ok(fs.statSync(path.join(__dirname, '..', 'assets', 'img', 'kittylogo.png')).size < 20 * 1024, 'assets/img/kittylogo.png is under 20KB');
    for (const webpRel of [
        path.join('assets', 'img', 'faces', 'rohan.webp'),
        path.join('assets', 'img', 'faces', 'dj1.webp'),
        path.join('assets', 'img', 'faces', 'dj2.webp'),
        path.join('assets', 'img', 'favicon-512x512.png'),
    ]) {
        assert.ok(fs.existsSync(path.join(__dirname, '..', webpRel)), `${webpRel} exists`);
    }
    const topoPath = path.join(__dirname, '..', 'assets', 'data', 'states-albers-10m.json');
    assert.ok(fs.existsSync(topoPath), 'Self-hosted us-atlas TopoJSON exists');
    const raasHtml = fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8');
    assert.ok(raasHtml.includes('../assets/data/states-albers-10m.json'), 'raas/index.html loads self-hosted TopoJSON');
    assert.ok(!raasHtml.includes('cdn.jsdelivr.net'), 'raas/index.html removes cdn.jsdelivr.net dependency');

    // Homepage semantic HTML & unified JSON-LD
    const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('<footer class="site-footer">'), 'index.html includes semantic footer');
    assert.ok(indexHtml.includes('media="print" onload="this.media=\'all\'"'), 'index.html loads Caveat font asynchronously');
    const indexLd = JSON.parse(indexHtml.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
    assert.strictEqual(
        indexLd['@graph'].filter((n) => n['@type'] === 'WebApplication').length,
        3,
        'index.html JSON-LD includes WebApplication nodes for FuzzArchives, SpotKit, and Beli Normalization'
    );

    // Subpages: headings, mailto links, buttons instead of href="#", unified #person / #rova
    const djHtml = fs.readFileSync(path.join(__dirname, '..', 'dj', 'index.html'), 'utf8');
    assert.ok(djHtml.includes('<h1 class="title">DJ ROVA<span class="cursor"></span></h1>'), 'dj/index.html uses descriptive H1');
    assert.ok(djHtml.includes('href="mailto:rohanvar@gmail.com?subject=DJ%20Booking%20Inquiry"'), 'dj/index.html uses real mailto href');
    assert.ok(!djHtml.includes('href="#"'), 'dj/index.html has no placeholder href="#" links');
    const djLd = JSON.parse(djHtml.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
    const djPerson = djLd['@graph'].find((n) => n['@type'] === 'Person');
    assert.ok(!djPerson.jobTitle, 'dj/index.html #person does not conflict with root jobTitle');
    assert.ok(djLd['@graph'].some((n) => n['@id'] === 'https://rohanvarshney.github.io/#rova'), 'dj/index.html uses shared #rova @id');

    const prodHtml = fs.readFileSync(path.join(__dirname, '..', 'production', 'index.html'), 'utf8');
    assert.ok(prodHtml.includes('<h1 class="title">ROVA Production<span class="cursor"></span></h1>'), 'production/index.html uses descriptive H1');
    assert.ok(prodHtml.includes('href="mailto:rohanvar@gmail.com?subject=Production%20Collab"'), 'production/index.html uses real mailto href');
    assert.ok(!prodHtml.includes('TODO:'), 'production/index.html removes leftover TODO comment');
    const prodLd = JSON.parse(prodHtml.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
    const prodPerson = prodLd['@graph'].find((n) => n['@type'] === 'Person');
    assert.ok(!prodPerson.jobTitle, 'production/index.html #person does not conflict with root jobTitle');

    // Manifest, 404, llms.txt, resume.pdf metadata
    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'site.webmanifest'), 'utf8'));
    assert.strictEqual(manifest.start_url, '/');
    assert.strictEqual(manifest.icons.length, 2);

    const notFoundHtml = fs.readFileSync(path.join(__dirname, '..', '404.html'), 'utf8');
    assert.ok(notFoundHtml.includes('<meta name="robots" content="noindex, follow">'), '404.html sets noindex, follow');

    const llmsTxt = fs.readFileSync(path.join(__dirname, '..', 'llms.txt'), 'utf8');
    assert.ok(llmsTxt.includes('https://rohanvarshney.github.io/'), 'llms.txt references site URL');
    assert.ok(!llmsTxt.includes('.mp3') && !llmsTxt.includes('/assets/audio/'), 'llms.txt does not leak private audio asset paths');

    const resumeBytes = fs.readFileSync(path.join(__dirname, '..', 'resume.pdf')).toString('latin1');
    assert.ok(resumeBytes.includes('/Title') && resumeBytes.includes('/Author'), 'resume.pdf contains Title and Author PDF metadata');
    assert.ok(resumeBytes.includes('\\000R\\000e\\000s\\000u\\000m\\000e'), 'resume.pdf Title uses unaccented Resume');
    assert.ok(!resumeBytes.includes('\\000R\\000\xe9'), 'resume.pdf Title does not use accented Resume');

    for (const relPath of ['index.html', '404.html', 'dj/index.html', 'production/index.html', 'raas/index.html', 'llms.txt']) {
        const content = fs.readFileSync(path.join(__dirname, '..', relPath), 'utf8');
        assert.doesNotMatch(
            content,
            /r(?:é|&eacute;)sum(?:e|é|&eacute;)|resum(?:é|&eacute;)/i,
            `${relPath} uses unaccented Resume`
        );
    }
});

test('catalog.js and sync-audio-releases.js assign deterministic, unique slug IDs to all Production and Raas tracks', () => {
    const syncModule = require(path.join(__dirname, '..', 'scripts', 'sync-audio-releases.js'));
    assert.strictEqual(typeof syncModule.assignUniqueTrackIds, 'function', 'Exports assignUniqueTrackIds');
    assert.strictEqual(typeof syncModule.slugify, 'function', 'Exports slugify');

    const deduped = syncModule.assignUniqueTrackIds([
        { relPath: 'a.mp3', title: 'Same Song' },
        { relPath: 'b.mp3', title: 'Same Song' },
        { relPath: 'c.mp3', title: 'Same Song' },
    ]);
    assert.deepStrictEqual(
        deduped.map((t) => t.id),
        ['same-song', 'same-song-2', 'same-song-3'],
        'Deduplicates colliding slugs deterministically'
    );

    const catalogJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'audio', 'catalog.js'), 'utf8');
    const catalogSandbox = { window: {} };
    catalogSandbox.window = catalogSandbox;
    vm.runInContext(catalogJs, vm.createContext(catalogSandbox));
    const catalog = catalogSandbox.__ROVA_AUDIO_CATALOG;

    assert.strictEqual(catalog.production.length, 23, 'Has 23 Production tracks');
    assert.strictEqual(catalog.raas.length, 12, 'Has 12 Raas tracks');

    for (const [sectionName, list] of [['production', catalog.production], ['raas', catalog.raas]]) {
        const seen = new Set();
        for (const track of list) {
            assert.match(track.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${sectionName} track ${track.title} has URL-safe slug id`);
            assert.ok(!seen.has(track.id), `${sectionName} track id is unique: ${track.id}`);
            seen.add(track.id);
        }
    }
});

test('production/index.html and raas/index.html include Share buttons in media players without var(-- in raas inline CSS', () => {
    const prodHtml = fs.readFileSync(path.join(__dirname, '..', 'production', 'index.html'), 'utf8');
    const raasHtml = fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8');

    const prodPlayer = prodHtml.match(/<article class="player"[\s\S]*?<\/article>/);
    const raasPlayer = raasHtml.match(/<article class="player"[\s\S]*?<\/article>/);

    assert.ok(prodPlayer && prodPlayer[0].includes('data-player-share'), 'Production player has [data-player-share] button');
    assert.ok(raasPlayer && raasPlayer[0].includes('data-player-share'), 'Raas player has [data-player-share] button');
    assert.ok(!raasHtml.includes('var(--'), 'Raas inline CSS does not use var(-- custom properties');
});

test('portfolio.js deep-links ?track=<slug> on Production and Raas in loop mode, filters category, and shares track URLs', async () => {
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');
    const catalogJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'audio', 'catalog.js'), 'utf8');
    const catalogSandbox = { window: {} };
    catalogSandbox.window = catalogSandbox;
    vm.runInContext(catalogJs, vm.createContext(catalogSandbox));
    const fullCatalog = catalogSandbox.__ROVA_AUDIO_CATALOG;

    function runDeepLinkScenario({ pathname, search, section, hasFilters }) {
        function createClassList(initial = []) {
            const set = new Set(initial);
            return {
                add(c) { set.add(c); },
                remove(c) { set.delete(c); },
                toggle(c, f) {
                    const next = typeof f === 'boolean' ? f : !set.has(c);
                    if (next) set.add(c); else set.delete(c);
                    return next;
                },
                contains(c) { return set.has(c); },
            };
        }

        function createEl(tag, attrs = {}, text = '') {
            const attrMap = Object.assign({}, attrs);
            const listeners = {};
            const el = {
                tagName: tag.toUpperCase(),
                children: [],
                hidden: false,
                style: {},
                scrollTop: 0,
                scrollHeight: 800,
                clientHeight: 400,
                offsetTop: 120,
                parentNode: null,
                _text: text,
                _scrolledIntoView: false,
                classList: createClassList((attrs.class || '').split(/\s+/).filter(Boolean)),
                get className() { return Array.from(el.classList).join(' '); },
                set className(val) {
                    el.classList = createClassList(String(val || '').split(/\s+/).filter(Boolean));
                },
                get textContent() { return el._text; },
                set textContent(val) {
                    el._text = String(val);
                    if (val === '') el.children = [];
                },
                get innerHTML() { return el._innerHTML || el._text; },
                set innerHTML(val) { el._innerHTML = String(val); },
                getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
                setAttribute(k, v) { attrMap[k] = String(v); },
                removeAttribute(k) { delete attrMap[k]; },
                hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
                appendChild(child) {
                    if (child && child._isFragment) {
                        child.children.slice().forEach((c) => el.appendChild(c));
                        return child;
                    }
                    child.parentNode = el;
                    el.children.push(child);
                    return child;
                },
                removeChild(child) {
                    child.parentNode = null;
                    el.children = el.children.filter((c) => c !== child);
                },
                addEventListener(type, fn) {
                    listeners[type] = listeners[type] || [];
                    listeners[type].push(fn);
                },
                removeEventListener() {},
                trigger(type, ev) {
                    (listeners[type] || []).forEach((fn) => fn(ev || {}));
                },
                scrollIntoView() { el._scrolledIntoView = true; },
                closest(sel) {
                    let cur = el;
                    while (cur) {
                        if (sel === '.release' && cur.classList && cur.classList.contains('release')) return cur;
                        if (sel === '.reveal' && cur.classList && cur.classList.contains('reveal')) return cur;
                        if (sel === 'section' && cur.tagName === 'SECTION') return cur;
                        if (sel === '[data-release-scroll-wrap]' && cur.hasAttribute && cur.hasAttribute('data-release-scroll-wrap')) return cur;
                        cur = cur.parentNode;
                    }
                    return null;
                },
                querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
                querySelectorAll(sel) {
                    const out = [];
                    function visit(node) {
                        for (const c of node.children || []) {
                            if (matchesSel(c, sel)) out.push(c);
                            visit(c);
                        }
                    }
                    visit(el);
                    return out;
                },
            };
            return el;
        }

        function matchesSel(n, sel) {
            return sel.split(',').some((part) => {
                const s = part.trim();
                if (s === '[data-catalog-generated="true"]') return n.getAttribute('data-catalog-generated') === 'true';
                if (s === '[data-player-cover]') return n.hasAttribute('data-player-cover');
                if (s === '[data-player-kicker]') return n.hasAttribute('data-player-kicker');
                if (s === '[data-player-title]') return n.hasAttribute('data-player-title');
                if (s === '[data-player-meta]') return n.hasAttribute('data-player-meta');
                if (s === '[data-play-toggle]') return n.hasAttribute('data-play-toggle');
                if (s === '[data-player-share]') return n.hasAttribute('data-player-share');
                if (s === '[data-waveform]') return n.hasAttribute('data-waveform');
                if (s === '[data-player-time]') return n.hasAttribute('data-player-time');
                if (s === '[data-playback-mode]') return n.hasAttribute('data-playback-mode');
                if (s === '[data-release-play]') return n.hasAttribute('data-release-play');
                if (s === '.release[data-audio-file], .release[data-audio-src]') return n.classList.contains('release') && n.hasAttribute('data-audio-file');
                if (s === '.release.is-active') return n.classList.contains('release') && n.classList.contains('is-active');
                if (s === '.release-title') return n.classList.contains('release-title');
                if (s === '.release-meta') return n.classList.contains('release-meta');
                if (s === '.cover') return n.classList.contains('cover');
                if (s === 'i') return n.tagName === 'I';
                if (s === 'span') return n.tagName === 'SPAN';
                if (s === '[data-category]') return n.hasAttribute('data-category');
                if (s === '[data-filter]') return n.hasAttribute('data-filter');
                return false;
            });
        }

        const coverEl = createEl('div', { 'data-player-cover': '' });
        const kickerEl = createEl('div', { 'data-player-kicker': '' }, 'Featured Track');
        const titleEl = createEl('h3', { 'data-player-title': '' });
        const metaEl = createEl('div', { 'data-player-meta': '' });
        const playBtn = createEl('button', { 'data-play-toggle': '' });
        playBtn.appendChild(createEl('i', { class: 'fa fa-play' }));
        const loopBtn = createEl('button', {
            'data-playback-mode': 'loop',
            'aria-pressed': 'false',
        });
        const continueBtn = createEl('button', {
            'data-playback-mode': 'continue',
            'aria-pressed': 'true',
        });
        const shareBtn = createEl('button', { 'data-player-share': '' }, 'Share');
        const waveEl = createEl('div', { 'data-waveform': '', 'data-bars': '80', 'data-progress': '0' });
        const timeEl = createEl('span', { 'data-player-time': '' });

        const player = createEl('article', {
            class: 'player',
            'data-audio-player': '',
            'data-catalog-section': section,
            'data-audio-base': '../assets/audio/',
            'data-analytics-category': section,
            'data-analytics-event': section === 'raas' ? 'raas_audio_play' : 'production_audio_play',
            'data-track-list': '#track-list',
        });
        [coverEl, kickerEl, loopBtn, continueBtn, shareBtn, titleEl, metaEl, playBtn, waveEl, timeEl].forEach((c) => player.appendChild(c));

        const listEl = createEl('ul', {
            id: 'track-list',
            class: 'release-list is-scrollable',
            'data-catalog-list': section,
            'data-scroll-categories': 'original mashup',
        });
        if (section === 'production') {
            listEl.appendChild(createEl('li', { class: 'release release-embed', 'data-category': 'original' }));
        }

        const revealSection = createEl('section', { class: 'section reveal' });
        revealSection.appendChild(player);
        revealSection.appendChild(listEl);

        const filterGroup = createEl('div', { 'data-filter-group': '#track-list' });
        const origChip = createEl('button', { 'data-filter': 'original', 'aria-pressed': 'true' }, 'Originals');
        const mixChip = createEl('button', { 'data-filter': 'mix', 'aria-pressed': 'false' }, 'Mixes & Edits');
        const mashupChip = createEl('button', { 'data-filter': 'mashup', 'aria-pressed': 'false' }, 'Mashups');
        [origChip, mixChip, mashupChip].forEach((c) => filterGroup.appendChild(c));

        const copied = [];
        const tracked = [];
        const replaceStateCalls = [];
        const syncRouteKeys = [];
        const bannerText = createEl('span', { id: 'coming-soon-text' });
        const banner = createEl('div', { id: 'coming-soon-banner' });

        const locationObj = {
            origin: 'https://rohanvarshney.github.io',
            pathname,
            search,
            hash: '',
            protocol: 'https:',
            get href() { return this.origin + this.pathname + this.search + this.hash; },
        };

        const sandbox = {
            __ROVA_AUDIO_CATALOG: fullCatalog,
            location: locationObj,
            isSecureContext: true,
            URL,
            URLSearchParams,
            history: {
                state: null,
                replaceState(st, title, url) {
                    replaceStateCalls.push(url);
                    const parsed = new URL(url);
                    locationObj.pathname = parsed.pathname;
                    locationObj.search = parsed.search;
                },
            },
            SiteRouter: {
                normalizePathname: (p) => (p.endsWith('/') ? p : p + '/'),
                syncRouteKey: () => syncRouteKeys.push(locationObj.pathname + locationObj.search),
            },
            navigator: {
                clipboard: {
                    writeText(text) {
                        copied.push(text);
                        return Promise.resolve();
                    },
                },
            },
            trackAnalyticsEvent(name, params) {
                tracked.push({ name, params });
            },
            Audio: function () {
                this.paused = true;
                this.ended = false;
                this.currentTime = 0;
                this.duration = 120;
                this.addEventListener = () => {};
                this.play = () => { this.paused = false; return Promise.resolve(); };
                this.pause = () => { this.paused = true; };
            },
            document: {
                readyState: 'complete',
                title: 'Test',
                body: createEl('body'),
                documentElement: { classList: createClassList() },
                createElement: (tag) => createEl(tag),
                createDocumentFragment: () => ({ _isFragment: true, children: [], appendChild(c) { this.children.push(c); } }),
                getElementById: (id) => (id === 'coming-soon-banner' ? banner : (id === 'coming-soon-text' ? bannerText : null)),
                querySelector: (sel) => {
                    if (sel === '#track-list') return listEl;
                    if (sel === '[data-audio-player][data-shared-track="true"]') {
                        return player.getAttribute('data-shared-track') === 'true' ? player : null;
                    }
                    return null;
                },
                querySelectorAll(sel) {
                    if (sel === '[data-audio-player][data-catalog-section]' || sel === '[data-audio-player]') return [player];
                    if (sel === '[data-catalog-list]') return [listEl];
                    if (sel === '[data-waveform]') return [waveEl];
                    if (sel === '[data-filter-group]') return hasFilters ? [filterGroup] : [];
                    if (sel === '#track-list [data-category]') return listEl.querySelectorAll('[data-category]');
                    if (sel === '.reveal') return [revealSection];
                    return [];
                },
                addEventListener() {},
                removeEventListener() {},
            },
            setTimeout,
            clearTimeout,
            addEventListener() {},
            removeEventListener() {},
        };
        sandbox.window = sandbox;
        vm.runInContext(portfolioJs, vm.createContext(sandbox));

        return {
            player, kickerEl, titleEl, loopBtn, continueBtn, shareBtn, listEl,
            revealSection, origChip, mixChip, mashupChip, playBtn,
            copied, tracked, replaceStateCalls, syncRouteKeys, locationObj,
        };
    }

    // 1. Production deep-link to a mashup by slug
    const prodMashup = runDeepLinkScenario({
        pathname: '/production/',
        search: '?track=beautiful-raat',
        section: 'production',
        hasFilters: true,
    });
    assert.strictEqual(prodMashup.titleEl.textContent, 'Beautiful Raat', 'Hydrates Beautiful Raat from ?track=beautiful-raat');
    assert.strictEqual(prodMashup.kickerEl.textContent, 'Shared Track', 'Marks kicker as Shared Track');
    assert.strictEqual(prodMashup.loopBtn.getAttribute('aria-pressed'), 'true', 'Sets Loop mode on');
    assert.strictEqual(prodMashup.continueBtn.getAttribute('aria-pressed'), 'false', 'Sets Continue mode off');
    assert.strictEqual(prodMashup.mashupChip.getAttribute('aria-pressed'), 'true', 'Auto-selects Mashups filter chip');
    assert.strictEqual(prodMashup.origChip.getAttribute('aria-pressed'), 'false', 'Deselects Originals chip');
    assert.ok(prodMashup.revealSection.classList.contains('in'), 'Reveals shared player section');
    assert.ok(prodMashup.revealSection._scrolledIntoView, 'Scrolls shared player section into view');

    // Click Share button on Production
    prodMashup.shareBtn.trigger('click');
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(prodMashup.copied[0], 'https://rohanvarshney.github.io/production/?track=beautiful-raat#releases');
    assert.ok(prodMashup.tracked.some((e) => e.name === 'production_audio_share' && e.params.track_id === 'beautiful-raat'));

    // Click another row -> updates URL query param live
    const ghoomarBtn = prodMashup.listEl.querySelectorAll('[data-release-play]').find((_, i, arr) => i === arr.length - 2);
    ghoomarBtn.trigger('click');
    assert.strictEqual(prodMashup.locationObj.search, '?track=ghoomar-rova-remix', 'Updates ?track= when clicking another track');
    assert.ok(prodMashup.syncRouteKeys.length > 0, 'Syncs SiteRouter route key');

    // 2. Raas deep-link overrides Raas default Continue -> Loop
    const raasDeep = runDeepLinkScenario({
        pathname: '/raas/',
        search: '?track=feel-so-raas',
        section: 'raas',
        hasFilters: false,
    });
    assert.strictEqual(raasDeep.titleEl.textContent, 'Feel So Raas', 'Hydrates Feel So Raas from ?track=feel-so-raas');
    assert.strictEqual(raasDeep.kickerEl.textContent, 'Shared Track', 'Marks Raas kicker as Shared Track');
    assert.strictEqual(raasDeep.loopBtn.getAttribute('aria-pressed'), 'true', 'Forces Loop mode on Raas deep-link');
    assert.strictEqual(raasDeep.continueBtn.getAttribute('aria-pressed'), 'false', 'Turns Continue mode off on Raas deep-link');

    raasDeep.shareBtn.trigger('click');
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(raasDeep.copied[0], 'https://rohanvarshney.github.io/raas/?track=feel-so-raas#mashups');
    assert.ok(raasDeep.tracked.some((e) => e.name === 'raas_audio_share' && e.params.track_id === 'feel-so-raas'));

    // 3. 1-based numeric index fallback & unknown ?track= fallback
    const raasNumeric = runDeepLinkScenario({
        pathname: '/raas/',
        search: '?track=2',
        section: 'raas',
        hasFilters: false,
    });
    assert.strictEqual(raasNumeric.titleEl.textContent, 'Tongue Tied Greedy', 'Supports 1-based numeric index fallback');
    assert.strictEqual(raasNumeric.locationObj.search, '?track=tongue-tied-greedy', 'Canonicalizes numeric ?track=2 to slug');

    const prodUnknown = runDeepLinkScenario({
        pathname: '/production/',
        search: '?track=does-not-exist',
        section: 'production',
        hasFilters: true,
    });
    assert.strictEqual(prodUnknown.titleEl.textContent, 'Move Like I Do', 'Unknown ?track= falls back to featured track');
    assert.strictEqual(prodUnknown.kickerEl.textContent, 'Featured Track', 'Unknown ?track= keeps Featured Track kicker');
});

test('SitePlayer mini-player Share button copies track URL, syncs query param only on source page, and SiteRouter caches base path', async () => {
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');

    function makeNode(tag, attrs = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        const set = new Set((attrs.class || '').split(/\s+/).filter(Boolean));
        const node = {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            children: [],
            childNodes: [],
            attributes: [],
            style: {},
            hidden: false,
            disabled: false,
            parentNode: null,
            classList: {
                add: (...c) => c.forEach((x) => set.add(x)),
                remove: (...c) => c.forEach((x) => set.delete(x)),
                contains: (c) => set.has(c),
                toggle: (c, f) => {
                    const next = f === undefined ? !set.has(c) : Boolean(f);
                    if (next) set.add(c); else set.delete(c);
                    return next;
                },
            },
            _text: '',
            get textContent() { return this._text; },
            set textContent(v) { this._text = String(v); if (v === '') { this.children = []; this.childNodes = []; } },
            set innerHTML(html) {
                this._innerHTML = html;
                this._byAttr = {
                    '[data-sp-progress]': makeNode('div', { 'data-sp-progress': '' }),
                    '[data-sp-progress-fill]': makeNode('div', { 'data-sp-progress-fill': '' }),
                    '[data-sp-prev]': makeNode('button', { 'data-sp-prev': '' }),
                    '[data-sp-play]': (() => { const b = makeNode('button', { 'data-sp-play': '' }); b.appendChild(makeNode('i', { class: 'fa fa-play' })); return b; })(),
                    '[data-sp-next]': makeNode('button', { 'data-sp-next': '' }),
                    '[data-sp-cover]': makeNode('div', { 'data-sp-cover': '' }),
                    '[data-sp-title]': makeNode('span', { 'data-sp-title': '' }),
                    '[data-sp-source]': makeNode('a', { 'data-sp-source': '', href: '/' }),
                    '[data-sp-meta]': makeNode('div', { 'data-sp-meta': '' }),
                    '[data-sp-time]': makeNode('span', { 'data-sp-time': '' }),
                    '[data-sp-share]': (() => { const b = makeNode('button', { 'data-sp-share': '' }); b.appendChild(makeNode('i', { class: 'fa fa-share-alt' })); return b; })(),
                    '[data-sp-close]': makeNode('button', { 'data-sp-close': '' }),
                };
                this._modeButtons = [
                    makeNode('button', { 'data-sp-mode': 'loop', 'aria-pressed': 'false' }),
                    makeNode('button', { 'data-sp-mode': 'continue', 'aria-pressed': 'true' }),
                ];
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) { attrMap[k] = String(v); if (k === 'id') this.id = String(v); },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) { child.parentNode = this; this.children.push(child); this.childNodes = this.children; return child; },
            removeChild(child) { child.parentNode = null; this.children = this.children.filter((c) => c !== child); this.childNodes = this.children; },
            addEventListener(type, fn) { listeners[type] = listeners[type] || []; listeners[type].push(fn); },
            trigger(type, ev = {}) { (listeners[type] || []).forEach((fn) => fn(ev)); },
            querySelector(sel) {
                if (this._byAttr && this._byAttr[sel]) return this._byAttr[sel];
                if (sel === 'i') return this.children.find((c) => c.tagName === 'I') || null;
                return null;
            },
            querySelectorAll(sel) { return sel === '[data-sp-mode]' ? (this._modeButtons || []) : []; },
        };
        return node;
    }

    const copied = [];
    const tracked = [];
    const loc = {
        origin: 'https://rohanvarshney.github.io',
        pathname: '/dj/',
        search: '',
        hash: '',
        protocol: 'https:',
        get href() { return this.origin + this.pathname + this.search + this.hash; },
    };
    const body = makeNode('body');
    const head = makeNode('head');
    const sandbox = {
        window: null,
        location: loc,
        isSecureContext: true,
        URL,
        history: {
            state: null,
            replaceState(st, t, url) {
                const u = new URL(url);
                loc.pathname = u.pathname;
                loc.search = u.search;
            },
            pushState() {},
        },
        navigator: {
            userAgent: 'Mozilla/5.0',
            clipboard: {
                writeText(val) {
                    copied.push(val);
                    return Promise.resolve();
                },
            },
        },
        Audio: function () {
            this.paused = true;
            this.ended = false;
            this.currentTime = 0;
            this.duration = 100;
            this.addEventListener = () => {};
            this.play = () => { this.paused = false; return Promise.resolve(); };
            this.pause = () => { this.paused = true; };
        },
        document: {
            readyState: 'loading',
            title: 'DJ ROVA',
            body,
            head,
            documentElement: { style: {} },
            createElement: (tag) => makeNode(tag),
            getElementById: (id) => body.children.find((c) => c.id === id) || null,
            querySelector: () => null,
            querySelectorAll: () => [],
            addEventListener: () => {},
        },
        setTimeout,
        clearTimeout,
        trackAnalyticsEvent: (name, params) => tracked.push({ name, params }),
        bindAnalyticsLinks: () => {},
    };
    sandbox.window = sandbox;
    vm.runInNewContext(sitePlayerJs, sandbox);

    sandbox.SitePlayer.playFromPage({
        source: {
            pagePath: '/production/',
            pageLabel: 'Production',
            sectionHash: '#releases',
            analyticsCategory: 'production',
            playEventName: 'production_audio_play',
            audioEventPrefix: 'production_audio',
            album: 'ROVA Production',
        },
        track: {
            id: 'beautiful-raat',
            url: 'https://rohanvarshney.github.io/assets/audio/mashups/indo-western-fusion/beautiful-raat.mp3',
            trackFile: 'mashups/indo-western-fusion/beautiful-raat.mp3',
            title: 'Beautiful Raat',
            meta: 'Mashup · 3:21',
            durationLabel: '3:21',
        },
        queue: [],
        queueIndex: 0,
        playbackMode: 'loop',
    });

    assert.strictEqual(loc.search, '', 'Does not mutate /dj/ URL when playing a Production track from mini-player');
    const bar = sandbox.document.getElementById('site-player-bar');
    assert.strictEqual(
        bar.querySelector('[data-sp-source]').getAttribute('href'),
        '/production/?track=beautiful-raat#releases',
        'Mini-player source badge links directly to the playing track query param'
    );

    bar.querySelector('[data-sp-share]').trigger('click');
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(copied[0], 'https://rohanvarshney.github.io/production/?track=beautiful-raat#releases');
    assert.strictEqual(loc.search, '', 'Still does not mutate /dj/ URL on mini-player Share');
    assert.ok(tracked.some((e) => e.name === 'production_audio_share' && e.params.share_source === 'mini_player'));
});

test('portrait ambiance beatgrid-cues renders scrolling top/bottom beatgrid waveforms, bar numbers, hot-cue flags, and playheads within bounds', () => {
    const jsPath = path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    function runBeatgridAtSize(w, h, pad) {
        const totalW = w + pad * 2;
        const totalH = h + pad * 2;
        const strokes = [];
        const fills = [];
        const texts = [];
        const arcs = [];
        let currentPoints = null;

        const makeEl = (rect) => ({
            style: {},
            classList: { add() {}, remove() {}, contains() { return false; } },
            setAttribute() {},
            getAttribute() { return null; },
            addEventListener() {},
            removeEventListener() {},
            getBoundingClientRect: () => rect,
        });

        const host = makeEl({ left: 0, top: 0, width: w, height: h });
        const wrapper = makeEl({ left: 0, top: 0, width: w, height: h });
        const canvas = makeEl({ left: -pad, top: -pad, width: totalW, height: totalH });
        const image = makeEl({ left: 0, top: 0, width: w, height: h });

        const ctx = {
            font: '',
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 1,
            lineCap: 'butt',
            textAlign: '',
            textBaseline: '',
            save() {},
            restore() {},
            setTransform() {},
            clearRect() {},
            beginPath() { currentPoints = []; },
            closePath() {},
            moveTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            lineTo(x, y) { if (currentPoints) currentPoints.push({ x, y }); },
            arcTo(x1, y1, x2, y2) {
                if (currentPoints) {
                    currentPoints.push({ x: x1, y: y1 });
                    currentPoints.push({ x: x2, y: y2 });
                }
            },
            arc(x, y, rad) {
                arcs.push({ x, y, rad });
                currentPoints = null;
            },
            fill() {
                if (currentPoints && currentPoints.length > 0) {
                    fills.push({ points: currentPoints, fillStyle: ctx.fillStyle });
                }
            },
            stroke() {
                if (currentPoints && currentPoints.length > 0) {
                    strokes.push({ points: currentPoints, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
                }
            },
            fillText(text, x, y) {
                texts.push({ text: String(text), x, y, font: ctx.font });
            },
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
        };
        canvas.getContext = () => ctx;

        host.querySelector = (sel) => {
            if (sel === '.image-wrapper') return wrapper;
            if (sel === '[data-ambiance-canvas]') return canvas;
            if (sel === '.profile-image') return image;
            return null;
        };

        const winObj = {
            devicePixelRatio: 1,
            matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
            addEventListener() {},
            removeEventListener() {},
            requestAnimationFrame: () => 1,
            cancelAnimationFrame() {},
        };
        winObj.window = winObj;

        const sandbox = {
            window: winObj,
            document: {
                readyState: 'complete',
                hidden: false,
                querySelector: (sel) => (sel === '[data-ambiance-host]' ? host : null),
                addEventListener() {},
                removeEventListener() {},
            },
            // Math.random = 0.70 => floor(0.70 * 16) = 11 ('beatgrid-cues')
            Math: Object.create(Math, { random: { value: () => 0.70 } }),
        };

        vm.runInNewContext(jsContent, sandbox);
        const ctrl = winObj.PortraitAmbiance.init();
        const beatgridIdx = winObj.PortraitAmbiance.STYLES.findIndex((s) => s.id === 'beatgrid-cues');
        assert.ok(beatgridIdx !== -1, 'beatgrid-cues style exists');

        const textPositionsByFrame = [];
        const barXSnapshots = [];
        for (const dt of [0.016, 0.6, 1.2]) {
            strokes.length = 0;
            fills.length = 0;
            texts.length = 0;
            arcs.length = 0;
            ctrl.setStyleIndex(beatgridIdx);
            ctrl.renderFrame(dt);

            const totalStrokeVertices = strokes.reduce((acc, s) => acc + s.points.length, 0);
            assert.ok(
                strokes.length >= 6 && strokes.length <= 36,
                `Batches waveform & beatgrid into few stroke calls (${strokes.length}) on dt=${dt}`
            );
            assert.ok(
                totalStrokeVertices >= 80,
                `Renders dense waveform & beatgrid geometry (${totalStrokeVertices} vertices) on dt=${dt}`
            );
            assert.ok(fills.length >= 2, `Renders playhead caps and cue flags on dt=${dt}`);
            assert.ok(texts.length >= 2, `Renders bar numbers on dt=${dt}`);

            const sampleXs = [];
            for (const s of strokes) {
                for (const pt of s.points) {
                    if (s.lineWidth >= 2.0) {
                        sampleXs.push(pt.x.toFixed(1));
                    }
                    assert.ok(
                        pt.x >= 0 && pt.x <= totalW && pt.y >= 0 && pt.y <= totalH,
                        `Stroke point (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) stays within [${totalW}x${totalH}]`
                    );
                    assert.ok(
                        pt.y < pad || pt.y > pad + h,
                        `Stroke point y=${pt.y.toFixed(1)} stays in top/bottom strips outside portrait [${pad}, ${pad + h}]`
                    );
                }
            }
            barXSnapshots.push(sampleXs.slice(0, 8).join(','));

            for (const f of fills) {
                for (const pt of f.points) {
                    assert.ok(
                        pt.x >= 0 && pt.x <= totalW && pt.y >= 0 && pt.y <= totalH,
                        `Fill point (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) stays within [${totalW}x${totalH}]`
                    );
                    assert.ok(
                        pt.y < pad || pt.y > pad + h,
                        `Fill point y=${pt.y.toFixed(1)} stays in top/bottom strips outside portrait [${pad}, ${pad + h}]`
                    );
                }
            }

            for (const tx of texts) {
                assert.match(tx.text, /^[1-8]$/, `Bar number "${tx.text}" is 1..8`);
                assert.ok(
                    tx.x >= 0 && tx.x <= totalW && tx.y >= 0 && tx.y <= totalH,
                    `Bar number "${tx.text}" at (${tx.x.toFixed(1)}, ${tx.y.toFixed(1)}) stays within [${totalW}x${totalH}]`
                );
                assert.ok(
                    tx.y < pad || tx.y > pad + h,
                    `Bar number "${tx.text}" y=${tx.y.toFixed(1)} stays outside portrait`
                );
            }

            for (const a of arcs) {
                assert.ok(
                    a.y - a.rad >= 0 && a.y + a.rad <= totalH && (a.y + a.rad < pad || a.y - a.rad > pad + h),
                    `Cue ring at y=${a.y.toFixed(1)} r=${a.rad.toFixed(1)} stays within top/bottom strips`
                );
            }

            textPositionsByFrame.push(texts.map((tx) => `${tx.text}@${tx.x.toFixed(1)}`).join(','));
        }

        assert.notStrictEqual(
            textPositionsByFrame[0],
            textPositionsByFrame[1],
            'Beatgrid bar numbers scroll across consecutive frames'
        );
        assert.notStrictEqual(
            barXSnapshots[0],
            barXSnapshots[1],
            'Waveform bar X coordinates scroll smoothly in beat space (no stationary-bar aliasing)'
        );
    }

    runBeatgridAtSize(400, 267, 64);
    runBeatgridAtSize(260, 173, 28);
});

test('assets/css/portfolio.css and raas/index.html use compact two-column mobile .player layout', () => {
    const cssContent = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');
    const raasContent = fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8');

    const prodMobile = cssContent.slice(cssContent.indexOf('@media (max-width: 560px)'));
    const raasMobile = raasContent.slice(raasContent.indexOf('@media (max-width: 600px)'));

    for (const [label, block] of [
        ['portfolio.css @media (max-width: 560px)', prodMobile],
        ['raas/index.html @media (max-width: 600px)', raasMobile],
    ]) {
        assert.match(
            block,
            /\.player\s*\{[^}]*grid-template-columns:\s*60px minmax\(0, 1fr\);/,
            `${label} sets compact 60px + 1fr player grid`
        );
        assert.match(
            block,
            /\.player-body,\s*\.player-top\s*\{\s*display:\s*contents;\s*\}/,
            `${label} unwraps .player-body and .player-top with display: contents`
        );
        assert.match(
            block,
            /\.player \.cover\s*\{[^}]*width:\s*60px;[^}]*height:\s*60px;[^}]*max-width:\s*60px;/,
            `${label} sizes .player .cover to 60x60`
        );
        assert.match(
            block,
            /\.player-meta\s*\{[^}]*grid-column:\s*1 \/ -1;/,
            `${label} spans .player-meta across full width`
        );
        assert.match(
            block,
            /\.player-controls\s*\{[^}]*grid-column:\s*1 \/ -1;/,
            `${label} spans .player-controls across full width`
        );
        assert.match(
            block,
            /\.player-actions\s*\{[^}]*grid-column:\s*1 \/ -1;/,
            `${label} spans .player-actions across full width`
        );
    }
});

test('homepage protruding cassette loader drops in and plays Production featured track in Continue mode', async () => {
    const htmlContent = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const catalogJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'audio', 'catalog.js'), 'utf8');
    const sitePlayerJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'site-player.js'), 'utf8');
    const ambianceJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portrait-ambiance.js'), 'utf8');
    const portfolioJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'portfolio.js'), 'utf8');

    // 1. HTML structure, script order, distinct SVG IDs, and CSS rules
    assert.ok(htmlContent.includes('src="./assets/audio/catalog.js" defer'), 'index.html loads catalog.js deferred');
    assert.ok(
        htmlContent.indexOf('./assets/audio/catalog.js') < htmlContent.indexOf('./assets/js/portrait-ambiance.js'),
        'index.html loads catalog.js before portrait-ambiance.js'
    );
    assert.ok(!/<audio\b/i.test(htmlContent), 'index.html has 0 eager <audio> tags');
    assert.ok(!/\.mp3["']/i.test(htmlContent), 'index.html omits hardcoded .mp3 paths');
    assert.ok(htmlContent.includes('class="cassette-loader"'), 'index.html includes .cassette-loader button');
    assert.ok(htmlContent.includes('data-cassette-loader'), 'index.html includes data-cassette-loader');
    assert.ok(htmlContent.includes('id="cassette-loader-shell-grad"'), 'Loader SVG uses distinct shell gradient ID');
    assert.ok(htmlContent.includes('id="cassette-loader-label-clip"'), 'Loader SVG uses distinct label clip ID');
    assert.ok(htmlContent.includes('class="cassette-loader-visual"'), 'Loader wraps SVG in .cassette-loader-visual so hit-box stays stationary');
    assert.ok(htmlContent.includes('class="cassette-loader-play-icon"'), 'Loader SVG includes .cassette-loader-play-icon');
    const loaderBtnMatch = htmlContent.match(/<button[^>]*class="cassette-loader"[^>]*>([\s\S]*?)<\/button>/);
    assert.ok(loaderBtnMatch, 'Matches .cassette-loader button markup');
    for (const distractingText of ['SIDE', 'PLAY MIXTAPE', 'ROVA', 'C-90']) {
        assert.ok(!loaderBtnMatch[1].includes(distractingText), `Loader SVG omits distracting text: ${distractingText}`);
    }
    assert.doesNotMatch(
        htmlContent,
        /\.cassette-loader:(?:hover|active)\s*(?:,\s*\.cassette-loader:(?:hover|focus-visible)\s*)?\{[^}]*transform:/,
        '.cassette-loader itself does not translate on hover/active so click hit-box never shifts behind portrait'
    );
    assert.ok(htmlContent.includes('.cassette-loader:hover .cassette-loader-visual'), 'Hover transforms .cassette-loader-visual');
    assert.ok(htmlContent.includes('.cassette-loader:active .cassette-loader-visual'), 'Active transforms .cassette-loader-visual');
    assert.match(
        htmlContent,
        /@media \(hover: hover\) and \(pointer: fine\)\s*\{[\s\S]*?\.cassette-loader:hover \.cassette-loader-visual/,
        'Scopes .cassette-loader:hover inside @media (hover: hover) and (pointer: fine) to avoid sticky mobile hover'
    );
    assert.match(
        htmlContent,
        /\.image-wrapper\s*\{[^}]*isolation:\s*isolate;[^}]*transform:\s*translateZ\(0\);/,
        '.image-wrapper establishes isolated GPU stacking context'
    );
    assert.match(
        htmlContent,
        /\.profile-image\s*\{[^}]*transform:\s*translate3d\(0,\s*0,\s*0\)\s*scale\(1\);[^}]*will-change:\s*opacity,\s*transform;[^}]*backface-visibility:\s*hidden;/,
        '.profile-image uses GPU-composited layer with 0s pause fade-in delay'
    );
    assert.match(
        htmlContent,
        /\.portrait-cassette\s*\{[^}]*transform:\s*translate3d\(0,\s*-14px,\s*0\)\s*scale\(0\.97\);[^}]*will-change:\s*opacity,\s*transform;[^}]*backface-visibility:\s*hidden;/,
        '.portrait-cassette uses GPU-composited layer with 0s pause fade-out delay'
    );
    assert.match(
        htmlContent,
        /\.image-wrapper\.is-cassette-playing \.profile-image\s*\{[^}]*0\.08s/,
        '.is-cassette-playing staggers profile-image fade-out by 0.08s'
    );
    assert.match(
        htmlContent,
        /\.image-wrapper\.is-cassette-playing \.portrait-cassette\s*\{[^}]*0\.1s/,
        '.is-cassette-playing staggers portrait-cassette fade-in by 0.1s'
    );
    assert.ok(htmlContent.includes('.image-wrapper.is-cassette-dropping .cassette-loader'), 'CSS defines drop-in transition');
    assert.match(
        htmlContent,
        /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.cassette-loader/,
        'CSS collapses loader transitions under prefers-reduced-motion'
    );

    // 2. Interactive playback, Continue queue, double-click guard, pause/dismiss, and /production/ handoff
    function makeClassList(initial = []) {
        const set = new Set(initial);
        return {
            add(...cls) { cls.forEach((c) => set.add(c)); },
            remove(...cls) { cls.forEach((c) => set.delete(c)); },
            contains(cls) { return set.has(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (set.has(cls)) { set.delete(cls); return false; }
                    set.add(cls); return true;
                }
                if (force) set.add(cls); else set.delete(cls);
                return Boolean(force);
            },
        };
    }

    function makeEl(tag, { attrs = {}, classes = [], textContent = '', hidden = false, rect = null } = {}) {
        const attrMap = { ...attrs };
        const listeners = {};
        const node = {
            tagName: tag.toUpperCase(),
            id: attrs.id || '',
            attributes: [],
            children: [],
            childNodes: [],
            style: {},
            hidden,
            disabled: false,
            parentNode: null,
            classList: makeClassList(classes),
            _text: textContent,
            get textContent() { return this._text; },
            set textContent(v) {
                this._text = String(v);
                if (v === '') {
                    this.children = [];
                    this.childNodes = [];
                }
            },
            set innerHTML(html) {
                this._innerHTML = html;
                this._byAttr = {
                    '[data-sp-progress]': makeEl('div', { attrs: { 'data-sp-progress': '', role: 'slider' } }),
                    '[data-sp-progress-fill]': makeEl('div', { attrs: { 'data-sp-progress-fill': '' } }),
                    '[data-sp-prev]': makeEl('button', { attrs: { 'data-sp-prev': '' } }),
                    '[data-sp-play]': (() => {
                        const btn = makeEl('button', { attrs: { 'data-sp-play': '' } });
                        btn.appendChild(makeEl('i', { attrs: { class: 'fa fa-play' } }));
                        return btn;
                    })(),
                    '[data-sp-next]': makeEl('button', { attrs: { 'data-sp-next': '' } }),
                    '[data-sp-cover]': makeEl('div', { attrs: { 'data-sp-cover': '' } }),
                    '[data-sp-title]': makeEl('span', { attrs: { 'data-sp-title': '' } }),
                    '[data-sp-source]': makeEl('a', { attrs: { 'data-sp-source': '', href: '/' } }),
                    '[data-sp-meta]': makeEl('div', { attrs: { 'data-sp-meta': '' } }),
                    '[data-sp-time]': makeEl('span', { attrs: { 'data-sp-time': '' } }),
                    '[data-sp-share]': (() => {
                        const btn = makeEl('button', { attrs: { 'data-sp-share': '' } });
                        btn.appendChild(makeEl('i', { attrs: { class: 'fa fa-share-alt' } }));
                        return btn;
                    })(),
                    '[data-sp-close]': makeEl('button', { attrs: { 'data-sp-close': '' } }),
                };
                this._modeButtons = [
                    makeEl('button', { attrs: { 'data-sp-mode': 'loop', 'aria-pressed': 'false' } }),
                    makeEl('button', { attrs: { 'data-sp-mode': 'continue', 'aria-pressed': 'true' } }),
                ];
            },
            getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
            setAttribute(k, v) {
                attrMap[k] = String(v);
                if (k === 'id') this.id = String(v);
            },
            removeAttribute(k) { delete attrMap[k]; },
            hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
            appendChild(child) {
                child.parentNode = this;
                this.children.push(child);
                this.childNodes = this.children;
                return child;
            },
            removeChild(child) {
                child.parentNode = null;
                this.children = this.children.filter((c) => c !== child);
                this.childNodes = this.children;
            },
            addEventListener(type, fn) {
                listeners[type] = listeners[type] || [];
                listeners[type].push(fn);
            },
            removeEventListener(type, fn) {
                if (!listeners[type]) return;
                listeners[type] = listeners[type].filter((f) => f !== fn);
            },
            trigger(type, ev = {}) {
                (listeners[type] || []).slice().forEach((fn) => fn(ev));
            },
            getBoundingClientRect() { return rect || { left: 0, top: 0, width: 400, height: 267 }; },
            querySelector(sel) {
                if (this._byAttr && this._byAttr[sel]) return this._byAttr[sel];
                if (sel === 'i') return this.children.find((c) => c.tagName === 'I') || null;
                return null;
            },
            querySelectorAll(sel) {
                if (sel === '[data-sp-mode]') return this._modeButtons || [];
                if (sel === 'span') return this.children;
                return [];
            },
        };
        return node;
    }

    const audioInstances = [];
    class MockAudio {
        constructor() {
            this.src = '';
            this.preload = '';
            this.loop = false;
            this.paused = true;
            this.ended = false;
            this.currentTime = 0;
            this.duration = 120;
            this.playbackRate = 1;
            this._listeners = {};
            audioInstances.push(this);
        }
        load() {}
        addEventListener(type, fn) {
            this._listeners[type] = this._listeners[type] || [];
            this._listeners[type].push(fn);
        }
        emit(type) {
            (this._listeners[type] || []).forEach((fn) => fn({}));
        }
        play() {
            this.paused = false;
            this.ended = false;
            this.emit('playing');
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
            this.emit('pause');
        }
    }

    const body = makeEl('body');
    const head = makeEl('head');
    const host = makeEl('div', { attrs: { 'data-ambiance-host': '' }, rect: { left: 0, top: 0, width: 400, height: 267 } });
    const wrapper = makeEl('div', { classes: ['image-wrapper'], rect: { left: 0, top: 0, width: 400, height: 267 } });
    const canvas = makeEl('canvas', { attrs: { 'data-ambiance-canvas': '' }, rect: { left: -64, top: -64, width: 528, height: 395 } });
    const image = makeEl('img', { classes: ['profile-image'], rect: { left: 0, top: 0, width: 400, height: 267 } });
    const loaderBtn = makeEl('button', { attrs: { 'data-cassette-loader': '', 'aria-label': 'Play featured Production track' } });
    const leftReel = makeEl('g');
    const rightReel = makeEl('g');
    const leftTape = makeEl('circle');
    const rightTape = makeEl('circle');
    let leftTapeAttrCalls = 0;
    let rightTapeAttrCalls = 0;
    const origLeftSetAttr = leftTape.setAttribute.bind(leftTape);
    const origRightSetAttr = rightTape.setAttribute.bind(rightTape);
    leftTape.setAttribute = (k, v) => { if (k === 'r') leftTapeAttrCalls += 1; origLeftSetAttr(k, v); };
    rightTape.setAttribute = (k, v) => { if (k === 'r') rightTapeAttrCalls += 1; origRightSetAttr(k, v); };
    const cassetteTitleEl = makeEl('text');

    canvas.getContext = () => ({
        font: '', fillStyle: '', strokeStyle: '', lineWidth: 1, lineCap: 'butt', textAlign: '', textBaseline: '',
        save() {}, restore() {}, setTransform() {}, clearRect() {}, beginPath() {}, closePath() {},
        moveTo() {}, lineTo() {}, arc() {}, arcTo() {}, fill() {}, stroke() {}, fillText() {},
        createLinearGradient() { return { addColorStop() {} }; },
        createRadialGradient() { return { addColorStop() {} }; },
    });

    wrapper.querySelector = (sel) => {
        if (sel === '[data-cassette-loader]') return loaderBtn;
        if (sel === '[data-cassette-reel="left"]') return leftReel;
        if (sel === '[data-cassette-reel="right"]') return rightReel;
        if (sel === '[data-cassette-tape="left"]') return leftTape;
        if (sel === '[data-cassette-tape="right"]') return rightTape;
        if (sel === '[data-cassette-title]') return cassetteTitleEl;
        return null;
    };
    host.querySelector = (sel) => {
        if (sel === '.image-wrapper') return wrapper;
        if (sel === '[data-ambiance-canvas]') return canvas;
        if (sel === '.profile-image') return image;
        return null;
    };

    const mockDoc = {
        readyState: 'complete',
        hidden: false,
        title: 'Rohan Varshney — Senior Software Engineer at Lyft | ROVA',
        body,
        head,
        documentElement: { style: {} },
        createElement: (tag) => makeEl(tag),
        createDocumentFragment: () => ({ _isFragment: true, children: [], appendChild(c) { this.children.push(c); } }),
        getElementById: (id) => body.children.find((c) => c.id === id) || null,
        querySelector: (sel) => (mockDoc._querySelector ? mockDoc._querySelector(sel) : (sel === '[data-ambiance-host]' ? host : null)),
        querySelectorAll: (sel) => (mockDoc._querySelectorAll ? mockDoc._querySelectorAll(sel) : []),
        addEventListener: () => {},
        removeEventListener: () => {},
    };

    const sandbox = {
        window: null,
        document: mockDoc,
        navigator: { userAgent: 'Mozilla/5.0' },
        location: new URL('https://rohanvarshney.github.io/'),
        Audio: MockAudio,
        URL,
        setTimeout,
        clearTimeout,
        matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
        requestAnimationFrame: () => 1,
        cancelAnimationFrame: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        Math: Object.create(Math, { random: { value: () => 0.5 } }),
    };
    sandbox.window = sandbox;

    vm.runInNewContext(catalogJs, sandbox);
    vm.runInNewContext(sitePlayerJs, sandbox);
    vm.runInNewContext(ambianceJs, sandbox);

    const expectedMashups = sandbox.__ROVA_AUDIO_CATALOG.production.filter((t) => t.category === 'mashup');
    const ctrl = sandbox.PortraitAmbiance.init();

    assert.strictEqual(
        loaderBtn.getAttribute('aria-label'),
        'Play featured Production track: Move Like I Do',
        'Hydrates loader button aria-label with featured Production track title'
    );
    assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), false, 'Starts unloaded');

    // Click protruding tape
    loaderBtn.trigger('click');

    const st = sandbox.SitePlayer.getState();
    assert.strictEqual(st.isPlaying, true, 'Starts playback immediately on click');
    assert.strictEqual(st.track.title, 'Move Like I Do', 'Plays Production featured track');
    assert.strictEqual(st.playbackMode, 'continue', 'Enables continue playback mode');
    assert.strictEqual(st.source.pagePath, '/production/', 'Sets source.pagePath to /production/');
    assert.strictEqual(st.source.pageLabel, 'Production', 'Sets source.pageLabel to Production');
    assert.strictEqual(st.source.sectionHash, '#releases', 'Sets source.sectionHash to #releases');
    assert.strictEqual(st.queue.length, expectedMashups.length, 'Queues all Production mashup tracks');
    assert.strictEqual(st.queueIndex, 0, 'Starts at featured track index in Mashups queue');

    assert.strictEqual(wrapper.classList.contains('is-cassette-dropping'), true, 'Adds is-cassette-dropping during drop animation');
    assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), true, 'Switches portrait to spinning cassette');
    assert.strictEqual(host.getAttribute('data-portrait-cassette'), 'playing', 'Sets data-portrait-cassette to playing');
    assert.strictEqual(cassetteTitleEl.textContent, 'Move Like I Do', 'Writes featured track title onto cassette label');
    assert.strictEqual(loaderBtn.disabled, true, 'Disables loader button while playing');
    assert.strictEqual(loaderBtn.getAttribute('aria-hidden'), 'true', 'Hides loader button from AT while playing');
    assert.strictEqual(loaderBtn.getAttribute('tabindex'), '-1', 'Removes loader button from tab order while playing');

    const bar = mockDoc.getElementById('site-player-bar');
    assert.ok(bar && !bar.hidden, 'Opens docked persistent media player');
    assert.strictEqual(bar.querySelector('[data-sp-title]').textContent, 'Move Like I Do', 'Shows track title in mini-player');
    assert.strictEqual(bar.querySelector('[data-sp-source]').textContent, 'Production', 'Shows Production badge in mini-player');
    assert.strictEqual(bar.querySelector('[data-sp-next]').disabled, false, 'Enables Next button in mini-player');
    assert.strictEqual(bar.querySelectorAll('[data-sp-mode]')[1].getAttribute('aria-pressed'), 'true', 'Highlights Continue mode in mini-player');

    // Rapid double-click must not pause playback
    loaderBtn.trigger('click');
    assert.strictEqual(sandbox.SitePlayer.getState().isPlaying, true, 'Double-click does not pause playback');

    // Continue mode advances to index 1 when featured track ends
    const audio = audioInstances[audioInstances.length - 1];
    audio.currentTime = 120;
    audio.paused = true;
    audio.ended = true;
    audio.emit('ended');

    const nextSt = sandbox.SitePlayer.getState();
    assert.strictEqual(nextSt.track.title, 'The Floor Has Levels', 'Continue mode advances to second mashup track');
    assert.strictEqual(nextSt.queueIndex, 1, 'Updates queueIndex to 1');
    ctrl.renderFrame(0.05);
    assert.strictEqual(cassetteTitleEl.textContent, 'The Floor Has Levels', 'Updates cassette label title to next track');

    // Redundant SVG tape radius writes are skipped when progress is unchanged
    const initialLeftTapeCalls = leftTapeAttrCalls;
    const initialRightTapeCalls = rightTapeAttrCalls;
    ctrl.renderFrame(0.016);
    ctrl.renderFrame(0.016);
    assert.strictEqual(leftTapeAttrCalls, initialLeftTapeCalls, 'Skips redundant leftTape r writes when progress unchanged');
    assert.strictEqual(rightTapeAttrCalls, initialRightTapeCalls, 'Skips redundant rightTape r writes when progress unchanged');

    // Pause immediately syncs PortraitAmbiance without waiting for a rAF renderFrame tick
    sandbox.SitePlayer.pause('mini_player');
    assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), false, 'Immediately removes is-cassette-playing on SitePlayer.pause');
    assert.strictEqual(wrapper.classList.contains('is-cassette-dropping'), false, 'Immediately clears is-cassette-dropping on SitePlayer.pause');
    assert.strictEqual(host.getAttribute('data-portrait-cassette'), 'idle', 'Immediately sets data-portrait-cassette to idle on SitePlayer.pause');
    assert.strictEqual(loaderBtn.disabled, false, 'Re-enables loader button when paused');
    assert.strictEqual(loaderBtn.getAttribute('aria-hidden'), 'false', 'Restores loader button aria-hidden to false');
    assert.strictEqual(loaderBtn.getAttribute('tabindex'), '0', 'Restores loader button to tab order');

    // togglePlay() and dismiss() also sync PortraitAmbiance immediately
    sandbox.SitePlayer.togglePlay('mini_player');
    assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), true, 'Immediately sets is-cassette-playing on SitePlayer.togglePlay');
    sandbox.SitePlayer.dismiss();
    assert.strictEqual(wrapper.classList.contains('is-cassette-playing'), false, 'Immediately removes is-cassette-playing on SitePlayer.dismiss');
    assert.strictEqual(host.getAttribute('data-portrait-cassette'), 'idle', 'Immediately sets data-portrait-cassette to idle on SitePlayer.dismiss');

    // Immediate re-click after pause/dismiss (without waiting 380ms) resumes playback cleanly
    loaderBtn.trigger('click');
    assert.strictEqual(sandbox.SitePlayer.getState().isPlaying, true, 'Immediate re-click after pause resumes playback');
    await new Promise((r) => setTimeout(r, 410));
    assert.strictEqual(wrapper.classList.contains('is-cassette-dropping'), false, 'Clears is-cassette-dropping after drop animation');

    // Non-zero featured index check
    const origCatalog = sandbox.__ROVA_AUDIO_CATALOG;
    sandbox.__ROVA_AUDIO_CATALOG = {
        production: origCatalog.production.slice(0, 3).map((t, idx) => ({ ...t, featured: idx === 1 })),
    };
    const nonZeroPayload = sandbox.PortraitAmbiance.buildProductionFeaturedPayload();
    assert.strictEqual(nonZeroPayload.queueIndex, 1, 'Starts at featured track non-zero index');
    assert.strictEqual(nonZeroPayload.track.title, 'The Floor Has Levels', 'Selects non-zero featured track');
    sandbox.__ROVA_AUDIO_CATALOG = origCatalog;

    // Soft-nav / mount onto /production/ preserves playing state and selects Mashups tab
    ctrl.destroy();
    sandbox.location = new URL('https://rohanvarshney.github.io/production/');
    const prodPlayBtn = makeEl('button', { attrs: { 'data-play-toggle': '' } });
    const prodLoopBtn = makeEl('button', { attrs: { 'data-playback-mode': 'loop', 'aria-pressed': 'true' } });
    const prodContinueBtn = makeEl('button', { attrs: { 'data-playback-mode': 'continue', 'aria-pressed': 'false' } });
    const prodWave = makeEl('div', { attrs: { 'data-waveform': '', 'data-bars': '10', 'data-progress': '0' } });
    const prodTitleEl = makeEl('h3', { attrs: { 'data-player-title': '' }, textContent: 'Featured Preview' });
    const prodMetaEl = makeEl('div', { attrs: { 'data-player-meta': '' }, textContent: 'Portfolio audio preview' });
    const prodTimeEl = makeEl('span', { attrs: { 'data-player-time': '' }, textContent: '0:00' });
    const prodList = makeEl('ul', { attrs: { id: 'release-list', 'data-catalog-list': 'production', 'data-scroll-categories': 'original mashup' } });
    const generatedRows = [];
    prodList.appendChild = (frag) => {
        const items = frag && frag._isFragment ? frag.children : [frag];
        items.forEach((item) => {
            item.parentNode = prodList;
            generatedRows.push(item);
        });
    };
    prodList.querySelector = (sel) => (sel === '.release.is-active' ? generatedRows.find((r) => r.classList.contains('is-active')) || null : null);
    prodList.querySelectorAll = (sel) => {
        if (sel === '[data-catalog-generated="true"]') return generatedRows.slice();
        if (sel === '[data-release-play]') return [];
        if (sel === '.release.is-active') return generatedRows.filter((r) => r.classList.contains('is-active'));
        if (sel === '.release[data-audio-file], .release[data-audio-src]') return generatedRows;
        return [];
    };
    const prodPlayer = makeEl('article', {
        attrs: {
            'data-audio-player': '',
            'data-catalog-section': 'production',
            'data-audio-base': '../assets/audio/',
            'data-track-list': '#release-list',
        },
    });
    prodPlayer.querySelector = (sel) => {
        if (sel === '[data-play-toggle]') return prodPlayBtn;
        if (sel === '[data-waveform]') return prodWave;
        if (sel === '[data-player-title]') return prodTitleEl;
        if (sel === '[data-player-meta]') return prodMetaEl;
        if (sel === '[data-player-time]') return prodTimeEl;
        return null;
    };
    prodPlayer.querySelectorAll = (sel) => (sel === '[data-playback-mode]' ? [prodLoopBtn, prodContinueBtn] : []);
    const chipOrig = makeEl('button', { attrs: { 'data-filter': 'original', 'aria-pressed': 'true' }, textContent: 'Originals' });
    const chipMix = makeEl('button', { attrs: { 'data-filter': 'mix', 'aria-pressed': 'false' }, textContent: 'Mixes & Edits' });
    const chipMashup = makeEl('button', { attrs: { 'data-filter': 'mashup', 'aria-pressed': 'false' }, textContent: 'Mashups' });
    const filterGroup = makeEl('div', { attrs: { 'data-filter-group': '#release-list', 'data-filter-empty': '#release-empty' } });
    filterGroup.querySelectorAll = (sel) => (sel === '[data-filter]' ? [chipOrig, chipMix, chipMashup] : []);

    mockDoc._querySelector = (sel) => (sel === '#release-list' ? prodList : null);
    mockDoc._querySelectorAll = (sel) => {
        if (sel === '[data-audio-player][data-catalog-section]') return [prodPlayer];
        if (sel === '[data-catalog-list]') return [prodList];
        if (sel === '[data-waveform]') return [prodWave];
        if (sel === '[data-audio-player]') return [prodPlayer];
        if (sel === '[data-filter-group]') return [filterGroup];
        if (sel === '[data-subfilter-group]') return [];
        if (sel === '#release-list [data-category]') return generatedRows;
        return [];
    };

    vm.runInNewContext(portfolioJs, sandbox);
    assert.strictEqual(chipMashup.getAttribute('aria-pressed'), 'true', 'Production mount selects Mashups filter tab when playing Mashup');
    assert.strictEqual(prodContinueBtn.getAttribute('aria-pressed'), 'true', 'Production in-page player syncs Continue mode');
    assert.strictEqual(prodPlayBtn.getAttribute('aria-pressed'), 'true', 'Production in-page player syncs playing state');

    sandbox.SitePlayer.dismiss();
});

test('cross-page typography, surface, and UI consistency matches homepage gold standard', () => {
    const homeHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const portfolioCss = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'portfolio.css'), 'utf8');
    const raasHtml = fs.readFileSync(path.join(__dirname, '..', 'raas', 'index.html'), 'utf8');
    const persistentCss = fs.readFileSync(path.join(__dirname, '..', 'assets', 'css', 'persistent-player.css'), 'utf8');
    const notFoundHtml = fs.readFileSync(path.join(__dirname, '..', '404.html'), 'utf8');

    const unifiedMono = "ui-monospace, 'SF Mono', Menlo, Monaco, 'Courier New', monospace";
    for (const [label, src] of [
        ['index.html', homeHtml],
        ['assets/css/portfolio.css', portfolioCss],
        ['raas/index.html', raasHtml],
        ['assets/css/persistent-player.css', persistentCss],
        ['404.html', notFoundHtml],
    ]) {
        assert.ok(src.includes(unifiedMono), `${label} uses unified homepage monospace font stack`);
        assert.ok(!src.includes("'Courier New', 'Monaco', monospace"), `${label} does not regress to standalone Courier New/Monaco stack`);
    }

    assert.match(portfolioCss, /\.topnav-cta\s*\{[^}]*font-weight:\s*bold;/, 'portfolio.css .topnav-cta uses bold weight like homepage');
    assert.match(raasHtml, /\.topnav-cta\s*\{[^}]*font-weight:\s*bold;/, 'raas/index.html .topnav-cta uses bold weight like homepage');

    assert.match(portfolioCss, /\.container\s*\{[^}]*max-width:\s*920px;/, 'portfolio.css .container uses 920px max-width');
    assert.match(raasHtml, /\.container\s*\{[^}]*max-width:\s*920px;/, 'raas/index.html .container uses 920px max-width');

    assert.match(portfolioCss, /\.title\s*\{[^}]*font-size:\s*2\.5rem;/, 'portfolio.css .title uses 2.5rem matching homepage .question');
    assert.match(raasHtml, /\.title\s*\{[^}]*font-size:\s*2\.5rem;/, 'raas/index.html .title uses 2.5rem matching homepage .question');

    assert.match(portfolioCss, /\.cursor\s*\{[^}]*height:\s*0\.95em;[^}]*vertical-align:\s*-0\.08em;/, 'portfolio.css .cursor matches homepage .cursor');
    assert.match(raasHtml, /\.cursor\s*\{[^}]*height:\s*0\.95em;[^}]*vertical-align:\s*-0\.08em;/, 'raas/index.html .cursor matches homepage .cursor');

    assert.match(portfolioCss, /--ink:\s*#111;/, 'portfolio.css defines --ink: #111 matching homepage');
    assert.match(portfolioCss, /\.section-title\s*\{[^}]*color:\s*var\(--ink\);/, 'portfolio.css .section-title uses var(--ink) matching homepage');
    assert.match(raasHtml, /\.section-title\s*\{[^}]*color:\s*#111;/, 'raas/index.html .section-title uses #111 matching homepage');

    assert.match(portfolioCss, /--card:\s*#fff;/, 'portfolio.css uses crisp #fff card surface matching homepage pills');
    assert.match(raasHtml, /\.stat-card\s*\{[^}]*background-color:\s*#fff;/, 'raas/index.html .stat-card uses crisp #fff surface');
    assert.match(raasHtml, /\.hof-list-card\s*\{[^}]*background-color:\s*#fff;/, 'raas/index.html .hof-list-card uses crisp #fff surface');
    assert.match(raasHtml, /\.resource-card\s*\{[^}]*background-color:\s*#fff;/, 'raas/index.html .resource-card uses crisp #fff surface');

    assert.ok(!raasHtml.includes('var(--'), 'raas/index.html does not use var(-- custom properties');
});
