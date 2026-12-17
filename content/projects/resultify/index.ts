import type { ProjectInput } from "@/lib/projects/project-schema";
import { performance } from "./performance";
import { security } from "./security";
import { systemDesign } from "./system-design";

// RESULTIFY
// The elite chess games of the day, analysed by Stockfish and explained by a language model whose text is checked
// against the engine's facts, all from an hourly serverless pipeline on AWS. Every snippet's lines are read at the
// pinned commit below, so its GitHub permalink shows exactly the excerpt on the card.
export const resultify = {
  id: "resultify",
  title: "Resultify",
  summary:
    "The elite chess games of the day, each explained in under 2 minutes: Stockfish analysis and checked AI write-ups from a serverless pipeline on AWS.",
  screenshot: "/projects/resultify.webp",
  stack: ["React", "TypeScript", "Vite", "AWS Lambda", "Amazon Bedrock", "SQS", "DynamoDB", "S3", "CloudFront", "EventBridge", "Terraform", "GitHub Actions"],
  repo: {
    url: "https://github.com/k2-smsn/aws-resultify",
    commit: "5175572c98a16faff88d5265cc59565a51ef140e",
  },
  liveUrl: "https://d15su9kuzay3jj.cloudfront.net",
  branches: { security, performance, systemDesign },
} satisfies ProjectInput;
