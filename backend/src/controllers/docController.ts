import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const docController = {
  async getDocs(req: Request, res: Response) {
    try {
      const docs = await prisma.document.findMany({
        orderBy: { createdAt: "desc" },
      });
      res.json(docs);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to retrieve documents", details: error.message });
    }
  },

  async createDoc(req: Request, res: Response) {
    try {
      const { name, type, fileUrl, linkUrl } = req.body;

      if (!name || !type) {
        return res.status(400).json({ error: "Missing required fields (name, type)" });
      }

      const doc = await prisma.document.create({
        data: {
          name,
          type,
          fileUrl: fileUrl || null,
          linkUrl: linkUrl || null,
        },
      });

      res.status(201).json(doc);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to save document", details: error.message });
    }
  },

  async deleteDoc(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      await prisma.document.delete({
        where: { id },
      });
      res.json({ message: "Document deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete document", details: error.message });
    }
  },
};
