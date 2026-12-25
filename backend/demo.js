// Clearly-labelled SAMPLE data, returned ONLY when no Gemini key is configured.
// The API wraps these in { demo: true } and the UI shows a "Demo mode" banner.
export const demo = {
  resume: {
    atsScore: 72,
    summary: "Sample result: a solid foundation, but the experience section needs quantified impact.",
    technicalSkills: ["JavaScript", "React", "Node.js", "SQL", "Git"],
    softSkills: ["Teamwork", "Communication"],
    missingSkills: ["TypeScript", "Docker", "Unit testing", "CI/CD"],
    weakDescriptions: [{ original: "Worked on website features", issue: "Vague: no action, tools, or measurable result." }],
    improvements: ["Add measurable results to every bullet.", "Add a skills section grouped by category.", "Link GitHub or portfolio projects."],
    improvedBullets: [{ original: "Worked on website features", improved: "Built 6 React features used by 10k+ monthly users, cutting page load time by 35%." }]
  },
  match: {
    score: 68,
    matchingSkills: ["React", "JavaScript", "Git"],
    missingSkills: ["TypeScript", "AWS", "GraphQL"],
    experienceGaps: ["No production deployment experience mentioned."],
    recommendations: ["Mirror the job's keywords in your summary.", "Add one project that uses TypeScript."],
    strategy: ["Tailor the top third of your resume to this role.", "Open the cover letter with your strongest matching project.", "Apply within 3 days of posting and follow up after one week."]
  },
  questions: {
    questions: [
      { type: "Technical", question: "Sample question: Explain the difference between let, const and var in JavaScript." },
      { type: "Technical", question: "Sample question: How does the browser event loop work?" },
      { type: "Technical", question: "Sample question: How would you optimise a slow React list?" },
      { type: "HR", question: "Sample question: Tell me about yourself." },
      { type: "HR", question: "Sample question: Describe a time you handled a conflict in a team." }
    ]
  },
  evaluation: {
    score: 6,
    feedback: "Sample feedback: a reasonable start. Structure your answer with a clear example and a result.",
    strengths: ["Clear and concise"],
    improvements: ["Add a concrete example.", "Quantify the outcome."]
  },
  roadmap: {
    title: "Sample roadmap",
    weeks: [
      { week: 1, title: "Foundations", objectives: ["Review core language concepts"], skills: ["JavaScript", "Git"], project: "Build a to-do app with local storage." },
      { week: 2, title: "Frameworks", objectives: ["Learn component architecture"], skills: ["React", "Routing"], project: "Build a multi-page portfolio." },
      { week: 3, title: "Backend basics", objectives: ["Build REST APIs"], skills: ["Node.js", "Express", "SQL"], project: "Build a notes API." },
      { week: 4, title: "Ship it", objectives: ["Deploy and document"], skills: ["Docker", "CI/CD"], project: "Deploy a full-stack app with a README." }
    ]
  },
  chat: "Demo mode: no Gemini API key is configured, so I cannot give a real AI answer. Add GEMINI_API_KEY to your .env file and restart the server to chat with the real assistant."
};
