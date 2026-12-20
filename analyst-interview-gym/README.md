# Analyst Interview Gym

**A practice gym for data analyst interviews: quizzes, games, industry cases, talking guides and six AI interview coaches.**

Live app: `[add link]` · Built by Smty · Reference: DataCamp's guide to data analyst interviews

---

## Why preparation is the job before the job

Analyst interviews do not only test whether your query runs. They test how you think out loud, how you handle ambiguity, and whether you can turn a number into a decision. That is a performance skill, and performance skills improve with reps, not reading.

- **Technical screens grade communication.** A correct query explained badly scores lower than a slightly flawed one explained well.
- **Loops are layered.** HR screen, hiring manager, technical screen, then business cases or a panel. Each layer needs a different mode of answering.
- **Tools keep shifting.** Employers now expect you to use AI assistants and to prove you can verify what they produce.

| Market signal | Why it raises the bar for candidates |
|---|---|
| BI tools shipping AI copilots (Power BI, Tableau) | Interviewers ask how you validate AI-generated insight, not just whether you can build a chart |
| Experiment-driven product teams in e-commerce and streaming | Stats and A/B design questions appear even in analyst, not only data scientist, loops |

## What is inside

| Section | What you do | Why it works |
|---|---|---|
| Roadmap | See the 5-stage loop, tick topic checklists, follow a 2-week sprint | Turns a vague goal into a plan |
| Drill | 40 questions across SQL, Stats and Experimentation, Python and Spreadsheets, BI and Storytelling, Behavioral and Case | Retrieval practice with explanations you can say out loud |
| Games | Speed Round, Test Picker, Chart Match, Query Order | Short, high-repetition loops that build recall |
| Cases | 6 industry cases: e-commerce, streaming, health tech, fintech, SaaS AI, public sector | Practice structuring a business problem |
| Talking guides | Scripts for intro, STAR, SQL, experiments, data cleaning, storytelling, AI use, closing questions | Gives you a structure so you do not freeze |
| AI coaches | Six role-played interviewers with scorecards | Realistic pressure and specific feedback |

## Mental models that keep you on the plan

| Model | The idea | How to use it here |
|---|---|---|
| Deliberate practice | Improve by working just past your current ability, with feedback | Start each session on your weakest topic, not your favorite |
| Spaced repetition and interleaving | Revisit material over days and mix topics | Use the Missed review mode, then switch topics every round |
| If-then plans (implementation intentions) | Decide the trigger in advance | "If it is 8:00 and my coffee is ready, I do one 8-question round" |
| Track inputs, not outcomes | You control reps, not the offer | Judge your week by sessions completed, not by how you feel |
| Minimum viable day | Never zero | On a bad day, do one Speed Round. The streak survives |
| Intention before action | Name the single skill you are training before you start | One sentence: "Today I practice explaining a LEFT JOIN trap" |

## Tracking system

The app keeps your numbers in your browser. Copy them into a weekly note.

| Metric | Where to read it | Target |
|---|---|---|
| Sessions per week | Your calendar or habit tracker | 5 or more |
| Quiz accuracy per topic | Roadmap, readiness meters | 80% or higher before moving on |
| Missed questions cleared | Drill, Missed mode | Zero by the end of each week |
| STAR stories rehearsed | Talking guides checklist | 6 |
| AI coach sessions completed | Your weekly note | 3 per week, each with a scorecard saved |

**Weekly review (15 minutes, same time each week):**
1. Read your weakest topic's accuracy and missed list.
2. Pick one fix and write the if-then plan for it.
3. Paste the best and worst coach scorecard into your notes and name one habit to change.

## Using the AI coaches well

| Coach | Best used | Prompt tip |
|---|---|---|
| SQL Interviewer | After the SQL drills | Talk through your approach before writing code |
| Stats and Experiment Coach | After Test Picker | Give the interval, not only the p-value |
| Python and Excel Pair Partner | When you have a messy dataset | Say what you would validate after cleaning |
| BI and Storytelling Coach | Before presentations | Lead with the answer, then the evidence |
| Behavioral Mock Interviewer | Twice a week | Answer in STAR order with a number in the Result |
| Case Study Interviewer | Weekly | Ask clarifying questions before you structure |

**Rules of engagement**
- Answer first, ask for a hint second.
- Always request the scorecard at the end, and save it.
- Verify technical claims the coach makes, the same way you would verify any AI output.
- Keep confidential, personal or employer data out of every prompt.
- Each coach prompt is included in the app, so you can reuse it in your own Claude project.

## Quickstart

1. Open the Roadmap and tick what you already know.
2. Run one Drill round on your weakest topic.
3. Play one game.
4. Run one AI coach session and save the scorecard.
5. Write your if-then plan for tomorrow.

## Saving progress

- Works without an account: progress stays in your browser.
- Sign in with an email link to sync results and open the Weekly tab: active days vs your goal, accuracy by topic, a 3-line weekly review with an if-then plan, and coach scorecards.
- Export or delete everything any time. See `SETUP_SUPABASE.md`.

## Notes on hosting

- The quizzes, games, cases and guides are static and work anywhere.
- The live AI coaches run through Claude inside claude.ai. On other hosts, the coach tab shows the agent prompt to copy into your own Claude chat.

## Credits

Interview stages and question groups are adapted from DataCamp's data analyst interview guide. Spreadsheet, experimentation and storytelling drills, and all questions in this app, are original.
