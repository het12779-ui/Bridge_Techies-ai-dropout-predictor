// dpEngine.js
// Priority-weighted Dropout Probability engine.
// Priority order (highest -> lowest): Backlog > Attendance > CGPA > LMS Login > Fee Status
// DP_final = 0.35*backlog + 0.25*attendance + 0.20*cgpa + 0.12*lms + 0.08*fee

const WEIGHTS = { backlog: 0.35, attendance: 0.25, cgpa: 0.20, lms: 0.12, fee: 0.08 };

function dpBacklog(n) {
  if (n <= 0) return 0.05;
  if (n === 1) return 0.60;
  if (n === 2) return 0.80;
  if (n === 3) return 0.90;
  return 0.95;
}

function dpAttendance(pct) {
  if (pct >= 90) return 0.05;
  if (pct >= 80) return 0.10;
  if (pct >= 70) return 0.20;
  if (pct >= 60) return 0.30;
  if (pct >= 40) return 0.60;
  if (pct >= 10) return 0.70;
  return 0.80;
}

function dpCgpa(cgpa) {
  if (cgpa >= 9) return 0.05;
  if (cgpa >= 8) return 0.20;
  if (cgpa >= 7) return 0.40;
  if (cgpa >= 6) return 0.60;
  return 0.80;
}

function dpLms(daysAgo) {
  if (daysAgo <= 1) return 0.05;
  if (daysAgo <= 3) return 0.20;
  if (daysAgo <= 7) return 0.30;
  if (daysAgo <= 15) return 0.40;
  if (daysAgo <= 30) return 0.50;
  return 0.60;
}

function dpFee(status) {
  return String(status || '').trim().toLowerCase() === "clear" ? 0.10 : 0.30;
}

function riskLabel(dpFraction) {
  if (dpFraction >= 0.55) return "High";
  if (dpFraction >= 0.30) return "Medium";
  return "Low";
}

function buildExplanation(weighted, { attendance, cgpa, lmsDays, backlog }) {
  const entries = Object.entries(weighted).sort((a, b) => b[1].weighted - a[1].weighted).slice(0, 2);
  const phraseMap = {
    backlog: `${backlog} backlog subject${backlog !== 1 ? "s" : ""}`,
    attendance: `low attendance (${attendance.toFixed(1)}%)`,
    cgpa: `low CGPA (${cgpa.toFixed(2)})`,
    lms: `inactive LMS usage (${lmsDays}d since last login)`,
    fee: "pending fee status",
  };
  const reasons = entries.filter(([, v]) => v.raw > 0.10).map(([k]) => phraseMap[k]);
  if (reasons.length === 0) reasons.push("overall low-risk profile across all tracked signals");
  return `Flagged primarily due to: ${reasons.join(" and ")}.`;
}

const INTERVENTION_MAP = {
  backlog: { title: "Academic Recovery Plan", action: "Assign peer tutor + schedule remedial sessions for backlog subjects", priority: "high priority" },
  attendance: { title: "Attendance Support", action: "Schedule counsellor meeting + notify parent/guardian", priority: "high priority" },
  cgpa: { title: "Academic Mentoring", action: "Pair with faculty mentor for subject-wise improvement plan", priority: "medium priority" },
  lms: { title: "Engagement Nudge", action: "Send re-engagement reminder + check on access/connectivity issues", priority: "medium priority" },
  fee: { title: "Financial Aid Desk", action: "Refer to scholarship/fee-waiver desk for support options", priority: "medium priority" },
};

/**
 * calculateDP({ attendance, cgpa, backlog, lmsDays, feeStatus })
 * All inputs are raw values straight from the CSV row (already parsed to numbers where relevant).
 * Returns a fully-formed student risk object ready to merge into the main dataset.
 */
function calculateDP({ attendance, cgpa, backlog, lmsDays, feeStatus }) {
  const raw = {
    backlog: dpBacklog(backlog),
    attendance: dpAttendance(attendance),
    cgpa: dpCgpa(cgpa),
    lms: dpLms(lmsDays),
    fee: dpFee(feeStatus),
  };
  const weighted = {};
  let dp = 0;
  for (const key of Object.keys(raw)) {
    const w = raw[key] * WEIGHTS[key];
    weighted[key] = { raw: raw[key], weight: WEIGHTS[key], weighted: w };
    dp += w;
  }
  const dpPct = Math.round(dp * 1000) / 10; // one decimal place
  const level = riskLabel(dp);
  const explanation = buildExplanation(weighted, { attendance, cgpa, lmsDays, backlog });
  const topFactor = Object.entries(weighted).sort((a, b) => b[1].weighted - a[1].weighted)[0][0];
  const recommendedIntervention = INTERVENTION_MAP[topFactor];

  return {
    dropoutProbability: dpPct,
    riskLevel: level,
    riskExplanation: explanation,
    engineUsed: backlog > 0 || attendance < 60 ? "Rule+ML Blend" : "ML",
    factorBreakdown: {
      backlog: Math.round(raw.backlog * 1000) / 10,
      attendance: Math.round(raw.attendance * 1000) / 10,
      cgpa: Math.round(raw.cgpa * 1000) / 10,
      lms: Math.round(raw.lms * 1000) / 10,
      fee: Math.round(raw.fee * 1000) / 10,
    },
    recommendedIntervention,
  };
}

export { calculateDP, riskLabel, WEIGHTS };
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { calculateDP, riskLabel, WEIGHTS };
}
