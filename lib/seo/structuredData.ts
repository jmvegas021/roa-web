import { SITE, TEAM } from "@/lib/content/team";
import { absoluteUrl } from "@/lib/site/siteUrl";
import type { LuxuryListing } from "@/lib/idx/types";

const kevin = TEAM.find((agent) => agent.isPrimary) ?? TEAM[0];

const POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: SITE.streetAddress,
  addressLocality: SITE.addressLocality,
  addressRegion: SITE.addressRegion,
  postalCode: SITE.postalCode,
  addressCountry: SITE.addressCountry,
};

const AREA_SERVED = [
  { "@type": "City", name: "Salado", containedInPlace: { "@type": "State", name: "Texas" } },
  { "@type": "City", name: "Belton", containedInPlace: { "@type": "State", name: "Texas" } },
  { "@type": "City", name: "Temple", containedInPlace: { "@type": "State", name: "Texas" } },
  { "@type": "City", name: "Georgetown", containedInPlace: { "@type": "State", name: "Texas" } },
  { "@type": "AdministrativeArea", name: "Central Texas" },
];

const SAME_AS = [
  "https://www.realtyofamerica.com/real-estate-agents/Texas/kevin-shoun",
  "https://www.facebook.com/KevinShounYourREALTOR",
  "https://www.linkedin.com/in/kevin-d-shoun-629a8b56/",
  "https://www.instagram.com/kevin.d.shoun/",
];

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": absoluteUrl("/#organization"),
    name: SITE.office,
    legalName: SITE.brand,
    url: absoluteUrl("/"),
    image: absoluteUrl("/images/roa-kevin-shoun-logo.png"),
    logo: absoluteUrl("/images/roa-kevin-shoun-logo.png"),
    telephone: SITE.phone,
    email: SITE.email,
    description: `${SITE.office} at ${SITE.brand} provides residential, land, and relocation representation in Salado, Belton, Temple, Georgetown, and Central Texas.`,
    areaServed: AREA_SERVED,
    address: POSTAL_ADDRESS,
    sameAs: SAME_AS,
    employee: {
      "@id": absoluteUrl("/agents/kevin-shoun#person"),
    },
  };
}

export function buildKevinPersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": absoluteUrl("/agents/kevin-shoun#person"),
    name: kevin.name,
    jobTitle: kevin.title,
    url: absoluteUrl("/agents/kevin-shoun"),
    image: absoluteUrl("/images/kevin-shoun.webp"),
    telephone: kevin.phone,
    email: kevin.email,
    description: kevin.bio,
    worksFor: { "@id": absoluteUrl("/#organization") },
    areaServed: AREA_SERVED,
    address: POSTAL_ADDRESS,
    sameAs: SAME_AS,
    knowsAbout: kevin.specialties,
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE.office,
    url: absoluteUrl("/"),
    description: `${SITE.office} at ${SITE.brand} — Salado, Belton, Temple, Georgetown, and Central Texas real estate.`,
    publisher: { "@id": absoluteUrl("/#organization") },
  };
}

export function buildListingSchema(listing: LuxuryListing) {
  const images = listing.gallery?.length
    ? listing.gallery
    : listing.imageUrl
      ? [listing.imageUrl]
      : [];

  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: `${listing.address}, ${listing.city}, ${listing.state}`,
    description: listing.description.slice(0, 500) || undefined,
    url: absoluteUrl(`/listings/${listing.id}`),
    image: images.length ? images : undefined,
    offers: {
      "@type": "Offer",
      price: listing.price || undefined,
      priceCurrency: "USD",
      availability: getListingAvailability(listing.status),
      seller: { "@id": absoluteUrl("/#organization") },
    },
    contentLocation: {
      "@type": "Place",
      name: `${listing.address}, ${listing.city}, ${listing.state}`,
      address: {
        "@type": "PostalAddress",
        streetAddress: listing.address,
        addressLocality: listing.city,
        addressRegion: listing.state,
        postalCode: listing.zip || undefined,
        addressCountry: "US",
      },
      numberOfRooms: listing.bedrooms || undefined,
      numberOfBathroomsTotal: listing.bathrooms || undefined,
      floorSize: listing.sqft
        ? {
            "@type": "QuantitativeValue",
            value: listing.sqft,
            unitCode: "FTK",
          }
        : undefined,
    },
  };
}

export function getListingAvailability(status: string): string {
  if (/sold|closed/i.test(status)) return "https://schema.org/SoldOut";
  if (/pending|under contract/i.test(status))
    return "https://schema.org/PreOrder";
  return "https://schema.org/InStock";
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
