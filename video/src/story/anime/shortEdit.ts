import { type Cut, type Point } from "../../shots/edit";
import { SKY_AGAIN, makeCuts } from "./edit";
import { SAFE } from "./timeline";

/*
 * The cut list of the public-safe short (ShortAnime.tsx): which of the film's shots is on screen
 * when, keyed to the short's own narration. Check any shot added here against the list in
 * founder-story/SCRIPT.md of what the public cut leaves out.
 */

const { g, total } = SAFE;

const POINTS: Point[] = [
  // "When I was a kid, I kept having the same dream. I was the best version of myself. And there was a mark I kept seeing."
  ["lake", 0],
  ["goldfigure", g("s1", "I", 2) - 3],
  ["starmark", g("s1", "And") - 3],
  // "Real life was different. We moved from city to city. Always the new kid. Always the alien."
  ["wake", g("s2") - 4],
  ["capital", g("s2", "We") - 3],
  ["corridor", g("s2", "Always") - 3],
  ["oddmap", g("s2", "Always", 1) - 3],
  // "So I sold things. Candy and toys in grade school. I got hooked on earning my own money."
  ["selling", g("s3") - 4],
  ["coin", g("s3", "I", 1) - 3],
  // "In lockdown I got a laptop and taught myself to code, before ChatGPT. I put my allowance into a crypto scam. I kept my honors."
  ["laptop", g("s4") - 4],
  ["making", g("s4", "taught") - 3],
  ["chart", g("s4", "I", 1) - 3],
  ["scam", g("s4", "scam") - 5],
  ["honors", g("s4", "I", 2) - 3],
  // "In senior high I skipped lunch to buy domains. Most of what I built never launched."
  ["tray", g("s5") - 4],
  ["shelf", g("s5", "Most") - 3],
  // "I didn't stop. I freelanced. One idea took nine beginnings to ship. That's Keph."
  ["freelance", g("s6") - 4],
  ["restarts", g("s6", "One") - 3],
  ["onelight", g("s6", "That's") - 3],
  // "Now AI agents exist. One person gives the orders. Software carries them out."
  ["agents", g("s7") - 4],
  ["wartable", g("s7", "One") - 3],
  ["unit", g("s7", "Software") - 3],
  // "So I'm building Redfox Dynamics. The mark from my dreams is its logo."
  ["fog-company", g("s8") - 3, { start: 0.6 }],
  ["starmark", g("s8", "The") - 3, SKY_AGAIN],
  // "I'm Z. This is just the beginning of my little empire. I promise."
  ["stage", g("s9") - 4],
  ["sunrise", g("s9", "This") - 4],
];

export const SHORT_CUTS: Cut[] = makeCuts(POINTS, total, { stretch: true });
