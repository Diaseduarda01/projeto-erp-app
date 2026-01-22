import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import serviceFacial from "@/assets/service-facial.jpg";
import serviceMassage from "@/assets/service-massage.jpg";
import serviceDetox from "@/assets/service-detox.jpg";

const services = [
  {
    id: 1,
    title: "Limpeza de Pele",
    description: "Tratamento profundo que remove impurezas, desobstrui poros e promove uma pele radiante e saudável.",
    image: serviceFacial,
    duration: "60 min",
  },
  {
    id: 2,
    title: "Detox Facial",
    description: "Revitalização completa com produtos premium que eliminam toxinas e devolvem a luminosidade natural.",
    image: serviceDetox,
    duration: "90 min",
  },
  {
    id: 3,
    title: "Massagens Estéticas",
    description: "Técnicas exclusivas para modelagem corporal, drenagem linfática e relaxamento profundo.",
    image: serviceMassage,
    duration: "60-90 min",
  },
];

const Services = () => {
  return (
    <section id="servicos" className="py-24 bg-cream-dark">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-primary text-sm font-medium tracking-[0.3em] uppercase mb-4">
            Nossos Serviços
          </span>
          <h2 className="text-4xl md:text-5xl font-serif font-medium text-foreground mb-6">
            Tratamentos <span className="text-gold-gradient">Exclusivos</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Cada procedimento é personalizado para atender às necessidades únicas da sua pele,
            utilizando produtos premium e técnicas avançadas.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card
              key={service.id}
              className="group overflow-hidden border-0 shadow-elegant bg-background hover:shadow-gold transition-all duration-500 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-noir/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-4 right-4 bg-primary text-primary-foreground px-3 py-1 text-sm font-medium rounded">
                  {service.duration}
                </div>
              </div>
              <CardContent className="p-6">
                <h3 className="text-2xl font-serif font-medium text-foreground mb-3 group-hover:text-gold-gradient transition-all duration-300">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                  {service.description}
                </p>
                <a
                  href="https://wa.me/5511999999999?text=Olá! Gostaria de saber mais sobre o serviço de ${service.title}"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-primary font-medium text-sm group/link"
                >
                  Agendar agora
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/link:translate-x-1" />
                </a>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <a
            href="https://wa.me/5511999999999?text=Olá! Gostaria de conhecer todos os serviços disponíveis"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="gold" size="xl">
              Ver Todos os Tratamentos
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Services;
