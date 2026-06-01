import type { CategoryHrefs } from "@/lib/catalog/category-hrefs-types";

export type HomeCategoryTile = {
  name: string;
  image: string;
  href: string;
  imageClassName?: string;
};

export type HomeCategoryIconSet = "legacy" | "teal" | "genai" | "v4";

export function buildHomeCategoryTiles(
  hrefs: CategoryHrefs,
  iconSet: HomeCategoryIconSet = "teal"
): HomeCategoryTile[] {
  if (iconSet === "legacy") {
    return [
      { name: "Cameras", image: "/images/home/cat-cameras.jpg", href: hrefs.photography },
      {
        name: "Coffee Machines",
        image: "/images/home/cat-coffee.jpg",
        href: hrefs.coffeeMakersGrinders,
      },
      {
        name: "Vacuum Cleaners",
        image: "/images/home/cat-vacuum.jpg",
        href: hrefs.floorCare,
      },
      { name: "Personal Care", image: "/images/home/cat-personal.jpg", href: hrefs.personalCare },
      { name: "Gaming & Acc", image: "/images/home/cat-gaming.jpg", href: hrefs.gaming },
      { name: "Hand Blender", image: "/images/home/cat-blender.jpg", href: hrefs.smallAppliances },
      { name: "Kitchen Machine", image: "/images/home/cat-kitchen.jpg", href: hrefs.smallAppliances },
      { name: "Air Fryer", image: "/images/home/cat-airfryer.jpg", href: hrefs.smallAppliances },
      { name: "Home Lighting", image: "/images/home/cat-lighting.jpg", href: hrefs.lighting },
      { name: "Garment Care", image: "/images/home/cat-garment.jpg", href: hrefs.smallAppliances },
    ];
  }

  if (iconSet === "v4") {
    return [
      { name: "Cameras", image: "/images/home/cat-v4/cameras.png", href: hrefs.photography },
      {
        name: "Coffee Machines",
        image: "/images/home/cat-v4/coffee.png",
        href: hrefs.coffeeMakersGrinders,
      },
      {
        name: "Vacuum Cleaners",
        image: "/images/home/cat-v4/vacuum.png",
        href: hrefs.floorCare,
      },
      { name: "Personal Care", image: "/images/home/cat-v4/personal-care.png", href: hrefs.personalCare },
      { name: "Gaming & Acc", image: "/images/home/cat-v4/gaming.png", href: hrefs.gaming },
      {
        name: "Hand Blender",
        image: "/images/home/cat-v4/hand-blender.png",
        href: hrefs.smallAppliances,
      },
      {
        name: "Kitchen Machine",
        image: "/images/home/cat-v4/kitchen-machine.png",
        href: hrefs.smallAppliances,
      },
      { name: "Air Fryer", image: "/images/home/cat-v4/air-fryer.png", href: hrefs.smallAppliances },
      { name: "Home Lighting", image: "/images/home/cat-v4/lighting.png", href: hrefs.lighting },
      {
        name: "Garment Care",
        image: "/images/home/cat-v4/garment-care.png",
        href: hrefs.smallAppliances,
      },
      { name: "Microwave", image: "/images/home/cat-v4/microwave.png", href: hrefs.smallAppliances },
      {
        name: "Sandwich Maker",
        image: "/images/home/cat-v4/sandwich-maker.png",
        href: hrefs.smallAppliances,
      },
    ];
  }

  if (iconSet === "genai") {
    return [
      { name: "Cameras", image: "/images/home/cat-genai/cameras.png", href: hrefs.photography },
      {
        name: "Coffee Machines",
        image: "/images/home/cat-genai/coffee.png",
        href: hrefs.coffeeMakersGrinders,
      },
      {
        name: "Vacuum Cleaners",
        image: "/images/home/cat-genai/vacuum.png",
        href: hrefs.floorCare,
      },
      {
        name: "Personal Care",
        image: "/images/home/cat-genai/personal-care.png",
        href: hrefs.personalCare,
      },
      { name: "Gaming & Acc", image: "/images/home/cat-genai/gaming.png", href: hrefs.gaming },
      {
        name: "Hand Blender",
        image: "/images/home/cat-genai/hand-blender.png",
        href: hrefs.smallAppliances,
      },
      {
        name: "Kitchen Machine",
        image: "/images/home/cat-genai/kitchen-machine.png",
        href: hrefs.smallAppliances,
      },
      { name: "Air Fryer", image: "/images/home/cat-genai/air-fryer.png", href: hrefs.smallAppliances },
      { name: "Home Lighting", image: "/images/home/cat-genai/lighting.png", href: hrefs.lighting },
      {
        name: "Garment Care",
        image: "/images/home/cat-genai/garment-care.png",
        href: hrefs.smallAppliances,
      },
      { name: "Microwave", image: "/images/home/cat-genai/microwave.png", href: hrefs.smallAppliances },
      {
        name: "Sandwich Maker",
        image: "/images/home/cat-genai/sandwich-maker.png",
        href: hrefs.smallAppliances,
      },
    ];
  }

  return [
    { name: "Cameras", image: "/images/home/cat-cameras-teal.png", href: hrefs.photography },
    {
      name: "Coffee Machines",
      image: "/images/home/cat-coffee-teal.png",
      href: hrefs.coffeeMakersGrinders,
    },
    {
      name: "Vacuum Cleaners",
      image: "/images/home/cat-vacuum-teal.png",
      href: hrefs.floorCare,
    },
    { name: "Personal Care", image: "/images/home/cat-personal-teal.png", href: hrefs.personalCare },
    { name: "Gaming & Acc", image: "/images/home/cat-gaming-teal.png", href: hrefs.gaming },
    { name: "Hand Blender", image: "/images/home/cat-blender-teal.png", href: hrefs.smallAppliances },
    { name: "Kitchen Machine", image: "/images/home/cat-kitchen-teal.png", href: hrefs.smallAppliances },
    { name: "Air Fryer", image: "/images/home/cat-airfryer-teal.png", href: hrefs.smallAppliances },
    { name: "Home Lighting", image: "/images/home/cat-lighting-teal.png", href: hrefs.lighting },
    { name: "Garment Care", image: "/images/home/cat-garment-teal.png", href: hrefs.smallAppliances },
    { name: "Microwave", image: "/images/home/cat-microwave-teal.png", href: hrefs.smallAppliances },
    {
      name: "Sandwich Maker",
      image: "/images/home/cat-sandwich-maker-teal.png",
      href: hrefs.smallAppliances,
      imageClassName: "object-cover object-[center_65%]",
    },
  ];
}
