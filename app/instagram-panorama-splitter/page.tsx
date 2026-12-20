import SplitToolPage, { splitToolMetadata } from "@/components/SplitToolPage";
import { splitToolBySlug } from "@/lib/splitTools";

const tool = splitToolBySlug("instagram-panorama-splitter");

export const metadata = splitToolMetadata(tool);

export default function Page() {
  return <SplitToolPage tool={tool} />;
}
