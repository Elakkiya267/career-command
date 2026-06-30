import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const jobController = {
  async getJobs(req: Request, res: Response) {
    try {
      const { search, status, source } = req.query;

      const filter: any = {};
      if (search) {
        filter.OR = [
          { company: { contains: String(search) } },
          { role: { contains: String(search) } },
          { notes: { contains: String(search) } },
        ];
      }
      if (status) {
        filter.status = String(status);
      }
      if (source) {
        filter.source = String(source);
      }

      const jobs = await prisma.jobApplication.findMany({
        where: filter,
        include: { interviews: true },
        orderBy: { dateApplied: "desc" },
      });

      res.json(jobs);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to retrieve job applications", details: error.message });
    }
  },

  async getJobById(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const job = await prisma.jobApplication.findUnique({
        where: { id },
        include: { interviews: true },
      });
      if (!job) {
        return res.status(404).json({ error: "Job application not found" });
      }
      res.json(job);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to retrieve job application", details: error.message });
    }
  },

  async createJob(req: Request, res: Response) {
    try {
      const { company, role, jobLink, source, location, salary, status, dateApplied, notes } = req.body;

      if (!company || !role || !source || !status) {
        return res.status(400).json({ error: "Missing required fields (company, role, source, status)" });
      }

      const job = await prisma.jobApplication.create({
        data: {
          company,
          role,
          jobLink: jobLink || null,
          source,
          location: location || null,
          salary: salary || null,
          status,
          dateApplied: dateApplied ? new Date(dateApplied) : new Date(),
          notes: notes || null,
        },
      });

      res.status(201).json(job);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to create job application", details: error.message });
    }
  },

  async updateJob(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { company, role, jobLink, source, location, salary, status, dateApplied, notes, interviews } = req.body;

      // Update basic fields
      const updatedJob = await prisma.jobApplication.update({
        where: { id },
        data: {
          company: company !== undefined ? company : undefined,
          role: role !== undefined ? role : undefined,
          jobLink: jobLink !== undefined ? jobLink : undefined,
          source: source !== undefined ? source : undefined,
          location: location !== undefined ? location : undefined,
          salary: salary !== undefined ? salary : undefined,
          status: status !== undefined ? status : undefined,
          dateApplied: dateApplied ? new Date(dateApplied) : undefined,
          notes: notes !== undefined ? notes : undefined,
        },
      });

      // Synchronize interviews if provided
      if (interviews && Array.isArray(interviews)) {
        // Delete existing interviews for this job
        await prisma.interview.deleteMany({
          where: { jobId: id },
        });

        // Insert new ones
        if (interviews.length > 0) {
          await prisma.interview.createMany({
            data: interviews.map((item: any) => ({
              jobId: id,
              title: item.title,
              date: new Date(item.date),
              type: item.type || "Zoom",
              notes: item.notes || "",
            })),
          });
        }
      }

      const finalJob = await prisma.jobApplication.findUnique({
        where: { id },
        include: { interviews: true },
      });

      res.json(finalJob);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update job application", details: error.message });
    }
  },

  async deleteJob(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      await prisma.jobApplication.delete({
        where: { id },
      });
      res.json({ message: "Job application deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete job application", details: error.message });
    }
  },

  async getStats(req: Request, res: Response) {
    try {
      const jobs = await prisma.jobApplication.findMany({
        include: { interviews: true },
      });

      const total = jobs.length;
      if (total === 0) {
        return res.json({
          totalApplications: 0,
          interviewsScheduled: 0,
          offersReceived: 0,
          rejections: 0,
          responseRate: 0,
          upcomingInterviews: [],
          weeklyActivity: [],
          recentActivities: [],
        });
      }

      // Count by status
      const interviewsCount = jobs.filter((j) =>
        ["Interview Round 1", "Interview Round 2", "HR Round", "Assessment"].includes(j.status)
      ).length;
      const offersCount = jobs.filter((j) => j.status === "Offer").length;
      const rejectionsCount = jobs.filter((j) => j.status === "Rejected").length;

      // Response Rate: status is NOT "Applied" or "Resume Sent"
      const responses = jobs.filter(
        (j) => !["Applied", "Resume Sent"].includes(j.status)
      ).length;
      const responseRate = Math.round((responses / total) * 100);

      // Upcoming interviews (interviews scheduled in the future)
      const now = new Date();
      const allInterviews = await prisma.interview.findMany({
        where: { date: { gte: now } },
        include: { job: true },
        orderBy: { date: "asc" },
        take: 5,
      });

      const upcomingInterviews = allInterviews.map((iv) => ({
        id: iv.id,
        company: iv.job.company,
        role: iv.job.role,
        title: iv.title,
        date: iv.date,
        type: iv.type,
      }));

      // Weekly Activity (last 7 days counts)
      const weeklyActivity = [];
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayLabel = days[d.getDay()];
        
        // Find count of jobs applied on that calendar date
        const count = jobs.filter((j) => {
          const jaDate = new Date(j.dateApplied);
          return (
            jaDate.getDate() === d.getDate() &&
            jaDate.getMonth() === d.getMonth() &&
            jaDate.getFullYear() === d.getFullYear()
          );
        }).length;

        weeklyActivity.push({
          day: dayLabel,
          count,
        });
      }

      // Recent activities (last 5 applications created or modified)
      const recentActivities = jobs
        .slice(0, 5)
        .map((j) => ({
          id: j.id,
          company: j.company,
          role: j.role,
          status: j.status,
          dateApplied: j.dateApplied,
        }));

      res.json({
        totalApplications: total,
        interviewsScheduled: interviewsCount,
        offersReceived: offersCount,
        rejections: rejectionsCount,
        responseRate,
        upcomingInterviews,
        weeklyActivity,
        recentActivities,
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to calculate statistics", details: error.message });
    }
  },
};
