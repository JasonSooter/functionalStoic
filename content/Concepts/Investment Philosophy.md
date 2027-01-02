---
publish: true
aliases: Investment Philosphy
title: Investment Philosophy
created: 2026-11-12T16:12:43.000Z
modified: 2027-01-02T15:16:01.000Z
published: 2027-01-02T15:16:01.000Z
tags:
  - source/ai/claude
  - finance
  - investing
date created: 2026-11-12T17:12:43+01:00
date modified: 2027-01-02T16:20:00+01:00
---

# Investment Philosophy

> [!summary] The short version
> Stay globally diversified and boring, but stop letting market-cap weighting pile ever more of the portfolio into the most expensive market on earth. **VT remains the core.** Around it, the portfolio now tilts **away from US stocks and toward cheap international value**, phased in gradually so that being early (again) is survivable. **One mix, in every account.**

## Changelog

- **2027-01-02: GMO November 2026 reviewed; no change.** US Large is still negative (−6.1% a year after inflation in GMO's normal-rate case, −3.1% with low rates), so the revisit trigger isn't hit. International deep value is less cheap than in September (+4.0% → +2.8%) but still well above international large (−0.9%) and US large. Emerging value (+5.9%) and Japan small value (+5.8%) are now GMO's top equity forecasts; this portfolio holds emerging markets only through VT and VXUS. That's a watch item, not a change. January rebalance: every fund in the 401k and Roth IRA was within the ±2-point band, so no trades.

- **2026-12-04: taxable drifts to target slowly.** Counting the long-held VT position, the taxable account is about 77% VT. Rather than sell VT (taxed) or over-tilt the 401k to compensate, all new taxable money goes to VXUS, VDV and AVDV in proportion to their gaps, and the account reaches 50/35/7.5/7.5 over years.

- **2026-12-03: no selling in taxable, ever.** The taxable account is rebalanced only by buying with new money (stock sales, income); it never sells to rebalance. The 401k still sells and buys back to target each January.

- **2026-12-03: one mix in every account.** The taxable account now targets the same 50 VT / 35 VXUS / 7.5 VDV / 7.5 AVDV as the 401k, funded by stock sale proceeds and the existing VT stake. The long-term goal is the same allocation across all investments, accepting two extra funds on the tax returns as the price of one consistent portfolio.

- **2026-11-12: international/value tilt.** Prompted by [[#The Grantham thesis|Jeremy Grantham's "Don't own US stocks"]] (Diary of a CEO, June 2026) and GMO's 7-year forecasts. The 401k moves from 100% VT to 50 VT / 35 VXUS / 7.5 VDV / 7.5 AVDV in three steps; taxable new money goes to VXUS. Step 1 was executed on Nov. 12.
  - Dropped the earlier plan of an 80/20 VT/VBR (US small-cap value) split in the taxable account; VBR was never bought. GMO's forecasts favor _international_ value over US value, and the value tilt now lives in the 401k, where it costs nothing in tax.

- **2026-02: VTSAX → VT.** Migrated from the total US market to the total world market. I think this was the post that originally prompted it: [JL goes international and to ETFs, oh my!](https://jlcollinsnh.com/2026/02/08/jl-goes-international-and-to-etfs-oh-my/)

## Core Position

```mermaid
flowchart TD
    A[Global equities<br/>100% stocks, no bonds] --> B[Cash buffer<br/>replaces bonds' role]
    A --> M[One target mix<br/>in every account]
    M --> D1[50% VT · global core]
    M --> D2[35% VXUS · ex-US broad]
    M --> D3[7.5% VDV · ex-US value]
    M --> D4[7.5% AVDV · ex-US small-cap value]
    M --> ACC[401k Traditional · 401k Roth · Taxable]
```

### Target Mix (Every Account)

| Fund | What it is | Target | Expense ratio |
|---|---|---|---|
| **VT** | Vanguard Total World: the global core, ~60% US | 50% | ~0.06% |
| **VXUS** | Vanguard Total International: the world minus the US | 35% | 0.05% |
| **VDV** | Vanguard Developed Markets ex-US Value (launched Apr 2026) | 7.5% | 0.08% |
| **AVDV** | Avantis International Small Cap Value | 7.5% | 0.36% |

```mermaid
pie showData
    title Target allocation, every account (%)
    "VT" : 50
    "VXUS" : 35
    "VDV" : 7.5
    "AVDV" : 7.5
```

**Why the same mix everywhere:** one portfolio to reason about, one set of targets, one rebalance checklist. Each account (401k Traditional, 401k Roth, Roth IRA, taxable) holds the same mix and is rebalanced on its own. At target, each account is about 31% US. **The whole portfolio isn't there yet:** in Jan 2027 it was about 41% US, because the taxable account is still about 83% VT (about 51% US) and the hold-only HSA is almost all VT. The gap closes only as new money reaches the taxable account.

### 401k (Traditional and Roth)

Trades inside it are tax-free in the US and, under the US–Germany treaty, German tax is deferred until withdrawal. That makes it the cheapest place to rebalance, so this is where any larger corrections happen.

### Taxable Account

- **Same target mix as the 401k** (from Dec 2026), funded with stock sale proceeds. Bought at a US broker and transferred in, since EU retail rules restrict buying US-domiciled ETFs directly.
- **Never sell to rebalance; only buy.** Selling here triggers German capital-gains tax (Abgeltungsteuer), so drift is corrected entirely by directing new money (ongoing stock sales and income) to whatever is underweight. Each deposit is split across the underweight funds in proportion to how far each is below target.
- **It starts far from target, and that's accepted.** The taxable money is mostly a long-held VT position, so in Dec 2026 it sat at roughly 77% VT, and after the former US account was merged in (Dec 2026) it sits at about 83%. Reaching 50% by buying alone needs a few hundred thousand dollars of new money, which means years, not months. I chose that over selling VT and paying the tax, or over-tilting the 401k to compensate. VT is the core, not a mistake, so being overweight in it is the cheapest kind of drift to live with.
- **The cost I'm accepting:** four funds instead of one means three more lines on both the US and German tax returns. One consistent portfolio is worth it.

## The Funds and Their Roles

Each fund has to earn its place. This section records the job each one does, why it's this fund and not a near-substitute, and what would make me reconsider it.

```mermaid
flowchart TD
    P[Portfolio] --> CORE[Core: own the world<br/>VT]
    P --> TILT[Tilt: away from US expense]
    TILT --> BROAD[Broad ex-US<br/>VXUS]
    TILT --> VAL[Cheap ex-US]
    VAL --> LV[Large/mid value<br/>VDV]
    VAL --> SV[Small value<br/>AVDV]
```

### VT: the core

**Vanguard Total World Stock ETF** tracks the FTSE Global All Cap Index: large, mid and small companies in developed and emerging markets, each weighted by size. Owning it is the closest thing to owning every listed company on earth in proportion. That makes it the baseline every other choice here is measured against.

**Resources:** [Vanguard fund page](https://investor.vanguard.com/etf/profile/VT) · [Fact sheet (PDF)](https://fund-docs.vanguard.com/F3141.pdf)

| Key facts | |
|---|---|
| Index | FTSE Global All Cap |
| Expense ratio | 0.06% |
| Holdings | ~10,000 stocks |
| Launched | June 2008 |
| US share | ~60% (approx.) |
| Top holdings | NVIDIA, Apple, Microsoft (~4% each) |
| Where I hold it | 50% of every account |

```mermaid
xychart-beta
    title "VT calendar-year total return (%)"
    x-axis ["2022", "2023", "2024", "2025", "2026 YTD"]
    y-axis "Return %" -20 --> 55
    bar [-18.0, 22.0, 17.5, 22.3, 11.2]
```

- **Role:** the anchor, and the hedge against my own thesis. If Grantham is early or wrong, as he was in 2023–24, VT keeps me in whatever is winning without my having to call it. It's Buffett's "never bet against America", held at a reduced weight.
- **Why not something else:** VTSAX or VTI would be all US, the opposite of the thesis. Building the same thing from separate US and ex-US funds would mean more holdings for nothing.
- **Reconsider if:** never as the core. Its _weight_ is the lever, and that's set by the allocation, not by the fund.

### VXUS: the "not US" half of the thesis

**Vanguard Total International Stock ETF** is VT with the US removed. It tracks the FTSE Global All Cap ex US Index: every size of company in developed and emerging markets outside America, weighted by size. Its valuation gap with the US is the whole argument. Its price-to-earnings ratio is around 16, compared with roughly 22 for VT and the mid-20s for the US market on its own.

**Resources:** [Vanguard fund page](https://investor.vanguard.com/etf/profile/VXUS) · [Fact sheet (PDF)](https://workplace.vanguard.com/iippdf/pdfs/FS3369R.pdf)

| Key facts | |
|---|---|
| Index | FTSE Global All Cap ex US |
| Expense ratio | 0.05% |
| Holdings | ~8,900 stocks |
| Launched | January 2011 |
| Valuation | P/E 16.1x, P/B 2.2x (Sep 2026) |
| Top holdings | TSMC 3.9%, Samsung 1.6%, ASML 1.3%, SK Hynix 1.1% |
| Where I hold it | 35% of every account |

```mermaid
xychart-beta
    title "VXUS (bars) vs VT (line), calendar-year return (%)"
    x-axis ["2022", "2023", "2024", "2025", "2026 YTD"]
    y-axis "Return %" -20 --> 55
    bar [-16.1, 15.9, 5.5, 33.8, 9.8]
    line [-18.0, 22.0, 17.5, 22.3, 11.2]
```

- **Role:** the cheapest, broadest way to lower the US share, and the main destination for the shift.
- **What it isn't:** a hedge against a fall. It moved with VT about 92% of the time over the last 5 years and fell about as far in 2022. Its case is starting from cheaper prices, not falling less. Its largest holdings are the non-US AI supply chain, so an AI unwind would hit it too, just less.
- **Why not something else:** VEA + VWO would split the same exposure into two funds. UCITS equivalents are PFICs for a US taxpayer.
- **Reconsider if:** the ex-US valuation discount closes, or GMO's international forecasts turn worse than its US ones.

### VDV: the "cheap" half, large and mid caps

**Vanguard Developed Markets ex-US Value Index ETF** launched in April 2026. It tracks the S\&P Developed Ex-U.S. LargeMidCap Value Index: the value-classified large and mid caps of developed countries outside the US, including Canada, Japan, Europe, Australia and Korea. It's dominated by banks, energy, materials and old-economy giants. Think Samsung, Nestlé, Shell, BHP and HSBC rather than chipmakers and software.

**Resources:** [Vanguard fund page](https://investor.vanguard.com/etf/profile/VDV) · [Fact sheet (PDF)](https://fund-docs.vanguard.com/FV070.pdf)

| Key facts | |
|---|---|
| Index | S\&P Developed Ex-U.S. LargeMidCap Value |
| Expense ratio | 0.08% (cheapest in its category) |
| Holdings | ~790 stocks |
| Launched | April 2026 |
| Valuation | P/E 16.7x, P/B 1.8x (Jun 2026) |
| Top holdings | Samsung 3.2%, Nestlé 2.0%, Shell 1.7%, BHP 1.6%, HSBC 1.5% |
| Fund size | ~\$30M; very small and thinly traded |
| Where I hold it | 7.5% of every account |

```mermaid
xychart-beta
    title "VDV stand-in EFV (bars) vs VT (line), calendar-year return (%)"
    x-axis ["2022", "2023", "2024", "2025", "2026 YTD"]
    y-axis "Return %" -20 --> 55
    bar [-5.1, 18.8, 3.8, 43.5, 14.6]
    line [-18.0, 22.0, 17.5, 22.3, 11.2]
```

_VDV is too new to have a track record. The bars show the iShares MSCI EAFE Value ETF (EFV), a similar but not identical index; it excludes Canada._

- **Role:** brings the _value_ part of Grantham's thesis at near-index cost. In GMO's forecasts, broad international is roughly flat after inflation; the expected return is in the cheap part.
- **Why not something else:** EFV and similar funds cost more, and VDV keeps the core in one fund family.
- **Watch:** it's tiny (about \$30M) and thinly traded, so always use limit orders. If it fails to attract assets, Vanguard could close it. Small new funds sometimes get shut down, and a closure would force a sale. That costs nothing in tax inside the 401k, but in the taxable account it would be a taxable sale.
- **Reconsider if:** the value discount closes, the fund stays tiny or tracks its index poorly, or a merger or closure is announced.

### AVDV: the deepest value, small caps

**Avantis International Small Cap Value ETF** is actively managed but rules-based. Avantis was founded by former Dimensional Fund Advisors people. The fund doesn't track an index. It holds developed ex-US small caps that are both cheap (low price relative to book value) _and_ highly profitable, keeping index-like breadth and low turnover. The profitability screen is what separates it from a plain "cheap small stocks" fund, because it avoids companies that are cheap because they're dying.

**Resources:** [Avantis fund page](https://www.avantisinvestors.com/avantis-investments/en-us/avantis-international-small-cap-value-etf/) · [Full holdings](https://www.avantisinvestors.com/avantis-investments/en-us/total-holdings/120/?type=etf)

| Key facts | |
|---|---|
| Index | None (rules-based active) |
| Expense ratio | 0.36% (the most expensive here) |
| Holdings | ~1,400 stocks, none above ~1% |
| Launched | September 2019 |
| Fund size | ~\$14.7B |
| Screens | Small cap + low valuation + high profitability |
| Where I hold it | 7.5% of every account |

```mermaid
xychart-beta
    title "AVDV (bars) vs VT (line), calendar-year return (%)"
    x-axis ["2022", "2023", "2024", "2025", "2026 YTD"]
    y-axis "Return %" -20 --> 55
    bar [-11.5, 16.9, 9.2, 50.0, 13.4]
    line [-18.0, 22.0, 17.5, 22.3, 11.2]
```

- **Role:** the most concentrated form of the thesis. Small, cheap and profitable is where the historical size-and-value premium has sat, and it's closest to GMO's "deep value" (the cheapest 20% of the market). 14.1% a year over the last 5 years, against VT's 9.9%.
- **Why I kept it over cheaper options (Nov 2026):**
  - _VSS_ (Vanguard ex-US small cap, 0.06%) drops the value and profitability screens and mostly duplicates what VXUS already holds. It returned about 30% in 2025 against AVDV's 50%.
  - _Putting the full 15% in VDV_ would keep a value tilt but lose the small-cap part.
  - The fee gap on this slice is roughly $100 a year per $35k invested. One good year for value, or one bad year in which it holds up better than VT, covers that.
- **Reconsider if:** the value premium disappears for an extended period, it drifts away from its own rules, or a cheaper fund with the same value-and-profitability screen appears.

### How they fit together

| Fund | Job | Target weight | Fee | Thesis exposure |
|---|---|---|---|---|
| VT | Core and hedge against being wrong | 50% | ~0.06% | Neutral |
| VXUS | Lower the US share cheaply | 35% | 0.05% | "Not US" |
| VDV | Value at index cost | 7.5% | 0.08% | "Cheap" (large/mid) |
| AVDV | Deep value, small caps | 7.5% | 0.36% | "Cheap" (deepest) |

**Weighted fee:** about 0.08% a year, roughly what VT alone costs. The tilt adds almost nothing in fees.

## How Exposure Shifts

The 401k transition was planned in three steps: one third on Nov 12, one third a month later, one third with the January rebalance. In practice, steps 2 and 3 were done together on Dec 4, 2026, when the 401k and the Roth IRA were rebalanced to the full target mix. Phasing still limited the regret window to about three weeks.

```mermaid
timeline
    title 401k transition: 100% VT → 50/35/7.5/7.5
    Nov 12 2026 : Step 1 : US share ~62% → ~52%
    Dec 4 2026 : Steps 2 + 3 together : 401k and Roth IRA at target : US share → ~31%
    Jan 2027 : Annual rebalance : all funds within ±2 points : no trades
```

```mermaid
xychart-beta
    title "Approx. US share of the 401k (%)"
    x-axis ["Before", "After step 1", "After steps 2 + 3"]
    y-axis "US stocks %" 0 --> 70
    bar [62, 52, 31]
```

_US share assumes VT is ~62% US (approximate)._

## The Grantham Thesis

Jeremy Grantham (GMO co-founder) told The Diary of a CEO in June 2026 to own no US stocks, calling the AI boom the largest bubble in US history with room for a ~70% fall. His alternative is broad world-ex-US or emerging-market index funds ([IBTimes](https://www.ibtimes.co.uk/jeremy-grantham-us-stock-market-bubble-warning-1805599)). His own family money is mostly in international developed-market value, plus emerging markets ([Barron's](https://www.itiger.com/hans/news/2595725599)).

The engine is GMO's **7-year asset-class forecasts**, which assume valuations and profit margins drift back toward normal. GMO publishes two cases: a **normal** interest-rate environment (its base case) and a **low**-rate one. As of Nov 30, 2026, in real terms (after inflation) per year ([GMO, Nov 2026](https://www.gmo.com/contentassets/65d39cdc3f6c4685b7878be5633bed5b/gmo-7-year-asset-class-forecastnov26.pdf)):

```mermaid
xychart-beta
    title "GMO 7-yr real return forecast, Nov 2026 (%/yr): normal (bars), low-rate (line)"
    x-axis ["US Large", "US Small", "US Deep Val", "Intl Large", "Intl Small", "Intl Deep Val", "Japan Sm Val", "Emerging", "EM Value"]
    y-axis "Real return %/yr" -8 --> 8
    bar [-6.1, -4.6, -1.1, -0.9, 1.3, 2.8, 5.8, 3.3, 5.9]
    line [-3.1, -1.7, 0.8, 1.5, 3.7, 4.2, 7.4, 4.8, 6.8]
```

| Real return %/yr (normal case) | Sep 2026 | Nov 2026 | Nov, low-rate |
|---|---|---|---|
| US Large | −7.3 | −6.1 | −3.1 |
| US Deep Value | +1.0 | −1.1 | +0.8 |
| Intl Large | −0.9 | −0.9 | +1.5 |
| Intl Deep Value | +4.0 | +2.8 | +4.2 |
| Japan Small Value | +5.4 | +5.8 | +7.4 |
| Emerging | +0.2 | +3.3 | +4.8 |
| Emerging Value | +4.2 | +5.9 | +6.8 |

_For comparison, GMO's bond forecasts in Nov 2026 were US Bonds +3.0, inflation-linked +3.3 and cash +1.7._ The PDF gives the numbers without labels; they map onto the chart's 13 categories in order, normal case first. ([Sep 2026 PDF](https://www.gmo.com/globalassets/articles/gmo-7-year-asset-class-forecast/2026/gmo-7-year-asset-class-forecastsep26.pdf))

**How I read the Nov 2026 update:** US Large is still deeply negative in both cases, so nothing here triggers a revisit. International deep value has become less cheap (+4.0 → +2.8), which is what a value rally looks like from the inside, but it's still far ahead of international large and US stocks. The big movers are emerging markets and emerging value, which this portfolio holds only inside VT and VXUS (no dedicated fund). That's a watch item. It's also part of the open Munger question below: either own the value thesis meaningfully or don't.

**Two things that shaped the allocation:**

1. **"International" isn't the whole thesis; "cheap international" is.** In GMO's numbers, broad international (what VXUS holds) is roughly flat after inflation. The +4–5% is in _value_. VXUS gives the "not US" half; VDV and AVDV supply the "cheap" half.
2. **Grantham is reliably early.** He was right about 2000 but two years early, and clients left. He was right in 2009. His own view is that his best timing calls were mostly luck. So the thesis is a _tilt with VT kept as the core_, not a zero-US bet.

## Looking Back: the Last 5 Years

\$100 invested Nov 2021, dividends reinvested, rebalanced each January (weekly price data; EFV stands in for VDV, which only launched in 2026):

```mermaid
xychart-beta
    title "Growth of $100 (Nov 2021 → Nov 2026)"
    x-axis ["Nov 21", "End 22", "End 23", "End 24", "End 25", "Nov 26"]
    y-axis "Value ($)" 70 --> 170
    line [100, 82.0, 100.1, 117.5, 143.7, 159.9]
    line [100, 83.3, 96.5, 101.8, 136.2, 149.5]
    line [100, 82.6, 98.3, 109.6, 140.3, 155.1]
    line [100, 84.0, 100.2, 111.8, 145.3, 161.6]
```

| Lines (top chart order) | End value | Per year | Volatility | Worst drop |
|---|---|---|---|---|
| 1 · 100% VT | $159.9 | 9.9% | 15.6% | −25.7% |
| 2 · 100% VXUS | $149.5 | 8.4% | 15.8% | −27.7% |
| 3 · 50/50 VT/VXUS | $155.1 | 9.2% | 15.4% | −26.7% |
| 4 · **Target mix** (50/35/7.5/7.5) | **$161.6\*\* | **10.1%** | **15.3%** | −25.9% |

**Each fund on its own** (5-year return per year): VDV stand-in 14.3% · AVDV 14.1% · VT 9.9% · VXUS 8.4%.

| Calendar year | VT | VXUS | VDV (EFV) | AVDV |
|---|---|---|---|---|
| 2022 | −18.0% | −16.1% | −5.1% | −11.5% |
| 2023 | +22.0% | +15.9% | +18.8% | +16.9% |
| 2024 | +17.5% | +5.5% | +3.8% | +9.2% |
| 2025 | +22.3% | +33.8% | +43.5% | +50.0% |

### Why the Mix Works

- **The value funds outperformed.** Both returned about 14% a year against VT's 9.9%, and AVDV gained 50% in 2025. Only 15% of the portfolio in value was enough to more than make up for VXUS lagging VT.
- **Value cushioned the 2022 drop.** The VDV stand-in fell only 5% and AVDV 11.5%, while VT fell 18%. Value behaves differently from VT, whereas VXUS mostly moves with it (92% correlation).
- **2024 was the cost of being early.** US mega-caps ran and VXUS lagged VT by 12 points that year. VXUS alone isn't a hedge; its case is cheaper starting prices, not a softer fall.
- **It's the only mix that doesn't lose either way.** In the backtest it beat 100% VT, 100% VXUS and 50/50, with the lowest volatility. In the [[#Looking forward the next 5 years|forward scenarios]] it comes out ahead in all three: about 15% above 100% VT if GMO is right, level with VT if the last 5 years repeat. That's what a hedge should do.

## Looking Forward: the Next 5 Years

Per \$100 today, three scenarios. GMO's after-inflation forecasts are converted to dollar returns with an assumed 2.5% inflation; "last 5 years repeat" replays each fund's own history.

```mermaid
xychart-beta
    title "Projected value of $100 in 5 years"
    x-axis ["GMO base", "GMO low-rate", "Last 5 yrs repeat"]
    y-axis "Value ($)" 0 --> 170
    bar [90.4, 103.5, 160.1]
    bar [100.7, 113.5, 155.0]
    bar [103.5, 116.0, 161.7]
```

| Bars (left → right in each group) | GMO base | GMO low-rate | Last 5 yrs repeat |
|---|---|---|---|
| 100% VT | $90 | $104 | $160 |
| 50/50 VT/VXUS | $101 | $114 | $155 |
| **Target mix** | **$104** | **$116** | **\$162** |

**Why this allocation and not something bolder:** it's the only option that **doesn't lose in any scenario**. If GMO is right, it beats 100% VT by about 15%. If the last 5 years repeat, it matches VT. A 50/50 VT/VXUS split does better than VT only if GMO is right. Going to zero US would gain more if GMO is right and lose more if not.

_Caveat:_ GMO's US forecasts have been too bearish for most of the last 15 years. These are projections from assumptions, not predictions.

## Other Opinions Considered

Grantham is one voice. Before committing, I checked the tilt against the two investors whose temperament I trust most: Warren Buffett and Charlie Munger. All three look at the same expensive US market. They disagree about what to do with that information.

### Comparison with Buffett & Munger

| | Grantham | Buffett | Munger |
|---|---|---|---|
| **Unit of analysis** | Asset classes and regions (GMO's 7-year forecasts) | Individual businesses he understands | A handful of excellent businesses |
| **Valuation** | Cheapness, deep value | Price matters; never overpay | Quality first: "a wonderful company at a fair price" |
| **Macro and timing** | Calls bubbles and reallocates | Won't predict; cash builds up when nothing is cheap | Dismissed macro forecasting entirely |
| **The US** | "Don't own US stocks" | "Never bet against America" | Went abroad when it was cheaper (China) |
| **Diversification** | Broad, by asset class | Concentrated for himself; S\&P 500 index fund for everyone else | Extreme concentration |
| **Crypto** | "Unnecessary nonsense" | Dismissive | "Rat poison" |

**Where they agreed historically.** Both Grantham and Buffett called the late-1990s tech bubble and looked wrong for about two years before 2000 proved them right. Both turned buyers near the 2008–09 bottom: Buffett with "Buy American. I Am." (October 2008) and Grantham with "Reinvesting When Terrified" (March 2009). Munger said the 2021 market was crazier than the dot-com era, the same call as Grantham's superbubble warnings. _(From memory, not freshly sourced.)_

**Where things stand in 2026:**

- **Buffett is just as worried about valuations.** He's chairman now; Greg Abel became CEO in January 2026. Buffett has said investors have never been in a more "gambling mood". Berkshire sold more stock than it bought for 14 straight quarters and held a record ~\$397B in cash in Q1 2026 ([WebProNews](https://www.webpronews.com/berkshires-400-billion-cash-fortress-signals-buffetts-enduring-market-skepticism)).
- **Berkshire's biggest new conviction is international value, which is Grantham's playbook.** It owns over 10% of each of Japan's five big trading houses, and Abel called them comparable in importance to Berkshire's major US holdings ([Jiji/Adnkronos](https://english.adnkronos.com/2026/03/01/berkshire-stakes-in-3-japanese-trading-houses-exceed-10-pct/)).
- **But Berkshire is buying again, including AI.** Under Abel it became a net buyer in Q2 2026 ([Motley Fool](https://www.webull.com/news/15430522333668352)), including large Alphabet purchases ([Motley Fool](https://www.fool.com/investing/2026/06/08/warren-buffett-2026-pullback-wasnt-big-berkshire/)). That's the opposite of Grantham's "sell US tech".
- **Munger died in November 2023**, so there's no 2026 view. His late bets, BYD and Alibaba, were the same instinct as Grantham's: own the cheap market, not the familiar one.

**An overlap worth noting:** Grantham's fallback, "if you must own US stocks, own quality", is pure Munger. They disagree about _when_ quality is worth paying for, not _whether_ it matters.

### What I Took From Each

```mermaid
flowchart LR
    G[Grantham<br/>valuation, international value] --> T[International value tilt<br/>VXUS + VDV + AVDV]
    B[Buffett<br/>never bet against America] --> C[VT stays the core<br/>~31% US kept]
    B --> K[Cash buffer<br/>patience over forced action]
    M[Munger<br/>sit on your hands, quality] --> R[Annual rebalance only<br/>no tinkering]
    BK[Berkshire in Japan] -.confirms.-> T
```

- **From Grantham:** the direction of the tilt and the reason for it: international value is where the cheapness is.
- **From Buffett:** don't go to zero US. VT stays the core, so the portfolio still holds roughly 30% US.
- **From Munger:** leave it alone. One rebalance a year, no reacting to headlines. Also his likely criticism: a 7.5% slice here and a 7.5% slice there can be false precision, so either own the value thesis meaningfully or don't own it. _That one is still open; see [[questions#Money & Investing|Questions]]._

_My speculation about how each would react to this portfolio:_ Buffett would call the tilt unnecessary but approve of the discipline about price. Grantham would say 31% US is still too much. Munger would ask why the value slice is so small if I believe in it.

## Principles

1. **Don't panic sell.** Cash reserves exist to weather storms. Equities don't get touched during drawdowns.
2. **One mix, everywhere.** Every account holds the same four funds at the same targets. That costs two extra lines on the US and German tax returns for the taxable account; one consistent portfolio is worth it.
3. **Never sell in taxable accounts to change or rebalance the mix.** Only buy, directing new money to whatever is underweight. No realized gains, no German tax.
4. **Factor tilts over stock picking.** Value and small-cap value are evidence-based bets on compensated risk, not speculation on companies.
5. **Phase in significant changes.** Three steps over two months, not one day. It limits regret if the timing is wrong.
6. **Rebalance once a year, with bands.** Every January, skip any fund within ±2 points of target. In the 401k, sell and buy back to target (tax-free); in the taxable account, never sell, buy only.
7. **Simplicity is a feature.** Complexity is the enemy of follow-through. Every fund has to earn its place.

## Tax Considerations (US Expat in Germany)

The dual-tax situation creates a fundamental tension:

| | US Tax | German Tax |
|---|---|---|
| **US-domiciled ETFs (VT, VXUS, VDV, AVDV)** | Clean | Punitive (opaque fund treatment under InvStG 2018) |
| **UCITS ETFs (e.g., VWCE)** | Punitive (PFIC reporting) | Favorable (30% Teilfreistellung on equity ETFs) |

Current approach: hold US-domiciled ETFs in the taxable account, using MiFID II professional client status to access them from the EU. Accept the German opaque-fund treatment as the lesser evil compared to PFIC reporting on the US side.

**401k:** treaty-deferred in Germany until withdrawal, so trading inside it creates no German taxable event. **Open question for the Steuerberater:** does Germany honor the Roth's tax-free withdrawals? If yes, consider _asset location_: put the highest-expected-return value funds in the Roth, with VT and VXUS in the traditional account.

This should be revisited with a qualified cross-border tax advisor now that German tax residency is established.

## What This Portfolio Is Not

- **Not a bond portfolio.** 100% equities, by design. The cash buffer serves the volatility-dampening role.
- **Not a stock-picking portfolio.** No individual equities. Factor exposure through index funds only.
- **Not a market-timing bet.** The tilt is a valuation-based allocation held for years and phased in, not a call on when the drop comes.
- **Not optimized for either tax jurisdiction.** It's optimized for the intersection of both, which means accepting suboptimal treatment somewhere.
- **Not static.** Revisit if valuations normalize (e.g., GMO's US forecasts turn positive) or the tax picture changes.

## “Don't Just Do Something, Stand There”

> [!quote] Don't just do something, stand there.
> —Jack Bogle (Vanguard) - Mentioned in a [post by JL Collins](https://jlcollinsnh.com/2025/05/12/the-one-thing-that-will-determine-whether-the-market-makes-you-wealthy-or-leaves-you-bleeding-on-the-side-of-the-road/)

**Bogle's own words** ([AARP Interview, 2017](https://www.aarp.org/money/retirement/financial-advice-jack-bogle/)):

> [!quote] You've heard the phrase "Don't just stand there, do something"? For investors, by far the better advice is "Don't do something, just stand there"

**The inversion is older than Bogle:** Quote Investigator traces it to a 1945 Leonard Lyons column crediting the actor-producer Martin Gabel, and it's the White Rabbit's line in Disney's _Alice in Wonderland_ (1951) ([Quote Investigator](https://quoteinvestigator.com/2014/03/22/stand-there/)). So: Bogle's use, not Bogle's coinage.

Collins's point around it: corrections and crashes are normal; **your behaviour during the drop, NOT THE DROP, decides the outcome**; nobody times the market (he quotes Bogle again: _"I don't even know anybody who knows anybody who has done it successfully and consistently"_). It's Principle 1 above ("Don't panic sell") in six words.

**Beyond investing, in your words,** _"It also applies to the general stance I take on many personal decisions. For example, whether to purchase a new house."_

**And it's the tension with the :** a tilt _is_ doing something. The guardrails (VT stays the core, phase-in, annual bands, no taxable selling) are what keep it a considered allocation change and not market timing in disguise.

---
