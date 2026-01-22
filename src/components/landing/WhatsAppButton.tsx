import { MessageCircle } from "lucide-react";

const WhatsAppButton = () => {
  return (
    <a
      href="https://wa.me/5511999999999?text=Olá! Gostaria de agendar um horário"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-[hsl(142,70%,45%)] text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:bg-[hsl(142,70%,40%)] transition-all duration-300 hover:scale-110 animate-float"
      aria-label="Agendar pelo WhatsApp"
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  );
};

export default WhatsAppButton;
