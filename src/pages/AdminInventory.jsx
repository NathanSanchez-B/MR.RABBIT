import { resolveProductImage } from "../utils/resolveImage";
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { auth, db } from '../services/firebase';
import {
  collection,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  runTransaction,
  increment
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
  TruckIcon,
  RefreshCwIcon,
  ImageIcon,
  CheckCircle2Icon,
  SearchIcon,
  BoxesIcon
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
import { MOCK_PRODUCTS } from './Catalog';

// Galería adicional de activos listos en src/assets/ para reutilizar en un clic
import snackManzanaImg from '../assets/snack-manzana.jpg';
import snackZanahoriaImg from '../assets/snack-zanahoria.jpg';
import snackKiwiImg from '../assets/snack-kiwi.jpg';
import snackPlatanoImg from '../assets/snack-platano.jpg';
import snackMixTropicalImg from '../assets/snack-mix-tropical.jpg';
import snackHibiscusImg from '../assets/snack-hibiscus.jpg';
import snackManzanillaImg from '../assets/snack-manzanilla.jpg';
import snackRosasImg from '../assets/snack-rosas.jpg';
import snackCalendulaImg from '../assets/snack-calendula.jpg';
import snackMiniBitesImg from '../assets/snack-mini-bites.jpg';
import snackMixManzanaImg from '../assets/snack-mix-manzana.jpg';
import snackMixLufaImg from '../assets/snack-mix-lufa.jpg';
import galletaHierbasRosasImg from '../assets/galleta-hierbas-rosas.jpg';
import jugueteColganteRoerImg from '../assets/juguete-colgante-roer.jpg';
import palitosPremiumRoerImg from '../assets/palitos-premium-roer.jpg';
import cuboCalcioImg from '../assets/cubo-calcio.jpg';
import piedraSalHimalayaImg from '../assets/piedra-sal-himalaya.jpg';
import cepilloMascotasImg from '../assets/cepillo-mascotas.jpg';
import guanteCepilloImg from '../assets/guante-cepillo.jpg';
import cortaunasConejoImg from '../assets/cortaunas-conejo.jpg';
import './AdminInventory.css';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
const LOGS_STORAGE_KEY = 'mr_rabbit_inventory_logs_v1';

const EXTRA_GALLERY_IMAGES = [
  { label: 'Snack Manzana 60 g', url: snackManzanaImg },
  { label: 'Snack Zanahoria 75 g', url: snackZanahoriaImg },
  { label: 'Snack Kiwi 60 g', url: snackKiwiImg },
  { label: 'Snack Plátano 75 g', url: snackPlatanoImg },
  { label: 'Snack Mix Tropical 120 g', url: snackMixTropicalImg },
  { label: 'Snack Hibiscus 40 g', url: snackHibiscusImg },
  { label: 'Snack Manzanilla', url: snackManzanillaImg },
  { label: 'Snack Rosas 20 g', url: snackRosasImg },
  { label: 'Snack Caléndula 20 g', url: snackCalendulaImg },
  { label: 'Snack Mini Bites 40 g', url: snackMiniBitesImg },
  { label: 'Mix Galletas y Manzana', url: snackMixManzanaImg },
  { label: 'Mix Lufa y Papaya', url: snackMixLufaImg },
  { label: 'Galleta Hierbas y Rosas', url: galletaHierbasRosasImg },
  { label: 'Colgante para Roer', url: jugueteColganteRoerImg },
  { label: 'Palitos Premium Rosas y Menta', url: palitosPremiumRoerImg },
  { label: 'Cubos de Calcio Mineral', url: cuboCalcioImg },
  { label: 'Piedra Sal del Himalaya', url: piedraSalHimalayaImg },
  { label: 'Cepillo Autolimpieza', url: cepilloMascotasImg },
  { label: 'Guante Cepillo', url: guanteCepilloImg },
  { label: 'Cortauñas Mascota', url: cortaunasConejoImg }
];

const DEFAULT_BUNDLE_GROUP = () => ({ label: 'Complemento', choicesText: '' });

function createInventoryLog({
  productId,
  productName,
  type,
  quantity,
  previousStock,
  newStock,
  userId,
  note = ''
}) {
  return {
    logId: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    productId,
    productName: productName || '',
    type,
    quantity,
    previousStock,
    newStock,
    userId,
    note,
    timestamp: new Date().toISOString()
  };
}

function loadSavedLogs() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 60) : [];
  } catch {
    return [];
  }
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

function sortProductsClientSide(list) {
  return [...list].sort((a, b) => {
    const dateA = a.createdAt || a.updatedAt || '';
    const dateB = b.createdAt || b.updatedAt || '';
    if (dateA && dateB) return String(dateB).localeCompare(String(dateA));
    if (dateB) return 1;
    if (dateA) return -1;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
}

function AdminInventory() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState(() => loadSavedLogs());
  const [isSyncingCatalog, setIsSyncingCatalog] = useState(false);

  // Inputs rápidos por fila para sumar/restar unidades personalizadas
  const [quickStockInputs, setQuickStockInputs] = useState({});

  // Estado del modal y selector de modo: 'restock' | 'create'
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('restock');
  const [editingProduct, setEditingProduct] = useState(null);

  // Modo A: Reabastecer producto existente
  const [restockSearch, setRestockSearch] = useState('');
  const [selectedRestockProductId, setSelectedRestockProductId] = useState('');
  const [restockQuantity, setRestockQuantity] = useState('10');
  const [restockPrice, setRestockPrice] = useState('');

  // Modo B: Registrar / editar producto
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newPetType, setNewPetType] = useState('conejos');
  const [newCategory, setNewCategory] = useState('alimentacion');
  const [newDesc, setNewDesc] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [selectedExistingImageUrl, setSelectedExistingImageUrl] = useState('');
  const [showExistingGallery, setShowExistingGallery] = useState(false);

  // Atributos comerciales y paquetes
  const [isNew, setIsNew] = useState(false);
  const [isPromo, setIsPromo] = useState(false);
  const [freeShipping, setFreeShipping] = useState(false);
  const [isBundle, setIsBundle] = useState(false);
  const [bundleGroups, setBundleGroups] = useState([DEFAULT_BUNDLE_GROUP()]);

  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const appendLog = (entry) => {
    setLogs((prev) => {
      const next = [entry, ...prev].slice(0, 60);
      try {
        window.localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignorar error de cuota en localStorage
      }
      return next;
    });
  };

  // 1. Escucha en tiempo real de Firestore sin excluir documentos sin createdAt
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      return undefined;
    }

    const productsColRef = collection(db, 'products');
    const unsubscribe = onSnapshot(
      productsColRef,
      (querySnapshot) => {
        const productsList = [];
        querySnapshot.forEach((docSnapshot) => {
          const data = docSnapshot.data();
          productsList.push({
            productId: docSnapshot.id,
            ...data,
            isActive: data.isActive !== false
          });
        });
        setProducts(sortProductsClientSide(productsList));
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

  // Productos del catálogo inicial (MOCK_PRODUCTS) que aún no están en Firestore
  const missingInitialProducts = useMemo(() => {
    const existingIds = new Set(products.map((p) => p.productId));
    const existingNames = new Set(
      products.map((p) => String(p.name || '').trim().toLowerCase())
    );
    return MOCK_PRODUCTS.filter(
      (item) =>
        !existingIds.has(item.productId) &&
        !existingNames.has(String(item.name || '').trim().toLowerCase())
    );
  }, [products]);

  // Galería unificada de imágenes únicas ya subidas en Firestore/Cloudinary + catálogo local
  const availableGalleryImages = useMemo(() => {
    const seen = new Set();
    const list = [];

    for (const p of products) {
      if (p.imageUrl && !seen.has(p.imageUrl)) {
        seen.add(p.imageUrl);
        list.push({ label: p.name || 'Foto en Firestore', url: p.imageUrl });
      }
    }
    for (const item of MOCK_PRODUCTS) {
      if (item.imageUrl && !seen.has(item.imageUrl)) {
        seen.add(item.imageUrl);
        list.push({ label: item.name, url: item.imageUrl });
      }
    }
    for (const extra of EXTRA_GALLERY_IMAGES) {
      if (extra.url && !seen.has(extra.url)) {
        seen.add(extra.url);
        list.push(extra);
      }
    }
    return list;
  }, [products]);

  // Productos filtrados en el buscador del Modo A (Reabastecer existente)
  const filteredRestockProducts = useMemo(() => {
    const q = restockSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.petType || '').toLowerCase().includes(q)
    );
  }, [products, restockSearch]);

  const selectedRestockProduct = useMemo(
    () => products.find((p) => p.productId === selectedRestockProductId) || null,
    [products, selectedRestockProductId]
  );

  const resetFormState = () => {
    setEditingProduct(null);
    setRestockSearch('');
    setSelectedRestockProductId(products[0]?.productId || '');
    setRestockQuantity('10');
    setRestockPrice(products[0]?.price != null ? String(products[0].price) : '');
    setNewName('');
    setNewPrice('');
    setNewStock('');
    setNewPetType('conejos');
    setNewCategory('alimentacion');
    setNewDesc('');
    setImageFile(null);
    setSelectedExistingImageUrl('');
    setShowExistingGallery(false);
    setIsNew(false);
    setIsPromo(false);
    setFreeShipping(false);
    setIsBundle(false);
    setBundleGroups([DEFAULT_BUNDLE_GROUP()]);
  };

  const openCreateDialog = (initialMode = 'restock', preselectedProduct = null) => {
    resetFormState();
    const targetMode = products.length === 0 ? 'create' : initialMode;
    setDialogMode(targetMode);

    if (preselectedProduct) {
      setSelectedRestockProductId(preselectedProduct.productId);
      setRestockPrice(String(preselectedProduct.price ?? ''));
    } else if (products.length > 0) {
      setSelectedRestockProductId(products[0].productId);
      setRestockPrice(String(products[0].price ?? ''));
    }
    setShowProductDialog(true);
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setDialogMode('create');
    setNewName(product.name || '');
    setNewPrice(String(product.price ?? ''));
    setNewStock(String(product.stock ?? ''));
    setNewPetType(product.petType || 'conejos');
    setNewCategory(product.category || 'alimentacion');
    setNewDesc(product.description || '');
    setImageFile(null);
    setSelectedExistingImageUrl(product.imageUrl || '');
    setShowExistingGallery(false);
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

  const handleSelectRestockProduct = (product) => {
    setSelectedRestockProductId(product.productId);
    setRestockPrice(String(product.price ?? ''));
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

  // Sincronizar catálogo inicial (MOCK_PRODUCTS) a Firestore en un clic
  const handleSyncInitialCatalog = async () => {
    if (missingInitialProducts.length === 0) {
      toast.info('Todos los productos del catálogo inicial ya existen en Firestore.');
      return;
    }

    setIsSyncingCatalog(true);
    try {
      const nowIso = new Date().toISOString();
      for (const item of missingInitialProducts) {
        const docRef = doc(db, 'products', item.productId);
        await setDoc(docRef, {
          name: item.name,
          description: item.description,
          price: Number(item.price) || 0,
          stock: Number(item.stock) || 0,
          petType: item.petType || 'conejos',
          category: item.category || 'alimentacion',
          imageUrl: item.imageUrl || '',
          isNew: Boolean(item.isNew),
          isPromo: Boolean(item.isPromo),
          freeShipping: Boolean(item.freeShipping),
          isBundle: Boolean(item.isBundle),
          bundleOptions: Array.isArray(item.bundleOptions) ? item.bundleOptions : [],
          isActive: item.isActive !== false,
          createdAt: nowIso,
          updatedAt: nowIso
        });
      }

      appendLog(
        createInventoryLog({
          productId: 'sync_catalog',
          productName: `Catálogo inicial (${missingInitialProducts.length} productos)`,
          type: 'entrada',
          quantity: missingInitialProducts.reduce((acc, p) => acc + (Number(p.stock) || 0), 0),
          previousStock: 0,
          newStock: missingInitialProducts.reduce((acc, p) => acc + (Number(p.stock) || 0), 0),
          userId: user.uid,
          note: 'Sincronización inicial a Firestore'
        })
      );

      toast.success(
        `Se sincronizaron ${missingInitialProducts.length} productos del catálogo inicial a Firestore.`
      );
    } catch (error) {
      console.error('Error al sincronizar catálogo inicial:', error);
      toast.error(`No se pudo sincronizar el catálogo: ${error.message}`);
    } finally {
      setIsSyncingCatalog(false);
    }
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

  // Modo A: Guardar reabastecimiento de stock sobre producto existente con increment()
  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRestockProduct) {
      toast.warning('Selecciona un producto existente para reabastecer.');
      return;
    }

    const qtyToAdd = parseInt(restockQuantity, 10);
    if (isNaN(qtyToAdd) || qtyToAdd <= 0) {
      toast.warning('Ingresa una cantidad recibida mayor a 0.');
      return;
    }

    const optionalPrice = restockPrice.trim() !== '' ? parseFloat(restockPrice) : null;
    if (optionalPrice !== null && (isNaN(optionalPrice) || optionalPrice < 0)) {
      toast.warning('Ingresa un precio válido.');
      return;
    }

    setIsSubmittingForm(true);
    try {
      const prevStock = Number(selectedRestockProduct.stock) || 0;
      const nextStock = prevStock + qtyToAdd;
      const nowIso = new Date().toISOString();

      const updatePayload = {
        stock: increment(qtyToAdd),
        updatedAt: nowIso
      };
      if (optionalPrice !== null && optionalPrice !== Number(selectedRestockProduct.price)) {
        updatePayload.price = optionalPrice;
      }

      const productDocRef = doc(db, 'products', selectedRestockProduct.productId);
      await updateDoc(productDocRef, updatePayload);

      appendLog(
        createInventoryLog({
          productId: selectedRestockProduct.productId,
          productName: selectedRestockProduct.name,
          type: 'entrada',
          quantity: qtyToAdd,
          previousStock: prevStock,
          newStock: nextStock,
          userId: user.uid,
          note:
            optionalPrice !== null && optionalPrice !== Number(selectedRestockProduct.price)
              ? `Reabastecimiento (+${qtyToAdd}) y precio actualizado a $${optionalPrice.toFixed(2)}`
              : `Reabastecimiento rápido (+${qtyToAdd} uds.)`
        })
      );

      toast.success(
        `Stock de "${selectedRestockProduct.name}" actualizado (+${qtyToAdd} unidades → total ${nextStock}).`
      );
      resetFormState();
      setShowProductDialog(false);
    } catch (error) {
      console.error('Error al reabastecer producto:', error);
      toast.error(`No se pudo reabastecer el producto: ${error.message}`);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // Modo B: Creación o Edición completa de Producto
  const handleSaveProduct = async (e) => {
    e.preventDefault();

    const nameVal = newName.trim();
    const priceVal = parseFloat(newPrice);
    const stockVal = parseInt(newStock, 10);
    const descVal = newDesc.trim();
    const petTypeVal = newPetType;
    const categoryVal = newCategory;
    const isEditing = Boolean(editingProduct);

    const hasImageSource = Boolean(imageFile || selectedExistingImageUrl || editingProduct?.imageUrl);

    if (
      !nameVal ||
      isNaN(priceVal) ||
      isNaN(stockVal) ||
      !descVal ||
      !petTypeVal ||
      !categoryVal ||
      !hasImageSource
    ) {
      toast.warning(
        'Por favor completa todos los campos requeridos y selecciona o sube una imagen.'
      );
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
      let publicUrl = selectedExistingImageUrl || editingProduct?.imageUrl || '';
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
          appendLog(
            createInventoryLog({
              productId: editingProduct.productId,
              productName: nameVal,
              type: diff > 0 ? 'entrada' : 'ajuste',
              quantity: Math.abs(diff),
              previousStock: prevStock,
              newStock: stockVal,
              userId: user.uid,
              note: 'Edición manual de producto'
            })
          );
        }

        toast.success(`Producto "${nameVal}" actualizado correctamente.`);
      } else {
        const createdProduct = {
          ...productPayload,
          isActive: true,
          createdAt: nowIso
        };

        const docRef = await addDoc(collection(db, 'products'), createdProduct);

        appendLog(
          createInventoryLog({
            productId: docRef.id,
            productName: nameVal,
            type: 'entrada',
            quantity: stockVal,
            previousStock: 0,
            newStock: stockVal,
            userId: user.uid,
            note: 'Alta de producto nuevo'
          })
        );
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

  // 3. Ajuste de stock transaccional (+1, -1, +5 o cantidad rápida)
  const handleAdjustStock = async (productId, amount, productName = '') => {
    if (!amount || isNaN(amount)) return;
    try {
      const productDocRef = doc(db, 'products', productId);

      const { oldStock, updatedStock, resolvedName } = await runTransaction(
        db,
        async (transaction) => {
          const productDoc = await transaction.get(productDocRef);
          if (!productDoc.exists()) {
            throw new Error('El producto no existe.');
          }

          const data = productDoc.data();
          const currentStock = Number(data.stock) || 0;
          const nextStock = Math.max(0, currentStock + amount);

          transaction.update(productDocRef, {
            stock: nextStock,
            updatedAt: new Date().toISOString()
          });

          return {
            oldStock: currentStock,
            updatedStock: nextStock,
            resolvedName: data.name || productName
          };
        }
      );

      appendLog(
        createInventoryLog({
          productId,
          productName: resolvedName,
          type: amount > 0 ? 'entrada' : 'ajuste',
          quantity: Math.abs(amount),
          previousStock: oldStock,
          newStock: updatedStock,
          userId: user.uid,
          note: amount > 0 ? `Incremento rápido (+${amount})` : `Ajuste de salida (${amount})`
        })
      );
    } catch (error) {
      console.error('Error al ajustar stock en transacción:', error);
      toast.error('Error al actualizar stock. Inténtalo de nuevo.');
    }
  };

  const handleQuickInputApply = (product) => {
    const rawVal = quickStockInputs[product.productId];
    const parsed = parseInt(rawVal, 10);
    if (isNaN(parsed) || parsed === 0) {
      toast.warning('Escribe una cantidad distinta de 0 (ej. 10 o -2).');
      return;
    }
    handleAdjustStock(product.productId, parsed, product.name);
    setQuickStockInputs((prev) => ({ ...prev, [product.productId]: '' }));
  };

  // 4. Actualizar estado lógico activo/oculto
  const handleToggleActive = async (product) => {
    try {
      const currentActive = product.isActive !== false;
      const productDocRef = doc(db, 'products', product.productId);
      await updateDoc(productDocRef, {
        isActive: !currentActive,
        updatedAt: new Date().toISOString()
      });

      appendLog(
        createInventoryLog({
          productId: product.productId,
          productName: product.name,
          type: 'ajuste',
          quantity: 0,
          previousStock: Number(product.stock) || 0,
          newStock: Number(product.stock) || 0,
          userId: user.uid,
          note: !currentActive ? 'Producto activado en catálogo' : 'Producto ocultado del catálogo'
        })
      );

      toast.success(!currentActive ? 'Producto activado en catálogo.' : 'Producto ocultado.');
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

      appendLog(
        createInventoryLog({
          productId,
          productName,
          type: 'ajuste',
          quantity: 0,
          previousStock: 0,
          newStock: 0,
          userId: user.uid,
          note: 'Producto eliminado permanentemente'
        })
      );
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

        <div className="flex flex-wrap items-center gap-2.5">
          {missingInitialProducts.length > 0 && (
            <Button
              type="button"
              variant="outline"
              disabled={isSyncingCatalog}
              onClick={handleSyncInitialCatalog}
              className="gap-2 border-purple-300 bg-purple-50/70 text-[#8e22bb] hover:bg-purple-100 font-bold"
            >
              <RefreshCwIcon className={`size-4 ${isSyncingCatalog ? 'animate-spin' : ''}`} />
              {isSyncingCatalog
                ? 'Sincronizando...'
                : `Sincronizar catálogo inicial a Firestore (${missingInitialProducts.length})`}
            </Button>
          )}

          <Button
            className="gap-2 bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold"
            onClick={() => openCreateDialog(products.length > 0 ? 'restock' : 'create')}
          >
            <PlusIcon className="size-4" />
            Nuevo Producto
          </Button>
        </div>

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
                {editingProduct
                  ? `Editar Producto: ${editingProduct.name}`
                  : dialogMode === 'restock'
                    ? 'Agregar Stock a Producto Existente'
                    : 'Registrar Nuevo Producto'}
              </DialogTitle>
              <DialogDescription>
                {editingProduct
                  ? 'Actualiza precio, stock, etiquetas o fotografía del producto.'
                  : dialogMode === 'restock'
                    ? 'Selecciona un producto ya registrado y suma las piezas recibidas sin volver a llenar todo el formulario.'
                    : 'Registra un producto nuevo subiendo una imagen (.png, .jpg, .jpeg, .webp) o reutilizando una foto existente.'}
              </DialogDescription>
            </DialogHeader>

            {/* Selector Superior de 2 Modos (visible cuando no se está editando un producto puntual) */}
            {!editingProduct && (
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1.5 my-1">
                <button
                  type="button"
                  onClick={() => setDialogMode('restock')}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                    dialogMode === 'restock'
                      ? 'bg-[#8e22bb] text-white shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <BoxesIcon className="size-4" />
                  Reabastecer existente
                </button>
                <button
                  type="button"
                  onClick={() => setDialogMode('create')}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                    dialogMode === 'create'
                      ? 'bg-[#8e22bb] text-white shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <PlusIcon className="size-4" />
                  Producto nuevo
                </button>
              </div>
            )}

            {/* =================================================================
                MODO A — REABASTECER PRODUCTO EXISTENTE
                ================================================================= */}
            {!editingProduct && dialogMode === 'restock' ? (
              products.length === 0 ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-center space-y-3">
                  <p className="text-sm font-semibold text-zinc-800 m-0">
                    Aún no hay productos sincronizados en Firestore.
                  </p>
                  <p className="text-xs text-zinc-600 m-0">
                    Sincroniza el catálogo inicial con un clic para reabastecer los productos
                    existentes o cambia a la pestaña &ldquo;Producto nuevo&rdquo;.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    {missingInitialProducts.length > 0 && (
                      <Button
                        type="button"
                        disabled={isSyncingCatalog}
                        onClick={handleSyncInitialCatalog}
                        className="bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2"
                      >
                        <RefreshCwIcon className="size-4" />
                        Sincronizar catálogo inicial ({missingInitialProducts.length})
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogMode('create')}
                    >
                      Ir a Producto nuevo
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRestockSubmit} className="grid gap-4 py-2">
                  {/* Buscador y lista de productos registrados con mini foto, stock y precio */}
                  <div className="grid gap-2">
                    <Label htmlFor="restock-search">
                      1. Buscar y seleccionar producto en inventario *
                    </Label>
                    <div className="relative">
                      <SearchIcon className="size-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="restock-search"
                        type="search"
                        placeholder="Filtrar por nombre, categoría o mascota..."
                        value={restockSearch}
                        onChange={(e) => setRestockSearch(e.target.value)}
                        className="pl-9"
                      />
                    </div>

                    <div className="max-h-56 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50/60 p-1.5 grid gap-1.5">
                      {filteredRestockProducts.map((p) => {
                        const isSelected = p.productId === selectedRestockProductId;
                        return (
                          <button
                            key={p.productId}
                            type="button"
                            onClick={() => handleSelectRestockProduct(p)}
                            className={`flex items-center justify-between gap-3 rounded-lg border p-2 text-left transition-all ${
                              isSelected
                                ? 'border-[#8e22bb] bg-purple-50/90 shadow-2xs'
                                : 'border-transparent bg-white hover:border-zinc-200'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1">
                                <img
                                  src={resolveProductImage(p)}
                                  alt={p.name}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-zinc-900 truncate m-0">
                                  {p.name}
                                </p>
                                <span className="text-[11px] text-zinc-500 capitalize">
                                  {p.category} · {p.petType}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <Badge
                                variant={p.stock < 5 ? 'destructive' : 'secondary'}
                                className="text-[11px] font-bold"
                              >
                                Stock: {p.stock}
                              </Badge>
                              <span className="block text-xs font-extrabold text-zinc-900 mt-0.5">
                                ${Number(p.price || 0).toFixed(2)} MXN
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedRestockProduct && (
                    <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 grid gap-4">
                      <div className="flex items-center justify-between gap-3 border-b border-purple-200/70 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1">
                            <img
                              src={resolveProductImage(selectedRestockProduct)}
                              alt={selectedRestockProduct.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8e22bb] block">
                              Producto seleccionado
                            </span>
                            <h4 className="text-sm font-extrabold text-zinc-950 m-0">
                              {selectedRestockProduct.name}
                            </h4>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] font-bold uppercase text-zinc-500 block">
                            Proyección de stock
                          </span>
                          <span className="text-sm font-black text-emerald-700">
                            {Number(selectedRestockProduct.stock) || 0} &rarr;{' '}
                            {(Number(selectedRestockProduct.stock) || 0) +
                              (Math.max(0, parseInt(restockQuantity, 10)) || 0)}{' '}
                            uds.
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="restock-qty">
                            2. Cantidad recibida (+ unidades) *
                          </Label>
                          <Input
                            id="restock-qty"
                            type="number"
                            min="1"
                            step="1"
                            value={restockQuantity}
                            onChange={(e) => setRestockQuantity(e.target.value)}
                            required
                            className="bg-white font-bold"
                          />
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {[5, 10, 20, 50].map((preset) => (
                              <Button
                                key={preset}
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => setRestockQuantity(String(preset))}
                                className="rounded-full bg-white text-xs font-bold"
                              >
                                +{preset} uds
                              </Button>
                            ))}
                          </div>
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="restock-price">
                            Precio unitario MXN (opcional)
                          </Label>
                          <Input
                            id="restock-price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={restockPrice}
                            onChange={(e) => setRestockPrice(e.target.value)}
                            placeholder={String(selectedRestockProduct.price ?? '0.00')}
                            className="bg-white"
                          />
                          <span className="text-[11px] text-zinc-500">
                            Déjalo igual para conservar ${Number(selectedRestockProduct.price || 0).toFixed(2)} MXN.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <DialogFooter className="mt-2">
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
                    <Button
                      type="submit"
                      disabled={isSubmittingForm || !selectedRestockProduct}
                      className="bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold"
                    >
                      {isSubmittingForm ? 'Sumando stock...' : 'Sumar Stock al Inventario'}
                    </Button>
                  </DialogFooter>
                </form>
              )
            ) : (
              /* =================================================================
                 MODO B — REGISTRAR PRODUCTO NUEVO / EDITAR PRODUCTO
                 ================================================================= */
              <form onSubmit={handleSaveProduct} className="grid gap-4 py-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2 sm:col-span-2">
                    <Label htmlFor="prod-name">Nombre del Producto *</Label>
                    <Input
                      id="prod-name"
                      type="text"
                      placeholder="Ej. Conejina Especial 1 kg o Heno de Avena 1 kg"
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
                    <Label htmlFor="prod-stock">
                      Stock {editingProduct ? 'Actual' : 'Inicial'} *
                    </Label>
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
                        <SelectItem value="cuyos">Cuyos (Cobayas)</SelectItem>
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

                    {isBundle && (
                      <div className="mt-2 pt-3 border-t border-border grid gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-foreground m-0">
                              Opciones configurables del paquete
                            </p>
                            <p className="text-[11px] text-muted-foreground m-0">
                              Define cada selector y escribe las opciones posibles separadas por
                              coma.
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

                  {/* Subida de Imagen (.png, .jpg, .jpeg, .webp) + Galería reutilizable */}
                  <div className="grid gap-3 sm:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label htmlFor="product-image-upload">
                        {editingProduct
                          ? 'Fotografía del Producto (PNG, JPG, JPEG o WEBP)'
                          : 'Fotografía del Producto (.png, .jpg, .jpeg, .webp) *'}
                      </Label>

                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => setShowExistingGallery((v) => !v)}
                        className="gap-1.5 border-purple-300 text-[#8e22bb] hover:bg-purple-50 font-bold"
                      >
                        <ImageIcon className="size-3.5" />
                        {showExistingGallery
                          ? 'Ocultar fotos ya subidas'
                          : `O elegir una foto ya subida (${availableGalleryImages.length})`}
                      </Button>
                    </div>

                    <input
                      id="product-image-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setImageFile(file);
                        if (file) setSelectedExistingImageUrl('');
                      }}
                      className="native-file-input"
                    />
                    <label htmlFor="product-image-upload" className="custom-file-upload">
                      <UploadIcon className="size-5 text-primary" />
                      <span className="upload-text">
                        {imageFile
                          ? `Archivo seleccionado: ${imageFile.name}`
                          : selectedExistingImageUrl
                            ? 'Foto existente seleccionada de la galería (haz clic si prefieres subir un archivo nuevo)'
                            : 'Haz clic para subir imagen (.PNG, .JPG, .JPEG o .WEBP)'}
                      </span>
                    </label>

                    {/* Galería desplegable de fotos ya subidas / disponibles */}
                    {showExistingGallery && (
                      <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-800">
                            Selecciona una fotografía existente para reutilizarla:
                          </span>
                          {selectedExistingImageUrl && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2Icon className="size-3.5" />
                              Foto seleccionada
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 max-h-60 overflow-y-auto p-1">
                          {availableGalleryImages.map((imgItem) => {
                            const isSelected =
                              !imageFile && selectedExistingImageUrl === imgItem.url;
                            return (
                              <button
                                key={imgItem.url}
                                type="button"
                                onClick={() => {
                                  setSelectedExistingImageUrl(imgItem.url);
                                  setImageFile(null);
                                }}
                                className={`group relative flex flex-col items-center rounded-xl border bg-white p-2 text-center transition-all ${
                                  isSelected
                                    ? 'border-2 border-[#8e22bb] ring-2 ring-[#8e22bb]/20'
                                    : 'border-zinc-200 hover:border-purple-300'
                                }`}
                              >
                                <div className="aspect-square w-full overflow-hidden rounded-lg bg-white p-1 mb-1">
                                  <img
                                    src={imgItem.url}
                                    alt={imgItem.label}
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                                <span className="text-[10px] font-semibold text-zinc-700 line-clamp-1">
                                  {imgItem.label}
                                </span>
                                {isSelected && (
                                  <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-[#8e22bb] text-white shadow-xs">
                                    <CheckCircle2Icon className="size-3.5" />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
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
                  <Button
                    type="submit"
                    disabled={isSubmittingForm}
                    className="bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold"
                  >
                    {isSubmittingForm
                      ? 'Guardando...'
                      : editingProduct
                        ? 'Guardar Cambios'
                        : 'Guardar Producto'}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Banner de sincronización rápida si hay productos en el catálogo local que aún no están en Firestore */}
      {missingInitialProducts.length > 0 && (
        <div className="mb-6 rounded-2xl border border-purple-200 bg-purple-50/80 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8e22bb] block mb-0.5">
              Sincronización Catálogo &harr; Inventario
            </span>
            <p className="text-xs sm:text-sm text-zinc-700 m-0">
              Hay <strong>{missingInitialProducts.length} productos</strong> del catálogo base que
              aún no están guardados como documentos en Firestore. Sincronízalos en un clic para
              administrar su stock, precios y visibilidad desde esta tabla.
            </p>
          </div>
          <Button
            type="button"
            disabled={isSyncingCatalog}
            onClick={handleSyncInitialCatalog}
            className="shrink-0 bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2"
          >
            <RefreshCwIcon className={`size-4 ${isSyncingCatalog ? 'animate-spin' : ''}`} />
            {isSyncingCatalog
              ? 'Sincronizando...'
              : 'Sincronizar catálogo inicial a Firestore'}
          </Button>
        </div>
      )}

      <div className="admin-grid-layout">
        {/* Tabla de Productos con acciones rápidas de stock (+1, +5, campo directo), edición y estado */}
        <section className="inventory-section">
          <h3>Listado de Productos ({products.length})</h3>
          <div className="table-responsive rounded-2xl border border-border bg-card p-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Mascota / Cat.</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Stock y Ajuste Rápido</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-3 py-4">
                        <p className="text-sm m-0">
                          No hay productos registrados todavía en la colección de Firestore.
                        </p>
                        {missingInitialProducts.length > 0 && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={isSyncingCatalog}
                            onClick={handleSyncInitialCatalog}
                            className="bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2"
                          >
                            <RefreshCwIcon className="size-4" />
                            Sincronizar catálogo inicial a Firestore ({missingInitialProducts.length})
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.productId} className={p.stock < 5 ? 'bg-amber-50/50' : ''}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          {p.imageUrl && (
                            <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1">
                              <img
                                src={resolveProductImage(p)}
                                alt={p.name}
                                className="h-full w-full object-contain"
                              />
                            </div>
                          )}
                          <div className="flex flex-col gap-1">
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
                                  Paquete (
                                  {Array.isArray(p.bundleOptions) ? p.bundleOptions.length : 0}{' '}
                                  opc.)
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold capitalize text-zinc-700">
                            {p.petType}
                          </span>
                          <Badge variant="secondary" className="capitalize w-fit text-[11px]">
                            {p.category}
                          </Badge>
                        </div>
                      </TableCell>

                      <TableCell className="font-mono font-bold">
                        ${Number(p.price || 0).toFixed(2)}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon-xs"
                              aria-label={`Restar 1 a ${p.name}`}
                              onClick={() => handleAdjustStock(p.productId, -1, p.name)}
                            >
                              <MinusIcon className="size-3" />
                            </Button>

                            <span className="min-w-[3ch] text-center font-extrabold text-sm">
                              {p.stock}
                            </span>

                            <Button
                              type="button"
                              variant="outline"
                              size="icon-xs"
                              aria-label={`Sumar 1 a ${p.name}`}
                              onClick={() => handleAdjustStock(p.productId, 1, p.name)}
                            >
                              <PlusIcon className="size-3" />
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              className="h-6 px-2 text-[11px] font-bold text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                              onClick={() => handleAdjustStock(p.productId, 5, p.name)}
                            >
                              +5
                            </Button>
                          </div>

                          {/* Campo rápido para sumar/restar N unidades */}
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              placeholder="+cant."
                              aria-label={`Cantidad rápida para ${p.name}`}
                              value={quickStockInputs[p.productId] ?? ''}
                              onChange={(e) =>
                                setQuickStockInputs((prev) => ({
                                  ...prev,
                                  [p.productId]: e.target.value
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleQuickInputApply(p);
                                }
                              }}
                              className="h-6 w-16 rounded-md border border-zinc-300 bg-white px-1.5 text-xs font-semibold text-zinc-900"
                            />
                            <Button
                              type="button"
                              variant="secondary"
                              size="xs"
                              onClick={() => handleQuickInputApply(p)}
                              className="h-6 px-2 text-[10px] font-bold"
                            >
                              Aplicar
                            </Button>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge variant={p.isActive !== false ? 'default' : 'outline'}>
                          {p.isActive !== false ? 'Activo' : 'Oculto'}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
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
                            onClick={() => handleToggleActive(p)}
                          >
                            {p.isActive !== false ? (
                              <>
                                <PauseCircleIcon className="size-3.5" />
                                Ocultar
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
                                  <strong>&ldquo;{p.name}&rdquo;</strong>? Esta acción no se puede
                                  deshacer.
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

        {/* Historial / Bitácora de Movimientos de Inventario */}
        <aside className="logs-section">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="!mb-0">Movimientos</h3>
            {logs.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setLogs([]);
                  try {
                    window.localStorage.removeItem(LOGS_STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                }}
                className="text-xs text-zinc-500"
              >
                Limpiar
              </Button>
            )}
          </div>

          <div className="logs-list">
            {logs.length === 0 ? (
              <p className="text-xs text-muted-foreground my-2">
                Sin registros de movimientos aún. Cada alta, sincronización o ajuste de stock
                quedará registrado aquí.
              </p>
            ) : (
              logs.map((log) => {
                const prod = products.find((p) => p.productId === log.productId);
                const displayName =
                  prod?.name || log.productName || 'Producto Modificado/Eliminado';
                return (
                  <div className="log-card" key={log.logId}>
                    <div className="log-meta">
                      <Badge variant={log.type === 'entrada' ? 'default' : 'secondary'}>
                        {log.type === 'entrada' ? 'Entrada' : 'Ajuste'}
                      </Badge>
                      <span className="log-date">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="log-text">
                      <strong>{displayName}</strong>:{' '}
                      {log.note
                        ? log.note
                        : `${log.type === 'entrada' ? 'Se agregaron' : 'Se ajustaron'} ${log.quantity} unidades.`}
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
