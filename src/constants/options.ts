export const travelOptions = [
  {
    id: 1,
    title: "Just Me",
    description: "Solo travel, explore on your own.",
    icon: "👤",
    people: "1 Person",
  },
  {
    id: 2,
    title: "Couple",
    description: "Travel with your partner.",
    icon: "👥",
    people: "2 People",
  },
  {
    id: 3,
    title: "Family",
    description: "Travel with your family.",
    icon: "👪",
    people: "3 to 5 People",
  },
  {
    id: 4,
    title: "Friends",
    description: "Travel with your friends.",
    icon: "👫",
    people: "5 to 10 People",
  },
];

export const budgetOptions = [
  {
    id: 1,
    title: "Cheap",
    description: "Budget-friendly trips with basic essentials.",
    icon: "🪙",
  },
  {
    id: 2,
    title: "Moderate",
    description: "Balanced travel with comfort and value.",
    icon: "💵",
  },
  {
    id: 3,
    title: "Expensive",
    description: "Premium travel with luxury experiences.",
    icon: "💰",
  },
];

// The serverless function enforces the same limit as MAXIMUM_DAYS in api/generate-trip.ts.
export const maximumTripDays = 10;
