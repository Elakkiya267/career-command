const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(!(options.body instanceof FormData) && { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export interface Job {
  id: string;
  company: string;
  role: string;
  jobLink?: string;
  source: string;
  location?: string;
  salary?: string;
  status: string;
  dateApplied: string;
  notes?: string;
  interviews?: Interview[];
}

export interface Interview {
  id?: string;
  jobId?: string;
  title: string;
  date: string;
  type: string;
  notes?: string;
}

export interface JobStats {
  totalApplications: number;
  interviewsScheduled: number;
  offersReceived: number;
  rejections: number;
  responseRate: number;
  upcomingInterviews: {
    id: string;
    company: string;
    role: string;
    title: string;
    date: string;
    type: string;
  }[];
  weeklyActivity: { day: string; count: number }[];
  recentActivities: {
    id: string;
    company: string;
    role: string;
    status: string;
    dateApplied: string;
  }[];
}

export interface UserSettings {
  id: string;
  lemmaApiKey: string;
  lemmaApiUrl: string;
  openaiApiKey: string;
  theme: string;
  emailNotifications: boolean;
  interviewReminders: boolean;
  userName: string;
  userEmail: string;
  userTitle: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  fileUrl?: string;
  linkUrl?: string;
  createdAt: string;
}

export interface ResumeAnalysis {
  atsScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  bulletImprovements: {
    original: string;
    improved: string;
    reason: string;
  }[];
}

export interface JobDescriptionParse {
  company: string;
  role: string;
  experience: string;
  salary: string;
  location: string;
  skills: string[];
  responsibilities: string[];
  benefits: string[];
  deadline: string;
}

export interface RecruiterMessage {
  subject: string;
  body: string;
}

export interface InterviewPrep {
  companySummary: string;
  roleSummary: string;
  topicsToRevise: string[];
  questions: {
    type: "technical" | "behavioral" | "general";
    question: string;
    starAnswer: {
      situation: string;
      task: string;
      action: string;
      result: string;
    };
    tips: string;
  }[];
  cheatSheet: string;
}

export const api = {
  // Job Tracker Endpoints
  jobs: {
    async list(params?: { search?: string; status?: string; source?: string }): Promise<Job[]> {
      const query = new URLSearchParams();
      if (params?.search) query.append("search", params.search);
      if (params?.status) query.append("status", params.status);
      if (params?.source) query.append("source", params.source);
      return request<Job[]>(`/jobs?${query.toString()}`);
    },

    async get(id: string): Promise<Job> {
      return request<Job>(`/jobs/${id}`);
    },

    async create(data: Omit<Job, "id" | "interviews">): Promise<Job> {
      return request<Job>("/jobs", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },

    async update(id: string, data: Partial<Job> & { interviews?: Interview[] }): Promise<Job> {
      return request<Job>(`/jobs/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },

    async delete(id: string): Promise<{ message: string }> {
      return request<{ message: string }>(`/jobs/${id}`, {
        method: "DELETE",
      });
    },

    async getStats(): Promise<JobStats> {
      return request<JobStats>("/jobs/stats");
    },
  },

  // Document Management Endpoints
  documents: {
    async list(): Promise<Document[]> {
      return request<Document[]>("/documents");
    },

    async create(data: Omit<Document, "id" | "createdAt">): Promise<Document> {
      return request<Document>("/documents", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },

    async delete(id: string): Promise<{ message: string }> {
      return request<{ message: string }>(`/documents/${id}`, {
        method: "DELETE",
      });
    },
  },

  // User Settings Endpoints
  settings: {
    async get(): Promise<UserSettings> {
      return request<UserSettings>("/settings");
    },

    async update(data: Partial<UserSettings>): Promise<UserSettings> {
      return request<UserSettings>("/settings", {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
  },

  // AI Endpoints
  ai: {
    async analyzeResume(formData: FormData): Promise<ResumeAnalysis> {
      return request<ResumeAnalysis>("/ai/analyze-resume", {
        method: "POST",
        body: formData, // fetch automatically omits Content-Type header to let browser set boundary
      });
    },

    async parseJd(jdText: string): Promise<JobDescriptionParse> {
      return request<JobDescriptionParse>("/ai/parse-jd", {
        method: "POST",
        body: JSON.stringify({ jdText }),
      });
    },

    async generateMessage(params: {
      type: string;
      tone: string;
      company: string;
      role: string;
      details?: string;
    }): Promise<RecruiterMessage> {
      return request<RecruiterMessage>("/ai/message", {
        method: "POST",
        body: JSON.stringify(params),
      });
    },

    async prepareInterview(jdText: string): Promise<InterviewPrep> {
      return request<InterviewPrep>("/ai/prepare-interview", {
        method: "POST",
        body: JSON.stringify({ jdText }),
      });
    },

    async getHistory(): Promise<(ResumeAnalysis & { id: string; resumeName: string; jobDescription: string; createdAt: string })[]> {
      return request<any>("/ai/history");
    },
  },
};
