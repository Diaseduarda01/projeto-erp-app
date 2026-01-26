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
                    Condomínio Centro Comercial Alphaville - Calçada dos Crisântemos - Alphaville Comercial<br />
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
                  <p className="text-muted-foreground">(11) 94979-1718</p>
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
                    href="https://www.instagram.com/musaspaoficial?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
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
                href="https://wa.me/5511949791718?text=Olá! Gostaria de agendar uma visita"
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
                src="https://www.google.com/maps?q=Condom%C3%ADnio+Centro+Comercial+Alphaville+-+Cal%C3%A7ada+dos+Cris%C3%A2ntemos+-+Alphaville+Comercial,+Barueri+-+SP,+06453-008&output=embed"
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
