import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { aiService } from "../services/aiService.js";

const prisma = new PrismaClient();

// Helper to fetch keys from UserSettings
async function getApiKeys() {
  const settings = await prisma.userSettings.findUnique({
    where: { id: "default" },
  });
  return {
    lemmaApiKey: settings?.lemmaApiKey || "",
    lemmaApiUrl: settings?.lemmaApiUrl || "https://api.lemma.work",
    openaiApiKey: settings?.openaiApiKey || "",
  };
}

export const aiController = {
  async analyzeResume(req: Request, res: Response) {
    try {
      const { jdText } = req.body;
      const file = req.file;

      if (!jdText) {
        return res.status(400).json({ error: "Job description text is required" });
      }

      let resumeText = "";
      let resumeName = "Pasted Text";

      if (file) {
        resumeName = file.originalname;
        resumeText = await aiService.parsePdfResume(file.buffer);
      } else {
        const { pastedResumeText } = req.body;
        if (!pastedResumeText) {
          return res.status(400).json({ error: "Please upload a PDF resume or paste its text content" });
        }
        resumeText = pastedResumeText;
      }

      const keys = await getApiKeys();
      const analysis = await aiService.analyzeResume(resumeText, jdText, keys);

      // Save analysis in DB for history
      const savedAnalysis = await prisma.resumeAnalysis.create({
        data: {
          resumeName,
          jobDescription: jdText,
          atsScore: analysis.atsScore || 0,
          matchedSkills: JSON.stringify(analysis.matchedSkills || []),
          missingSkills: JSON.stringify(analysis.missingSkills || []),
          suggestions: JSON.stringify(analysis.suggestions || []),
          bulletImprovements: JSON.stringify(analysis.bulletImprovements || []),
        },
      });

      res.json(analysis);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to analyze resume", details: error.message });
    }
  },

  async parseJobDescription(req: Request, res: Response) {
    try {
      const { jdText } = req.body;
      if (!jdText) {
        return res.status(400).json({ error: "Job description text is required" });
      }

      const keys = await getApiKeys();
      const parsedJd = await aiService.parseJobDescription(jdText, keys);

      res.json(parsedJd);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to parse job description", details: error.message });
    }
  },

  async generateRecruiterMessage(req: Request, res: Response) {
    try {
      const { type, tone, company, role, details } = req.body;

      if (!type || !tone || !company || !role) {
        return res.status(400).json({ error: "Missing parameters (type, tone, company, role)" });
      }

      const keys = await getApiKeys();
      const message = await aiService.generateRecruiterMessage(
        type,
        tone,
        company,
        role,
        details || "",
        keys
      );

      res.json(message);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to generate recruiter message", details: error.message });
    }
  },

  async prepareInterview(req: Request, res: Response) {
    try {
      const { jdText } = req.body;
      if (!jdText) {
        return res.status(400).json({ error: "Job description text is required" });
      }

      const keys = await getApiKeys();
      const prepMaterials = await aiService.prepareInterview(jdText, keys);

      res.json(prepMaterials);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to prepare interview guide", details: error.message });
    }
  },

  async getAnalysisHistory(req: Request, res: Response) {
    try {
      const history = await prisma.resumeAnalysis.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      });

      // Parse stringified JSON before returning
      const parsedHistory = history.map((item) => ({
        ...item,
        matchedSkills: JSON.parse(item.matchedSkills),
        missingSkills: JSON.parse(item.missingSkills),
        suggestions: JSON.parse(item.suggestions),
        bulletImprovements: JSON.parse(item.bulletImprovements),
      }));

      res.json(parsedHistory);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to retrieve history", details: error.message });
    }
  },
};
