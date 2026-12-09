# Header and Footer Integration (Static & Remote)

This document describes how to support **header** and **footer** components in your Angular-based Primo NDE customization using either **static HTML files** or **remote components via Module Federation**.

---

## 🔧 Option 1: Static HTML Header and Footer

### 📁 Folder Structure

Place static header and footer files under:

```
src/assets/header-footer/
├── header_en.html
├── footer_en.html
├── header_he.html
└── footer_he.html
```

### 💡 Usage

1. Use `HtmlLoaderService` to fetch and load the correct HTML file based on language.
2. Insert HTML into your app layout dynamically:

```ts
this.htmlLoaderService.loadHtml(`assets/header-footer/header_${lang}.html`).subscribe((html) => {
  this.headerHtml = html;
});
```

3. Insert into template:

```html
<div [innerHTML]="headerHtml | safeHtml"></div>
<router-outlet></router-outlet>
<div [innerHTML]="footerHtml | safeHtml"></div>
```

> Use Angular's DomSanitizer to safely bind raw HTML content.

---

## 🚀 Option 2: Remote Header and Footer Components

Use this approach if you want to dynamically load header/footer from a shared remote module (e.g., for multiple views).

### 🛠 Step 1: Create Remote Components

In your custom module, create:

```bash
ng generate component header
ng generate component footer
```

These components must implement the desired UI for header and footer.

### 🛠 Step 2: Load Remote Components in Shell App

The `selectorComponentMap` in `customComponentMappings.ts` must include:

```ts
export const selectorComponentMap = new Map<string, any>([
  ["nde-header", NdeHeaderComponent],
  ["nde-footer", NdeFooterComponent],
]);
```

### 🛠 Step 3: Support Language Switching (Optional)

Your components should accept `@Input() lang: string` and adjust content accordingly.

---

## ✅ Summary

| Feature             | Static HTML | Remote Component |
| ------------------- | ----------- | ---------------- |
| Custom per language | ✅ Yes      | ✅ Yes           |
| Dynamic theming     | ❌ No       | ✅ Yes           |
| Shared across views | ❌ No       | ✅ Yes           |
| Easily override     | ✅ Yes      | ✅ Yes           |

---

## 📦 Build and Deploy

Build the custom module with:

```bash
npm run build
```

Output is zipped and can be uploaded via Alma > Discovery > View List > Edit > Customization Package.

For more info, refer to the main `README.md`.

//////////////////////////////////////////////////////////////////////////////////////////

# Limo NDE — Customizations Overview

Overview of everything the **central package** (`32KUL_LIBIS_NETWORK-CENTRAL_PACKAGE`) adds to or changes in Primo NDE.
It is based on the `src` of the central package as of December 2026.

There are no per-view packages (`components/views/kuleuven` and `components/views/lirias` are empty). Behaviour per view comes from three places:

1. **View Labels (code table)**: texts, URLs, on/off switches, see [section 1](#1-view-labels-code-table-keys).
2. **`viewPattern` on a component**: in which views a component is active, see [section 2](#2-custom-components).
3. **View lists in `style-config.ts`**: CSS/behaviour switches per view, see [section 3](#3-style-config-style-configts--style-config-event).

Contents

1. [View Labels (code table keys)](#1-view-labels-code-table-keys)
2. [Custom components](#2-custom-components)
3. [Style config (`style-config.ts` + style-config event)](#3-style-config-style-configts--style-config-event)
4. [Other events](#4-other-events)
5. [Interceptors](#5-interceptors)
6. [Services, shared components and assets](#6-services-shared-components-and-assets)
7. [Hard-coded lists and maps](#7-hard-coded-lists-and-maps-outside-the-code-table)
8. [Known gaps and things to check](#8-known-gaps-and-things-to-check)

---

## How a code table value is read

All components use the same rule: a label counts as **"not set"** when its value is empty, `NOT_DEFINED`, or the key itself (ngx-translate gives the key back when it has no translation). When a label is not set, the feature is simply not shown.

Three keys are also read with a **view prefix** first: `<vid>.<key>` (for example `32KUL_VLER:VBS_NDE.nde.custom.primaryColor`). If that has no value, the plain key is used. These are marked **vid-prefix** below. All other keys are read only as the plain key.

Values are rendered with `innerHTML` where noted, so HTML (links, `<b>`, `<br>`) is allowed there.

---

## 1. View Labels (code table) keys

### 1.1 Header, footer, logo, colours

| Key                                        | What it does                                                                                                                                                                                                        | Value / example                                        | Read by                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------- |
| `nde.custom.AlertMessage`                  | General alert banner at the bottom of the header, with a _Dismiss_ button. Hidden when not set. HTML allowed.                                                                                                       | `Limo is unavailable on 12/12 from 8:00 to 10:00.`     | `custom-alert-message`                  |
| `nde.custom.library.logo.src`              | Logo image URL. Supports the placeholder `{{dashedVid}}` (dashed view code without `_NDE`). Falls back to `…-CENTRAL_PACKAGE/assets/images/default-logo.png` when not set or when the image fails to load.          | `https://assets.libis.be/limo/logos/{{dashedVid}}.png` | `custom-view-logo`                      |
| `nui.customization.institutionWebsiteUrl`  | Link target of the logo. Default `/`. (Existing Primo VE label, reused.)                                                                                                                                            | `https://www.kuleuven.be`                              | `custom-view-logo`                      |
| `nde.custom.primaryColor` **(vid-prefix)** | Primary colour. Must be a hex value (`#abc` or `#aabbcc`). Sets `--sys-primary` / `--mat-sys-primary` and derives the container/fixed shades. When not set, the shades are derived from Primo's own primary colour. | `#1d8db0`                                              | style-config event                      |
| `nde.style_config.topbarSize`              | Overrides `topbarSize` from `style-config.ts` (`thin`, `medium`, `thick`). **Currently has no visible effect**, see [section 8](#8-known-gaps-and-things-to-check).                                                 | `medium`                                               | style-config event                      |
| `nde.custom.footer.copyright`              | Footer text (left). HTML allowed. Also used as the "labels are loaded" probe by the loading overlay, so every view should have it.                                                                                  | `© KU Leuven`                                          | `custom-static-footer`, loading overlay |
| `nde.custom.footer.privacy`                | Privacy link/text in the footer. HTML allowed.                                                                                                                                                                      | `<a href="https://…/privacy">Privacy</a>`              | `custom-static-footer`                  |
| `nde.custom.footer.cookie.label`           | Text of the cookie link in the footer. Both this and `…cookie` must be set.                                                                                                                                         | `Cookies`                                              | `custom-static-footer`                  |
| `nde.custom.footer.cookie`                 | HTML content of the cookie dialog.                                                                                                                                                                                  | `<h2>Cookies</h2><p>…</p>`                             | `custom-static-footer`                  |
| `nde.custom.footer.close.label`            | Label of the close button in the cookie dialog.                                                                                                                                                                     | `Close`                                                | `custom-static-footer`                  |
| `nde.custom.footer.logo`                   | Image URL of a logo in the footer.                                                                                                                                                                                  | `https://assets.libis.be/…/footer-logo.png`            | `custom-static-footer`                  |

The footer is only shown when at least one of copyright, privacy, cookie or logo is set.

### 1.2 Landing page

| Key                                                   | What it does                                                                                                                                                      | Value / example                                               | Read by                           |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------- |
| `nde.custom.landing.backgroundImage`                  | Background image of the landing page (on `.top-bar-background-image`). The loading overlay waits for it (max 3 s).                                                | `https://assets.libis.be/limo/landing/doks.jpg`               | `custom-landing-background-image` |
| `nde.custom.landing.overlayHidden` **(vid-prefix)**   | `true` hides the dark overlay over the background image (`.background-overlay`). Replaces the `HideLandingPageOverlay` list in `style-config.ts`.                 | `true`                                                        | style-config event                |
| `nde.custom.landing.about.title`                      | Title of the "About" block. HTML allowed.                                                                                                                         | `About LIBISnet`                                              | `custom-landing-about`            |
| `nde.custom.landing.about.description`                | Text of the "About" block. HTML allowed.                                                                                                                          | `<p>…</p>`                                                    | `custom-landing-about`            |
| `nde.custom.landing.about.imageUrl`                   | Image of the "About" block. A URL ending in `.jpg/.jpeg/.png/.gif/.webp/.svg` becomes an `<img>`; anything else is rendered as HTML (for example `<a><img></a>`). | `https://…/about.png`                                         | `custom-landing-about`            |
| `nde.custom.landing.blockrow{R}.block{N}.title`       | Title of block N (1–3) in block row R (1 = above "About", 2 = below "About"). HTML allowed.                                                                       | `nde.custom.landing.blockrow1.block1.title` = `Opening hours` | `custom-landing-blocks`           |
| `nde.custom.landing.blockrow{R}.block{N}.description` | Content of that block. Image URL → image over the full row; HTML with `<img>` and `<a ` → rendered as HTML; otherwise text (HTML allowed).                        | `Mon–Fri 9:00–17:00`                                          | `custom-landing-blocks`           |
| `nde.custom.landing.links.link{N}.label`              | Label of quick link N (1–10). The link is only shown when the label is set. HTML allowed.                                                                         | `Ask a librarian`                                             | `custom-landing-quick-links`      |
| `nde.custom.landing.links.link{N}.url`                | URL of quick link N. Without a URL the link is not clickable.                                                                                                     | `https://…/contact`                                           | `custom-landing-quick-links`      |
| `nde.custom.landing.links.link{N}.icon`               | SVG file name in `…-CENTRAL_PACKAGE/assets/icons/`.                                                                                                               | `chat.svg`                                                    | `custom-landing-quick-links`      |
| `nde.custom.landing.links.link{N}.openInNewTab`       | `true` opens the link in a new tab.                                                                                                                               | `true`                                                        | `custom-landing-quick-links`      |
| `nde.aria.landing.quickLinks`                         | Aria label and hidden heading of the quick links menu.                                                                                                            | `Quick links`                                                 | `custom-landing-quick-links`      |

A block row is hidden when none of its 3 blocks has a title or description. The about block is hidden when title, description and image are all not set.

### 1.3 Search, record and availability

| Key                                                                            | What it does                                                                                                                                                          | Value / example                                                      | Read by                             |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------- |
| `nde.custom.search_also.title`                                                 | Label of the "Search also" button above the search filters.                                                                                                           | `Search also in`                                                     | `custom-libis-search-also`          |
| `nde.custom.search_also.tooltip.<source>`                                      | Tooltip per source. `<source>` is `deBib`, `google_scolar`, `unicat`, `vlp` or `worldcat` (from `searchAlso_sourceMap.json`).                                         | `nde.custom.search_also.tooltip.worldcat` = `Search WorldCat`        | `custom-libis-search-also`          |
| `nde.consortium.institution`                                                   | Comma-separated institution codes shown in the KU Leuven availability line.                                                                                           | `32KUL_KUL,32KUL_LUCAWENK,32KUL_KHK,32KUL_KHL,32KUL_KATHO,32KUL_KHM` | `custom-physical-availability-line` |
| `nde.separator.and`                                                            | Word between the last two institutions in the availability line.                                                                                                      | `and`                                                                | `custom-physical-availability-line` |
| `delivery.code.available_in_library`, `delivery.code.available_in_institution` | Existing "Calculated Availability Text Labels". The institution list is inserted where the label contains `{{idx_0}}` / `{{idx_1}}`.                                  | `Available at {{idx_1}}`                                             | `custom-physical-availability-line` |
| `nde.permalink.copiedTooltip`                                                  | Tooltip after copying the permalink.                                                                                                                                  | `Link copied`                                                        | `libis-permalink`                   |
| `nui.permalink.button`                                                         | Tooltip of the copy button (existing label).                                                                                                                          |                                                                      | `libis-permalink`                   |
| `nui.aria.share.copy`, `nui.citation.message.success`                          | Aria label and success message of the copy-to-clipboard button (existing labels).                                                                                     |                                                                      | `libis-copytoclipboard`             |
| `nui.getit.service_howtogetit`, `nui.getit.service_getit`                      | Existing labels; used to find the "How to get it" / "Where to find it" buttons to hide them (see `HideHowToGetIt`, `HideWhereToFindIt`). Do not change their meaning. |                                                                      | style-config event                  |

### 1.4 Account, requests, login

| Key                                                              | What it does                                                                                                                                                                                                                                                         | Value / example                     | Read by                             |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------- |
| `nde.fines.banner`                                               | Text of the fines banner. `{{idx_1}}` is replaced by the amount (2 decimals).                                                                                                                                                                                        | `You have € {{idx_1}} in fines.`    | `custom-pay-fines`                  |
| `nde.custom.blank-ill-request`                                   | Text of the link to the blank ILL form on the Requests page (KU Leuven only). Hidden when not set.                                                                                                                                                                   | `New interlibrary loan request`     | `custom-ill-link`                   |
| `nde.custom.almaInstitutionsFilterInstCodeList` **(vid-prefix)** | Comma-separated institution codes to show in the union catalog login dialog. Not set → full list. Also checks the old Primo VE key `nui.customization.almaInstitutionsFilterInstCodeList` (also with vid prefix). Order: `<vid>.nde…`, `<vid>.nui…`, `nde…`, `nui…`. | `32KUL_KHK,32KUL_KHM`               | `custom-union-catalog-login-filter` |
| `nde.custom.password_note.get`                                   | Button "Get password" on the View It card.                                                                                                                                                                                                                           | `Show login details`                | `custom-libis-password-note`        |
| `nde.custom.password_note.loading`                               | Text while the password is fetched.                                                                                                                                                                                                                                  | `Loading…`                          | `custom-libis-password-note`        |
| `nde.custom.password_note.error`                                 | Error text when the webhook fails.                                                                                                                                                                                                                                   | `Could not load the login details.` | `custom-libis-password-note`        |

### 1.5 Opening hours (`custom-libis-opening-hours`)

| Key                                          | What it does                                                                                      | Value / example              |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------- |
| `nde.custom.opening_hours.title`             | Title of the card (default `Opening hours`).                                                      | `Opening hours`              |
| `nde.custom.opening_hours.subtitle`          | Subtitle (in the map, but `field_source: 'None'`, so not shown now).                              |                              |
| `nde.custom.opening_hours.open_now`          | Status "open".                                                                                    | `Open now`                   |
| `nde.custom.opening_hours.next_closed`       | Closes at; `{hour}` placeholder.                                                                  | `until {hour}`               |
| `nde.custom.opening_hours.closed`            | Status "closed".                                                                                  | `Closed`                     |
| `nde.custom.opening_hours.next_open`         | Opens again; `{day}` and `{hour}` placeholders.                                                   | `opens {day} at {hour}`      |
| `nde.custom.opening_hours.closed_day`        | Text for a closed day in the week list.                                                           | `Closed`                     |
| `nde.custom.opening_hours.appointment_only`  | Status for libraries that work by appointment.                                                    | `By appointment only`        |
| `nde.custom.opening_hours.status_unknown`    | Status when no data is available.                                                                 | `Opening hours unknown`      |
| `nde.custom.opening_hours.close_card`        | Close button of the card.                                                                         | `Close`                      |
| `nde.custom.opening_hours.occupancy`         | Occupancy line; `{curr}` and `{max}` placeholders. Only shown when the service returns a maximum. | `{curr} / {max} seats taken` |
| `nde.custom.opening_hours.lib_website`       | Label for the library website.                                                                    | `Website`                    |
| `nde.custom.opening_hours.facebook`          | Label for Facebook.                                                                               | `Facebook`                   |
| `nde.custom.opening_hours.instagram`         | Label for Instagram.                                                                              | `Instagram`                  |
| `nde.custom.opening_hours.route`             | Label for the route link.                                                                         | `Directions`                 |
| `nde.custom.opening_hours.consultation_note` | Label above the consultation note.                                                                | `Consultation`               |

Library data (name, address, photo, appointment only, notes) comes from the opening-hours service `https://services.libis.be/opening_hours/32KUL/<inst>/<library>`, not from the code table.

---

## 2. Custom components

Components are registered with `@NDEComponent` and auto-discovered at build time. `customComponentMappings.central.ts` is regenerated by the build, so the copy in `src` may list fewer components than the build actually contains.

### 2.1 Components hooked into an NDE slot

| Component                           | NDE slot                         | Position | Views (`viewPattern`)             | What it does                                                                                                                                                                                        | Labels / config                                                                                           |
| ----------------------------------- | -------------------------------- | -------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `custom-alert-message`              | `nde-header`                     | bottom   | `32KUL.*`                         | General alert banner with Dismiss (moved into `nde-header`). Dismiss sets `localStorage.generalDismissed`.                                                                                          | `nde.custom.AlertMessage`                                                                                 |
| `nde-auto-login-first-option`       | `nde-header`                     | after    | all views                         | On click on _Sign In_, filters the login methods to one profile and logs in directly. Profile per view: `32KUL_LIBS:LIBS` → `Alma`, `32KUL_LIBS:RVAONEM` → `RVA_AZURE`, `32KUL_LIBS:PLEC` → `Alma`. | style-config `AutoLoginFirstOption`                                                                       |
| `custom-view-logo`                  | `nde-logo`                       | replace  | `32KUL_.*:.*`                     | Logo with link, per-view image, fallback image.                                                                                                                                                     | `nde.custom.library.logo.src`, `nui.customization.institutionWebsiteUrl`, style-config `LogoLinkInNewTab` |
| `custom-static-footer`              | `nde-footer`                     | after    | `32KUL.*`                         | Footer with copyright, logo, privacy and cookie dialog.                                                                                                                                             | `nde.custom.footer.*`                                                                                     |
| `custom-landing-container`          | `nde-landing-page`               | replace  | `32KUL.*`                         | Replaces the landing page. Contains background image, block row 1, about, block row 2, quick links (in that order). Holds the loading overlay until the background is applied.                      | see 1.2                                                                                                   |
| `custom-libis-search-also`          | `nde-search-bar-filters`         | top      | `32KUL.*`                         | "Search also" menu with links to external catalogues for the current query. Hidden in advanced search and Collection Discovery. Sources per view in `searchAlso_sourceMap.json`.                    | `nde.custom.search_also.*`                                                                                |
| `custom-libis-source-icon`          | `nde-record-indications`         | bottom   | all except `32KUL_KUL:Lirias*`    | Shows the Lirias icon on records whose source starts with `lirias`.                                                                                                                                 | –                                                                                                         |
| `custom-altmetric`                  | `nde-record-availability`        | bottom   | all views                         | Altmetric badge for records with a DOI or ISBN (script loaded at startup).                                                                                                                          | –                                                                                                         |
| `custom-physical-availability-line` | `nde-physical-availability-line` | replace  | `32KUL_KUL:KULeuven.*`            | Availability line that lists all consortium institutions that hold the item, and shows "available in institution" when any of them has it.                                                          | `nde.consortium.institution`, `nde.separator.and`, `delivery.code.*`                                      |
| `custom-libis-opening-hours`        | `nde-location`                   | bottom   | `32KUL.*`                         | Opening hours, open/closed status, contact details and occupancy for a location.                                                                                                                    | `nde.custom.opening_hours.*`                                                                              |
| `libis-permalink`                   | `nde-permalink-dialog`           | replace  | `32KUL.*`                         | Replaces the permalink with a `lib.is` permalink (or a Lirias URL for Lirias records), with copy button.                                                                                            | `nde.permalink.copiedTooltip`, `PERMALINK_MAP`                                                            |
| `custom-libis-view-it-extra`        | `nde-view-it-card`               | bottom   | `32KUL.*`                         | Wrapper for the password note and the external access info (below).                                                                                                                                 | –                                                                                                         |
| `custom-pay-fines`                  | `nde-user-area`                  | after    | `32KUL.*`                         | When the logged-in user has fines, shows a banner in the header with _Pay now_ (calls an Alma workflow webhook and redirects) and _Dismiss_.                                                        | `nde.fines.banner`                                                                                        |
| `custom-ill-link`                   | `nde-requests-page`              | before   | `32KUL_KUL:KULeuven.*`            | Link to `/discovery/blankIll` under the Requests title.                                                                                                                                             | `nde.custom.blank-ill-request`                                                                            |
| `custom-union-catalog-login-filter` | `nde-union-view-login-form`      | after    | all views                         | Hides institutions in the union catalog login dialog that are not in the list (CSS on `data-qa`).                                                                                                   | `nde.custom.almaInstitutionsFilterInstCodeList`                                                           |
| `custom-search-stats`               | `nde-header`                     | before   | `DISABLED_32KUL.*` (**disabled**) | Debug component for search state and analytics. Never matches a real view.                                                                                                                          | –                                                                                                         |

### 2.2 Child components (no slot of their own)

| Component                         | Used in                | What it does                                                                                                                                                            |
| --------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `custom-landing-background-image` | landing container      | Sets the background image and tells the container when it is done (max 3 s).                                                                                            |
| `custom-landing-blocks`           | landing container (×2) | Block rows 1 and 2, up to 3 blocks each.                                                                                                                                |
| `custom-landing-about`            | landing container      | About block (title, text, image).                                                                                                                                       |
| `custom-landing-quick-links`      | landing container      | Up to 10 quick links with SVG icons.                                                                                                                                    |
| `custom-libis-password-note`      | view-it-extra          | When the user is logged in and the auth note contains "login required", a button fetches the login details from an Alma workflow webhook (PSB uses the `PSB-` webhook). |
| `custom-libis-ext-access-info`    | view-it-extra          | For external records (`Lirias_basic`, `Lirias_NDE`), shows "Access via Lirias" plus the `D` text from `pnx.display.lds45`.                                              |

### 2.3 Shared components and directives (`src/app/shared`)

| Name                                | What it does                                                          |
| ----------------------------------- | --------------------------------------------------------------------- |
| `libis-copytoclipboard`             | Copy button with tooltip (used by the permalink).                     |
| `libis-progress-spinner`            | Lottie loading animation (used by the loading overlay).               |
| `nde-highlight`                     | Highlights search terms in a text (ported from the host).             |
| `ndeIcon` directive + `IconService` | Gives access to the host's SVG icons (used by the availability line). |

---

## 3. Style config (`style-config.ts` + style-config event)

`src/app/config/style-config.ts` holds `DEFAULT_STYLE_CONFIG`. The **style-config event** (`events/style-config.event.ts`) reads it once at startup and injects CSS into `<head>` (style id `nde-custom-topbar-styles` plus a few separate style tags).

Each switch has the type `BooleanOrViews`:

- `true` → active in all views
- `false` or missing → off
- a list of vids → active only in those views (the vid comes from the `vid` URL parameter)

### 3.1 Switches and their current values

| Switch                            | Current value                                                                                            | Effect                                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `HideSignIn`                      | GSG, KMKG, Sportimonium, GRM, DOC Vlaams-Brabant                                                         | Hides `nde-user-area` (sign in) and the "save and export all" button.                                          |
| `HideLoginBannerInFullRecordView` | same 5 views                                                                                             | Hides the login snack bar (`nde-custom-snack-bar`).                                                            |
| `HideRequestSection`              | same 5 views                                                                                             | Hides the request panel in the full record.                                                                    |
| `HideLinksInLiriasRecords`        | `32KUL_KUL:Lirias_NDE`                                                                                   | Hides the View It card (`nde-view-it-card`).                                                                   |
| `HideHowToGetIt`                  | `32KUL_KATHO:VIVES_NDE`                                                                                  | Hides the "How to get it" section and its button in the services index.                                        |
| `HideWhereToFindIt`               | `32KUL_KATHO:VIVES_NDE`                                                                                  | Hides the "Where to find it" section and its button.                                                           |
| `HideVirtualBrowse`               | KULeuven, music (KUL), Lirias, Sportimonium, LUCA, music (LUCA), UCLL, GRM, DOC VB, BPB, TMOREK, TMOREMA | Hides the "Browse shelf" tab. Visible for ODISEE, VIVES, Vlerick, GSB and all views not in the list.           |
| `HideSearchInside`                | `true` (all)                                                                                             | Hides "Search within journal" (not ready yet).                                                                 |
| `HideReportAProblemWhenLoggedOut` | `false`                                                                                                  | When active: hides "Report a problem" for users who are not logged in.                                         |
| `HideBannerButtonWithoutUrl`      | `true` (all)                                                                                             | Hides the banner button above the results when its label is empty, `NOT_DEFINED` or a raw `nui.`/`nde.` key.   |
| `AutoLoginFirstOption`            | `32KUL_LIBS:LIBS`, `32KUL_LIBS:RVAONEM`, `32KUL_LIBS:PLEC`                                               | Used by `nde-auto-login-first-option` (see 2.1).                                                               |
| `LocationNumberInBold`            | `true` (all)                                                                                             | Call number of a location in bold.                                                                             |
| `ActiveMenuItemInBold`            | `true` (all)                                                                                             | Active top menu item in bold.                                                                                  |
| `ExtraSpaceAfterLogoInTopbar`     | `true` (all)                                                                                             | Extra margin after the custom logo.                                                                            |
| `LogoLinkInNewTab`                | `32KUL_KUL:KULeuven_NDE`                                                                                 | Logo link opens in a new tab.                                                                                  |
| `SearchBarBackdrop`               | `32KUL_VLER:VBS_NDE`                                                                                     | Semi-transparent white box behind the landing search bar.                                                      |
| `LandingButtonsColor`             | `{ '32KUL_VLER:VBS_NDE': 'primary' }`                                                                    | Colour token (`primary` or `secondary`) for the "Advanced search" button on the landing page. Map, not a list. |
| `HideAboutImageOnMobile`          | `true` (all)                                                                                             | Hides the about image below 960 px.                                                                            |
| `QuickLinksStackedOnMobile`       | `true` (all)                                                                                             | Quick links stacked full-width below 960 px.                                                                   |
| `CloseBannerIconWhite`            | `32KUL_KUL:KULeuven_NDE`                                                                                 | **Not checked**: the white close icon is applied in all views.                                                 |
| `HideLandingPageOverlay`          | KULeuven, ODISEE, VBS, Sportimonium                                                                      | **Not used any more**: replaced by the code table key `nde.custom.landing.overlayHidden`.                      |
| `DefaultListView`                 | commented out                                                                                            | Would switch results from grid to list view. KU Leuven wanted the gallery view, so it is off.                  |
| `topbarSize`                      | not set (`thin` by default)                                                                              | Can be overridden with `nde.style_config.topbarSize`, but the top bar CSS is commented out.                    |

### 3.2 Always applied by the style-config event (no switch)

| What                                                                                | Why                                                                                 |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Hide native `nde-landing-page` when our `nde-landing-page-from-remote-0` is present | Primo bug: after a language switch Primo renders its own landing page next to ours. |
| White round close icon on banners                                                   | See `CloseBannerIconWhite` above.                                                   |
| Primary colour tokens                                                               | From `nde.custom.primaryColor`, or derived from Primo's primary (see 1.1).          |
| Landing overlay                                                                     | From `nde.custom.landing.overlayHidden` (see 1.2).                                  |

---

## 4. Other events

Events are registered with `@NDEEvent` (`events/_registry.ts`).

| Event              | Stream                                       | What it does                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `styleConfigEvent` | all                                          | See section 3.                                                                                                                                                                                                                                                                                                                                                                                           |
| `LangSyncEvent`    | all                                          | Fix for an NDE bug: after a language switch, menu links still carry the old `lang` in the URL, so a refresh reverts the language. After each navigation and language change, it rewrites the `lang` URL parameter to the active language (no reload, no new history entry).                                                                                                                              |
| `SearchEvent`      | response, URLs matching `delivery` or `pnxs` | Changes the search response before the host stores it. Only for `32KUL_KUL:Lirias_NDE`: (1) turns DOI, PMID and SCOPUSID identifiers into clickable links (`addHrefToIdentifiers`); (2) moves author ids (ORCID, staff number, ResearcherID) from `$$U` parts into the `$$Q` part of the creator (`handleIdsFromCreators`). A title-reversing demo (`reverseTitle`) is still in the file but not called. |

---

## 5. Interceptors

Registered with `@NDEInterceptor` (`interceptors/_registry.ts`). These only see requests made by our own remote module (Angular `HttpClient`), not the host's requests.

| Interceptor                | Order | What it does                                                                                                                                                        |
| -------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AuthInterceptor`          | 10    | Adds `Authorization: Bearer <localStorage.auth_token>` to `/primaws/` and `/api/` requests when that token exists. Template example; nothing sets `auth_token` now. |
| `AnalyticsInterceptor`     | 80    | Pass-through. Analytics for all traffic is done by `GlobalHttpEventService` + `AnalyticsService` (wired in `app.module.ts`).                                        |
| `ErrorHandlingInterceptor` | 90    | Logs HTTP errors to the console (401/403/404/500 handlers are placeholders).                                                                                        |

---

## 6. Services, shared components and assets

| File                                                                   | What it does                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `services/global-http-interceptor.ts` + `global-http-event.service.ts` | Patches XHR and fetch so events can see (and change) all host traffic. Basis for `@NDEEvent`.                                                                                                                                                              |
| `services/libis-loading-overlay.service.ts`                            | White overlay with the LIBIS spinner at startup. Hides when the page has been quiet for 600 ms, after `nde.custom.footer.copyright` is loaded (max 3 s) and when no component holds it (landing background). Failsafe after 10 s. `DEBUG` is still `true`. |
| `assets/shared/css/custom.css`                                         | Loaded by the host itself, before our code. Contains a white cover + CSS spinner that is removed when `body.libis-ready` is set (failsafe 10 s), and the `--mat-sys-primary` bridge.                                                                       |
| `services/script-loader.service.ts`                                    | Loads external scripts at startup. Now only Altmetric (`embed.altmetric.com/assets/embed.js`).                                                                                                                                                             |
| `services/altmetric-embed.service.ts`                                  | Re-runs the Altmetric scan when search results change.                                                                                                                                                                                                     |
| `services/host-bindings.service.ts`                                    | Copies host component methods/observables onto a replacing component (used by the availability line).                                                                                                                                                      |
| `services/host-styles.service.ts`                                      | Copies the host's encapsulated styles so replacing components look the same.                                                                                                                                                                               |
| `services/config.service.ts`                                           | Holds the bootstrap config (`vid`, `dashedVid`, `nzVid`).                                                                                                                                                                                                  |
| `app.module.ts`                                                        | Bridges the host's `TranslateService` (so `translate.instant` sees the View Labels), turns all registered components into custom elements, starts the loading overlay and script loader.                                                                   |
| `styles/layout-overrides.scss`                                         | Top bar height/background via CSS variables (`--topbar-height`, `--topbar-min-height`, `--topbar-bg-color`).                                                                                                                                               |
| `assets/CENTRAL_CODE.txt`                                              | `32KUL_LIBIS_NETWORK` (central package code).                                                                                                                                                                                                              |
| `assets/shared/js/custom.js`                                           | Empty.                                                                                                                                                                                                                                                     |

---

## 7. Hard-coded lists and maps (outside the code table)

These change per view but live in code, so a change needs a new build.

| Where                                                        | What                                                                                                                                                                                            |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `config/style-config.ts`                                     | All view lists of section 3.                                                                                                                                                                    |
| `auto-login-first-option.component.ts`                       | Profile map per view (`Alma`, `RVA_AZURE`).                                                                                                                                                     |
| `libis-search-also/searchAlso_sourceMap.json`                | Sources (Bibliotheek.be, Google Scholar, UniCat, UniCat via KU Leuven EZProxy, VLP, WorldCat), their URLs, icons (`assets.libis.be/limo/icons/searchAlso`) and a `showInView` regex per source. |
| `libis-permalink/permalink_map.ts`                           | Institution / view / scope codes for the `lib.is` permalink (`?libis=<inst>:<view>:<scope>`), with defaults. Includes the union views LIBISNET2, DOKS and JESUITS.                              |
| `libis-opening-hours/opening_hours_map.ts`                   | Opening-hours service URL, which fields are shown and their labels. `opening_hours_map_luzern.ts` is an alternative map that is not used.                                                       |
| `libis-ext-access-info.component.ts`                         | `EXTERNAL_RECORDS` = `Lirias_basic`, `Lirias_NDE`.                                                                                                                                              |
| `libis-password-note.component.ts`, `pay-fines.component.ts` | Alma workflow webhook URLs.                                                                                                                                                                     |
| `events/search.event.ts`                                     | Lirias view check and identifier URL patterns.                                                                                                                                                  |
| `components/*` `viewPattern`                                 | Which views get which component (section 2).                                                                                                                                                    |

---

## 8. Known gaps and things to check

Found while writing this overview. None of these were changed.

1. **`CloseBannerIconWhite`** is not checked: the white close icon is applied in every view, not only KU Leuven.
2. **`HideLandingPageOverlay`** in `style-config.ts` is no longer read (replaced by `nde.custom.landing.overlayHidden`). The list can be removed or kept as documentation.
3. **`topbarSize` / `nde.style_config.topbarSize`** has no effect because `getTopbarStyles()` is commented out in `injectStyles()`.
4. **Auto-login** looks for `button[aria-label="Sign In"]`, which only matches the English UI. In Dutch or French it will not trigger. Its view codes (`32KUL_LIBS:LIBS`) have no `_NDE` suffix, while `searchAlso_sourceMap.json` uses `32KUL_LIBS.LIBS_NDE`; one of the two is probably wrong.
5. **SearchEvent identifiers**: `PMID` links to Scopus instead of PubMed, and the Scopus URLs end in a stray `}` (`…&origin=resultslist}`). The SCOPUSID link text still says `(todo ProxyUrl)`.
6. **Pay fines** uses the `webhook-test/` URL of the Alma workflow, and the button labels _Pay now_ / _Dismiss_ are hard-coded English (also _Dismiss_ in the alert banner, and "Access via" in ext-access-info).
7. **Alert dismiss** writes `localStorage.generalDismissed`, but nothing reads it, so the banner comes back on the next page load.
8. **`AuthInterceptor`** is the template example and reads `localStorage.auth_token`; it can be removed if it is not needed.
9. **Debug code**: `debugTranslations()` in the style-config event, `semmi test style injected…` log, `DEBUG = true` in the loading overlay and many `console.log` calls in the footer and alert components.
10. **`customComponentMappings.central.ts`** in `src` is an older generated snapshot (14 components; landing container, view-it-extra and union login filter are missing). It is regenerated by the build, so this only matters for reading the code.
