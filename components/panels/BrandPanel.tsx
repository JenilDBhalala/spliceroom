import { useRef, useState } from "react";
import type { Brand } from "@/types/post";
import { downloadBackup, restoreBackup } from "@/lib/backup";
import { toastUndo } from "@/lib/history";
import { deleteAllData } from "@/lib/reset";
import { setThemePref, useThemePref, type ThemePref } from "@/lib/theme";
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

/** `inSheet`: shown in the phone layout's sheet, which has its own title and close button. */
export default function BrandPanel({ inSheet = false }: { inSheet?: boolean }) {
  const brand = useEditor((s) => s.brand);
  const theme = useThemePref();
  const update = useEditor((s) => s.update);
  const setMode = useEditor((s) => s.setMode);
  const set = (patch: Partial<Brand>) => update(["brand"], patch);
  const text = (label: string, key: "name" | "display" | "posts" | "followers" | "following" | "bio" | "link", extra = {}) => (
    <TextField label={label} value={brand[key]} onChange={(v) => set({ [key]: v })} {...extra} />
  );
  return (
    <>
      {/* In the phone's sheet, the sheet itself has the title and a close button. */}
      {!inSheet && (
        <PanelHeader title="My page">
          <button type="button" className="btn btn-small btn-primary" onClick={() => setMode("slide")}>
            Done
          </button>
        </PanelHeader>
      )}
      <Note>Fill this in once. Your name, picture and colors are reused on every post.</Note>
      <Group title="Page">
        {text("Page name", "name", { tip: "Shown top left on headline covers when there is no logo image." })}
        <ImageSlot label="Logo image" path={["brand", "logo"]} contain empty="Optional transparent PNG. Replaces the page name." />
        <ColorField label="Brand color" value={brand.accent} onChange={(accent) => set({ accent })} />
        <Note>Colors the words you wrap in *stars* on your posts.</Note>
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
      <Group title="Appearance">
        <Segmented<ThemePref>
          label="Theme"
          value={theme}
          options={[
            ["light", "Light"],
            ["dark", "Dark"],
            ["auto", "Auto"],
          ]}
          onChange={setThemePref}
        />
        <Note>Auto follows your phone or computer&apos;s setting.</Note>
      </Group>
      <Group title="Your data">
        <Note>Your posts, photos and settings are saved only in this browser. Nothing is uploaded.</Note>
        <Backup />
        <button
          type="button"
          className="btn btn-small btn-ghost btn-danger self-start"
          onClick={() => {
            if (confirm("Delete everything Spliceroom saved in this browser: your work, My posts, page details and settings? This can't be undone."))
              void deleteAllData();
          }}
        >
          Delete all my data
        </button>
      </Group>
      <LegalLinks />
    </>
  );
}

/**
 * Download everything as one file, or open such a file: the way to keep work safe from cleared browser data,
 * or to move it between a phone and a computer.
 */
function Backup() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const showToast = useEditor((s) => s.showToast);

  const save = async () => {
    setBusy(true);
    try {
      const n = await downloadBackup();
      showToast(`Backup saved${n ? ` with ${n} post${n === 1 ? "" : "s"} from My posts` : ""}. Keep it somewhere safe.`);
    } catch {
      showToast("Couldn't make the backup. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const open = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    const r = await restoreBackup(file);
    setBusy(false);
    if (!r.ok) return showToast(r.reason);
    const extra = r.added ? ` and ${r.added} post${r.added === 1 ? "" : "s"} added to My posts` : "";
    toastUndo(`Backup opened: your work is back${extra}.`);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-small" disabled={busy} onClick={save}>
          Download backup
        </button>
        <button type="button" className="btn btn-small btn-ghost" disabled={busy} onClick={() => fileRef.current?.click()}>
          Open a backup
        </button>
      </div>
      <Note>One file with your work, page details and My posts, photos included. Open it here or on another phone or computer to carry on.</Note>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          void open(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
