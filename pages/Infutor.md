# Infutor

Olivia Yu

Infutor is a consumer data provider. Dewey carries two of its datasets, Consumer Address History and Total Consumer Insights.

We downloaded the address history, the consumer profiles and the property table for Pennsylvania and Delaware.

## The Data

<!-- widths: wide 2.0 1.6 3.9 1.4 * -->
| Table | One row is | Key field | Filled | Missing |
|---|---|---|---|---|
| Address history | A person | `PID` | | Name |
| | | `GENDER` | | Birth date |
| | | `IDATE`, first date of the person | 99% | Coordinates |
| | | `ODATE`, last date of the person | 99% | |
| | | Per address: `ADDRID` | | |
| | | Per address: `ADDRESS` | 98% | |
| | | Per address: `ZIP` | | |
| | | Per address: `EFFDATE`, start of the address | | |
| Profiles | A person | `PID` | | Name |
| | | `ADDRID` | | Street address |
| | | `AGE` | 85% | ZIP4 |
| | | `GENDER` | 98% | |
| | | `OCCUPATIONCD_V2` | 37% | |
| | | `EHI_V2`, income code | | |
| | | `HOMEOWNERCD` | | |
| | | `LOR`, years at the address | | |
| Property | A property | `ADDRID` | | State |
| | | `PROP_SALEDATE` | 74.1% | ZIP |
| | | `PROP_SALEAMT` | 76.4% | Street |
| | | `PROP_OWNEROCC` | 82.5% | Owner name |
| | | `AVM_ESTIMATE` | 83.3% | |
| | | `PROP_MRKTVAL` | 61.7% | |
| | | `PROP_ASSED_VAL` | 99.8% | |
| | | `PROP_TAXAMT` | 99.1% | |

*Address history: Dewey’s rates for the whole table. Profiles and property: PA and DE, 4,091,589 properties.*

*`PID`: Differs between address history and profiles, join on `ADDRID`. Address history, profiles: PA and DE by current state. Snapshot: 2026. Persons with a PA or DE address in 2017: 10.0 million with the last address to `ODATE`, 24.2 million open-ended, InfoUSA 10.8 million.*

- **`ADDRID`:** Joins the profiles and the property table to the address history.
- **`PID`:** Differs between the address history and the profiles.
- **Property file:** National, no state column. PA and DE through the `ADDRID` of a PA or DE address.
- **`EFFDATE`:** Censored. For 2 of 5 matched persons the start of the address is the first date in Infutor.

## Getting It

The [Dewey Data](Home#customize-the-table) page walks through this download, from the filters to the Bulk API. What arrived:

<!-- widths: 4.0 3.6 1.4 1.6 * -->
| Folder | Filter | Files | Size | Date |
|---|---|---|---|---|
| `address-history-pa-de` | `STATE` = PA, DE | 128 | 3.1 GB | Dec 12, 2026 |
| `profiles-pa-de` | `STATE` = PA, DE | 64 | 2.4 GB | Dec 12, 2026 |
| `property-data` | None, the whole table | 32 | 7.9 GB | Dec 13, 2026 |

> **Where it lives: A local copy, nothing on the DCC**
> - **Raw files:** The project’s Dropbox folder, 13.4 GB.
> - **Processed files:** 1.8 GB of `.dta`, next to them.
> - **DCC:** Nothing. The test download was deleted.
> - **A copy on the DCC:** `/work/<netid>`, see [Where to Put the Data](Home#where-to-put-the-data).

```
teacher_wages/
|-- 01_raw_data/infutor/      address-history-pa-de, profiles-pa-de, property-data
|-- 02_analysis/
|   |-- python/               raw readers, write .dta
|   |-- log_files/
|-- 03_new_processed_data/    address, slot, person, property files
|-- 04_new_results/           .csv tables and figures
|-- ado/python/               pyarrow
```

## Reading the Files

Two Python files read the Dewey files. Everything after them runs in Stata on the `.dta` files they write.

<!-- widths: wide 4.8 * -->
| Code file | What it does |
|---|---|
| `1o_infutor_addresses.py` | - Households: Matched, and every tier 1–2 candidate in SY 2017–18 and 2021–22<br>- Keys: ZIP + ZIP4 + delivery point + unit, else ZIP + house + street + unit<br>- Kept: Infutor addresses at a key of a household, at the address some time in 2014–2021<br>- Profiles: At the current `ADDRID` of the persons kept<br>- Writes: `infutor_slots.dta`, `infutor_keys.dta`, `infutor_profiles.dta`, `infousa_address_<year>.dta` |
| `1q_infutor_property.py` | - Addresses: `ADDRID`, ZIP and county of every PA or DE address<br>- PA and DE: Properties at a PA or DE `ADDRID`<br>- Writes: `infutor_property.dta`, one row per property |

> **Python reads the raw files, Stata does the rest**
> - **Python:** Reads the raw files and writes `.dta` only. Every table comes from Stata.
> - **pyarrow:** 17.0.0 for the parquet files, installed in `ado/python`.
> - **How the files are read:** [Read the Files](Home#read-the-files) on the Dewey Data page.

## What We Explored

<!-- widths: wide 2.5 5.4 * -->
| Point | Check | Result |
|---|---|---|
| Infutor in match | - Infutor address history, profiles<br>- Join: InfoUSA address<br>- Several households: One with an Infutor person<br>- Code: `1o_infutor_addresses.py`, `1p_infutor_persons`<br>- Code: `2a_infutor_evaluation` | - Address join: 99.7%<br>- Gender, bound: 35–39% false matches<br>- Birth year: 7.5%, SY 2020–21 payroll only<br>- Match: Not usable |
| Address before job | - Property sale date, owner-occupied<br>- Against `LENGTH_OF_RESIDENCE`, `EFFDATE`<br>- Code: `1q_infutor_property.py`, `1r_infutor_local_price`<br>- Code: `2a_infutor_property_evaluation` | - Sale date: Flags agree 90%<br>- `EFFDATE`: Agrees with neither |
| Local housing price | - Local price: ZIP median AVM, 10 miles<br>- Paper model + price + price × travel time<br>- SY 2016–17 to 2018–19<br>- Code: `2d_match_quit_housing_test` | - $\tau$, $\psi$: Change little<br>- Price: Positive<br>- Interaction: Zero |

<!-- widths: wide 3.2 5.0 * -->
| Symbol | Code | Definition |
|---|---|---|
| *Quit model* | | |
| $\tau$ | `travel_time` | Commute coefficient: quit response per minute of one-way travel time |
| $\psi$ | `log_Real_Salary_10k` | Salary coefficient: quit response to log salary |
| $\sigma$ | `sigma_rc` | Scale of the normal random intercept, 7.5 |
| Value of an hour | `value_hour` | Value of an hour of commute: $\hat\tau/\lvert\hat\psi\rvert\times 69{,}000/6$ dollars |
| Local price, $P_d$ | `local_price` | Mean of the log ZIP median AVM, ZIPs within 10 miles of the district |
| *Matches* | | |
| Payroll | `PublicID`, `year` | Teachers and non-instructional staff in the PA payroll file, one row per person and year |
| Old | `teachers_with_addresses_route2.dta` | Exact first + last name, one household with the name |
| `c0` | `link_c0` | One household, exact cleaned name, after the experience bound |
| Age check, $\Delta_{ih}$ | `age_gap_household` | InfoUSA age of 2021–2022 against the payroll birth year. Fail: More than 2 years off |
| *Address before the job* | | |
| `LENGTH_OF_RESIDENCE`, $L_{it}$ | `length_of_residence` | InfoUSA years at the address, household |
| `EFFDATE`, $e_{qs}$ | `eff` | Infutor start of an address of the person, year and month |
| Sale date, $Y_j$ | `prop_saledate` | Infutor latest sale of the property, owner-occupied homes |
| Before-job flag, $B^L_{it}$, $B^E_{it}$, $B^S_{it}$ | `before_job` | Years at the address $>$ `YearsInLEA`, from `LENGTH_OF_RESIDENCE`, `EFFDATE`, sale date |

## Infutor in the Match

> **Setting**
> - **Dewey:** No name, no birth date.
> - **Join:** InfoUSA household address → Infutor address, 99.7% found.
> - **Infutor person:** At the address in the year, teacher’s gender.
> - **Infutor age:** Profile age, attached by address and gender.

People with several households: one household with an Infutor person, SY 2017–18.

<!-- widths: wide * 1.7 1.9 2.0 2.6 -->
| Rule on the Infutor person | Matches added | Share of the payroll | Age check: Fail | On payroll, SY 2022–23 |
|---|---|---|---|---|
| Teacher’s gender | 4,013 | 2.9% | 38.6% | 80.4% |
| Gender + experience bound | 2,244 | 1.6% | 34.9% | 81.5% |
| Gender + payroll birth year | 2,028 | 1.5% | 7.5% | 92.6% |
| Gender + payroll birth year, only supported household | 17,337 | 12.6% | 16.1% | 90.6% |
| `c0`, all matches | 52,916 | 38.5% | 7.2% | 79.4% |

*Group: 70,063 people without a `c0` match and with two or more tier 1–2 households left after the experience bound.*

![Matches added by each rule](images/infutor-fig-multiple-added.png)
![Share of the matches added that fail the age check](images/infutor-fig-multiple-age.png)
*Left: Matches added by each rule. Right: Share of the matches added that fail the age check. People with several households, SY 2017–18, or SY 2021–22 with the 2010–2019 fields. Light bars: Only supported household. Dark bars: Every other household ruled out*

> **Gender: Fail the age check 5 × `c0`**
> - **Gender:** Namesakes share a first name → Same gender, adds nothing beyond the name.
> - **Birth-year:** Close to `c0`, but the birth year exists only for people on the SY 2020–21 payroll → Selection toward stayers.
> - **Infutor, Dewey:** Not used in the match, also not as a screen on `c0`.

## Address Before the Job

Agreement of the measures, old match.

<!-- widths: wide * 3.2 3.2 3.2 -->
| | `LENGTH_OF_RESIDENCE`, `EFFDATE` | `LENGTH_OF_RESIDENCE`, sale date | Sale date, `EFFDATE` |
|---|---|---|---|
| Teacher-years with both | 81,367 | 96,169 | 40,333 |
| Correlation of years at the address | 0.32 | 0.78 | |
| Within 1 year | 32.8% | 71.0% | |
| Within 2 years | 40.3% | 81.1% | |
| Before-job flags agree | 70.7% | 90.1% | 74.8% |

*Quit-model sample, SY 2014–15 to 2019–20: 198,176 teacher-years with a household. Sale date: Owner-occupied homes, sale not after the year.*

> **Sale date: Support `LENGTH_OF_RESIDENCE`**
> - **Sale date, `LENGTH_OF_RESIDENCE`:** Two sources with no common input agree → The paper's before-job split is not due to measurement error in `LENGTH_OF_RESIDENCE`.
> - **`EFFDATE`:** Agrees with neither → 2/5 of its start dates are the first date of the person in Infutor, censored from the left.
> - **Sale date:** Latest sale, owner-occupied homes only → About 1/2 of teacher-years.

## Local Housing Price

> **Setting**
> - **Local price:** ZIP median AVM within 10 miles of the district, 688 districts.
> - **Price of 2026:** → Cross-sectional price level.
> - **`log_price`:** Minus its sample mean → $\tau$ at the mean price.

Paper model with the local price, SY 2016–17 to 2018–19, $\sigma = 7.5$.

<!-- widths: wide * 2.9 2.9 2.9 2.9 -->
| | Old match, base | Old match, housing | `c0`, base | `c0`, housing |
|---|---|---|---|---|
| N | 92,502 | 92,502 | 99,366 | 99,366 |
| Commute coefficient ($\tau$) | 0.01223 (0.00475) | 0.01099 (0.00485) | 0.00987 (0.00461) | 0.00854 (0.00467) |
| Salary coefficient ($\psi$) | −5.084 (0.397) | −5.118 (0.405) | −5.217 (0.378) | −5.251 (0.387) |
| Log local price | | 1.368 (0.513) | | 1.518 (0.493) |
| Log local price × travel time | | −0.0153 (0.0221) | | −0.0189 (0.0210) |
| Value of an hour, dollars | 27.7 | 24.7 | 21.8 | 18.7 |
| Log likelihood | −13,952.45 | −13,942.57 | −15,010.14 | −14,997.59 |

*Base: Paper model on the same teacher-years. Travel time under 70 minutes. Standard errors clustered by district.*

![Commute coefficient, base and housing](images/infutor-fig-housing-tau.png)
![Coefficient on log local price times travel time](images/infutor-fig-housing-interaction.png)
*Left: Commute coefficient, base and housing. Right: Coefficient on log local price × travel time. Old match and `c0`, SY 2016–17 to 2018–19, $\sigma = 7.5$, 95% intervals*

> **Local price: $\tau$ and $\psi$ change little**
> - **Interaction:** Zero, both matches → No evidence that commuting weighs more where housing is expensive.
> - **Price level:** Positive → Teachers quit more where housing is expensive, at a given salary.
> - **$\tau$:** Falls about 1/10, under 1/3 SE.
> - **Salary:** Deflated by a regional price index → Price term is the variation beyond it.

## What to Keep

<!-- widths: wide 4.4 * 4.6 -->
| Item | Gain | Fix |
|---|---|---|
| Keep: Infutor property, PA and DE | - Sale date: [Address Before the Job](Infutor#address-before-the-job)<br>- AVM local price: [Local Housing Price](Infutor#local-housing-price) | - Check of the before-job flag<br>- Local price |
| No: More data from Dewey | - Gender rule: 38.6% fail | - Nothing for the match |
| Licensed Infutor, names + birth year-month | - Without a payroll birth year: +1.3 points<br>- With it: As Duke’s InfoUSA source files with the payroll birth year | - Fallback for Duke’s InfoUSA source files<br>- Address in every year, move dates |

## Appendix

### Matched households in Infutor, by year, `c0`

<!-- widths: wide 1.1 1.6 1.3 1.3 1.2 1.3 1.5 1.5 1.5 * -->
| Year | Households | Exact address | Building only | Not found | Any person | Teacher’s gender | Exactly one | One, with age | Open-ended, gender |
|---|---|---|---|---|---|---|---|---|---|
| 2014 | 50,263 | 99.6% | 0.0% | 0.4% | 93.1% | 80.6% | 44.8% | 23.6% | 90.2% |
| 2015 | 51,910 | 99.7% | 0.0% | 0.3% | 92.3% | 79.1% | 45.6% | 24.1% | 90.5% |
| 2016 | 52,829 | 99.7% | 0.0% | 0.2% | 91.5% | 78.1% | 45.0% | 24.1% | 90.9% |
| 2017 | 52,916 | 99.7% | 0.1% | 0.2% | 85.9% | 70.6% | 42.1% | 22.4% | 91.3% |
| 2018 | 53,526 | 99.8% | 0.1% | 0.2% | 82.9% | 67.3% | 39.9% | 21.4% | 91.6% |
| 2019 | 52,672 | 99.8% | 0.1% | 0.2% | 79.1% | 62.9% | 38.0% | 20.2% | 91.5% |
| 2021 | 62,512 | 99.8% | 0.1% | 0.2% | 71.3% | 54.3% | 31.0% | 15.8% | 92.8% |

*Old match: Shares within 0.6 points of `c0`.*

### Infutor age, `c0`

<!-- widths: wide 1.1 * 1.4 2.2 1.5 1.5 1.5 1.6 -->
| Year | Comparison | Matches | With an Infutor age | Same year | Within 1 | Within 2 | Bound met |
|---|---|---|---|---|---|---|---|
| 2017 | Payroll birth year | 46,106 | 17,783 | 61.0% | 67.5% | 69.1% | 90.5% |
| 2017 | Birth year, pass the age check | 35,419 | 13,793 | 67.1% | 73.9% | 75.1% | 91.3% |
| 2017 | Birth year, fail the age check | 2,760 | 973 | 31.1% | 35.6% | 37.2% | 89.8% |
| 2021 | InfoUSA individual age | 61,464 | 16,818 | 44.8% | 69.0% | 70.5% | 90.7% |
| 2021 | Payroll birth year | 61,600 | 17,016 | 61.5% | 68.5% | 70.0% | 90.7% |
| 2021 | Birth year, pass the age check | 60,607 | 16,763 | 61.7% | 68.6% | 70.1% | 90.7% |

*Infutor age: Closest Infutor person of the gender at the address, profile age moved back from 2026. Bound met: Infutor age ≥ 20 + years in education. Old match: Within 1 point in 2017, 2.2–4.5 points lower on the InfoUSA age and the payroll birth year in 2021.*

### Workflow

The steps that read and join the Dewey files, in run order:

<!-- widths: wide 4.8 * -->
| Code file | What it does |
|---|---|
| `1o_infutor_addresses.py` | InfoUSA addresses of matched and candidate households, Infutor at these addresses, profiles |
| `1p_infutor_persons.do` | Infutor persons at the address of each household in the year, Infutor age |
| `1q_infutor_property.py` | Properties in PA and DE, with ZIP and county |
| `1r_infutor_local_price.do` | Property of each household, local price per district |

### Algorithms

<!-- widths: wide 2.4 4.6 * -->
| Symbol | Code | Definition |
|---|---|---|
| $i$, $t$ | `PublicID`, `year` | Person on the payroll, school year by start year |
| $(t,m)$ | `eff`, `odate` | Year $t$, month $m$ |
| $h$ | `familyid` | InfoUSA household |
| $k^a_h$, $k^b_h$, $k_{qs}$ | `ka`, `kb` | Address keys of $h$, of address $s$ of $q$ |
| $q$, $s$ | `pid`, `slot` | Infutor person, address of $q$, up to 10 |
| $e^{+}_{qs}$ | `next_eff` | `EFFDATE` of the next address of $q$ |
| $o_q$ | `odate` | `ODATE` of $q$ |
| $a_{qs}$, $a_q$, $a_h$, $a_j$ | `addrid`, `cur_addrid` | `ADDRID` of $s$, current `ADDRID` of $q$, of household $h$, of property $j$ |
| $g_q$, $g_i$ | `gender`, `staff_gender` | Gender of $q$, of $i$ |
| $A_q$, $A_{qt}$ | `age`, `age_year` | Profile age of $q$, Infutor age of $q$ in $t$ |
| $\lambda_{qt}$ | `years_at_address` | Years of $q$ at the address in $t$ |
| $Q_{ht}$ | `infutor_persons_<year>.dta` | Infutor persons at the address of $h$ in $t$ |
| $j$ | `addrid` | Infutor property |
| $m_j$, $\phi_j$ | `avm_estimate`, `prop_ownerocc` | AVM estimate, owner-occupied |

*From the Notation table: $e_{qs}$, $Y_j$.*

```algorithm
Algorithm 1. InfoUSA Addresses and Infutor Slots
for $t=2014,\dots,2019,2021$
  Households: Tier 1–2 candidate households for $t\in\{2017,2021\}$, matched households otherwise.
  For each household $h$, read its address from the InfoUSA raw file of $t$ and set
  $$k^a_h=(\text{ZIP},\ \text{ZIP4},\ \text{delivery point},\ \text{unit}),\qquad k^b_h=(\text{ZIP},\ \text{house number},\ \text{street name},\ \text{unit}).$$
end for
for each Infutor person $q$ and address $s$ in PA or DE
  Set $e^{+}_{qs}=\min\{e_{qs'}:e_{qs'}>e_{qs}\}$, and $e^{+}_{qs}=0$ if none.
  if $k_{qs}\in\{k^a_h,k^b_h\}$ for some $h$, $e_{qs}\le(2021,12)$, and $e^{+}_{qs}=0$ or $e^{+}_{qs}\ge(2014,1)$ then
    Keep $(q,s)$.
  end if
end for
Keep the profiles at the current address $a_q$ of a kept person.
return Keys $\{k^a_h,k^b_h\}_{h,t}$, slots $\{(q,s,k_{qs},a_{qs},e_{qs},e^{+}_{qs})\}$, profiles.
```

```algorithm
Algorithm 2. Infutor Persons at the Address
Set $A_q$ to the age of the one profile with address $a_q$ and gender $g_q$.
for $t=2014,\dots,2019,2021$ and each household $h$
  Infutor persons at the address:
  $$Q_{ht}=\bigl\{q:\ k_{qs}\in\{k^a_h,k^b_h\},\ e_{qs}\le(t,12),\ e^{+}_{qs}=0\ \text{or}\ e^{+}_{qs}\ge(t,1)\bigr\}.$$
  for $q\in Q_{ht}$, $s$ the earliest such address of $q$
    $A_{qt}=A_q-(2026-t)$, $\quad \lambda_{qt}=t-\text{year}(e_{qs})+1$.
    Strict: $e^{+}_{qs'}>0$ or $\max(o_q,e_{qs'})\ge(t,1)$ for some such $s'$.
  end for
end for
return $Q_{ht}$, $A_{qt}$, $\lambda_{qt}$ for all $h$, $t$.
```

```algorithm
Algorithm 4. Properties in PA and DE
for each Infutor person $q$ and address $s$ in PA or DE
  Keep $a_{qs}$, its ZIP and county.
end for
Keep the properties $j$ with $a_j=a_{qs}$ for some kept $(q,s)$, attach ZIP and county.
return Properties $j$ with $a_j$, ZIP, county, $m_j$, $Y_j$, $\phi_j$.
```
