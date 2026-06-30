import { LemmaClient } from "lemma-sdk";
import OpenAI from "openai";
import { createRequire } from "module";
import { promptConfig } from "../prompts/promptConfig.js";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

// Helper to sanitize raw JSON responses from LLM (removing markdown formatting if present)
function cleanJson(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  return cleaned.trim();
}

// Polling helper for Lemma conversations
async function getLemmaAssistantResponse(client: LemmaClient, conversationId: string): Promise<string> {
  let attempts = 0;
  // Wait up to 30 seconds
  while (attempts < 30) {
    const messages = await client.conversations.messages.list(conversationId);
    // Find the latest message from assistant that contains text
    const assistantMsg = messages.items.find(
      (m) => m.role === "assistant" && m.text && m.text.trim().length > 0
    );
    if (assistantMsg && assistantMsg.text) {
      return assistantMsg.text;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
    attempts++;
  }
  throw new Error("Timeout waiting for Lemma conversation response.");
}

// Unified call runner supporting Lemma SDK, OpenAI SDK, or Mock Fallback
async function runAiCall(
  systemPrompt: string,
  userPrompt: string,
  keys: { lemmaApiKey?: string; lemmaApiUrl?: string; openaiApiKey?: string },
  mockData: any
): Promise<any> {
  const { lemmaApiKey, lemmaApiUrl, openaiApiKey } = keys;

  // 1. Try Lemma SDK if configured
  if (lemmaApiKey && lemmaApiKey.trim().length > 0) {
    try {
      const client = new LemmaClient({
        apiUrl: lemmaApiUrl || "https://api.lemma.work",
      });
      (client.auth as any).injectedToken = lemmaApiKey;

      const conversation = await client.conversations.create({
        model: "gpt-4o-mini", // fallback model
      });

      // Package prompts together
      const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
      await client.conversations.messages.send(conversation.id, {
        content: fullPrompt,
      });

      const responseText = await getLemmaAssistantResponse(client, conversation.id);
      return JSON.parse(cleanJson(responseText));
    } catch (error) {
      console.error("Lemma SDK error, trying OpenAI fallback:", error);
    }
  }

  // 2. Try OpenAI SDK if configured
  if (openaiApiKey && openaiApiKey.trim().length > 0) {
    try {
      const openai = new OpenAI({ apiKey: openaiApiKey });
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      });

      const responseText = completion.choices[0].message.content || "{}";
      return JSON.parse(cleanJson(responseText));
    } catch (error) {
      console.error("OpenAI direct API error:", error);
      throw error;
    }
  }

  // 3. Fallback to Mock Data (useful for immediate review if no keys set)
  console.log("No API keys provided. Returning high-quality mock career data.");
  return mockData;
}

export const aiService = {
  // Extract text from PDF resume
  async parsePdfResume(pdfBuffer: Buffer): Promise<string> {
    try {
      const data = await pdf(pdfBuffer);
      return data.text;
    } catch (error) {
      console.error("PDF Parsing error:", error);
      throw new Error("Failed to extract text from the PDF file.");
    }
  },

  // Analyze Resume against JD
  async analyzeResume(
    resumeText: string,
    jdText: string,
    keys: { lemmaApiKey?: string; lemmaApiUrl?: string; openaiApiKey?: string }
  ) {
    const systemPrompt = promptConfig.resumeAnalysis.system;
    const userPrompt = promptConfig.resumeAnalysis.user(resumeText, jdText);

    const mockResponse = {
      atsScore: 78,
      matchedSkills: ["TypeScript", "React", "Node.js", "REST APIs", "Git", "SQL"],
      missingSkills: ["Tailwind CSS", "Prisma", "Docker", "Framer Motion", "CI/CD Pipelines"],
      suggestions: [
        "Incorporate specific keywords like 'Tailwind CSS' and 'Prisma' in your technical stack section.",
        "Add a metric-driven bullet point demonstrating your work in Docker deployments or cloud infrastructure.",
        "Highlight your familiarity with Framer Motion or frontend transitions in the projects section."
      ],
      bulletImprovements: [
        {
          original: "Developed a full-stack job application tracker.",
          improved: "Architected a full-stack Job Tracker using React and Node.js, improving load performance by 40% and integrating automated state pipelines.",
          reason: "Uses stronger action verbs, adds specific technology tokens, and quantifies the operational impact."
        },
        {
          original: "Fixed bugs in the database.",
          improved: "Optimized complex SQL queries and set up Prisma ORM indexing, reducing API database request latency by 250ms.",
          reason: "Names specific ORM tools and specifies measurable database retrieval speedup."
        }
      ]
    };

    return await runAiCall(systemPrompt, userPrompt, keys, mockResponse);
  },

  // Parse Job Description
  async parseJobDescription(
    jdText: string,
    keys: { lemmaApiKey?: string; lemmaApiUrl?: string; openaiApiKey?: string }
  ) {
    const systemPrompt = promptConfig.jobDescriptionParser.system;
    const userPrompt = promptConfig.jobDescriptionParser.user(jdText);

    const mockResponse = {
      company: "Linear Space Co.",
      role: "Senior Full Stack Engineer",
      experience: "5+ years",
      salary: "$140,000 - $180,000 + Equity",
      location: "San Francisco, CA (Hybrid)",
      skills: ["React", "TypeScript", "Node.js", "PostgreSQL", "Tailwind CSS", "GraphQL"],
      responsibilities: [
        "Architect and maintain modern, performant web application dashboards.",
        "Collaborate closely with designers to build high-fidelity interactive user experiences.",
        "Optimize backend database queries and design robust schema relations."
      ],
      benefits: ["Unlimited PTO", "Premium Health Cover", "401(k) Match", "Annual Wellness Stipend"],
      deadline: "2026-09-01"
    };

    return await runAiCall(systemPrompt, userPrompt, keys, mockResponse);
  },

  // Generate Recruiter Messages
  async generateRecruiterMessage(
    type: "linkedin" | "referral" | "cold_email" | "follow_up" | "thank_you",
    tone: "professional" | "friendly" | "confident" | "concise",
    company: string,
    role: string,
    details: string,
    keys: { lemmaApiKey?: string; lemmaApiUrl?: string; openaiApiKey?: string }
  ) {
    const systemPrompt = promptConfig.recruiterMessage.system;
    const userPrompt = promptConfig.recruiterMessage.user(type, tone, company, role, details);

    const mockResponse = {
      subject: type.includes("email") ? `Application Follow-up: ${role} at ${company}` : "",
      body: `Hi [Recruiter Name],\n\nI hope you're having a great week.\n\nI recently applied for the ${role} position at ${company}. Given my background in React, TypeScript, and Node.js, I wanted to reach out and express my excitement for the role. I've built SaaS dashboards with similar design aesthetics and think my skill set aligns perfectly with your engineering goals.\n\nI have attached my resume and portfolio link for your review. I would love to connect and discuss how I can contribute to the team.\n\nBest regards,\n[Your Name]`
    };

    return await runAiCall(systemPrompt, userPrompt, keys, mockResponse);
  },

  // Prepare Interview Questions & Guides
  async prepareInterview(
    jdText: string,
    keys: { lemmaApiKey?: string; lemmaApiUrl?: string; openaiApiKey?: string }
  ) {
    const systemPrompt = promptConfig.interviewPreparation.system;
    const userPrompt = promptConfig.interviewPreparation.user(jdText);

    const mockResponse = {
      companySummary: "Linear Space Co. builds high-velocity project management software that teams love. They focus heavily on clean design, sub-100ms interactions, and exceptional keyboard accessibility.",
      roleSummary: "This role requires a frontend-heavy Full Stack Engineer who has a deep understanding of React renders, Tailwind layouts, and Node.js microservices.",
      topicsToRevise: ["React Fiber & Reconciliation", "Tailwind CSS Box Model", "SQL Indexes & Joins", "Express Middleware patterns"],
      questions: [
        {
          type: "technical",
          question: "How do you optimize render performance in a large-scale React list component?",
          starAnswer: {
            situation: "In my previous role, our application tracking board suffered from heavy layout thrashing when dragging elements across 100+ cards.",
            task: "I needed to reduce card drag latency from 80ms down to sub-16ms (60 FPS frames).",
            action: "I implemented list virtualization using react-window, memoized the custom Kanban items, and utilized requestAnimationFrame for drag updates.",
            result: "This eliminated unnecessary component re-renders, reducing drag latency to 12ms and restoring fluid interactions."
          },
          tips: "Discuss React.memo, useCallback, useMemo, and CSS transitions."
        },
        {
          type: "behavioral",
          question: "Tell me about a time you disagreed with a product designer on a technical implementation.",
          starAnswer: {
            situation: "Our designer proposed a complex glassmorphic timeline chart with real-time blur transitions that caused significant GPU overhead on low-end laptops.",
            task: "I had to find a middle ground between design elegance and frame-rate budget.",
            action: "I presented performance profile logs to the designer. I proposed substituting heavy CSS filters with optimized pre-rendered SVG assets and CSS opacity transitions.",
            result: "The designer loved the alternative, and it loaded instantly with perfect accessibility across all client devices."
          },
          tips: "Focus on collaboration, showing metrics, and remaining customer-centric."
        }
      ],
      cheatSheet: "# Linear Space Co. Prep Sheet\n- **Elevator Pitch**: I am a Full Stack Engineer who builds high-fidelity user interfaces and responsive Node.js backends.\n- **SaaS Values**: Sub-100ms responsive interfaces, keyboard shortcuts, clean borders, minimal design.\n- **Tech Tokens**: TypeScript, React, Tailwind CSS, Recharts, Express."
    };

    return await runAiCall(systemPrompt, userPrompt, keys, mockResponse);
  }
};
