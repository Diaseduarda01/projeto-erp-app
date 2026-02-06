import { useState, useRef } from "react";
import { Camera, Upload, X, User, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface AvatarUploadProps {
  currentImage?: string;
  name: string;
  onImageChange?: (file: File | null) => void;
  onImageUrlChange?: (url: string | null) => void;
  size?: "sm" | "md" | "lg" | "xl";
  editable?: boolean;
}

const sizeClasses = {
  sm: "h-10 w-10",
  md: "h-16 w-16",
  lg: "h-24 w-24",
  xl: "h-32 w-32",
};

const iconSizes = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5",
  xl: "h-6 w-6",
};

export function AvatarUpload({
  currentImage,
  name,
  onImageChange,
  onImageUrlChange,
  size = "lg",
  editable = true,
}: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImage || null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validação do arquivo
    if (!file.type.startsWith("image/")) {
      alert("Por favor, selecione uma imagem válida.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("A imagem deve ter no máximo 5MB.");
      return;
    }

    setIsUploading(true);

    try {
      // Cria preview local
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Notifica componente pai
      onImageChange?.(file);
      
      // Simula upload (substituir por upload real)
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      setDialogOpen(false);
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    onImageChange?.(null);
    onImageUrlChange?.(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (!editable) {
    return (
      <Avatar className={sizeClasses[size]}>
        <AvatarImage src={previewUrl || undefined} alt={name} />
        <AvatarFallback className="bg-primary/10 text-primary">
          {initials || <User className={iconSizes[size]} />}
        </AvatarFallback>
      </Avatar>
    );
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <button className="relative group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full">
          <Avatar className={cn(sizeClasses[size], "transition-opacity group-hover:opacity-80")}>
            <AvatarImage src={previewUrl || undefined} alt={name} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {initials || <User className={iconSizes[size]} />}
            </AvatarFallback>
          </Avatar>
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center rounded-full",
              "bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity",
              "text-white"
            )}
          >
            <Camera className={iconSizes[size]} />
          </div>
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Foto do Perfil</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-4">
          {/* Preview grande */}
          <div className="relative">
            <Avatar className="h-40 w-40">
              <AvatarImage src={previewUrl || undefined} alt={name} />
              <AvatarFallback className="bg-primary/10 text-primary text-4xl">
                {initials || <User className="h-16 w-16" />}
              </AvatarFallback>
            </Avatar>
            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              </div>
            )}
          </div>

          {/* Input file escondido */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Botões de ação */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={triggerFileInput}
              disabled={isUploading}
            >
              <Upload className="h-4 w-4 mr-2" />
              {previewUrl ? "Alterar Foto" : "Escolher Foto"}
            </Button>

            {previewUrl && (
              <Button
                variant="destructive"
                onClick={handleRemove}
                disabled={isUploading}
              >
                <X className="h-4 w-4 mr-2" />
                Remover
              </Button>
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Formatos aceitos: JPG, PNG, GIF (máx. 5MB)
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Versão simplificada para listas
interface ClientAvatarProps {
  name: string;
  photo?: string;
  size?: "xs" | "sm" | "md";
  showBadge?: React.ReactNode;
}

const listSizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
};

export function ClientAvatar({ name, photo, size = "sm", showBadge }: ClientAvatarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative">
      <Avatar className={listSizes[size]}>
        <AvatarImage src={photo} alt={name} />
        <AvatarFallback className="bg-primary/10 text-primary font-medium">
          {initials}
        </AvatarFallback>
      </Avatar>
      {showBadge && (
        <div className="absolute -top-1 -right-1">
          {showBadge}
        </div>
      )}
    </div>
  );
}
