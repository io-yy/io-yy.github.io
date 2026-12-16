import data from "./portfolio.json" with { type: "json" };
import { normalizePortfolio } from "./schema.js";
export const {profile, categories} = normalizePortfolio(data);
export const themes = {
  forest: {
    name: "森嶼",
    english: "FOREST ISLAND",
    caption: "生命是一道行走的陰影。",
    en: { caption: "Life is a walking shadow." },
    accent: "#6b6a1f",
    water: "#8db3a6",
    background: "#eef0e2",
  },
  desert: {
    name: "沙洲",
    english: "DESERT OASIS",
    caption: "Petit à petit, Soyez Tranquille.",
    en: { caption: "Petit à petit, Soyez Tranquille." },
    accent: "#a8473a",
    water: "#c7b8a4",
    background: "#f6e9df",
  },
  ocean: {
    name: "淺海",
    english: "OCEAN GARDEN",
    caption: "記錄一些自己也不知道的事。",
    en: { caption: "Notes on things I don't know either." },
    accent: "#1f3a40",
    water: "#5f8e93",
    background: "#e4ecea",
  },
};
