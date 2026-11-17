const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/`;

export const hologicPresentation = {
  client: "HOLOGIC",
  title: "Champions Club 2027",
  description: "Apparel presentation prepared for HOLOGIC by Merch Club.",
  pages: [
    { title: "Herring Men's Quarter-Zip", detail: "On model" },
    { title: "Herring Men's Quarter-Zip", detail: "Side & back details" },
    { title: "Herring Men's Quarter-Zip", detail: "Front & back views" },
    { title: "Herring Ladies Full-Zip", detail: "On model" },
    { title: "Herring Ladies Full-Zip", detail: "Front & back views" },
    { title: "Loft Ladies Quilted Vest", detail: "On model" },
    { title: "Loft Men's Quilted Vest", detail: "On model" },
    { title: "Loft Quilted Vests", detail: "Product views" },
    { title: "Loft Quilted Vests", detail: "Alternate product views" },
  ].map((page, index) => ({
    ...page,
    id: index + 1,
    thumbnail: `${base}page-${index + 1}-700.jpg`,
    image: `${base}page-${index + 1}-1800.jpg`,
    width: 1391,
    height: 1800,
  })),
};
