export const GOOGLE_REVIEWS_URL = "https://share.google/ihaImfjOl5mmuu6R6";

export const GOOGLE_REVIEWS_HEADLINE = "105 five-star reviews on Google";
export const GOOGLE_REVIEWS_CTA = "Read all 105 reviews on Google";

export interface Testimonial {
  quote: string;
  highlight: string;
  name: string;
  tag?: string;
  source: "Google review";
  rating: 5;
}

/**
 * Real Google reviews. Quote exactly; excerpts may be trimmed with an ellipsis
 * but never reworded. Names are the reviewer names as published on Google.
 * Tags use only facts stated in that review.
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Navigating a family relocation can be stressful, but Kevin’s local expertise and dedication made closing on our home completely seamless.",
    highlight:
      "Kevin’s local expertise and dedication made closing on our home completely seamless.",
    name: "Brandon Adcox",
    tag: "Family relocation · Buyer",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "What stood out most was how personally Kevin took our transaction. He stayed on top of every detail, anticipated potential challenges, and handled everything with such calmness and professionalism that what could have been a stressful experience felt surprisingly easy.",
    highlight: "how personally Kevin took our transaction",
    name: "Karen Kinyua",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "As first-time sellers, we appreciated the time Kevin and his team took to explain the process and share helpful market insights.",
    highlight: "first-time sellers",
    name: "Jos Eph",
    tag: "First-time sellers",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "Looks out for customers best interests, especially when the customer is new to the area and is fair.",
    highlight: "new to the area",
    name: "Rebecca Peters",
    tag: "New to the area",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "As a veteran leader, he truly understands the unique needs of the military community and all clients.",
    highlight: "the unique needs of the military community",
    name: "Ez, Ez!",
    tag: "Military · Seller",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "Kevin was very thorough, communicated well, and connected us with a solid VA mortgage company. He helped us negotiate with the builder and we got a few concessions that we hadn’t even thought about!",
    highlight: "negotiate with the builder",
    name: "Christine Thies",
    tag: "New construction · VA loan",
    source: "Google review",
    rating: 5,
  },
];
