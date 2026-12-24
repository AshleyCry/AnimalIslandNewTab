import { useMemo, useState } from "react";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { BackButton, SettingsActionButton } from "./SettingsControls";
import { useNewtabStore, type BookmarkItem } from "../../../store";
import BookmarkEditorModal from "./BookmarkEditorModal";
import { useI18n } from "../../../i18n";

type SortableBookmarkItemProps = {
  id: string;
  bookmarkItem: BookmarkItem;
  onDelete: () => void;
  onEdit: () => void;
};

const DEFAULT_BOOKMARK_BACKGROUND = "#fdf8e4";

// Keep the row inside the visible list while the pointer drives edge scrolling.
const restrictToList: Modifier = ({
  containerNodeRect,
  draggingNodeRect,
  transform,
}) => {
  if (!containerNodeRect || !draggingNodeRect) return transform;

  const minY = containerNodeRect.top - draggingNodeRect.top;
  const maxY = containerNodeRect.bottom - draggingNodeRect.bottom;
  return {
    ...transform,
    x: 0,
    y: Math.max(minY, Math.min(maxY, transform.y)),
  };
};

function getBookmarkId(bookmarkItem: BookmarkItem, index: number) {
  return `${index}-${bookmarkItem.title}-${bookmarkItem.url}`;
}

function SortableBookmarkItem({
  id,
  bookmarkItem,
  onDelete,
  onEdit,
}: SortableBookmarkItemProps) {
  const { t } = useI18n();
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });
  const transformStyle = transform
    ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
    : undefined;

  return (
    <div
      ref={setNodeRef}
      className="flex items-center gap-3 rounded-2xl bg-white/70 p-3 text-[#725d42] shadow-sm"
      style={{
        transform: transformStyle,
        transition,
      }}
    >
      <button
        type="button"
        className="cursor-grab text-[#8a7966] active:cursor-grabbing"
        aria-label={t("bookmarkDragSort")}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-5 w-5" />
      </button>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-black">{bookmarkItem.title}</div>
        <div className="truncate text-xs font-bold text-[#8a7966]">
          {bookmarkItem.url}
        </div>
      </div>
      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#725d42] transition-colors hover:bg-[#f4efe3]"
          aria-label={t("bookmarkEdit")}
          onClick={onEdit}
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#c45f4d] transition-colors hover:bg-[#f4efe3]"
          aria-label={t("bookmarkDelete")}
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function BookmarkSettingsPanel({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const bookmarkItems = useNewtabStore((state) => state.config.bookmarkItems);
  const updateConfig = useNewtabStore((state) => state.updateConfig);
  const [storageError, setStorageError] = useState(false);
  const saveList = (items: BookmarkItem[]) => {
    const saved = updateConfig({ bookmarkItems: items });
    setStorageError(!saved);
    return saved;
  };
  const sensors = useSensors(useSensor(PointerSensor));
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const sortableIds = useMemo(
    () =>
      bookmarkItems.map((bookmarkItem, index) =>
        getBookmarkId(bookmarkItem, index),
      ),
    [bookmarkItems],
  );
  const isEditorOpen = editingIndex !== null;
  const editingBookmarkItem =
    editingIndex !== null ? bookmarkItems[editingIndex] : undefined;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = sortableIds.indexOf(String(active.id));
    const newIndex = sortableIds.indexOf(String(over.id));

    if (oldIndex < 0 || newIndex < 0) {
      return;
    }

    saveList(arrayMove(bookmarkItems, oldIndex, newIndex));
  };

  const handleAdd = () => {
    setEditingIndex(bookmarkItems.length);
  };

  const handleEdit = (index: number) => {
    setEditingIndex(index);
  };

  const handleDelete = (index: number) => {
    saveList(bookmarkItems.filter((_, itemIndex) => itemIndex !== index));
  };

  const handleCloseEditor = () => {
    setEditingIndex(null);
  };

  const handleSave = (bookmarkItem: BookmarkItem) => {
    const nextBookmarkItems = [...bookmarkItems];

    if (editingIndex === bookmarkItems.length) {
      nextBookmarkItems.push(bookmarkItem);
    } else if (editingIndex !== null) {
      nextBookmarkItems[editingIndex] = bookmarkItem;
    }

    if (!saveList(nextBookmarkItems)) return false;
    handleCloseEditor();
    return true;
  };

  return (
    <div>
      <div className="mb-2 flex shrink-0 items-center justify-between gap-3 py-2">
        <BackButton onBack={onBack} />
        <SettingsActionButton icon={Plus} onClick={handleAdd}>
          {t("bookmarkAdd")}
        </SettingsActionButton>
      </div>

      {storageError && !isEditorOpen && (
        <p role="alert" className="mb-2 text-[#ae513a]">
          {t("configStorageError")}
        </p>
      )}
      {bookmarkItems.length > 0 ? (
        <DndContext
          sensors={sensors}
          modifiers={[restrictToList]}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortableIds}
            strategy={verticalListSortingStrategy}
          >
            <div className="settings-scroll-area -mx-2 space-y-3 px-2 pb-1">
              {bookmarkItems.map((bookmarkItem, index) => (
                <SortableBookmarkItem
                  key={sortableIds[index]}
                  id={sortableIds[index]}
                  bookmarkItem={bookmarkItem}
                  onDelete={() => handleDelete(index)}
                  onEdit={() => handleEdit(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="rounded-2xl bg-white/70 p-4 text-center text-sm font-bold text-[#8a7966]">
          {t("bookmarkEmptyShortcuts")}
        </div>
      )}

      <BookmarkEditorModal
        open={isEditorOpen}
        bookmarkItem={editingBookmarkItem}
        defaultBackgroundColor={DEFAULT_BOOKMARK_BACKGROUND}
        onClose={handleCloseEditor}
        onSave={handleSave}
      />
    </div>
  );
}

export default BookmarkSettingsPanel;
