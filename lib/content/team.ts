import type { AgentProfile } from "@/lib/idx/types";
import { withBasePath } from "@/lib/site/basePath";

export const KEVIN_BIO_PARAGRAPHS = [
  "Kevin Shoun helps families and professionals buy and sell homes across Salado, Belton, Temple, Georgetown, and the Fort Hood area. He ranked in the top 1% of agents nationally in 2025 and has earned a 5.0 rating across 105 Google reviews.",
  "After more than 20 years of military service, Kevin knows what a move really asks of a family: tight timelines, a new school, and a big financial decision made from far away. He brings that same planning to every client, with honest pricing advice, clear preparation steps, and steady communication from the first conversation to closing.",
  "Whether you're relocating to Fort Hood, moving up to acreage in Salado, or selling a home you've loved, Kevin's goal is simple: help you make a confident decision and reach what matters most to your family.",
] as const;

export const KEVIN_BIO = KEVIN_BIO_PARAGRAPHS.join("\n\n");
export const KEVIN_BIO_SHORT = KEVIN_BIO_PARAGRAPHS[0];

export const TEAM: AgentProfile[] = [
  {
    id: "kevin-shoun",
    slug: "kevin-shoun",
    name: "Kevin Shoun",
    title: "Real estate professional · Kevin Shoun | Your Realtor",
    email: "kevin@theshoungroup.com",
    phone: "(254) 441-5690",
    bio: KEVIN_BIO,
    specialties: [
      "Buyers & sellers",
      "Military relocation",
      "Vacant land",
      "Farm & ranch",
      "Investors",
      "Bell & Williamson Counties",
    ],
    imageUrl: withBasePath("/images/kevin-shoun.webp"),
    isPrimary: true,
  },
];

export const SITE = {
  brand: "Realty of America",
  office: "Kevin Shoun | Your Realtor",
  person: "Kevin Shoun",
  region: "Central Texas",
  phone: "(254) 441-5690",
  email: "kevin@theshoungroup.com",
  url: "https://www.kevinshoun.com",
  address: "560 N Main St Suite 10A, Salado, TX 76571",
  streetAddress: "560 N Main St Suite 10A",
  addressLocality: "Salado",
  addressRegion: "TX",
  postalCode: "76571",
  addressCountry: "US",
};
