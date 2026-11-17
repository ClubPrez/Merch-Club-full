import ProductResearch from "@/components/showroom/product-research";
import { mensVest } from "@/data/hologic-mens-vest";

export default function ShowroomHologicMensVest() {
  return <ProductResearch data={mensVest} chartTitle="Men's size chart" />;
}
