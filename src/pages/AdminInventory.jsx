import { resolveImage, toCanonicalImageValue } from '../utils/resolveImage';
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { auth, db } from '../services/firebase';
import {
  collection,
  addDoc,
  getDoc,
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
  BoxesIcon,
  ShieldAlertIcon,
  LayoutTemplateIcon,
  SaveIcon,
  RotateCcwIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
import { MOCK_PRODUCTS, formatCategoryLabel } from '../data/mockProducts';
import { DEFAULT_HOME_SETTINGS, normalizeHomeSettings } from '../data/homeSettings';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
const LOGS_STORAGE_KEY = 'mr_rabbit_inventory_logs_v1';
const ALLOWED_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;
const ALLOWED_IMAGE_MIME = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

// Galería adicional con nombres canónicos de src/assets/ (nunca rutas efímeras con hash de Vite)
const EXTRA_GALLERY_IMAGES = [
  { label: 'Snack Manzana 60 g', url: 'snack-manzana.webp' },
  { label: 'Snack Zanahoria 75 g', url: 'snack-zanahoria.webp' },
  { label: 'Snack Kiwi 60 g', url: 'snack-kiwi.webp' },
  { label: 'Snack Plátano 75 g', url: 'snack-platano.webp' },
  { label: 'Snack Mix Tropical 120 g', url: 'snack-mix-tropical.webp' },
  { label: 'Snack Hibiscus 40 g', url: 'snack-hibiscus.webp' },
  { label: 'Snack Manzanilla', url: 'snack-manzanilla.webp' },
  { label: 'Snack Rosas 20 g', url: 'snack-rosas.webp' },
  { label: 'Snack Caléndula 20 g', url: 'snack-calendula.webp' },
  { label: 'Snack Mini Bites 40 g', url: 'snack-mini-bites.webp' },
  { label: 'Mix Galletas y Manzana', url: 'snack-mix-manzana.webp' },
  { label: 'Mix Lufa y Papaya', url: 'snack-mix-lufa.webp' },
  { label: 'Galleta Hierbas y Rosas', url: 'galleta-hierbas-rosas.webp' },
  { label: 'Colgante para Roer', url: 'juguete-colgante-roer.webp' },
  { label: 'Palitos Premium Rosas y Menta', url: 'palitos-premium-roer.webp' },
  { label: 'Cubos de Calcio Mineral', url: 'cubo-calcio.webp' },
  { label: 'Piedra Sal del Himalaya', url: 'piedra-sal-himalaya.webp' },
  { label: 'Cepillo Autolimpieza', url: 'cepillo-mascotas.webp' },
  { label: 'Guante Cepillo', url: 'guante-cepillo.webp' },
  { label: 'Cortauñas Mascota', url: 'cortaunas-conejo.webp' }
];

const HOME_SECTION_ITEMS = [
  {
    key: 'novedades',
    title: 'Sección Novedades',
    description: 'Muestra los productos activos marcados con el switch "Mostrar en Novedades".'
  },
  {
    key: 'comparativa',
    title: 'Comparativa Nutricional de Conejinas',
    description: 'Tabla comparativa entre Conejina Clásica, Especial y Premium.'
  },
  {
    key: 'paquetes',
    title: 'Paquetes Configurables',
    description: 'Muestra los paquetes activos creados en inventario con opciones elegibles.'
  },
  {
    key: 'categorias',
    title: 'Explorar por Categoría',
    description: 'Tarjetas de acceso rápido a Alimentación, Henos, Snacks e Higiene.'
  },
  {
    key: 'mayoreoBanner',
    title: 'Banner de Distribución y Mayoreo (B2B)',
    description: 'Bloque inferior con acceso directo al cotizador mayorista para negocios.'
  }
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
  const [inventorySearch, setInventorySearch] = useState('');

  // Inputs rápidos por producto para sumar/restar unidades personalizadas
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

  // Pestaña activa del panel ('inventory' | 'home') y formulario de settings/home
  const [activeAdminTab, setActiveAdminTab] = useState('inventory');
  const [homeForm, setHomeForm] = useState(() => normalizeHomeSettings(DEFAULT_HOME_SETTINGS));
  const [homeSettingsLoaded, setHomeSettingsLoaded] = useState(false);
  const [isSavingHome, setIsSavingHome] = useState(false);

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

  // 1. Escucha en tiempo real de Firestore sin excluir documentos sin createdAt + carga de settings/home
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      return undefined;
    }

    let cancelled = false;

    getDoc(doc(db, 'settings', 'home'))
      .then((snap) => {
        if (cancelled) return;
        if (snap.exists()) {
          setHomeForm(normalizeHomeSettings(snap.data()));
        }
        setHomeSettingsLoaded(true);
      })
      .catch((error) => {
        console.warn('No se pudo leer settings/home (se usarán valores por defecto):', error);
        if (!cancelled) setHomeSettingsLoaded(true);
      });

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

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [user]);

  // Filtro local rápido del listado de inventario
  const visibleProducts = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.petType || '').toLowerCase().includes(q)
    );
  }, [products, inventorySearch]);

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

  // Galería unificada de imágenes únicas con nombres canónicos o URLs de Cloudinary
  const availableGalleryImages = useMemo(() => {
    const seen = new Set();
    const list = [];

    for (const p of products) {
      const canonical = toCanonicalImageValue(p.imageUrl, p.name);
      if (canonical && !seen.has(canonical)) {
        seen.add(canonical);
        list.push({ label: p.name || 'Foto en Firestore', url: canonical });
      }
    }
    for (const item of MOCK_PRODUCTS) {
      const canonical = toCanonicalImageValue(item.imageUrl, item.name);
      if (canonical && !seen.has(canonical)) {
        seen.add(canonical);
        list.push({ label: item.name, url: canonical });
      }
    }
    for (const extra of EXTRA_GALLERY_IMAGES) {
      const canonical = toCanonicalImageValue(extra.url, extra.label);
      if (canonical && !seen.has(canonical)) {
        seen.add(canonical);
        list.push({ label: extra.label, url: canonical });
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

  const openBundleCreateDialog = () => {
    resetFormState();
    setDialogMode('create');
    setNewCategory('paquetes');
    setIsBundle(true);
    setFreeShipping(true);
    setBundleGroups([
      { label: 'Complemento 1 kg', choicesText: 'Heno de avena 1 kg, Conejina Clásica 1 kg' },
      { label: 'Snack a elegir', choicesText: 'Manzana deshidratada, Zanahoria deshidratada' }
    ]);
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
    setSelectedExistingImageUrl(toCanonicalImageValue(product.imageUrl || '', product.name));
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

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setImageFile(null);
      return;
    }
    const validType =
      ALLOWED_IMAGE_MIME.includes(file.type) || ALLOWED_IMAGE_EXT.test(file.name);
    if (!validType) {
      toast.warning('Formato no soportado. Usa imágenes .png, .jpg, .jpeg o .webp.');
      e.target.value = '';
      return;
    }
    setImageFile(file);
    setSelectedExistingImageUrl('');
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
          imageUrl: toCanonicalImageValue(item.imageUrl || '', item.name),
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

      const syncedUnits = missingInitialProducts.reduce(
        (acc, p) => acc + (Number(p.stock) || 0),
        0
      );
      appendLog(
        createInventoryLog({
          productId: 'sync_catalog',
          productName: `Catálogo inicial (${missingInitialProducts.length} productos)`,
          type: 'entrada',
          quantity: syncedUnits,
          previousStock: 0,
          newStock: syncedUnits,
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
      <main className="min-h-[65vh] bg-zinc-50 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-[24px] border border-zinc-200 bg-white p-8 text-center space-y-3">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlertIcon className="size-7" />
          </div>
          <h2 className="text-xl font-black text-[#1e082b] m-0">Acceso Denegado</h2>
          <p className="text-sm text-zinc-600 m-0">
            Esta sección está reservada exclusivamente para usuarios administradores.
          </p>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-[65vh] bg-zinc-50 flex items-center justify-center px-4 py-16">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 rounded-full border-2 border-[#8e22bb]/20 border-t-[#8e22bb] animate-spin" />
          <p className="text-sm font-medium text-zinc-600 m-0">
            Cargando inventario desde Firestore...
          </p>
        </div>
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

    const hasImageSource = Boolean(
      imageFile || selectedExistingImageUrl || editingProduct?.imageUrl
    );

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
      publicUrl = toCanonicalImageValue(publicUrl, nameVal);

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

  const activeCount = products.filter((p) => p.isActive !== false).length;
  const bundleCount = products.filter((p) => p.isBundle === true && p.isActive !== false).length;
  const lowStockCount = products.filter((p) => Number(p.stock || 0) < 5).length;

  const handleToggleHomeSection = (sectionKey, checked) => {
    setHomeForm((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [sectionKey]: Boolean(checked)
      }
    }));
  };

  const handleRestoreDefaultHero = () => {
    setHomeForm((prev) => ({
      ...prev,
      heroTitle: DEFAULT_HOME_SETTINGS.heroTitle,
      heroSubtitle: DEFAULT_HOME_SETTINGS.heroSubtitle
    }));
    toast.info('Textos del Hero restaurados a los valores por defecto. Pulsa Guardar para aplicar.');
  };

  const handleSaveHomeSettings = async (e) => {
    e.preventDefault();
    const normalized = normalizeHomeSettings(homeForm);

    setIsSavingHome(true);
    try {
      await setDoc(
        doc(db, 'settings', 'home'),
        {
          heroTitle: normalized.heroTitle,
          heroSubtitle: normalized.heroSubtitle,
          sections: normalized.sections,
          updatedAt: new Date().toISOString(),
          updatedBy: user.uid
        },
        { merge: true }
      );
      setHomeForm(normalized);
      toast.success('Configuración de portada guardada y publicada en vivo.');
    } catch (error) {
      console.error('Error al guardar settings/home:', error);
      toast.error(`No se pudo guardar la configuración de portada: ${error.message}`);
    } finally {
      setIsSavingHome(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-zinc-50 text-zinc-900 pb-20">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 space-y-6">
        {/* Encabezado unificado */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="block text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] mb-1">
              Panel de Administración
            </span>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
              Inventario y Portada
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1 m-0">
              {products.length} productos · {activeCount} activos · {bundleCount} paquetes ·{' '}
              <span className={lowStockCount > 0 ? 'font-bold text-rose-600' : ''}>
                {lowStockCount} con stock bajo
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {missingInitialProducts.length > 0 && (
              <Button
                type="button"
                variant="outline"
                disabled={isSyncingCatalog}
                onClick={handleSyncInitialCatalog}
                className="min-h-[42px] rounded-full gap-2 border-purple-300 bg-white text-[#8e22bb] hover:bg-purple-50 font-bold text-xs sm:text-sm"
              >
                <RefreshCwIcon className={`size-4 ${isSyncingCatalog ? 'animate-spin' : ''}`} />
                {isSyncingCatalog
                  ? 'Sincronizando...'
                  : `Sincronizar catálogo (${missingInitialProducts.length})`}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              className="min-h-[42px] rounded-full gap-2 border-purple-300 bg-white text-[#8e22bb] hover:bg-purple-50 font-bold px-4 text-xs sm:text-sm"
              onClick={openBundleCreateDialog}
            >
              <PackageIcon className="size-4" />
              Nuevo Paquete
            </Button>

            <Button
              type="button"
              className="min-h-[42px] rounded-full gap-2 bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold px-5 text-xs sm:text-sm"
              onClick={() => openCreateDialog(products.length > 0 ? 'restock' : 'create')}
            >
              <PlusIcon className="size-4" />
              Nuevo Producto
            </Button>
          </div>
        </header>

        {/* Selector de Pestaña: Inventario vs Configurar Portada */}
        <div
          role="tablist"
          aria-label="Secciones del panel administrativo"
          className="inline-flex w-full sm:w-auto rounded-2xl border border-zinc-200 bg-white p-1.5 gap-1.5 shadow-2xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeAdminTab === 'inventory'}
            onClick={() => setActiveAdminTab('inventory')}
            className={`flex-1 sm:flex-none inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
              activeAdminTab === 'inventory'
                ? 'bg-[#8e22bb] text-white shadow-xs'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <BoxesIcon className="size-4 shrink-0" />
            <span>Inventario y Paquetes</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeAdminTab === 'home'}
            onClick={() => setActiveAdminTab('home')}
            className={`flex-1 sm:flex-none inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
              activeAdminTab === 'home'
                ? 'bg-[#8e22bb] text-white shadow-xs'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <LayoutTemplateIcon className="size-4 shrink-0" />
            <span>Configurar Portada</span>
          </button>
        </div>

        {/* Modal "+ Nuevo Producto" con 2 modos claros: Reabastecer existente / Producto nuevo */}
        <Dialog
          open={showProductDialog}
          onOpenChange={(open) => {
            setShowProductDialog(open);
            if (!open) resetFormState();
          }}
        >
          <DialogContent className="w-[calc(100vw-1.5rem)] max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl font-black text-[#1e082b]">
                {editingProduct
                  ? `Editar Producto: ${editingProduct.name}`
                  : dialogMode === 'restock'
                    ? 'Agregar Stock a Producto Existente'
                    : 'Registrar Nuevo Producto'}
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-zinc-600">
                {editingProduct
                  ? 'Actualiza precio, stock, etiquetas o fotografía del producto.'
                  : dialogMode === 'restock'
                    ? 'Selecciona un producto ya registrado y suma las unidades recibidas sin volver a subir foto.'
                    : 'Registra un producto nuevo subiendo una imagen (.png, .jpg, .jpeg, .webp) o reutilizando una foto existente.'}
              </DialogDescription>
            </DialogHeader>

            {/* Selector Superior de 2 Modos */}
            {!editingProduct && (
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-100 p-1.5 my-1">
                <button
                  type="button"
                  onClick={() => setDialogMode('restock')}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all ${
                    dialogMode === 'restock'
                      ? 'bg-[#8e22bb] text-white'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <BoxesIcon className="size-4 shrink-0" />
                  <span className="truncate">Agregar stock</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDialogMode('create')}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all ${
                    dialogMode === 'create'
                      ? 'bg-[#8e22bb] text-white'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <PlusIcon className="size-4 shrink-0" />
                  <span className="truncate">Producto nuevo</span>
                </button>
              </div>
            )}

            {/* MODO A — AGREGAR STOCK A PRODUCTO EXISTENTE */}
            {!editingProduct && dialogMode === 'restock' ? (
              products.length === 0 ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center space-y-3">
                  <p className="text-sm font-bold text-zinc-900 m-0">
                    Aún no hay productos sincronizados en Firestore.
                  </p>
                  <p className="text-xs text-zinc-600 m-0">
                    Sincroniza el catálogo inicial con un clic para reabastecer los productos
                    existentes o cambia a &ldquo;Producto nuevo&rdquo;.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    {missingInitialProducts.length > 0 && (
                      <Button
                        type="button"
                        disabled={isSyncingCatalog}
                        onClick={handleSyncInitialCatalog}
                        className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2"
                      >
                        <RefreshCwIcon className="size-4" />
                        Sincronizar catálogo ({missingInitialProducts.length})
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setDialogMode('create')}
                    >
                      Ir a Producto nuevo
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRestockSubmit} className="grid gap-4 py-1">
                  <div className="grid gap-2">
                    <Label htmlFor="restock-search" className="text-xs font-bold text-zinc-800">
                      1. Buscar y seleccionar producto ya registrado *
                    </Label>
                    <div className="relative">
                      <SearchIcon className="size-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="restock-search"
                        type="search"
                        placeholder="Filtrar por nombre, categoría o mascota..."
                        value={restockSearch}
                        onChange={(e) => setRestockSearch(e.target.value)}
                        className="pl-9 rounded-xl"
                      />
                    </div>

                    <div className="max-h-52 overflow-y-auto rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5 grid gap-1.5">
                      {filteredRestockProducts.map((p) => {
                        const isSelected = p.productId === selectedRestockProductId;
                        return (
                          <button
                            key={p.productId}
                            type="button"
                            onClick={() => handleSelectRestockProduct(p)}
                            className={`flex items-center justify-between gap-2.5 rounded-xl border p-2 text-left transition-all ${
                              isSelected
                                ? 'border-[#8e22bb] bg-purple-50'
                                : 'border-transparent bg-white hover:border-zinc-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="size-10 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1">
                                <img
                                  src={resolveImage(p, p.name)}
                                  alt={p.name}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-[#1e082b] truncate m-0">
                                  {p.name}
                                </p>
                                <span className="text-[11px] text-zinc-500 capitalize">
                                  {formatCategoryLabel(p.category)} · {p.petType}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <Badge
                                variant={p.stock < 5 ? 'destructive' : 'secondary'}
                                className="rounded-full text-[10px] font-bold"
                              >
                                Stock: {p.stock}
                              </Badge>
                              <span className="block text-xs font-extrabold text-zinc-900 mt-0.5">
                                ${Number(p.price || 0).toFixed(2)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedRestockProduct && (
                    <div className="rounded-2xl border border-purple-200 bg-[#faf7fc] p-3.5 sm:p-4 grid gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-200/70 pb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="size-11 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1">
                            <img
                              src={resolveImage(
                                selectedRestockProduct,
                                selectedRestockProduct.name
                              )}
                              alt={selectedRestockProduct.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8e22bb] block">
                              Producto seleccionado
                            </span>
                            <h4 className="text-sm font-extrabold text-[#1e082b] m-0 break-words">
                              {selectedRestockProduct.name}
                            </h4>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="text-[10px] font-bold uppercase text-zinc-500 block">
                            Stock proyectado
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
                          <Label htmlFor="restock-qty" className="text-xs font-bold">
                            2. Unidades recibidas (+) *
                          </Label>
                          <Input
                            id="restock-qty"
                            type="number"
                            min="1"
                            step="1"
                            value={restockQuantity}
                            onChange={(e) => setRestockQuantity(e.target.value)}
                            required
                            className="bg-white font-bold rounded-xl"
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
                                +{preset}
                              </Button>
                            ))}
                          </div>
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="restock-price" className="text-xs font-bold">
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
                            className="bg-white rounded-xl"
                          />
                          <span className="text-[11px] text-zinc-500">
                            Actual: ${Number(selectedRestockProduct.price || 0).toFixed(2)} MXN.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <DialogFooter className="gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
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
                      className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold"
                    >
                      {isSubmittingForm ? 'Sumando stock...' : 'Sumar Stock'}
                    </Button>
                  </DialogFooter>
                </form>
              )
            ) : (
              /* MODO B — REGISTRAR PRODUCTO NUEVO / EDITAR PRODUCTO */
              <form onSubmit={handleSaveProduct} className="grid gap-4 py-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="grid gap-1.5 sm:col-span-2">
                    <Label htmlFor="prod-name">Nombre del Producto *</Label>
                    <Input
                      id="prod-name"
                      type="text"
                      placeholder="Ej. Conejina Especial 1 kg o Heno de Avena 1 kg"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      required
                      className="rounded-xl"
                    />
                  </div>

                  <div className="grid gap-1.5">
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
                      className="rounded-xl"
                    />
                  </div>

                  <div className="grid gap-1.5">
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
                      className="rounded-xl"
                    />
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-pet">Tipo de Mascota *</Label>
                    <Select value={newPetType} onValueChange={setNewPetType}>
                      <SelectTrigger id="prod-pet" className="w-full rounded-xl">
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

                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-category">Categoría *</Label>
                    <Select value={newCategory} onValueChange={setNewCategory}>
                      <SelectTrigger id="prod-category" className="w-full rounded-xl">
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

                  {/* Switches comerciales y configuración de Paquete */}
                  <div className="sm:col-span-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 sm:p-4 grid gap-3">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
                      Controles de Portada, Paquete y Envío
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3">
                        <div className="min-w-0">
                          <Label
                            htmlFor="flag-isNew"
                            className="cursor-pointer text-xs font-bold text-[#1e082b] block"
                          >
                            Mostrar en Novedades
                          </Label>
                          <span className="text-[11px] text-zinc-500 block leading-tight mt-0.5">
                            Aparece en la vitrina de Novedades del inicio
                          </span>
                        </div>
                        <Switch
                          id="flag-isNew"
                          checked={isNew}
                          onCheckedChange={(checked) => setIsNew(Boolean(checked))}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3">
                        <div className="min-w-0">
                          <Label
                            htmlFor="flag-isBundle"
                            className="cursor-pointer text-xs font-bold text-[#1e082b] block"
                          >
                            Es Paquete Configurable
                          </Label>
                          <span className="text-[11px] text-zinc-500 block leading-tight mt-0.5">
                            Publica el paquete con selectores en portada
                          </span>
                        </div>
                        <Switch
                          id="flag-isBundle"
                          checked={isBundle}
                          onCheckedChange={(checked) => {
                            const nextVal = Boolean(checked);
                            setIsBundle(nextVal);
                            if (nextVal && !editingProduct) {
                              setNewCategory('paquetes');
                            }
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3">
                        <div className="min-w-0">
                          <Label
                            htmlFor="flag-freeShipping"
                            className="cursor-pointer text-xs font-bold text-[#1e082b] block"
                          >
                            Envío Gratis
                          </Label>
                          <span className="text-[11px] text-zinc-500 block leading-tight mt-0.5">
                            Exime el cargo de envío nacional para este ítem
                          </span>
                        </div>
                        <Switch
                          id="flag-freeShipping"
                          checked={freeShipping}
                          onCheckedChange={(checked) => setFreeShipping(Boolean(checked))}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3">
                        <div className="min-w-0">
                          <Label
                            htmlFor="flag-isPromo"
                            className="cursor-pointer text-xs font-bold text-[#1e082b] block"
                          >
                            Promoción Destacada
                          </Label>
                          <span className="text-[11px] text-zinc-500 block leading-tight mt-0.5">
                            Muestra etiqueta de oferta especial en catálogo
                          </span>
                        </div>
                        <Switch
                          id="flag-isPromo"
                          checked={isPromo}
                          onCheckedChange={(checked) => setIsPromo(Boolean(checked))}
                        />
                      </div>
                    </div>

                    {isBundle && (
                      <div className="mt-1 pt-3 border-t border-zinc-200 grid gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-[#1e082b] m-0">
                              Opciones configurables del paquete
                            </p>
                            <p className="text-[11px] text-zinc-500 m-0">
                              Define cada selector (ej. &ldquo;Complemento 1 kg&rdquo;) y separa sus opciones con comas.
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={handleAddBundleGroup}
                            className="rounded-full gap-1 bg-white"
                          >
                            <PlusIcon className="size-3" />
                            Agregar selector
                          </Button>
                        </div>

                        <div className="grid gap-2.5">
                          {bundleGroups.map((group, index) => {
                            const previewChoices = group.choicesText
                              .split(',')
                              .map((c) => c.trim())
                              .filter(Boolean);

                            return (
                              <div
                                key={index}
                                className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2"
                              >
                                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.6fr_auto] gap-2 items-end">
                                  <div className="grid gap-1">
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

                                  <div className="grid gap-1">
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

                                {previewChoices.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                    <span className="text-[10px] font-semibold text-zinc-400 mr-1">
                                      Vista previa ({previewChoices.length}):
                                    </span>
                                    {previewChoices.map((choice, cIdx) => (
                                      <span
                                        key={`${choice}-${cIdx}`}
                                        className="rounded-full bg-[#faf7fc] border border-[#8e22bb]/20 px-2 py-0.5 text-[10px] font-semibold text-[#8e22bb]"
                                      >
                                        {choice}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-1.5 sm:col-span-2">
                    <Label htmlFor="prod-desc">Descripción *</Label>
                    <textarea
                      id="prod-desc"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      rows="3"
                      placeholder="Describe el producto o los elementos que incluye el paquete..."
                      required
                      className="flex min-h-[80px] w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8e22bb]"
                    />
                  </div>

                  {/* Subida de Imagen (.png, .jpg, .jpeg, .webp) + Galería reutilizable */}
                  <div className="grid gap-2.5 sm:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label htmlFor="product-image-upload" className="text-xs font-bold">
                        {editingProduct
                          ? 'Fotografía (.png, .jpg, .jpeg, .webp)'
                          : 'Fotografía (.png, .jpg, .jpeg, .webp) *'}
                      </Label>

                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => setShowExistingGallery((v) => !v)}
                        className="rounded-full gap-1.5 border-purple-300 text-[#8e22bb] hover:bg-purple-50 font-bold"
                      >
                        <ImageIcon className="size-3.5" />
                        {showExistingGallery
                          ? 'Ocultar galería'
                          : `Reutilizar foto existente (${availableGalleryImages.length})`}
                      </Button>
                    </div>

                    <input
                      id="product-image-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    <label
                      htmlFor="product-image-upload"
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 hover:border-[#8e22bb] hover:bg-purple-50/40 px-4 py-6 text-center cursor-pointer transition-colors"
                    >
                      <UploadIcon className="size-5 text-[#8e22bb]" />
                      <span className="text-xs sm:text-sm font-medium text-zinc-700">
                        {imageFile
                          ? `Archivo listo: ${imageFile.name}`
                          : selectedExistingImageUrl
                            ? 'Foto existente seleccionada (haz clic para subir otra)'
                            : 'Haz clic para subir imagen (.PNG, .JPG, .JPEG o .WEBP)'}
                      </span>
                    </label>

                    {/* Galería desplegable de fotos ya guardadas en Firestore/Cloudinary */}
                    {showExistingGallery && (
                      <div className="rounded-2xl border border-purple-200 bg-[#faf7fc] p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1e082b]">
                            Selecciona una foto guardada para reutilizarla:
                          </span>
                          {selectedExistingImageUrl && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2Icon className="size-3.5" />
                              Seleccionada
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-56 overflow-y-auto p-0.5">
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
                                className={`group relative flex flex-col items-center rounded-xl border bg-white p-1.5 text-center transition-all ${
                                  isSelected
                                    ? 'border-2 border-[#8e22bb] ring-2 ring-[#8e22bb]/20'
                                    : 'border-zinc-200 hover:border-purple-300'
                                }`}
                              >
                                <div className="aspect-square w-full overflow-hidden rounded-lg bg-white p-1 mb-1">
                                  <img
                                    src={resolveImage(imgItem.url, imgItem.label)}
                                    alt={imgItem.label}
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                                <span className="text-[10px] font-semibold text-zinc-700 line-clamp-1">
                                  {imgItem.label}
                                </span>
                                {isSelected && (
                                  <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-[#8e22bb] text-white">
                                    <CheckCircle2Icon className="size-3" />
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

                <DialogFooter className="gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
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
                    className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold"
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

        {activeAdminTab === 'inventory' ? (
          <>
            {/* Banner de sincronización inicial si faltan productos locales en Firestore */}
            {missingInitialProducts.length > 0 && (
              <div className="rounded-[24px] border border-purple-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#8e22bb] block mb-0.5">
                    Sincronización Catálogo &harr; Inventario
                  </span>
                  <p className="text-xs sm:text-sm text-zinc-700 m-0">
                    Hay <strong>{missingInitialProducts.length} productos</strong> del catálogo base
                    que aún no están en Firestore. Sincronízalos en un clic para administrar su
                    stock, precios y visibilidad.
                  </p>
                </div>
                <Button
                  type="button"
                  disabled={isSyncingCatalog}
                  onClick={handleSyncInitialCatalog}
                  className="shrink-0 rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2 text-xs sm:text-sm"
                >
                  <RefreshCwIcon className={`size-4 ${isSyncingCatalog ? 'animate-spin' : ''}`} />
                  {isSyncingCatalog ? 'Sincronizando...' : 'Sincronizar catálogo inicial'}
                </Button>
              </div>
            )}

            {/* Layout Principal en ancho completo: Tabla 100% arriba + Movimientos abajo */}
            <div className="w-full space-y-6">
          {/* Listado de Productos (100% ancho disponible) */}
          <section className="w-full space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-[#1e082b] m-0">
                Listado de Productos ({visibleProducts.length})
              </h2>
              <div className="relative w-full sm:w-72">
                <SearchIcon className="size-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Buscar producto en inventario..."
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  className="pl-9 rounded-full bg-white border-zinc-200"
                />
              </div>
            </div>

            {visibleProducts.length === 0 ? (
              <div className="rounded-[24px] border border-zinc-200 bg-white p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-zinc-700 m-0">
                  {products.length === 0
                    ? 'No hay productos registrados todavía en Firestore.'
                    : 'Ningún producto coincide con tu búsqueda.'}
                </p>
                {products.length === 0 && missingInitialProducts.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={isSyncingCatalog}
                    onClick={handleSyncInitialCatalog}
                    className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2"
                  >
                    <RefreshCwIcon className="size-4" />
                    Sincronizar catálogo inicial ({missingInitialProducts.length})
                  </Button>
                )}
              </div>
            ) : (
              <>
                {/* VISTA MÓVIL (< md): Tarjetas apiladas sin ningún recorte horizontal */}
                <div className="md:hidden space-y-3">
                  {visibleProducts.map((p) => (
                    <article
                      key={p.productId}
                      className={`rounded-[24px] border bg-white p-4 space-y-3.5 ${
                        p.stock < 5 ? 'border-amber-300 bg-amber-50/20' : 'border-zinc-200'
                      }`}
                    >
                      {/* Cabecera: foto + nombre completo + estado */}
                      <div className="flex items-start gap-3">
                        <div className="size-16 shrink-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1.5">
                          <img
                            src={resolveImage(p, p.name)}
                            alt={p.name}
                            className="h-full w-full object-contain"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-extrabold text-[#1e082b] leading-snug m-0 break-words">
                              {p.name}
                            </h3>
                            <Badge
                              variant={p.isActive !== false ? 'default' : 'outline'}
                              className={`shrink-0 rounded-full text-[10px] font-bold ${
                                p.isActive !== false
                                  ? 'bg-emerald-600 text-white'
                                  : 'text-zinc-500 border-zinc-300'
                              }`}
                            >
                              {p.isActive !== false ? 'Activo' : 'Oculto'}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500">
                            <span className="capitalize font-semibold text-zinc-700">
                              {p.petType}
                            </span>
                            <span>·</span>
                            <span>{formatCategoryLabel(p.category)}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1 pt-0.5">
                            {p.stock < 5 && (
                              <Badge variant="destructive" className="rounded-full text-[10px] px-2 py-0">
                                Stock bajo
                              </Badge>
                            )}
                            {p.isNew && (
                              <Badge className="rounded-full bg-[#8e22bb] text-white text-[10px] px-2 py-0">
                                Novedad
                              </Badge>
                            )}
                            {p.isPromo && (
                              <Badge className="rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0">
                                Promo
                              </Badge>
                            )}
                            {p.freeShipping && (
                              <Badge className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] px-2 py-0">
                                Envío Gratis
                              </Badge>
                            )}
                            {p.isBundle && (
                              <Badge
                                variant="outline"
                                className="rounded-full border-purple-300 text-[#8e22bb] text-[10px] px-2 py-0"
                              >
                                Paquete
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Precio y Stock actual + botones táctiles (-1, +1, +5) */}
                      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                              Precio
                            </span>
                            <span className="text-base font-black font-mono text-[#1e082b]">
                              ${Number(p.price || 0).toFixed(2)} MXN
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                              Stock actual
                            </span>
                            <span
                              className={`text-base font-black ${
                                p.stock < 5 ? 'text-rose-600' : 'text-[#1e082b]'
                              }`}
                            >
                              {p.stock} uds.
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleAdjustStock(p.productId, -1, p.name)}
                            className="min-h-[40px] rounded-xl bg-white font-bold text-xs gap-1"
                          >
                            <MinusIcon className="size-3.5" />1
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleAdjustStock(p.productId, 1, p.name)}
                            className="min-h-[40px] rounded-xl bg-white font-bold text-xs gap-1"
                          >
                            <PlusIcon className="size-3.5" />1
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleAdjustStock(p.productId, 5, p.name)}
                            className="min-h-[40px] rounded-xl bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-extrabold text-xs"
                          >
                            +5 uds
                          </Button>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            placeholder="Ajuste personalizado (ej. 10 o -2)"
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
                            className="h-10 flex-1 min-w-0 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-900"
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => handleQuickInputApply(p)}
                            className="h-10 rounded-xl px-4 text-xs font-bold shrink-0"
                          >
                            Aplicar
                          </Button>
                        </div>
                      </div>

                      {/* Acciones táctiles: Editar, Ocultar/Activar, Eliminar */}
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openEditDialog(p)}
                          className="min-h-[40px] rounded-xl text-xs font-bold gap-1"
                        >
                          <PencilIcon className="size-3.5 shrink-0" />
                          Editar
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleToggleActive(p)}
                          className="min-h-[40px] rounded-xl text-xs font-bold gap-1"
                        >
                          {p.isActive !== false ? (
                            <>
                              <PauseCircleIcon className="size-3.5 shrink-0" />
                              Ocultar
                            </>
                          ) : (
                            <>
                              <PlayCircleIcon className="size-3.5 shrink-0" />
                              Activar
                            </>
                          )}
                        </Button>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              type="button"
                              variant="destructive"
                              className="min-h-[40px] rounded-xl text-xs font-bold gap-1"
                            >
                              <Trash2Icon className="size-3.5 shrink-0" />
                              Eliminar
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md rounded-2xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                              <AlertDialogDescription>
                                ¿Estás seguro de que deseas eliminar permanentemente{' '}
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
                    </article>
                  ))}
                </div>

                {/* VISTA DESKTOP (>= md): Tabla 100% ancho sin recortes en Acciones */}
                <div className="hidden md:block w-full rounded-[24px] border border-zinc-200 bg-white p-3">
                  <Table className="w-full">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead>Mascota / Cat.</TableHead>
                        <TableHead>Precio</TableHead>
                        <TableHead>Stock y Ajuste Rápido</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-right whitespace-nowrap">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleProducts.map((p) => (
                        <TableRow key={p.productId} className={p.stock < 5 ? 'bg-amber-50/40' : ''}>
                          <TableCell className="font-medium whitespace-normal max-w-[260px] lg:max-w-[360px]">
                            <div className="flex items-center gap-3">
                              <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1">
                                <img
                                  src={resolveImage(p, p.name)}
                                  alt={p.name}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="flex flex-col gap-1 min-w-0">
                                <span className="text-[#1e082b] font-bold leading-snug break-words">
                                  {p.name}
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                  {p.stock < 5 && (
                                    <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                                      Stock bajo
                                    </Badge>
                                  )}
                                  {p.isNew && (
                                    <Badge className="bg-[#8e22bb] text-white text-[10px] px-1.5 py-0 gap-1">
                                      <SparklesIcon className="size-2.5" />
                                      Novedad
                                    </Badge>
                                  )}
                                  {p.isPromo && (
                                    <Badge
                                      variant="secondary"
                                      className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-1.5 py-0 gap-1"
                                    >
                                      <TagIcon className="size-2.5" />
                                      Promoción
                                    </Badge>
                                  )}
                                  {p.freeShipping && (
                                    <Badge
                                      variant="secondary"
                                      className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] px-1.5 py-0 gap-1"
                                    >
                                      <TruckIcon className="size-2.5" />
                                      Envío Gratis
                                    </Badge>
                                  )}
                                  {p.isBundle && (
                                    <Badge
                                      variant="outline"
                                      className="border-purple-300 text-[#8e22bb] text-[10px] px-1.5 py-0 gap-1"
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

                          <TableCell className="whitespace-nowrap">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-semibold capitalize text-zinc-700">
                                {p.petType}
                              </span>
                              <Badge variant="secondary" className="w-fit text-[11px]">
                                {formatCategoryLabel(p.category)}
                              </Badge>
                            </div>
                          </TableCell>

                          <TableCell className="font-mono font-bold text-[#1e082b] whitespace-nowrap">
                            ${Number(p.price || 0).toFixed(2)}
                          </TableCell>

                          <TableCell className="whitespace-nowrap">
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

                                <span className="min-w-[3ch] text-center font-extrabold text-sm text-[#1e082b]">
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

                          <TableCell className="whitespace-nowrap">
                            <Badge
                              variant={p.isActive !== false ? 'default' : 'outline'}
                              className={
                                p.isActive !== false
                                  ? 'bg-emerald-600 text-white'
                                  : 'text-zinc-500 border-zinc-300'
                              }
                            >
                              {p.isActive !== false ? 'Activo' : 'Oculto'}
                            </Badge>
                          </TableCell>

                          <TableCell className="text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => openEditDialog(p)}
                                className="whitespace-nowrap"
                              >
                                <PencilIcon className="size-3.5 shrink-0" />
                                Editar
                              </Button>

                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => handleToggleActive(p)}
                                className="whitespace-nowrap"
                              >
                                {p.isActive !== false ? (
                                  <>
                                    <PauseCircleIcon className="size-3.5 shrink-0" />
                                    Ocultar
                                  </>
                                ) : (
                                  <>
                                    <PlayCircleIcon className="size-3.5 shrink-0" />
                                    Activar
                                  </>
                                )}
                              </Button>

                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="xs"
                                    className="whitespace-nowrap"
                                  >
                                    <Trash2Icon className="size-3.5 shrink-0" />
                                    Eliminar
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      ¿Estás seguro de que deseas eliminar permanentemente el
                                      producto <strong>&ldquo;{p.name}&rdquo;</strong>? Esta acción
                                      no se puede deshacer.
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
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </section>

          {/* Bitácora de Movimientos en tarjeta horizontal limpia debajo de la tabla */}
          <section className="w-full rounded-[24px] border border-zinc-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-[#1e082b] m-0">
                  Movimientos Recientes ({logs.length})
                </h3>
                <p className="text-xs text-zinc-500 m-0 mt-0.5">
                  Historial local de altas, entradas de mercancía y ajustes de inventario.
                </p>
              </div>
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
                  className="text-xs text-zinc-500 hover:text-zinc-900"
                >
                  Limpiar
                </Button>
              )}
            </div>

            {logs.length === 0 ? (
              <p className="text-xs text-zinc-500 m-0 leading-relaxed">
                Sin registros de movimientos aún. Cada alta, entrada de stock o ajuste quedará
                registrado aquí.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                {logs.map((log) => {
                  const prod = products.find((p) => p.productId === log.productId);
                  const displayName =
                    prod?.name || log.productName || 'Producto Modificado/Eliminado';
                  return (
                    <div
                      key={log.logId}
                      className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={log.type === 'entrada' ? 'default' : 'secondary'}
                          className={`rounded-full text-[10px] font-bold ${
                            log.type === 'entrada' ? 'bg-emerald-600 text-white' : ''
                          }`}
                        >
                          {log.type === 'entrada' ? 'Entrada' : 'Ajuste'}
                        </Badge>
                        <span className="text-[11px] text-zinc-400">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-800 leading-snug m-0 break-words">
                        <strong className="text-[#1e082b]">{displayName}</strong>:{' '}
                        {log.note
                          ? log.note
                          : `${log.type === 'entrada' ? 'Se agregaron' : 'Se ajustaron'} ${log.quantity} unidades.`}
                      </p>
                      <span className="inline-block rounded-md bg-white border border-zinc-200 px-2 py-0.5 text-[11px] font-mono text-zinc-700">
                        Stock: {log.previousStock} &rarr; {log.newStock}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
            </div>
          </>
        ) : (
          /* PESTAÑA 2: CONFIGURAR PORTADA (settings/home) */
          <form onSubmit={handleSaveHomeSettings} className="w-full space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Textos principales del Hero */}
              <section className="lg:col-span-6 rounded-[24px] border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 pb-3">
                  <div>
                    <span className="block text-[11px] font-black uppercase tracking-wider text-[#8e22bb]">
                      Encabezado Principal
                    </span>
                    <h2 className="text-base sm:text-lg font-black text-[#1e082b] m-0">
                      Textos del Hero en Portada
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5 m-0">
                      Personaliza el titular y la bajada descriptiva sin tocar código.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={handleRestoreDefaultHero}
                    className="rounded-full gap-1.5 text-xs font-bold"
                  >
                    <RotateCcwIcon className="size-3.5" />
                    Restaurar original
                  </Button>
                </div>

                {!homeSettingsLoaded && (
                  <p className="text-xs text-zinc-500 m-0">
                    Sincronizando configuración guardada en Firestore...
                  </p>
                )}

                <div className="space-y-2">
                  <Label htmlFor="home-hero-title" className="text-xs font-bold text-[#1e082b]">
                    Título principal (Hero) *
                  </Label>
                  <Input
                    id="home-hero-title"
                    type="text"
                    value={homeForm.heroTitle}
                    onChange={(e) =>
                      setHomeForm((prev) => ({ ...prev, heroTitle: e.target.value }))
                    }
                    placeholder={DEFAULT_HOME_SETTINGS.heroTitle}
                    required
                    className="rounded-xl font-bold"
                  />
                  <span className="text-[11px] text-zinc-500 block">
                    Si incluye &ldquo;CONEJOS Y CUYOS&rdquo;, esa frase se resaltará automáticamente
                    en morado institucional.
                  </span>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="home-hero-subtitle" className="text-xs font-bold text-[#1e082b]">
                    Subtítulo descriptivo *
                  </Label>
                  <textarea
                    id="home-hero-subtitle"
                    rows="4"
                    value={homeForm.heroSubtitle}
                    onChange={(e) =>
                      setHomeForm((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    placeholder={DEFAULT_HOME_SETTINGS.heroSubtitle}
                    required
                    className="flex min-h-[100px] w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8e22bb]"
                  />
                </div>
              </section>

              {/* Switches de Secciones Visibles */}
              <section className="lg:col-span-6 rounded-[24px] border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
                <div className="border-b border-zinc-100 pb-3">
                  <span className="block text-[11px] font-black uppercase tracking-wider text-[#8e22bb]">
                    Módulos de Inicio
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-[#1e082b] m-0">
                    Visibilidad de Secciones en Home
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5 m-0">
                    Activa o desactiva en tiempo real qué bloques ve el público al entrar a
                    mrrabbitmexico.com.mx.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {HOME_SECTION_ITEMS.map((item) => {
                    const checked = Boolean(homeForm.sections?.[item.key]);
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-3.5"
                      >
                        <div className="min-w-0">
                          <Label
                            htmlFor={`home-sec-${item.key}`}
                            className="cursor-pointer text-xs sm:text-sm font-bold text-[#1e082b] block"
                          >
                            {item.title}
                          </Label>
                          <p className="text-[11px] sm:text-xs text-zinc-500 m-0 mt-0.5 leading-snug">
                            {item.description}
                          </p>
                        </div>
                        <Switch
                          id={`home-sec-${item.key}`}
                          checked={checked}
                          onCheckedChange={(val) => handleToggleHomeSection(item.key, val)}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[24px] border border-purple-200 bg-[#faf7fc] p-4 sm:p-5">
              <div className="text-xs text-zinc-600">
                Documento destino en Firestore: <code className="font-mono font-bold text-[#8e22bb]">settings/home</code>.{' '}
                Actualmente tienes <strong>{bundleCount} paquetes configurables</strong> activos en inventario.
              </div>
              <Button
                type="submit"
                disabled={isSavingHome}
                className="min-h-[44px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2 px-6"
              >
                <SaveIcon className="size-4" />
                {isSavingHome ? 'Guardando portada...' : 'Guardar Configuración de Portada'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

export default AdminInventory;
