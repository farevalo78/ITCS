# ITCS Business Technology & Cybersecurity Assessment

A self-contained, responsive ITCS assessment website implementing the 60-question, version 2.0 discovery assessment. It has no build step, backend, third-party JavaScript dependencies, cookies, or account requirement: serve this directory with any static web server and open `index.html`.

## Run locally

For example, from this directory run `python -m http.server 8000` and visit `http://localhost:8000`.

## Assessment, scoring, and privacy

The assessment contains ten areas with six questions each, including the discussion prompts, 0–5/N/A/U responses, optional notes, and independent urgent-concern flags. N/A and U responses are excluded from the health-score denominator, and U is reported separately. Health score is total points divided by five times the scored count; when no question has a numeric score it is reported as “insufficient information.” Coverage is scored count divided by (60 − N/A count); when every response is N/A, coverage is “not applicable.” The score is a screening result, not a probability of attack.

The form includes the assessment metadata, area and total counts, business-impact details, three opportunities, urgent validation, 30/60/90-day priorities, next-step choices, client timing, and the assessment's closing question. Answers are calculated in the browser and are not submitted or saved to a server. Scores are self-reported unless independently validated.

**Download PDF** creates the full report locally in the browser. **Prepare email** opens the user's default email app with a summary; the user reviews and sends it themselves. The email does not automatically attach the PDF, so attach the downloaded report if desired. There is no email backend or automatic sending.

This self-reported screening is not a technical audit, certification, or compliance determination. Do not request passwords or perform scans without separate written authorization. Security topics are informed by the [NIST CSF 2.0 Small Business Quick-Start Guide (SP 1300)](https://doi.org/10.6028/NIST.SP.1300); scoring and operational questions are ITCS-specific.

## Branding and assets

The page uses ITCS Developers branding, the public-site logo artwork, and a technology photograph hosted by Unsplash. Google Fonts are loaded from Google Fonts; system sans-serif fallbacks are provided.

## Tests

Run the scoring and assessment-data tests with `node --test tests/assessment.test.mjs`.
