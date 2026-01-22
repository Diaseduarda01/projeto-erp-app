import { Sparkles, Heart, Award, Users } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "Produtos Premium",
    description: "Utilizamos apenas produtos de alta qualidade, selecionados criteriosamente.",
  },
  {
    icon: Heart,
    title: "Atendimento Exclusivo",
    description: "Cada cliente recebe atenção personalizada e acompanhamento individual.",
  },
  {
    icon: Award,
    title: "Profissionais Certificados",
    description: "Equipe altamente qualificada com formação e especializações.",
  },
  {
    icon: Users,
    title: "Ambiente Acolhedor",
    description: "Espaço pensado para proporcionar relaxamento e bem-estar completo.",
  },
];

const About = () => {
  return (
    <section id="sobre" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Text Content */}
          <div>
            <span className="inline-block text-primary text-sm font-medium tracking-[0.3em] uppercase mb-4">
              Sobre Nós
            </span>
            <h2 className="text-4xl md:text-5xl font-serif font-medium text-foreground mb-6">
              A Musa <span className="text-gold-gradient">SPA</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
              Localizada em Alphaville, Barueri, a Musa SPA é um refúgio de beleza e bem-estar. 
              Nossa clínica foi criada para mulheres que buscam tratamentos estéticos de excelência 
              em um ambiente sofisticado e acolhedor.
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Com profissionais altamente qualificados e tecnologias de ponta, oferecemos uma 
              experiência única onde cada detalhe foi pensado para realçar sua beleza natural 
              e promover seu bem-estar.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 py-8 border-y border-border">
              <div className="text-center">
                <span className="block text-3xl font-serif font-medium text-gold-gradient">5+</span>
                <span className="text-sm text-muted-foreground">Anos de Experiência</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-serif font-medium text-gold-gradient">1000+</span>
                <span className="text-sm text-muted-foreground">Clientes Satisfeitas</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-serif font-medium text-gold-gradient">15+</span>
                <span className="text-sm text-muted-foreground">Tratamentos</span>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="p-6 bg-card rounded-lg border border-border hover:border-primary/30 hover:shadow-gold transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-medium text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
