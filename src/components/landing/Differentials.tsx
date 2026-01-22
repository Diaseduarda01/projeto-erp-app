import { Check } from "lucide-react";

const differentials = [
  "Ambiente privativo e exclusivo",
  "Agendamento flexível via WhatsApp",
  "Atendimento humanizado e personalizado",
  "Produtos dermocosméticos de alta performance",
  "Protocolos customizados para cada tipo de pele",
  "Localização privilegiada em Alphaville",
  "Estacionamento fácil",
  "Compromisso com resultados visíveis",
];

const Differentials = () => {
  return (
    <section id="diferenciais" className="py-24 bg-noir relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block text-gold-light text-sm font-medium tracking-[0.3em] uppercase mb-4">
            Diferenciais
          </span>
          <h2 className="text-4xl md:text-5xl font-serif font-medium text-cream mb-6">
            Por que escolher a <span className="text-gold-gradient">Musa SPA</span>?
          </h2>
          <p className="text-cream/70 mb-12 max-w-2xl mx-auto">
            Oferecemos uma experiência completa de cuidado e beleza, 
            onde cada detalhe é pensado para você.
          </p>

          {/* Differentials Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {differentials.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-4 bg-cream/5 rounded-lg border border-cream/10 hover:border-primary/30 transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="text-cream/90 text-left">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Differentials;
