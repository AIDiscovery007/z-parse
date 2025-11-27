import { TravelItinerary } from '../types';

const FULL_DATA: TravelItinerary = {
  destination: "Kyoto, Japan",
  duration: "3 Days",
  budget: "$1,200 USD",
  travelers: 2,
  itinerary: [
    {
      day: 1,
      theme: "Ancient Traditions",
      summary: "Exploring the historic temples and shrines of Eastern Kyoto.",
      activities: [
        { time: "09:00", description: "Arrive at Kyoto Station", location: "Kyoto Station", icon: "🚄" },
        { time: "10:30", description: "Visit Kiyomizu-dera Temple", location: "Higashiyama", icon: "temple" },
        { time: "13:00", description: "Traditional Kaiseki Lunch", location: "Gion District", icon: "🍱" },
        { time: "15:00", description: "Tea Ceremony Experience", location: "Camellia Garden", icon: "🍵" }
      ]
    },
    {
      day: 2,
      theme: "Nature & Bamboo",
      summary: "A peaceful walk through the famous bamboo groves and river scenery.",
      activities: [
        { time: "08:00", description: "Arashiyama Bamboo Grove", location: "Arashiyama", icon: "🎋" },
        { time: "11:00", description: "Tenryu-ji Temple Gardens", location: "Arashiyama", icon: "🌸" },
        { time: "14:00", description: "Boat Ride on Hozu River", location: "Hozu River", icon: "🚣" }
      ]
    },
    {
      day: 3,
      theme: "Modern Meets Old",
      summary: "Shopping and viewing the city from above before departure.",
      activities: [
        { time: "10:00", description: "Nishiki Market Food Tour", location: "Downtown Kyoto", icon: "🍢" },
        { time: "13:00", description: "Kyoto Tower Observation Deck", location: "Kyoto Tower", icon: "tower" },
        { time: "16:00", description: "Shinkansen Departure", location: "Kyoto Station", icon: "🚄" }
      ]
    }
  ]
};

/**
 * Simulates the server-side streaming endpoint.
 * In a real node app, this would be res.write().
 */
export const getMockStream = (): ReadableStream<Uint8Array> => {
  const jsonString = JSON.stringify(FULL_DATA, null, 2);
  const encoder = new TextEncoder();
  
  // Split into small random chunks to simulate network packets
  const totalLength = jsonString.length;
  let cursor = 0;

  return new ReadableStream({
    async start(controller) {
      while (cursor < totalLength) {
        // Random chunk size between 5 and 50 chars to make it "choppy"
        const chunkSize = Math.floor(Math.random() * 45) + 5;
        const end = Math.min(cursor + chunkSize, totalLength);
        const chunk = jsonString.slice(cursor, end);
        
        controller.enqueue(encoder.encode(chunk));
        cursor = end;

        // Simulate network delay (50ms - 150ms)
        await new Promise(r => setTimeout(r, 100)); 
      }
      controller.close();
    }
  });
};