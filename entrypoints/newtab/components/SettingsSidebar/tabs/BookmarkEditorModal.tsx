import { useEffect, useRef, useState } from "react";
import { Button, Input, Modal } from "animal-island-ui";
import { ImagePlus, RotateCcw } from "lucide-react";
import { BookmarkIcon } from "../../BookMark/BookmarkIcon";
import { ICON_TYPES, prepareCustomIcon } from "../../BookMark/iconImage";
import type { BookmarkItem } from "../../../store";
import { useI18n } from "../../../i18n";

type BookmarkDraft = {
  title: string;
  url: string;
  backgroundColor: string;
  icon?: string;
};

type BookmarkEditorModalProps = {
  open: boolean;
  bookmarkItem?: BookmarkItem;
  defaultBackgroundColor: string;
  onClose: () => void;
  onSave: (bookmarkItem: BookmarkItem) => boolean;
};

function normalizeUrl(url: string) {
  const trimmedUrl = url.trim();

  if (!trimmedUrl) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmedUrl)) {
    return trimmedUrl;
  }

  return `https://${trimmedUrl}`;
}

function BookmarkEditorModal({
  open,
  bookmarkItem,
  defaultBackgroundColor,
  onClose,
  onSave,
}: BookmarkEditorModalProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<BookmarkDraft>({
    title: "",
    url: "",
    backgroundColor: defaultBackgroundColor,
  });
  const [formError, setFormError] = useState("");

  const [processing, setProcessing] = useState(false);
  const uploadId = useRef(0);
  const upload = useRef<HTMLInputElement>(null);

  async function chooseIcon(file: File) {
    const id = ++uploadId.current;
    setFormError("");
    setProcessing(true);
    try {
      const icon = await prepareCustomIcon(file);
      if (id === uploadId.current)
        setDraft((current) => ({ ...current, icon }));
    } catch {
      if (id === uploadId.current) setFormError(t("bookmarkIconInvalid"));
    } finally {
      if (id === uploadId.current) setProcessing(false);
    }
  }

  useEffect(() => {
    uploadId.current++;
    setProcessing(false);
    if (!open) {
      return;
    }

    setDraft({
      title: bookmarkItem?.title ?? "",
      icon: bookmarkItem?.icon,
      url: bookmarkItem?.url ?? "",
      backgroundColor: bookmarkItem?.backgroundColor ?? defaultBackgroundColor,
    });
    setFormError("");
  }, [bookmarkItem, defaultBackgroundColor, open]);

  const handleSave = () => {
    const title = draft.title.trim();
    const url = normalizeUrl(draft.url);

    if (!title || !url) {
      setFormError(t("bookmarkRequired"));
      return;
    }

    const saved = onSave({
      title,
      url,
      backgroundColor: draft.backgroundColor.trim() || defaultBackgroundColor,
      ...(draft.icon ? { icon: draft.icon } : {}),
    });
    if (!saved) setFormError(t("configStorageError"));
  };

  return (
    <Modal
      open={open}
      title={bookmarkItem ? t("bookmarkEditTitle") : t("bookmarkAddTitle")}
      width={420}
      footer={null}
      onClose={onClose}
      typewriter={false}
    >
      <div className="max-h-[65dvh] w-full space-y-4 overflow-y-auto p-1">
        <label className="block space-y-2">
          <span className="text-sm font-black text-[#725d42]">
            {t("bookmarkTitle")}
          </span>
          <Input
            value={draft.title}
            placeholder={t("bookmarkTitlePlaceholder")}
            onChange={(event) =>
              setDraft((currentDraft) => ({
                ...currentDraft,
                title: event.target.value,
              }))
            }
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-black text-[#725d42]">URL</span>
          <Input
            value={draft.url}
            placeholder="https://example.com"
            onChange={(event) =>
              setDraft((currentDraft) => ({
                ...currentDraft,
                url: event.target.value,
              }))
            }
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-black text-[#725d42]">
            {t("bookmarkBackgroundColor")}
          </span>
          <div className="flex items-center gap-3">
            <input
              type="color"
              className="h-10 w-12 rounded-lg border-2 border-[#c4b89e]"
              value={draft.backgroundColor}
              onChange={(event) =>
                setDraft((currentDraft) => ({
                  ...currentDraft,
                  backgroundColor: event.target.value,
                }))
              }
            />
            <Input
              value={draft.backgroundColor}
              placeholder="#fdf8e4"
              onChange={(event) =>
                setDraft((currentDraft) => ({
                  ...currentDraft,
                  backgroundColor: event.target.value,
                }))
              }
            />
          </div>
        </label>
        <div className="space-y-2 text-sm font-black text-[#725d42]">
          <span>{t("bookmarkIcon")}</span>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="grid size-14 shrink-0 place-items-center rounded-2xl border-3 border-white shadow-sm"
              style={{ backgroundColor: draft.backgroundColor }}
            >
              <BookmarkIcon
                item={{ ...draft, url: normalizeUrl(draft.url) }}
                preview
              />
            </span>
            <input
              type="file"
              className="hidden"
              ref={upload}
              accept={ICON_TYPES.join(",")}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void chooseIcon(file);
              }}
            />
            <Button
              size="small"
              type="primary"
              icon={<ImagePlus size={16} />}
              disabled={processing}
              onClick={() => upload.current?.click()}
            >
              {t("bookmarkIconUpload")}
            </Button>
            <Button
              size="small"
              type="text"
              icon={<RotateCcw size={15} />}
              disabled={processing || !draft.icon}
              onClick={() => {
                setDraft((current) => ({ ...current, icon: undefined }));
                setFormError("");
              }}
            >
              {t("bookmarkIconAuto")}
            </Button>
          </div>
        </div>
        {formError ? (
          <div className="rounded-xl bg-[#f4efe3] px-3 py-2 text-sm font-bold text-[#8a7966]">
            {formError}
          </div>
        ) : null}
        <div className="flex gap-3">
          <Button
            block
            type="primary"
            disabled={processing}
            onClick={handleSave}
          >
            {t("commonSave")}
          </Button>
          <Button block type="text" onClick={onClose}>
            {t("commonCancel")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default BookmarkEditorModal;
