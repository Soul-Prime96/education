export type ISLResource = {
  id: string;
  concept: string;
  title: string;
  description: string;
  videoUrl: string;
  source: string;
};

/**
 * ISL educational resources.
 *
 * Start with a small verified set for the hackathon.
 * Replace the videoUrl values with the official ISL resource
 * URLs/videos that you are permitted to use.
 */
export const ISL_RESOURCES: ISLResource[] = [
  {
    id: "photosynthesis",
    concept: "photosynthesis",
    title: "Photosynthesis",
    description:
      "Learn the basic concept of photosynthesis using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
  {
    id: "plant",
    concept: "plant",
    title: "Plant",
    description:
      "Learn the concept of a plant using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
  {
    id: "water",
    concept: "water",
    title: "Water",
    description:
      "Learn the concept of water using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
  {
    id: "energy",
    concept: "energy",
    title: "Energy",
    description:
      "Learn the concept of energy using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
  {
    id: "cell",
    concept: "cell",
    title: "Cell",
    description:
      "Learn the concept of a cell using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
  {
    id: "force",
    concept: "force",
    title: "Force",
    description:
      "Learn the concept of force using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
  {
    id: "number",
    concept: "number",
    title: "Number",
    description:
      "Learn the concept of numbers using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
  {
    id: "equation",
    concept: "equation",
    title: "Equation",
    description:
      "Learn the concept of equations using Indian Sign Language.",
    videoUrl: "",
    source: "ISL educational resource",
  },
];

/**
 * Finds an ISL resource for an educational concept.
 */
export function findISLResource(
  concept: string,
): ISLResource | undefined {
  const normalized = concept.trim().toLowerCase();

  return ISL_RESOURCES.find(
    (resource) =>
      resource.concept.toLowerCase() === normalized ||
      resource.title.toLowerCase() === normalized,
  );
}

/**
 * Finds resources for multiple concepts.
 */
export function findISLResources(
  concepts: string[],
): ISLResource[] {
  return concepts
    .map((concept) => findISLResource(concept))
    .filter((resource): resource is ISLResource => Boolean(resource));
}