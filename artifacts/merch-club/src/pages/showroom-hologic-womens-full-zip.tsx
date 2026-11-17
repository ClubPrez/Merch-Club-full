import ProductResearch from "@/components/showroom/product-research";
import { womensFullZip } from "@/data/hologic-womens-full-zip";

export default function ShowroomHologicWomensFullZip() {
  return <ProductResearch data={womensFullZip} chartTitle="Women's size chart" />;
}
