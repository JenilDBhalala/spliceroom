import type { Brand } from "@/types/post";
import { useEditor } from "@/lib/store";
import ColorField from "@/components/fields/ColorField";
import ImageSlot from "@/components/fields/ImageSlot";
import Segmented from "@/components/fields/Segmented";
import SelectField from "@/components/fields/SelectField";
import TextField from "@/components/fields/TextField";
import Toggle from "@/components/fields/Toggle";
import LegalLinks from "@/components/LegalLinks";
import { Group, Note, PanelHeader, Row } from "./ui";

const EXPORT_SIZES = [
  [2, "Sharper (2× size)"],
  [1, "Instagram size (1080 wide)"],
] as const;
export const FILE_TYPES = [
  ["png", "PNG (best quality)"],
  ["jpg", "JPG (smaller file)"],
] as const;

/** `onDone` overrides the Done button (the phone layout closes its sheet instead). */
export default function BrandPanel({ onDone }: { onDone?: () => void }) {
  const brand = useEditor((s) => s.brand);
  const update = useEditor((s) => s.update);
  const setMode = useEditor((s) => s.setMode);
  const set = (patch: Partial<Brand>) => update(["brand"], patch);
  const text = (label: string, key: "name" | "display" | "posts" | "followers" | "following" | "bio" | "link", extra = {}) => (
    <TextField label={label} value={brand[key]} onChange={(v) => set({ [key]: v })} {...extra} />
  );
  return (
    <>
      <PanelHeader title="My page">
        <button type="button" className="btn btn-small btn-primary" onClick={() => (onDone ? onDone() : setMode("slide"))}>
          Done
        </button>
      </PanelHeader>
      <Note>Fill this in once. Your name, picture and colors are reused on every post.</Note>
      <Group title="Page">
        {text("Page name", "name", { tip: "Shown top left on headline covers when there is no logo image." })}
        <ImageSlot label="Logo image" path={["brand", "logo"]} contain empty="Optional transparent PNG. Replaces the page name." />
        <ColorField label="Theme color" value={brand.accent} onChange={(accent) => set({ accent })} />
      </Group>
      <Group title="Follow card">
        <ImageSlot label="Profile picture" path={["brand", "avatar"]} empty="Optional. Without one, your logo or page name is used." />
        {text("Display name", "display")}
        <Toggle label="Blue tick" checked={brand.verified} onChange={(verified) => set({ verified })} />
        <Row>
          {text("Posts", "posts")}
          {text("Followers", "followers")}
          {text("Following", "following")}
        </Row>
        {text("Bio", "bio", { area: true, tip: "One line per row, up to 5. @handles show in purple." })}
        {text("Link", "link")}
      </Group>
      <Group title="Download">
        <SelectField
          label="Image size"
          value={brand.exportScale}
          options={EXPORT_SIZES}
          onChange={(exportScale) => set({ exportScale })}
        />
        <Segmented<NonNullable<Brand["exportFormat"]>> label="File type" value={brand.exportFormat ?? "png"} options={FILE_TYPES} onChange={(exportFormat) => set({ exportFormat })} />
        <Note>The post shape (4:5, 1:1, 9:16) is set at the top. The sharper size stays crisp when zoomed in; Instagram scales it down on upload.</Note>
      </Group>
      <LegalLinks />
    </>
  );
}
