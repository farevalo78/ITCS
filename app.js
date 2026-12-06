import { questionCount, questionGroups, summarizeScores } from "./assessment.js";

const form = document.getElementById("diagnosticForm");
const groupsContainer = document.getElementById("questionGroups");
const resultsSection = document.getElementById("results");
const progressCount = document.getElementById("progressCount");
const progressBar = document.getElementById("progressBar");
const scoringGuide = "0 Not in place · 1 Very limited · 2 Inconsistent · 3 Basic · 4 Established · 5 Consistent and documented · N/A Not applicable · U Unknown / not verified";
let latestReport = null;

function renderQuestions() {
  let number = 0;
  groupsContainer.innerHTML = questionGroups.map((group, groupIndex) => {
    const questions = group.questions.map(([prompt, followup]) => {
      number += 1;
      const id = `q${number}`;
      const ratings = [
        ["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"],
        ["na", "N/A"], ["unknown", "U"]
      ].map(([value, label], index) => `
        <label class="rating-option">
          <input type="radio" name="${id}" value="${value}" aria-label="Question ${String(number).padStart(2, "0")}: ${label}"${index === 0 ? " required" : ""}>
          <span>${label}</span>
        </label>`).join("");
      return `<article class="question-row" data-question="${number}">
        <div class="question-top">
          <div class="question-prompt"><span class="question-number">${String(number).padStart(2, "0")}</span><p>${escapeHTML(prompt)}</p></div>
          <div class="rating-controls">
            <div class="scale-labels"><span>NOT IN PLACE</span><span>CONSISTENT &amp; DOCUMENTED</span></div>
            <div class="rating-options" role="radiogroup" aria-label="Rate question ${number}">${ratings}</div>
          </div>
        </div>
        <label class="question-notes"><span>${escapeHTML(followup)}</span><input name="${id}Note" maxlength="500" aria-label="Optional notes for question ${number}" placeholder="Optional notes"></label>
        <label class="urgent-toggle"><input type="checkbox" name="${id}Urgent" value="yes"><span>Flag this concern for urgent attention / validation, regardless of score</span></label>
      </article>`;
    }).join("");
    return `<section class="question-group" aria-labelledby="group${groupIndex}Title">
      <div class="group-header"><div class="panel-number">${String(groupIndex + 1).padStart(2, "0")}</div><div class="group-title"><h3 id="group${groupIndex}Title">${escapeHTML(group.title)}</h3><p>${group.questions.length} questions</p><p class="scoring-guide">${scoringGuide}</p></div></div>
      ${questions}
    </section>`;
  }).join("");
}

function getAnswers() {
  return questionGroups.map((group, groupIndex) => ({
    title: group.title,
    questions: group.questions.map(([prompt, followup], questionIndex) => {
      const number = groupIndex * group.questions.length + questionIndex + 1;
      const selected = form.querySelector(`input[name="q${number}"]:checked`);
      return {
        number,
        prompt,
        followup,
        score: selected ? selected.value : "",
        note: form.elements[`q${number}Note`].value.trim(),
        urgent: form.elements[`q${number}Urgent`].checked
      };
    })
  }));
}

function updateProgress() {
  const answered = getAnswers().flatMap((group) => group.questions).filter((question) => question.score !== "").length;
  progressCount.innerHTML = `${answered} <small>/ ${questionCount}</small>`;
  progressBar.style.width = `${(answered / questionCount) * 100}%`;
}

function getReport() {
  const data = new FormData(form);
  const value = (name) => String(data.get(name) ?? "").trim();
  const answerGroups = getAnswers();
  const scoring = summarizeScores(answerGroups.flatMap((group) => group.questions.map((question) => question.score)));
  const groups = scoring.groups.map((group, index) => ({
    ...group,
    questions: group.questions.map((question, questionIndex) => ({
      ...question,
      note: answerGroups[index].questions[questionIndex].note,
      urgent: answerGroups[index].questions[questionIndex].urgent
    }))
  }));
  const opportunities = [1, 2, 3]
    .map((index) => value(`opportunity${index}`))
    .filter(Boolean);
  const urgentItems = answerGroups.flatMap((group) => group.questions
    .filter((question) => question.urgent)
    .map((question) => ({
      text: `Question ${String(question.number).padStart(2, "0")}: ${question.prompt}`,
      note: question.note
    })));
  const urgentQuestionNumbers = answerGroups.flatMap((group) => group.questions
    .filter((question) => question.urgent)
    .map((question) => question.number));
  const urgentConcern = value("urgentConcern");
  if (urgentConcern) urgentItems.unshift({ text: urgentConcern, note: "" });

  return {
    company: value("company"),
    contact: value("contact"),
    date: value("date"),
    interviewer: value("interviewer"),
    phone: value("phone"),
    email: value("email"),
    employees: value("employees"),
    locations: value("locations"),
    itProvider: value("itProvider"),
    leadSource: value("leadSource"),
    renewalDate: value("renewalDate"),
    primaryConcern: value("primaryConcern"),
    monthlySpend: value("monthlySpend"),
    downtimeHours: value("downtimeHours"),
    affectedEmployees: value("affectedEmployees"),
    hourlyLaborCost: value("hourlyLaborCost"),
    clientPriority: value("clientPriority"),
    followupDate: value("followupDate"),
    nextStep: value("nextStep") || "Not selected",
    priority30: value("priority30"),
    priority60: value("priority60"),
    priority90: value("priority90"),
    closingResponse: value("closingResponse"),
    groups,
    opportunities,
    urgentItems,
    urgentQuestionNumbers,
    ...scoring
  };
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function formatDate(value) {
  if (!value) return "Not specified";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function formattedScore(score) {
  return score === "na" ? "N/A" : score === "unknown" ? "U (Unknown / not verified)" : `${score} / 5`;
}

function reportField(label, value) {
  return value ? `<dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd>` : "";
}

function displayResults(report) {
  const overallScore = document.getElementById("overallScore");
  const coverageScore = document.getElementById("coverageScore");
  overallScore.textContent = report.healthScore === null ? "—" : `${report.healthScore}%`;
  document.getElementById("scoreCaption").textContent = report.healthScore === null
    ? "Insufficient information"
    : `${report.points} / ${report.applicableMax} applicable points`;
  coverageScore.textContent = report.coverageScore === null ? "N/A" : `${report.coverageScore}%`;
  document.getElementById("coverageCaption").textContent = report.coverageScore === null
    ? "Not applicable (all N/A)"
    : `${report.scoredCount} / ${report.coverageDenominator} applicable questions`;
  document.getElementById("resultsIntro").textContent = [
    report.company,
    report.contact,
    formatDate(report.date)
  ].filter((part) => part && part !== "Not specified").join(" · ")
    + ` · ${report.scoredCount} scored, ${report.naCount} N/A and ${report.unknownCount} U of ${questionCount} questions. Maximum before exclusions: ${questionCount * 5} points.`;
  document.getElementById("scoreGrid").innerHTML = report.groups.map((group) => `
    <article class="score-card">
      <h3>${escapeHTML(group.title)}</h3>
      <div class="score-card-score"><span>${group.points}<small> / ${group.applicableMax}</small></span><small>${group.healthScore === null ? "No scored responses" : `${group.healthScore}%`}</small></div>
      <div class="score-bar"><span style="width:${group.healthScore ?? 0}%"></span></div>
      <div class="score-card-foot">${group.scoredCount} scored · ${group.naCount} N/A · ${group.unknownCount} U</div>
    </article>`).join("");

  document.getElementById("opportunityList").innerHTML = report.opportunities.length
    ? report.opportunities.map((item) => `<li>${escapeHTML(item)}</li>`).join("")
    : "<li>No opportunities entered.</li>";
  document.getElementById("nextStepResult").textContent = report.nextStep;
  const details = [
    ["Client priority / timing", report.clientPriority],
    ["Follow-up date", report.followupDate ? formatDate(report.followupDate) : ""],
    ["30-day priority", report.priority30],
    ["60-day priority", report.priority60],
    ["90-day priority", report.priority90],
    ["Monthly IT / telecom spend", report.monthlySpend ? `$${report.monthlySpend}` : ""],
    ["Estimated downtime hours / month", report.downtimeHours],
    ["Affected employees", report.affectedEmployees],
    ["Approx. hourly labor cost", report.hourlyLaborCost ? `$${report.hourlyLaborCost}` : ""],
    ["Current IT provider", report.itProvider],
    ["Renewal date", report.renewalDate ? formatDate(report.renewalDate) : ""],
    ["Primary business concern", report.primaryConcern],
    ["Closing question response", report.closingResponse]
  ].filter(([, value]) => value);
  document.getElementById("followupDetails").innerHTML = details.length
    ? details.map(([label, value]) => reportField(label, value)).join("")
    : "<dt>Follow-up</dt><dd>No details specified</dd>";

  const urgentResults = document.getElementById("urgentResults");
  urgentResults.hidden = report.urgentItems.length === 0;
  document.getElementById("urgentList").innerHTML = report.urgentItems
    .map((item) => `<li><strong>${escapeHTML(item.text)}</strong>${item.note ? `<span>${escapeHTML(item.note)}</span>` : ""}</li>`)
    .join("");
  resultsSection.hidden = false;
  latestReport = report;
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function printableText(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wrapText(text, maxChars = 91) {
  const words = printableText(text).split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    if (line && `${line} ${word}`.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function pdfEscape(text) {
  return printableText(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function createPdf(report) {
  const pages = [[]];
  let y = 750;
  let currentPage = pages[0];
  function add(text, { size = 10, bold = false, color = "0.12 0.20 0.27", gap = 14, maxChars = size > 15 ? 45 : 91 } = {}) {
    for (const line of wrapText(text, maxChars)) {
      if (y < 62) {
        pages.push([]);
        currentPage = pages[pages.length - 1];
        y = 750;
      }
      currentPage.push({ text: line, y, size, bold, color });
      y -= gap;
    }
  }
  const field = (label, value) => add(`${label}: ${value || "Not specified"}`, { size: 9, gap: 12, maxChars: 100 });
  const healthScore = report.healthScore === null ? "insufficient information" : `${report.healthScore}%`;
  const coverageScore = report.coverageScore === null ? "not applicable (all N/A)" : `${report.coverageScore}%`;
  const urgentQuestionNumbers = new Set(report.urgentQuestionNumbers);

  add("ITCS DEVELOPERS LLC | BUSINESS TECHNOLOGY ADVISORY", { size: 10, bold: true, color: "0.20 0.34 0.45", gap: 18 });
  add("Free Business Technology & Cybersecurity Assessment", { size: 18, bold: true, color: "0.02 0.43 0.40", gap: 24, maxChars: 60 });
  add("60-question discovery assessment | Version 2.0", { size: 10, color: "0.27 0.36 0.43", gap: 13 });
  add("Construction, glazing & specialty contractors", { size: 9, color: "0.35 0.44 0.50", gap: 20 });
  add("ASSESSMENT DETAILS", { size: 12, bold: true, color: "0.02 0.43 0.40", gap: 17 });
  field("Company", report.company);
  field("Contact", report.contact);
  field("Date", formatDate(report.date));
  field("Interviewer", report.interviewer);
  field("Phone", report.phone);
  field("Email", report.email);
  field("Employees", report.employees);
  field("Locations", report.locations);
  field("Current IT provider", report.itProvider);
  field("Lead source", report.leadSource);
  field("Renewal date", formatDate(report.renewalDate));
  field("Primary business concern", report.primaryConcern);
  add("OVERALL SUMMARY", { size: 12, bold: true, color: "0.02 0.43 0.40", gap: 17 });
  add(`Health score: ${healthScore} | ${report.points} points / ${report.applicableMax} applicable scored maximum`, { size: 10, bold: true, gap: 14, maxChars: 100 });
  add(`Coverage: ${coverageScore} | ${report.scoredCount} scored / ${report.coverageDenominator} non-N/A questions`, { size: 9, gap: 13, maxChars: 100 });
  add(`Total counts: ${report.scoredCount} scored | ${report.naCount} N/A | ${report.unknownCount} U`, { size: 9, gap: 13 });
  add(`Maximum possible before exclusions: ${questionCount * 5}. U and N/A are excluded from the health-score denominator; U is reported separately.`, { size: 8, gap: 15, maxChars: 105 });

  add("AREA SUMMARY", { size: 12, bold: true, color: "0.02 0.43 0.40", gap: 17 });
  for (const group of report.groups) {
    add(`${group.title}: ${group.points} points | ${group.scoredCount} scored | ${group.naCount} N/A | ${group.unknownCount} U`, { size: 9, gap: 13, maxChars: 100 });
  }

  add("QUESTION-BY-QUESTION RESULTS", { size: 12, bold: true, color: "0.02 0.43 0.40", gap: 18 });
  for (const group of report.groups) {
    add(group.title, { size: 11, bold: true, color: "0.02 0.43 0.40", gap: 16, maxChars: 75 });
    for (const question of group.questions) {
      add(`${String(question.number).padStart(2, "0")}. ${question.prompt} [${formattedScore(question.score)}]${urgentQuestionNumbers.has(question.number) ? " [URGENT - VALIDATE]" : ""}`, { size: 9, gap: 12, maxChars: 100 });
      add(`Prompt: ${question.followup}`, { size: 8, color: "0.34 0.42 0.48", gap: 11, maxChars: 100 });
      if (question.note) add(`Notes: ${question.note}`, { size: 8, color: "0.34 0.42 0.48", gap: 11, maxChars: 100 });
    }
    y -= 4;
  }

  add("BUSINESS IMPACT & NEXT STEPS", { size: 12, bold: true, color: "0.02 0.43 0.40", gap: 18 });
  field("Monthly IT / telecom spend", report.monthlySpend ? `$${report.monthlySpend}` : "");
  field("Estimated downtime hours / month", report.downtimeHours);
  field("Affected employees", report.affectedEmployees);
  field("Approx. hourly labor cost", report.hourlyLaborCost ? `$${report.hourlyLaborCost}` : "");
  for (const item of report.urgentItems) {
    add(`URGENT CONCERN / VALIDATION: ${item.text}${item.note ? ` — ${item.note}` : ""}`, { size: 9, bold: true, color: "0.65 0.20 0.14", gap: 13, maxChars: 100 });
  }
  if (!report.urgentItems.length) field("Urgent concern / validation required", "");
  report.opportunities.forEach((opportunity, index) => add(`Top opportunity ${index + 1}: ${opportunity}`, { size: 9, gap: 13, maxChars: 100 }));
  for (let index = report.opportunities.length; index < 3; index += 1) field(`Top opportunity ${index + 1}`, "");
  field("30-day priority", report.priority30);
  field("60-day priority", report.priority60);
  field("90-day priority", report.priority90);
  field("Next step", report.nextStep);
  field("Client priority / timing", report.clientPriority);
  field("Follow-up date", formatDate(report.followupDate));
  add('Closing question: "Which one of these issues would make the biggest difference to your business if it were solved?"', { size: 9, gap: 13, maxChars: 100 });
  field("Client response", report.closingResponse);
  add("IMPORTANT DISCLAIMER", { size: 10, bold: true, gap: 15, maxChars: 65 });
  add("Self-reported screening, not a technical audit, certification or compliance determination. Answers are self-reported unless independently validated. Do not request passwords or perform scans without separate written authorization. Do not interpret the health score as a probability of attack.", { size: 8, color: "0.27 0.36 0.43", gap: 11, maxChars: 105 });
  add("Reference: NIST CSF 2.0 Small Business Quick-Start Guide (SP 1300), https://doi.org/10.6028/NIST.SP.1300.", { size: 8, color: "0.27 0.36 0.43", gap: 11, maxChars: 105 });

  const objects = [];
  const addObject = (content) => (objects.push(content), objects.length);
  const catalogId = addObject("");
  const pagesId = addObject("");
  const regularFontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const boldFontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const pageIds = [];
  pages.forEach((lines, index) => {
    const stream = lines.map((item) => `BT /${item.bold ? "F2" : "F1"} ${item.size} Tf ${item.color} rg 48 ${item.y} Td (${pdfEscape(item.text)}) Tj ET\n`).join("")
      + `BT /F1 8 Tf 0.40 0.47 0.53 rg 48 35 Td (ITCS Assessment  |  Page ${index + 1} of ${pages.length}) Tj ET\n`;
    const streamId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    pageIds.push(addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${regularFontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${streamId} 0 R >>`));
  });
  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index += 1) pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

function downloadReport() {
  if (!latestReport) return;
  const url = URL.createObjectURL(createPdf(latestReport));
  const link = document.createElement("a");
  const companySlug = printableText(latestReport.company).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "company";
  link.href = url;
  link.download = `ITCS-Business-Technology-Assessment-${companySlug}-${latestReport.date || "report"}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function emailReport() {
  if (!latestReport) return;
  const report = latestReport;
  const breakdown = report.groups.map((group) => (
    `${group.title}: ${group.points} points; ${group.scoredCount} scored, ${group.naCount} N/A, ${group.unknownCount} U`
  )).join("\n");
  const top = report.opportunities.map((item, index) => `${index + 1}. ${item}`).join("\n") || "No opportunities entered.";
  const urgent = report.urgentItems.map((item) => `- ${item.text}${item.note ? ` — ${item.note}` : ""}`).join("\n") || "None recorded.";
  const healthScore = report.healthScore === null ? "Insufficient information" : `${report.healthScore}%`;
  const coverageScore = report.coverageScore === null ? "Not applicable (all N/A)" : `${report.coverageScore}%`;
  const body = [
    `ITCS Free Business Technology & Cybersecurity Assessment results for ${report.company || "company"}`,
    `Contact: ${report.contact || "Not specified"} | Date: ${formatDate(report.date)}`,
    `Health score: ${healthScore} (${report.points}/${report.applicableMax} applicable points)`,
    `Coverage: ${coverageScore} (${report.scoredCount}/${report.coverageDenominator} non-N/A questions)`,
    `Total: ${report.scoredCount} scored | ${report.naCount} N/A | ${report.unknownCount} U`,
    "",
    "Area summary:",
    breakdown,
    "",
    "Urgent concerns / validation (regardless of score):",
    urgent,
    "",
    "Top opportunities:",
    top,
    "",
    `Monthly IT / telecom spend: ${report.monthlySpend ? `$${report.monthlySpend}` : "Not specified"}`,
    `Estimated downtime hours / month: ${report.downtimeHours || "Not specified"}`,
    `Affected employees: ${report.affectedEmployees || "Not specified"}`,
    `Approx. hourly labor cost: ${report.hourlyLaborCost ? `$${report.hourlyLaborCost}` : "Not specified"}`,
    `30-day priority: ${report.priority30 || "Not specified"}`,
    `60-day priority: ${report.priority60 || "Not specified"}`,
    `90-day priority: ${report.priority90 || "Not specified"}`,
    `Next step: ${report.nextStep}`,
    `Client priority / timing: ${report.clientPriority || "Not specified"}`,
    `Follow-up date: ${formatDate(report.followupDate)}`,
    "",
    "Please attach the downloaded PDF for question-by-question results and notes.",
    "",
    "This self-reported screening is not a technical audit, certification or compliance determination. Do not interpret the health score as a probability of attack.",
    "This message was prepared on your device. Review it and press Send in your email app; ITCS does not receive it until you send it."
  ].join("\n");
  const subject = `ITCS Assessment Results - ${report.company || "Company"}`;
  document.getElementById("emailDisclosure").hidden = false;
  window.location.href = `mailto:sales@itcsdevelopers.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

renderQuestions();
const today = new Date();
form.elements.date.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
form.addEventListener("change", updateProgress);
form.addEventListener("input", updateProgress);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  displayResults(getReport());
});
document.getElementById("downloadPdf").addEventListener("click", downloadReport);
document.getElementById("emailResults").addEventListener("click", emailReport);
document.getElementById("editAnswers").addEventListener("click", () => {
  resultsSection.hidden = true;
  document.getElementById("diagnostic").scrollIntoView({ behavior: "smooth", block: "start" });
});
