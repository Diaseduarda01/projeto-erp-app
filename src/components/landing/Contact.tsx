import { Button } from "@/components/ui/button";
import { MapPin, Phone, Clock, MessageCircle, Instagram } from "lucide-react";

const Contact = () => {
  return (
    <section id="contato" className="py-24 bg-cream-dark">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Info */}
          <div>
            <span className="inline-block text-primary text-sm font-medium tracking-[0.3em] uppercase mb-4">
              Contato
            </span>
            <h2 className="text-4xl md:text-5xl font-serif font-medium text-foreground mb-6">
              Venha nos <span className="text-gold-gradient">Conhecer</span>
            </h2>
            <p className="text-muted-foreground mb-10 leading-relaxed">
              Estamos prontas para receber você em nosso espaço. 
              Entre em contato e agende sua visita.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-1">Endereço</h3>
                  <p className="text-muted-foreground">
                    Alameda Rio Negro, 1000 - Alphaville<br />
                    Barueri - SP
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-1">Telefone</h3>
                  <p className="text-muted-foreground">(11) 99999-9999</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-1">Horário de Funcionamento</h3>
                  <p className="text-muted-foreground">
                    Segunda a Sexta: 9h às 19h<br />
                    Sábado: 9h às 16h
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Instagram className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-1">Instagram</h3>
                  <a 
                    href="https://instagram.com/musasp" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    @musasp
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-10">
              <a
                href="https://wa.me/5511999999999?text=Olá! Gostaria de agendar uma visita"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="gold" size="xl">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Falar no WhatsApp
                </Button>
              </a>
            </div>
          </div>

          {/* Map Placeholder */}
          <div className="relative">
            <div className="h-full min-h-[400px] bg-muted rounded-2xl overflow-hidden shadow-elegant">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3658.0876087856597!2d-46.84955!3d-23.5040556!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94cf02283df5e3c5%3A0x7f0c0c0c0c0c0c0c!2sAlphaville%2C%20Barueri%20-%20SP!5e0!3m2!1spt-BR!2sbr!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "400px" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Localização Musa SPA"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
