/**
 * 500 Realistic Synthetic Students matching API schema and Slitch mock data
 */

const FIRST_NAMES = [
  'Aditya', 'Aarav', 'Diya', 'Ananya', 'Rohan', 'Sneha', 'Nikhil', 'Pooja', 'Rahul', 'Priya',
  'Ishaan', 'Kavya', 'Vikram', 'Meera', 'Arjun', 'Tanvi', 'Siddharth', 'Riya', 'Gaurav', 'Neha',
  'Harsh', 'Isha', 'Karan', 'Simran', 'Dev', 'Shreya', 'Amit', 'Payal', 'Raj', 'Anushka'
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Verma', 'Gupta', 'Singh', 'Reddy', 'Mehta', 'Deshmukh', 'Joshi', 'Chopra',
  'Nair', 'Iyer', 'Bose', 'Rao', 'Mishra', 'Pandey', 'Kulkarni', 'Shah', 'Malhotra', 'Bhat'
];

const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Mechanical Engineering', 'Civil Engineering', 'Electronics & Comm'];

export const mockStudents = Array.from({ length: 500 }, (_, i) => {
  const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
  const lastName = LAST_NAMES[(i * 7) % LAST_NAMES.length];
  const name = `${firstName} ${lastName}`;
  const rollNumber = `22BEIT${String(i + 1).padStart(3, '0')}`;
  const department = DEPARTMENTS[i % DEPARTMENTS.length];
  const batchYear = 2022 + (i % 4);
  const semester = 1 + ((i * 3) % 8);

  // Distribute risk: ~20% Red, ~30% Amber, ~50% Green
  const riskSeed = (i * 17) % 100;
  let riskTier = 'green';
  let dpScore = 15 + (i % 20);
  let attendancePct = 85 + (i % 15);
  let latestSgpa = 7.5 + (i % 25) / 10;
  let lmsEngagementScore = 75 + (i % 25);
  let feeDefault = false;

  if (riskSeed < 22) {
    riskTier = 'red';
    dpScore = 75 + (i % 23);
    attendancePct = 48 + (i % 20);
    latestSgpa = 4.2 + (i % 15) / 10;
    lmsEngagementScore = 30 + (i % 20);
    feeDefault = (i % 2 === 0);
  } else if (riskSeed < 52) {
    riskTier = 'amber';
    dpScore = 40 + (i % 25);
    attendancePct = 68 + (i % 10);
    latestSgpa = 5.8 + (i % 15) / 10;
    lmsEngagementScore = 55 + (i % 20);
    feeDefault = (i % 3 === 0);
  }

  return {
    id: `stu-${i + 1}`,
    name,
    rollNumber,
    roll_number: rollNumber,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@ldrphackathon.com`,
    department,
    batchYear,
    batch_year: batchYear,
    semester,
    riskTier,
    risk_tier: riskTier,
    dpScore,
    dropout_probability: dpScore,
    attendancePct: Math.min(100, Math.max(30, attendancePct)),
    attendance_pct: Math.min(100, Math.max(30, attendancePct)),
    latestSgpa: Math.min(10, Math.max(3.0, latestSgpa)),
    latest_sgpa: Math.min(10, Math.max(3.0, latestSgpa)),
    lmsEngagementScore,
    lms_engagement_score: lmsEngagementScore,
    feeDefault,
    fee_default: feeDefault,
    firstGeneration: i % 3 === 0,
    first_generation: i % 3 === 0,
    familyIncomeTier: ['low', 'medium', 'high'][i % 3],
    family_income_tier: ['low', 'medium', 'high'][i % 3],
    explanation: riskTier === 'red' 
      ? `Flagged due to severe attendance deficit (${attendancePct.toFixed(1)}%), critical SGPA drop (${latestSgpa.toFixed(2)}), and low LMS participation.`
      : riskTier === 'amber'
      ? `Moderate academic dip and irregular attendance trends requiring proactive monitoring.`
      : `Consistent attendance, strong academic performance, and regular LMS platform engagement.`,
    top_factors: [
      { feature: 'Attendance Rate', value: `${attendancePct.toFixed(1)}%`, impact: riskTier === 'red' ? 0.38 : 0.05 },
      { feature: 'Semester GPA', value: latestSgpa.toFixed(2), impact: riskTier === 'red' ? 0.31 : 0.04 },
      { feature: 'LMS Platform Logins', value: `${lmsEngagementScore}/100`, impact: riskTier === 'red' ? 0.18 : 0.02 },
      { feature: 'Fee Payment Status', value: feeDefault ? 'Overdue' : 'Clear', impact: feeDefault ? 0.13 : 0.01 }
    ],
    trend: [
      { week: 'W1', score: Math.min(100, dpScore - 8) },
      { week: 'W2', score: Math.min(100, dpScore - 4) },
      { week: 'W3', score: Math.min(100, dpScore + 2) },
      { week: 'W4', score: dpScore },
    ],
    dimensions: {
      attendance: Math.min(100, Math.max(20, attendancePct)),
      academic: Math.min(100, Math.max(20, latestSgpa * 10)),
      behaviour: Math.min(100, Math.max(20, lmsEngagementScore)),
      socio_economic: feeDefault ? 40 : 85,
    }
  };
});

export const mockStats = {
  totalStudents: 500,
  highRiskCount: 110,
  mediumRiskCount: 155,
  lowRiskCount: 235,
  activeInterventions: 84,
  recoveryRate: 76.6,
  avgAttendance: 78.4,
};
