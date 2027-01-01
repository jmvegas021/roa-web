export const GOOGLE_REVIEWS_URL = "https://share.google/ihaImfjOl5mmuu6R6";

export const GOOGLE_REVIEWS_SUMMARY = "5.0 on Google from 105 reviews";

export interface Testimonial {
  quote: string;
  name: string;
  source: "Google review";
  rating: 5;
}

/**
 * Real Google reviews. Quote exactly; excerpts may be trimmed with an ellipsis
 * but never reworded. Names are the reviewer names as published on Google.
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We had an outstanding experience working with Kevin to purchase our new home in Central Texas. He was incredibly knowledgeable, professional, and responsive to all our questions throughout the entire process. Navigating a family relocation can be stressful, but Kevin’s local expertise and dedication made closing on our home completely seamless.",
    name: "Brandon Adcox",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "Working with Kevin was truly a wonderful experience. From the very beginning, he made us feel like we were more than just clients. He genuinely listened to us, understood what mattered to us, and was always there whenever we needed guidance or reassurance. … What stood out most was how personally Kevin took our transaction. He stayed on top of every detail, anticipated potential challenges, and handled everything with such calmness and professionalism that what could have been a stressful experience felt surprisingly easy.",
    name: "Karen Kinyua",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "We had a great experience working with Kevin and would definitely recommend him and his team. As first-time sellers, we appreciated the time Kevin and his team took to explain the process and share helpful market insights. It really helped us set clear goals and expectations. … They also did an excellent job marketing our home, especially the photos which showcased our house beautifully. Most importantly, their advice always felt honest and aligned with what mattered most to us.",
    name: "Jos Eph",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "From the first time we met with Kevin, we knew he’d be our guy for realtor services! Military veteran, efficient, professional, honest, and very personable. Looks out for customers best interests, especially when the customer is new to the area and is fair. He is also a family man who takes considerable time to give back to the community and programs. Can’t ask for more than that.",
    name: "Rebecca Peters",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "I first connected with Shoun about selling our home during an Army change of command rehearsal. From our initial conversation, he showed incredible confidence and a great attitude. He clearly explained the entire process and how to prepare the property. The results were better than we anticipated. For an energetic, ethical, and motivated real estate professional, Mr. Shoun and his team are an outstanding choice. As a veteran leader, he truly understands the unique needs of the military community and all clients.",
    name: "Ez, Ez!",
    source: "Google review",
    rating: 5,
  },
  {
    quote:
      "Kevin was very thorough, communicated well, and connected us with a solid VA mortgage company. He helped us negotiate with the builder and we got a few concessions that we hadn’t even thought about! Overall, highly recommend 👍",
    name: "Christine Thies",
    source: "Google review",
    rating: 5,
  },
];
