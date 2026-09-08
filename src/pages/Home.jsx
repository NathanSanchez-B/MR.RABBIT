import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import cruellaImg from '../assets/cruella.jpg';
import c2Img from '../assets/c2.jpg';
import c3Img from '../assets/c3.jpg';
import c4Img from '../assets/c4.jpg';
import c5Img from '../assets/c5.jpg';
import c10Img from '../assets/c10.jpg';
import './Home.css';

function Home() {
  return (
    <main className="home-container">
      {/* Hero Section Layout de dos columnas */}
      <section className="hero-section">
        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="hero-title">Especialistas en conejos, cobayas y hámsteres</h1>
          <p className="hero-subtitle">
            Alimentación natural, henos selectos y accesorios premium de alta calidad para consentir a tus mascotas pequeñas.
          </p>
          <div className="hero-actions">
            <Link to="/catalogo" className="btn-primary pill-button">Ver Catálogo</Link>
            <a href="#mascotas" className="btn-secondary pill-button">Buscar por Mascota</a>
          </div>
        </motion.div>
        
        <div className="hero-image-container">
          <img src={cruellaImg} alt="Conejo MR. RABBIT" className="hero-image" />
        </div>
      </section>

      {/* Nueva Sección de Categorías Destacadas */}
      <section className="categories-grid-section">
        <h2 className="section-title">Categorías Destacadas</h2>
        <div className="categories-grid-row">
          <div className="category-column">
            <div className="category-img-container">
              <img src={c2Img} alt="Alimentación" className="category-img" />
            </div>
            <h3 className="category-title">Alimentación</h3>
            <p className="category-desc">Piensos balanceados y completos formulados para su nutrición diaria.</p>
            <Link to="/catalogo?category=alimentacion" className="btn-secondary pill-button sm-button">Saber más</Link>
          </div>
          
          <div className="category-column">
            <div className="category-img-container">
              <img src={c10Img} alt="Henos Selectos" className="category-img" />
            </div>
            <h3 className="category-title">Henos Selectos</h3>
            <p className="category-desc">Heno fresco de avena cosechado de forma natural y libre de pesticidas.</p>
            <Link to="/catalogo?category=heno" className="btn-secondary pill-button sm-button">Saber más</Link>
          </div>
          
          <div className="category-column">
            <div className="category-img-container">
              <img src={c3Img} alt="Snacks y Roer" className="category-img" />
            </div>
            <h3 className="category-title">Snacks y Roer</h3>
            <p className="category-desc">Túneles de heno y juguetes de madera natural para su recreación.</p>
            <Link to="/catalogo?category=snacks" className="btn-secondary pill-button sm-button">Saber más</Link>
          </div>

          <div className="category-column">
            <div className="category-img-container">
              <img src={c4Img} alt="Higiene y Salud" className="category-img" />
            </div>
            <h3 className="category-title">Higiene y Salud</h3>
            <p className="category-desc">Sustratos limpios y productos esenciales para el cuidado de su hábitat.</p>
            <Link to="/catalogo?category=higiene" className="btn-secondary pill-button sm-button">Saber más</Link>
          </div>

          <div className="category-column">
            <div className="category-img-container">
              <img src={c5Img} alt="Accesorios" className="category-img" />
            </div>
            <h3 className="category-title">Accesorios</h3>
            <p className="category-desc">Comederos, bebederos y juguetes adaptados para su comodidad.</p>
            <Link to="/catalogo?category=accesorios" className="btn-secondary pill-button sm-button">Saber más</Link>
          </div>
        </div>
      </section>

      {/* Sección Características Editorial */}
      <section className="features-section">
        <div className="feature-item">
          <svg className="feature-icon" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 3.58 1 9.8a7 7 0 0 1-13.9.2"></path><path d="M9 22v-4h4"></path></svg>
          <h4>100% Natural</h4>
          <p>Henos y snacks cosechados de manera sostenible y sin conservantes artificiales.</p>
        </div>
        <div className="feature-item">
          <svg className="feature-icon" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 11 2 2 4-4"></path></svg>
          <h4>Pago Seguro</h4>
          <p>Respaldado por la tecnología y seguridad de MercadoPago.</p>
        </div>
        <div className="feature-item">
          <svg className="feature-icon" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>
          <h4>Ética Animal</h4>
          <p>Comprometidos con el bienestar. No comercializamos animales vivos bajo ninguna circunstancia.</p>
        </div>
      </section>

      {/* Sección Categorías de Mascota minimalista */}
      <section id="mascotas" className="mascotas-section">
        <h2 className="section-title">Elige tu mascota</h2>
        <div className="mascotas-grid">
          <div className="mascota-card">
            <h3>Conejos</h3>
            <p>Henos frescos, piensos completos, snacks naturales y todo para su recreación y salud.</p>
            <Link to="/catalogo?petType=conejos" className="btn-card">Explorar conejos</Link>
          </div>
          
          <div className="mascota-card">
            <h3>Cobayas</h3>
            <p>Alimento rico en Vitamina C, henos deliciosos y accesorios adaptados a sus necesidades.</p>
            <Link to="/catalogo?petType=cobayas" className="btn-card">Explorar cobayas</Link>
          </div>

          <div className="mascota-card">
            <h3>Hámsteres</h3>
            <p>Alimento especializado, sustratos seguros, ruedas de ejercicio y juguetes para roer.</p>
            <Link to="/catalogo?petType=hamsteres" className="btn-card">Explorar hámsteres</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
