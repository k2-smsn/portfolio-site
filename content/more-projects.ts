import type { MoreProjectInput } from "@/lib/projects/project-schema";

// MORE PROJECTS
// The projects listed only on the page of all projects, in the order they are shown there, before the ones
// in `content/projects`. They have no code snippets, so they have no node in the graph. Each needs a picture and at
// least one link.
export const moreProjects = [
  {
    id: "tourism-ims",
    title: "Tourism IMS",
    summary:
      "A travel agency's trips from booking to return: customers book and pay, staff prepare each departure, and a readiness ring shows what is still missing.",
    picture: {
      src: "/projects/tourism-ims.webp",
      alt: "Screenshot of Tourism IMS: a ring with 4 of 6 parts closed beside the list of checks before a trip",
    },
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Drizzle", "AWS Lambda", "Aurora Serverless", "S3", "CloudFront", "SES", "Terraform", "Playwright"],
    githubUrl: "https://github.com/k2-smsn/tourism-ims",
    liveUrl: "https://d1orl2j20mpqls.cloudfront.net",
  },
  {
    id: "goater",
    title: "Goater",
    summary:
      "A 3D horror game for the browser: search a dark field for a goat that won't move, while a monster hunts you by the light of your own flashlight.",
    picture: {
      src: "/projects/goater.webp",
      alt: "Screenshot of Goater: a shepherd in a dark field shines a flashlight on a goat",
    },
    stack: ["TypeScript", "Three.js", "GLSL", "Web Audio API", "Vite", "Vitest"],
    githubUrl: "https://github.com/k2-smsn/goater",
    liveUrl: "https://goater.vercel.app",
  },
  {
    id: "code-familiarizer",
    title: "Code Familiarizer",
    summary:
      "Teaches programming syntax by hand: type real TypeScript, Python and C# programs piece by piece, then write them again from memory.",
    picture: { src: "/projects/code-familiarizer.webp", alt: "Screenshot of Code Familiarizer" },
    stack: ["TypeScript", "React", "Vite", "Zod", "Vitest", "Playwright", "GitHub Actions"],
    githubUrl: "https://github.com/k2-smsn/code-familiarizer",
    liveUrl: "https://code-familiarizer.vercel.app",
  },
  {
    id: "commission-hub",
    title: "Commission Hub",
    summary:
      "Paid file delivery for freelancers: a client pays each milestone through GCash, Maya or QR Ph, and its files unlock once the payment is confirmed.",
    picture: { src: "/projects/commission-hub.webp", alt: "Screenshot of Commission Hub" },
    stack: ["React", "TypeScript", "Vite", "AWS Lambda", "API Gateway", "DynamoDB", "Cognito", "SQS", "S3", "CloudFront", "Terraform", "PayMongo"],
    githubUrl: "https://github.com/k2-smsn/aws-commission-hub",
    liveUrl: "https://d2gpkqbjasfsf9.cloudfront.net",
  },
  {
    id: "receipt-logger",
    title: "Receipt Logger",
    summary:
      "Logs emailed receipts to a Google Sheet: n8n picks up each one, Gemini extracts the details, and a weekly email sums up the spending.",
    picture: {
      src: "/projects/receipt-logger.svg",
      alt: "Drawing of a receipt rising out of an email and becoming a row in a spreadsheet",
    },
    stack: ["n8n", "Docker", "JavaScript", "Google Gemini", "Gmail API", "Google Sheets API"],
    githubUrl: "https://github.com/k2-smsn/receipt-logger",
  },
] satisfies MoreProjectInput[];
