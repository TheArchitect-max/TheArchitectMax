# Public portfolio coverage · 27 December 2026

[Project index](https://thearchitect-max.github.io/TheArchitectMax/en/index.html) · [Tested revision](https://github.com/TheArchitect-max/TheArchitectMax/commit/e270b8339b468ef2e9925250007d1199eeadf151)

The public catalogue contains **175 project profiles**. The review covered the 172 earlier entries plus Odette, Paige and Portia. Each profile has an illustration, an interactive example, a factsheet and an editorial interview. The checks concern publication and browser behaviour. They do not establish technical readiness of the underlying projects or validate a count of unpublished work.

| Coverage | Result |
| --- | ---: |
| Project IDs shared across the six language editions | 175 |
| Distinct, decodable project illustrations | 175 |
| Public page URLs returning HTTP 200 on verification | 4,200 |
| Supporting resource URLs returning HTTP 200 | 232 |
| Touch viewport, 390 × 844 CSS pixels | 4,200 |
| Desktop viewport, 1,440 × 1,000 CSS pixels | 4,200 |
| Interactive examples exercised in each language and layout | 2,100 |
| Choice outcomes observed | 4,200 |
| Resets to the starting state | 2,100 |
| Interview views with question and answer checks | 2,100 |

The earlier 172 profiles account for 4,128 URLs and 8,256 browser views. Odette, Paige and Portia account for another 72 URLs and 144 browser views. Each language contributes 700 pages. The interview check resolved 70,596 question targets across both viewports and all editions, including collapsed sections. Each edition contains 3,883 main question blocks and 2,000 archived blocks.

## How to inspect the results

[Page checks](pages.csv) records a row for each project, language and section. Append its path to `https://thearchitect-max.github.io/TheArchitectMax/` to open the tested URL. [Resource checks](resources.csv) lists the shared resources, including the versioned translation files and all project illustrations. File identifiers are Git blob IDs of the served bytes. A repeated HTML identifier across languages is expected.

English and Dutch each use 700 HTML documents. German, French, Spanish and Italian reuse the English document with a language query and translated resources. The review requested all 4,200 public URLs and compared the responses against the tested revision. Chromium rendered the downloaded public documents and resources from a local HTTP cache, retaining each path and language query. This kept repeated rendering independent of request throttling. Additional direct visits followed the four tabs in each language at both widths, covering 48 views on the public origin.

The browser checks used Playwright with Chromium 131, JavaScript enabled, reduced motion and touch emulation for the mobile viewport. They checked the selected language, project ID, active tab, destinations of the four project tabs and horizontal page overflow. The results describe these browser settings. Physical phones, browser engines other than Chromium and professional linguistic review were outside this check.

## Content checks

* **Profiles.** Each illustration decoded, matched its project filename and was visually reviewed against the black and gold art direction. The six editions refer to the same artwork for a given project.
* **Examples.** Both options were activated by touch or mouse. The tests compared their labels and results with the selected edition, checked panel visibility and expanded states, and reset the example. There are 77 comparisons, 53 choices, 43 time comparisons, one postal example and one listening example. Audio quality was outside scope.
* **Factsheets.** The checks required populated field pairs, the benefit and pilot question for the selected project, and the print control. A physical printout was outside scope.
* **Interviews.** All sections with questions and answers were checked, including earlier conversations in expandable sections. The checks opened and closed the disclosure controls, resolved question links and checked the visible question text at its destination. Per edition, the 175 pages contain 5,883 question and answer blocks including archived material. Archived entries may repeat extracts. On the 172 earlier interviews, the comparison link resolved to the comparison page with both project parameters.

Temporary HTTP rate limits, a service interruption and browser interruptions were retried. Counts above use the successful final checks for each unique URL and viewport. This is a dated first-party record, not an uptime guarantee or an independent certification.

## Data integrity

SHA-256 of the UTF-8 files with LF line endings

```text
ad9ca3503e23f73e498ab96821ac498e9a56c72881d32c1e140822a8e8ec5240  pages.csv
79de2722b6fddf64798a5bc90202df495f8da5088199f071f0f420153b30ad26  resources.csv
```
