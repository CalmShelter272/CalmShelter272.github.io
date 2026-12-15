import { routeNames, serviceOrder, translations } from "./translations.js";

const localeCodes = Object.keys(translations);
const serviceIds = new Set(serviceOrder);
const knownPages = new Set(routeNames);
const pathParts = window.location.pathname.split("/").filter(Boolean);
const localeIndex = pathParts.findIndex((part) => localeCodes.includes(part));

if (localeIndex < 0) {
  const rootPath = window.location.pathname.endsWith("/")
    ? window.location.pathname
    : window.location.pathname.slice(0, window.location.pathname.lastIndexOf("/") + 1);
  window.location.replace(`${rootPath}fr/`);
}

const locale = localeIndex >= 0 ? pathParts[localeIndex] : "fr";
const copy = translations[locale];
const basePath = localeIndex >= 0 ? `/${pathParts.slice(0, localeIndex).join("/")}`.replace(/^\/$/, "") : "";
const routeParts = localeIndex >= 0 ? pathParts.slice(localeIndex + 1) : [];
const serviceId = routeParts[0] === "services" && serviceIds.has(routeParts[1]) ? routeParts[1] : null;
const page = serviceId
  ? "service-detail"
  : routeParts.length === 0
    ? "home"
    : knownPages.has(routeParts[0])
      ? routeParts[0]
      : "not-found";

document.documentElement.lang = locale;
document.documentElement.dir = copy.dir;

function routeUrl(targetLocale, targetPage = "home", targetService = "") {
  const prefix = basePath ? `${basePath}/` : "/";
  const pagePath = targetPage === "home"
    ? ""
    : targetPage === "service-detail"
      ? `services/${targetService}/`
      : `${targetPage}/`;
  return `${prefix}${targetLocale}/${pagePath}`;
}

function serviceUrl(id) {
  return routeUrl(locale, "service-detail", id);
}

function calendarLabels() {
  const localeTag = locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-MA";
  const formatter = new Intl.DateTimeFormat(localeTag, { weekday: "short", timeZone: "UTC" });
  return Array.from({ length: 6 }, (_, index) =>
    formatter.format(new Date(Date.UTC(2026, 0, index + 5))),
  );
}

function serviceCard(id, index) {
  const service = copy.services.items[id];
  return `
    <article class="service-card">
      <a class="service-card-art" href="${serviceUrl(id)}" aria-label="${copy.common.learn}: ${service.title}">
        ${renderArtwork(id, service.visual)}
      </a>
      <div class="service-card-copy">
        <span class="service-index">${String(index + 1).padStart(2, "0")}</span>
        <h3><a href="${serviceUrl(id)}">${service.title}</a></h3>
        <p>${service.short}</p>
        <a class="text-link" href="${serviceUrl(id)}">${copy.common.explore}<span aria-hidden="true"> ↗</span></a>
      </div>
    </article>
  `;
}

function renderArtwork(id, label) {
  const accessible = `role="img" aria-label="${label}"`;
  if (id === "strategy") {
    return `<div class="artwork artwork-strategy" ${accessible}>
      <span class="artwork-label">${copy.art.positioning}</span>
      <div class="strategy-map"><i></i><i></i><i></i><i></i><i></i><b></b></div>
      <div class="artwork-caption"><span>${copy.art.context}</span><strong>${copy.art.position}</strong></div>
    </div>`;
  }
  if (id === "social") {
    return `<div class="artwork artwork-social" ${accessible}>
      <div class="social-art-head"><span>${copy.art.contentPlan}</span><b>● ● ●</b></div>
      <div class="social-art-grid">${calendarLabels().map((day, index) => `<span>${day}<strong>${copy.studio.formats[index % copy.studio.formats.length]}</strong></span>`).join("")}</div>
      <div class="artwork-caption"><span>${copy.art.rhythm}</span><strong>${copy.art.workflow}</strong></div>
    </div>`;
  }
  if (id === "intelligence") {
    const periodRows = monthlyData.slice(-12);
    const totals = aggregateFacts(filteredSalesFacts(periodRows, "all", "all"));
    const compactMoney = (amount) => new Intl.NumberFormat(localeTag, {
      style: "currency",
      currency: "MAD",
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(amount);
    const periodFormatter = new Intl.DateTimeFormat(localeTag, { month: "long", year: "numeric", timeZone: "UTC" });
    const period = `${periodFormatter.format(new Date(`${periodRows[0].month}-01T00:00:00Z`))} — ${periodFormatter.format(new Date(`${periodRows.at(-1).month}-01T00:00:00Z`))}`;
    const metrics = [
      [dashboardLabels.revenue, totals.revenue, copy.studio.definitionRevenue],
      [dashboardLabels.grossProfit, totals.revenue - totals.direct, copy.studio.definitionGross],
      [dashboardLabels.netProfit, totals.revenue - totals.direct - totals.operating, copy.studio.definitionNet],
    ];
    const chartMax = Math.max(...periodRows.map((row) => row.revenue));
    const bars = periodRows.map((row) => `<i style="--height:${Math.max(8, (row.revenue / chartMax) * 100)}%" title="${monthYearFormatter.format(new Date(`${row.month}-01T00:00:00Z`))}: ${money(row.revenue)}"></i>`).join("");
    const imageDescription = `${copy.art.sample}. ${period}. ${metrics.map(([label, amount, definition]) => `${label}: ${money(amount)}. ${definition}`).join(" ")} ${copy.studio.sourceValue}.`;
    return `<div class="artwork artwork-intelligence" role="img" aria-label="${imageDescription}">
      <div class="bi-art-head"><span>${copy.art.performance}</span><i>●</i></div>
      <div class="bi-art-period"><span>${copy.art.sample}</span><span>${period}</span></div>
      <div class="bi-art-kpis">${metrics.map(([label, amount, definition]) => `<span title="${definition}"><i>${label}</i><b>${compactMoney(amount)}</b></span>`).join("")}</div>
      <div class="bi-art-chart">${bars}</div>
      <div class="artwork-caption"><span>${copy.art.evidence}</span><strong>${copy.art.measure}</strong></div>
      <div class="bi-art-source">${copy.studio.sourceValue}</div>
    </div>`;
  }
  return `<div class="artwork artwork-digital" ${accessible}>
    <div class="browser-frame"><div class="browser-bar"><i></i><i></i><i></i><span>Belluser / ${copy.art.preview}</span></div>
      <div class="browser-page"><div class="browser-copy"><b></b><i></i><i></i><span></span></div><div class="browser-image"><i></i></div></div>
      <div class="browser-mobile"><div></div><i></i><i></i><span></span></div>
    </div>
    <div class="artwork-caption"><span>${copy.art.responsive}</span><strong>${copy.art.nextStep}</strong></div>
  </div>`;
}

function header() {
  const nav = [
    ["home", copy.nav.home],
    ["about", copy.nav.about],
    ["services", copy.nav.services],
    ["demonstrations", copy.nav.studio],
    ["work", copy.nav.work],
    ["contact", copy.nav.contact],
  ];
  return `<a class="skip-link" href="#main-content">${copy.skip}</a>
    <header class="site-header">
      <a class="brand" href="${routeUrl(locale)}" aria-label="Belluser — ${copy.nav.home}">
        <span class="brand-symbol" aria-hidden="true">B</span>
        <span class="brand-wordmark"><strong>Belluser</strong><small>${copy.brandTagline}</small></span>
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="${copy.nav.menu}">
        <span></span><span></span>
      </button>
      <nav class="primary-nav" id="primary-nav" aria-label="${copy.nav.services}">
        ${nav.map(([target, label]) => `<a href="${routeUrl(locale, target)}"${page === target || (page === "service-detail" && target === "services") ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        <label class="language-switch">
          <span class="visually-hidden">${copy.nav.language}</span>
          <select id="language-select" aria-label="${copy.nav.language}" title="${copy.nav.language}">
            ${localeCodes.map((code) => `<option value="${code}"${code === locale ? " selected" : ""}>${code.toUpperCase()}</option>`).join("")}
          </select>
        </label>
        <a class="header-cta" href="${routeUrl(locale, "contact")}">${copy.nav.cta}<span aria-hidden="true">↗</span></a>
      </div>
    </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="footer-main">
      <a class="brand footer-brand" href="${routeUrl(locale)}">
        <span class="brand-symbol" aria-hidden="true">B</span>
        <span class="brand-wordmark"><strong>Belluser</strong><small>${copy.brandTagline}</small></span>
      </a>
      <p>${copy.common.footer}</p>
    </div>
    <nav class="footer-nav" aria-label="${copy.nav.services}">
      <a href="${routeUrl(locale, "about")}">${copy.nav.about}</a>
      <a href="${routeUrl(locale, "services")}">${copy.nav.services}</a>
      <a href="${routeUrl(locale, "demonstrations")}">${copy.nav.studio}</a>
      <a href="${routeUrl(locale, "contact")}">${copy.nav.contact}</a>
    </nav>
    <div class="footer-meta"><span>© ${new Date().getFullYear()} Belluser</span><span>${copy.common.location}</span></div>
  </footer>`;
}

function pageHeading(eyebrow, title, intro) {
  return `<header class="page-heading"><p class="eyebrow"><span class="eyebrow-mark"></span>${eyebrow}</p><h1>${title}</h1><p class="page-intro">${intro}</p></header>`;
}

function homePage() {
  return `<section class="home-hero">
      <div class="home-hero-copy">
        <p class="eyebrow"><span class="eyebrow-mark"></span>${copy.home.eyebrow}</p>
        <h1>${copy.home.title}<em>${copy.home.accent}</em></h1>
        <p class="hero-intro">${copy.home.intro}</p>
        <div class="hero-actions">
          <a class="button button-dark" href="${routeUrl(locale, "contact")}">${copy.home.primary}<span aria-hidden="true">↗</span></a>
          <a class="button button-light" href="${routeUrl(locale, "services")}">${copy.home.secondary}</a>
        </div>
        <p class="hero-note"><span aria-hidden="true">✳</span>${copy.home.note}</p>
      </div>
      <div class="hero-composition" aria-label="${copy.services.items.intelligence.visual}">
        ${renderArtwork("intelligence", copy.services.items.intelligence.visual)}
        <nav class="hero-side-note" aria-label="${copy.nav.services}">
          <span>01 — 04</span>
          <div class="hero-service-links">${serviceOrder.map((id, index) => `<a href="${serviceUrl(id)}">${String(index + 1).padStart(2, "0")} · ${copy.services.items[id].title}</a>`).join("")}</div>
        </nav>
      </div>
    </section>
    <section class="section-block services-overview">
      <div class="section-topline"><p class="eyebrow"><span class="eyebrow-mark"></span>${copy.home.servicesEyebrow}</p><span class="section-counter">01 / 04</span></div>
      <div class="section-intro-row"><h2>${copy.home.servicesTitle}</h2><p>${copy.home.servicesIntro}</p></div>
      <div class="service-grid">${serviceOrder.map(serviceCard).join("")}</div>
    </section>
    <section class="method-band">
      <div class="method-intro"><p class="eyebrow"><span class="eyebrow-mark"></span>${copy.home.methodEyebrow}</p><h2>${copy.home.methodTitle}</h2><p>${copy.home.methodIntro}</p></div>
      <div class="method-steps">${copy.home.method.map(([number, title, text]) => `<article><span>${number}</span><h3>${title}</h3><p>${text}</p></article>`).join("")}</div>
    </section>
    <section class="section-block feature-block">
      <div class="feature-art">${renderArtwork("intelligence", copy.services.items.intelligence.visual)}</div>
      <div class="feature-copy"><p class="eyebrow"><span class="eyebrow-mark"></span>${copy.home.studioEyebrow}</p><h2>${copy.home.studioTitle}</h2><p>${copy.home.studioIntro}</p><a class="text-link" href="${routeUrl(locale, "demonstrations")}">${copy.home.studioLink}<span aria-hidden="true"> ↗</span></a><p class="illustrative-notice">${copy.common.disclaimer}</p></div>
    </section>
    <section class="work-callout"><div><p class="eyebrow"><span class="eyebrow-mark"></span>${copy.home.workEyebrow}</p><h2>${copy.home.workTitle}</h2><p>${copy.home.workIntro}</p></div><a class="button button-outline" href="${routeUrl(locale, "work")}">${copy.home.workLink}<span aria-hidden="true">↗</span></a></section>
    <section class="contact-callout"><p class="eyebrow"><span class="eyebrow-mark"></span>${copy.nav.contact}</p><h2>${copy.home.contactTitle}</h2><p>${copy.home.contactIntro}</p><a class="button button-paper" href="${routeUrl(locale, "contact")}">${copy.home.contactLink}<span aria-hidden="true">↗</span></a></section>`;
}

function aboutPage() {
  const about = copy.about;
  return `${pageHeading(about.eyebrow, about.title, about.intro)}
    <section class="editorial-split"><div class="editorial-copy"><p class="eyebrow"><span class="eyebrow-mark"></span>01</p><h2>${about.philosophyTitle}</h2><p>${about.philosophy}</p></div>
      <div class="editorial-visual"><span>${about.cycle}</span><div class="orbit"><b></b><b></b><b></b><i></i></div><small>${copy.home.note}</small></div>
    </section>
    <section class="editorial-split reverse"><div class="editorial-copy"><p class="eyebrow"><span class="eyebrow-mark"></span>02</p><h2>${about.founderTitle}</h2><p>${about.founder}</p></div>
      <div class="principle-list"><h2>${about.principlesTitle}</h2>${about.principles.map(([title, text]) => `<article><span>—</span><div><h3>${title}</h3><p>${text}</p></div></article>`).join("")}</div>
    </section>`;
}

function servicesPage() {
  return `${pageHeading(copy.services.eyebrow, copy.services.title, copy.services.intro)}
    <section class="service-grid page-service-grid">${serviceOrder.map(serviceCard).join("")}</section>
    <section class="contact-callout compact"><h2>${copy.home.contactTitle}</h2><a class="button button-paper" href="${routeUrl(locale, "contact")}">${copy.home.contactLink}<span aria-hidden="true">↗</span></a></section>`;
}

function serviceDetailPage(id) {
  const service = copy.services.items[id];
  const lists = service.deliverables.map((item) => `<li>${item}</li>`).join("");
  return `<section class="service-hero">
      <div class="service-hero-copy">${pageHeading(copy.services.eyebrow, service.title, service.short)}
        <a class="button button-dark" href="${routeUrl(locale, "contact")}">${copy.nav.cta}<span aria-hidden="true">↗</span></a>
      </div>
      <div class="service-hero-art">${renderArtwork(id, service.visual)}</div>
    </section>
    <section class="service-detail-grid">
      <article class="detail-block"><span class="detail-number">01</span><h2>${copy.services.who}</h2><p>${service.who}</p></article>
      <article class="detail-block"><span class="detail-number">02</span><h2>${copy.services.problem}</h2><p>${service.problem}</p></article>
      <article class="detail-block detail-wide"><span class="detail-number">03</span><h2>${copy.services.process}</h2><p>${service.process}</p></article>
      <article class="detail-block detail-wide"><span class="detail-number">04</span><h2>${copy.services.deliverables}</h2><ul>${lists}</ul></article>
      <article class="detail-block"><span class="detail-number">05</span><h2>${copy.services.inputs}</h2><p>${service.inputs}</p></article>
      <article class="detail-block"><span class="detail-number">06</span><h2>${copy.services.value}</h2><p>${service.value}</p></article>
      <article class="detail-block detail-boundary"><span class="detail-number">!</span><h2>${copy.services.boundaries}</h2><p>${service.boundaries}</p></article>
    </section>
    <nav class="service-pagination" aria-label="${copy.nav.services}">
      ${serviceOrder.filter((otherId) => otherId !== id).map((otherId) => `<a href="${serviceUrl(otherId)}">${copy.services.items[otherId].title}<span aria-hidden="true"> ↗</span></a>`).join("")}
    </nav>`;
}

function demoPanel(kind) {
  if (kind === "intelligence") return renderDashboard();
  if (kind === "social") {
    return `<div class="studio-content"><div class="studio-copy"><p class="eyebrow">${copy.studio.tabs.social}</p><h2>${copy.studio.socialTitle}</h2><p>${copy.studio.socialText}</p><span class="data-ribbon">${copy.studio.dataLabel}</span></div>
      <div class="content-calendar">${copy.studio.socialRows.map(([week, title, status]) => `<article><span>${week}</span><strong>${title}</strong><i>${status}</i></article>`).join("")}<small>${copy.studio.approval}</small></div></div>`;
  }
  if (kind === "digital") {
    return `<div class="studio-content"><div class="studio-copy"><p class="eyebrow">${copy.studio.tabs.digital}</p><h2>${copy.studio.digitalTitle}</h2><p>${copy.studio.digitalText}</p><a class="text-link" href="${serviceUrl("digital")}">${copy.common.learn}<span aria-hidden="true"> ↗</span></a></div><div class="studio-art">${renderArtwork("digital", copy.services.items.digital.visual)}</div></div>`;
  }
  return `<div class="studio-content"><div class="studio-copy"><p class="eyebrow">${copy.studio.tabs.strategy}</p><h2>${copy.studio.strategyTitle}</h2><p>${copy.studio.strategyText}</p><span class="data-ribbon">${copy.studio.dataLabel}</span></div>
    <div class="strategy-demo"><div class="strategy-demo-center">${copy.studio.objective}</div><div class="strategy-demo-node n1">${copy.services.items.strategy.visual}</div><div class="strategy-demo-node n2">${copy.studio.audience}</div><div class="strategy-demo-node n3">${copy.studio.channels}</div><div class="strategy-demo-node n4">${copy.studio.measurement}</div></div></div>`;
}

const recentMonthlyData = [
  { month: "2025-07", revenue: 72400, direct: 28600, operating: 18300 },
  { month: "2025-08", revenue: 76100, direct: 30100, operating: 18800 },
  { month: "2025-09", revenue: 73900, direct: 29400, operating: 18500 },
  { month: "2025-10", revenue: 80200, direct: 31600, operating: 19200 },
  { month: "2025-11", revenue: 84600, direct: 33700, operating: 19800 },
  { month: "2025-12", revenue: 83100, direct: 33000, operating: 20200 },
  { month: "2026-01", revenue: 85900, direct: 34100, operating: 20500 },
  { month: "2026-02", revenue: 87800, direct: 34800, operating: 20700 },
  { month: "2026-03", revenue: 90400, direct: 35600, operating: 21100 },
  { month: "2026-04", revenue: 93100, direct: 36900, operating: 21400 },
  { month: "2026-05", revenue: 96500, direct: 38200, operating: 21900 },
  { month: "2026-06", revenue: 100200, direct: 39700, operating: 22400 },
];

const monthlyData = [
  ...recentMonthlyData.map((row) => {
    const [year, month] = row.month.split("-").map(Number);
    return {
      ...row,
      month: `${year - 1}-${String(month).padStart(2, "0")}`,
      revenue: Math.round(row.revenue * 0.79),
      direct: Math.round(row.direct * 0.81),
      operating: Math.round(row.operating * 0.88),
    };
  }),
  ...recentMonthlyData,
];

function money(amount) {
  const languageTag = locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-MA";
  return new Intl.NumberFormat(languageTag, {
    style: "currency",
    currency: "MAD",
    maximumFractionDigits: 0,
  }).format(amount);
}

const categoryShares = [0.46, 0.34, 0.20];
const channelShares = [0.42, 0.34, 0.24];
const averageOrders = [410, 560, 780];
const channelLeadRates = [0.055, 0.078, 0.102];
const channelClickRates = [0.024, 0.036, 0.048];
const channelSpendRates = [0.024, 0.052, 0.105];
const businessUnitShares = [0.58, 0.42];
const dashboardLabels = copy.studio.dashboard;
const localeTag = locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-MA";
const monthFormatter = new Intl.DateTimeFormat(localeTag, { month: "short", timeZone: "UTC" });
const monthYearFormatter = new Intl.DateTimeFormat(localeTag, { month: "short", year: "numeric", timeZone: "UTC" });
const countFormatter = new Intl.NumberFormat(localeTag, { maximumFractionDigits: 0 });
const percentFormatter = new Intl.NumberFormat(localeTag, { maximumFractionDigits: 1 });

function dashboardPercent(value) {
  return `${value >= 0 ? "+" : ""}${percentFormatter.format(value)}%`;
}

function filteredSalesFacts(rows, categoryFilter, channelFilter) {
  return rows.flatMap((month) =>
    dashboardLabels.categories.flatMap((category, categoryIndex) => {
      if (categoryFilter !== "all" && Number(categoryFilter) !== categoryIndex) return [];
      return dashboardLabels.channels.flatMap((channel, channelIndex) => {
        if (channelFilter !== "all" && Number(channelFilter) !== channelIndex) return [];
        const allocation = categoryShares[categoryIndex] * channelShares[channelIndex];
        const revenue = Math.round(month.revenue * allocation);
        const direct = Math.round(month.direct * allocation);
        const operating = Math.round(month.operating * allocation);
        const transactions = Math.round(revenue / averageOrders[categoryIndex]);
        const visits = Math.round(revenue / (11 + channelIndex * 3));
        const leads = Math.round(visits * channelLeadRates[channelIndex]);
        const newOrders = Math.round(transactions * 0.62);
        return [{
          month: month.month,
          category,
          categoryIndex,
          channel,
          channelIndex,
          revenue,
          direct,
          operating,
          transactions,
          visits,
          leads,
          newOrders,
          returningOrders: transactions - newOrders,
        }];
      });
    }),
  );
}

function aggregateFacts(rows) {
  return rows.reduce((sum, row) => {
    for (const key of ["revenue", "direct", "operating", "transactions", "visits", "leads", "newOrders", "returningOrders", "spend", "reach", "impressions", "clicks"]) {
      sum[key] += row[key] || 0;
    }
    return sum;
  }, { revenue: 0, direct: 0, operating: 0, transactions: 0, visits: 0, leads: 0, newOrders: 0, returningOrders: 0, spend: 0, reach: 0, impressions: 0, clicks: 0 });
}

function marketingFacts(salesFacts) {
  return salesFacts.map((row) => {
    const clicks = Math.round(row.visits * 1.18);
    return {
      ...row,
      spend: Math.round(row.revenue * channelSpendRates[row.channelIndex]),
      clicks,
      impressions: Math.round(clicks / channelClickRates[row.channelIndex]),
      reach: Math.round(clicks / channelClickRates[row.channelIndex] * 0.72),
    };
  });
}

function operationsFacts(rows) {
  return rows.flatMap((month, monthIndex) =>
    dashboardLabels.units.map((unit, unitIndex) => {
      const allocation = businessUnitShares[unitIndex];
      const completed = Math.round((month.revenue / 430) * allocation);
      const onTimeRate = 0.82 + ((monthIndex + unitIndex * 2) % 7) * 0.018;
      return {
        month: month.month,
        unit,
        completed,
        onTime: Math.round(completed * onTimeRate),
        cycleDays: 3.2 + ((monthIndex * 2 + unitIndex) % 6) * 0.24,
        operating: Math.round(month.operating * allocation),
      };
    }),
  );
}

function sumField(rows, field) {
  return rows.reduce((sum, row) => sum + (row[field] || 0), 0);
}

function changePercent(current, previous) {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
}

function replaceDashboardTokens(template, values) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

function filteredRows(monthCount, categoryFilter, channelFilter) {
  return filteredSalesFacts(monthlyData.slice(-monthCount), categoryFilter, channelFilter);
}

function monthlyAggregates(facts) {
  const grouped = new Map();
  facts.forEach((row) => {
    const current = grouped.get(row.month) || {
      month: row.month,
      revenue: 0,
      expenses: 0,
      net: 0,
      transactions: 0,
      visits: 0,
      leads: 0,
    };
    current.revenue += row.revenue;
    current.expenses += row.direct + row.operating;
    current.net += row.revenue - row.direct - row.operating;
    current.transactions += row.transactions;
    current.visits += row.visits;
    current.leads += row.leads;
    grouped.set(row.month, current);
  });
  return [...grouped.values()];
}

function renderTrendChart(rows, series, label) {
  if (!rows.length) return `<p class="dashboard-empty">${dashboardLabels.noData}</p>`;
  const width = 900;
  const height = 300;
  const left = 78;
  const right = 18;
  const top = 23;
  const bottom = 52;
  const chartHeight = height - top - bottom;
  const chartWidth = width - left - right;
  const maxValue = Math.max(1, ...rows.flatMap((row) => series.map((item) => row[item.field])));
  const grid = Array.from({ length: 5 }, (_, index) => {
    const y = top + (chartHeight / 4) * index;
    const value = maxValue * (1 - index / 4);
    return `<line class="chart-gridline" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"></line><text class="chart-axis-label" x="${left - 10}" y="${y + 4}" text-anchor="end">${new Intl.NumberFormat(localeTag, { notation: "compact", maximumFractionDigits: 1 }).format(value)}</text>`;
  }).join("");
  const x = (index) => rows.length === 1 ? left + chartWidth / 2 : left + (chartWidth * index) / (rows.length - 1);
  const y = (value) => top + chartHeight - (value / maxValue) * chartHeight;
  const lines = series.map((item) => {
    const points = rows.map((row, index) => `${x(index)},${y(row[item.field])}`).join(" ");
    const markers = rows.map((row, index) => `<circle class="chart-point ${item.className}" cx="${x(index)}" cy="${y(row[item.field])}" r="3"><title>${monthYearFormatter.format(new Date(`${row.month}-01T00:00:00Z`))}: ${item.label} ${money(row[item.field])}</title></circle>`).join("");
    return `<polyline class="chart-line ${item.className}" points="${points}"></polyline>${markers}`;
  }).join("");
  const labelStep = Math.max(1, Math.ceil(rows.length / 8));
  const months = rows.map((row, index) => index % labelStep === 0 || index === rows.length - 1
    ? `<text class="chart-axis-label chart-month-label" x="${x(index)}" y="${height - 17}" text-anchor="middle">${monthFormatter.format(new Date(`${row.month}-01T00:00:00Z`))}</text>`
    : "").join("");
  const legend = series.map((item) => `<span><i class="legend-swatch ${item.className}"></i>${item.label}</span>`).join("");
  return `<div class="dashboard-chart-card">
    <div class="dashboard-chart-heading"><div><p class="eyebrow">${dashboardLabels.scope}</p><h3>${label}</h3></div><div class="dashboard-chart-legend">${legend}</div></div>
    <div class="dashboard-svg-scroll"><svg class="dashboard-line-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
      <title>${label}</title>${grid}${lines}${months}
    </svg></div>
  </div>`;
}

function renderMetricCard(label, value, delta, definition, className = "", deltaSuffix = "%", deltaDirection = "higher") {
  const deltaText = delta === null
    ? dashboardLabels.noComparison
    : `${delta > 0 ? "+" : ""}${percentFormatter.format(delta)}${deltaSuffix}`;
  const isPositive = deltaDirection === "lower" ? delta < 0 : delta > 0;
  const deltaClass = delta === null || delta === 0 ? "delta-neutral" : isPositive ? "delta-positive" : "delta-negative";
  return `<article class="dashboard-kpi ${className}">
    <div class="dashboard-kpi-label">${label}<details class="metric-definition"><summary aria-label="${dashboardLabels.definitionHint}">i</summary><p>${definition}</p></details></div>
    <strong>${value}</strong><small class="${deltaClass}">${deltaText} <span>${dashboardLabels.priorComparison}</span></small>
  </article>`;
}

function groupBy(rows, key) {
  const groups = new Map();
  rows.forEach((row) => {
    const current = groups.get(row[key]) || [];
    current.push(row);
    groups.set(row[key], current);
  });
  return groups;
}

function renderCategoryMix(facts) {
  const totals = [...groupBy(facts, "category")].map(([category, rows]) => ({
    category,
    revenue: sumField(rows, "revenue"),
  })).sort((a, b) => b.revenue - a.revenue);
  const max = Math.max(1, ...totals.map((item) => item.revenue));
  return `<section class="dashboard-panel">
    <div class="dashboard-panel-heading"><div><p class="eyebrow">${dashboardLabels.share}</p><h3>${dashboardLabels.categoryMix}</h3></div></div>
    <div class="share-list">${totals.map((item) => `<div class="share-row"><div><span>${item.category}</span><strong>${money(item.revenue)}</strong></div><div class="share-track"><i style="--share:${(item.revenue / max) * 100}%"></i></div></div>`).join("")}</div>
  </section>`;
}

function renderProfitBridge(totals) {
  const steps = [
    { label: dashboardLabels.revenue, value: totals.revenue, kind: "bridge-total" },
    { label: dashboardLabels.costsLegend, value: totals.direct, kind: "bridge-cost" },
    { label: dashboardLabels.grossProfit, value: totals.revenue - totals.direct, kind: "bridge-result" },
    { label: dashboardLabels.expenses, value: totals.operating, kind: "bridge-cost" },
    { label: dashboardLabels.netProfit, value: totals.revenue - totals.direct - totals.operating, kind: "bridge-final" },
  ];
  const max = Math.max(1, totals.revenue);
  const baseline = 205;
  const plotHeight = 160;
  const barWidth = 72;
  const gap = 78;
  const start = 46;
  const bars = steps.map((step, index) => {
    const amountHeight = Math.max(2, (step.value / max) * plotHeight);
    const x = start + index * (barWidth + gap);
    const topValue = index === 1 ? totals.revenue : index === 3 ? totals.revenue - totals.direct : step.value;
    const y = baseline - (topValue / max) * plotHeight;
    return `<rect class="bridge-column ${step.kind}" x="${x}" y="${y}" width="${barWidth}" height="${amountHeight}"><title>${step.label}: ${money(step.value)}</title></rect><text class="bridge-value" x="${x + barWidth / 2}" y="${Math.max(14, y - 8)}" text-anchor="middle">${new Intl.NumberFormat(localeTag, { notation: "compact", maximumFractionDigits: 1 }).format(step.value)}</text><text class="bridge-label" x="${x + barWidth / 2}" y="${baseline + 22}" text-anchor="middle">${step.label}</text>`;
  }).join("");
  const connectors = [0, 1, 2, 3].map((index) => {
    const x1 = start + index * (barWidth + gap) + barWidth;
    const x2 = start + (index + 1) * (barWidth + gap);
    const levels = [
      totals.revenue,
      totals.revenue - totals.direct,
      totals.revenue - totals.direct,
      totals.revenue - totals.direct - totals.operating,
    ];
    const level = levels[index];
    const y = baseline - (level / max) * plotHeight;
    return `<line class="bridge-connector" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"></line>`;
  }).join("");
  return `<section class="dashboard-panel">
    <div class="dashboard-panel-heading"><div><p class="eyebrow">${dashboardLabels.definitionHint}</p><h3>${dashboardLabels.profitBridge}</h3></div></div>
    <div class="dashboard-svg-scroll"><svg class="profit-bridge" viewBox="0 0 796 252" role="img" aria-label="${dashboardLabels.profitBridge}">
      <title>${dashboardLabels.profitBridge}</title><line class="bridge-baseline" x1="25" y1="${baseline}" x2="780" y2="${baseline}"></line>${connectors}${bars}
    </svg></div>
  </section>`;
}

function renderMonthlyTable(rows) {
  return `<details class="dashboard-data-table"><summary>${dashboardLabels.tableMonth} · ${rows.length}</summary><div class="dashboard-table-scroll"><table>
    <thead><tr><th>${dashboardLabels.tableMonth}</th><th>${dashboardLabels.tableRevenue}</th><th>${dashboardLabels.tableExpenses}</th><th>${dashboardLabels.tableProfit}</th><th>${dashboardLabels.tableTransactions}</th></tr></thead>
    <tbody>${rows.map((row) => `<tr><th scope="row">${monthYearFormatter.format(new Date(`${row.month}-01T00:00:00Z`))}</th><td>${money(row.revenue)}</td><td>${money(row.expenses)}</td><td>${money(row.net)}</td><td>${countFormatter.format(row.transactions)}</td></tr>`).join("")}</tbody>
  </table></div></details>`;
}

function renderFunnel(totals) {
  const steps = [
    { label: dashboardLabels.visits, value: totals.visits },
    { label: dashboardLabels.leads, value: totals.leads },
    { label: dashboardLabels.transactions, value: totals.transactions },
  ];
  const max = Math.max(1, ...steps.map((step) => step.value));
  return `<section class="dashboard-panel">
    <div class="dashboard-panel-heading"><div><p class="eyebrow">${dashboardLabels.definitionConversion}</p><h3>${dashboardLabels.salesJourney}</h3></div></div>
    <div class="funnel-list">${steps.map((step, index) => `<div class="funnel-row"><div class="funnel-label"><span>0${index + 1} · ${step.label}</span><strong>${countFormatter.format(step.value)}</strong></div><div class="funnel-track"><i class="funnel-step-${index}" style="--funnel:${Math.max(5, (step.value / max) * 100)}%"></i></div>${index > 0 ? `<small>${percentFormatter.format((step.value / steps[index - 1].value) * 100)}% ${dashboardLabels.stepConversion}</small>` : ""}</div>`).join("")}</div>
  </section>`;
}

function renderCustomerMix(totals) {
  const count = totals.newOrders + totals.returningOrders;
  const newShare = count ? (totals.newOrders / count) * 100 : 0;
  return `<section class="dashboard-panel">
    <div class="dashboard-panel-heading"><div><p class="eyebrow">${dashboardLabels.transactions}</p><h3>${dashboardLabels.customerMix}</h3></div></div>
    <div class="customer-mix-bar" role="img" aria-label="${dashboardLabels.newCustomers}: ${countFormatter.format(totals.newOrders)}; ${dashboardLabels.returningCustomers}: ${countFormatter.format(totals.returningOrders)}">
      <span class="customer-new" style="--mix:${newShare}%"></span><span class="customer-repeat" style="--mix:${100 - newShare}%"></span>
    </div>
    <div class="customer-mix-legend"><span><i class="customer-new"></i>${dashboardLabels.newCustomers}<strong>${countFormatter.format(totals.newOrders)}</strong></span><span><i class="customer-repeat"></i>${dashboardLabels.returningCustomers}<strong>${countFormatter.format(totals.returningOrders)}</strong></span></div>
  </section>`;
}

function renderChannelTable(rows) {
  const groups = [...groupBy(rows, "channel")].map(([channel, facts]) => {
    const totals = aggregateFacts(facts);
    const costPerLead = totals.leads ? totals.spend / totals.leads : 0;
    const clickRate = totals.impressions ? (totals.clicks / totals.impressions) * 100 : 0;
    return { channel, ...totals, costPerLead, clickRate };
  }).sort((a, b) => b.leads - a.leads);
  const maxLeads = Math.max(1, ...groups.map((item) => item.leads));
  return `<section class="dashboard-panel">
    <div class="dashboard-panel-heading"><div><p class="eyebrow">${dashboardLabels.scope}</p><h3>${dashboardLabels.channelPerformance}</h3></div></div>
    <div class="channel-performance-list">${groups.map((item) => `<article class="channel-performance-row"><div class="channel-row-title"><strong>${item.channel}</strong><span>${dashboardLabels.leads}: ${countFormatter.format(item.leads)}</span></div><div class="share-track"><i style="--share:${(item.leads / maxLeads) * 100}%"></i></div><dl><div><dt>${dashboardLabels.spend}</dt><dd>${money(item.spend)}</dd></div><div><dt>${dashboardLabels.costPerLead}</dt><dd>${money(item.costPerLead)}</dd></div><div><dt>${dashboardLabels.clickRate}</dt><dd>${percentFormatter.format(item.clickRate)}%</dd></div></dl></article>`).join("")}</div>
  </section>`;
}

function renderOperationsPanel(rows, previousRows, unitFilter) {
  const selectedRows = rows.filter((row) => unitFilter === "all" || String(dashboardLabels.units.indexOf(row.unit)) === unitFilter);
  const selectedPreviousRows = previousRows.filter((row) => unitFilter === "all" || String(dashboardLabels.units.indexOf(row.unit)) === unitFilter);
  const groups = [...groupBy(selectedRows, "unit")].map(([unit, facts]) => {
    const completed = sumField(facts, "completed");
    const onTime = sumField(facts, "onTime");
    const cycle = facts.reduce((sum, row) => sum + row.cycleDays * row.completed, 0);
    return {
      unit,
      completed,
      onTime,
      onTimeRate: completed ? (onTime / completed) * 100 : 0,
      cycleDays: completed ? cycle / completed : 0,
      operating: sumField(facts, "operating"),
    };
  });
  const totalCompleted = sumField(selectedRows, "completed");
  const totalOnTime = sumField(selectedRows, "onTime");
  const weightedCycle = selectedRows.reduce((sum, row) => sum + row.cycleDays * row.completed, 0);
  const previousCompleted = sumField(selectedPreviousRows, "completed");
  const previousOnTime = sumField(selectedPreviousRows, "onTime");
  const previousCycleTotal = selectedPreviousRows.reduce((sum, row) => sum + row.cycleDays * row.completed, 0);
  const currentOnTimeRate = totalCompleted ? (totalOnTime / totalCompleted) * 100 : 0;
  const previousOnTimeRate = previousCompleted ? (previousOnTime / previousCompleted) * 100 : 0;
  const currentCycle = totalCompleted ? weightedCycle / totalCompleted : 0;
  const previousCycle = previousCompleted ? previousCycleTotal / previousCompleted : 0;
  return `<div class="dashboard-kpi-grid">
      ${renderMetricCard(dashboardLabels.completed, countFormatter.format(totalCompleted), changePercent(totalCompleted, previousCompleted), dashboardLabels.definitionCompleted)}
      ${renderMetricCard(dashboardLabels.onTimeRate, `${percentFormatter.format(currentOnTimeRate)}%`, currentOnTimeRate - previousOnTimeRate, dashboardLabels.definitionOnTime, "", dashboardLabels.points)}
      ${renderMetricCard(dashboardLabels.cycleDays, percentFormatter.format(currentCycle), changePercent(currentCycle, previousCycle), dashboardLabels.definitionCycle, "", "%", "lower")}
      ${renderMetricCard(dashboardLabels.expenses, money(sumField(selectedRows, "operating")), changePercent(sumField(selectedRows, "operating"), sumField(selectedPreviousRows, "operating")), copy.studio.definitionExpenses, "", "%", "lower")}
    </div>
    <section class="dashboard-panel">
      <div class="dashboard-panel-heading"><div><p class="eyebrow">${dashboardLabels.unitFilter}</p><h3>${dashboardLabels.operationsScorecard}</h3></div>
        <label class="dashboard-inline-filter">${dashboardLabels.unitFilter}<select data-dashboard-filter="unit"><option value="all"${unitFilter === "all" ? " selected" : ""}>${dashboardLabels.all}</option>${dashboardLabels.units.map((unit, index) => `<option value="${index}"${unitFilter === String(index) ? " selected" : ""}>${unit}</option>`).join("")}</select></label>
      </div>
      <div class="operations-table-scroll"><table class="operations-table"><thead><tr><th>${dashboardLabels.unitFilter}</th><th>${dashboardLabels.completed}</th><th>${dashboardLabels.onTimeRate}</th><th>${dashboardLabels.cycleDays}</th><th>${dashboardLabels.expenses}</th></tr></thead>
        <tbody>${groups.map((item) => `<tr><th scope="row">${item.unit}</th><td>${countFormatter.format(item.completed)}</td><td>${percentFormatter.format(item.onTimeRate)}%</td><td>${percentFormatter.format(item.cycleDays)}</td><td>${money(item.operating)}</td></tr>`).join("")}</tbody>
      </table></div>
    </section>`;
}

function renderInsights(facts, current, previous, marketing) {
  const categoryTotals = [...groupBy(facts, "category")].map(([category, rows]) => ({ category, value: sumField(rows, "revenue") })).sort((a, b) => b.value - a.value);
  const channelTotals = [...groupBy(marketing, "channel")].map(([channel, rows]) => ({ channel, leads: sumField(rows, "leads") })).sort((a, b) => b.leads - a.leads);
  const currentExpenses = current.direct + current.operating;
  const previousExpenses = previous.direct + previous.operating;
  const currentNet = current.revenue - currentExpenses;
  const previousNet = previous.revenue - previousExpenses;
  const currentMargin = current.revenue ? (currentNet / current.revenue) * 100 : 0;
  const previousMargin = previous.revenue ? (previousNet / previous.revenue) * 100 : 0;
  const changeExpenses = changePercent(currentExpenses, previousExpenses);
  const changeRevenue = changePercent(current.revenue, previous.revenue);
  const insightItems = [
    replaceDashboardTokens(dashboardLabels.costInsight, {
      expenses: changeExpenses === null ? "—" : dashboardPercent(changeExpenses),
      revenue: changeRevenue === null ? "—" : dashboardPercent(changeRevenue),
      margin: percentFormatter.format(currentMargin),
    }),
    replaceDashboardTokens(dashboardLabels.marginInsight, {
      change: percentFormatter.format(currentMargin - previousMargin),
      margin: percentFormatter.format(currentMargin),
    }),
  ];
  if (categoryTotals[0]) {
    const share = current.revenue ? (categoryTotals[0].value / current.revenue) * 100 : 0;
    insightItems.push(replaceDashboardTokens(dashboardLabels.categoryInsight, {
      category: categoryTotals[0].category,
      share: percentFormatter.format(share),
    }));
  }
  if (channelTotals[0]) {
    insightItems.push(replaceDashboardTokens(dashboardLabels.channelInsight, {
      channel: channelTotals[0].channel,
      leads: countFormatter.format(channelTotals[0].leads),
    }));
  }
  return `<section class="dashboard-insights-grid" aria-label="${dashboardLabels.analyticalReadout}">
    ${insightItems.map((text, index) => `<article class="dashboard-insight"><span class="insight-index">0${index + 1}</span><p>${text}</p></article>`).join("")}
  </section>`;
}

function renderDashboardContent(section, data) {
  const { current, previous, facts, currentMarketing, previousMarketing, currentOperations, previousOperations, monthlyRows, unitFilter } = data;
  const expenses = current.direct + current.operating;
  const previousExpenses = previous.direct + previous.operating;
  const gross = current.revenue - current.direct;
  const net = current.revenue - expenses;
  const previousGross = previous.revenue - previous.direct;
  const previousNet = previous.revenue - previousExpenses;
  const currentMargin = current.revenue ? (net / current.revenue) * 100 : 0;
  const previousMargin = previous.revenue ? (previousNet / previous.revenue) * 100 : 0;
  const revenueChange = changePercent(current.revenue, previous.revenue);
  const expensesChange = changePercent(expenses, previousExpenses);
  const grossChange = changePercent(gross, previousGross);
  const netChange = changePercent(net, previousNet);
  const transactionChange = changePercent(current.transactions, previous.transactions);
  const conversion = current.visits ? (current.transactions / current.visits) * 100 : 0;
  const previousConversion = previous.visits ? (previous.transactions / previous.visits) * 100 : 0;
  const averageOrder = current.transactions ? current.revenue / current.transactions : 0;
  const previousAverageOrder = previous.transactions ? previous.revenue / previous.transactions : 0;
  const marketing = aggregateFacts(currentMarketing);
  const costPerLead = marketing.leads ? marketing.spend / marketing.leads : 0;
  const clickRate = marketing.impressions ? (marketing.clicks / marketing.impressions) * 100 : 0;
  const series = [
    { field: "revenue", label: dashboardLabels.revenueLegendShort, className: "series-revenue" },
    { field: "expenses", label: dashboardLabels.costsLegend, className: "series-expenses" },
    { field: "net", label: dashboardLabels.netLegend, className: "series-net" },
  ];
  const metricCards = (items) => `<div class="dashboard-kpi-grid">${items.join("")}</div>`;
  const revenueCard = renderMetricCard(dashboardLabels.revenue, money(current.revenue), revenueChange, copy.studio.definitionRevenue);
  const expensesCard = renderMetricCard(dashboardLabels.expenses, money(expenses), expensesChange, copy.studio.definitionExpenses, "", "%", "lower");
  const grossCard = renderMetricCard(dashboardLabels.grossProfit, money(gross), grossChange, copy.studio.definitionGross);
  const netCard = renderMetricCard(dashboardLabels.netProfit, money(net), netChange, copy.studio.definitionNet);
  const marginCard = renderMetricCard(dashboardLabels.netMargin, `${percentFormatter.format(currentMargin)}%`, currentMargin - previousMargin, dashboardLabels.definitionMargin, "", dashboardLabels.points);
  const transactionsCard = renderMetricCard(dashboardLabels.transactions, countFormatter.format(current.transactions), transactionChange, dashboardLabels.tableTransactions);
  const conversionCard = renderMetricCard(dashboardLabels.conversionRate, `${percentFormatter.format(conversion)}%`, conversion - previousConversion, dashboardLabels.definitionConversion, "", dashboardLabels.points);

  if (section === "finance") {
    return `${metricCards([revenueCard, expensesCard, grossCard, netCard, marginCard])}
      ${renderTrendChart(monthlyRows, series, dashboardLabels.revenueTrend)}
      <div class="dashboard-two-column">${renderProfitBridge(current)}${renderCategoryMix(facts)}</div>
      ${renderMonthlyTable(monthlyRows)}`;
  }
  if (section === "sales") {
    const salesSeries = [
      { field: "transactions", label: dashboardLabels.transactions, className: "series-revenue" },
      { field: "leads", label: dashboardLabels.leads, className: "series-net" },
    ];
    return `${metricCards([
      transactionsCard,
      renderMetricCard(dashboardLabels.averageOrder, money(averageOrder), changePercent(averageOrder, previousAverageOrder), dashboardLabels.definitionAverageOrder),
      renderMetricCard(dashboardLabels.newCustomers, countFormatter.format(current.newOrders), changePercent(current.newOrders, previous.newOrders), dashboardLabels.transactions),
      renderMetricCard(dashboardLabels.returningCustomers, countFormatter.format(current.returningOrders), changePercent(current.returningOrders, previous.returningOrders), dashboardLabels.transactions),
      conversionCard,
    ])}
      ${renderTrendChart(monthlyRows, salesSeries, dashboardLabels.salesJourney)}
      <div class="dashboard-two-column">${renderFunnel(current)}${renderCustomerMix(current)}</div>
      ${renderMonthlyTable(monthlyRows)}`;
  }
  if (section === "marketing") {
    const previousMarketingTotals = aggregateFacts(previousMarketing);
    const previousCostPerLead = previousMarketingTotals.leads ? previousMarketingTotals.spend / previousMarketingTotals.leads : 0;
    const previousClickRate = previousMarketingTotals.impressions
      ? (previousMarketingTotals.clicks / previousMarketingTotals.impressions) * 100
      : 0;
    return `${metricCards([
      renderMetricCard(dashboardLabels.spend, money(marketing.spend), changePercent(marketing.spend, previousMarketingTotals.spend), copy.studio.definitionExpenses, "", "%", "lower"),
      renderMetricCard(dashboardLabels.leads, countFormatter.format(marketing.leads), changePercent(marketing.leads, previousMarketingTotals.leads), dashboardLabels.salesJourney),
      renderMetricCard(dashboardLabels.costPerLead, money(costPerLead), changePercent(costPerLead, previousCostPerLead), `${dashboardLabels.spend} ÷ ${dashboardLabels.leads}`, "", "%", "lower"),
      renderMetricCard(dashboardLabels.clickRate, `${percentFormatter.format(clickRate)}%`, clickRate - previousClickRate, `${dashboardLabels.clicks} ÷ ${dashboardLabels.impressions}`, "", dashboardLabels.points),
      renderMetricCard(dashboardLabels.reach, countFormatter.format(marketing.reach), changePercent(marketing.reach, previousMarketingTotals.reach), dashboardLabels.definitionReach),
    ])}
      ${renderChannelTable(currentMarketing)}
      ${renderTrendChart(monthlyRows, [
        { field: "leads", label: dashboardLabels.leadsLegend, className: "series-revenue" },
        { field: "transactions", label: dashboardLabels.transactions, className: "series-net" },
      ], dashboardLabels.channelPerformance)}
      <p class="dashboard-footnote">${dashboardLabels.snapshot}</p>`;
  }
  if (section === "operations") {
    return `${renderOperationsPanel(currentOperations, previousOperations, unitFilter)}
      <p class="dashboard-footnote">${dashboardLabels.snapshot}</p>`;
  }
  if (section === "insights") {
    return `${renderInsights(facts, current, previous, currentMarketing)}
      ${renderTrendChart(monthlyRows, series, dashboardLabels.revenueTrend)}
      ${renderMonthlyTable(monthlyRows)}`;
  }
  return `${metricCards([revenueCard, expensesCard, grossCard, netCard, marginCard, transactionsCard, conversionCard])}
    ${renderTrendChart(monthlyRows, series, dashboardLabels.revenueTrend)}
    <div class="dashboard-two-column">${renderProfitBridge(current)}${renderCategoryMix(facts)}</div>
    ${renderInsights(facts, current, previous, currentMarketing)}
    ${renderMonthlyTable(monthlyRows)}`;
}

function renderDashboard(state = {}) {
  const monthCount = state.monthCount || 3;
  const categoryFilter = state.categoryFilter || "all";
  const channelFilter = state.channelFilter || "all";
  const unitFilter = state.unitFilter || "all";
  const section = state.section || "overview";
  const visibleRows = monthlyData.slice(-monthCount);
  const previousRows = monthlyData.slice(-monthCount * 2, -monthCount);
  const currentFacts = filteredSalesFacts(visibleRows, categoryFilter, channelFilter);
  const previousFacts = filteredSalesFacts(previousRows, categoryFilter, channelFilter);
  const current = aggregateFacts(currentFacts);
  const previous = aggregateFacts(previousFacts);
  const currentMarketing = marketingFacts(currentFacts);
  const previousMarketing = marketingFacts(previousFacts);
  const currentOperations = operationsFacts(visibleRows);
  const previousOperations = operationsFacts(previousRows);
  const currentOperationsFiltered = currentOperations.filter((row) => unitFilter === "all" || String(dashboardLabels.units.indexOf(row.unit)) === unitFilter);
  const previousOperationsFiltered = previousOperations.filter((row) => unitFilter === "all" || String(dashboardLabels.units.indexOf(row.unit)) === unitFilter);
  const monthlyRows = monthlyAggregates(currentFacts);
  const periodOptions = [
    [3, copy.studio.months3],
    [6, copy.studio.months6],
    [12, dashboardLabels.period12],
  ];
  const data = { current, previous, facts: currentFacts, currentMarketing, previousMarketing, currentOperations: currentOperationsFiltered, previousOperations: previousOperationsFiltered, monthlyRows, unitFilter };
  const moduleTabs = Object.entries(dashboardLabels.modules).map(([key, label]) => `<button type="button" class="dashboard-module${key === section ? " is-active" : ""}" role="tab" id="dashboard-tab-${key}" aria-controls="dashboard-module-panel" aria-selected="${key === section}" data-dashboard-section="${key}">${label}</button>`).join("");
  const categoryOptions = dashboardLabels.categories.map((label, index) => `<option value="${index}"${categoryFilter === String(index) ? " selected" : ""}>${label}</option>`).join("");
  const channelOptions = dashboardLabels.channels.map((label, index) => `<option value="${index}"${channelFilter === String(index) ? " selected" : ""}>${label}</option>`).join("");
  const periodStart = monthYearFormatter.format(new Date(`${visibleRows[0].month}-01T00:00:00Z`));
  const periodEnd = monthYearFormatter.format(new Date(`${visibleRows.at(-1).month}-01T00:00:00Z`));
  return `<div class="dashboard-wrap">
    <header class="dashboard-header">
      <div><p class="eyebrow">${dashboardLabels.dataset}</p><h2>${dashboardLabels.title}</h2><p>${dashboardLabels.subtitle}</p></div>
      <div class="dashboard-period-summary"><span>${copy.studio.period}</span><strong>${periodStart} — ${periodEnd}</strong><small>${dashboardLabels.coverage}</small></div>
    </header>
    <div class="dashboard-controls">
      <label>${copy.studio.filter}<select id="period-filter" data-dashboard-filter="period" aria-label="${copy.studio.filter}">${periodOptions.map(([value, label]) => `<option value="${value}"${monthCount === value ? " selected" : ""}>${label}</option>`).join("")}</select></label>
      <label>${dashboardLabels.categoryFilter}<select data-dashboard-filter="category" aria-label="${dashboardLabels.categoryFilter}"><option value="all"${categoryFilter === "all" ? " selected" : ""}>${dashboardLabels.all}</option>${categoryOptions}</select></label>
      <label>${dashboardLabels.channelFilter}<select data-dashboard-filter="channel" aria-label="${dashboardLabels.channelFilter}"><option value="all"${channelFilter === "all" ? " selected" : ""}>${dashboardLabels.all}</option>${channelOptions}</select></label>
      <div class="dashboard-actions"><button type="button" class="dashboard-action" data-dashboard-export>${dashboardLabels.export}</button><button type="button" class="dashboard-action" data-dashboard-print>${dashboardLabels.print}</button></div>
    </div>
    <p class="dashboard-filter-note">${dashboardLabels.scope}</p>
    <nav class="dashboard-module-nav" role="tablist" aria-label="${dashboardLabels.title}">${moduleTabs}</nav>
    <section class="dashboard-module-panel" id="dashboard-module-panel" role="tabpanel" aria-labelledby="dashboard-tab-${section}">
      ${renderDashboardContent(section, data)}
    </section>
    <footer class="dashboard-data-footer"><span>${dashboardLabels.snapshot}</span><span>${dashboardLabels.coverage}</span><span>${copy.studio.source}: ${copy.studio.sourceValue}</span></footer>
  </div>`;
}

function demonstrationsPage() {
  return `${pageHeading(copy.studio.eyebrow, copy.studio.title, copy.studio.intro)}
    <section class="demo-section">
      <div class="demo-tabs" role="tablist" aria-label="${copy.studio.eyebrow}">
        ${Object.entries(copy.studio.tabs).map(([key, label], index) => `<button type="button" class="demo-tab${index === 0 ? " is-active" : ""}" role="tab" id="tab-${key}" aria-controls="demo-panel" aria-selected="${index === 0}" data-demo="${key}">${label}</button>`).join("")}
      </div>
      <div id="demo-panel" class="demo-panel" role="tabpanel" aria-labelledby="tab-strategy">${demoPanel("strategy")}</div>
    </section>`;
}

function workPage() {
  return `${pageHeading(copy.work.eyebrow, copy.work.title, copy.work.intro)}
    <section class="work-status-grid">${copy.work.statuses.map(([title, text], index) => `<article class="work-status-card"><span class="detail-number">0${index + 1}</span><p class="status-chip">${title}</p><h2>${title}</h2><p>${text}</p></article>`).join("")}</section>
    <p class="illustrative-notice">${copy.common.disclaimer}</p>`;
}

function contactPage() {
  const options = serviceOrder.map((id) => `<label class="contact-service-option"><input type="checkbox" name="service" value="${id}" /><span>${copy.services.items[id].title}</span></label>`).join("");
  const whatsappNumber = window.BELLUSER_WHATSAPP_NUMBER;
  const whatsappLink = typeof whatsappNumber === "string" && /^\d{8,15}$/.test(whatsappNumber)
    ? `<a class="contact-whatsapp" href="https://wa.me/${whatsappNumber}?text=${encodeURIComponent(copy.contact.whatsappMessage)}" target="_blank" rel="noopener noreferrer">${copy.contact.whatsappAppLink}<span>+${whatsappNumber}</span></a>`
    : "";
  return `${pageHeading(copy.contact.eyebrow, copy.contact.title, copy.contact.intro)}
    <section class="contact-layout"><div class="contact-aside"><p class="eyebrow"><span class="eyebrow-mark"></span>${copy.nav.contact}</p><h2>${copy.home.methodTitle}</h2><div class="contact-method"><span>01</span><p>${copy.home.note}</p></div><p class="contact-config-note">${copy.contact.deliveryNotice}</p>${whatsappLink}</div>
      <form class="contact-form" id="contact-form" method="post" target="contact-submit-frame">
        <label>${copy.contact.business}<input name="business" autocomplete="organization" maxlength="120" required /></label>
        <label>${copy.contact.email}<input name="email" type="email" autocomplete="email" maxlength="254" placeholder="${copy.contact.emailPlaceholder}" required /></label>
        <label>${copy.contact.category}<input name="category" maxlength="120" required /></label>
        <fieldset class="contact-service-group" aria-describedby="contact-service-hint contact-service-feedback">
          <legend>${copy.contact.service}</legend>
          <div class="contact-service-options">${options}</div>
          <p class="contact-service-hint" id="contact-service-hint">${copy.contact.serviceHint}</p>
          <p class="contact-service-feedback" id="contact-service-feedback" role="status" aria-live="polite" hidden></p>
        </fieldset>
        <div class="contact-honeypot" aria-hidden="true"><input name="contactCheck" tabindex="-1" autocomplete="off" /></div>
        <input type="hidden" name="requestId" />
        <p class="form-privacy">${copy.contact.privacyNotice}</p>
        <p class="form-status" id="contact-form-status" role="status" aria-live="polite"></p>
        <button class="button button-dark" type="submit">${copy.contact.submit}<span aria-hidden="true">→</span></button>
      </form>
      <iframe id="contact-submit-frame" name="contact-submit-frame" title="${copy.contact.submitFrameTitle}" hidden aria-hidden="true"></iframe>
    </section>`;
}

function notFoundPage() {
  return `${pageHeading("404", "—", copy.nav.home)}<a class="button button-dark" href="${routeUrl(locale)}">${copy.nav.home}</a>`;
}

function renderPage() {
  const content = page === "home" ? homePage()
    : page === "about" ? aboutPage()
      : page === "services" ? servicesPage()
        : page === "service-detail" ? serviceDetailPage(serviceId)
          : page === "demonstrations" ? demonstrationsPage()
            : page === "work" ? workPage()
              : page === "contact" ? contactPage()
                : notFoundPage();
  const root = document.querySelector("#app");
  root.innerHTML = `${header()}<main id="main-content">${content}</main>${footer()}`;
  const pageTitle = page === "service-detail"
    ? copy.services.items[serviceId].title
    : page === "demonstrations"
      ? copy.studio.title
      : page === "services"
        ? copy.services.title
        : page === "about"
          ? copy.about.title
          : page === "work"
            ? copy.work.title
            : page === "contact"
              ? copy.contact.title
              : copy.nav.home;
  document.title = `${pageTitle} — Belluser`;
  const languageSelect = document.querySelector("#language-select");
  languageSelect.addEventListener("change", (event) => {
    const nextLocale = event.currentTarget.value;
    const currentPage = serviceId ? "service-detail" : knownPages.has(page) ? page : "home";
    window.location.href = routeUrl(nextLocale, currentPage, serviceId || "");
  });
  setupMenu();
  setupContactForm();
  setupDemoTabs();
  setupBusinessAssistant();
}

function setupContactForm() {
  const form = document.querySelector("#contact-form");
  if (!(form instanceof HTMLFormElement)) return;

  const status = form.querySelector("#contact-form-status");
  const frame = document.querySelector("#contact-submit-frame");
  const submitButton = form.querySelector('button[type="submit"]');
  const requestIdField = form.elements.namedItem("requestId");
  const serviceOptions = [...form.querySelectorAll('input[name="service"]')];
  const serviceFeedback = form.querySelector("#contact-service-feedback");
  if (
    !(status instanceof HTMLElement)
    || !(frame instanceof HTMLIFrameElement)
    || !(submitButton instanceof HTMLButtonElement)
    || !(requestIdField instanceof HTMLInputElement)
    || serviceOptions.length === 0
    || !(serviceFeedback instanceof HTMLElement)
  ) return;

  const endpoint = window.BELLUSER_CONTACT_ENDPOINT;
  let activeRequestId = null;
  let timeoutId;

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function isValidEndpoint(value) {
    if (typeof value !== "string" || !value.trim()) return false;
    try {
      const url = new URL(value);
      return url.protocol === "https:"
        && url.hostname === "script.google.com"
        && /^\/macros\/s\/[^/]+\/exec$/.test(url.pathname);
    } catch {
      return false;
    }
  }

  function isTrustedResponseOrigin(origin) {
    try {
      const url = new URL(origin);
      return url.protocol === "https:"
        && (url.hostname === "script.googleusercontent.com"
          || url.hostname.endsWith("-script.googleusercontent.com"));
    } catch {
      return false;
    }
  }

  serviceOptions.forEach((option) => {
    option.addEventListener("change", () => {
      const selectedCount = serviceOptions.filter((item) => item.checked).length;
      if (selectedCount > 4) {
        option.checked = false;
        serviceFeedback.textContent = copy.contact.serviceLimit;
        serviceFeedback.hidden = false;
        return;
      }
      serviceFeedback.textContent = "";
      serviceFeedback.hidden = true;
    });
  });

  window.addEventListener("message", (event) => {
    if (!activeRequestId || !isTrustedResponseOrigin(event.origin)) return;
    const result = event.data;
    if (
      !result
      || result.type !== "belluser-contact-result"
      || result.requestId !== activeRequestId
    ) return;

    window.clearTimeout(timeoutId);
    activeRequestId = null;
    submitButton.disabled = false;
    form.removeAttribute("aria-busy");
    if (result.ok === true) {
      form.reset();
      setStatus(copy.contact.sent);
    } else {
      setStatus(copy.contact.sendError, true);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (activeRequestId) return;
    const selectedServiceCount = serviceOptions.filter((option) => option.checked).length;
    if (selectedServiceCount === 0) {
      serviceFeedback.textContent = copy.contact.serviceRequired;
      serviceFeedback.hidden = false;
      serviceOptions[0].focus();
      return;
    }
    serviceFeedback.textContent = "";
    serviceFeedback.hidden = true;
    if (!isValidEndpoint(endpoint)) {
      setStatus(copy.contact.notConfigured, true);
      return;
    }

    activeRequestId = crypto.randomUUID();
    requestIdField.value = activeRequestId;
    form.action = endpoint;
    submitButton.disabled = true;
    form.setAttribute("aria-busy", "true");
    setStatus(copy.contact.sending);

    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => {
      if (!activeRequestId) return;
      activeRequestId = null;
      submitButton.disabled = false;
      form.removeAttribute("aria-busy");
      setStatus(copy.contact.timeout, true);
    }, 30000);

    HTMLFormElement.prototype.submit.call(form);
  });
}

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

function setupDemoTabs() {
  const tabs = document.querySelectorAll("[data-demo]");
  if (!tabs.length) return;
  const panel = document.querySelector("#demo-panel");
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    const kind = tab.dataset.demo;
    panel.setAttribute("aria-labelledby", tab.id);
    panel.innerHTML = demoPanel(kind);
    setupDashboardInteractions();
  }));
  setupDashboardInteractions();
}

function readDashboardState() {
  const dashboard = document.querySelector(".dashboard-wrap");
  if (!dashboard) return null;
  return {
    monthCount: Number(dashboard.querySelector('[data-dashboard-filter="period"]').value),
    categoryFilter: dashboard.querySelector('[data-dashboard-filter="category"]').value,
    channelFilter: dashboard.querySelector('[data-dashboard-filter="channel"]').value,
    unitFilter: dashboard.querySelector('[data-dashboard-filter="unit"]')?.value || "all",
    section: dashboard.querySelector(".dashboard-module.is-active")?.dataset.dashboardSection || "overview",
  };
}

function refreshDashboard(state) {
  const dashboard = document.querySelector(".dashboard-wrap");
  if (!dashboard) return;
  dashboard.outerHTML = renderDashboard(state);
  setupDashboardInteractions();
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function exportDashboardCsv(state) {
  const rows = monthlyAggregates(filteredRows(state.monthCount, state.categoryFilter, state.channelFilter));
  const headers = [
    dashboardLabels.tableMonth,
    dashboardLabels.tableRevenue,
    dashboardLabels.tableExpenses,
    dashboardLabels.tableProfit,
    dashboardLabels.tableTransactions,
    dashboardLabels.dataSource,
    dashboardLabels.dataStatus,
  ];
  const csvRows = rows.map((row) => [
    row.month,
    row.revenue,
    row.expenses,
    row.net,
    row.transactions,
    copy.studio.sourceValue,
    dashboardLabels.dataset,
  ]);
  const csv = [headers, ...csvRows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = `belluser-illustrative-report-${state.monthCount}-months.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

function setupDashboardInteractions() {
  const dashboard = document.querySelector(".dashboard-wrap");
  if (!dashboard) return;
  dashboard.querySelectorAll("[data-dashboard-filter]").forEach((filter) => {
    filter.addEventListener("change", () => refreshDashboard(readDashboardState()));
  });
  dashboard.querySelectorAll("[data-dashboard-section]").forEach((tab) => {
    tab.addEventListener("click", () => refreshDashboard({
      ...readDashboardState(),
      section: tab.dataset.dashboardSection,
    }));
  });
  dashboard.querySelector("[data-dashboard-export]").addEventListener("click", () => {
    const state = readDashboardState();
    if (state) exportDashboardCsv(state);
  });
  dashboard.querySelector("[data-dashboard-print]").addEventListener("click", () => window.print());
}

function createAssistantIcon(kind) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute(
    "d",
    kind === "send"
      ? "M4 12h15m-6-6 6 6-6 6"
      : "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2v-5.5a7.5 7.5 0 1 1 17-4Z",
  );
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.7");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.append(path);
  return svg;
}

function setupBusinessAssistant() {
  const assistantCopy = copy.assistant;
  if (!assistantCopy) return;

  const root = document.createElement("div");
  root.className = "business-assistant";

  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "assistant-launcher";
  launcher.setAttribute("aria-label", assistantCopy.open);
  launcher.setAttribute("aria-controls", "business-assistant-panel");
  launcher.setAttribute("aria-expanded", "false");
  launcher.append(createAssistantIcon("chat"));
  const launcherLabel = document.createElement("span");
  launcherLabel.className = "assistant-launcher-label";
  launcherLabel.textContent = assistantCopy.label;
  launcher.append(launcherLabel);

  const panel = document.createElement("section");
  panel.id = "business-assistant-panel";
  panel.className = "assistant-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-hidden", "true");
  panel.setAttribute("aria-labelledby", "business-assistant-title");
  panel.inert = true;

  const header = document.createElement("header");
  header.className = "assistant-header";
  const heading = document.createElement("h2");
  heading.id = "business-assistant-title";
  heading.textContent = assistantCopy.title;
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "assistant-close";
  closeButton.setAttribute("aria-label", assistantCopy.close);
  closeButton.textContent = "×";
  header.append(heading, closeButton);

  const status = document.createElement("p");
  status.className = "assistant-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  const messages = document.createElement("div");
  messages.className = "assistant-messages";
  messages.setAttribute("role", "log");
  messages.setAttribute("aria-live", "polite");
  messages.setAttribute("aria-relevant", "additions text");
  messages.setAttribute("aria-label", assistantCopy.title);

  function appendMessage(role, text) {
    const message = document.createElement("div");
    message.className = `assistant-message assistant-message-${role}`;
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.append(paragraph);
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  }

  appendMessage("assistant", assistantCopy.welcome);

  const contactLinks = document.createElement("div");
  contactLinks.className = "assistant-contact-links";
  const contactLink = document.createElement("a");
  contactLink.href = routeUrl(locale, "contact");
  contactLink.textContent = assistantCopy.contactLink;
  contactLinks.append(contactLink);

  const whatsappNumber = window.BELLUSER_WHATSAPP_NUMBER;
  if (typeof whatsappNumber === "string" && /^\d{8,15}$/.test(whatsappNumber)) {
    const whatsappLink = document.createElement("a");
    whatsappLink.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(copy.contact.whatsappMessage)}`;
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener noreferrer";
    whatsappLink.textContent = assistantCopy.whatsappLink;
    contactLinks.append(whatsappLink);
  }

  const privacyNote = document.createElement("p");
  privacyNote.className = "assistant-privacy-note";
  privacyNote.textContent = assistantCopy.privacyNote;

  const form = document.createElement("form");
  form.className = "assistant-form";
  const inputLabel = document.createElement("label");
  inputLabel.className = "visually-hidden";
  inputLabel.htmlFor = "business-assistant-input";
  inputLabel.textContent = assistantCopy.inputLabel;
  const input = document.createElement("textarea");
  input.id = "business-assistant-input";
  input.name = "question";
  input.rows = 1;
  input.maxLength = 1200;
  input.required = true;
  input.disabled = true;
  input.placeholder = assistantCopy.placeholder;
  input.setAttribute("aria-label", assistantCopy.inputLabel);
  const sendButton = document.createElement("button");
  sendButton.type = "submit";
  sendButton.className = "assistant-send";
  sendButton.disabled = true;
  sendButton.setAttribute("aria-label", assistantCopy.send);
  sendButton.append(createAssistantIcon("send"));
  form.append(inputLabel, input, sendButton);

  panel.append(header, status, messages, contactLinks, privacyNote, form);
  root.append(launcher, panel);
  document.body.append(root);

  let ready = false;
  let busy = false;
  let checking = false;
  let credentialsRejected = false;
  const conversation = [];
  const endpoint = `${basePath}/api/assistant`;

  function setAvailability(isReady, message) {
    ready = isReady;
    status.textContent = message;
    input.disabled = !ready || busy;
    sendButton.disabled = !ready || busy;
  }

  async function checkAvailability() {
    if (checking) return;
    if (credentialsRejected) {
      setAvailability(false, assistantCopy.credentialsRejected);
      return;
    }
    checking = true;
    status.textContent = assistantCopy.checking;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "status", locale }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (response.ok && result.configured === true) {
        setAvailability(true, assistantCopy.ready);
        if (launcher.getAttribute("aria-expanded") === "true") input.focus();
      } else if (result.error === "not_configured" || result.configured === false) {
        setAvailability(false, assistantCopy.notConfigured);
      } else {
        setAvailability(false, assistantCopy.unavailable);
      }
    } catch {
      setAvailability(false, assistantCopy.unavailable);
    } finally {
      window.clearTimeout(timeoutId);
      checking = false;
    }
  }

  function setOpen(isOpen) {
    panel.classList.toggle("is-open", isOpen);
    panel.setAttribute("aria-hidden", String(!isOpen));
    panel.inert = !isOpen;
    launcher.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      closeButton.focus();
      checkAvailability();
    } else {
      launcher.focus();
    }
  }

  launcher.addEventListener("click", () => {
    setOpen(launcher.getAttribute("aria-expanded") !== "true");
  });
  closeButton.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && launcher.getAttribute("aria-expanded") === "true") {
      setOpen(false);
    }
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!ready || busy || !question) return;

    conversation.push({ role: "user", content: question });
    if (conversation.length > 8) conversation.splice(0, conversation.length - 8);
    appendMessage("user", question);
    input.value = "";
    busy = true;
    setAvailability(ready, assistantCopy.ready);
    const pending = appendMessage("pending", assistantCopy.thinking);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "message", locale, messages: conversation }),
        signal: controller.signal,
      });
      const result = await response.json();
      pending.remove();
      if (response.status === 503 && result.error === "not_configured") {
        setAvailability(false, assistantCopy.notConfigured);
        appendMessage("error", assistantCopy.error);
        return;
      }
      if (result.error === "provider_auth_failed") {
        credentialsRejected = true;
        setAvailability(false, assistantCopy.credentialsRejected);
        appendMessage("error", assistantCopy.credentialsRejected);
        return;
      }
      if (!response.ok || typeof result.answer !== "string" || !result.answer.trim()) {
        throw new Error("The assistant returned no usable answer.");
      }
      conversation.push({ role: "assistant", content: result.answer });
      if (conversation.length > 8) conversation.splice(0, conversation.length - 8);
      appendMessage("assistant", result.answer);
    } catch {
      pending.remove();
      appendMessage("error", assistantCopy.error);
    } finally {
      window.clearTimeout(timeoutId);
      busy = false;
      input.disabled = !ready;
      sendButton.disabled = !ready;
      if (ready && launcher.getAttribute("aria-expanded") === "true") input.focus();
    }
  });
}

renderPage();
