import assert from "node:assert/strict";
import test from "node:test";
import { questionCount, questionGroups, summarizeScores } from "../assessment.js";

test("the assessment contains the 60 v2.0 questions in ten groups of six", () => {
  assert.equal(questionCount, 60);
  assert.equal(questionGroups.length, 10);
  assert.ok(questionGroups.every((group) => group.questions.length === 6));
  assert.equal(questionGroups[0].questions[0][0], "Is your internet connection reliable enough for daily office and field operations?");
  assert.equal(questionGroups[9].questions[5][0], "Are employees trained to review AI outputs and use approved tools responsibly?");
});

test("health score excludes N/A and U while coverage includes U in its denominator", () => {
  const scores = Array(60).fill("unknown");
  scores.splice(0, 6, "0", "5", "na", "unknown", "3", "4");

  const result = summarizeScores(scores);

  assert.equal(result.groups[0].points, 12);
  assert.equal(result.groups[0].scoredCount, 4);
  assert.equal(result.groups[0].naCount, 1);
  assert.equal(result.groups[0].unknownCount, 1);
  assert.equal(result.groups[0].applicableMax, 20);
  assert.equal(result.groups[0].healthScore, 60);
  assert.equal(result.points, 12);
  assert.equal(result.scoredCount, 4);
  assert.equal(result.naCount, 1);
  assert.equal(result.unknownCount, 55);
  assert.equal(result.healthScore, 60);
  assert.equal(result.coverageDenominator, 59);
  assert.equal(result.coverageScore, 7);
});

test("all-unknown and all-N/A responses report the required empty-score states", () => {
  const unknown = summarizeScores(Array(60).fill("unknown"));
  assert.equal(unknown.healthScore, null);
  assert.equal(unknown.coverageScore, 0);
  assert.equal(unknown.unknownCount, 60);

  const notApplicable = summarizeScores(Array(60).fill("na"));
  assert.equal(notApplicable.healthScore, null);
  assert.equal(notApplicable.coverageScore, null);
  assert.equal(notApplicable.coverageDenominator, 0);
  assert.equal(notApplicable.naCount, 60);
});

test("score calculation rejects incomplete or invalid response sets", () => {
  assert.throws(() => summarizeScores(Array(59).fill("0")), RangeError);
  assert.throws(() => summarizeScores([...Array(59).fill("0"), "6"]), RangeError);
});
