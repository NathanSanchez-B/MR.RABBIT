import { useState } from 'react';
import './CareGuide.css';

// Importación de infografías locales
import imgNutricion from '../assets/alimentacion.jpeg';
import imgCorteUnas from '../assets/Uñas.jpeg';
import imgEdad from '../assets/edad.jpeg';
import imgCuidadosGral from '../assets/cuidados.jpg';

function CareGuide() {
  const [selectedImage, setSelectedImage] = useState(null);

  // Lista de reglas de oro simplificadas (diseño minimalista sin iconos y lenguaje cotidiano)
  const goldenRules = [
    {
      id: 'no-sol',
      tag: 'Temperatura',
      title: 'Evita el sol directo',
      description: 'Nunca dejes a tu conejito expuesto al sol directo ni en habitaciones encerradas y calientes. Ellos no sudan como nosotros y su temperatura corporal sube tan rápido que pueden sufrir un golpe de calor grave en cuestión de minutos.',
      alertText: 'Asegúrate de que siempre tenga sombra y agua fresca disponible.'
    },
    {
      id: 'no-banos',
      tag: 'Higiene',
      title: 'No lo bañes con agua',
      description: 'Bañar a un conejo con agua le provoca un estrés y un miedo tan grande que puede dañar su corazón. Además, tienen el pelo muy denso y tarda tanto tiempo en secarse que les puede causar neumonía u hongos en la piel.',
      alertText: 'Para limpiarlo, usa toallitas húmedas de bebé o cepíllalo seguido.'
    },
    {
      id: 'adaptacion',
      tag: 'Primeros días',
      title: 'Dale espacio al llegar',
      description: 'Cuando llegue a su nuevo hogar, déjalo tranquilo en su corral. No intentes cargarlo ni perseguirlo por la casa para acariciarlo de inmediato. Necesita tiempo para acostumbrarse a los nuevos ruidos y olores sin estresarse.',
      alertText: 'Espera unos días antes de interactuar demasiado con él.'
    },
    {
      id: 'alimentos-prohibidos',
      tag: 'Alimentación',
      title: 'Cuidado con lo que come',
      description: 'Su estómago es extremadamente delicado. No le des nunca pan, galletas, dulces, semillas ni lácteos. Evita por completo alimentos peligrosos como el aguacate, la cebolla, el ajo y el chocolate, ya que son muy tóxicos para él.',
      alertText: 'Su comida diaria debe ser heno en abundancia y pellets especiales.'
    }
  ];

  // Listado de infografías de consulta visual
  const infografias = [
    {
      id: 'nutricion',
      title: 'Guía de Alimentación',
      desc: 'Muestra las porciones correctas de heno diario, verduras verdes permitidas y pienso.',
      src: imgNutricion
    },
    {
      id: 'unas',
      title: 'Cómo cortar las uñas',
      desc: 'Explicación sencilla de dónde hacer el corte para no lastimarlo ni provocar sangrado.',
      src: imgCorteUnas
    },
    {
      id: 'edad',
      title: 'Etapas y Crecimiento',
      desc: 'Qué cuidados y alimentación necesita tu conejito según vaya creciendo.',
      src: imgEdad
    },
    {
      id: 'cuidados-gral',
      title: 'Cuidados generales',
      desc: 'Consejos prácticos sobre su espacio de juego, cepillado y comportamiento en casa.',
      src: imgCuidadosGral
    }
  ];

  return (
    <main className="care-page-clean-container">
      {/* Encabezado Editorial Minimalista */}
      <header className="care-editorial-header">
        <span className="editorial-eyebrow">Guía práctica</span>
        <h1 className="editorial-title">Guía de cuidados</h1>
        <p className="editorial-subtitle">
          Instrucciones básicas de seguridad y material visual de consulta para asegurar el bienestar y la salud de tu conejito en casa.
        </p>
      </header>

      {/* SECCIÓN 1: REGLAS DE ORO (Minimalistas) */}
      <section className="care-rules-section">
        <div className="section-meta-header">
          <h2>Reglas básicas de salud</h2>
          <p>Cuatro cuidados fundamentales que debes conocer para evitar enfermedades graves.</p>
        </div>

        <div className="rules-clean-grid">
          {goldenRules.map((rule) => (
            <div key={rule.id} className="rule-clean-card">
              <div className="rule-clean-card-header">
                <span className="rule-tag-pill">{rule.tag}</span>
              </div>
              
              <h3 className="rule-clean-title">{rule.title}</h3>
              <p className="rule-clean-description">{rule.description}</p>
              
              {/* Alerta interna simplificada y sobria */}
              <div className="rule-clean-alert-box">
                <span className="alert-box-text">💡 {rule.alertText}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECCIÓN 2: REFERENCIA VISUAL (Galería Grid con Hover Zoom) */}
      <section className="visual-reference-section">
        <div className="section-meta-header">
          <h2>Guías visuales y consulta</h2>
          <p>Haz clic en las imágenes para ver las infografías de cuidado detalladas en pantalla completa.</p>
        </div>

        <div className="reference-images-grid">
          {infografias.map((info) => (
            <div 
              key={info.id} 
              className="reference-image-card"
              onClick={() => setSelectedImage(info)}
            >
              <div className="reference-img-container">
                <img src={info.src} alt={info.title} className="reference-thumbnail" />
                <div className="reference-img-hover-overlay">
                  <div className="overlay-pill">
                    <span>Ampliar imagen</span>
                  </div>
                </div>
              </div>
              <div className="reference-card-footer">
                <h4>{info.title}</h4>
                <p>{info.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECCIÓN 3: LIGHTBOX MODAL */}
      {selectedImage && (
        <div 
          className="clean-lightbox-overlay"
          onClick={() => setSelectedImage(null)}
        >
          <div className="clean-lightbox-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button" 
              className="clean-lightbox-close-btn"
              onClick={() => setSelectedImage(null)}
            >
              Cerrar
            </button>
            
            <div className="clean-lightbox-image-wrapper">
              <img 
                src={selectedImage.src} 
                alt={selectedImage.title} 
                className="clean-lightbox-large-image" 
              />
            </div>
            
            <div className="clean-lightbox-caption-bar">
              <h3>{selectedImage.title}</h3>
              <p>{selectedImage.desc}</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default CareGuide;
