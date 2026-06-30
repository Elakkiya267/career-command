import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed database script...");

  // 1. Clean existing records (Optional, let's just make it idempotent by deleting first or upserting)
  await prisma.interview.deleteMany({});
  await prisma.jobApplication.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.resumeAnalysis.deleteMany({});
  await prisma.userSettings.deleteMany({});

  console.log("🧹 Cleared existing database tables.");

  // 2. Seed Settings
  const settings = await prisma.userSettings.create({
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
  console.log("⚙️ Seeded user settings.");

  // 3. Seed Documents
  await prisma.document.create({
    data: {
      name: "Engineering Resume (V2 - Core).pdf",
      type: "Resume",
      fileUrl: "/mock-uploads/resume_core_v2.pdf",
    },
  });

  await prisma.document.create({
    data: {
      name: "Personal Design Portfolio",
      type: "Portfolio Link",
      linkUrl: "https://my-design-portfolio.io",
    },
  });

  await prisma.document.create({
    data: {
      name: "Cover Letter (Tailored to Stripe).pdf",
      type: "Cover Letter",
      fileUrl: "/mock-uploads/cover_stripe.pdf",
    },
  });
  console.log("📁 Seeded sample documents.");

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
