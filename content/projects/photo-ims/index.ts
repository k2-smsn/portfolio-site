import type { ProjectInput } from "@/lib/projects/project-schema";
import { performance } from "./performance";
import { security } from "./security";
import { systemDesign } from "./system-design";

// PHOTOGRAPHY IMS
// A booking, payment and delivery system for a photography studio, from the first request to the final download,
// running on AWS. Every snippet's lines are read at the pinned commit below, so its GitHub permalink shows exactly
// the excerpt on the card.
export const photoIms = {
  id: "photo-ims",
  title: "Photography IMS",
  summary:
    "A photography studio's bookings, online payments and photo deliveries in one system: customers book and pay, photographers claim jobs, managers run the studio.",
  screenshot: "/projects/photo-ims.webp",
  stack: ["Node.js", "Express", "TypeScript", "React", "Tailwind CSS", "MySQL", "PayMongo", "EC2", "RDS", "S3", "CloudFront", "Terraform"],
  repo: {
    url: "https://github.com/k2-smsn/aws-photo-ims",
    commit: "90c9dea4db1b55f2e54f1724ec547aca4edb446b",
  },
  liveUrl: "https://d3nky9kpw869aj.cloudfront.net",
  branches: { security, performance, systemDesign },
} satisfies ProjectInput;
