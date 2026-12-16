// Lesson and mission content for the prototype.
// Each lesson: explain (short) -> do (practice) -> check. Task ids match public.learn_tasks.

export const PLANS = [
  {
    id: 'basic', name: 'Basic', tag: 'AI from zero', price: '₹299 one-time · first 3 lessons free',
    blurb: 'What AI actually is, how to talk to it, and the files and tools it works with. No setup needed: just a free Claude account.',
    open: true,
    lessons: ['basic-1', 'basic-5', 'basic-7'],
    upcoming: ['How an LLM “thinks”', 'Claude, ChatGPT, Gemini: which when', 'Prompting properly', 'Projects and artifacts', 'MCP and connectors', 'Agents', 'Safety and privacy'],
  },
  {
    id: 'dashboards', name: 'AI Business Dashboards', tag: 'For analysts, Excel & Power BI users', price: '₹1,499 · needs Basic',
    blurb: 'Run a pretend business with real data. Find what the numbers say, build the dashboard, deploy it.',
    open: true,
    lessons: ['cafe-mission'],
    upcoming: ['Clinic: why do referrals convert?', 'Green Basil: is the ad spend working?', 'Deploy: your live dashboard'],
  },
  { id: 'office', name: 'AI for Office & Admin', tag: 'Admin, back office, coordinators', price: 'Coming soon', blurb: 'Reports, emails and documents done with AI, in an office-style sandbox.', open: false },
  { id: 'hr', name: 'AI for HR', tag: 'HR, recruiters', price: 'Coming soon', blurb: 'Hiring pipeline, leave reports and CV screening with AI.', open: false },
  { id: 'accounts', name: 'AI for Accounts', tag: 'Accountants, CA staff', price: 'Coming soon', blurb: 'Reconciliation, GST summaries and client reports with AI.', open: false },
  { id: 'builder', name: 'AI Builder', tag: 'Engineers', price: 'Coming soon', blurb: 'Claude Code, GitHub, your own MCP server, deployed.', open: false },
];

export const LESSONS = {
  'basic-1': {
    plan: 'basic', number: 1, title: 'AI, ML, LLM, agent: what’s the difference?', minutes: 10,
    explain: `
<p>People use these words as if they mean the same thing. They don’t, and knowing the difference tells you what a tool can and can’t do.</p>
<div class="nest">
  <div class="ring r1"><b>AI</b> the whole field: any software that does something we’d call “smart”.
    <div class="ring r2"><b>Machine learning (ML)</b> software that learns patterns from data instead of following hand-written rules.
      <div class="ring r3"><b>LLM</b> (large language model) an ML model trained on huge amounts of text. It reads and writes language. Claude, ChatGPT and Gemini are LLMs.
        <div class="ring r4"><b>Agent</b> an LLM given tools and a goal. It plans, takes steps (search, open files, send, run code), checks the result and keeps going.</div>
      </div>
    </div>
  </div>
</div>
<p>And outside the circles: <b>rule-based software</b>, where a person wrote every rule (a calculator, an Excel formula). Useful, but it never learns.</p>
<p class="tip">Quick test: <i>Does it follow fixed rules?</i> Rule-based. <i>Does it predict from past data?</i> ML. <i>Does it read and write language?</i> LLM. <i>Does it take actions by itself to reach a goal?</i> Agent.</p>`,
    practice: {
      type: 'sort', task: 'basic-1-sort',
      prompt: 'Put each example in the right box.',
      options: ['Rule-based', 'Machine learning', 'LLM', 'Agent'],
      items: [
        ['An Excel formula that adds 18% GST', 'Rule-based'],
        ['Netflix’s “Because you watched…” row', 'Machine learning'],
        ['Claude drafting a cover letter from your CV', 'LLM'],
        ['Gmail moving a scam email to Spam', 'Machine learning'],
        ['An assistant that reads your inbox, finds a free slot and books the meeting', 'Agent'],
        ['A calculator app', 'Rule-based'],
        ['Claude answering “what is GST?” in a chat', 'LLM'],
        ['Claude Code fixing a bug, running the tests and saving the change', 'Agent'],
        ['Your bank flagging an unusual card payment', 'Machine learning'],
      ],
    },
  },

  'basic-5': {
    plan: 'basic', number: 5, title: 'Files AI loves: .md and .csv', minutes: 12,
    explain: `
<p>AI tools read and write plain-text files best. Two you’ll meet everywhere:</p>
<p><b>.md (Markdown)</b> is plain text with a few symbols for structure. <code>#</code> makes a heading, <code>-</code> makes a bullet, <code>**bold**</code> makes bold. Claude’s instructions, Skills and notes are all Markdown files.</p>
<pre class="sample"># Weekly sales report
Prepared every Monday for the owner.

## What to include
- Total sales for the week
- Top 3 products
- Anything unusual</pre>
<p><b>.csv (comma-separated values)</b> is a table saved as text: one row per line, columns separated by commas. Every spreadsheet can save as CSV, and Claude can analyse one you upload.</p>
<pre class="sample">product,category,price_inr
Filter Coffee,Coffee,60
Cappuccino,Coffee,160</pre>
<p class="tip">Why it matters: a Word or PDF file hides its structure. Markdown and CSV show it, so AI understands them reliably, and so do you.</p>`,
    practice: {
      type: 'markdown', task: 'basic-5-markdown',
      prompt: 'Write a Markdown note about your own job: what you do every week. It needs <b>one # heading</b>, <b>at least one ## sub-heading</b> and <b>at least three bullet points</b>.',
      starter: '# \n\n',
      filename: 'my-week.md',
    },
  },

  'basic-7': {
    plan: 'basic', number: 7, title: 'What is a Skill?', minutes: 15,
    explain: `
<p>A <b>Skill</b> is a set of instructions you write once, and Claude uses whenever the task comes up. Instead of explaining “how we do the weekly report” every time, you save it as a Skill.</p>
<p>A Skill is a folder with a file called <code>SKILL.md</code>. The top of the file, between two <code>---</code> lines, tells Claude <b>what the skill is called</b> and <b>when to use it</b>. Below that are the instructions, in plain Markdown.</p>
<pre class="sample">---
name: weekly-sales-report
description: Use when asked for the weekly sales report. Turns the week's orders CSV into a one-page summary for the owner.
---

# Weekly sales report

1. Total the net sales for the week.
2. List the top 3 products by revenue.
3. Compare with last week and point out anything unusual.
4. Keep it under 150 words, in plain English.</pre>
<p class="tip">The <b>description</b> matters most. Claude reads it to decide <i>when</i> to use the skill, so say clearly what situation it’s for.</p>`,
    practice: {
      type: 'skill', task: 'basic-7-skill',
      prompt: 'Write a <code>SKILL.md</code> for something you do at work again and again (a report, an email, a checklist). The checker looks for: the <code>---</code> block at the top, a <code>name</code> in lowercase-with-hyphens, a <code>description</code> that says when to use it, and at least three lines of instructions.',
      starter: '---\nname: \ndescription: \n---\n\n# \n\n',
      filename: 'SKILL.md',
      tryIt: [
        'Open claude.ai and go to <b>Settings → Capabilities → Skills</b> (the menu names can change; look for Skills).',
        'Save your SKILL.md inside a folder named after the skill, zip the folder and upload it.',
        'Start a new chat and ask for the task in your own words. Watch Claude pick up your skill.',
      ],
    },
  },

  'cafe-mission': {
    plan: 'dashboards', number: 1, title: 'Filter & Fold Café: how healthy is the regulars base?', minutes: 45, mission: true,
    explain: `
<div class="brief">
  <div class="brief-from">Client brief · Filter & Fold Café, Chennai (fictional)</div>
  <p>“We feel like the same faces keep coming back, but I can’t prove it. Before I spend on a loyalty card, tell me how many of our customers are regulars, what sells best, and how much people spend per visit.” <span class="who">Owner</span></p>
</div>
<p><b>Your sandbox:</b> six months of the café’s real-looking data (June to November 2026). Download the four files and upload them to <b>your own Claude</b> chat. Ask Claude to explore them with you.</p>
<ul class="files">
  <li><a href="data/cafe/orders.csv" download>orders.csv</a> one row per order (15,839 orders). Empty customer_id = walk-in customer, not identified.</li>
  <li><a href="data/cafe/order_items.csv" download>order_items.csv</a> what was in each order</li>
  <li><a href="data/cafe/products.csv" download>products.csv</a> menu with prices and costs</li>
  <li><a href="data/cafe/customers.csv" download>customers.csv</a> known customers and how they heard of the café</li>
</ul>
<p class="tip">Don’t just ask Claude for the answer. Ask it to <b>show how it worked it out</b>, and check the logic. A wrong definition gives a confident wrong number. That’s the real skill here.</p>`,
    practice: {
      type: 'questions',
      prompt: 'Answer the owner’s three questions. Each answer is checked against the data.',
      questions: [
        { task: 'cafe-1-repeat', q: 'Repeat-customer rate in <b>October 2026</b>', hint: 'Of the identified customers (customer_id not empty) who ordered at least once in October, what % ordered two or more times in October?', placeholder: 'e.g. 37.5%' },
        { task: 'cafe-2-top', q: 'Top product by revenue in <b>November 2026</b>', hint: 'Revenue = qty × unit_price_inr from order_items, for orders placed in November. Give the product name.', placeholder: 'Product name' },
        { task: 'cafe-3-aov', q: 'Average order value in <b>November 2026</b> (₹)', hint: 'Total net_inr of all November orders ÷ number of November orders, walk-ins included.', placeholder: 'e.g. 250' },
      ],
      next: 'Next in the full plan: turn these into a live dashboard the owner checks every morning, then deploy it to your portfolio page.',
    },
  },
};
