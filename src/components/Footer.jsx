import logo from '../assets/Logo.png';
import './Footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="main-footer">
      <div className="footer-container">
        <div className="footer-brand" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <img src={logo} alt="MR. RABBIT Logo" style={{ height: '48px', width: 'auto' }} />
          <span className="footer-logo">MR. RABBIT</span>
          <p className="footer-tagline">Productos premium seleccionados para el cuidado y alimentación de conejos, cobayas y hámsteres.</p>
        </div>
        
        <div className="footer-links">
          <h4>Explorar</h4>
          <ul>
            <li><a href="/catalogo">Alimentos completos</a></li>
            <li><a href="/catalogo">Henos frescos</a></li>
            <li><a href="/catalogo">Snacks y Accesorios</a></li>
            <li><a href="/cuidados">Guía de cuidados</a></li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Redes y Soporte</h4>
          <ul>
            <li>
              <a href="https://www.instagram.com/mr.rabbit.mx?igsh=NDh0czM1cGZvMzR5" target="_blank" rel="noopener noreferrer" className="footer-social-link">
                Instagram
              </a>
            </li>
            <li>
              <a href="https://www.facebook.com/MR.RABBITCUU/?locale=es_LA" target="_blank" rel="noopener noreferrer" className="footer-social-link">
                Facebook
              </a>
            </li>
            <li>
              <a href="https://wa.me/526142328935?text=Hola%20MR.%20RABBIT,%20tengo%20una%20duda%20con%20mi%20pedido" target="_blank" rel="noopener noreferrer" className="footer-social-link">
                WhatsApp Soporte
              </a>
            </li>
          </ul>
        </div>
        
        <div className="footer-policies">
          <h4>Compromiso</h4>
          <p className="no-animals-notice">Queda estrictamente prohibida la venta y comercialización de animales vivos en esta plataforma.</p>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {currentYear} MR. RABBIT. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}

export default Footer;
