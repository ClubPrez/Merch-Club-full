import ProductResearch from "@/components/showroom/product-research";
import { mensQuarterZip } from "@/data/hologic-mens-quarter-zip";

export default function ShowroomHologicMensQuarterZip() {
  return <ProductResearch data={mensQuarterZip} chartTitle="Men's size chart" />;
}
