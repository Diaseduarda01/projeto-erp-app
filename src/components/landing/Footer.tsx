import { Link } from "react-router-dom";
import { Instagram, Facebook, Phone } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-noir text-cream py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center mb-4">
              <span className="text-3xl font-serif font-semibold tracking-wider text-gold-gradient">
                MUSA
              </span>
              <span className="ml-2 text-sm font-sans text-cream/60 tracking-widest">
                SPA
              </span>
            </div>
            <p className="text-cream/60 mb-6 max-w-sm leading-relaxed">
              Clínica de estética premium em Alphaville. 
              Realçamos sua beleza natural com tratamentos exclusivos.
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.instagram.com/musaspaoficial?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-cream/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://facebook.com/musasp"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-cream/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://wa.me/5511949791718"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-cream/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg font-medium mb-4">Links Rápidos</h4>
            <ul className="space-y-3">
              <li>
                <a href="#sobre" className="text-cream/60 hover:text-primary transition-colors">
                  Sobre Nós
                </a>
              </li>
              <li>
                <a href="#servicos" className="text-cream/60 hover:text-primary transition-colors">
                  Serviços
                </a>
              </li>
              <li>
                <a href="#diferenciais" className="text-cream/60 hover:text-primary transition-colors">
                  Diferenciais
                </a>
              </li>
              <li>
                <a href="#contato" className="text-cream/60 hover:text-primary transition-colors">
                  Contato
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg font-medium mb-4">Contato</h4>
            <ul className="space-y-3 text-cream/60">
              <li>Condomínio Centro Comercial Alphaville - Calçada dos Crisântemos - Alphaville Comercial</li>  
              <li>Barueri - SP</li>
              <li>(11) 94979-1718</li>
              <li>contato@musasp.com.br</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cream/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-cream/40 text-sm">
            © {new Date().getFullYear()} Musa SPA. Todos os direitos reservados.
          </p>
          <Link
            to="/login"
            className="text-cream/40 text-sm hover:text-primary transition-colors"
          >
            Área Administrativa
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
