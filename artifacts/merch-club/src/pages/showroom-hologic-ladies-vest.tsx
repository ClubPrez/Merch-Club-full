import ProductResearch from "@/components/showroom/product-research";
import { ladiesVest } from "@/data/hologic-ladies-vest";

export default function ShowroomHologicLadiesVest() {
  return <ProductResearch data={ladiesVest} chartTitle="Women's size chart" />;
}
