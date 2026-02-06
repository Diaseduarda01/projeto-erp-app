import { useState } from "react";
import { X, Plus, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Cores pré-definidas para tags
const tagColors = [
  { name: "gray", bg: "bg-gray-100 dark:bg-gray-800", text: "text-gray-700 dark:text-gray-300", border: "border-gray-300" },
  { name: "red", bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-400", border: "border-red-300" },
  { name: "orange", bg: "bg-orange-100 dark:bg-orange-900/30", text: "text-orange-700 dark:text-orange-400", border: "border-orange-300" },
  { name: "yellow", bg: "bg-yellow-100 dark:bg-yellow-900/30", text: "text-yellow-700 dark:text-yellow-400", border: "border-yellow-300" },
  { name: "green", bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-700 dark:text-green-400", border: "border-green-300" },
  { name: "blue", bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-400", border: "border-blue-300" },
  { name: "purple", bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-700 dark:text-purple-400", border: "border-purple-300" },
  { name: "pink", bg: "bg-pink-100 dark:bg-pink-900/30", text: "text-pink-700 dark:text-pink-400", border: "border-pink-300" },
];

interface ClientTag {
  id: number;
  name: string;
  color: string;
}

interface ClientTagsProps {
  tags: ClientTag[];
  onTagAdd?: (tag: Omit<ClientTag, "id">) => void;
  onTagRemove?: (tagId: number) => void;
  editable?: boolean;
  size?: "sm" | "md";
  maxVisible?: number;
}

export function ClientTags({
  tags,
  onTagAdd,
  onTagRemove,
  editable = false,
  size = "md",
  maxVisible = 3,
}: ClientTagsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [selectedColor, setSelectedColor] = useState(tagColors[0]);

  const visibleTags = tags.slice(0, maxVisible);
  const hiddenCount = tags.length - maxVisible;

  const handleAddTag = () => {
    if (newTagName.trim() && onTagAdd) {
      onTagAdd({ name: newTagName.trim(), color: selectedColor.name });
      setNewTagName("");
      setIsOpen(false);
    }
  };

  const getTagColor = (colorName: string) => {
    return tagColors.find((c) => c.name === colorName) || tagColors[0];
  };

  return (
    <div className="flex flex-wrap items-center gap-1">
      {visibleTags.map((tag) => {
        const color = getTagColor(tag.color);
        return (
          <Badge
            key={tag.id}
            variant="outline"
            className={cn(
              "border",
              color.bg,
              color.text,
              color.border,
              size === "sm" ? "text-[10px] px-1.5 py-0" : "text-xs px-2 py-0.5"
            )}
          >
            {tag.name}
            {editable && onTagRemove && (
              <button
                onClick={() => onTagRemove(tag.id)}
                className="ml-1 hover:bg-black/10 rounded-full p-0.5"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            )}
          </Badge>
        );
      })}

      {hiddenCount > 0 && (
        <Badge variant="outline" className={cn("text-xs", size === "sm" && "text-[10px]")}>
          +{hiddenCount}
        </Badge>
      )}

      {editable && onTagAdd && (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-6 px-1.5",
                size === "sm" && "h-5"
              )}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-3" align="start">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Nova Tag</span>
              </div>

              <Input
                placeholder="Nome da tag"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
                className="h-8"
              />

              <div className="space-y-1.5">
                <span className="text-xs text-muted-foreground">Cor</span>
                <div className="flex gap-1.5 flex-wrap">
                  {tagColors.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color)}
                      className={cn(
                        "w-6 h-6 rounded-full border-2 transition-all",
                        color.bg,
                        selectedColor.name === color.name
                          ? "ring-2 ring-offset-2 ring-primary"
                          : "hover:scale-110"
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button size="sm" onClick={handleAddTag} disabled={!newTagName.trim()}>
                  Adicionar
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

// Componente para filtrar por tags
interface TagFilterProps {
  availableTags: ClientTag[];
  selectedTags: number[];
  onTagToggle: (tagId: number) => void;
}

export function TagFilter({ availableTags, selectedTags, onTagToggle }: TagFilterProps) {
  const getTagColor = (colorName: string) => {
    return tagColors.find((c) => c.name === colorName) || tagColors[0];
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {availableTags.map((tag) => {
        const color = getTagColor(tag.color);
        const isSelected = selectedTags.includes(tag.id);

        return (
          <button
            key={tag.id}
            onClick={() => onTagToggle(tag.id)}
            className={cn(
              "px-2 py-1 rounded-full text-xs border transition-all",
              isSelected
                ? cn(color.bg, color.text, color.border, "ring-2 ring-offset-1 ring-primary/50")
                : "bg-muted hover:bg-muted/80"
            )}
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
}

// Lista de tags sugeridas comuns para SPAs
export const suggestedTags: Omit<ClientTag, "id">[] = [
  { name: "VIP", color: "purple" },
  { name: "Recorrente", color: "green" },
  { name: "Novo", color: "blue" },
  { name: "Aniversariante", color: "pink" },
  { name: "Inativo", color: "gray" },
  { name: "Pendência", color: "red" },
  { name: "Preferencial", color: "orange" },
  { name: "Indicação", color: "yellow" },
];
