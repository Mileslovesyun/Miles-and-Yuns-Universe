# 17 · What fits under ¥100?

21 Dec 2026 · CNY, two people combined. **Scenario arithmetic, not quotes.** No spend authorized. Prefer B if actual renewal, compliance and recovery costs fit. Re-price before any commitment, at 70% of target and quarterly thereafter.

## Sources and limits

Official pages consulted 2026-12-21: Tencent [Lighthouse list](https://cloud.tencent.com/document/buy-guide/1207/73452), Guangzhou COS worked examples for [capacity](https://cloud.tencent.com/document/product/436/53482), [transfer](https://cloud.tencent.com/document/product/436/53863) and [requests](https://cloud.tencent.com/document/product/436/53861), [live pricing to reconfirm](https://buy.cloud.tencent.com/price/cos). See [04](04_CHINA_INFRASTRUCTURE_RESEARCH.md) for regional restrictions and alternatives. ¥45/65 are monthly mainland Linux list inputs, not reserved capacity or guaranteed renewal. No trial credits. Three-month eligible term could require ¥135/195 up front, not additional expense. Do not buy before eligibility. HK ¥55 server requires different transfer/storage pricing. No assumption of promotional carryover.

[Apple China](https://developer.apple.com/cn/help/account/membership/enrolling-in-the-app/) ¥688 annually recurring = ¥57.33/month equivalent. With ¥45 VM alone **¥102.33/month**, so native iOS is outside target even before data. [Tencent Push](https://cloud.tencent.com/product/push) free basic not proven eligible; ¥999/month advertised paid tier excluded. [05](05_NOTIFICATION_FEASIBILITY.md) documents OEM restrictions. No Android enrollment assumed; pricing and qualification unknown, not a zero-cost native option.

## Workload

Binary GB (GiB). One photo 4 MiB, one short video 64 MiB. All originals retained, no dedup savings. For **1 / 3 / 5 / 10 years**, end-of-year original GB:

- Light: 32 photos + 4 videos/month → 4.5 / 13.5 / 22.5 / 45.
- Typical: 128 + 24 → 24 / 72 / 120 / 240.
- Heavy: 512 + 96 → 96 / 288 / 480 / 960.

Budget 1.5× originals for live originals, derivatives, voice and versions; another 1.5× for independent encrypted backup. Add 10 GB fixed for DB backup/WAL **assumption**, not proof 35 days of daily bases fit. At typical year 10 this means 730 GB charged, not 240. Continuous media replication traffic and backup operations need explicit metering. Re-estimate from actual encoder ratio, WAL churn, restore copies and deleted versions. Each extra 10 GB stored adds ¥1.18/month at illustrative rate.

## Comparable run rate

Use typical year-one **exit**, not average: 36 GB live + 46 GB backup at illustrative ¥0.118/GB-month including independent copy as a proxy, respectively ¥4.25 and ¥5.43. 100k requests × ¥0.01/10k = ¥0.10. Internet COS bytes (replication, test restores, exceptional downloads) at illustrative ¥0.50/GB. Ordinary proxied serving assumes verified internal transfer and included VM traffic; otherwise add actual billed GB, never double-count. Domain **reserve** ¥72/year, not a registrar quotation. Monitoring, video and backup allowances below are planning inputs, not vendor offers.

- **A Minimum:** ¥45 VM including local PostgreSQL, 5 GB billed transfer ¥2.50, storage + requests ¥9.78, domain ¥6 equivalent, self-monitored, local queued encoding. **¥63.28/month; ¥759.36 annualized**. Most operator work; test idle CPU and disk pressure. Never save by dropping recovery copies.
- **B Recommended trial:** same VM, 15 GB ¥7.50, storage + requests ¥9.78, domain ¥6, ¥5 monitoring/alert reserve, ¥10 operational reserve for job peaks or extra retention. **¥83.28/month; ¥999.36 annualized**. Same failure domain, better headroom in budget, no HA. If 2 GB fails, ¥65 server takes B to ¥103.28. Require budget review.
- **C Higher headroom:** ¥65 VM, 40 GB ¥20, storage + requests ¥9.78, domain ¥6, monitoring ¥10, encoding reserve ¥20, extra independent recovery allowance ¥15. **¥145.78/month; ¥1,749.36 annualized**. Not a managed database or availability guarantee. Obtain DB compute, disk, backup and outbound renewal quotes separately before any managed switch.

Totals rounded monthly then ×12; actual year one lower for linear growth, higher if unexpected traffic. At unchanged B traffic, B = `74.78 + 0.354 × original GB` (includes 10 GB fixed). Typical years 3/5/10 ≈ **¥100.27 / ¥117.26 / ¥159.74** monthly. Heavy first year ≈¥108.76. B crosses ¥100 near 71.2 original GB. If backup growth or transfer rises, earlier. Warn at ¥70/85/95, require confirmation for large transfers, throttle optional processing, never auto-delete personal history. Price colder verified archive with retrieval and migration tests or increase budget.

Assume ¥0 incremental CDN (off), TLS (automated certificate if eligible), web push service fee (test endpoints), license-free local monitoring and DB software; bandwidth, CPU and maintenance still count. Excludes compensation, domain premium, tax differences, compliance/professional services, KYC, paid mail, codecs, key management and account recovery support: **unquoted**, potentially disqualifying. One-time outlay now ¥0. Quote separately two spare security keys, independent offline recovery storage, Mac access if needed, hardware testing, licensed audio and artwork. Restore drills, egress bursts, runaway retries, forgotten snapshots, transcode abuse, regional inventory and renewal changes are material cost risks. A joint bill simulation and tested restore are required before treating B as feasible.
