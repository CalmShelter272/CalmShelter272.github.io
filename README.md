# Belluser — Diagnose. Solve. Evolve.

Belluser is a founder-led consultancy for businesses at different stages, from new ventures to established organisations. Its four principal services are Marketing Strategy, Social Media Management, Statistics & Data Analysis / Business Intelligence, and Digital Solutions.

Belluser's philosophy is to diagnose the real business situation, solve an agreed problem with practical work, and evolve through measurement and iteration. The public website and demonstration studio are separate from a future secure, tenant-isolated client workspace and Belluser administration environment.

## Product architecture

### Public Belluser website

- Home: the business problem Belluser addresses, its Diagnose → Solve → Evolve method, four services, selected demonstrations, who it can work with, and a consultation CTA.
- About: founder-led approach, working principles, and honest capability statements.
- Services overview and a dedicated page for each service.
- Demonstration studio: marketing strategy, SMMA workflow, an interactive illustrative BI dashboard, and a digital journey prototype.
- Work: concept, prototype, work-in-progress, and completed-and-approved states.
- Contact: validated inquiry form; delivery stays unavailable until a verified recipient and submission path are configured.
- French, Arabic, and English routes with matching right-to-left and left-to-right interfaces.

### Private client workspace

- Personalised dashboard, active services, projects, milestones, deliverables, documents, reports, approvals, and updates.
- Only modules included in the client's agreement are enabled.
- BI reports show metric definitions, reporting periods, sources, last update, and data-quality limitations.
- Every record is tenant-scoped; no private data is rendered from public pages.

### Belluser administration

- Founder-focused operational overview of clients, projects, deadlines, approvals, inquiries, reports, and delivery work.
- Client/service assignments, project milestones, content review, document and report publishing, recommendations, updates, and archiving.
- Keep operational controls lean; do not build a broad CRM without an evidenced business need.

## Sitemap and route structure

Public pages use locale prefixes; French is the default:

```text
/
├── fr/
│   ├── about/
│   ├── services/
│   │   ├── strategy/
│   │   ├── social/
│   │   ├── intelligence/
│   │   └── digital/
│   ├── demonstrations/
│   ├── work/
│   └── contact/
├── en/...
└── ar/...
```

The implemented service slugs are `strategy`, `social`, `intelligence`, and `digital`. The language selector retains the equivalent page when switching locale. The root route defaults to `/fr/`. Every built route receives locale-specific HTML `lang`, `dir`, title, description, and alternate-language links. A canonical URL and sitemap are emitted only when `BELLUSER_SITE_URL` is configured.

Private routes, when implemented, will live in a separate authenticated application surface and will not be exposed as public navigation items.

## Four principal services

1. **Marketing Strategy** — business diagnosis, market and competitor research, customer segments, positioning, channels, campaign plans, KPI definitions, and measurement.
2. **Social Media Management (SMMA)** — editorial calendars, platform-specific post and Reel concepts, captions, briefs, approval workflow, publishing state, and periodic reporting.
3. **Statistics, Data Analysis & Business Intelligence** — business performance, KPI definition/calculation/monitoring, revenue, expenses, costs, margins and profitability, sales/customer performance, conversions and campaign performance, statistical analysis, dashboards and charts, periodic reports, trends, anomalies, performance gaps, and evidence-based recommendations.
4. **Digital Solutions** — websites, landing pages, inquiry and booking journeys, responsive interfaces, implementation, testing, deployment, documentation, and handover.

Each public service page will explain the business situation, what Belluser examines and does, its process, a clearly hypothetical worked example, deliverables, possible evaluation measures, decision value, and agreed scope boundaries. Demonstrations are not completed client work.

## Multilingual strategy

- Supported locales: `fr`, `ar`, `en`; French is the initial default.
- Maintain translations in `translations.js` using shared keys and page structures.
- Keep locale in the URL so links, reloads, direct visits, and browser history remain stable.
- Set the document `lang` and `dir` before the page is rendered.
- Use `dir="rtl"` and CSS logical properties for Arabic; French and English use LTR.
- Translate navigation, controls, page copy, form labels and validation, demo controls, charts, and accessible names.
- Use locale-sensitive currency, dates, number formatting, and chart labels.
- Review professional Arabic and French wording with a fluent reviewer before public launch.

## Visual system and components

### Design direction

- Use a premium blue identity: deep navy `#0d1b34`, ink `#15243c`, restrained blue accent `#3568d4`, porcelain `#f4f7fb`, white, and pale steel surfaces. Reserve green for positive/success semantics rather than brand decoration.
- Use high-contrast editorial typography, aligned grids, disciplined spacing, precise separators, restrained transitions, and low-radius controls. Avoid generic corporate templates, decorative gradients, excessive empty space, glass effects, and card-heavy layouts.
- Build service-specific visuals as responsive interface components and diagrams: strategy research/positioning, a content studio, analytical reporting, and digital customer journeys.
- Every fictional scenario, dataset, preview, or metric is identified as illustrative. Never invent client marks, testimonials, partnerships, certifications, photography, or results.
- Validate desktop, tablet, phone, RTL, keyboard access, contrast, and reduced-motion behaviour.
- Prefer lightweight HTML and SVG visualizations with accessible labels and tabular alternatives. Add a chart dependency only if a validated need cannot be met maintainably without it.

### Reusable public components

- Locale-aware header, navigation, language selector, footer, and calls to action.
- Editorial page/service heroes, business-situation panels, process and deliverable sections, worked-example narratives, scope notes, and service-specific visual components.
- Demonstration modules, filters, metric-definition help, KPI summaries, chart legends, period/source/coverage notes, analytical insights, drill-down tables, and quality warnings.
- Work-status badges, accessible forms, validation/error states, and clear unconfigured-channel messaging.

## Demonstration data and metric definitions

The BI studio uses a deterministic synthetic scenario, clearly labelled as a demonstration and not client performance. Keep the sample data local to the public demonstration; do not imply that a static-site filter connects to a client system. Each module displays the selected reporting period, dataset coverage/snapshot, source, definitions, and limitations.

Use separate fact grains rather than combining unrelated totals:

- `sales_facts`: period × product/category × channel × business unit, with revenue, direct costs, transaction count, new/returning customer counts, and any supported funnel counts.
- `marketing_facts`: period × campaign × channel, with spend, reach, clicks, leads, attributed conversions, and attributed revenue where the scenario includes that evidence.
- `operations_facts`: period × workflow/business unit, with eligible volume, completed/on-time volume, and cycle time only where those fields are represented.
- `budget_facts`: period × product/category/business unit for budget-versus-actual views. Never infer a budget from actual performance.
- Dataset metadata: illustrative flag, coverage period, snapshot date, currency/unit, source description, and known omissions.

Metric contracts:

- Revenue: recorded sales before costs; state treatment of returns/tax when those fields exist.
- Expenses: direct costs plus included operating expenses; show included categories.
- Gross profit: revenue less direct costs. Gross margin: gross profit ÷ revenue.
- Net profit: revenue less direct costs and included operating expenses. Net margin: net profit ÷ revenue. Suppress profit and margin claims if cost coverage/classification is insufficient.
- Sales volume: transaction count. Average transaction value: revenue ÷ transactions.
- Conversion: explicitly named funnel-stage count ÷ its preceding eligible stage; display the stage definitions and do not substitute unrelated counts.
- Cost per lead: marketing spend ÷ leads. Customer acquisition cost and ROAS appear only when new customers or revenue are attributable to the relevant spend and attribution coverage is disclosed.
- On-time rate: eligible completed work on time ÷ eligible completed work. Other operational measures require their own documented denominator and source.
- Budget variance: actual minus approved budget for the same period and dimensions; show whether positive or negative variance is favourable for that measure.

Filters and period comparisons must respect each fact's grain, apply consistently to all supported modules, and disclose when a module cannot use a selected dimension. Insights must be rule-based from displayed data, cite the values and comparison period, and describe association rather than cause unless causal evidence exists. Monthly, quarterly, annual/date-range views compare against a like-for-like preceding period. Every chart answers a stated question and has a readable table alternative.

## Client architecture, data model, and access

### Proposed entities

- `organisations`, `users`, `services`, `projects`, `milestones`, `deliverables`
- `documents`, `content_items`, `inquiries`, `activity_logs`
- `data_sources`: tenant, source type, connection state, coverage, and last update
- `metric_definitions`: tenant/service, name, formula, unit, interpretation, and active state
- `metric_observations`: tenant, metric, period, value, source, and quality metadata
- `reports`: tenant/project, reporting period, source coverage, limitations, and publication state
- `recommendations`: tenant/project/report, rationale, action, and status

### Roles and enforcement

- Belluser Administrator: operational access across tenants.
- Client Owner: manage organisation members and view their contracted services and work.
- Client Member: limited access according to explicit permissions.
- Enforce tenant boundaries in database row-level policies and server-side authorization, not only in UI navigation.
- Keep storage private and issue authorized downloads. Do not expose service-role keys or external account passwords.
- Test cross-tenant access directly before any private workspace is used with real client data.

### Technical direction

- Keep the Phase 1 public site on the existing Vite static build to avoid an unnecessary framework migration and preserve its static deployment workflow.
- Generate locale and page route shells at build time; keep shared copy and rendering structures maintainable.
- Do not simulate private login, client data, or connected integrations in the public static application.
- When a real client workspace is funded and scoped, build it as a separate server-rendered TypeScript application (Next.js is a candidate) with secure authentication, PostgreSQL/Supabase or equivalent tenant-enforced storage, and server-side APIs.
- This staged separation avoids treating static hosting as an acceptable security boundary for client records.

## Updated development phases

### Phase 1 — Premium foundation and analytical contract

- Establish the blue brand tokens, typography, responsive component conventions, and service-specific visual direction across the existing Vite site.
- Define the hypothetical BI scenario's fact grains, metric formulas, source/coverage labels, comparison rules, and criteria for withholding unsupported metrics.
- Keep static public demonstrations, real client data, future authentication, and inquiry delivery as separate concerns.
- Phase 1 foundation work does not claim that advanced dashboard modules or new service demonstrations have already shipped.

### Phase 2 — Homepage narrative and service presentations

- Present the business problem Belluser addresses and the Diagnose → Solve → Evolve method.
- Expand the four service pages around the business situation, examination, process, illustrative scenario, deliverables, evaluation, and scope.
- Build distinct strategy, social-media, and digital-solution demonstrations using original, labelled hypothetical material.

### Phase 3 — Business intelligence studio

- Implement the synthetic facts and tested metric calculations defined above.
- Add executive, financial, sales/customer, marketing, operations, and evidence-backed insights modules as supported by available sample fields.
- Add responsive period/dimension filters, like-for-like comparisons, drill-down, metric definitions, accessible tables, and working print/CSV output.
- Do not display unsupported metrics or imply causal findings from descriptive comparisons.

### Phase 4 — Multilingual, accessibility, and production assurance

- Complete French, English, and Arabic copy, locale-specific labels, and correct RTL/LTR presentation.
- Validate every route and interaction across desktop, tablet, and mobile; include keyboard, contrast, reduced-motion, performance, and data-calculation checks.
- Obtain fluent French and Arabic review and configure a verified inquiry destination before claiming contact delivery.

### Phase 5 — Secure client foundation

- Select hosting, identity provider, database/storage, and operational procedures.
- Build onboarding, tenant-scoped accounts, service entitlements, dashboard, projects, milestones, documents, and updates.
- Add database-level access controls, audit events, backup and recovery process, and explicit cross-tenant tests.

### Phase 6 — Service modules and administration

- Strategy, SMMA calendar and approvals, BI reporting, and digital project delivery.
- Founder-oriented admin tools for publishing and project operations.
- Preserve source, period, definitions, review state, and data-quality metadata in reporting.

### Phase 7 — Integrations and expansion

- Add integrations only for validated needs and only with supported permissions.
- Show connection states honestly; do not mark scheduled or published content without confirmation.
- Consider automated reporting and other enhancements only after real service usage.

## Journeys

### Prospect

Discover Belluser → compare services → inspect a clearly labelled demonstration → submit an inquiry when a verified destination is configured → receive a human follow-up.

### Client

Complete minimal onboarding → access only contracted modules → follow projects and milestones → review/approve content and deliverables → consult reports with definitions and source limitations.

### Administrator

Create a tenant and assign services → manage projects and milestones → submit content for client approval → publish documents/reports and recommendations → monitor deadlines and archive completed work.

## Project structure

```text
python/
├── app.js
├── index.html
├── package.json
├── netlify.toml
├── netlify/
│   └── functions/
│       └── assistant.mjs
├── styles.css
├── translations.js
├── README.md
├── tests/
│   ├── assistant.test.js
│   └── contact-script.test.js
├── public/
│   ├── icon.svg
│   ├── manifest.webmanifest
│   └── sw.js
└── scripts/
    └── build.mjs
```

## Launch dependencies and open decisions

- Publish this project to a GitHub repository and enable GitHub Pages with **GitHub Actions** as its source. The deployment workflow runs on pushes to `main` and can also be started manually.
- The GitHub Pages user site uses `https://calmshelter272.github.io` (the repository must be named `CalmShelter272.github.io`). Add `public/CNAME`, update the workflow's `BELLUSER_SITE_URL`, and configure DNS only if a custom domain is added later.
- Configure the domain's DNS at its registrar using the current GitHub Pages custom-domain instructions, then verify DNS resolution and HTTPS before sharing the public URL. A successful deployment alone does not activate a domain.
- The public inquiry form submits four business details to a Google Apps Script web app in the background. Visitors stay on the site; the script emails `belluser.rea@gmail.com` and sets the visitor's address as Reply-To. Configure `public/contact-config.js` before deployment.
- The contact page also displays the business WhatsApp number from `public/contact-config.js`; it is public and opens a WhatsApp chat link.
- Have fluent reviewers validate French and Arabic terminology, especially financial metrics.
- Approve the existing illustrative graphics; do not present them as client work or results.
- Choose a secure hosting/auth/database setup before collecting real client data. The public static site is not a private client workspace.
- Review applicable Moroccan Law 09-08 and CNDP requirements before processing personal data; do not claim compliance without verification.

## Local development and build

```sh
npm install
npm run test:assistant
npm run dev
npm run build
```

The site remains Vite-based. The build emits locale-prefixed static pages for the routes above. The deployment workflow sets `BELLUSER_SITE_URL` to `https://calmshelter272.github.io` to generate the sitemap and canonical URLs for the user site.

### Configure website inquiries

The form submits the business name, email address, business category, and up to four selected services to a Google Apps Script web app. Visitors remain on the Belluser website. The script sends the inquiry to `belluser.rea@gmail.com`, with the visitor's address set as Reply-To. Google processes the submitted details; do not request sensitive information.

1. Sign in to [Google Apps Script](https://script.google.com/) with the Google account whose inbox should receive inquiries.
2. Create a project and replace the contents of `Code.gs` with [`apps-script/Code.gs`](./apps-script/Code.gs). Keep `RECIPIENT_EMAIL` set to the inbox that should receive leads.
3. Save, select `authorizeContactMailer` in the function list, and click **Run**. Approve Google's authorization to send email.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy.
5. Copy the web app URL ending in `/exec` into `public/contact-config.js` as the value of `window.BELLUSER_CONTACT_ENDPOINT`. This URL is public configuration, not a password; never put account passwords or private credentials in the website.
6. Build and publish the site. The deployment workflow intentionally fails while the endpoint is blank so the live site cannot be published with a non-working form.
7. Test with dummy details and confirm the message arrives. If you edit the Apps Script later, update the existing deployment to a new version.

Apps Script and Gmail have usage limits, and Gmail controls spam classification; no website can guarantee inbox placement. The site does not keep a separate copy of inquiries.

### Configure the AI business assistant

The floating assistant is backed by the Netlify Function at `netlify/functions/assistant.mjs`. It uses the website's English, French, and Arabic business descriptions and service details. Without a provider key, it clearly reports that AI replies are not connected, disables the message field, and keeps the contact and WhatsApp links available. GitHub Pages is static and does not host this function.

1. Create an OpenAI API key in the OpenAI platform. API usage is billed separately from Netlify; set an appropriate usage budget before enabling the assistant.
2. In the Netlify site dashboard, open **Manage → Keys & secrets** and add `OPENAI_API_KEY` as a secret for the production site. Use the raw key, without quotes or a `Bearer` prefix. Never place the key in `app.js`, another public file, or source control.
3. Optionally add `OPENAI_MODEL`; the default is `gpt-4o-mini`.
4. Redeploy the Netlify site. Open the chat and confirm the provider is configured, then test both a supported service question and a question the website does not answer.

Visitor messages are sent to OpenAI for a response. This function does not persist or log conversations, but the hosting and AI providers may process request data under their respective terms. The chat warns visitors not to share sensitive information. If the key is missing or the provider is unavailable, the assistant does not simulate an AI response and directs visitors to Belluser's contact options.

If the key is present but rejected, the chat reports a configuration problem and disables further AI requests. Check **Manage → Functions → assistant** for the provider's HTTP status. A `401` or `403` means the key or its model permissions must be corrected; a `429` may indicate an API quota or billing issue. Update the Netlify secret and redeploy after changing it.
