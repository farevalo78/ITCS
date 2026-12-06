export const questionGroups = [
  {
    title: "Infrastructure & connectivity",
    questions: [
      ["Is your internet connection reliable enough for daily office and field operations?", "Ask about outages, backup connection and affected work."],
      ["Does Wi-Fi reliably cover the office, warehouse and workshop areas where it is needed?", "Ask about dead zones and guest access."],
      ["Are routers, switches and firewalls inventoried, supported and maintained?", "Ask who manages them and when they were last reviewed."],
      ["Are computers and mobile devices updated and maintained regularly?", "Ask about device age, updates and recurring problems."],
      ["Can field teams securely access the files and applications they need?", "Ask about remote access and jobsite connectivity."],
      ["Is a current inventory of hardware, software and critical systems maintained?", "Ask about owners, warranties and unsupported equipment."]
    ]
  },
  {
    title: "Cybersecurity & endpoint protection",
    questions: [
      ["Is centrally managed endpoint protection installed on business devices?", "Ask who reviews alerts and coverage."],
      ["Are security updates applied within defined timeframes?", "Ask about overdue critical patches."],
      ["Are suspicious emails filtered and reported?", "Ask about phishing and impersonation."],
      ["Do employees receive cybersecurity awareness training?", "Ask about frequency and field staff."],
      ["Are security alerts monitored and escalated?", "Ask about after-hours coverage."],
      ["Are sensitive files and portable devices encrypted?", "Ask about laptops and lost devices."]
    ]
  },
  {
    title: "Identity & access management",
    questions: [
      ["Do employees use multifactor authentication for email and critical applications?", "Ask about accounts with privileged access."],
      ["Are user accounts and permissions reviewed when employees join or leave?", "Ask about shared accounts and offboarding."],
      ["Are administrator accounts separate from everyday accounts?", "Ask about shared administrator credentials."],
      ["Are access rights limited to job responsibilities?", "Ask about subcontractors and external users."],
      ["Are passwords managed using approved secure tools?", "Ask about reuse and shared credentials."],
      ["Is remote access restricted to approved users and devices?", "Ask about VPN, remote desktop and access logs."]
    ]
  },
  {
    title: "Backup & business continuity",
    questions: [
      ["Are important files backed up automatically and are restores tested?", "Ask which plans, quotes and project documents are protected."],
      ["Are backups isolated from production accounts and ransomware?", "Ask about separate credentials and immutable copies."],
      ["Are cloud files and email included in backup coverage?", "Ask about Microsoft 365 or Google Workspace."],
      ["Are recovery time and acceptable data loss targets defined?", "Ask how long operations can stop."],
      ["Is a business continuity plan documented?", "Ask about alternate work locations and manual procedures."],
      ["Are recovery responsibilities and emergency contacts tested?", "Ask about the last exercise."]
    ]
  },
  {
    title: "Cloud, telecom & collaboration",
    questions: [
      ["Do office staff and installers have reliable business communication tools?", "Ask about calls, shared inboxes and missed messages."],
      ["Are cloud services centrally administered?", "Ask about ownership and billing."],
      ["Is external file sharing controlled?", "Ask about drawings shared with clients and vendors."],
      ["Are phone and internet contracts reviewed before renewal?", "Ask about costs, renewal dates and service levels."],
      ["Are software licenses reviewed for unused subscriptions?", "Ask about duplicate tools and inactive users."],
      ["Are cloud and communications services suitable for planned growth?", "Ask about new sites, crews and call capacity."]
    ]
  },
  {
    title: "IT support & service management",
    questions: [
      ["Is there a clear contact and response process when an IT problem occurs?", "Ask who responds and typical business impact."],
      ["Is there a documented process for onboarding new employees to tools and workflows?", "Ask about training and dependence on one person."],
      ["Are support response and resolution expectations defined?", "Ask about service agreements and urgent requests."],
      ["Are recurring IT incidents tracked and addressed?", "Ask about repeat problems and ticket history."],
      ["Are systems proactively monitored for availability and capacity?", "Ask about alerts and maintenance."],
      ["Is there a documented technology budget and replacement plan?", "Ask about upcoming purchases and priorities."]
    ]
  },
  {
    title: "Governance, risk & compliance",
    questions: [
      ["Is someone accountable for cybersecurity and technology risk?", "Ask who approves decisions."],
      ["Are information security policies documented and communicated?", "Ask about acceptable use and data handling."],
      ["Are applicable legal, insurance and customer security requirements identified?", "Ask about contractual obligations; do not determine compliance."],
      ["Are vendor and subcontractor technology risks reviewed?", "Ask about access to systems and data."],
      ["Is there a documented cybersecurity incident response plan?", "Ask about reporting, escalation and communications."],
      ["Are technology risks reviewed periodically with management?", "Ask about risk ownership and follow-up."]
    ]
  },
  {
    title: "Project & field operations",
    questions: [
      ["Can management see the current status of all active jobs in one place?", "Ask for examples of delayed or untracked jobs."],
      ["Are estimates and quotations tracked until approval or rejection?", "Ask how many follow-ups are missed."],
      ["Are installation dates, crews and materials coordinated in a shared process?", "Ask about rescheduling and material shortages."],
      ["Can field staff access current drawings, instructions and job photos?", "Ask how version changes are communicated."],
      ["Are job changes, customer approvals and issues documented consistently?", "Ask about change orders and disputes."],
      ["Are jobsite labor, material usage and actual costs tracked against estimates?", "Ask about cost overruns and reporting delays."]
    ]
  },
  {
    title: "Administration, automation & visibility",
    questions: [
      ["Are invoices and outstanding payments monitored through a defined workflow?", "Ask about overdue accounts and reminders."],
      ["Is customer and project information entered once rather than repeatedly?", "Ask about duplicate entry across Excel and other tools."],
      ["Are routine reminders and follow-ups automated where useful?", "Ask about repetitive emails and manual tasks."],
      ["Does management review basic KPIs such as jobs pending, overdue tasks and collections?", "Ask which numbers they trust and how often they update."],
      ["Are accounting, CRM and project systems integrated where useful?", "Ask about manual transfers and errors."],
      ["Are repetitive workflows reviewed for automation opportunities?", "Ask about approvals, purchase orders and reporting."]
    ]
  },
  {
    title: "Business impact, growth & AI readiness",
    questions: [
      ["Are IT costs tracked and reviewed against business needs?", "Ask about monthly spending and avoid collecting confidential invoices without permission."],
      ["Are downtime and productivity losses measured?", "Ask about affected staff, hours and approximate labor cost."],
      ["Are technology plans aligned with hiring, expansion and new locations?", "Ask about the next 12 months."],
      ["Is employee use of AI governed by clear data protection rules?", "Ask about confidential drawings and customer data."],
      ["Are AI and automation opportunities evaluated for measurable business value?", "Ask about estimating, document processing and scheduling."],
      ["Are employees trained to review AI outputs and use approved tools responsibly?", "Ask about human review and accuracy."]
    ]
  }
];

export const questionCount = questionGroups.reduce((count, group) => count + group.questions.length, 0);

export function summarizeScores(scores) {
  if (!Array.isArray(scores) || scores.length !== questionCount) {
    throw new RangeError(`Expected exactly ${questionCount} assessment responses.`);
  }

  const validScores = new Set(["0", "1", "2", "3", "4", "5", "na", "unknown"]);
  scores.forEach((score, index) => {
    if (!validScores.has(score)) {
      throw new RangeError(`Invalid response for question ${index + 1}.`);
    }
  });

  let questionNumber = 0;
  const groups = questionGroups.map((group) => {
    const questions = group.questions.map(([prompt, followup]) => {
      const score = scores[questionNumber];
      questionNumber += 1;
      return { number: questionNumber, prompt, followup, score };
    });
    const points = questions.reduce((sum, question) => (
      sum + (question.score === "na" || question.score === "unknown" ? 0 : Number(question.score))
    ), 0);
    const scoredCount = questions.filter((question) => /^[0-5]$/.test(question.score)).length;
    const naCount = questions.filter((question) => question.score === "na").length;
    const unknownCount = questions.filter((question) => question.score === "unknown").length;
    const applicableMax = scoredCount * 5;

    return {
      title: group.title,
      questions,
      points,
      scoredCount,
      naCount,
      unknownCount,
      applicableMax,
      healthScore: applicableMax ? Math.round((points / applicableMax) * 100) : null
    };
  });
  const points = groups.reduce((sum, group) => sum + group.points, 0);
  const scoredCount = groups.reduce((sum, group) => sum + group.scoredCount, 0);
  const naCount = groups.reduce((sum, group) => sum + group.naCount, 0);
  const unknownCount = groups.reduce((sum, group) => sum + group.unknownCount, 0);
  const applicableMax = scoredCount * 5;
  const coverageDenominator = questionCount - naCount;

  return {
    groups,
    points,
    scoredCount,
    naCount,
    unknownCount,
    applicableMax,
    healthScore: applicableMax ? Math.round((points / applicableMax) * 100) : null,
    coverageDenominator,
    coverageScore: coverageDenominator ? Math.round((scoredCount / coverageDenominator) * 100) : null
  };
}
