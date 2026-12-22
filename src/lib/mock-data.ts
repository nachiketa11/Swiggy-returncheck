import type { HostelSettings, Meal } from "../types/index.ts";

export const START_TIME = 20 * 60 + 15; // 08:15 PM
export const DELIVERY_FEE = 29;
export const INITIAL_MEAL_ID = "chicken-biryani";

export const DEFAULT_SETTINGS: HostelSettings = {
  hostel: "Manoranjitham Hostel",
  gate: "Arch Gate",
  cutoff: 21 * 60,
  pickupWalkMinutes: 12,
  bufferMinutes: 5,
};

export const HOSTELS = [
  "Manoranjitham Hostel", "Mullai Hostel", "Malligai Hostel", "Meenakshi Hostel",
  "Paari Hostel", "Kaari Hostel", "Oori Hostel", "Adhiyaman Hostel", "Nelson Mandela Hostel",
];
export const GATES = ["Arch Gate", "Main Gate", "Back Gate"];

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=720&h=480&fit=crop&q=70&auto=format`;

/** Sample catalogue. Restaurants, ratings, prices and ETAs are invented for the demo. */
export const MEALS: Meal[] = [
  { id: "chicken-biryani", name: "Chicken Biryani", restaurant: "Dum & Degchi", cuisine: "Biryani, Hyderabadi", category: "rice", price: 219, rating: 4.4, etaMinutes: 45, veg: false, photo: photo("1631515243349-e0cb75fb8d3a") },
  { id: "veg-rice-bowl", name: "Veg Rice Bowl", restaurant: "Bowl Theory", cuisine: "Rice Bowls, Indo-Chinese", category: "rice", price: 229, rating: 4.3, etaMinutes: 25, veg: true, photo: photo("1540100716001-4b432820e37f") },
  { id: "paneer-rice-bowl", name: "Paneer Rice Bowl", restaurant: "Potheri Kitchen Co.", cuisine: "Rice Bowls, North Indian", category: "rice", price: 219, rating: 4.2, etaMinutes: 28, veg: true, photo: photo("1751618646882-4221d5e3b1c2") },
  { id: "chicken-fried-rice", name: "Chicken Fried Rice", restaurant: "Wok Junction", cuisine: "Chinese, Asian", category: "rice", price: 239, rating: 4.1, etaMinutes: 30, veg: false, photo: photo("1672856399675-8c099efbe0e2") },
  { id: "veg-meals", name: "Veg Meals", restaurant: "Sri Annam Mess", cuisine: "South Indian, Thali", category: "meals", price: 179, rating: 4.5, etaMinutes: 22, veg: true, photo: photo("1742281257687-092746ad6021") },
  { id: "chicken-wrap", name: "Chicken Wrap", restaurant: "Roll Call", cuisine: "Wraps, Fast Food", category: "wraps", price: 199, rating: 4.2, etaMinutes: 20, veg: false, photo: photo("1632660346941-023cc64e1252") },
  { id: "paneer-pulao", name: "Paneer Pulao", restaurant: "Ghar Ka Handi", cuisine: "North Indian, Pulao", category: "rice", price: 189, rating: 4.0, etaMinutes: null, veg: true, photo: photo("1789992252165-28c05878c442") },
];
