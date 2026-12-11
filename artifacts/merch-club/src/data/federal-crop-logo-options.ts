const base = `${import.meta.env.BASE_URL}images/showrooms/federal-crop/`;

export type BackgroundMode = "light" | "dark";

export interface LogoAsset {
  id: string;
  caption: string;
  alt: string;
  light: string;
  dark: string;
  lightBg: string;
  darkBg: string;
  width: number;
  height: number;
}

export interface LogoOptionSection {
  id: "option-a" | "option-b" | "option-c";
  shortLabel: string;
  compareLabel: string;
  title: string;
  tagline: string;
  testId: string;
  blocks: {
    whatItDoes: { label: string; text: string };
    whyItFits: { label: string; text: string };
    chooseThisIf: { label: string; text: string };
    keepInMind: { label: string; text: string };
  };
  variations: LogoAsset[];
  stackedId: string;
}

const makeAsset = (
  id: string,
  caption: string,
  alt: string,
  width: number,
  height: number,
  darkBg = "#100F0D",
): LogoAsset => ({
  id,
  caption,
  alt,
  light: `${base}${id}-light.webp`,
  dark: `${base}${id}-dark.webp`,
  lightBg: "#FFFFFF",
  darkBg,
  width,
  height,
});

export const federalCropCopy = {
  seo: {
    title: "Farm Strategies Logo Evolution — Federal Crop Agency",
    description:
      "Farm Strategies Logo Evolution prepared for Federal Crop Agency. Phase 1 logo directions compared alongside the Federal Crop Agency master logo.",
    path: "/showroom/federal-crop",
  },
  nav: {
    brand: "Federal Crop Agency",
    ariaLabel: "Farm Strategies logo evolution navigation",
    jumpLinks: [
      { id: "option-a", label: "Option A", href: "#option-a" },
      { id: "option-b", label: "Option B", href: "#option-b" },
      { id: "option-c", label: "Option C", href: "#option-c" },
      { id: "compare", label: "Compare", href: "#compare" },
    ],
    toggle: {
      ariaLabel: "Logo tile background",
      lightLabel: "White",
      darkLabel: "Black",
    },
  },
  header: {
    eyebrow: "Prepared for Federal Crop Agency · Phase 1 · Logo Evolution",
    title: "Farm Strategies Logo Evolution",
    intro: [
      "Federal Crop Agency is the name growers already know. Farm Strategies has grown into a business of its own, and its logo should say so.",
      "These three directions give Farm Strategies more presence while keeping it unmistakably Federal Crop. Your Agency logo, the wave icon and the script stay exactly as they are.",
      "The two logos will often sit side by side on table throws, banners and folders. So judge each option the way your customers will see it: next to the Agency logo.",
    ],
  },
  startingPoint: {
    heading: "The starting point",
    caption: "Federal Crop Agency master logo. Unchanged in every option.",
    lightLabel: "White",
    darkLabel: "Black",
  },
  sideBySide: {
    heading: "Next to the Agency logo",
    agencyLabel: "Agency",
  },
  compare: {
    heading: "Compare all three",
    agencyLabel: "Agency",
  },
  howToChoose: {
    heading: "How to choose",
    items: [
      { lead: "Least change:", text: "Option B." },
      { lead: "Farm Strategies louder, same family look:", text: "Option A." },
      { lead: "Farm Strategies in the lead:", text: "Option C." },
    ],
  },
  whatHappensNext: {
    heading: "What happens next",
    steps: [
      "Pick a direction, or tell us what you would blend.",
      "We refine the logo with your notes.",
      "We show it on your table throws, banners and presentation folders, side by side with the Agency versions.",
    ],
    ctaLabel: "Tell us your direction",
    ctaHref: "mailto:chris@merchclub.com?subject=Farm%20Strategies%20logo%3A%20our%20direction",
  },
  footer: "Merch Club · Federal Crop Agency · Unlisted client presentation",
} as const;

export const agencyMasterLogo: LogoAsset = makeAsset(
  "agency-master",
  "Federal Crop Agency master logo. Unchanged in every option.",
  "Federal Crop Agency master logo",
  1674,
  1514,
  "#231F20",
);

export const logoOptions: LogoOptionSection[] = [
  {
    id: "option-a",
    shortLabel: "Option A",
    compareLabel: "A",
    title: "Option A: Elevated Heritage",
    tagline: "Same family look. Farm Strategies steps forward.",
    testId: "section-option-a",
    blocks: {
      whatItDoes: {
        label: "What it does",
        text: "Keeps the arrangement you already use (icon, script, service name) and turns up the volume on the service name. FARM becomes the largest word in the logo.",
      },
      whyItFits: {
        label: "Why it fits Farm Strategies",
        text: "The name reads from across a trade show floor, and the bold letters hold up in embroidery and on signage. Next to the Agency logo, the two look like a matched set with different jobs.",
      },
      chooseThisIf: {
        label: "Choose this if",
        text: "You want Farm Strategies noticed without changing how Federal Crop looks.",
      },
      keepInMind: {
        label: "Keep in mind",
        text: "It is the tallest of the three, with three lines of type.",
      },
    },
    variations: [
      makeAsset(
        "option-a-horizontal-mono",
        "Horizontal, one-color wordmark",
        "Option A: Elevated Heritage — Horizontal, one-color wordmark",
        1800,
        900,
      ),
      makeAsset(
        "option-a-horizontal-green",
        "Horizontal, green STRATEGIES",
        "Option A: Elevated Heritage — Horizontal, green STRATEGIES",
        1800,
        900,
      ),
      makeAsset(
        "option-a-stacked",
        "Stacked",
        "Option A: Elevated Heritage — Stacked",
        1800,
        1492,
      ),
    ],
    stackedId: "option-a-stacked",
  },
  {
    id: "option-b",
    shortLabel: "Option B",
    compareLabel: "B",
    title: "Option B: Equal Standing",
    tagline: "Two names, one signature.",
    testId: "section-option-b",
    blocks: {
      whatItDoes: {
        label: "What it does",
        text: "Treats Farm Strategies as a full sibling of the Agency. The stacked version uses the Agency layout with the service name swapped in. The script version gives both names the same handwriting at the same size.",
      },
      whyItFits: {
        label: "Why it fits Farm Strategies",
        text: "It is the smallest step from where you are today, so customers have nothing to relearn. Side by side, the two logos look like a pair made together.",
      },
      chooseThisIf: {
        label: "Choose this if",
        text: "Family resemblance matters more than standing apart.",
      },
      keepInMind: {
        label: "Keep in mind",
        text: "In the stacked and horizontal versions, FARM STRATEGIES is the quietest part of the logo at small sizes.",
      },
    },
    variations: [
      makeAsset(
        "option-b-script",
        "Script pair",
        "Option B: Equal Standing — Script pair",
        1800,
        900,
      ),
      makeAsset(
        "option-b-horizontal",
        "Horizontal",
        "Option B: Equal Standing — Horizontal",
        1800,
        900,
      ),
      makeAsset(
        "option-b-stacked",
        "Stacked",
        "Option B: Equal Standing — Stacked",
        1800,
        1492,
      ),
    ],
    stackedId: "option-b-stacked",
  },
  {
    id: "option-c",
    shortLabel: "Option C",
    compareLabel: "C",
    title: "Option C: Distinct Mark",
    tagline: "Farm Strategies leads. Federal Crop backs it.",
    testId: "section-option-c",
    blocks: {
      whatItDoes: {
        label: "What it does",
        text: "Flips the order. FARM STRATEGIES becomes the main event and Federal Crop signs off above it. The green wave from your icon runs through the word FARM, so the family tie is built into the name.",
      },
      whyItFits: {
        label: "Why it fits Farm Strategies",
        text: "Customers can recognize it on a hat, a truck door or a folder without reading a word of script. It says Farm Strategies is a business with its own offer, backed by a name growers trust.",
      },
      chooseThisIf: {
        label: "Choose this if",
        text: "You want Farm Strategies to stand on its own.",
      },
      keepInMind: {
        label: "Keep in mind",
        text: "It is the biggest change of the three, and Federal Crop becomes the supporting line.",
      },
    },
    variations: [
      makeAsset(
        "option-c-horizontal",
        "Horizontal",
        "Option C: Distinct Mark — Horizontal",
        1800,
        900,
      ),
      makeAsset(
        "option-c-stacked",
        "Stacked",
        "Option C: Distinct Mark — Stacked",
        1800,
        1492,
      ),
    ],
    stackedId: "option-c-stacked",
  },
];

export const getStackedVariation = (option: LogoOptionSection): LogoAsset => {
  const found = option.variations.find((v) => v.id === option.stackedId);
  if (!found) throw new Error(`Missing stacked variation ${option.stackedId}`);
  return found;
};
