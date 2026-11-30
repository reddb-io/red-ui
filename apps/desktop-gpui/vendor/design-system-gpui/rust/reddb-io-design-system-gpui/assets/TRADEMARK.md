# RedDB trademark policy

**RedDB™** and the RedDB marks — the name, wordmark, symbol, and any lockup of
them — are trademarks of the RedDB project. This policy says what you may do with
them without asking, and what you may not.

It is the companion to [LICENSE-assets.md](LICENSE-assets.md), which is the
instrument: a **trademark reservation**, not a Creative Commons or code licence.
Where the two differ, this policy governs.

> **A code licence is never a mark licence.** RedDB's engine ships under BSL 1.1.
> Apache-2.0 withholds trademark rights explicitly in §6; MIT and BSD withhold them
> by omission. No repository licence grants any right to these marks.

## The short version

**You may say what is true. You may not look like us.**

Writing about RedDB, comparing it, teaching it, saying your thing works with it —
all fine, no permission needed. Making something that could be mistaken *for*
RedDB, or for something RedDB endorses — not fine.

## What you may do without asking

- **Write about RedDB.** Articles, talks, courses, benchmarks, reviews, criticism.
  Use the name in running text.
- **Link to us**, and use an unaltered mark as the link.
- **State compatibility truthfully** — *"works with RedDB"*, *"built on RedDB"*,
  *"RedDB client for Go"*. The claim has to be true, and RedDB has to be the
  **object** of the sentence, not the subject.
- **Show screenshots** of RedDB, including its UI, in documentation and teaching.
- **Reproduce the marks unaltered** from [`assets/`](assets/), at any size at or
  above the minimum below, to identify RedDB.
- **Redistribute the software** under its own licence, marks intact.

## What you may not do

- **Modify a mark.** No recolouring, distorting, redrawing, re-proportioning,
  decomposing, rotating, animating, outlining, adding effects, or combining it with
  another mark. This is the one rule with no exceptions.
- **Use a mark in your own identity** — your product name, logo, company name,
  domain, app icon, social handle, or package name.
- **Imply endorsement, affiliation, sponsorship or partnership** you do not have.
  *"RedDB-powered"* is fine; *"official RedDB partner"* is not, unless you are one.
- **Make a mark the most prominent element** on your surface. If a visitor's first
  read is "this is RedDB", it is too prominent.
- **Register** the marks, confusingly similar marks, or domains containing them.
- **Use `®`.** RedDB is unregistered — see [Posture](#posture). Use `™` or nothing.
- **Fork and keep the marks.** A fork may say it is *derived from* RedDB; it may not
  carry RedDB's name or marks as its own identity.

## Naming

**`RedDB`** — always that casing. Never `reddb`, `redDB`, `RedDb`, `Red DB`.

**Never expand the acronym.** Not on a site, in docs, in a talk, anywhere.
[Red Database](https://reddatabase.ru/en/article/4/) is an existing DBMS in this
category from [Red Soft](https://www.red-soft.ru/en/main_products.html), shipping
since 2006 — writing the expansion puts a competitor's exact product name into our
own copy. Recorded as [ADR 0004](.red/adr/0004-reddb-is-atomic.md).

The file extension is **`.reddb`** ([ADR 0007](.red/adr/0007-the-file-extension-is-reddb.md)).

## Clearspace and minimum size

Both are derived from the mark's own geometry, so they scale with it and cannot be
mis-measured.

**Clearspace: 25% of the symbol's height, on all four sides.** Nothing enters it —
no type, no rule, no other logo, no edge of the page. On a lockup, measure from the
symbol, not from the wordmark.

**Minimum size:**

| Surface | Symbol | Horizontal lockup |
| --- | --- | --- |
| Screen | **16 px** | 96 px wide |
| Print | **5 mm** | 30 mm wide |

16 px is not a convention borrowed from elsewhere — the symbol was **engineered** to
it. The `R` was enlarged and its counter opened specifically so the letter survives
that size ([issue #37](https://github.com/reddb-io/brand/issues/37)); below it the
counter closes and the mark becomes a red blob.

## Which mark to use

| Ground | Use |
| --- | --- |
| Dark | `reddb-symbol-color`, `reddb-horizontal-inverse` |
| Light | `reddb-symbol-color`, `reddb-horizontal-color` |
| Single colour, dark ground | `reddb-symbol-white` |
| Single colour, light ground | `reddb-symbol-black` |
| Over a photo or busy field | `reddb-symbol-color` — never the knockout |

The **knockout** exists for one purpose: letting a controlled, flat background show
through the `R`. It is not a general-purpose variant.

### There are two marks, and only one of them is RedDB's

`reddb-endorsement` — the **`reddb.io` house mark** — is a separate mark, not a
variant of the RedDB one. It signs for the entity that publishes RedDB, `toon`,
`dit` and the rest ([ADR 0009](.red/adr/0009-reddb-io-is-a-house-of-siblings.md)).

Everything in this policy applies to it, with two additions:

- **It is never used alone.** The symbol is always locked to the word `reddb.io`.
  No symbol-only file is published, and separating the two is a modification.
- **It does not stand in for the RedDB mark, and the RedDB mark does not stand in
  for it.** Carrying the house mark does not entitle anyone to imply the RedDB
  product endorses them, and it is not a licence to use the RedDB mark.

For a **sibling product of this house**, the house mark in a footer is expected.
For **everyone else**, it is governed exactly as the RedDB mark is: reproduce it
unaltered or not at all.

### The document icon is a drawn variant, not a re-proportioned mark

`reddb-file` — the `.reddb` file-type icon — is narrower than the symbol, and that
needs saying out loud, because *re-proportioning* is on the forbidden list above.

It is **not** the symbol scaled unevenly. It is a separate drawing that holds the
cut at its true angle — 58% of the width, then down at 38/42 — inside a document's
aspect, and re-places the `R` at the same gaps and the same height the symbol uses:
16.68% left, 28.91% top, 13.91% bottom, 57.19% tall. Distorting the symbol to this
width would change both the angle and those gaps, and the angle is the mark.

Those four numbers hold **by construction, not by inspection**. Every asset in
this repository that carries the `R` draws the published symbol itself —
`assets/symbol/reddb-symbol-*.svg`, placed and scaled, never redrawn — so the
gaps and the height are the symbol's own in each of them. There is nothing to
drift between assets because there is only one set of coordinates.

An audit used to assert this by comparing every asset against every other. It
was removed after it spent days reporting divergences that were artefacts of its
own measuring rather than of the art. Generation is the stronger guarantee: a
checker can only tell you the marks disagree, while drawing them all from one
file means they cannot.

Two consequences: the variant exists so that **nobody has to make one**, and the
rule above stands unqualified. If you need the RedDB mark at a proportion no
shipped file provides, the answer is to ask, not to scale.

## Posture

**RedDB relies on common-law rights and this published policy. It is not a
registered trademark, and `™` — never `®` — is the correct symbol.**

Using `®` without a registration is an offence in several jurisdictions, and it is
exactly the mistake a badly written policy invites.

Registration is **deferred, not rejected**, for a specific reason: **Red Database has
been trading in this category since 2006**, so an application for `RedDB` in a
software class carries real examination risk — and the outcome is only learned after
paying for it. Common-law rights arise from use, and a published policy is itself
evidence of use and of policing, which strengthens any later application. This
preserves the option instead of spending it.

Three name collisions are known, and recorded in
[issue #22](https://github.com/reddb-io/brand/issues/22):

| Collision | Status |
| --- | --- |
| **Red Database** (Red Soft, since 2006) | Handled by never expanding the acronym. It is registered in Russia's Unified Register of Software under №1 — a **software registry, not a trademark register**. Their `RED DATABASE` trademark (RU, class 9, filed 2007) is **Ended**, and there is none outside Russia — searched 2026-08-03, below. |
| **`.rdb`** (Redis's own format) | Resolved — the extension is now `.reddb`. |
| **`reddb` on crates.io** (another Rust embedded database, since 2020) | **Not resolvable by brand design.** RedDB publishes as `reddb-io`. Recorded as settled fact rather than open risk. |

### If and when registration is pursued

Not legal advice — this is the mechanism. The strategy needs counsel.

**Search first, in all three registers. It is free, and it decides whether to spend
anything at all:** [INPI](https://busca.inpi.gov.br/),
[USPTO](https://tmsearch.uspto.gov/),
[EUIPO eSearch](https://euipo.europa.eu/eSearch/). Look for `RedDB`, `Red Database`
and `Red DB` in the software classes.

#### The searches, run 2026-08-03

Full report and raw results:
[`.red/researches/2026-08-03-trademark-register-search.md`](.red/researches/2026-08-03-trademark-register-search.md).
**A clearance search decays** — re-run it with `node scripts/search-registers.mjs`
before spending anything, and read `git diff` on the evidence file to see what
moved.

Run through **[TMview](https://www.tmdn.org/tmview/)**, the EUIPO/TMDN aggregator,
after the three registers refused direct access again — USPTO's search API wants a
key, WIPO's Global Brand Database is behind a CAPTCHA, INPI redirects to a session
login, and the public mirrors block automated fetches. TMview carries BR, US and
EM (EUIPO) among others, and a control query confirmed real INPI records are in it.

**`RedDB` is not registered anywhere TMview covers.**

| Query | Result |
| --- | --- |
| `reddb`, exact | **0**, all offices |
| `reddb`, contains — **BR** | **0** |
| `reddb`, contains — **EM** (EUIPO) | **0** |
| `reddb`, contains — **US** | 7, and every one is a different word: `REDDBUD`, `REDDBUG`, `REDDBLVD`, `REDDBEARS`, `REDDBOOK`, `REDDBONE SONYA`, `CANDY REDDBONE` |
| `red db`, exact | 1 — `POLYTRED dB`, DE, class 27, expired 1973 |

**The nearest live mark in the two classes that matter** is `Reddbox` (UK, Spero
Ltd, classes 9 and 42, registered 2019). A different word, one jurisdiction.

**The incumbent's own mark has lapsed.** Red Soft's `RED DATABASE` (RU, filed
2007-04-13) is **class 9 only, status Ended**, and never left Russia. A separate
`red database Security` (EUIPO, classes 9/35/38/42, filed 2007) belongs to
Red-Database-Security GmbH, an unrelated German firm, and is **Expired**.

**`RDB` is crowded, and that is the one crowded string.** 323 exact matches,
including live registrations in classes 9 and 42 at EUIPO, Spain, Austria and a
2025 US filing. It is a second, independent reason the extension move in
[ADR 0007](.red/adr/0007-the-file-extension-is-reddb.md) was right — that decision
was about Redis's file format and did not look at the register at all.

#### What this changes, and what it does not

It **lowers the risk this policy priced.** The posture above defers registration
partly because Red Database has traded in this category since 2006, making
examination a real gamble. On the register, their mark is lapsed, was never in
class 42, and never extended beyond Russia. Filing is now a plain cost decision
rather than a bet.

It is **a clearance search, not a legal opinion, and not freedom to operate.**
Registers lag filings by months; common-law and unregistered rights never appear
in them; similarity is judged by an examiner, not by string matching. TMview is an
aggregator whose per-office currency varies, and it is not the register of record.
**Before any money is spent, a search of the register of record — by counsel — is
still the first step.**

**The classes are two, and both are needed:** **9** (software) and **42** (software
development / SaaS). Either alone leaves half the product uncovered.

| | Brazil — INPI | United States — USPTO |
| --- | --- | --- |
| Fee | R$ 440/class reduced (MEI/ME/EPP/individual), R$ 880 standard | **US$ 350/class** |
| Extra class, same filing | ~R$ 475 | per class |
| Surcharges | opposition R$ 520 | +US$ 200/class for descriptions outside the ID Manual |
| Attorney | not required | **required for foreign applicants** — a US-licensed attorney must be named |
| Term | 10 years, renewable | 10 years, renewable |
| Timeline | ~12–24 months | ~8–18 months |

Brazil is the cheap home filing and can be done directly. The US has **no self-serve
path for a foreign applicant**. The **Madrid Protocol** (WIPO) extends a home filing
to further jurisdictions without repeating each one.

## Enforcement, in proportion

The point of this policy is that people can use the marks correctly without asking.
Most misuse is a mistake, and the first response is a note, not a letter.

## Questions, and permission beyond this policy

Anything this policy does not permit needs a conversation — open an issue on
[`reddb-io/brand`](https://github.com/reddb-io/brand/issues).

## Changes

This policy may change. The version that governs is the one in `main` at the time of
use.
