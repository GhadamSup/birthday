import { Bird, Cake, Moon, Sparkles, Star, Citrus, type LucideIcon } from "lucide-react";

export interface StoreApp {
  id: string;
  name: string;
  subtitle: string;
  category: "Lifestyle" | "Entertainment" | "Games";
  icon: LucideIcon;
  colors: [string, string];
  description: string;
  action: string;
  reveal: string;
  taps: number;
  experience?: "flappy" | "fruit";
  dataKeys?: string[];
  iconFile?: string;
}

// Add new Easter egg apps here to include them in the store.
export const storeApps: StoreApp[] = [
  {
    id: "flappy-bird", name: "Flappy Bird", subtitle: "Tap to fly",
    category: "Games", icon: Bird, colors: ["#39b9e8", "#1680ac"],
    description: "Guide your little bird through the pipes. Tap to flap and see how far you can fly.",
    action: "Play", reveal: "", taps: 1, experience: "flappy", dataKeys: ["birthday-flappy-best", "birthday-flappy-flight-seconds"],
    iconFile: "flappy bird.jpg",
  },
  {
    id: "fruit-pop", name: "Fruit Pop", subtitle: "Three of a kind",
    category: "Games", icon: Citrus, colors: ["#ff9f43", "#ee5253"],
    description: "Drop the fruits and match three of a kind to make them pop. How high can you score?",
    action: "Play", reveal: "", taps: 1, experience: "fruit", dataKeys: ["birthday-fruit-best"],
  },
  {
    id: "wish-stars", name: "Wish Stars", subtitle: "A sky full of wishes",
    category: "Lifestyle", icon: Star, colors: ["#7459ef", "#292075"],
    description: "Collect a little starlight and uncover a birthday wish hidden in the sky.",
    action: "Collect starlight", reveal: "May this year bring you more beautiful moments than you can count. ✨", taps: 5,
  },
  {
    id: "cake-tap", name: "Cake Tap", subtitle: "A tiny birthday game",
    category: "Games", icon: Cake, colors: ["#ff799d", "#b63c75"],
    description: "Decorate a birthday cake one tap at a time. Something sweet waits at the end.",
    action: "Decorate cake", reveal: "Happy birthday! This cake is yours. 🎂", taps: 4,
  },
  {
    id: "moon-notes", name: "Moon Notes", subtitle: "Notes from the night sky",
    category: "Entertainment", icon: Moon, colors: ["#497cd9", "#17244e"],
    description: "Explore a quiet night sky and reveal a message tucked behind the moon.",
    action: "Look closer", reveal: "Even from far away, you make the world feel brighter. 🌙", taps: 3,
  },
  {
    id: "little-secret", name: "Little Secret", subtitle: "A surprise in every tap",
    category: "Lifestyle", icon: Sparkles, colors: ["#f3a64f", "#c65d75"],
    description: "A small collection of sparks that leads to one very special message.",
    action: "Find the secret", reveal: "You found another little piece of Birthday Space. ❤️", taps: 6,
  },
];
