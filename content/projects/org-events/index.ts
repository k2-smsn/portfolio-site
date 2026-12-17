import type { ProjectInput } from "@/lib/projects/project-schema";
import { performance } from "./performance";
import { security } from "./security";
import { systemDesign } from "./system-design";

// ORG EVENTS
// A student organisation's events and membership manager on AWS serverless. Every snippet's lines are read at the
// pinned commit below, so its GitHub permalink shows exactly the excerpt on the card.
export const orgEvents = {
  id: "org-events",
  title: "Org Events",
  summary: "Events, tickets, payments and memberships for student organisations, built serverless on AWS with Terraform.",
  screenshot: "/projects/org-events.webp",
  stack: ["React", "TypeScript", "AWS Lambda", "API Gateway", "DynamoDB", "Cognito", "SQS", "EventBridge", "S3", "CloudFront", "Terraform", "PayMongo"],
  repo: {
    url: "https://github.com/k2-smsn/aws-events-organizer",
    commit: "f1767feb54978ccb3a7a55aa7fd2c6fdf15ca16f",
  },
  liveUrl: "https://d208apv2vuevhk.cloudfront.net",
  branches: { security, performance, systemDesign },
} satisfies ProjectInput;
