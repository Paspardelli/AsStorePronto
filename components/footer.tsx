import { MapPin, Phone, Clock, Instagram } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-secondary border-t border-border">
      {/* Gold accent line */}
      <div className="h-1 bg-linear-to-r from-transparent via-primary to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-serif text-2xl font-bold mb-4">
              <span className="text-primary">As</span>
              <span className="text-foreground">Store</span>
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              O point do streetwear no bairro. Tênis, bonés, camisetas e conjuntos com estilo e
              qualidade.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4 text-primary">Contato</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Rua das rosas 645 - cidade jardim</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">(19) 99807-3953</span>
              </li>
              <li className="flex items-center gap-3">
                <Instagram className="h-4 w-4 text-primary" />
                <a
                  href="https://www.instagram.com/asstore_oficiall?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  @asstore_oficiall
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-semibold mb-4 text-primary">Horário de Funcionamento</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-primary" />
                <div>
                  <p>Segunda a Sábado: 10h às 19h</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} AsStore. Mais vendidos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
