# NineCube Digital — Prototype Component Inventory & Token Mapping

> **Audit Scope:** Static AST/DOM extraction + live headless Chromium verification (`1440×900` desktop, `390×844` mobile) across:
> - **Prototype A (`v1`):** `ninecube-prototype-updated (1).html` (880 lines, `localStorage`: `nc_demo_user`, `nc_demo_state`)
> - **Prototype B (`v2`):** `ninecube-workspace-v2.html` (1,368 lines, `localStorage`: `nc2_user`, `nc2_state`)
>
> **Workspace Note:** No `src/` directory exists in `C:\Users\yeasi\OneDrive\Desktop\NineCube-Digital` yet. All `NineCube.Hub React Target` paths below are **proposed** React/TypeScript component targets for Phase 4 alignment upon approval.

---

## 1. Master Component Matrix

| Component ID | Name | Source Proto | Role / View | Trigger / Route | Key Data / State | Visual Capture File | Responsive Status (`1440×900` / `390×844`) | NineCube.Hub React Target (Proposed) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CMP-A-01` | Registration Split Gate (`#registration`) | Proto A | Pre-auth Gate | Initial load (`!state.user`) or `logout()` | `#registerForm` (7 fields) -> `nc_demo_user` | `captures/proto-a-desktop-register.jpg` | Pass (`1440`); Stacks to 1-col (`<=720px`), hides `.register-benefits` | `src/features/auth/RegisterGate.tsx` |
| `CMP-A-02` | Workspace Shell (`#merchantApp`, `.topbar`, `#sidebar`, `#mobileNav`) | Proto A | Merchant Shell | `showApp()` post-register | `state.user`, `state.page`, `navGroups` (10 items) | `captures/proto-a-desktop-shell.jpg`, `captures/proto-a-mobile-view.jpg` | **FAIL (`390px`)**: `#mobileNav` `.slice(0,9)` drops `My Account`; `Sign out` `34px` tall; `#toastRoot` overlaps `#mobileNav` | `src/components/layout/WorkspaceShell.tsx` |
| `CMP-A-03` | Workspace Home (`renderHome`) | Proto A | Merchant (`OVERVIEW`) | Default or `navigate('home')` | `state.purchases`, `state.activation`, static `৳12.5L`/`৳9.2L`/`৳3.3L` | `captures/proto-a-desktop-shell.jpg`, `captures/proto-a-mobile-view.jpg` | Pass layout; **Touch Fail (`390px`)**: `.btn.sm` cards `34px` tall | `src/features/home/WorkspaceHomePage.tsx` |
| `CMP-A-04` | Explore Solutions (`renderSolutions`, `solutionCard`) | Proto A | Merchant (`OVERVIEW`) | `navigate('solutions')` / `setSolutionTab()` | `SaaS` (8), `Custom` (14), `state.solutionTab` | `captures/proto-a-desktop-solutions-modal.jpg` | Pass layout; **Touch Fail (`390px`)**: 17 controls `<40px` height | `src/features/catalog/SolutionsCatalogPage.tsx` |
| `CMP-A-05` | AI Business Guide (`renderAssistant`, `askGuide`) | Proto A | Merchant (`OVERVIEW`) | `navigate('assistant')` | `state.aiHistory`, `state.aiSuggestions` (regex keyword matcher) | — (verified live) | Pass layout; **Touch Fail (`390px`)**: 5 quick-action `.btn.sm` `34px` tall | `src/features/assistant/BusinessGuidePage.tsx` |
| `CMP-A-06` | Department Workspaces (`renderDepartments`) | Proto A | Merchant (`MANAGE`) | `navigate('departments')` / `selectDepartment()` | `departments` (7), `departmentProfiles`, `state.expenses`, `projects`, `kpiOverrides` | `captures/proto-a-desktop-departments-ceo.jpg` | Pass layout; **Touch Fail (`390px`)**: 8 controls `34px` tall; tables lack `.table-wrap` | `src/features/departments/DepartmentWorkspacesPage.tsx` |
| `CMP-A-07` | Financial Reports (`renderFinance`, `exportFinanceCSV`) | Proto A | Merchant (`MANAGE`) | `navigate('finance')` | `financeNumbers()`, `state.income`, `state.expenses` | `captures/proto-a-desktop-finance-store.jpg` | Pass layout; tables lack `.table-wrap`; CSV formula risk | `src/features/finance/FinancialReportsPage.tsx` |
| `CMP-A-08` | Store Admin (`renderStore`) | Proto A | Store Ops (`MANAGE`) | `navigate('store')` | `state.stock` (or 3 fallback SKUs), `state.orders` (`NC-1022..1024`) | — (verified live) | **Logic Defect**: `saveStoreSettings()` is a toast-only no-op; missing `.table-wrap` | `src/features/store/StoreAdminPage.tsx` |
| `CMP-A-09` | CEO Command Centre (`renderCEO`, `exportDepartmentCSV`) | Proto A | Owner (`OWNER ACCESS`) | `navigate('ceo')` | `allDepartmentSummary()`, `state.projects`, `state.executiveOrders` | `captures/proto-a-desktop-departments-ceo.jpg` | Internal table overflows `324px` card (`490px` inside `overflow-x:auto`); 18 controls `34px` tall | `src/features/executive/CeoOverviewPage.tsx` |
| `CMP-A-10` | Merchant Club (`renderClub`, `openClubApplication`) | Proto A | Owner (`OWNER ACCESS`) | `navigate('club')` | `state.clubApplication` (`৳2,500/month*`, BI desk, 8 tags) | — (verified live) | Pass layout; **Defect**: edit drops `#clubMarket` & `#clubInterest` | `src/features/club/MerchantClubPage.tsx` |
| `CMP-A-11` | Activation Checklist (`renderActivation`) | Proto A | Merchant (`ACCOUNT`) | `navigate('activation')` | `state.activation` (4 booleans), `state.purchases` | — (verified live) | **Touch Fail (`390px`)**: native `13×13px` checkboxes | `src/features/onboarding/ActivationChecklistPage.tsx` |
| `CMP-A-12` | My Account (`renderAccount`) | Proto A | Merchant (`ACCOUNT`) | `navigate('account')` (desktop only) | `state.user`, `state.purchases`, `state.customRequests` | — (verified live) | **Critical Nav Fail (`390px`)**: unreachable from `#mobileNav` | `src/features/account/AccountPage.tsx` |
| `CMP-A-13` | Shared Modal Engine & 10 Dialogs (`openModal` / `#modalRoot`) | Proto A | Global Overlay | `viewSolution`, `choosePlan`, `requestQuote`, `editKPI`, `openExpenseForm`, `openProjectForm`, `openProductForm`, `openExecutiveOrderForm`, `openClubApplication`, `confirmActivation` | Dynamic form state -> `persist()` | `captures/proto-a-desktop-solutions-modal.jpg` | **A11y Fail**: no `Escape` key close, no focus trap, no `aria-labelledby` | `src/components/ui/ModalDialog.tsx` |
| `CMP-A-14` | Toast Feedback (`toast` / `#toastRoot`) | Proto A | Global Overlay | `toast(message)` (3200ms) | Ephemeral text string | — (verified live) | **Overlap Fail (`390px`)**: `#toastRoot` (`top:777..826`) overlaps `#mobileNav` (`top:758..844`) | `src/components/ui/ToastViewport.tsx` |
| `CMP-B-01` | 2-Step Registration & Sample Bypass (`#registration`) | Proto B | Pre-auth Gate | Initial load (`!state.user`), `logout()`, `regNext()`, `tryDemo()` | Step 1 (4 fields + pw toggle), Step 2 (name, 8-tile radio `typeList`, `stage`) -> `nc2_user` | `captures/proto-b-desktop-register.jpg`, `captures/proto-b-desktop-onboard-step2.jpg` | Pass (`1440` & `390`); hides `.reg-points`/`.reg-cube` `<=760px` | `src/features/auth/MultiStepRegisterGate.tsx` |
| `CMP-B-02` | Workspace Shell & SVG Iconifier (`#merchantApp`, `iconify`) | Proto B | Merchant Shell | `showApp()`, `MutationObserver` | `state.user`, `navGroups` (11 items), 43 `ICONS` SVG paths | `captures/proto-b-desktop-shell.jpg`, `captures/proto-b-mobile-view.jpg` | **Touch Fail (`390px`)**: `Help`/`Sign out` `33px` tall; `#toastRoot` (`top:787..834`) overlaps `#mobileNav` (`top:756..844`) | `src/components/layout/WorkspaceShell.tsx` |
| `CMP-B-03` | Home Dashboard & Goal Launcher (`pages.home`, `barChart`, `ring`) | Proto B | Merchant (`START`) | Default or `navigate('home')` | `goals` (9), `tips` (7), `recommend[type]`, `monthSeries()` | `captures/proto-b-desktop-shell.jpg` | Pass layout; **Touch Fail (`390px`)**: 9 controls `<40px` (`Open`, `Review my details`) | `src/features/home/MerchantHomePage.tsx` |
| `CMP-B-04` | Find Tools & Services (`pages.solutions`, `drawSolutions`) | Proto B | Merchant (`START`) | `navigate('solutions')` / `goGoal()` | `SaaS` (8), `Custom` (14), `catList` (7 chips), `#solSearch`, `recommend` | — (verified live) | **Touch Fail (`390px`)**: filter chips `33px` tall; `.tabs` lacks `flex-wrap` `<360px` | `src/features/catalog/SolutionsCatalogPage.tsx` |
| `CMP-B-05` | Ask the Guide (`pages.assistant`, `askGuide`) | Proto B | Merchant (`START`) | `navigate('assistant')` | `state.aiHistory`, `state.aiSuggestions`, 6 quick prompts | — (verified live) | Pass layout; **Touch Fail (`390px`)**: quick prompt buttons `33px` tall | `src/features/assistant/BusinessGuidePage.tsx` |
| `CMP-B-06` | Teams & Budgets (`pages.departments`, `kpiState`) | Proto B | Merchant (`RUN MY BUSINESS`) | `navigate('departments')` | `departments` (7), `profiles`, `kpiState()`, `setProjectStatus()`, `setOrderStatus()` | — (verified live) | Pass layout; **Logic Defect**: KPI card baseline `projects` contradicts empty table | `src/features/departments/TeamsBudgetsPage.tsx` |
| `CMP-B-07` | Money & Profit (`pages.finance`, `donut`, `exportFinanceCSV`) | Proto B | Merchant (`RUN MY BUSINESS`) | `navigate('finance')` | `financeNow()`, `donut()` (7 COLORS), `#txnForm`, `state.income`/`expenses` | — (verified live) | Pass layout; **Logic Defect**: `cash: 410000` static; `animateCounters` blank flash | `src/features/finance/MoneyProfitPage.tsx` |
| `CMP-B-08` | Billing & Invoices (`pages.billing`: `invoices`, `subscription`, `settings`) | Proto B | Merchant (`RUN MY BUSINESS`) | `navigate('billing')`, `setBillTab()` | `state.invoices` (4 seeded), `billStats()`, `donut()`, `state.purchases`, `state.billing` | `captures/proto-b-desktop-billing-invoices.jpg`, `captures/proto-b-mobile-view.jpg` | Table (`707px`) scrolls inside `.table-wrap` (`320px`); `INV-1004` wraps at `1440px`; 14 controls `<40px` on mobile | `src/features/billing/BillingInvoicesPage.tsx` |
| `CMP-B-09` | My Online Shop (`pages.store`) | Proto B | Merchant (`RUN MY BUSINESS`) | `navigate('store')` | `demoProducts`, `demoOrders`, `state.stock`, `state.orders` | — (verified live) | **Clipped Header (`1440` & `390`)**: `CODE` `th` (`scrollWidth > clientWidth+2`); dead Save button | `src/features/store/OnlineShopPage.tsx` |
| `CMP-B-10` | Owner's Overview (`pages.ceo`, `attentionList`) | Proto B | Owner (`OWNER`) | `navigate('ceo')` | `attentionList()`, `profiles`, `state.projects`, `state.executiveOrders` | `captures/proto-b-desktop-teams-owner.jpg` | Team table (`459px`) scrolls in `.table-wrap` (`320px`); 24 controls `<40px` on mobile | `src/features/executive/OwnersOverviewPage.tsx` |
| `CMP-B-11` | Merchant Club (`pages.club`, `openClubForm`) | Proto B | Owner (`OWNER`) | `navigate('club')` | `state.clubApplication` (`৳2,500/month*`, 5 eligibility rows) | — (verified live) | Pass layout; fixes Proto A's edit drop on `#cMarket`/`#cInterest` | `src/features/club/MerchantClubPage.tsx` |
| `CMP-B-12` | Getting Started (`pages.activation`, `confirmActivation`) | Proto B | Merchant (`ACCOUNT`) | `navigate('activation')` | `state.activation` (4 steps + `ring()` SVG), `state.purchases` | — (verified live) | **Touch Fail (`390px`)**: `18×18px` checkboxes | `src/features/onboarding/GettingStartedPage.tsx` |
| `CMP-B-13` | My Account (`pages.account`) | Proto B | Merchant (`ACCOUNT`) | `navigate('account')` | `state.user`, `state.purchases`, `state.customRequests` | — (verified live) | Pass (`390px` reachable via `#mobileNav`); inputs lack `<label for>` | `src/features/account/AccountPage.tsx` |
| `CMP-B-14` | Modal Engine & 16 Dialogs (incl. Invoice Form/View/Print, Tour, Help) | Proto B | Global Overlay | `openModal`, `openInvoiceForm`, `viewInvoice`, `openPayForm`, `startTour`, `openHelp` | Dynamic invoice line items (`recalcInv`), `tourSteps` (4), `glossary` (10), `@media print` | `captures/proto-b-modal-state.jpg`, `captures/proto-b-desktop-shell.jpg` | Escape key works; lacks focus trap, focus return, `aria-labelledby`; `.li-row` tight `<=760px` | `src/components/ui/ModalDialog.tsx` |
| `CMP-B-15` | Plain-Words Callout, CSS Tooltips & Toast (`plain`, `.tip`, `#toastRoot`) | Proto B | Global Helpers | `dismissHelp()`, hover/focus `.tip`, `toast()` | `state.dismissed`, `data-tip` CSS `::after` | `captures/proto-b-desktop-billing-invoices.jpg` | **Clip/Overlap Fail**: `.tip::after` risks edge clip & causes `CODE` `th` clip; `Got it ✕` `21px` tall; `#toastRoot` overlaps `#mobileNav` | `src/components/ui/InlineHelp.tsx` |

---

## 2. Component-by-Component Technical Spec

### Prototype A Components (`ninecube-prototype-updated (1).html`)

- **`CMP-A-01` Registration Split Gate (`#registration`)**
  - **Layout:** Full-viewport 2-column CSS grid (`1fr 1fr`, lines 92–103) pairing `.register-intro` (`#15243b` navy panel with 3 benefit rows) and `.register-area` (`#registerForm` in `.form-grid`).
  - **Behavior/Events:** `register(e)` (lines 324–337) validates native HTML5 `required` fields, discards the password, persists `state.user` to `localStorage.nc_demo_user`, and calls `showApp()`.
  - **Data Bindings:** 7 inputs (`#fullName`, `#businessName`, `#email`, `#phone`, `#businessType`, `#stage`, `#password`).
  - **Responsive (`1440` vs `390`):** Clean at `1440×900` (`scrollW: 1440`); at `<=720px` collapses to 1 column and hides `.register-benefits`.
  - **Defects:** Whitespace-only values pass HTML5 `required`; `state.user.fullName.split(' ')[0]` (line 391) lacks fallback if corrupted; no demo bypass option.

- **`CMP-A-02` Workspace Shell (`#merchantApp`, `.topbar`, `#sidebar`, `#mobileNav`)**
  - **Layout:** `68px` navy `.topbar` + flex row with `235px` left `.sidebar` (4 uppercase `.nav-label` groups, 10 `.navbtn` items) and fluid `.main` (`max-width: 1600px`).
  - **Behavior/Events:** `renderNav()` populates `#sidebar` and `#mobileNav`; `navigate(page)` updates `state.page`, re-renders, and scrolls top; `Sign out` calls `logout()`.
  - **Data Bindings:** `state.user.businessName` -> `#headerBusiness`, `navGroups` array (lines 358–363).
  - **Responsive (`1440` vs `390`):** At `<=720px`, `.sidebar` hides and `.mobile-nav` pins fixed bottom (`z-index: 20`).
  - **Defects:** `#mobileNav` slices `all.slice(0, 9)` (line 370), making the 10th view (`My Account`) completely unreachable on mobile; `Sign out` measures `69×34px` (`<40px`); `.nav-label` `#929cac` on white fails WCAG AA (~2.7:1); `logout()` retains `nc_demo_state`.

- **`CMP-A-03` Workspace Home (`renderHome`)**
  - **Layout:** `pageHead`, `.notice`, 3-column `.metric` cards, 2-column split (`Choose your next step` + `Business overview` horizontal `.bar-row` bars), 3-column `Popular solutions`, and 3-column reporting comparison card.
  - **Behavior/Events:** Buttons route via `setSolutionTab()`, `navigate('assistant'|'finance')`, `viewSolution(id)`, `choosePlan(id, -1)`.
  - **Data Bindings:** Live counts for `state.purchases.length` and `state.activation`; hardcoded `৳12.5L` sales / `৳9.2L` expenses / `৳3.3L` profit / `৳1.8L` receivables.
  - **Responsive (`1440` vs `390`):** Grids stack `3 -> 2` (`<=1050px`) `-> 1` (`<=720px`) with zero horizontal overflow (`sw: 390`).
  - **Defects:** Greeting headline (`Welcome, {name}`), mixed lakh vs comma formats, `.btn.sm` cards (`34px` tall on mobile).

- **`CMP-A-04` Explore Solutions (`renderSolutions`, `solutionCard`)**
  - **Layout:** Two tab buttons (`SaaS Products 8`, `Custom Solutions 14`), `.notice` banner, and `.grid.three` of `.solution-card` articles.
  - **Behavior/Events:** `setSolutionTab('saas'|'custom')` switches catalog; card buttons call `viewSolution(id)` or `choosePlan(id, -1)` / `requestQuote(id)`.
  - **Data Bindings:** `SaaS` (8 items, `'store'` has 3 plans), `Custom` (14 items).
  - **Responsive (`1440` vs `390`):** Clean stack; **17 touch targets `<40px`** (`34px` `.btn.sm`) on mobile.
  - **Defects:** No search input, no category filtering, and no personalized recommendation badges.

- **`CMP-A-05` AI Business Guide (`renderAssistant`, `askGuide`)**
  - **Layout:** 2-column `.grid.two` pairing `#chatbox` + 5 `#quickActions` + `#chatForm` on the left with `#aiSuggestions` on the right.
  - **Behavior/Events:** Submitting `#chatForm` or clicking quick actions invokes `askGuide(text)`, which regex-matches keywords to canned responses and solution IDs.
  - **Data Bindings:** `state.aiHistory`, `state.aiSuggestions` (in-memory only, not in `persist()`).
  - **Responsive (`1440` vs `390`):** Stacks cleanly to 1 column; 5 quick-action buttons `34px` tall on mobile.
  - **Defects:** `Hello!` exclamation slop; `✦` AI sparkle symbol; simulated regex matcher labeled clearly but lacks state persistence across reload.

- **`CMP-A-06` Department Workspaces (`renderDepartments`)**
  - **Layout:** `pageHead` (`+ Add project`), `.grid.four` of 7 `.dept-card` selectors, budget/expense card with 4-KPI `.kpi-grid` + `.progress` + 6-row expense table, KPI card with 3 `.kpi` boxes + related solutions, projects table, and executive orders `.action-panel` list.
  - **Behavior/Events:** `selectDepartment(id)`, `openExpenseForm(dept)`, `editKPI(dept, i)`, `openProjectForm(dept)`, `updateOrderStatus(id)` (click cycles 5 statuses).
  - **Data Bindings:** `departments` (7), `departmentProfiles` (baselines), `state.expenses`, `state.projects`, `state.executiveOrders`, `state.kpiOverrides`.
  - **Responsive (`1440` vs `390`):** `.dept-card` grid collapses `4 -> 2 -> 1`; 8 buttons `34px` tall on mobile.
  - **Defects:** Dead `departments[].tasks` & `toggleTask()` never rendered; KPI bars always compute `v/target*100` (rendering 100% green/orange for lower-is-better defects like `Open issues 8/5`); `project.budget` captured in modal is never displayed.

- **`CMP-A-07` Financial Reports (`renderFinance`, `exportFinanceCSV`)**
  - **Layout:** `pageHead` (`↓ Export CSV`), `.notice`, 4 `.metric` cards, 2-column (`Income vs expenses` `.bar-row` + `Cash-flow overview`), 2-column (`#transactionForm` + `Recent entries` table), 2 promo cards, and `Advanced Accounting Management` card.
  - **Behavior/Events:** Delegated `#transactionForm` submit appends to `state.income` or `state.expenses`; `exportFinanceCSV()` downloads CSV.
  - **Data Bindings:** `financeNumbers()` (`1,250,000` baseline + dynamic entries; `previousSales`/`previousExpenses` unused).
  - **Responsive (`1440` vs `390`):** Tables lack `.table-wrap` (narrow multi-column rows risk squeeze).
  - **Defects:** `cash: 410000` is static (does not reflect recorded transactions); CSV export lacks formula-injection escaping (`=`, `+`, `-`, `@`).

- **`CMP-A-08` Store Admin (`renderStore`, `openProductForm`, `addDemoOrder`, `saveStoreSettings`)**
  - **Layout:** `pageHead` (`+ Add demo product`), `.notice`, 3 `.metric` cards, 2-column (`Product catalogue` + `Recent orders`), 2-column (`Storefront content` form + `Store settings` list).
  - **Behavior/Events:** `openProductForm()` adds to `state.stock`; `addDemoOrder()` appends random order `NC-10xx` to `state.orders`; `saveStoreSettings()` is bound to Save button.
  - **Data Bindings:** `state.stock` (or 3 fallback items), `state.orders` (or 3 fallback items).
  - **Responsive (`1440` vs `390`):** Tables lack `.table-wrap`; `+ Demo order` is `34px` tall on mobile.
  - **Defects:** **`saveStoreSettings()` is a dead no-op** (only shows a toast, ignores `#storeName` and un-ID'd status `<select>`); mixing fallback arrays with newly added items replaces all 3 demo rows as soon as 1 item is added.

- **`CMP-A-09` CEO Command Centre (`renderCEO`, `exportDepartmentCSV`)**
  - **Layout:** `pageHead` (`+ Issue executive order`), `.notice`, 4 `.metric` cards, 2-column (`Department expense allocation` 7 bars + `CEO attention & controls`), full-width `Department-wise financial report` table, 2-column (`Projects portfolio` + `Executive orders`), and `.grid.two` `Department KPI monitor` (7 cards).
  - **Behavior/Events:** `Details`/`Open department` buttons jump to `departments` view; `exportDepartmentCSV()` downloads CSV; `openExecutiveOrderForm()` & `updateOrderStatus(id)` manage directives.
  - **Data Bindings:** `allDepartmentSummary()`, `state.projects`, `state.executiveOrders`, `state.kpiOverrides`.
  - **Responsive (`1440` vs `390`):** Department table (`490px`) overflows its `324px` container inside `overflow-x:auto` wrapper; 18 buttons `34px` tall on mobile.
  - **Defects:** `projectCount` computed on line 755 is unused; `executiveOrders` `priority` field is captured in modal but never rendered; CSV export lacks formula-injection protection.

- **`CMP-A-10` Merchant Club (`renderClub`, `openClubApplication`)**
  - **Layout:** Gradient `.club-hero` banner, 3 `.club-feature` cards, 2-column (`Membership` pricing `৳2,500/month*` + `Who can join?`), `Business Intelligence Desk` 3-KPI concept card, and 2-column (`Member discovery categories` 8 pills + `Membership status`).
  - **Behavior/Events:** `openClubApplication()` opens `#clubForm` modal and persists `state.clubApplication`.
  - **Data Bindings:** `state.clubApplication`, `state.user.businessName`, `state.user.businessType`.
  - **Responsive (`1440` vs `390`):** Stacks cleanly with zero overflow.
  - **Defects:** `openClubApplication()` fails to restore `#clubMarket` and `#clubInterest` selections on edit, resetting both to index 0; gradient `.club-hero` (`#15243b -> #294765`).

- **`CMP-A-11` Activation Checklist (`renderActivation`, `setActivation`, `confirmActivation`)**
  - **Layout:** `.notice`, 2-column (`Checklist` with 4 `.check-row` checkboxes + `Review activation` button, and `Selected demo solutions` list).
  - **Behavior/Events:** Checkbox `onchange` calls `setActivation(id, checked)`; `confirmActivation()` requires first 3 steps before opening confirmation modal.
  - **Data Bindings:** `state.activation` (`account`, `solution`, `finance`, `confirm`), `state.purchases`.
  - **Responsive (`1440` vs `390`):** Native `<input type="checkbox">` renders at `13×13px` on mobile (`<40px` touch target).
  - **Defects:** Small checkbox hit area; `Account` step is checked only on registration or manually.

- **`CMP-A-12` My Account (`renderAccount`)**
  - **Layout:** 2-column (`Business profile` with 5 disabled inputs + `Free account` pill, and `My selections` showing `state.purchases` & `state.customRequests`).
  - **Behavior/Events:** Read-only summary view; no edit or password-change actions.
  - **Data Bindings:** `state.user`, `state.purchases`, `state.customRequests`.
  - **Responsive (`1440` vs `390`):** **Critical Defect:** Unreachable on `<=720px` because `#mobileNav` truncates at 9 items.
  - **Defects:** Disabled inputs lack `<label for>` associations; unreachable on mobile.

- **`CMP-A-13` & `CMP-A-14` Modal Engine (`#modalRoot`) & Toast (`#toastRoot`)**
  - **Layout:** Fixed full-screen backdrop (`#101b2c9c`, `z-index: 50`) centering `.modal` (`650px` / `850px` wide); fixed bottom-right `#toastRoot` (`z-index: 100`).
  - **Behavior/Events:** Backdrop click or `×` calls `closeModal()`; `toast()` renders escaped text for 3200ms.
  - **Data Bindings:** 10 dynamic modal templates (`solutionDetail`, `choosePlan`, `quote`, `kpi`, `deptExpense`, `project`, `product`, `executiveOrder`, `club`, `activationConfirm`).
  - **Responsive (`1440` vs `390`):** **Confirmed Live Overlap (`390×844`):** `#toastRoot` (`top:777..826`) overlaps `#mobileNav` (`top:758..844`).
  - **Defects:** Missing `Escape` key handler, missing focus trap & focus restoration, missing `aria-labelledby`, missing `aria-label` on `×`, missing `role="status"`/`aria-live="polite"` on `#toastRoot`.

---

### Prototype B Components (`ninecube-workspace-v2.html`)

- **`CMP-B-01` 2-Step Registration & Sample Bypass (`#registration`)**
  - **Layout:** 2-column split (`.reg-left` dark `#231F20` hero with 3 points + floating `.reg-cube` isometric SVG, `.reg-area` with 2-step progress dots/bar).
  - **Behavior/Events:** `togglePw()` toggles password visibility; `regNext()` validates Step 1 and advances to Step 2; `#registerForm` submit validates `businessType` radio + `businessName`; `tryDemo()` loads `'Sample Business Ltd.'` immediately.
  - **Data Bindings:** `typeList` (8 tile radios), `state.user` -> `localStorage.nc2_user`.
  - **Responsive (`1440` vs `390`):** Clean at `1440` and `390`; `<=760px` hides `.reg-points` and `.reg-cube`.
  - **Defects:** Infinite `float` animation on `.reg-cube`; decorative concentric rings; `FREE ACCOUNT` uppercase pill; no trimming before `required` check.

- **`CMP-B-02` Workspace Shell & SVG Iconifier (`#merchantApp`, `iconify`)**
  - **Layout:** Sticky `68px` `#231F20` `.topbar` (`3px` `#F59626` bottom border) with SVG cube logo, `#headerBusiness`, `Help`, `Sign out`; `240px` sticky `.sidebar` (4 groups, 11 nav items); fluid `.main` (`max-width: 1500px`).
  - **Behavior/Events:** `MutationObserver` runs `iconify()` via `rAF` to replace 54 emoji patterns with inline SVG paths from `ICONS` (43 paths).
  - **Data Bindings:** `navGroups` (11 items), `state.user`, `ICONS`.
  - **Responsive (`1440` vs `390`):** `<=760px` switches to fixed bottom `#mobileNav` with all 11 items horizontally scrollable.
  - **Defects:** `Help` (`74×33px`) and `Sign out` (`73×33px`) fail `40px` mobile touch target; `#toastRoot` (`top:787..834`) overlaps `#mobileNav` (`top:756..844`); CSS cascade overrides `@media(max-width:1100px) .sidebar{width:215px}` with later `.sidebar{width:240px}`; `logout()` leaks `nc2_state`.

- **`CMP-B-03` Home Dashboard & Goal Launcher (`pages.home`)**
  - **Layout:** Time-of-day greeting (`Good morning/afternoon/evening, {Name}`), rotating `.tipbar`, 2-column (`Next step` with `ring()` SVG + `Needs your attention` top 3), 9-item `.goal` grid (`What would you like to do?`), 4 animated `.metric` cards, and 2-column (`Sales over the last 6 months` `barChart()` SVG + `Recommended for a {type} business`).
  - **Behavior/Events:** `goGoal(i)` routes directly to page or pre-filtered Solutions catalog; `goAttn(go)` jumps to Billing or specific Department; `startTips()` cycles 7 tips every 7s.
  - **Data Bindings:** `goals` (9), `attentionList()`, `financeNow()`, `monthSeries()`, `recommend[type]`.
  - **Responsive (`1440` vs `390`):** Clean vertical stack; 9 buttons `<40px` tall (`33px` `Open`/`Review my details`).
  - **Defects:** `startTips()` creates an untracked `setTimeout(300)` inside `setInterval`; `monthSeries()` hardcodes months 1–5 (`820k..1.18M`); greeting + exclamation mark slop.

- **`CMP-B-04` Find Tools & Services (`pages.solutions`, `drawSolutions`)**
  - **Layout:** `pageHead`, dismissible `.plain` callout, `.tabs` switcher (`Ready-made tools 8` / `Done-for-you services 14`), `#solSearch` input, 7 `#solChips` category filters, `#solNote`, and `.grid.three` `.solution-card` grid.
  - **Behavior/Events:** `setSolTab()`, `oninput` live search, chip filtering (`all`, `sell`, `stock`, `customers`, `money`, `team`, `grow`), `'Good fit for you'` highlight badge from `recommend[businessType]`.
  - **Data Bindings:** `SaaS` (8), `Custom` (14), `catList` (7), `state.solTab`/`solCat`/`solQuery`.
  - **Responsive (`1440` vs `390`):** 18 buttons `<40px` (`33px` chips/buttons) on mobile; `.tabs` lacks `flex-wrap` for `<360px`.
  - **Defects:** Tab buttons lack `role="tab"`/`aria-selected`; filter chips lack `aria-pressed`.

- **`CMP-B-05` Ask the Guide (`pages.assistant`, `askGuide`)**
  - **Layout:** `pageHead`, dismissible `.plain` callout, 2-column (`#chatbox` + 6 `#quick` prompts + `#chatForm`, and `#aiSug` recommended cards).
  - **Behavior/Events:** Regex intent matching over 8 topics (`shop|store|sell`, `stock|inventory`, `money|profit|cash|expense`, `customer|crm`, `invoice|bill`, `order|delivery`, `marketing|ads`, `report|owner|ceo`).
  - **Data Bindings:** `state.aiHistory`, `state.aiSuggestions`.
  - **Responsive (`1440` vs `390`):** Stacks cleanly; 9 buttons `<40px` on mobile.
  - **Defects:** `DEMO GUIDE` uppercase pill; `✨` sparkle icon; in-memory chat history resets on reload.

- **`CMP-B-06` Teams & Budgets (`pages.departments`, `kpiState`)**
  - **Layout:** `pageHead` (`+ Add a project`), dismissible `.plain`, 7 `.deptcard` selectors, Budget & Spending card (4 KPIs + `.progress` + expense table), Results & goals card (`kpiState` colored health tags + `Update` buttons + related tools), Projects table with inline `<select>` status, and Owner instructions `.action-panel` list.
  - **Behavior/Events:** `selectDepartment()`, `openExpenseForm()`, `editKPI()`, `openProjectForm()`, `setProjectStatus()`, `setOrderStatus()`.
  - **Data Bindings:** `departments` (7), `profiles` (7), `state.expenses`, `state.projects`, `state.executiveOrders`, `state.kpiOverrides`.
  - **Responsive (`1440` vs `390`):** Stacks cleanly; 10 buttons `<40px` on mobile.
  - **Defects:** **Contradictory project count:** KPI card shows `list.length || p.projects` (e.g., `2`) while the Projects table shows `"No projects yet"`; `openExpenseForm` defaults date using UTC `.toISOString().slice(0,10)` instead of `todayStr()`.

- **`CMP-B-07` Money & Profit (`pages.finance`, `donut`, `exportFinanceCSV`)**
  - **Layout:** `pageHead` (`Download CSV`), `.plain`, dark `.verdict` summary banner (`linear-gradient` + ring), 4 `.metric` cards, 2-column (`Spend by department` SVG `donut()` + `Sales vs Expenses` bars + cash), 2-column (`#txnForm` + `Recent entries` table), and `Advanced accounting` upgrade card.
  - **Behavior/Events:** `#txnForm` appends income/expense entries (using `todayStr()`); `exportFinanceCSV()` uses UTF-8 BOM `downloadCSV()`.
  - **Data Bindings:** `financeNow()` (integrates `billStats().paid` + `state.income`/`expenses`), `COLORS` (7-color palette).
  - **Responsive (`1440` vs `390`):** 3 controls `<40px` on mobile.
  - **Defects:** `cash: 410000` remains hardcoded; `animateCounters()` leaves `.metric` empty before first rAF tick; `7-color` donut palette adds visual clutter; `#txnDate` defaults to UTC date (line 902).

- **`CMP-B-08` Billing & Invoices (`pages.billing`: `invoices`, `subscription`, `settings`)**
  - **Layout:** `pageHead` (`Export`, `+ New invoice`), `.plain`, 3-tab `.tabs` (`Invoices`, `My Subscription`, `Billing Settings`). `Invoices` tab: 4 `.metric` cards + `.grid.wide2` (`All invoices` searchable/filterable `.table-wrap` table + `Where your invoices stand` SVG `donut()`). `My Subscription` tab: 3 `.metric` cards + `Plans you've saved` table + `Billing statements` + `How billing works`. `Billing Settings` tab: `#billForm` + `Invoice defaults` + disabled Currency field.
  - **Behavior/Events:** Full CRUD lifecycle: `openInvoiceForm` (create/edit dynamic line items with live `recalcInv()` subtotal/discount/tax), `saveInvoice('Draft'|'Sent')`, `viewInvoice` (with `@media print` printable `.invoice-doc`), `sendInvoice`, `openPayForm` (marks `Paid` & updates `financeNow()`), `duplicateInvoice`, `voidInvoice`, `deleteInvoice`, `sendReminder` (toast no-op), `removePurchase`, `openPayMethod`, `#billForm` submit.
  - **Data Bindings:** `state.invoices` (4 seeded via `seedInvoices()`), `state.billing`, `state.purchases`.
  - **Responsive (`1440` vs `390`):** At `1440px`, `INV-1004` wraps across 2 lines in the table; at `390px`, `707px` table scrolls cleanly inside `320px` `.table-wrap`, but 14 controls measure `<40px` (`33px` chips/buttons).
  - **Defects:** `sendReminder()` is a no-op; `stLabel`/`inv.issue`/`inv.due` and `inv.id` in `onclick` lack `esc()` if `localStorage` is tampered; `.tabs` lacks `flex-wrap` and ARIA tab roles; `Currency` input lacks `<label for>`.

- **`CMP-B-09` My Online Shop (`pages.store`)**
  - **Layout:** `pageHead` (`+ Add a product`), `.plain`, 3 `.metric` cards, 2-column (`Products` table with `CODE` tooltip + Low stock badge & `Latest orders` table), 2-column (`Shop details` form + `Going live checklist`).
  - **Behavior/Events:** `openProductForm()`, `addDemoOrder()`, `Save` button (dead toast-only).
  - **Data Bindings:** `demoProducts` + `state.stock`, `demoOrders` + `state.orders`.
  - **Responsive (`1440` vs `390`):** **Clipped Element (`1440` & `390`):** `CODE` `<th>` reports `scrollWidth > clientWidth + 2` due to `.tip` styling; 5 controls `<40px` on mobile (`Learn more` link `17px` tall).
  - **Defects:** `Shop details` Save button is a dead no-op; `<a href="#">` used for `Learn more` action instead of `<button type="button">`.

- **`CMP-B-10` Owner's Overview (`pages.ceo`, `attentionList`)**
  - **Layout:** `pageHead` (`+ Give an instruction`), `.plain`, 4 `.metric` cards, `Needs your attention` top-6 list, 2-column (`Who has spent how much` progress bars + `Team spending report` table), 2-column (`Projects` + `Your instructions to teams`), and `Team results at a glance` 7-card grid.
  - **Behavior/Events:** `openOrderForm()`, `openProjectForm()`, `setOrderStatus()`, `exportDeptCSV()`, `goAttn()`.
  - **Data Bindings:** `attentionList()`, `profiles`, `state.projects`, `state.executiveOrders`.
  - **Responsive (`1440` vs `390`):** `Team spending report` (`459px`) scrolls in `.table-wrap` (`320px`); 24 controls `<40px` on mobile.
  - **Defects:** `projects` count mismatch with Teams KPI card (`0` here vs `1–3` baseline there).

- **`CMP-B-11` Merchant Club (`pages.club`, `openClubForm`)**
  - **Layout:** `.club-hero` (`#231F20 -> #3C3536` gradient + ring), 3 `.card` benefits, 2-column (`What members get` `৳2,500/month*` + `Who can join?`), `Your application status` card, and `Concept preview` notice.
  - **Behavior/Events:** `openClubForm()` persists `state.clubApplication` (properly restoring `#cMarket` and `#cInterest` on edit).
  - **Data Bindings:** `state.clubApplication`.
  - **Responsive (`1440` vs `390`):** Clean stack; 2 topbar buttons `<40px` on mobile.
  - **Defects:** Drops Proto A's BI Desk preview & discovery categories; decorative ring + gradient hero.

- **`CMP-B-12` & `CMP-B-13` Getting Started (`pages.activation`) & My Account (`pages.account`)**
  - **Layout:** 2-column Activation (`ring()` progress + 4 checkboxes + `I'm ready ->` & `Choices you've saved`); 2-column Account (5 disabled inputs + `These details are correct` button & saved choices/requests).
  - **Behavior/Events:** `setActivation()`, `confirmActivation()`, Account confirm button (toast-only).
  - **Data Bindings:** `state.activation`, `state.user`, `state.purchases`, `state.customRequests`.
  - **Responsive (`1440` vs `390`):** Both reachable via `#mobileNav`; checkboxes `18×18px` (`<40px`) on mobile.
  - **Defects:** Disabled Account inputs lack `<label for>` bindings; `Thank you!` exclamation slop.

- **`CMP-B-14` & `CMP-B-15` Modals (`#modalRoot`), Tour, Help, `.plain`, `.tip`, & `#toastRoot`**
  - **Layout:** `.modal-backdrop` (`z-index: 50`) + `.modal` (`660px`/`880px`); `.plain` warm callout; CSS `::after` `.tip` tooltips; `#toastRoot` (`z-index: 100`).
  - **Behavior/Events:** `Escape` key closes modal; `@media print` prints `.invoice-doc` cleanly; `dismissHelp(id)` persists dismissed tips.
  - **Data Bindings:** 16 modal views + `tourSteps` + `glossary` + `state.dismissed`.
  - **Responsive (`1440` vs `390`):** **Overlap (`390px`):** `#toastRoot` overlaps `#mobileNav`. `.li-row` (`1fr 64px 96px 34px`) squeezes description `<90px` inside mobile modal.
  - **Defects:** Missing focus trap, focus restoration, `aria-labelledby`; `Got it ✕` is `59×21px` on mobile; `#toastRoot` lacks `role="status"`/`aria-live="polite"`; `.tip::after` lacks `role="tooltip"` and Escape dismissal.

---

## 3. Design Token & Shared Shell Mapping (to `NineCube.Hub`)

Prototype B's warm-ink palette (`#231F20` + `#F59626` + `#F4F3F1`) is the stronger brand foundation compared to Prototype A's generic navy (`#15243b`), **provided we consolidate Prototype B's ~20 scattered off-white/taupe hexes and arbitrary spacing onto a strict 4px scale and 3-role neutral ramp** (per `/unslop`).

### 3.1 Color & Surface Token Mapping

| Role | Proto A Value | Proto B Value (v2) | `NineCube.Hub` Normalized Token (`tailwind.config` / CSS Vars) |
| :--- | :--- | :--- | :--- |
| Brand / Accent Primary | `#f47b35` (`--orange`) | `#F59626` (`--orange`) | `--nc-accent: #F59626` (`bg-accent-500`) — *Note: use `#231F20` ink text on `#F59626` for >=4.5:1 contrast* |
| Accent Hover / Text-on-Light | — | `#D97E0F` / `#A85F00` | `--nc-accent-hover: #D97E0F`, `--nc-accent-ink: #A85F00` (`text-accent-700`) |
| Accent Tint Surface | `#fff0e6` | `#FFF3E3` (`--orange-bg`) | `--nc-accent-subtle: #FFF3E3` (`bg-accent-50`) |
| Primary Ink / Dark Chrome | `#15243b` (`--navy`) | `#231F20` (`--ink`) | `--nc-ink-900: #231F20` (`bg-ink-900`, `text-ink-900`) |
| Secondary Text | `#536176` | `#5B5C5E` / `#55514F` (fragmented) | `--nc-ink-600: #55514F` (`text-ink-600`) |
| Muted Text (WCAG AA >=4.5:1) | `#6c7788` / `#929cac` (fails AA) | `#6B6C6E` / `#A09B96` (fails AA) | `--nc-ink-500: #6B6C6E` (`text-ink-500`; replace `#A09B96`/`#929cac` with `#6B6C6E`) |
| Page Canvas | `#f4f6f9` | `#F4F3F1` (`--bg` override) | `--nc-canvas: #F4F3F1` (`bg-surface-canvas`) |
| Card / Raised Surface | `#ffffff` | `#FFFFFF` / `#FAF9F7` | `--nc-surface: #FFFFFF`, `--nc-surface-subtle: #FAF9F7` |
| Hairline Border | `#e3e8ef` | `#E3E0DB` (`--line` override) | `--nc-border: #E3E0DB` (`border-surface-line`) |
| Semantic Positive / Negative | `#18865b` / `#c94d4d` | `#1E8A5C` (`#E6F5ED`) / `#C24444` (`#FCEBEB`) | `--nc-success: #1E8A5C` (`bg-emerald-50`), `--nc-danger: #C24444` (`bg-red-50`) |

### 3.2 Typography, Spacing, Radius & Elevation Mapping

| Category | Proto A / B Current State | `NineCube.Hub` Normalized Target |
| :--- | :--- | :--- |
| **Font Family** | Proto A: `Inter, Segoe UI`; Proto B: `DM Sans` (400–700) + `Segoe UI` | `font-sans: ['DM Sans', 'system-ui', 'sans-serif']` + `font-mono` (`tabular-nums` for all `৳` currency & counts) |
| **Type Scale & Weights** | Proto B uses 11+ ad-hoc sizes (`11.5px`–`28px`) and weights `700`–`900` | Restrict weights to `400`, `500`, `600`; strict scale: `12px` meta, `14px` body (`leading-5`), `16px` card title, `20px` section, `28px` page title, `32px` KPI figure (`tabular-nums`) |
| **Spacing Grid** | Arbitrary `11px`, `13px`, `14.5px`, `17px`, `22px`, `26px`, `58px`/`62px`/`68px` | Strict 4px grid: `p-4` (`16px`) sidebar/compact, `p-5`/`p-6` (`20–24px`) cards/page, `h-16` (`64px`) topbar, `w-60` (`240px`) sidebar, `min-h-11` (`44px`) touch targets on mobile |
| **Border Radii** | Mixed `6px`, `7px`, `8px`, `9px`, `10px`, `11px`, `12px`, `14px`, `999px` | Nested radius system: `rounded-md` (`6px` tags/status — drop `999px` pills), `rounded-lg` (`8px` buttons/inputs/nav), `rounded-xl` (`12px` cards), `rounded-2xl` (`16px` modals) |
| **Shadows & Borders** | Proto A: `0 5px 22px rgba(...)`, `0 20px 70px #0003`; Proto B: `0 1px 2px..., 0 6px 18px...` | Quiet hairline `border border-surface-line` + `shadow-xs` (`0 1px 2px rgba(35,31,32,0.05)`) for cards; `shadow-lg` (`0 8px 24px rgba(35,31,32,0.08)`) for modals |
| **Shell Architecture** | Raw DOM injection (`#main.innerHTML`) + global `window` functions | React Router + `WorkspaceLayout` (`Topbar` `64px` + `Sidebar` `240px` + `MobileBottomSheetNav` + `ToastProvider` positioned `bottom-20` on `<768px`) |
