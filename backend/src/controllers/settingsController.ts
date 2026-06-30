import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const settingsController = {
  async getSettings(req: Request, res: Response) {
    try {
      let settings = await prisma.userSettings.findUnique({
        where: { id: "default" },
      });

      if (!settings) {
        settings = await prisma.userSettings.create({
          data: {
            id: "default",
            theme: "dark",
            lemmaApiKey: "",
            lemmaApiUrl: "https://api.lemma.work",
            openaiApiKey: "",
            emailNotifications: true,
            interviewReminders: true,
            userName: "Candidate Profile",
            userEmail: "candidate@careermate.io",
            userTitle: "Standard Member",
          },
        });
      }

      // Return settings (sanitize keys slightly by showing placeholders if desired, or return them fully for simplicity since it's local)
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to retrieve settings", details: error.message });
    }
  },

  async updateSettings(req: Request, res: Response) {
    try {
      const { lemmaApiKey, lemmaApiUrl, openaiApiKey, theme, emailNotifications, interviewReminders, userName, userEmail, userTitle } = req.body;

      const updated = await prisma.userSettings.upsert({
        where: { id: "default" },
        update: {
          lemmaApiKey: lemmaApiKey !== undefined ? lemmaApiKey : undefined,
          lemmaApiUrl: lemmaApiUrl !== undefined ? lemmaApiUrl : undefined,
          openaiApiKey: openaiApiKey !== undefined ? openaiApiKey : undefined,
          theme: theme !== undefined ? theme : undefined,
          emailNotifications: emailNotifications !== undefined ? emailNotifications : undefined,
          interviewReminders: interviewReminders !== undefined ? interviewReminders : undefined,
          userName: userName !== undefined ? userName : undefined,
          userEmail: userEmail !== undefined ? userEmail : undefined,
          userTitle: userTitle !== undefined ? userTitle : undefined,
        },
        create: {
          id: "default",
          lemmaApiKey: lemmaApiKey || "",
          lemmaApiUrl: lemmaApiUrl || "https://api.lemma.work",
          openaiApiKey: openaiApiKey || "",
          theme: theme || "dark",
          emailNotifications: emailNotifications !== undefined ? emailNotifications : true,
          interviewReminders: interviewReminders !== undefined ? interviewReminders : true,
          userName: userName || "Candidate Profile",
          userEmail: userEmail || "candidate@careermate.io",
          userTitle: userTitle || "Standard Member",
        },
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update settings", details: error.message });
    }
  },
};
