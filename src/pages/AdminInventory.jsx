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
  PlayCircleIcon,
  PencilIcon,
  PackageIcon,
  SparklesIcon,
  TagIcon,
  TruckIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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
  DialogTitle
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

const DEFAULT_BUNDLE_GROUP = () => ({ label: 'Complemento', choicesText: '' });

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

  // Estado del modal de creación / edición de producto
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newPetType, setNewPetType] = useState('conejos');
  const [newCategory, setNewCategory] = useState('alimentacion');
  const [newDesc, setNewDesc] = useState('');
  const [imageFile, setImageFile] = useState(null);

  // Atributos de Fase 3B: Novedad, Promoción, Envío Gratis y Paquete Configurable
  const [isNew, setIsNew] = useState(false);
  const [isPromo, setIsPromo] = useState(false);
  const [freeShipping, setFreeShipping] = useState(false);
  const [isBundle, setIsBundle] = useState(false);
  const [bundleGroups, setBundleGroups] = useState([DEFAULT_BUNDLE_GROUP()]);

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

  const resetFormState = () => {
    setEditingProduct(null);
    setNewName('');
    setNewPrice('');
    setNewStock('');
    setNewPetType('conejos');
    setNewCategory('alimentacion');
    setNewDesc('');
    setImageFile(null);
    setIsNew(false);
    setIsPromo(false);
    setFreeShipping(false);
    setIsBundle(false);
    setBundleGroups([DEFAULT_BUNDLE_GROUP()]);
  };

  const openCreateDialog = () => {
    resetFormState();
    setShowProductDialog(true);
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setNewName(product.name || '');
    setNewPrice(String(product.price ?? ''));
    setNewStock(String(product.stock ?? ''));
    setNewPetType(product.petType || 'conejos');
    setNewCategory(product.category || 'alimentacion');
    setNewDesc(product.description || '');
    setImageFile(null);
    setIsNew(Boolean(product.isNew));
    setIsPromo(Boolean(product.isPromo));
    setFreeShipping(Boolean(product.freeShipping));
    setIsBundle(Boolean(product.isBundle));

    if (Array.isArray(product.bundleOptions) && product.bundleOptions.length > 0) {
      setBundleGroups(
        product.bundleOptions.map((opt) => ({
          label: opt.label || '',
          choicesText: Array.isArray(opt.choices) ? opt.choices.join(', ') : ''
        }))
      );
    } else {
      setBundleGroups([DEFAULT_BUNDLE_GROUP()]);
    }
    setShowProductDialog(true);
  };

  const handleAddBundleGroup = () => {
    setBundleGroups((prev) => [...prev, { label: '', choicesText: '' }]);
  };

  const handleRemoveBundleGroup = (index) => {
    setBundleGroups((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev));
  };

  const handleBundleGroupChange = (index, field, value) => {
    setBundleGroups((prev) =>
      prev.map((group, idx) => (idx === index ? { ...group, [field]: value } : group))
    );
  };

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

  // 2. Creación o Edición de Productos
  const handleSaveProduct = async (e) => {
    e.preventDefault();

    const nameVal = newName.trim();
    const priceVal = parseFloat(newPrice);
    const stockVal = parseInt(newStock, 10);
    const descVal = newDesc.trim();
    const petTypeVal = newPetType;
    const categoryVal = newCategory;
    const isEditing = Boolean(editingProduct);

    if (
      !nameVal ||
      isNaN(priceVal) ||
      isNaN(stockVal) ||
      !descVal ||
      !petTypeVal ||
      !categoryVal ||
      (!isEditing && !imageFile)
    ) {
      toast.warning('Por favor completa todos los campos requeridos.');
      return;
    }

    let parsedBundleOptions = [];
    if (isBundle) {
      parsedBundleOptions = bundleGroups
        .map((group) => ({
          label: group.label.trim(),
          choices: group.choicesText
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean)
        }))
        .filter((group) => group.label.length > 0 && group.choices.length > 0);

      if (parsedBundleOptions.length === 0) {
        toast.warning(
          'Para un Paquete Configurable, define al menos un selector y sus opciones separadas por coma.'
        );
        return;
      }
    }

    setIsSubmittingForm(true);

    try {
      let publicUrl = editingProduct?.imageUrl || '';
      if (imageFile) {
        publicUrl = await uploadProductImage(imageFile);
      }

      const nowIso = new Date().toISOString();
      const productPayload = {
        name: nameVal,
        description: descVal,
        price: priceVal,
        stock: stockVal,
        petType: petTypeVal,
        category: categoryVal,
        imageUrl: publicUrl,
        isNew: Boolean(isNew),
        isPromo: Boolean(isPromo),
        freeShipping: Boolean(freeShipping),
        isBundle: Boolean(isBundle),
        bundleOptions: isBundle ? parsedBundleOptions : [],
        updatedAt: nowIso
      };

      if (isEditing) {
        const productDocRef = doc(db, 'products', editingProduct.productId);
        await updateDoc(productDocRef, productPayload);

        const prevStock = Number(editingProduct.stock) || 0;
        if (prevStock !== stockVal) {
          const diff = stockVal - prevStock;
          const newLog = createInventoryLog({
            productId: editingProduct.productId,
            type: diff > 0 ? 'entrada' : 'ajuste',
            quantity: Math.abs(diff),
            previousStock: prevStock,
            newStock: stockVal,
            userId: user.uid
          });
          setLogs((l) => [newLog, ...l]);
        }

        toast.success(`Producto "${nameVal}" actualizado correctamente.`);
      } else {
        const createdProduct = {
          ...productPayload,
          isActive: true,
          createdAt: nowIso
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
        toast.success(`Producto "${nameVal}" registrado correctamente.`);
      }

      resetFormState();
      setShowProductDialog(false);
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

        <Button className="gap-2" onClick={openCreateDialog}>
          <PlusIcon className="size-4" />
          Nuevo Producto
        </Button>

        <Dialog
          open={showProductDialog}
          onOpenChange={(open) => {
            setShowProductDialog(open);
            if (!open) resetFormState();
          }}
        >
          <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? `Editar Producto: ${editingProduct.name}` : 'Registrar Nuevo Producto'}
              </DialogTitle>
              <DialogDescription>
                {editingProduct
                  ? 'Actualiza los datos, etiquetas comerciales o selectores del paquete. Sube una imagen nueva solo si deseas reemplazar la actual.'
                  : 'Completa los datos del producto, configura sus etiquetas y sube su fotografía en formato PNG con subida firmada.'}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveProduct} className="grid gap-4 py-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="prod-name">Nombre del Producto *</Label>
                  <Input
                    id="prod-name"
                    type="text"
                    placeholder="Ej. Paquete Conejo Feliz o Heno de Timothy 1kg"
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
                  <Label htmlFor="prod-stock">Stock {editingProduct ? 'Actual' : 'Inicial'} *</Label>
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
                      <SelectItem value="paquetes">Paquetes Especiales</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Etiquetas comerciales y configuración de Paquete */}
                <div className="sm:col-span-2 rounded-xl border border-border bg-muted/30 p-4 grid gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Destacados, Envío y Paquetes
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        id="flag-isNew"
                        checked={isNew}
                        onCheckedChange={(checked) => setIsNew(Boolean(checked))}
                      />
                      <Label htmlFor="flag-isNew" className="cursor-pointer font-medium">
                        Novedad (Nuevo lanzamiento)
                      </Label>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        id="flag-isPromo"
                        checked={isPromo}
                        onCheckedChange={(checked) => setIsPromo(Boolean(checked))}
                      />
                      <Label htmlFor="flag-isPromo" className="cursor-pointer font-medium">
                        Promoción / Oferta destacada
                      </Label>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        id="flag-freeShipping"
                        checked={freeShipping}
                        onCheckedChange={(checked) => setFreeShipping(Boolean(checked))}
                      />
                      <Label htmlFor="flag-freeShipping" className="cursor-pointer font-medium">
                        Envío Gratis incluido
                      </Label>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        id="flag-isBundle"
                        checked={isBundle}
                        onCheckedChange={(checked) => setIsBundle(Boolean(checked))}
                      />
                      <Label htmlFor="flag-isBundle" className="cursor-pointer font-medium">
                        Paquete Configurable (con opciones)
                      </Label>
                    </div>
                  </div>

                  {/* Constructor dinámico de selectores de paquete */}
                  {isBundle && (
                    <div className="mt-2 pt-3 border-t border-border grid gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-foreground m-0">
                            Opciones configurables del paquete
                          </p>
                          <p className="text-[11px] text-muted-foreground m-0">
                            Define cada selector y escribe las opciones posibles separadas por coma.
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={handleAddBundleGroup}
                          className="gap-1"
                        >
                          <PlusIcon className="size-3" />
                          Agregar selector
                        </Button>
                      </div>

                      <div className="grid gap-3">
                        {bundleGroups.map((group, index) => (
                          <div
                            key={index}
                            className="grid grid-cols-1 sm:grid-cols-[1fr_1.6fr_auto] gap-2 items-end rounded-lg border border-border bg-background p-3"
                          >
                            <div className="grid gap-1.5">
                              <Label htmlFor={`bundle-label-${index}`} className="text-xs">
                                Nombre del selector
                              </Label>
                              <Input
                                id={`bundle-label-${index}`}
                                type="text"
                                placeholder="Ej. Complemento 1 kg"
                                value={group.label}
                                onChange={(e) =>
                                  handleBundleGroupChange(index, 'label', e.target.value)
                                }
                              />
                            </div>

                            <div className="grid gap-1.5">
                              <Label htmlFor={`bundle-choices-${index}`} className="text-xs">
                                Opciones (separadas por coma)
                              </Label>
                              <Input
                                id={`bundle-choices-${index}`}
                                type="text"
                                placeholder="Heno de avena 1 kg, Conejina Clásica 1 kg"
                                value={group.choicesText}
                                onChange={(e) =>
                                  handleBundleGroupChange(index, 'choicesText', e.target.value)
                                }
                              />
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              disabled={bundleGroups.length <= 1}
                              onClick={() => handleRemoveBundleGroup(index)}
                              aria-label="Eliminar selector"
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2Icon className="size-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="prod-desc">Descripción *</Label>
                  <textarea
                    id="prod-desc"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    rows="3"
                    placeholder="Escribe una descripción completa del producto o los elementos que incluye el paquete..."
                    required
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="product-image-upload">
                    {editingProduct
                      ? 'Reemplazar Foto del Producto (PNG opcional)'
                      : 'Subir Foto del Producto (Archivo PNG transparente) *'}
                  </Label>
                  <input
                    id="product-image-upload"
                    type="file"
                    accept="image/png"
                    onChange={(e) => setImageFile(e.target.files[0] || null)}
                    required={!editingProduct}
                    className="native-file-input"
                  />
                  <label htmlFor="product-image-upload" className="custom-file-upload">
                    <UploadIcon className="size-5 text-primary" />
                    <span className="upload-text">
                      {imageFile
                        ? `Archivo nuevo: ${imageFile.name}`
                        : editingProduct
                          ? 'Conservando imagen actual (haz clic si deseas cambiarla)'
                          : 'Haz clic aquí para seleccionar imagen PNG'}
                    </span>
                  </label>
                </div>
              </div>

              <DialogFooter className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmittingForm}
                  onClick={() => {
                    setShowProductDialog(false);
                    resetFormState();
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmittingForm}>
                  {isSubmittingForm
                    ? 'Guardando...'
                    : editingProduct
                      ? 'Guardar Cambios'
                      : 'Guardar Producto'}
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
                        <div className="flex flex-col gap-1.5">
                          <span className="text-foreground font-semibold">{p.name}</span>
                          <div className="flex flex-wrap items-center gap-1">
                            {p.stock < 5 && (
                              <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                                Stock bajo
                              </Badge>
                            )}
                            {p.isNew && (
                              <Badge
                                variant="default"
                                className="bg-purple-600 text-white text-[10px] px-1.5 py-0 gap-1"
                              >
                                <SparklesIcon className="size-2.5" />
                                Novedad
                              </Badge>
                            )}
                            {p.isPromo && (
                              <Badge
                                variant="secondary"
                                className="bg-amber-500/15 text-amber-800 border-amber-300 text-[10px] px-1.5 py-0 gap-1"
                              >
                                <TagIcon className="size-2.5" />
                                Promoción
                              </Badge>
                            )}
                            {p.freeShipping && (
                              <Badge
                                variant="secondary"
                                className="bg-emerald-500/15 text-emerald-800 border-emerald-300 text-[10px] px-1.5 py-0 gap-1"
                              >
                                <TruckIcon className="size-2.5" />
                                Envío Gratis
                              </Badge>
                            )}
                            {p.isBundle && (
                              <Badge
                                variant="outline"
                                className="border-primary/40 text-primary text-[10px] px-1.5 py-0 gap-1"
                              >
                                <PackageIcon className="size-2.5" />
                                Paquete ({Array.isArray(p.bundleOptions) ? p.bundleOptions.length : 0} opc.)
                              </Badge>
                            )}
                          </div>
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
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => openEditDialog(p)}
                          >
                            <PencilIcon className="size-3.5" />
                            Editar
                          </Button>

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
