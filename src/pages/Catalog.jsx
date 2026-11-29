import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { db } from '../services/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import './Catalog.css';

// Mock de productos de respaldo para desarrollo inicial si Firestore está vacío
const MOCK_PRODUCTS = [
  {
    productId: 'prod_1',
    name: 'Heno de Alfalfa Premium 1kg',
    description: 'Heno de alfalfa fresca deshidratada al sol, rico en calcio y fibra para el desgaste dental.',
    price: 180.00,
    stock: 12,
    petType: 'conejos',
    category: 'henos',
    imageUrl: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=400&q=80',
    isActive: true
  },
  {
    productId: 'prod_2',
    name: 'Pienso Completo para Conejo Adulto 1.5kg',
    description: 'Pellets extrusionados formulados especialmente para las necesidades digestivas del conejo adulto.',
    price: 320.00,
    stock: 20,
    petType: 'conejos',
    category: 'alimento completo',
    imageUrl: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400&q=80',
    isActive: true
  },
  {
    productId: 'prod_3',
    name: 'Snack de Diente de León y Caléndula',
    description: 'Mezcla floral natural ideal como premio y para estimular la búsqueda de alimento.',
    price: 95.00,
    stock: 5,
    petType: 'conejos',
    category: 'snacks_accesorios',
    imageUrl: 'https://images.unsplash.com/photo-1569591159212-b02ea8a9f239?w=400&q=80',
    isActive: true
  },
  {
    productId: 'prod_4',
    name: 'Heno de Avena Silvestre 1kg',
    description: 'Excelente calidad de heno de avena verde, rico en fibra cruda y muy sabroso.',
    price: 165.00,
    stock: 15,
    petType: 'cobayas',
    category: 'henos',
    imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&q=80',
    isActive: true
  },
  {
    productId: 'prod_5',
    name: 'Pienso con Vitamina C para Cobaya 1.5kg',
    description: 'Alimento completo enriquecido con Vitamina C estabilizada, esencial para evitar el escorbuto en cobayas.',
    price: 310.00,
    stock: 18,
    petType: 'cobayas',
    category: 'alimento completo',
    imageUrl: 'https://images.unsplash.com/photo-1534361960057-19889db9621e?w=400&q=80',
    isActive: true
  },
  {
    productId: 'prod_6',
    name: 'Túnel Recreativo de Madera y Heno',
    description: 'Juguete comestible para roer y esconderse, fabricado con materiales seguros no tóxicos.',
    price: 240.00,
    stock: 3,
    petType: 'cobayas',
    category: 'snacks_accesorios',
    imageUrl: 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=400&q=80',
    isActive: true
  },
  {
    productId: 'prod_7',
    name: 'Pack Ahorro Bienvenida Conejos',
    description: 'Kit de inicio que incluye 1 heno de alfalfa, 1 pienso completo y un juguete de madera.',
    price: 520.00,
    stock: 8,
    petType: 'conejos',
    category: 'packs_especiales',
    imageUrl: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=400&q=80',
    isActive: true
  }
];

const getCategoryLabel = (cat) => {
  const mapping = {
    'alimentacion': 'Alimentación',
    'alimento completo': 'Alimentación',
    'heno': 'Henos Selectos',
    'henos': 'Henos Selectos',
    'snacks': 'Snacks y Roer',
    'snacks_accesorios': 'Snacks y Roer',
    'higiene': 'Higiene y Salud',
    'accesorios': 'Accesorios',
    'packs_especiales': 'Packs Especiales'
  };
  return mapping[cat] || cat;
};

function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  
  // Estados de datos de Firebase
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados de filtrado
  const [selectedPet, setSelectedPet] = useState(searchParams.get('petType') || 'todos');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'todos');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const productsColRef = collection(db, 'products');
        const q = query(productsColRef, where('isActive', '==', true));
        const querySnapshot = await getDocs(q);
        
        const productsList = [];
        querySnapshot.forEach((docSnapshot) => {
          productsList.push({
            productId: docSnapshot.id,
            ...docSnapshot.data()
          });
        });
        
        // Los productos de ejemplo solo se usan en desarrollo; en producción nunca aparecen.
        if (productsList.length === 0 && import.meta.env.DEV) {
          setProducts(MOCK_PRODUCTS);
        } else {
          setProducts(productsList);
        }
      } catch (err) {
        console.error("Error al leer productos de Firestore:", err);
        setProducts(import.meta.env.DEV ? MOCK_PRODUCTS : []);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);
  
  // Sincroniza filtros con la URL durante el render (sin efecto)
  const [prevSearchParams, setPrevSearchParams] = useState(searchParams);
  if (prevSearchParams !== searchParams) {
    setPrevSearchParams(searchParams);
    const petParam = searchParams.get('petType');
    if (petParam) setSelectedPet(petParam);
    const catParam = searchParams.get('category');
    if (catParam) setSelectedCategory(catParam);
  }

  const handlePetFilterChange = (pet) => {
    setSelectedPet(pet);
    const newParams = {};
    if (pet !== 'todos') newParams.petType = pet;
    if (selectedCategory !== 'todos') newParams.category = selectedCategory;
    setSearchParams(newParams);
  };

  const handleCategoryFilterChange = (cat) => {
    setSelectedCategory(cat);
    const newParams = {};
    if (selectedPet !== 'todos') newParams.petType = selectedPet;
    if (cat !== 'todos') newParams.category = cat;
    setSearchParams(newParams);
  };

  // Filtrar productos
  const filteredProducts = products.filter((product) => {
    if (!product.isActive) return false;
    
    const matchesPet = selectedPet === 'todos' || product.petType === selectedPet;
    
    const matchesCategory = selectedCategory === 'todos' || 
      (selectedCategory === 'alimentacion' && (product.category === 'alimentacion' || product.category === 'alimento completo')) ||
      (selectedCategory === 'heno' && (product.category === 'heno' || product.category === 'henos')) ||
      (selectedCategory === 'snacks' && (product.category === 'snacks' || product.category === 'snacks_accesorios')) ||
      (selectedCategory === 'higiene' && product.category === 'higiene') ||
      (selectedCategory === 'accesorios' && (product.category === 'accesorios' || product.category === 'snacks_accesorios'));
      
    const matchesSearchText = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              product.description.toLowerCase().includes(searchQuery.toLowerCase());
                          
    return matchesPet && matchesCategory && matchesSearchText;
  });

  return (
    <main className="catalog-container">
      <h1 className="catalog-title">Catálogo</h1>
      
      {/* Barra de Filtros Superior */}
      <div className="catalog-top-filters">
        <button
          className={`top-filter-btn ${selectedCategory === 'todos' ? 'active' : ''}`}
          onClick={() => handleCategoryFilterChange('todos')}
        >
          Todos los Productos
        </button>
        <button
          className={`top-filter-btn ${selectedCategory === 'alimentacion' ? 'active' : ''}`}
          onClick={() => handleCategoryFilterChange('alimentacion')}
        >
          Alimentación
        </button>
        <button
          className={`top-filter-btn ${selectedCategory === 'heno' ? 'active' : ''}`}
          onClick={() => handleCategoryFilterChange('heno')}
        >
          Henos Selectos
        </button>
        <button
          className={`top-filter-btn ${selectedCategory === 'snacks' ? 'active' : ''}`}
          onClick={() => handleCategoryFilterChange('snacks')}
        >
          Snacks y Roer
        </button>
        <button
          className={`top-filter-btn ${selectedCategory === 'higiene' ? 'active' : ''}`}
          onClick={() => handleCategoryFilterChange('higiene')}
        >
          Higiene y Salud
        </button>
        <button
          className={`top-filter-btn ${selectedCategory === 'accesorios' ? 'active' : ''}`}
          onClick={() => handleCategoryFilterChange('accesorios')}
        >
          Accesorios
        </button>
      </div>
      
      <div className="catalog-layout">
        {/* Barra Lateral de Filtros */}
        <aside className="filters-sidebar">
          <div className="filter-group">
            <h3>Buscar</h3>
            <input
              type="text"
              placeholder="Escribe palabra clave"
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <h3>Tipo de Mascota</h3>
            <div className="filter-options">
              <button
                className={`filter-btn ${selectedPet === 'todos' ? 'active' : ''}`}
                onClick={() => handlePetFilterChange('todos')}
              >
                Todos
              </button>
              <button
                className={`filter-btn ${selectedPet === 'conejos' ? 'active' : ''}`}
                onClick={() => handlePetFilterChange('conejos')}
              >
                Conejos
              </button>
              <button
                className={`filter-btn ${selectedPet === 'cobayas' ? 'active' : ''}`}
                onClick={() => handlePetFilterChange('cobayas')}
              >
                Cobayas
              </button>
              <button
                className={`filter-btn ${selectedPet === 'hamsteres' ? 'active' : ''}`}
                onClick={() => handlePetFilterChange('hamsteres')}
              >
                Hámsteres
              </button>
            </div>
          </div>
        </aside>

        {/* Rejilla de Productos */}
        <section className="products-section">
          {loading ? (
            <div className="catalog-loading">
              <p>Cargando productos...</p>
            </div>
          ) : (
            <>
              <p className="results-count">{filteredProducts.length} productos</p>
              
              {filteredProducts.length === 0 ? (
                <div className="no-results">
                  <p>No hay artículos que coincidan con la selección.</p>
                </div>
              ) : (
                <div className="products-grid">
                  {filteredProducts.map((product) => (
                    <div className="product-card" key={product.productId}>
                      <div className="product-img-container">
                        <img src={product.imageUrl} alt={product.name} className="product-img" />
                      </div>
                      <div className="product-info">
                        <div className="product-meta-header">
                          <span className="product-cat-label">{getCategoryLabel(product.category)}</span>
                          <span className="product-pet-label">{product.petType}</span>
                        </div>
                        <h4 className="product-name">
                          <Link to={`/producto/${product.productId}`}>{product.name}</Link>
                        </h4>
                        <div className="product-footer">
                          <span className="product-price">${product.price.toFixed(2)} MXN</span>
                          {product.stock > 0 ? (
                            <button
                              className="btn-add-cart"
                              onClick={() => addToCart(product, 1)}
                            >
                              Añadir
                            </button>
                          ) : (
                            <span className="out-of-stock-label">Agotado</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Catalog;
export { MOCK_PRODUCTS };
