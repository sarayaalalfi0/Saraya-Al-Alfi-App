/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, CheckCircle2, RefreshCw, ShoppingBag, 
  Tag, Folder, AlertCircle, X, ChevronRight, Clock, Star, Flame, Leaf, Eye
} from 'lucide-react';
import { MenuItem, Category, Offer, Order, Language } from '../types';
import { 
  getMenuItems, saveMenuItem, deleteMenuItem,
  getCategories, saveCategory, deleteCategory,
  getOffers, saveOffer, deleteOffer,
  listenToAllOrders, updateOrderStatus 
} from '../lib/firebase';

interface AdminDashboardProps {
  language: Language;
  onClose: () => void;
}

export default function AdminDashboard({ language, onClose }: AdminDashboardProps) {
  const isRtl = language === 'ar';
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'categories' | 'offers'>('orders');
  
  // Lists
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  
  // Form states (modals)
  const [showItemModal, setShowItemModal] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<MenuItem> | null>(null);
  
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Partial<Category> | null>(null);
  
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [currentOffer, setCurrentOffer] = useState<Partial<Offer> | null>(null);

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Load static or dynamic data
  useEffect(() => {
    // 1. Listen to orders in real time
    const unsubscribeOrders = listenToAllOrders((allOrders) => {
      setOrders(allOrders);
    });

    // 2. Load other dynamic lists
    loadAllData();

    return () => {
      unsubscribeOrders();
    };
  }, []);

  const loadAllData = async () => {
    try {
      const [items, cats, offs] = await Promise.all([
        getMenuItems(),
        getCategories(),
        getOffers()
      ]);
      setMenuItems(items);
      setCategories(cats);
      setOffers(offs);
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  };

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 3000);
  };

  // Status updates
  const handleOrderStatusChange = async (orderId: string, status: Order['status']) => {
    try {
      await updateOrderStatus(orderId, status);
      showStatus('success', isRtl ? 'تم تحديث حالة الطلب بنجاح' : 'Order status updated successfully');
    } catch (err) {
      showStatus('error', isRtl ? 'فشل تحديث حالة الطلب' : 'Failed to update order status');
    }
  };

  // MENU ITEM CRUD
  const handleOpenItemModal = (item?: MenuItem) => {
    if (item) {
      setCurrentItem({ ...item });
    } else {
      setCurrentItem({
        id: 'item_' + Date.now(),
        nameAr: '',
        nameEn: '',
        descriptionAr: '',
        descriptionEn: '',
        price: 0,
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
        category: categories[0]?.id || 'grills',
        rating: 4.8,
        prepTime: 15,
        calories: 350,
        isPopular: false,
        isSpicy: false,
        isVegetarian: false
      });
    }
    setShowItemModal(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem) return;
    
    setLoading(true);
    try {
      await saveMenuItem(currentItem as MenuItem);
      await loadAllData();
      setShowItemModal(false);
      showStatus('success', isRtl ? 'تم حفظ الوجبة بنجاح' : 'Menu item saved successfully');
    } catch (err) {
      showStatus('error', isRtl ? 'خطأ أثناء حفظ الوجبة' : 'Error saving menu item');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm(isRtl ? 'هل أنت متأكد من حذف هذه الوجبة؟' : 'Are you sure you want to delete this item?')) return;
    try {
      await deleteMenuItem(id);
      await loadAllData();
      showStatus('success', isRtl ? 'تم حذف الوجبة بنجاح' : 'Menu item deleted successfully');
    } catch (err) {
      showStatus('error', isRtl ? 'فشل في حذف الوجبة' : 'Failed to delete menu item');
    }
  };

  // CATEGORY CRUD
  const handleOpenCategoryModal = (cat?: Category) => {
    if (cat) {
      setCurrentCategory({ ...cat });
    } else {
      setCurrentCategory({
        id: 'cat_' + Date.now(),
        nameAr: '',
        nameEn: ''
      });
    }
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCategory) return;
    
    setLoading(true);
    try {
      await saveCategory(currentCategory as Category);
      await loadAllData();
      setShowCategoryModal(false);
      showStatus('success', isRtl ? 'تم حفظ التصنيف بنجاح' : 'Category saved successfully');
    } catch (err) {
      showStatus('error', isRtl ? 'خطأ أثناء حفظ التصنيف' : 'Error saving category');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm(isRtl ? 'هل أنت متأكد من حذف هذا التصنيف؟' : 'Are you sure you want to delete this category?')) return;
    try {
      await deleteCategory(id);
      await loadAllData();
      showStatus('success', isRtl ? 'تم حذف التصنيف بنجاح' : 'Category deleted successfully');
    } catch (err) {
      showStatus('error', isRtl ? 'فشل في حذف التصنيف' : 'Failed to delete category');
    }
  };

  // OFFER CRUD
  const handleOpenOfferModal = (offer?: Offer) => {
    if (offer) {
      setCurrentOffer({ ...offer });
    } else {
      setCurrentOffer({
        id: 'offer_' + Date.now(),
        titleAr: '',
        titleEn: '',
        descriptionAr: '',
        descriptionEn: '',
        code: '',
        discountPercent: 10,
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80'
      });
    }
    setShowOfferModal(true);
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOffer) return;
    
    setLoading(true);
    try {
      await saveOffer(currentOffer as Offer);
      await loadAllData();
      setShowOfferModal(false);
      showStatus('success', isRtl ? 'تم حفظ العرض بنجاح' : 'Offer saved successfully');
    } catch (err) {
      showStatus('error', isRtl ? 'خطأ أثناء حفظ العرض' : 'Error saving offer');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOffer = async (id: string) => {
    if (!confirm(isRtl ? 'هل أنت متأكد من حذف هذا العرض؟' : 'Are you sure you want to delete this offer?')) return;
    try {
      await deleteOffer(id);
      await loadAllData();
      showStatus('success', isRtl ? 'تم حذف العرض بنجاح' : 'Offer deleted successfully');
    } catch (err) {
      showStatus('error', isRtl ? 'فشل في حذف العرض' : 'Failed to delete offer');
    }
  };

  // Simple translations inside dashboard
  const text = {
    titleAr: 'لوحة تحكم إدارة سرايا الألفي',
    titleEn: 'Saraya Al Alfi Management Dashboard',
    ordersAr: 'الطلبات المباشرة',
    ordersEn: 'Live Orders',
    menuAr: 'قائمة الطعام',
    menuEn: 'Food Menu',
    categoriesAr: 'التصنيفات',
    categoriesEn: 'Categories',
    offersAr: 'العروض الترويجية',
    offersEn: 'Promo Offers',
    noOrdersAr: 'لا توجد طلبات جديدة حالياً',
    noOrdersEn: 'No new orders right now',
    saveAr: 'حفظ التغييرات',
    saveEn: 'Save Changes',
    cancelAr: 'إلغاء',
    cancelEn: 'Cancel',
    newItemAr: 'إضافة وجبة جديدة',
    newItemEn: 'Add New Item',
    newCategoryAr: 'إضافة تصنيف جديد',
    newCategoryEn: 'Add New Category',
    newOfferAr: 'إضافة عرض ترويجي',
    newOfferEn: 'Add New Offer'
  };

  return (
    <div className="flex-1 flex flex-col bg-neutral-100 dark:bg-neutral-950 overflow-hidden h-full">
      {/* Dashboard Top Header */}
      <div className="px-6 py-4 bg-emerald-900 text-white flex items-center justify-between shrink-0 shadow-md">
        <div>
          <h1 className="text-sm font-black tracking-wide">
            {isRtl ? text.titleAr : text.titleEn}
          </h1>
          <p className="text-[10px] text-emerald-300 font-bold mt-0.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {isRtl ? 'متصل بقاعدة البيانات الحية' : 'Connected to Live Firestore Database'}
          </p>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-white/10 rounded-full transition-all text-emerald-200 hover:text-white"
          id="close_dashboard_btn"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'orders' 
              ? 'border-emerald-800 text-emerald-800 dark:text-emerald-400 dark:border-emerald-400 font-black bg-emerald-50/20' 
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
          id="tab_orders"
        >
          <ShoppingBag size={14} />
          <span>{isRtl ? text.ordersAr : text.ordersEn}</span>
          {orders.filter(o => o.status === 'placed').length > 0 && (
            <span className="bg-rose-500 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center animate-bounce">
              {orders.filter(o => o.status === 'placed').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('menu')}
          className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'menu' 
              ? 'border-emerald-800 text-emerald-800 dark:text-emerald-400 dark:border-emerald-400 font-black bg-emerald-50/20' 
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
          id="tab_menu"
        >
          <Star size={14} />
          <span>{isRtl ? text.menuAr : text.menuEn}</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'categories' 
              ? 'border-emerald-800 text-emerald-800 dark:text-emerald-400 dark:border-emerald-400 font-black bg-emerald-50/20' 
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
          id="tab_categories"
        >
          <Folder size={14} />
          <span>{isRtl ? text.categoriesAr : text.categoriesEn}</span>
        </button>

        <button
          onClick={() => setActiveTab('offers')}
          className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'offers' 
              ? 'border-emerald-800 text-emerald-800 dark:text-emerald-400 dark:border-emerald-400 font-black bg-emerald-50/20' 
              : 'border-transparent text-neutral-500 hover:text-neutral-800'
          }`}
          id="tab_offers"
        >
          <Tag size={14} />
          <span>{isRtl ? text.offersAr : text.offersEn}</span>
        </button>
      </div>

      {/* Floating Status Message */}
      {statusMsg && (
        <div className={`mx-6 mt-4 p-3 rounded-xl flex items-center gap-2 text-xs font-bold shadow-md animate-bounce shrink-0 ${
          statusMsg.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
        }`}>
          <CheckCircle2 size={16} />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Main Container Scrollable Panel */}
      <div className="flex-1 overflow-y-auto p-5">
        
        {/* ======================= ORDERS TAB ======================= */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black text-neutral-450 dark:text-neutral-400 uppercase tracking-wider">
                {isRtl ? 'إدارة طلبات العملاء المباشرة' : 'Manage Customer Live Orders'}
              </h2>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                {orders.length} {isRtl ? 'طلب إجمالي' : 'Total Orders'}
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800">
                <ShoppingBag className="mx-auto text-neutral-300 dark:text-neutral-700 mb-2" size={32} />
                <p className="text-xs font-bold text-neutral-400 dark:text-neutral-500">
                  {isRtl ? text.noOrdersAr : text.noOrdersEn}
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {orders.map((order) => (
                  <div 
                    key={order.id}
                    className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm p-4 space-y-3"
                    id={`order_card_${order.id}`}
                  >
                    {/* Header line */}
                    <div className="flex justify-between items-start border-b border-neutral-100 dark:border-neutral-800 pb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-neutral-900 dark:text-white font-mono">
                            #{order.id}
                          </span>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                            order.status === 'placed' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' :
                            order.status === 'preparing' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400' :
                            order.status === 'delivering' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400' :
                            'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                          }`}>
                            {order.status === 'placed' ? (isRtl ? 'انتظار الموافقة' : 'Pending') :
                             order.status === 'preparing' ? (isRtl ? 'جاري التحضير' : 'Preparing') :
                             order.status === 'delivering' ? (isRtl ? 'خارج للتوصيل' : 'Out for Delivery') :
                             (isRtl ? 'تم التوصيل' : 'Delivered')}
                          </span>
                        </div>
                        <p className="text-[10px] text-neutral-400 mt-1">
                          {order.timestamp}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-emerald-800 dark:text-emerald-400">
                          {order.total.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
                        </p>
                        <p className="text-[9px] text-neutral-500 font-bold">
                          {order.paymentMethod === 'cod' ? (isRtl ? 'كاش عند الاستلام' : 'Cash') : (isRtl ? 'بطاقة مسبقة' : 'Paid Card')}
                        </p>
                      </div>
                    </div>

                    {/* Order items listing */}
                    <div className="space-y-1.5 py-1">
                      {order.items.map((cartItem, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-neutral-700 dark:text-neutral-300">
                          <span className="font-bold flex items-center gap-1.5">
                            <span className="text-[10px] bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-1.5 py-0.2 rounded font-mono">
                              {cartItem.quantity}x
                            </span>
                            {isRtl ? cartItem.menuItem.nameAr : cartItem.menuItem.nameEn}
                          </span>
                          <span className="font-mono text-neutral-500">
                            {(cartItem.menuItem.price * cartItem.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Customer Info Address */}
                    <div className="bg-neutral-50 dark:bg-neutral-950/50 p-2.5 rounded-xl border border-neutral-100 dark:border-neutral-850 space-y-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                      <p className="font-bold text-neutral-700 dark:text-neutral-300">
                        📍 {order.address}
                      </p>
                    </div>

                    {/* Action buttons to update statuses */}
                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-2">
                      <span className="text-[9px] font-black text-neutral-400 dark:text-neutral-500 uppercase">
                        {isRtl ? 'تعديل الحالة:' : 'Change Status:'}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        <button
                          onClick={() => handleOrderStatusChange(order.id, 'placed')}
                          className={`text-[9px] font-bold px-2 py-1 rounded-lg transition-all ${
                            order.status === 'placed' ? 'bg-amber-600 text-white shadow' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                          }`}
                        >
                          {isRtl ? 'انتظار' : 'Pending'}
                        </button>
                        <button
                          onClick={() => handleOrderStatusChange(order.id, 'preparing')}
                          className={`text-[9px] font-bold px-2 py-1 rounded-lg transition-all ${
                            order.status === 'preparing' ? 'bg-blue-600 text-white shadow' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                          }`}
                        >
                          {isRtl ? 'تحضير' : 'Preparing'}
                        </button>
                        <button
                          onClick={() => handleOrderStatusChange(order.id, 'delivering')}
                          className={`text-[9px] font-bold px-2 py-1 rounded-lg transition-all ${
                            order.status === 'delivering' ? 'bg-indigo-600 text-white shadow' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                          }`}
                        >
                          {isRtl ? 'توصيل' : 'Delivery'}
                        </button>
                        <button
                          onClick={() => handleOrderStatusChange(order.id, 'delivered')}
                          className={`text-[9px] font-bold px-2 py-1 rounded-lg transition-all ${
                            order.status === 'delivered' ? 'bg-emerald-600 text-white shadow' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200'
                          }`}
                        >
                          {isRtl ? 'اكتمل' : 'Delivered'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================= MENU ITEMS TAB ======================= */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black text-neutral-450 dark:text-neutral-400 uppercase tracking-wider">
                {isRtl ? 'تعديل قائمة الوجبات' : 'Edit Menu Items'}
              </h2>
              <button 
                onClick={() => handleOpenItemModal()}
                className="bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 text-white text-[10px] font-black px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all active:scale-95"
                id="add_new_item_btn"
              >
                <Plus size={12} />
                <span>{isRtl ? text.newItemAr : text.newItemEn}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {menuItems.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm p-3.5 flex gap-3.5"
                  id={`admin_item_card_${item.id}`}
                >
                  <img 
                    src={item.image} 
                    alt={item.nameAr}
                    className="w-16 h-16 rounded-xl object-cover border border-neutral-100 dark:border-neutral-800 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h3 className="text-xs font-black text-neutral-900 dark:text-white truncate">
                        {isRtl ? item.nameAr : item.nameEn}
                      </h3>
                      <p className="text-[10px] text-neutral-400 line-clamp-1 mt-0.5">
                        {isRtl ? item.descriptionAr : item.descriptionEn}
                      </p>
                      <p className="text-xs font-bold text-emerald-800 dark:text-emerald-400 mt-1 font-mono">
                        {item.price.toFixed(2)} {isRtl ? 'ر.س' : 'SAR'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-neutral-50 dark:border-neutral-850 pt-2 mt-2">
                      <span className="text-[9px] bg-neutral-100 dark:bg-neutral-800 text-neutral-500 font-mono font-bold px-2 py-0.5 rounded-full">
                        {item.category}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleOpenItemModal(item)}
                          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-850 rounded-lg text-blue-600 transition-all"
                          title="Edit"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-850 rounded-lg text-rose-500 transition-all"
                          title="Delete"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================= CATEGORIES TAB ======================= */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black text-neutral-450 dark:text-neutral-400 uppercase tracking-wider">
                {isRtl ? 'إدارة تصنيفات الوجبات' : 'Manage Menu Categories'}
              </h2>
              <button 
                onClick={() => handleOpenCategoryModal()}
                className="bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 text-white text-[10px] font-black px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all active:scale-95"
                id="add_new_category_btn"
              >
                <Plus size={12} />
                <span>{isRtl ? text.newCategoryAr : text.newCategoryEn}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {categories.map((cat) => (
                <div 
                  key={cat.id}
                  className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-3 flex justify-between items-center"
                  id={`admin_category_card_${cat.id}`}
                >
                  <div>
                    <h3 className="text-xs font-black text-neutral-900 dark:text-white">
                      {isRtl ? cat.nameAr : cat.nameEn}
                    </h3>
                    <p className="text-[9px] text-neutral-400 font-mono">
                      ID: {cat.id}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleOpenCategoryModal(cat)}
                      className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-blue-600 transition-all"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-rose-500 transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================= OFFERS TAB ======================= */}
        {activeTab === 'offers' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black text-neutral-450 dark:text-neutral-400 uppercase tracking-wider">
                {isRtl ? 'العروض والكوبونات الترويجية' : 'Manage Offers & Coupons'}
              </h2>
              <button 
                onClick={() => handleOpenOfferModal()}
                className="bg-emerald-800 dark:bg-emerald-600 hover:bg-emerald-900 text-white text-[10px] font-black px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all active:scale-95"
                id="add_new_offer_btn"
              >
                <Plus size={12} />
                <span>{isRtl ? text.newOfferAr : text.newOfferEn}</span>
              </button>
            </div>

            <div className="space-y-3.5">
              {offers.map((offer) => (
                <div 
                  key={offer.id}
                  className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-800 p-3.5 flex gap-4"
                  id={`admin_offer_card_${offer.id}`}
                >
                  <img 
                    src={offer.image} 
                    alt={offer.titleAr}
                    className="w-20 h-14 rounded-xl object-cover border border-neutral-100 dark:border-neutral-800 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 flex justify-between items-start">
                    <div>
                      <h3 className="text-xs font-black text-neutral-900 dark:text-white">
                        {isRtl ? offer.titleAr : offer.titleEn}
                      </h3>
                      <p className="text-[10px] text-neutral-400 mt-1">
                        {isRtl ? offer.descriptionAr : offer.descriptionEn}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] font-black bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 px-2.5 py-0.5 rounded-full font-mono">
                          {offer.discountPercent}% OFF
                        </span>
                        <span className="text-[10px] font-black border border-dashed border-emerald-800 dark:border-emerald-600 text-emerald-800 dark:text-emerald-400 px-2 py-0.5 rounded font-mono">
                          {offer.code}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleOpenOfferModal(offer)}
                        className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-blue-600 transition-all"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={() => handleDeleteOffer(offer.id)}
                        className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-rose-500 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 1. MENU ITEM FORM MODAL */}
      {/* ======================================================== */}
      {showItemModal && currentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-neutral-900 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-neutral-150 dark:border-neutral-800 max-h-[90vh] flex flex-col animate-scaleIn">
            <div className="px-5 py-4 bg-neutral-50 dark:bg-neutral-850 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center shrink-0">
              <h3 className="text-xs font-black text-neutral-800 dark:text-white">
                {isRtl ? 'تفاصيل الوجبة' : 'Meal Details'}
              </h3>
              <button onClick={() => setShowItemModal(false)} className="text-neutral-400 hover:text-neutral-600">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSaveItem} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الاسم (عربي)' : 'Name (AR)'}</label>
                  <input
                    type="text"
                    required
                    value={currentItem.nameAr || ''}
                    onChange={(e) => setCurrentItem({ ...currentItem, nameAr: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الاسم (إنجليزي)' : 'Name (EN)'}</label>
                  <input
                    type="text"
                    required
                    value={currentItem.nameEn || ''}
                    onChange={(e) => setCurrentItem({ ...currentItem, nameEn: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الوصف (عربي)' : 'Description (AR)'}</label>
                <textarea
                  required
                  rows={2}
                  value={currentItem.descriptionAr || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem, descriptionAr: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الوصف (إنجليزي)' : 'Description (EN)'}</label>
                <textarea
                  required
                  rows={2}
                  value={currentItem.descriptionEn || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem, descriptionEn: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'السعر' : 'Price'}</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={currentItem.price || 0}
                    onChange={(e) => setCurrentItem({ ...currentItem, price: parseFloat(e.target.value) || 0 })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'دقائق التحضير' : 'Prep Time'}</label>
                  <input
                    type="number"
                    required
                    value={currentItem.prepTime || 15}
                    onChange={(e) => setCurrentItem({ ...currentItem, prepTime: parseInt(e.target.value) || 15 })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'السعرات' : 'Calories'}</label>
                  <input
                    type="number"
                    value={currentItem.calories || 0}
                    onChange={(e) => setCurrentItem({ ...currentItem, calories: parseInt(e.target.value) || 0 })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'التصنيف' : 'Category'}</label>
                  <select
                    value={currentItem.category || ''}
                    onChange={(e) => setCurrentItem({ ...currentItem, category: e.target.value })}
                    className="w-full text-xs p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{isRtl ? c.nameAr : c.nameEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'صورة المنتج (رابط)' : 'Product Image URL'}</label>
                  <input
                    type="text"
                    required
                    value={currentItem.image || ''}
                    onChange={(e) => setCurrentItem({ ...currentItem, image: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 font-mono text-[10px]"
                  />
                </div>
              </div>

              {/* Boolean Badges (Vegetarian, Spicy, Popular) */}
              <div className="flex gap-4 pt-2">
                <label className="flex items-center gap-2 text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  <input
                    type="checkbox"
                    checked={currentItem.isPopular || false}
                    onChange={(e) => setCurrentItem({ ...currentItem, isPopular: e.target.checked })}
                    className="rounded text-emerald-800"
                  />
                  <span>{isRtl ? 'مميز 🔥' : 'Popular'}</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  <input
                    type="checkbox"
                    checked={currentItem.isSpicy || false}
                    onChange={(e) => setCurrentItem({ ...currentItem, isSpicy: e.target.checked })}
                    className="rounded text-rose-500"
                  />
                  <span>{isRtl ? 'حار 🌶️' : 'Spicy'}</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  <input
                    type="checkbox"
                    checked={currentItem.isVegetarian || false}
                    onChange={(e) => setCurrentItem({ ...currentItem, isVegetarian: e.target.checked })}
                    className="rounded text-emerald-600"
                  />
                  <span>{isRtl ? 'نباتي 🍃' : 'Vegetarian'}</span>
                </label>
              </div>

              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="flex-1 py-3 text-xs font-black rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                >
                  {isRtl ? text.cancelAr : text.cancelEn}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 text-xs font-black rounded-xl bg-emerald-800 text-white hover:bg-emerald-900 flex justify-center items-center gap-1.5"
                >
                  {loading && <RefreshCw size={12} className="animate-spin" />}
                  <span>{isRtl ? text.saveAr : text.saveEn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. CATEGORY FORM MODAL */}
      {/* ======================================================== */}
      {showCategoryModal && currentCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white dark:bg-neutral-900 w-full max-w-xs rounded-3xl overflow-hidden shadow-2xl border border-neutral-150 dark:border-neutral-800 animate-scaleIn">
            <div className="px-5 py-4 bg-neutral-50 dark:bg-neutral-850 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center shrink-0">
              <h3 className="text-xs font-black text-neutral-800 dark:text-white">
                {isRtl ? 'تفاصيل التصنيف' : 'Category Details'}
              </h3>
              <button onClick={() => setShowCategoryModal(false)} className="text-neutral-400 hover:text-neutral-600">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSaveCategory} className="p-5 space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">ID (Slug/Unique Key)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. burgers"
                  value={currentCategory.id || ''}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, id: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850 font-mono"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الاسم (عربي)' : 'Name (AR)'}</label>
                <input
                  type="text"
                  required
                  value={currentCategory.nameAr || ''}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, nameAr: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الاسم (إنجليزي)' : 'Name (EN)'}</label>
                <input
                  type="text"
                  required
                  value={currentCategory.nameEn || ''}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, nameEn: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                />
              </div>

              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="flex-1 py-3 text-xs font-black rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                >
                  {isRtl ? text.cancelAr : text.cancelEn}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 text-xs font-black rounded-xl bg-emerald-800 text-white hover:bg-emerald-900 flex justify-center items-center gap-1.5"
                >
                  {loading && <RefreshCw size={12} className="animate-spin" />}
                  <span>{isRtl ? text.saveAr : text.saveEn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. OFFER FORM MODAL */}
      {/* ======================================================== */}
      {showOfferModal && currentOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white dark:bg-neutral-900 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-neutral-150 dark:border-neutral-800 animate-scaleIn max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 bg-neutral-50 dark:bg-neutral-850 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center shrink-0">
              <h3 className="text-xs font-black text-neutral-800 dark:text-white">
                {isRtl ? 'تفاصيل العرض الترويجي' : 'Offer Details'}
              </h3>
              <button onClick={() => setShowOfferModal(false)} className="text-neutral-400 hover:text-neutral-600">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSaveOffer} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'العنوان (عربي)' : 'Title (AR)'}</label>
                  <input
                    type="text"
                    required
                    value={currentOffer.titleAr || ''}
                    onChange={(e) => setCurrentOffer({ ...currentOffer, titleAr: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label>
                  <input
                    type="text"
                    required
                    value={currentOffer.titleEn || ''}
                    onChange={(e) => setCurrentOffer({ ...currentOffer, titleEn: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الوصف (عربي)' : 'Description (AR)'}</label>
                <textarea
                  required
                  rows={2}
                  value={currentOffer.descriptionAr || ''}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, descriptionAr: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'الوصف (إنجليزي)' : 'Description (EN)'}</label>
                <textarea
                  required
                  rows={2}
                  value={currentOffer.descriptionEn || ''}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, descriptionEn: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'كود الخصم (Promo Code)' : 'Promo Code'}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DISCO20"
                    value={currentOffer.code || ''}
                    onChange={(e) => setCurrentOffer({ ...currentOffer, code: e.target.value.toUpperCase() })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-850 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'نسبة الخصم (%)' : 'Discount Percent (%)'}</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={100}
                    value={currentOffer.discountPercent || 10}
                    onChange={(e) => setCurrentOffer({ ...currentOffer, discountPercent: parseInt(e.target.value) || 10 })}
                    className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-500 mb-1">{isRtl ? 'رابط الصورة' : 'Image URL'}</label>
                <input
                  type="text"
                  required
                  value={currentOffer.image || ''}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, image: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 font-mono text-[10px]"
                />
              </div>

              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowOfferModal(false)}
                  className="flex-1 py-3 text-xs font-black rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                >
                  {isRtl ? text.cancelAr : text.cancelEn}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 text-xs font-black rounded-xl bg-emerald-800 text-white hover:bg-emerald-900 flex justify-center items-center gap-1.5"
                >
                  {loading && <RefreshCw size={12} className="animate-spin" />}
                  <span>{isRtl ? text.saveAr : text.saveEn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
