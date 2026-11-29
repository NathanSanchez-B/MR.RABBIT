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
import { toast } from 'sonner';
import {
  PlusIcon,
  MinusIcon,
  UploadIcon,
  Trash2Icon,
  PauseCircleIcon,
  PlayCircleIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import './AdminInventory.css';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

function createInventoryLog({ productId, type, quantity, previousStock, newStock, userId }) {
  return {
    logId: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    productId,
    type,
    quantity,
    previousStock,
    newStock,
    userId,
    timestamp: new Date().toISOString()
  };
}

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
    const unsubscribe = onSnapshot(
      productsColRef,
      (querySnapshot) => {
        const productsList = [];
        querySnapshot.forEach((docSnapshot) => {
          productsList.push({
            productId: docSnapshot.id,
            ...docSnapshot.data()
          });
        });
        setProducts(productsList);
        setLoading(false);
      },
      (error) => {
        console.error('Error en conexión en tiempo real con Firestore:', error);
        toast.error('Error de conexión con Firestore.');
        setLoading(false);
      }
    );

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
    const stockVal = parseInt(newStock, 10);
    const descVal = newDesc.trim();
    const petTypeVal = newPetType;
    const categoryVal = newCategory;

    if (!nameVal || isNaN(priceVal) || isNaN(stockVal) || !descVal || !petTypeVal || !categoryVal || !imageFile) {
      toast.warning('Por favor completa todos los campos requeridos.');
      return;
    }

    setIsSubmittingForm(true);

    try {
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

      const newLog = createInventoryLog({
        productId: docRef.id,
        type: 'entrada',
        quantity: stockVal,
        previousStock: 0,
        newStock: stockVal,
        userId: user.uid
      });
      setLogs((l) => [newLog, ...l]);

      setNewName('');
      setNewPrice('');
      setNewStock('');
      setNewDesc('');
      setImageFile(null);
      setShowAddForm(false);
      toast.success(`Producto "${nameVal}" registrado correctamente.`);
    } catch (error) {
      console.error('Error:', error);
      toast.error(`Ocurrió un error al guardar el producto: ${error.message}`);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // 3. Ajuste de stock transaccional
  const handleAdjustStock = async (productId, amount) => {
    try {
      const productDocRef = doc(db, 'products', productId);

      const { oldStock, updatedStock } = await runTransaction(db, async (transaction) => {
        const productDoc = await transaction.get(productDocRef);
        if (!productDoc.exists()) {
          throw new Error('El producto no existe.');
        }

        const currentStock = productDoc.data().stock || 0;
        const nextStock = Math.max(0, currentStock + amount);

        transaction.update(productDocRef, {
          stock: nextStock,
          updatedAt: new Date().toISOString()
        });

        return { oldStock: currentStock, updatedStock: nextStock };
      });

      const newLog = createInventoryLog({
        productId,
        type: amount > 0 ? 'entrada' : 'ajuste',
        quantity: Math.abs(amount),
        previousStock: oldStock,
        newStock: updatedStock,
        userId: user.uid
      });
      setLogs((l) => [newLog, ...l]);
    } catch (error) {
      console.error('Error al ajustar stock en transacción:', error);
      toast.error('Error al actualizar stock. Inténtalo de nuevo.');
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
      toast.success(!currentActive ? 'Producto activado.' : 'Producto pausado.');
    } catch (error) {
      console.error('Error al cambiar estado activo del producto:', error);
      toast.error('No se pudo actualizar el estado del producto.');
    }
  };

  // 5. Eliminar producto físicamente (confirmado vía AlertDialog)
  const handleDeleteProduct = async (productId, productName) => {
    try {
      const productDocRef = doc(db, 'products', productId);
      await deleteDoc(productDocRef);

      const newLog = createInventoryLog({
        productId,
        type: 'ajuste',
        quantity: 0,
        previousStock: 0,
        newStock: 0,
        userId: user.uid
      });
      setLogs((l) => [newLog, ...l]);
      toast.success(`Producto "${productName}" eliminado permanentemente.`);
    } catch (error) {
      console.error('Error al eliminar producto de Firestore:', error);
      toast.error('No se pudo eliminar el producto de la base de datos.');
    }
  };

  return (
    <main className="admin-container">
      <div className="admin-header">
        <div>
          <span className="block text-xs font-bold uppercase tracking-widest text-primary mb-2">
            Panel de Administración
          </span>
          <h1>Inventario</h1>
        </div>

        <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <PlusIcon className="size-4" />
              Nuevo Producto
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Producto</DialogTitle>
              <DialogDescription>
                Completa los datos del producto y sube su fotografía en formato PNG con subida firmada.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleAddProduct} className="grid gap-4 py-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="prod-name">Nombre del Producto *</Label>
                  <Input
                    id="prod-name"
                    type="text"
                    placeholder="Ej. Heno de Timothy Premium 1kg"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="prod-price">Precio (MXN) *</Label>
                  <Input
                    id="prod-price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="prod-stock">Stock Inicial *</Label>
                  <Input
                    id="prod-stock"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="prod-pet">Tipo de Mascota *</Label>
                  <Select value={newPetType} onValueChange={setNewPetType}>
                    <SelectTrigger id="prod-pet" className="w-full">
                      <SelectValue placeholder="Selecciona mascota" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conejos">Conejos</SelectItem>
                      <SelectItem value="cobayas">Cobayas</SelectItem>
                      <SelectItem value="hamsteres">Hámsteres</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="prod-category">Categoría *</Label>
                  <Select value={newCategory} onValueChange={setNewCategory}>
                    <SelectTrigger id="prod-category" className="w-full">
                      <SelectValue placeholder="Selecciona categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="alimentacion">Alimentación</SelectItem>
                      <SelectItem value="heno">Henos Selectos</SelectItem>
                      <SelectItem value="snacks">Snacks y Roer</SelectItem>
                      <SelectItem value="higiene">Higiene y Salud</SelectItem>
                      <SelectItem value="accesorios">Accesorios</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="prod-desc">Descripción *</Label>
                  <textarea
                    id="prod-desc"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    rows="3"
                    placeholder="Escribe una descripción completa del producto..."
                    required
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="product-image-upload">
                    Subir Foto del Producto (Archivo PNG transparente) *
                  </Label>
                  <input
                    id="product-image-upload"
                    type="file"
                    accept="image/png"
                    onChange={(e) => setImageFile(e.target.files[0] || null)}
                    required
                    className="native-file-input"
                  />
                  <label htmlFor="product-image-upload" className="custom-file-upload">
                    <UploadIcon className="size-5 text-primary" />
                    <span className="upload-text">
                      {imageFile ? `Archivo: ${imageFile.name}` : 'Haz clic aquí para seleccionar imagen PNG'}
                    </span>
                  </label>
                </div>
              </div>

              <DialogFooter className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmittingForm}
                  onClick={() => setShowAddForm(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmittingForm}>
                  {isSubmittingForm ? 'Guardando...' : 'Guardar Producto'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="admin-grid-layout">
        {/* Tabla de Productos con primitivas shadcn/ui */}
        <section className="inventory-section">
          <h3>Listado de Productos</h3>
          <div className="table-responsive rounded-2xl border border-border bg-card p-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Mascota</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      No hay productos registrados en la base de datos.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.productId} className={p.stock < 5 ? 'bg-amber-50/50' : ''}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col gap-1">
                          <span className="text-foreground font-semibold">{p.name}</span>
                          {p.stock < 5 && (
                            <Badge variant="destructive" className="w-fit text-[10px] px-1.5 py-0">
                              Stock bajo
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">{p.petType}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {p.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono font-medium">
                        ${Number(p.price || 0).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-xs"
                            aria-label={`Disminuir stock de ${p.name}`}
                            onClick={() => handleAdjustStock(p.productId, -1)}
                          >
                            <MinusIcon className="size-3" />
                          </Button>
                          <span className="min-w-[2ch] text-center font-semibold">{p.stock}</span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-xs"
                            aria-label={`Aumentar stock de ${p.name}`}
                            onClick={() => handleAdjustStock(p.productId, 1)}
                          >
                            <PlusIcon className="size-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={p.isActive ? 'default' : 'outline'}>
                          {p.isActive ? 'Activo' : 'Pausado'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => handleToggleActive(p.productId, p.isActive)}
                          >
                            {p.isActive ? (
                              <>
                                <PauseCircleIcon className="size-3.5" />
                                Pausar
                              </>
                            ) : (
                              <>
                                <PlayCircleIcon className="size-3.5" />
                                Activar
                              </>
                            )}
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button type="button" variant="destructive" size="xs">
                                <Trash2Icon className="size-3.5" />
                                Eliminar
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  ¿Estás seguro de que deseas eliminar permanentemente el producto{' '}
                                  <strong>&ldquo;{p.name}&rdquo;</strong>? Esta acción no se puede deshacer.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  variant="destructive"
                                  onClick={() => handleDeleteProduct(p.productId, p.name)}
                                >
                                  Sí, eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* Historial de Movimientos de Inventario */}
        <aside className="logs-section">
          <h3>Movimientos</h3>
          <div className="logs-list">
            {logs.length === 0 ? (
              <p className="text-xs text-muted-foreground my-2">
                Sin registros de movimientos en esta sesión.
              </p>
            ) : (
              logs.map((log) => {
                const prod = products.find((p) => p.productId === log.productId) || {
                  name: 'Producto Modificado/Eliminado'
                };
                return (
                  <div className="log-card" key={log.logId}>
                    <div className="log-meta">
                      <Badge variant={log.type === 'entrada' ? 'default' : 'secondary'}>
                        {log.type === 'entrada' ? 'Entrada' : 'Ajuste'}
                      </Badge>
                      <span className="log-date">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="log-text">
                      <strong>{prod.name}</strong>:{' '}
                      {log.type === 'entrada' ? 'Se agregaron' : 'Se retiraron'} {log.quantity} unidades.
                    </p>
                    <p className="log-stock-info">
                      Stock: {log.previousStock} &rarr; {log.newStock}
                    </p>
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
