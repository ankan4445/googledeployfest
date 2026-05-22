import type { FullItinerary } from "./schemas.js";

export const MOCK_ITINERARY: FullItinerary = {
  destination: "Coorg, Karnataka",
  travelDates: "2026-06-01 → 2026-06-02",
  destinationInfo: {
    overview:
      "Coorg (Kodagu) is a lush hill district in Karnataka known as the 'Scotland of India', famous for its coffee estates, misty mountains, and the Kaveri river's origin. It offers a perfect blend of nature, culture, and adventure.",
    bestTimeToVisit: "October to March for pleasant weather; monsoons (June–September) are lush but rainy.",
    weatherDuringTrip: "June is the onset of monsoon — expect warm days (~24°C), heavy evening showers, and emerald-green scenery. Pack a raincoat.",
    visaAndEntry: "No visa required for Indian nationals. Foreign tourists need a valid Indian tourist visa.",
    localTransport: [
      { mode: "Rental car / self-drive", tip: "Best way to explore — roads are winding, budget 4WD preferred in monsoon." },
      { mode: "Auto-rickshaw", tip: "Available in Madikeri town for short hops; negotiate fare upfront." },
      { mode: "Taxi", tip: "Book through hotel or apps like Ola; fixed rates for sightseeing packages ~₹2,000/day." },
    ],
    topHighlights: [
      "Abbey Falls — a stunning 70-foot waterfall surrounded by coffee and spice plantations",
      "Raja's Seat — hilltop garden with panoramic sunset views over the valley",
      "Namdroling Monastery (Golden Temple) — vibrant Tibetan Buddhist monastery in Bylakuppe",
      "Dubare Elephant Camp — interact with trained elephants on the Kaveri riverbank",
      "Coffee estate walk — guided tour through a working estate with tasting",
    ],
    culturalTips: [
      "Coorgis (Kodavas) are a proud martial community — greet with respect",
      "Remove footwear before entering homestays and temples",
      "Try pandi curry (pork), akki roti, and Coorg honey — local specialties",
      "Photography inside the Golden Temple monastery requires permission",
    ],
    safetyNotes:
      "Very safe for solo travellers. During monsoon, avoid trekking near waterfalls after heavy rain due to flash flood risk. Keep small cash — ATMs sparse outside Madikeri.",
  },
  activityPlan: {
    days: [
      {
        day: 1,
        date: "2026-06-01",
        theme: "Arrival, Coffee Country & Waterfalls",
        activities: [
          {
            time: "Morning (check-in by 10 AM)",
            name: "Check in & Coffee Estate Walk",
            description:
              "Settle into your homestay, then join a guided walk through the property's coffee and pepper vines. Learn how arabica coffee is processed from cherry to cup.",
            durationHours: 2,
            category: "culture",
            estimatedCostPerPerson: "₹500–800 (included at most homestays)",
            bookingTip: "Ask your homestay to arrange; Silver Cloud Estate and Rainforest Retreat are popular picks.",
          },
          {
            time: "12:30 PM",
            name: "Abbey Falls",
            description:
              "Drive 9 km from Madikeri to this dramatic waterfall framed by coffee estates. Walk the short forest path; the falls are fullest in early monsoon.",
            durationHours: 1.5,
            category: "adventure",
            estimatedCostPerPerson: "₹30 entry + ₹50 parking",
          },
          {
            time: "4:30 PM",
            name: "Raja's Seat Sunset",
            description:
              "Arrive at this famous hilltop garden in Madikeri town for panoramic views of the valley turning golden at dusk. Musical fountain operates in the evening.",
            durationHours: 1.5,
            category: "sightseeing",
            estimatedCostPerPerson: "₹20 entry",
          },
        ],
        lunchRecommendation: "Hotel East End, Madikeri — reliable Coorgi thali with pandi curry and akki roti (~₹200)",
        dinnerRecommendation: "Capitol Village Resort restaurant or your homestay's home-cooked dinner (highly recommended)",
        accommodation: "Madikeri town or a coffee-estate homestay in the hills",
        movingTip: "Rent a car or hire a taxi for the day — distances are manageable but roads are steep.",
      },
      {
        day: 2,
        date: "2026-06-02",
        theme: "Elephants, Monastery & Departure",
        activities: [
          {
            time: "7:00 AM",
            name: "Dubare Elephant Camp",
            description:
              "Cross the Kaveri by coracle to reach this forest camp. Watch mahouts bathe and feed elephants; optional elephant interaction session available.",
            durationHours: 2.5,
            category: "adventure",
            estimatedCostPerPerson: "₹200 entry + ₹350 coracle; interaction ₹600 extra",
            bookingTip: "Arrive early — camp gets crowded by 9 AM. Forest Dept runs it; no advance booking needed.",
          },
          {
            time: "11:00 AM",
            name: "Namdroling Monastery (Golden Temple)",
            description:
              "Drive 35 km to Bylakuppe to visit this spectacular Tibetan monastery with towering golden Buddha statues and vivid murals. Peaceful and photogenic.",
            durationHours: 1.5,
            category: "culture",
            estimatedCostPerPerson: "Free entry",
          },
          {
            time: "1:30 PM",
            name: "Departure drive",
            description: "Head back towards Bangalore or Mysore (~4–5 hrs to Bangalore).",
            durationHours: 0.5,
            category: "sightseeing",
            estimatedCostPerPerson: "Fuel/taxi cost",
          },
        ],
        lunchRecommendation: "Tibetan restaurants near the monastery in Bylakuppe — momos and thukpa for ₹150",
        dinnerRecommendation: "En route back — stop at a dhaba on NH275 for a hearty Karnataka meal",
        accommodation: "Check out by 11 AM",
        movingTip: "Dubare is 28 km from Madikeri; Bylakuppe is 35 km from Dubare — plan the route in one loop.",
      },
    ],
    packingList: [
      "Compact raincoat or poncho (monsoon season)",
      "Waterproof sandals / trekking shoes",
      "Light layers — mornings are cool at ~18°C",
      "Insect repellent",
      "Sunscreen (UV is strong between rain showers)",
      "Cash (₹3,000–4,000) — ATMs sparse outside Madikeri",
      "Reusable water bottle",
      "Camera / phone charger",
    ],
  },
  budgetBreakdown: {
    currency: "INR",
    estimatedTotalUsd: { low: 80, high: 150 },
    categories: [
      {
        category: "Accommodation",
        estimatedUsdPerDay: 25,
        tips: "Coffee-estate homestays (₹1,500–3,000/night) give the best experience. Book direct for better rates.",
      },
      {
        category: "Food",
        estimatedUsdPerDay: 10,
        tips: "Eat at local Coorgi restaurants and homestay dinners. Avoid tourist-facing menus — double the price.",
      },
      {
        category: "Transport",
        estimatedUsdPerDay: 20,
        tips: "One-day taxi package (~₹2,000) is better value than per-trip auto-rickshaws if you plan 3+ stops.",
      },
      {
        category: "Activities & Entry",
        estimatedUsdPerDay: 8,
        tips: "Most waterfalls and viewpoints charge under ₹100. Elephant camp is the main splurge at ~₹1,200 total.",
      },
    ],
    moneyTips: [
      "Carry cash — many homestays and small eateries don't accept cards",
      "Book homestays directly (not OTAs) for 15–20% lower rates",
      "The Forest Dept elephant camp is far cheaper than private operators",
      "Buy local coffee directly from estates — ₹300/250g vs ₹600 in Bangalore",
      "Avoid packaged 'Coorg tour' taxis from Bangalore — rent locally for half the price",
    ],
    tippingCulture: "Not expected but appreciated — ₹50–100 tip to homestay staff or guides is a kind gesture.",
    paymentMethods: "Cash preferred outside Madikeri town. UPI (Google Pay / PhonePe) widely accepted at estates and restaurants.",
  },
  travelSummary:
    "Two days in Coorg during early monsoon delivers dramatic waterfalls, emerald coffee estates, and gentle giants at Dubare — all wrapped in the cool mist of the Western Ghats. The Golden Temple at Bylakuppe adds a serene cultural counterpoint before the drive home. Pack a raincoat, bring cash, and let a Coorgi homestay cook dinner — it will be the best meal of the trip.",
};
