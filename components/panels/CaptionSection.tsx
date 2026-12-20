import { useId } from "react";
import { CAPTION_MAX, HASHTAG_MAX, captionLength, captionOf, copyCaption, hashtagsIn } from "@/lib/caption";
import { useEditor } from "@/lib/store";
import { Group, Note } from "./ui";

/**
 * The words to post with it on Instagram. Instagram only receives the image from a share,
 * so the caption is kept with the post and copied when saving, ready to paste.
 */
export default function CaptionSection() {
  const id = useId();
  const fmt = useEditor((s) => s.fmt);
  const caption = useEditor(captionOf);
  const update = useEditor((s) => s.update);
  const showToast = useEditor((s) => s.showToast);
  const length = captionLength(caption);
  const tags = hashtagsIn(caption);

  return (
    <Group title="Instagram caption">
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={id} className="text-xs font-semibold">
          Caption
        </label>
        <textarea
          id={id}
          rows={4}
          className="input min-h-[90px] resize-y leading-[1.4]"
          placeholder="Write the caption to post this with. Add up to 5 #hashtags."
          value={caption}
          // Not through the slide's own copy: a carousel has one caption, whichever slide is picked.
          onChange={(e) => update(["posts", fmt], { igCaption: e.target.value })}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted tabular-nums">
          <span className={length > CAPTION_MAX ? "font-semibold text-danger" : ""}>
            {length.toLocaleString()} / {CAPTION_MAX.toLocaleString()}
          </span>
          <span className={tags > HASHTAG_MAX ? "font-semibold text-danger" : ""}>
            {tags} / {HASHTAG_MAX} hashtags
          </span>
        </div>
        {tags > HASHTAG_MAX && <span className="text-xs text-danger">Instagram allows {HASHTAG_MAX} hashtags a post. Keep your best ones.</span>}
        {length > CAPTION_MAX && <span className="text-xs text-danger">Instagram cuts captions at {CAPTION_MAX.toLocaleString()} characters.</span>}
      </div>
      <button
        type="button"
        className="btn btn-small self-start"
        disabled={!caption.trim()}
        onClick={async () => showToast((await copyCaption()) ? "Caption copied. Paste it in Instagram." : "Couldn't copy. Select the text and copy it.")}
      >
        Copy caption
      </button>
      <Note>Saved with this post. When you save to Photos or share, it&apos;s copied too, ready to paste in Instagram.</Note>
    </Group>
  );
}
