const sizingBase = `${import.meta.env.BASE_URL}images/showrooms/baker-group/sizing/`;

export const bakerMensSizeChartImage = `${sizingBase}mens-size-chart.png`;
export const bakerWomensSizeChartImage = `${sizingBase}womens-size-chart.png`;

export const bakerMensSizeChart = [
  { size: "S", numeric: "", chest: "35–38", waist: "30–32.5", hip: "35–37" },
  { size: "M", numeric: "", chest: "39–41", waist: "33–35", hip: "38–40" },
  { size: "L", numeric: "", chest: "42–44", waist: "36–39", hip: "41–44" },
  { size: "XL", numeric: "", chest: "46–49", waist: "40–44", hip: "45–47" },
  { size: "XXL", numeric: "", chest: "50–53", waist: "45–48", hip: "48–51" },
  { size: "XXXL", numeric: "", chest: "54–57", waist: "49–53", hip: "52–55" },
  { size: "XXXXL", numeric: "", chest: "58–60", waist: "54–57", hip: "56–58.5" },
];

export const bakerWomensSizeChart = [
  { size: "XS", numeric: "0–2", chest: "32–34", waist: "24–27", hip: "34–36" },
  { size: "S", numeric: "4–6", chest: "34.5–36", waist: "27–29", hip: "36.5–38" },
  { size: "M", numeric: "8–10", chest: "36.5–38", waist: "29–32", hip: "38.5–40.5" },
  { size: "L", numeric: "12–14", chest: "39–41", waist: "32–35", hip: "41–43.5" },
  { size: "XL", numeric: "16–18", chest: "41.5–44", waist: "35–38", hip: "44–46.5" },
  { size: "XXL", numeric: "20–22", chest: "45–47", waist: "38–41", hip: "47–49.5" },
  { size: "XXXL", numeric: "24–26", chest: "47–50", waist: "41–44", hip: "50–53" },
];

export const bakerMeasureInstructions = [
  { label: "Chest", text: "Measure around the fullest part of your chest, keeping the tape measure horizontal." },
  { label: "Waist", text: "Measure around the narrowest part, typically where your body bends side to side, keeping the tape measure horizontal." },
  { label: "Hips", text: "Measure around the fullest part of your hips, keeping the tape measure horizontal." },
];
