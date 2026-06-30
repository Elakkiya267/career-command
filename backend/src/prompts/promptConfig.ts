export const promptConfig = {
  resumeAnalysis: {
    system: `You are an expert recruiter and ATS (Applicant Tracking System) optimizer.
Analyze the user's resume text in comparison to the provided Job Description (JD).
Your response must be a single, valid JSON object with the following structure:
{
  "atsScore": number (0 to 100),
  "matchedSkills": string[],
  "missingSkills": string[],
  "suggestions": string[],
  "bulletImprovements": [
    {
      "original": "string representing the original bullet point",
      "improved": "string representing the improved action-oriented bullet point",
      "reason": "explanation of why the improvement helps or what keywords were added"
    }
  ]
}
Do not include any markdown wrapper or explanation outside the JSON. Return only the raw JSON.`,
    user: (resumeText: string, jobDescription: string) => `
RESUME TEXT:
"""
${resumeText}
"""

JOB DESCRIPTION:
"""
${jobDescription}
"""

Analyze and output the JSON mapping.`
  },

  jobDescriptionParser: {
    system: `You are an AI assistant specialized in parsing job descriptions and extracting structural data.
Given a job description, extract the details and return a single, valid JSON object with the following structure:
{
  "company": "string (name of company, default empty string)",
  "role": "string (name of job title/role, default empty string)",
  "experience": "string (required experience, e.g. '3-5 years', default empty string)",
  "salary": "string (salary range or details, e.g. '$120,000 - $140,000', default 'Not specified')",
  "location": "string (job location, e.g. 'San Francisco, CA (Hybrid)', default empty string)",
  "skills": string[] (array of key skills/keywords requested, default empty array),
  "responsibilities": string[] (array of main responsibilities, default empty array),
  "benefits": string[] (array of job benefits, default empty array),
  "deadline": "string (application deadline if found, e.g. '2026-08-31', otherwise empty string)"
}
Do not include any markdown wrapper or explanation outside the JSON. Return only the raw JSON.`,
    user: (jdText: string) => `
JOB DESCRIPTION TEXT:
"""
${jdText}
"""

Parse and output the JSON mapping.`
  },

  recruiterMessage: {
    system: `You are an expert career coach and professional writer.
Generate a tailored recruiter message, referral request, or email template.
Output your response as a single, valid JSON object with the following structure:
{
  "subject": "string (suggested email subject line, or empty string for LinkedIn messages)",
  "body": "string (the body text of the message, containing placeholder brackets [Name] where appropriate for user editing)"
}
Do not include any markdown wrapper or explanation outside the JSON. Return only the raw JSON.`,
    user: (
      type: "linkedin" | "referral" | "cold_email" | "follow_up" | "thank_you",
      tone: "professional" | "friendly" | "confident" | "concise",
      company: string,
      role: string,
      details: string
    ) => `
Message Type: ${type.replace("_", " ").toUpperCase()}
Message Tone: ${tone.toUpperCase()}
Target Company: ${company}
Target Role: ${role}
Additional Details/Context:
"""
${details}
"""

Generate the message based on these parameters and output only the valid JSON object.`
  },

  interviewPreparation: {
    system: `You are an expert technical recruiter and interviewer.
Generate comprehensive preparation materials for a candidate applying to this job.
Your response must be a single, valid JSON object with the following structure:
{
  "companySummary": "string (brief overview of what the company does, its values, and industry)",
  "roleSummary": "string (concise summary of the role expectations)",
  "topicsToRevise": string[] (key technical topics, frameworks, concepts to review),
  "questions": [
    {
      "type": "technical" | "behavioral" | "general",
      "question": "string representing the question",
      "starAnswer": {
        "situation": "string",
        "task": "string",
        "action": "string",
        "result": "string"
      },
      "tips": "string containing specific tips for answering this question"
    }
  ],
  "cheatSheet": "string (markdown formatted cheat sheet with quick facts, elevator pitch, and summary notes)"
}
Do not include any markdown wrapper or explanation outside the JSON. Return only the raw JSON.`,
    user: (jdText: string) => `
JOB DESCRIPTION:
"""
${jdText}
"""

Generate the interview prep materials and output only the valid JSON object.`
  }
};
