// A short, made-up business document used by the chunking and RAG stops.
// Each sentence also has a spot on a small topic map (0–100) for the RAG demo.

export const handbookTitle = "Mama Put Kitchen: staff handbook";

export const sentences = [
  { id: 1, topic: "hours", x: 16, y: 25, text: "Mama Put Kitchen opens at 8am and closes at 9pm, Monday to Saturday." },
  { id: 2, topic: "hours", x: 28, y: 12, text: "On Sundays we open at 12 noon and close at 6pm." },
  { id: 3, topic: "food", x: 74, y: 20, text: "Every order is cooked fresh, so jollof takes about 20 minutes." },
  { id: 4, topic: "delivery", x: 80, y: 64, text: "Deliveries within Lekki and Ajah are handled by our own riders." },
  { id: 5, topic: "delivery", x: 86, y: 78, text: "Orders outside Lekki are sent through a delivery partner." },
  { id: 6, topic: "money", x: 46, y: 50, text: "Refunds are allowed within 7 days, but only if the customer shows the receipt." },
  { id: 7, topic: "staff", x: 12, y: 80, text: "Staff must wash their hands before every shift and wear a cap in the kitchen." },
  { id: 8, topic: "food", x: 84, y: 28, text: "Suya is grilled outside after 5pm, when the evening rush begins." },
  { id: 9, topic: "front", x: 38, y: 86, text: "Lost items are kept at the front desk for two weeks." },
  { id: 10, topic: "front", x: 24, y: 96, text: "Complaints should be emailed to the shift manager." },
];

// The sentence the chunking stop protects: if a cut lands inside it, the fact breaks.
export const keyFactId = 6;
