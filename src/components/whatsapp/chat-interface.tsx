import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Send,
  Paperclip,
  Smile,
  Mic,
  Image,
  FileText,
  MoreVertical,
  Phone,
  Video,
  Search,
  ArrowLeft,
  Check,
  CheckCheck,
  Clock,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// Types
export interface ChatContact {
  id: string;
  name: string;
  phone: string;
  photo?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
  isOnline?: boolean;
  typing?: boolean;
}

export interface ChatMessage {
  id: string;
  content: string;
  type: "text" | "image" | "document" | "audio" | "video";
  mediaUrl?: string;
  timestamp: string;
  status: "pending" | "sent" | "delivered" | "read" | "failed";
  isFromMe: boolean;
  replyTo?: {
    id: string;
    content: string;
  };
}

// Message Status Icons
const statusIcons = {
  pending: Clock,
  sent: Check,
  delivered: CheckCheck,
  read: CheckCheck,
  failed: X,
};

const statusColors = {
  pending: "text-gray-400",
  sent: "text-gray-400",
  delivered: "text-gray-400",
  read: "text-blue-500",
  failed: "text-red-500",
};

// Contact List Item
interface ContactListItemProps {
  contact: ChatContact;
  isSelected?: boolean;
  onClick: () => void;
}

function ContactListItem({ contact, isSelected, onClick }: ContactListItemProps) {
  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors border-b",
        isSelected && "bg-muted"
      )}
    >
      <div className="relative">
        <Avatar className="h-12 w-12">
          <AvatarImage src={contact.photo} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        {contact.isOnline && (
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
        )}
      </div>

      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between">
          <p className="font-medium text-sm truncate">{contact.name}</p>
          <span className="text-[10px] text-muted-foreground">
            {contact.lastMessageTime}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground truncate max-w-[180px]">
            {contact.typing ? (
              <span className="text-green-600">digitando...</span>
            ) : (
              contact.lastMessage
            )}
          </p>
          {contact.unreadCount && contact.unreadCount > 0 && (
            <Badge className="h-5 w-5 p-0 flex items-center justify-center bg-green-500 text-white text-[10px]">
              {contact.unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </button>
  );
}

// Message Bubble
interface MessageBubbleProps {
  message: ChatMessage;
  showTime?: boolean;
}

function MessageBubble({ message, showTime = true }: MessageBubbleProps) {
  const StatusIcon = statusIcons[message.status];

  return (
    <div
      className={cn(
        "flex mb-1",
        message.isFromMe ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[70%] rounded-lg px-3 py-2",
          message.isFromMe
            ? "bg-green-600 text-white rounded-br-none"
            : "bg-card border rounded-bl-none"
        )}
      >
        {/* Reply reference */}
        {message.replyTo && (
          <div
            className={cn(
              "border-l-2 pl-2 mb-1 text-xs opacity-80",
              message.isFromMe ? "border-white/50" : "border-primary"
            )}
          >
            {message.replyTo.content.substring(0, 50)}...
          </div>
        )}

        {/* Content based on type */}
        {message.type === "image" && message.mediaUrl && (
          <img
            src={message.mediaUrl}
            alt="Imagem"
            className="rounded-md max-w-full mb-1"
          />
        )}

        {message.type === "document" && (
          <div className="flex items-center gap-2 bg-black/10 rounded p-2 mb-1">
            <FileText className="h-6 w-6" />
            <span className="text-sm">Documento</span>
          </div>
        )}

        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>

        {/* Time and status */}
        {showTime && (
          <div
            className={cn(
              "flex items-center justify-end gap-1 mt-1",
              message.isFromMe ? "text-white/70" : "text-muted-foreground"
            )}
          >
            <span className="text-[10px]">
              {format(new Date(message.timestamp), "HH:mm")}
            </span>
            {message.isFromMe && (
              <StatusIcon
                className={cn("h-3 w-3", statusColors[message.status])}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Chat Header
interface ChatHeaderProps {
  contact: ChatContact;
  onBack?: () => void;
  onCall?: () => void;
  onVideoCall?: () => void;
  onSearch?: () => void;
}

function ChatHeader({ contact, onBack, onCall, onVideoCall, onSearch }: ChatHeaderProps) {
  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-3 p-3 bg-muted/50 border-b">
      {onBack && (
        <Button variant="ghost" size="icon" onClick={onBack} className="md:hidden">
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}

      <Avatar className="h-10 w-10">
        <AvatarImage src={contact.photo} />
        <AvatarFallback className="bg-primary/10 text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1">
        <p className="font-medium text-sm">{contact.name}</p>
        <p className="text-xs text-muted-foreground">
          {contact.typing ? (
            <span className="text-green-600">digitando...</span>
          ) : contact.isOnline ? (
            "online"
          ) : (
            contact.phone
          )}
        </p>
      </div>

      <div className="flex items-center gap-1">
        {onVideoCall && (
          <Button variant="ghost" size="icon" onClick={onVideoCall}>
            <Video className="h-5 w-5" />
          </Button>
        )}
        {onCall && (
          <Button variant="ghost" size="icon" onClick={onCall}>
            <Phone className="h-5 w-5" />
          </Button>
        )}
        {onSearch && (
          <Button variant="ghost" size="icon" onClick={onSearch}>
            <Search className="h-5 w-5" />
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Ver perfil</DropdownMenuItem>
            <DropdownMenuItem>Silenciar notificações</DropdownMenuItem>
            <DropdownMenuItem>Limpar conversa</DropdownMenuItem>
            <DropdownMenuItem className="text-red-600">Bloquear</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// Message Input
interface MessageInputProps {
  onSend: (message: string) => void;
  onAttach?: () => void;
  onEmoji?: () => void;
  onAudio?: () => void;
  disabled?: boolean;
}

function MessageInput({ onSend, onAttach, onEmoji, onAudio, disabled }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (message.trim()) {
      onSend(message.trim());
      setMessage("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-center gap-2 p-3 bg-muted/50 border-t">
      {onEmoji && (
        <Button variant="ghost" size="icon" onClick={onEmoji}>
          <Smile className="h-5 w-5 text-muted-foreground" />
        </Button>
      )}

      {onAttach && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Paperclip className="h-5 w-5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <Image className="h-4 w-4 mr-2" /> Imagem
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FileText className="h-4 w-4 mr-2" /> Documento
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <Input
        ref={inputRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Digite uma mensagem..."
        className="flex-1"
        disabled={disabled}
      />

      {message.trim() ? (
        <Button size="icon" onClick={handleSend} disabled={disabled}>
          <Send className="h-5 w-5" />
        </Button>
      ) : onAudio ? (
        <Button variant="ghost" size="icon" onClick={onAudio}>
          <Mic className="h-5 w-5 text-muted-foreground" />
        </Button>
      ) : null}
    </div>
  );
}

// Main Chat Interface
interface WhatsAppChatProps {
  contacts: ChatContact[];
  messages: ChatMessage[];
  selectedContactId?: string;
  onSelectContact: (contactId: string) => void;
  onSendMessage: (message: string) => void;
  onLoadMoreMessages?: () => void;
  className?: string;
}

export function WhatsAppChat({
  contacts,
  messages,
  selectedContactId,
  onSelectContact,
  onSendMessage,
  onLoadMoreMessages,
  className,
}: WhatsAppChatProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedContact = contacts.find((c) => c.id === selectedContactId);

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  );

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = format(new Date(message.timestamp), "yyyy-MM-dd");
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, ChatMessage[]>);

  return (
    <div className={cn("flex h-[600px] border rounded-lg overflow-hidden bg-card", className)}>
      {/* Contacts sidebar */}
      <div
        className={cn(
          "w-80 border-r flex flex-col",
          selectedContactId && "hidden md:flex"
        )}
      >
        <div className="p-3 border-b">
          <Input
            placeholder="Buscar conversa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9"
          />
        </div>
        <ScrollArea className="flex-1">
          {filteredContacts.map((contact) => (
            <ContactListItem
              key={contact.id}
              contact={contact}
              isSelected={selectedContactId === contact.id}
              onClick={() => onSelectContact(contact.id)}
            />
          ))}
        </ScrollArea>
      </div>

      {/* Chat area */}
      <div className={cn("flex-1 flex flex-col", !selectedContactId && "hidden md:flex")}>
        {selectedContact ? (
          <>
            <ChatHeader
              contact={selectedContact}
              onBack={() => onSelectContact("")}
            />

            {/* Messages area */}
            <ScrollArea className="flex-1 p-4 bg-muted/30">
              {Object.entries(groupedMessages).map(([date, msgs]) => (
                <div key={date}>
                  {/* Date separator */}
                  <div className="flex justify-center my-4">
                    <Badge variant="secondary" className="text-[10px] font-normal">
                      {format(new Date(date), "dd 'de' MMMM", { locale: ptBR })}
                    </Badge>
                  </div>

                  {msgs.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </ScrollArea>

            <MessageInput
              onSend={onSendMessage}
              onAttach={() => {}}
              onEmoji={() => {}}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <div className="text-center text-muted-foreground">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Send className="h-10 w-10 opacity-50" />
              </div>
              <p className="text-lg font-medium">WhatsApp Business</p>
              <p className="text-sm">Selecione uma conversa para começar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
