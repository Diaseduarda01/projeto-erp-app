import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import heroImage from "@/assets/hero-spa.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Sala de tratamento Musa SPA"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-noir/80 via-noir/60 to-noir/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-32">
        <div className="max-w-2xl">
          <span className="inline-block text-gold-light text-sm font-medium tracking-[0.3em] uppercase mb-6 animate-fade-in">
            Estética Premium em Alphaville
          </span>
          
          <h1 className="text-5xl md:text-7xl font-serif font-medium text-cream leading-tight mb-6 animate-slide-up">
            Descubra a sua
            <span className="block text-gold-gradient">beleza natural</span>
          </h1>
          
          <p className="text-cream/80 text-lg md:text-xl mb-10 max-w-xl animate-slide-up animation-delay-200">
            Tratamentos faciais e corporais exclusivos em um ambiente sofisticado, 
            pensado para realçar sua beleza única.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-slide-up animation-delay-300">
            <a
              href="https://wa.me/5511999999999?text=Olá! Gostaria de agendar um horário"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="gold" size="xl" className="w-full sm:w-auto">
                <MessageCircle className="mr-2 h-5 w-5" />
                Agendar pelo WhatsApp
              </Button>
            </a>
            <a href="#servicos">
              <Button variant="goldOutline" size="xl" className="w-full sm:w-auto text-cream border-cream/50 hover:bg-cream hover:text-noir">
                Conhecer Serviços
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
