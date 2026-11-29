import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { auth, db } from '../services/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  runTransaction 
} from 'firebase/firestore';
import './AdminInventory.css';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

// Subida firmada: el backend (solo admins) genera la firma; el API secret nunca llega al navegador.
async function uploadProductImage(file) {
  if (!auth.currentUser) throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
  const idToken = await auth.currentUser.getIdToken();

  const signResponse = await fetch(`${BACKEND_URL}/api/cloudinary/sign`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${idToken}` }
  });
  if (!signResponse.ok) {
    const errorData = await signResponse.json().catch(() => ({}));
    throw new Error(errorData.error || `No se pudo firmar la subida (HTTP ${signResponse.status})`);
  }
  const { signature, timestamp, apiKey, cloudName, folder } = await signResponse.json();

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', folder);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: 'POST', body: formData }
  );
  const data = await uploadResponse.json().catch(() => ({}));
  if (!uploadResponse.ok || !data.secure_url) {
    throw new Error(data.error?.message || `Fallo en Cloudinary (HTTP ${uploadResponse.status})`);
  }
  return data.secure_url;
}

function AdminInventory() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);

  // Formulario de creación de producto
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newPetType, setNewPetType] = useState('conejos');
  const [newCategory, setNewCategory] = useState('alimentacion');
  const [newDesc, setNewDesc] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  // 1. Escucha en tiempo real de Firestore
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      return;
    }

    const productsColRef = collection(db, 'products');
    const unsubscribe = onSnapshot(productsColRef, (querySnapshot) => {
      const productsList = [];
      querySnapshot.forEach((docSnapshot) => {
        productsList.push({
          productId: docSnapshot.id,
          ...docSnapshot.data()
        });
      });
      setProducts(productsList);
      setLoading(false);
    }, (error) => {
      console.error("Error en conexión en tiempo real con Firestore:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Protección de ruta
  if (!user || user.role !== 'admin') {
    return (
      <main className="admin-denied-container">
        <span className="denied-icon">🔒</span>
        <h2>Acceso Denegado</h2>
        <p>Esta sección está reservada exclusivamente para usuarios administradores.</p>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="admin-loading-container">
        <p>Conectando con el servidor...</p>
      </main>
    );
  }

  // 2. Inserción de Productos
  const handleAddProduct = async (e) => {
    e.preventDefault();

    const nameVal = newName.trim();
    const priceVal = parseFloat(newPrice);
    const stockVal = parseInt(newStock);
    const descVal = newDesc.trim();
    const petTypeVal = newPetType;
    const categoryVal = newCategory;

    if (!nameVal || isNaN(priceVal) || isNaN(stockVal) || !descVal || !petTypeVal || !categoryVal || !imageFile) {
      alert("Por favor completa todos los campos requeridos.");
      return;
    }

    setIsSubmittingForm(true);

    try {
      if (!imageFile) throw new Error("No se ha seleccionado ninguna imagen");

      const publicUrl = await uploadProductImage(imageFile);

      const createdProduct = {
        name: nameVal,
        description: descVal,
        price: priceVal,
        stock: stockVal,
        petType: petTypeVal,
        category: categoryVal,
        imageUrl: publicUrl,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'products'), createdProduct);

      const newLog = {
        logId: `log_${Date.now()}`,
        productId: docRef.id,
        type: 'entrada',
        quantity: stockVal,
        previousStock: 0,
        newStock: stockVal,
        userId: user.uid,
        timestamp: new Date().toISOString()
      };
      setLogs((l) => [newLog, ...l]);

      // 6. Resetear estados locales
      setNewName('');
      setNewPrice('');
      setNewStock('');
      setNewDesc('');
      setImageFile(null);
      setShowAddForm(false);
    } catch (error) {
      console.error("Error:", error);
      alert(`Ocurrió un error al guardar el producto.\n${error.message}`);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // 3. Ajuste de stock transaccional
  const handleAdjustStock = async (productId, amount) => {
    try {
      const productDocRef = doc(db, 'products', productId);
      
      await runTransaction(db, async (transaction) => {
        const productDoc = await transaction.get(productDocRef);
        if (!productDoc.exists()) {
          throw new Error("El producto no existe.");
        }

        const oldStock = productDoc.data().stock || 0;
        const updatedStock = Math.max(0, oldStock + amount);

        transaction.update(productDocRef, {
          stock: updatedStock,
          updatedAt: new Date().toISOString()
        });

        const newLog = {
          logId: `log_${Date.now()}`,
          productId,
          type: amount > 0 ? 'entrada' : 'ajuste',
          quantity: Math.abs(amount),
          previousStock: oldStock,
          newStock: updatedStock,
          userId: user.uid,
          timestamp: new Date().toISOString()
        };
        setLogs((l) => [newLog, ...l]);
      });
    } catch (error) {
      console.error("Error al ajustar stock en transacción:", error);
      alert("Error al actualizar stock. Inténtalo de nuevo.");
    }
  };

  // 4. Actualizar estado lógico activo/pausado
  const handleToggleActive = async (productId, currentActive) => {
    try {
      const productDocRef = doc(db, 'products', productId);
      await updateDoc(productDocRef, {
        isActive: !currentActive,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error al cambiar estado activo del producto:", error);
    }
  };

  // 5. Eliminar producto físicamente
  const handleDeleteProduct = async (productId, productName) => {
    const confirmDelete = window.confirm(`¿Estás seguro de que deseas eliminar permanentemente el producto "${productName}"?`);
    if (!confirmDelete) return;

    try {
      const productDocRef = doc(db, 'products', productId);
      await deleteDoc(productDocRef);

      const newLog = {
        logId: `log_${Date.now()}`,
        productId,
        type: 'ajuste',
        quantity: 0,
        previousStock: 0,
        newStock: 0,
        userId: user.uid,
        timestamp: new Date().toISOString()
      };
      setLogs((l) => [newLog, ...l]);
    } catch (error) {
      console.error("Error al eliminar producto de Firestore:", error);
      alert("No se pudo eliminar el producto de la base de datos.");
    }
  };

  return (
    <main className="admin-container">
      <div className="admin-header">
        <h1>Inventario</h1>
        <button className="btn-add-product" onClick={() => setShowAddForm(true)}>
          Nuevo Producto
        </button>
      </div>

      {showAddForm && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <form className="add-product-form" onSubmit={handleAddProduct}>
              <div className="modal-header">
                <h3>Registrar Nuevo Producto</h3>
                <button type="button" className="btn-close-modal" onClick={() => setShowAddForm(false)}>✕</button>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Nombre del Producto *</label>
                  <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Precio (MXN) *</label>
                  <input type="number" step="0.01" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Stock Inicial *</label>
                  <input type="number" value={newStock} onChange={(e) => setNewStock(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Tipo de Mascota *</label>
                  <select value={newPetType} onChange={(e) => setNewPetType(e.target.value)}>
                    <option value="conejos">Conejos</option>
                    <option value="cobayas">Cobayas</option>
                    <option value="hamsteres">Hámsteres</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Categoría *</label>
                  <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                    <option value="alimentacion">Alimentación</option>
                    <option value="heno">Henos Selectos</option>
                    <option value="snacks">Snacks y Roer</option>
                    <option value="higiene">Higiene y Salud</option>
                    <option value="accesorios">Accesorios</option>
                  </select>
                </div>
                <div className="form-group full-width">
                  <label>Descripción *</label>
                  <textarea 
                    value={newDesc} 
                    onChange={(e) => setNewDesc(e.target.value)} 
                    rows="3" 
                    placeholder="Escribe una descripción completa del producto..."
                    required
                  ></textarea>
                </div>
                 <div className="form-group full-width">
                  <label className="form-label-title">Subir Foto del Producto (Archivo PNG transparente) *</label>
                  <input 
                    id="product-image-upload"
                    type="file" 
                    accept="image/png" 
                    onChange={(e) => setImageFile(e.target.files[0] || null)} 
                    required 
                    className="native-file-input"
                  />
                  <label htmlFor="product-image-upload" className="custom-file-upload">
                    <span className="upload-icon">📁</span>
                    <span className="upload-text">
                      {imageFile ? `Archivo: ${imageFile.name}` : 'Haz clic aquí para seleccionar imagen'}
                    </span>
                  </label>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel-modal" disabled={isSubmittingForm} onClick={() => setShowAddForm(false)}>Cancelar</button>
                <button 
                  type="submit" 
                  className="btn-submit-product" 
                  disabled={isSubmittingForm}
                >
                  {isSubmittingForm ? 'Guardando...' : 'Guardar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-grid-layout">
        {/* Tabla de Productos */}
        <section className="inventory-section">
          <h3>Listado de Productos</h3>
          <div className="table-responsive">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Mascota</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--text)' }}>
                      No hay productos registrados en la base de datos.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.productId} className={p.stock < 5 ? 'low-stock-row' : ''}>
                      <td>
                        <strong>{p.name}</strong>
                        {p.stock < 5 && <span className="low-stock-badge">Stock bajo</span>}
                      </td>
                      <td>{p.petType}</td>
                      <td><span className="cat-badge">{p.category}</span></td>
                      <td>${p.price.toFixed(2)}</td>
                      <td className="stock-column">
                        <button className="btn-adjust" onClick={() => handleAdjustStock(p.productId, -1)}>-</button>
                        <span className="stock-value">{p.stock}</span>
                        <button className="btn-adjust" onClick={() => handleAdjustStock(p.productId, 1)}>+</button>
                      </td>
                      <td>
                        <span className={`status-badge ${p.isActive ? 'active' : 'inactive'}`}>
                          {p.isActive ? 'Activo' : 'Pausado'}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell-buttons">
                          <button className="btn-toggle-active" onClick={() => handleToggleActive(p.productId, p.isActive)}>
                            {p.isActive ? 'Pausar' : 'Activar'}
                          </button>
                          <button className="btn-delete-product" onClick={() => handleDeleteProduct(p.productId, p.name)}>
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Historial de Movimientos de Inventario */}
        <aside className="logs-section">
          <h3>Movimientos</h3>
          <div className="logs-list">
            {logs.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text)', margin: '10px 0' }}>
                Sin registros de movimientos en esta sesión.
              </p>
            ) : (
              logs.map((log) => {
                const prod = products.find((p) => p.productId === log.productId) || { name: 'Producto Modificado/Eliminado' };
                return (
                  <div className="log-card" key={log.logId}>
                    <div className="log-meta">
                      <span className={`log-type ${log.type}`}>
                        {log.type === 'entrada' ? 'Entrada' : 'Ajuste'}
                      </span>
                      <span className="log-date">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="log-text">
                      <strong>{prod.name}</strong>: {log.type === 'entrada' ? 'Se agregaron' : 'Se retiraron'} {log.quantity} unidades.
                    </p>
                    <p className="log-stock-info">Stock: {log.previousStock} &rarr; {log.newStock}</p>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

export default AdminInventory;
