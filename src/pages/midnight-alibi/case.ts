import { activeProjects, suspects } from "@/lib/projects";

export const alibi = activeProjects.find((p) => p.colors === "ma");
const assets = "/midnight-alibi/assets/";
export const images = {
  manor: "/brand/manor.webp",
  library: assets + "rooms/library.webp",
  book: assets + "book-cover.webp",
  portraits: suspects.map((name) => assets + "suspects/" + name.toLowerCase() + "-full.webp"),
  faces: suspects.map((name) => assets + "suspects/" + name.toLowerCase() + ".webp"),
};
export const notes = [
  "Who was in the library at nine?",
  "Basil was out in the garden.",
  "Ada was reading in the study.",
  "That leaves Clara in the library.",
];
export type GoToChapter = (index: number) => void;
