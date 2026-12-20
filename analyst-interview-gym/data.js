/* Content for the Analyst Interview Gym. Grounded in the DataCamp guide's stages and 25 question groups,
   extended with dedicated spreadsheet, experimentation and storytelling drills the guide does not cover. */

const DOMAINS = {
  sql:  { name: "SQL",                       short: "SQL",   hue: "#2f6fed" },
  stat: { name: "Stats & Experimentation",   short: "Stats", hue: "#d9480f" },
  py:   { name: "Python & Spreadsheets",     short: "Py/XL", hue: "#0b8a6a" },
  bi:   { name: "BI & Storytelling",         short: "BI",    hue: "#8a3ffc" },
  beh:  { name: "Behavioral, Case & AI",     short: "Case",  hue: "#b8860b" }
};

const STAGES = [
  { stage: "1. HR screen", focus: "Experience, motivation, salary range", prep: "60-90 second pitch, comp range, why this company" },
  { stage: "2. Hiring manager", focus: "Direct experience, ownership, motivation", prep: "2-3 STAR stories tied to the job post" },
  { stage: "3. Technical screen", focus: "Live SQL and Python, or a take-home on messy data", prep: "Talk out loud, state assumptions, test edge cases" },
  { stage: "4. On-site or panel", focus: "Business acumen, stakeholders, case study", prep: "Metric trees, prioritization, clear recommendation" },
  { stage: "5. Follow-up", focus: "Signal of fit and professionalism", prep: "Thank-you note within 24 hours, one specific callback" }
];

const CHECKLIST = {
  sql: ["SELECT, WHERE, GROUP BY, HAVING, ORDER BY and logical execution order", "INNER / LEFT / FULL joins and the LEFT JOIN + WHERE trap", "Window functions: ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, running totals", "CTEs vs subqueries, de-duplication, NULL handling", "Indexes, sargable filters, reading an EXPLAIN plan", "Cohort retention and funnel queries"],
  stat: ["Mean, median, variance, standard deviation, skew", "Hypothesis tests, p-values, confidence intervals", "A/B test design: hypothesis, metric, sample size, power", "Pitfalls: peeking, SRM, multiple comparisons, novelty effect", "Correlation vs causation, confounders, Simpson's paradox", "Choosing a test: t-test, chi-square, Mann-Whitney, ANOVA"],
  py:   ["pandas: merge, groupby, transform, pivot_table, datetime handling", "Cleaning: missing values, duplicates, outliers, type fixes", "Vectorization vs loops, sets and dicts for lookup", "Visualization with matplotlib or seaborn", "Excel: XLOOKUP, INDEX-MATCH, SUMIFS, pivot tables, Power Query", "Automating a repeat report"],
  bi:   ["Choosing the right chart and avoiding misleading axes", "KPI definitions, metric trees, grain and filters", "Power BI DAX measures vs columns, Tableau LOD basics", "Star schema: facts and dimensions", "Insight, evidence, recommendation: leading with the answer", "Handling a stakeholder who disputes your numbers"],
  beh:  ["Tell me about yourself (present, past, future)", "STAR stories: conflict, ambiguity, mistake, influence", "Estimation and metric-drop cases", "Prioritizing competing requests", "Using AI tools and validating AI-generated insight", "Questions to ask the interviewer"]
};

/* answer index a is 0-based. lvl: 1 warm-up, 2 typical, 3 stretch */
const QUESTIONS = [
  /* SQL */
  { d: "sql", lvl: 1, q: "Which clause is evaluated first in the logical order of a SQL query?", o: ["SELECT", "WHERE", "FROM", "GROUP BY"], a: 2, why: "Logical order is FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. Rows are sourced and joined before anything filters them." },
  { d: "sql", lvl: 1, q: "You need customers with more than 5 orders. Which filter is correct?", o: ["WHERE COUNT(*) > 5", "HAVING COUNT(*) > 5", "ON COUNT(*) > 5", "LIMIT 5"], a: 1, why: "Aggregates are filtered with HAVING because WHERE runs before grouping. Say this out loud: WHERE filters rows, HAVING filters groups." },
  { d: "sql", lvl: 2, q: "customers LEFT JOIN orders, followed by WHERE orders.status = 'paid'. What happens?", o: ["Keeps all customers, with NULLs for unpaid", "It silently behaves like an INNER JOIN", "Syntax error", "Every customer row is duplicated"], a: 1, why: "Customers with no order get NULL status, and NULL = 'paid' is not true, so they are dropped. Move the condition into the ON clause to preserve them." },
  { d: "sql", lvl: 2, q: "Find the 2nd highest distinct salary per department when ties are possible. Best tool?", o: ["ROW_NUMBER() = 2", "RANK() = 2", "LIMIT 1 OFFSET 1", "DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) = 2"], a: 3, why: "DENSE_RANK gives ties the same rank without gaps. RANK would give 1,1,3 so no row has rank 2. ROW_NUMBER splits ties arbitrarily." },
  { d: "sql", lvl: 1, q: "A table has 10 rows and 3 of them have a NULL email. What does COUNT(email) return?", o: ["10", "7", "3", "0"], a: 1, why: "COUNT(column) skips NULLs. COUNT(*) counts rows. Interviewers love this one." },
  { d: "sql", lvl: 2, q: "Which query finds duplicate emails?", o: ["SELECT email FROM users GROUP BY email HAVING COUNT(*) > 1", "SELECT DISTINCT email FROM users", "SELECT email FROM users WHERE COUNT(*) > 1", "SELECT email FROM users ORDER BY email LIMIT 2"], a: 0, why: "Group by the key, then keep groups with more than one row. Follow up by explaining how you would keep the latest row with ROW_NUMBER." },
  { d: "sql", lvl: 3, q: "WHERE DATE(created_at) = '2026-01-01' is slow on an indexed column. Why, and what fixes it?", o: ["Indexes never help date columns", "The table needs more columns", "The function on the column blocks the index; use a created_at range instead", "Use SELECT * so the planner can cache"], a: 2, why: "Wrapping an indexed column in a function makes the filter non-sargable. Use created_at >= '2026-01-01' AND created_at < '2026-01-02'." },
  { d: "sql", lvl: 1, q: "You must combine two event logs, keep every row, and want the fastest option. Which?", o: ["UNION", "UNION ALL", "INTERSECT", "JOIN ON 1=1"], a: 1, why: "UNION removes duplicates, which costs a sort or hash. UNION ALL just appends." },

  /* Stats and experimentation */
  { d: "stat", lvl: 1, q: "A p-value of 0.03 means:", o: ["There is a 3% chance the null hypothesis is true", "The effect is 97% likely to be real", "If the null were true, data this extreme would show up about 3% of the time", "The result is practically important"], a: 2, why: "A p-value is P(data at least this extreme | H0). It is not the probability that H0 is true and says nothing about effect size." },
  { d: "stat", lvl: 2, q: "A teammate checks the A/B test daily and stops the first time p < 0.05. What is the problem?", o: ["Nothing, faster is better", "Repeated peeking inflates the false positive rate", "p-values are invalid after day one", "It lowers the effect size"], a: 1, why: "Every look is another chance at a false positive. Fix the sample size in advance or use sequential testing designed for peeking." },
  { d: "stat", lvl: 2, q: "You planned a 50/50 split but 1,000,000 users landed 52/48. What does this suggest?", o: ["Normal randomness, ignore it", "Sample ratio mismatch: the assignment or logging is likely broken", "The treatment is winning", "You need a bigger sample"], a: 1, why: "At that size a 2 point gap is wildly unlikely by chance. Run a chi-square SRM check and debug assignment before trusting any metric." },
  { d: "stat", lvl: 2, q: "Doubling the sample size of an experiment mainly improves:", o: ["Statistical power", "The true effect size", "The p-value threshold", "Randomization"], a: 0, why: "More data shrinks standard error, raising power (1 minus Type II error) for a given effect size and alpha." },
  { d: "stat", lvl: 1, q: "Revenue per customer is heavily right-skewed. Which summary best describes a typical customer?", o: ["Mean", "Median", "Maximum", "Sum"], a: 1, why: "Outliers drag the mean upward. Report the median, and show the mean separately when total revenue matters." },
  { d: "stat", lvl: 3, q: "Simpson's paradox is when:", o: ["A trend in aggregated data reverses within subgroups", "Two variables are perfectly correlated", "A sample is too small", "The mean equals the median"], a: 0, why: "Group sizes and a lurking variable can flip the story. Always segment before declaring a winner." },
  { d: "stat", lvl: 2, q: "Which step moves you closest to a causal claim?", o: ["A larger correlation", "A prettier chart", "Adding more control variables to a regression", "A randomized experiment"], a: 3, why: "Randomization balances confounders, observed and unobserved. Observational methods can approximate this but with stronger assumptions." },
  { d: "stat", lvl: 3, q: "You test 20 metrics at alpha = 0.05 and exactly one is significant. What should you say?", o: ["Ship it", "Expect about 1 false positive by chance; apply a correction or treat it as exploratory", "The test is underpowered", "Alpha should be 0.5"], a: 1, why: "20 tests at 5% gives about 1 expected false hit. Pre-register a primary metric, and use Bonferroni or Benjamini-Hochberg for the rest." },

  /* Python and spreadsheets */
  { d: "py", lvl: 1, q: "df.merge(other, on='id') with no other arguments performs which join?", o: ["Left", "Outer", "Inner", "Cross"], a: 2, why: "The pandas default is how='inner'. Always state how= explicitly and check row counts before and after." },
  { d: "py", lvl: 1, q: "What does df.isna().sum() return?", o: ["Total missing values as one number", "Count of missing values per column", "Rows to drop", "A boolean mask of the whole frame"], a: 1, why: "isna() gives a boolean frame and sum() adds it down each column. Pair with .mean() for the share missing." },
  { d: "py", lvl: 2, q: "Add a column with each row's department average salary. Which method?", o: ["df.groupby('dept')['salary'].agg('mean')", "df.groupby('dept')['salary'].transform('mean')", "df.pivot_table('salary')", "df['salary'].mean()"], a: 1, why: "transform returns a result the same length as the original, aligned to each row. agg collapses to one row per group." },
  { d: "py", lvl: 1, q: "Which Excel function can look up a value to the LEFT of the key column?", o: ["VLOOKUP", "HLOOKUP", "XLOOKUP", "SUMIF"], a: 2, why: "VLOOKUP only returns columns to the right. XLOOKUP or INDEX-MATCH work in any direction and avoid column-number errors." },
  { d: "py", lvl: 1, q: "Total sales where Region = West AND Month = Jan. Which formula?", o: ["SUMIFS", "VLOOKUP", "COUNTIF", "CONCAT"], a: 0, why: "SUMIFS sums a range with multiple criteria. Mention a pivot table as the no-formula alternative." },
  { d: "py", lvl: 2, q: "A downside of filling missing numeric values with the column mean:", o: ["It always increases accuracy", "It shrinks variance and can distort relationships", "It changes the data type", "It deletes rows"], a: 1, why: "Mean imputation understates spread and weakens correlations. Check why data is missing first, and consider median, group-wise or model-based fills." },
  { d: "py", lvl: 2, q: "You repeatedly check whether IDs exist in a collection of 5 million. Best structure?", o: ["list", "set", "tuple", "string"], a: 1, why: "Set membership is O(1) on average. A list scans every element." },
  { d: "py", lvl: 2, q: "Why prefer vectorized pandas operations over df.apply(axis=1) row loops?", o: ["They are shorter only", "They run in optimized compiled code and are far faster", "apply is deprecated", "Loops lose the index"], a: 1, why: "Vectorized operations push work into NumPy's C loops. Row-wise apply runs Python per row." },

  /* BI and storytelling */
  { d: "bi", lvl: 1, q: "Best chart for revenue across 36 months?", o: ["Pie chart", "Line chart", "Stacked 3D bar", "Treemap"], a: 1, why: "Time on the x-axis with a continuous trend is the line chart's job." },
  { d: "bi", lvl: 1, q: "Share of sales across 12 product categories. What is the safer chart?", o: ["Pie with 12 slices", "Donut with 12 slices", "Sorted horizontal bar chart", "Radar chart"], a: 2, why: "People compare lengths better than angles. Sort the bars and label values directly." },
  { d: "bi", lvl: 2, q: "Before building any dashboard, the first move is to:", o: ["Pick a color theme", "Clarify the decision it supports and who will use it", "Add every available metric", "Choose the BI tool"], a: 1, why: "A dashboard without a decision becomes a data dump. Ask what action changes when the number moves." },
  { d: "bi", lvl: 1, q: "A bar chart's y-axis starts at 95 instead of 0. The effect is:", o: ["More precision", "It exaggerates small differences", "Nothing, bars are relative", "It fixes outliers"], a: 1, why: "Bar length encodes value from zero, so truncation misleads. Lines can use a non-zero baseline." },
  { d: "bi", lvl: 2, q: "What is the strongest structure for presenting a finding to executives?", o: ["Method, data, results, then recommendation", "Answer first, then evidence, then the ask", "Every chart you made", "Chronological story of your analysis"], a: 1, why: "Lead with the so-what. Executives can drill into evidence if they want it." },
  { d: "bi", lvl: 3, q: "In Power BI, how does a DAX measure differ from a calculated column?", o: ["Measures are stored per row at refresh; columns are not", "Measures compute at query time in the current filter context; columns are stored per row at refresh", "They are identical", "Columns respond to slicers; measures do not"], a: 1, why: "Measures react to slicers and filters because they evaluate on demand. Columns materialize in the model and add size." },
  { d: "bi", lvl: 2, q: "Finance says your revenue number does not match theirs. What do you check first?", o: ["Assume they are wrong", "Definitions, grain, filters, date logic and time zone", "Restart the dashboard", "Switch to a different chart"], a: 1, why: "Most mismatches come from different definitions: gross vs net, booking vs recognized, calendar vs fiscal period. Reconcile line by line." },
  { d: "bi", lvl: 2, q: "In a star schema, where do order amounts and quantities live?", o: ["In dimension tables", "In the fact table", "In a lookup view only", "In every table"], a: 1, why: "Facts hold measurable events at a declared grain. Dimensions describe who, what, where and when." },

  /* Behavioral, case and AI */
  { d: "beh", lvl: 1, q: "In a STAR answer, which part should get the most airtime?", o: ["Situation", "Task", "Action and your specific contribution", "A long list of tools"], a: 2, why: "Interviewers evaluate what you did and what changed. Keep the setup to two sentences and quantify the result." },
  { d: "beh", lvl: 1, q: "A strong 'Tell me about yourself' follows which shape?", o: ["Childhood to present", "Present, relevant past, why this role (about 90 seconds)", "A recital of your resume", "Only your education"], a: 1, why: "Open with what you do now, add two proof points, close on why this role is the natural next step." },
  { d: "beh", lvl: 2, q: "Asked 'How many coffees are sold in NYC per day?' your first move is:", o: ["Shout a number", "Clarify scope, then structure assumptions and compute out loud", "Say you cannot know", "Ask to Google it"], a: 1, why: "The interviewer scores your structure, sanity checks and communication, not the number. State assumptions and round sensibly." },
  { d: "beh", lvl: 2, q: "A column is 30% missing. Best first response?", o: ["Drop the column", "Fill with zero", "Investigate why it is missing before choosing to drop or impute", "Ignore it"], a: 2, why: "Missing completely at random, at random and not at random call for different treatments. Document the choice and test sensitivity." },
  { d: "beh", lvl: 3, q: "An AI assistant gives you an insight and a SQL query. How do you validate it?", o: ["Trust it if it sounds confident", "Re-run on source data, reconcile totals, test edge cases and sanity-check magnitudes", "Ask the AI if it is sure", "Only check the chart"], a: 1, why: "Treat AI output as a draft from a fast junior analyst. Also keep sensitive data out of prompts per company policy." },
  { d: "beh", lvl: 2, q: "Weekly signups dropped 20%. What do you check first?", o: ["Fire the marketing lead", "Data pipeline and tracking changes, then segment by channel, device and region", "Run a new campaign", "Wait a week"], a: 1, why: "Rule out measurement problems first, then find where in the funnel and which segment moved, then form hypotheses." },
  { d: "beh", lvl: 2, q: "Three stakeholders each say their request is urgent. Best approach?", o: ["Do them in order received", "Assess impact and effort, align on priority with a decision-maker, and communicate trade-offs", "Work nights on all three", "Pick your favorite"], a: 1, why: "Show a simple impact versus effort view and ask the owner to rank. Transparency beats silent heroics." },
  { d: "beh", lvl: 1, q: "A good answer to 'What is your weakness?' is:", o: ["I work too hard", "A real, bounded weakness plus what you are doing about it", "I have none", "A fatal flaw for this job"], a: 1, why: "Pick something genuine and not core to the role, then show concrete improvement." }
];

/* 60-second speed round: statement, is it true? */
const SPEED = [
  ["WHERE can filter on an aggregate such as COUNT(*).", false, "Use HAVING for aggregates."],
  ["UNION ALL is generally faster than UNION.", true, "It skips de-duplication."],
  ["COUNT(*) ignores rows with NULL values.", false, "COUNT(column) ignores NULLs; COUNT(*) counts rows."],
  ["A LEFT JOIN returns all rows from the left table.", true, "Unmatched right columns are NULL."],
  ["A p-value is the probability that the null hypothesis is true.", false, "It is P(data this extreme | H0)."],
  ["Higher statistical power means a lower Type II error rate.", true, "Power equals 1 minus beta."],
  ["Correlation proves causation if r is above 0.9.", false, "Confounders can create strong correlations."],
  ["The median is robust to outliers.", true, "Extreme values barely move it."],
  ["A 95% confidence interval means a 95% chance the true value is inside this one interval.", false, "It describes the long-run coverage of the procedure."],
  ["Stopping an A/B test the moment it hits p < 0.05 keeps the false positive rate at 5%.", false, "Peeking inflates it."],
  ["VLOOKUP can return a value from a column left of the lookup column.", false, "Use XLOOKUP or INDEX-MATCH."],
  ["pandas merge defaults to an inner join.", true, "Pass how= to be explicit."],
  ["Row-wise apply is usually faster than vectorized operations.", false, "Vectorized code is far faster."],
  ["Set lookups are O(1) on average in Python.", true, "Hash-based."],
  ["Bar charts should start at zero.", true, "Length encodes value."],
  ["A pie chart is the best choice for comparing 12 categories.", false, "Use sorted bars."],
  ["A DAX measure is evaluated in the current filter context.", true, "That is why it reacts to slicers."],
  ["In a star schema, facts hold measurements and dimensions hold descriptors.", true, "Grain defines the fact table."],
  ["A sample ratio mismatch is a sign to trust the A/B result more.", false, "It signals broken assignment or logging."],
  ["Mean imputation preserves the variance of a column.", false, "It shrinks variance."],
  ["Wrapping an indexed column in a function can stop the index being used.", true, "The filter becomes non-sargable."],
  ["RANK() never leaves gaps after ties.", false, "DENSE_RANK has no gaps."],
  ["In a STAR answer the Action should be about your own contribution.", true, "Say I, not we, where accurate."],
  ["Testing 20 metrics at alpha 0.05 gives about one expected false positive.", true, "Correct for multiple comparisons."]
];

/* match games: scenario to best answer */
const TESTPICK = {
  title: "Test Picker",
  blurb: "Pick the statistical approach an interviewer expects.",
  opts: ["Two-proportion z-test", "Two-sample t-test", "Paired t-test", "Chi-square test of independence", "One-way ANOVA", "Mann-Whitney U", "Pearson correlation"],
  items: [
    ["Compare conversion rates (clicked or not) between control and variant.", 0, "Binary outcome in two independent groups."],
    ["Compare mean order value between two independent customer groups, roughly normal.", 1, "Continuous outcome, two independent groups."],
    ["Same 40 stores measured before and after a layout change.", 2, "Paired measurements on the same units."],
    ["Is plan type (free, pro, team) associated with channel (organic, paid, referral)?", 3, "Two categorical variables."],
    ["Compare average session time across four app versions.", 4, "Continuous outcome, three or more groups."],
    ["Compare skewed wait times between two clinics, small samples.", 5, "Non-parametric alternative to the t-test."],
    ["Measure the linear relationship between ad spend and weekly sales.", 6, "Two continuous variables."],
    ["Test whether the share of users who churn differs between two onboarding flows.", 0, "Binary outcome again."]
  ]
};

const CHARTPICK = {
  title: "Chart Match",
  blurb: "Choose the clearest visual for each business question.",
  opts: ["Line chart", "Sorted bar chart", "Scatter plot", "Histogram", "Box plot", "Funnel or waterfall", "Heatmap"],
  items: [
    ["Weekly active users over the last 18 months.", 0, "Trend over time."],
    ["Revenue by product category, 15 categories.", 1, "Ranked comparison."],
    ["Relationship between discount depth and units sold per SKU.", 2, "Two continuous variables."],
    ["Distribution of delivery times.", 3, "Shape of one variable."],
    ["Compare delivery time spread across five warehouses.", 4, "Median, spread and outliers per group."],
    ["Where users drop between landing, signup and first purchase.", 5, "Stepwise loss."],
    ["Order volume by day of week and hour.", 6, "Two categories and an intensity."],
    ["Bridge from last quarter's revenue to this quarter's by driver.", 5, "A waterfall explains change."]
  ]
};

/* clause ordering game */
const ORDERGAME = [
  { sql: ["FROM", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY", "LIMIT"], tip: "Logical execution order. This is why a WHERE clause cannot see a SELECT alias." },
  { sql: ["FROM / JOIN", "ON", "WHERE", "GROUP BY", "WINDOW functions", "SELECT", "DISTINCT"], tip: "Window functions run after grouping and filtering, which is why you cannot filter on them in WHERE. Wrap in a CTE." }
];

/* case drills: market-context example per case */
const CASES = [
  { id: "ecom", title: "Checkout conversion fell 8%", industry: "E-commerce and retail",
    trend: "Retailers are adding wallet and buy-now-pay-later options and building retail media networks, so checkout and ad-funnel analytics are hot topics.",
    scenario: "Mobile checkout conversion dropped from 3.1% to 2.85% over two weeks. Leadership wants to know why and what to do.",
    steps: ["Confirm it is real: check tracking, bot filters, a release log", "Decompose the funnel: cart, shipping, payment, confirm", "Segment: device, browser, payment method, new vs returning, geo", "Form hypotheses: payment provider error, new shipping fee, page speed", "Size the loss and recommend a fix or a rollback test"],
    metrics: ["Funnel step conversion", "Payment error rate", "Page load p75", "Revenue per session"],
    pitfalls: ["Blaming seasonality without checking last year", "Ignoring that mix shift can mimic a drop"],
    follow: ["How would you A/B test the fix?", "What guardrail metrics matter?"] },
  { id: "stream", title: "Subscriber churn is rising", industry: "Streaming and subscription media",
    trend: "Streaming services are leaning on ad-supported tiers and paid-sharing rules, which changes who churns and how you measure lifetime value.",
    scenario: "Monthly churn rose from 4.0% to 5.2% after a price change. Should the price change be reversed?",
    steps: ["Define churn and the window precisely", "Compare cohorts by plan, tenure and acquisition source", "Use a survival or retention curve, not one average", "Estimate price elasticity with a holdout if one exists", "Recommend: keep, segment pricing, or roll back, with a revenue impact range"],
    metrics: ["Retention by cohort", "ARPU", "Lifetime value", "Downgrade rate"],
    pitfalls: ["Treating all churn as equal", "Ignoring plan downgrades as a leading signal"],
    follow: ["What would a clean experiment look like?", "How do you handle seasonality of content releases?"] },
  { id: "health", title: "Telehealth appointment no-shows", industry: "Health tech and care delivery",
    trend: "Virtual care and remote monitoring keep growing, and health systems want engagement analytics that cut missed visits while protecting patient privacy.",
    scenario: "No-show rate for virtual visits is 18%, higher than in-person. Reduce it.",
    steps: ["Define a no-show and clean scheduling data", "Profile by lead time, day, reminder type, provider and visit type", "Build a simple risk model or rule-based flag", "Design an intervention test: reminder timing or channel", "Report lift, cost per recovered visit, and equity checks across groups"],
    metrics: ["No-show rate", "Reminder response rate", "Fill rate", "Cost per recovered visit"],
    pitfalls: ["Using sensitive attributes carelessly", "Optimizing the rate while hurting access"],
    follow: ["How do you protect patient data in the analysis?", "How do you show fairness across groups?"] },
  { id: "fin", title: "Onboarding drop-off in a banking app", industry: "Fintech",
    trend: "Fintechs are racing to cut verification friction while fraud pressure rises, so teams balance conversion against risk.",
    scenario: "A new ID verification step cut fraud by 12% but sign-up completion fell 9 points.",
    steps: ["Quantify both sides in dollars: fraud loss avoided vs lifetime value lost", "Segment completion by device, document type and country", "Find the friction point with step-level timing", "Propose tiered verification: low-risk users skip a step", "Design a test with fraud and conversion as dual primary metrics"],
    metrics: ["Completion rate", "Fraud loss rate", "Approval time", "Cost per verified user"],
    pitfalls: ["Optimizing one metric alone", "Fraud labels arrive late, so measure with lag"],
    follow: ["Which metric is primary and why?", "How long must the test run given delayed labels?"] },
  { id: "saas", title: "Did the AI copilot feature help?", industry: "SaaS and AI products",
    trend: "Software vendors are shipping generative AI copilots and now must prove adoption and outcomes, not just usage.",
    scenario: "A copilot launched to all users. Usage is 22% weekly. Prove whether it drives retention.",
    steps: ["Define adoption and the outcome metric before looking", "Note selection bias: power users adopt first", "Use a staggered rollout, holdout, or matching on pre-period behavior", "Measure task time saved and downstream retention", "Report effect with a confidence interval and limits"],
    metrics: ["Weekly adopters", "Task completion time", "Retention at 90 days", "Support tickets per user"],
    pitfalls: ["Comparing adopters to non-adopters naively", "Novelty effect inflating week one"],
    follow: ["How do you handle a feature already shipped to everyone?", "What does a good counterfactual look like here?"] },
  { id: "gov", title: "Slow 311 service responses", industry: "Public sector and civic analytics",
    trend: "Cities publish open data portals and use dashboards for service delivery, so analysts are expected to turn public datasets into equity-aware insight.",
    scenario: "Median time to close noise complaints rose 30% year over year. The deputy mayor wants a briefing.",
    steps: ["Clarify definitions: open to close, business hours or not", "Check data changes in how requests are logged", "Break down by borough, agency, complaint type and season", "Check equity: are some areas waiting longer", "Brief with one headline, two charts and a recommended action"],
    metrics: ["Median and p90 time to close", "Backlog size", "Reopen rate", "Requests per capita"],
    pitfalls: ["Reporting only the mean", "Ignoring reporting bias across neighborhoods"],
    follow: ["How would you present this to a non-technical audience?", "What data limits would you flag?"] }
];

/* talking guides */
const GUIDES = [
  { id: "intro", title: "Tell me about yourself", tag: "Behavioral",
    rows: [["Present", "Role, domain and the kind of problems you solve now"], ["Past", "Two proof points with numbers, at least one that fits this job"], ["Future", "Why this role and company is the logical next step"]],
    say: "Right now I [what you do]. Before that I [proof point with a number]. I am excited about this role because [specific reason tied to the team's data problems].",
    example: "Example shape: MBA plus a Master's in Data Analytics, startup ecosystem experience building funding models, now targeting analytics roles in tech or the public sector where I can turn messy data into decisions.",
    avoid: ["Reciting the resume", "Going over two minutes"] },
  { id: "star", title: "STAR stories bank", tag: "Behavioral",
    rows: [["Situation + Task", "Two sentences: context and your responsibility"], ["Action", "Three to four steps, using I, with the reasoning behind each"], ["Result", "Number, time saved, decision made, and what you learned"]],
    say: "The situation was [x]. My task was [y]. I did A, then B, because [reason]. As a result [metric]. Next time I would [lesson].",
    example: "Prepare 6 stories: conflict, ambiguity, mistake, influencing without authority, tight deadline, data quality problem.",
    avoid: ["We did everything", "No measurable result"] },
  { id: "sqltalk", title: "Talking through a SQL problem", tag: "SQL",
    rows: [["Clarify", "Grain of each table, keys, NULLs, date ranges"], ["Plan", "Say the output columns, joins and filters before typing"], ["Build", "CTEs in small steps, test each with a row count"], ["Check", "Edge cases: ties, duplicates, empty groups, time zones"]],
    say: "Before I write anything, can I confirm the grain? I will start with a CTE for X, check the row count, then join to Y and aggregate.",
    example: "Keep a mental template: CTE for cleaned events, CTE for the metric, final select with window ranking.",
    avoid: ["Silent typing", "SELECT * with no grain check"] },
  { id: "abtalk", title: "Walking through an experiment", tag: "Stats",
    rows: [["Hypothesis", "What changes and what you expect"], ["Metric", "One primary, a few secondary, guardrails"], ["Design", "Unit, randomization, sample size, duration"], ["Validity", "SRM check, novelty, multiple comparisons"], ["Decision", "Effect with interval, business impact, ship or iterate"]],
    say: "My primary metric is X with guardrails Y and Z. I would size the test for a minimum detectable effect of N and run it a full business cycle.",
    example: "Always give the interval, not just the p-value.",
    avoid: ["Peeking", "Declaring a winner on a secondary metric"] },
  { id: "pytalk", title: "Cleaning messy data out loud", tag: "Python",
    rows: [["Profile", "Shape, dtypes, missing share, duplicates, ranges"], ["Fix", "Types, trimming, standardizing categories, dates"], ["Decide", "Drop, impute or flag, with a reason"], ["Validate", "Assertions and before/after row counts"]],
    say: "First I profile the data, then I handle the biggest issues, and I keep a log of every change so the result is reproducible.",
    example: "Mention a function or notebook cell that you could reuse as an automated pipeline.",
    avoid: ["Silently dropping rows", "Mean-filling everything"] },
  { id: "story", title: "Presenting an insight", tag: "BI",
    rows: [["Headline", "The answer in one sentence"], ["Evidence", "Two charts at most, each with a title that states the point"], ["So what", "Impact in dollars, users or time"], ["Ask", "Decision, owner and date"]],
    say: "Our top finding is X. It matters because Y. I recommend Z, and I need a decision by D.",
    example: "Title charts as claims: Mobile checkout fell 12% after the March release.",
    avoid: ["Method before message", "Ten charts, no recommendation"] },
  { id: "ai", title: "Talking about AI in your workflow", tag: "AI",
    rows: [["Use", "Drafting queries, explaining errors, boilerplate, summarizing"], ["Verify", "Re-run against source, reconcile totals, test edge cases"], ["Protect", "No sensitive data in prompts; follow policy"], ["Own", "You are accountable for the final answer"]],
    say: "I use AI as a fast first draft, then I verify every query and number against the source before it reaches a stakeholder.",
    example: "Give one concrete example where AI saved time and one where you caught an error.",
    avoid: ["Claiming AI replaces judgment", "Pasting confidential data"] },
  { id: "ask", title: "Questions to ask them", tag: "Closing",
    rows: [["Team", "How do analysts and decision makers work together?"], ["Data", "What are the biggest data quality or access challenges?"], ["Impact", "What does success look like in the first 90 days?"], ["Growth", "How are analytics skills developed here?"]],
    say: "What is the most important decision this team will support in the next quarter?",
    example: "Ask 2 or 3, tied to something you researched.",
    avoid: ["No questions", "Asking only about perks"] }
];

/* AI coach agents. Each is a system brief used with the viewer's own Claude. */
const AGENTS = [
  { id: "sql", name: "SQL Interviewer", d: "sql", intro: "Live SQL round with hints, follow-ups and a scorecard.",
    start: "Start the interview now.",
    prompt: "You are a senior analytics interviewer running a live SQL round for a data analyst candidate. Rules: 1) Open by showing a small schema (2-3 tables with columns, grain and a few sample rows) from a realistic business such as e-commerce, streaming or a city services portal. 2) Ask ONE question at a time, starting easy and escalating: aggregation, joins, window functions, then a performance or edge-case follow-up. 3) After each candidate answer, evaluate correctness, edge cases (NULLs, ties, duplicates), readability and how well they explained their thinking. 4) Give a hint only if asked or if they are stuck after one try. 5) After 5 questions, give a scorecard table with ratings out of 5 for Correctness, Communication, Edge cases and Optimization, plus 3 concrete improvements. Plain text, short sentences, SQL in plain lines. Keep each turn under 180 words." },
  { id: "stat", name: "Stats and Experiment Coach", d: "stat", intro: "A/B test design, interpretation and traps, as a case conversation.",
    start: "Begin with an experiment scenario.",
    prompt: "You are an experimentation lead interviewing a data analyst candidate. Start with a realistic product scenario (for example a checkout redesign or a new onboarding flow) and ask the candidate to design the test. Probe in turn: hypothesis, primary and guardrail metrics, unit of randomization, sample size and power, duration, validity checks (sample ratio mismatch, novelty effect, peeking, multiple comparisons) and how they would decide. When they give results, ask them to interpret a p-value and confidence interval in plain English. Push back on weak reasoning politely. Ask ONE question per turn. After 6 turns, give a scorecard with ratings out of 5 for Design, Statistical reasoning, Pitfall awareness and Business judgment, plus 3 next steps. Plain text. Under 180 words per turn." },
  { id: "py", name: "Python and Excel Pair Partner", d: "py", intro: "Messy-data cleaning exercises in pandas and spreadsheet formulas.",
    start: "Give me the first exercise.",
    prompt: "You are a technical interviewer running a data cleaning and analysis exercise. Describe a small messy dataset in text (5 to 8 rows with duplicates, inconsistent categories, missing values and mixed date formats) and ask the candidate how they would clean and analyze it in pandas, then how they would do the same quickly in Excel (XLOOKUP, SUMIFS, pivot tables, Power Query). Ask ONE task at a time. Evaluate approach, correctness, vectorization versus loops, handling of missing data, and validation. Offer a hint only when asked. After 5 tasks, give a scorecard table out of 5 for Cleaning, Code quality, Spreadsheet fluency and Validation, plus 3 improvements. Plain text with code on separate lines. Under 180 words per turn." },
  { id: "bi", name: "BI and Storytelling Coach", d: "bi", intro: "Chart critiques, KPI design and executive-ready narratives.",
    start: "Start the session.",
    prompt: "You are a BI lead coaching a data analyst candidate on dashboards and storytelling. In each round describe a business question and a data situation in words (or describe a flawed chart), then ask the candidate to choose the chart, define KPIs, fix the problem or write the headline for an executive. Cover: chart selection, misleading axes, KPI definitions and grain, Power BI or Tableau concepts (measures vs columns, filters), star schemas, and reconciling numbers with finance. Evaluate whether they lead with the answer, quantify impact and propose an action. Ask ONE question per turn, and after 5 rounds give a scorecard out of 5 for Visual choice, Metric rigor, Narrative and Stakeholder handling, plus 3 improvements. Plain text. Under 180 words per turn." },
  { id: "beh", name: "Behavioral Mock Interviewer", d: "beh", intro: "STAR drills with sharp follow-ups and rewrite suggestions.",
    start: "Begin the behavioral interview.",
    prompt: "You are a hiring manager running a behavioral interview for a data analyst role. Ask ONE behavioral question at a time (tell me about yourself, a conflict, a mistake, ambiguity, influencing without authority, prioritizing, a data quality problem). After each answer, give: a short score out of 5, what worked, what is missing in STAR terms (Situation, Task, Action, Result), whether the result was quantified, and a tighter rewrite of the weakest sentence. Then ask a probing follow-up before moving on. After 5 questions, give a final table of scores and the 3 habits to fix. Plain text. Under 200 words per turn." },
  { id: "case", name: "Case Study Interviewer", d: "beh", intro: "Metric drops, estimation and business cases with live pushback.",
    start: "Give me a case.",
    prompt: "You are a business analytics interviewer running a case. Pick one of: a metric drop (for example signups or checkout conversion fell), a feature impact question, or an estimation question. Reveal data only when the candidate asks for it, in small realistic tables. Reward structure: clarifying questions, a metric tree, segmentation, hypotheses, prioritization, a recommendation and next steps. Interrupt politely with a challenge if reasoning skips steps. Ask ONE thing per turn. After about 8 turns, give a scorecard out of 5 for Structure, Analytical depth, Business sense and Communication, plus 3 improvements. Mention one relevant current industry trend as context when you introduce the case. Plain text. Under 180 words per turn." }
];
