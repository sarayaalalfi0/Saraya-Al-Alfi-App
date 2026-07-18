/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useTransition, MouseEvent } from 'react';
import {
  Search,
  Filter,
  Bell,
  ChevronRight,
  Info,
  MapPin,
  Phone,
  Clock,
  Check,
  Star,
  Award,
  Flame,
  Leaf,
  Menu,
  Heart,
  ShoppingBag,
  User,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Data & Types
import { Language, Theme, UserProfile, CartItem, Order, Notification, MenuItem } from './types';
import { TRANSLATIONS, MENU_ITEMS, OFFERS, CATEGORIES } from './data';

// Firebase Services & Admin
import { 
  seedDatabaseIfEmpty, getMenuItems, getCategories, getOffers, placeOrder, listenToActiveOrder, auth 
} from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import AdminDashboard from './components/AdminDashboard';

// Components
import DeviceSimulator from './components/DeviceSimulator';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductDetails from './components/ProductDetails';
import CartSheet from './components/CartSheet';
import CheckoutView from './components/CheckoutView';
import OrderTrackingView from './components/OrderTrackingView';
import UserProfileView from './components/UserProfileView';
import FavoritesView from './components/FavoritesView';
import NotificationCenter from './components/NotificationCenter';

export default function App() {
  const [isPending, startTransition] = useTransition();

  // Dynamic Lists with static fallbacks
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [categories, setCategories] = useState<any[]>(CATEGORIES);
  const [offers, setOffers] = useState<any[]>(OFFERS);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  // Load and subscribe on mount
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (usr) => {
      setFirebaseUser(usr);
    });

    seedDatabaseIfEmpty().then(async () => {
      try {
        const [fetchedItems, fetchedCats, fetchedOffers] = await Promise.all([
          getMenuItems(),
          getCategories(),
          getOffers()
        ]);
        if (fetchedItems.length > 0) setMenuItems(fetchedItems);
        if (fetchedCats.length > 0) {
          const allCat = { id: 'all', nameAr: 'الكل', nameEn: 'All' };
          setCategories([allCat, ...fetchedCats]);
        }
        if (fetchedOffers.length > 0) setOffers(fetchedOffers);
      } catch (err) {
        console.error("Failed to load firestore data, using static fallbacks:", err);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Re-fetch lists whenever the admin panel closes to ensure the customer sees updates/deletions immediately
  useEffect(() => {
    if (!isAdminOpen) {
      Promise.all([getMenuItems(), getCategories(), getOffers()]).then(([items, cats, offs]) => {
        if (items.length > 0) setMenuItems(items);
        if (cats.length > 0) {
          const allCat = { id: 'all', nameAr: 'الكل', nameEn: 'All' };
          setCategories([allCat, ...cats]);
        }
        if (offs.length > 0) setOffers(offs);
      }).catch(err => console.error(err));
    }
  }, [isAdminOpen]);

  // 1. Language & Direction Orchestration
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('saraya_lang');
    return (saved as Language) || 'ar';
  });

  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  // Set direction on the document element
  useEffect(() => {
    document.dir = isRtl ? 'rtl' : 'ltr';
    localStorage.setItem('saraya_lang', language);
  }, [language, isRtl]);

  // 2. Theme Configuration
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('saraya_theme');
    return (saved as Theme) || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('saraya_theme', theme);
  }, [theme]);

  // 3. User Profile State
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('saraya_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return {
      name: isRtl ? 'أحمد الألفي' : 'Ahmed Al Alfi',
      phone: '0501102200',
      email: 'ahmed@alfi.com',
      address: isRtl ? 'حي الملقا، شارع أنس بن مالك' : 'Anas Ibn Malik St, Al Malqa',
      city: isRtl ? 'الرياض' : 'Riyadh'
    };
  });

  useEffect(() => {
    localStorage.setItem('saraya_user', JSON.stringify(user));
  }, [user]);

  // 4. Splash Screen State
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      startTransition(() => {
        setShowSplash(false);
      });
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  // 5. Active Screen Tab Orchestration
  const [activeTab, setActiveTab] = useState<string>('home');
  // Navigation history stack for Android Back Button simulation
  const [navigationHistory, setNavigationHistory] = useState<string[]>(['home']);

  const navigateTo = (tab: string) => {
    startTransition(() => {
      setNavigationHistory((prev) => [...prev, tab]);
      setActiveTab(tab);
    });
  };

  const handleAndroidBack = () => {
    if (navigationHistory.length > 1) {
      const updatedHistory = [...navigationHistory];
      updatedHistory.pop(); // Remove current
      const previousTab = updatedHistory[updatedHistory.length - 1];
      startTransition(() => {
        setNavigationHistory(updatedHistory);
        setActiveTab(previousTab);
      });
    } else if (activeTab !== 'home') {
      startTransition(() => {
        setNavigationHistory(['home']);
        setActiveTab('home');
      });
    }
  };

  const handleAndroidHome = () => {
    startTransition(() => {
      setNavigationHistory(['home']);
      setActiveTab('home');
    });
  };

  // 6. Food Menu - Search & Category Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [filterVegOnly, setFilterVegOnly] = useState(false);
  const [filterSpicyOnly, setFilterSpicyOnly] = useState(false);
  const [filterPopularOnly, setFilterPopularOnly] = useState(false);

  // 7. Product Customizer Sheet State
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);

  // 8. Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('saraya_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('saraya_cart', JSON.stringify(cart));
  }, [cart]);

  const handleAddToCart = (newItem: CartItem) => {
    // Check if the exact item with same customizations already exists
    const existingIndex = cart.findIndex(
      (item) =>
        item.menuItem.id === newItem.menuItem.id &&
        item.customizations.spiciness === newItem.customizations.spiciness &&
        JSON.stringify(item.customizations.extras) === JSON.stringify(newItem.customizations.extras)
    );

    if (existingIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += newItem.quantity;
      setCart(updatedCart);
    } else {
      setCart([...cart, newItem]);
    }

    // Trigger local push notification toast
    triggerPushOverlay(
      isRtl ? 'تمت الإضافة للسلة 🛒' : 'Added to Cart 🛒',
      isRtl
        ? `تمت إضافة ${newItem.menuItem.nameAr} إلى سلتك بنجاح.`
        : `Added ${newItem.menuItem.nameEn} to your cart.`,
      'order'
    );
  };

  const handleUpdateCartQty = (index: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(index);
    } else {
      const updatedCart = [...cart];
      updatedCart[index].quantity = newQty;
      setCart(updatedCart);
    }
  };

  const handleRemoveCartItem = (index: number) => {
    const item = cart[index];
    const updatedCart = cart.filter((_, i) => i !== index);
    setCart(updatedCart);

    triggerPushOverlay(
      isRtl ? 'تمت إزالة وجبة 🗑️' : 'Meal Removed 🗑️',
      isRtl
        ? `تمت إزالة ${item.menuItem.nameAr} من سلة المشتريات.`
        : `Removed ${item.menuItem.nameEn} from your cart.`,
      'system'
    );
  };

  // 9. Promo Voucher State
  const [appliedPromo, setAppliedPromo] = useState(() => {
    return localStorage.getItem('saraya_promo') || '';
  });

  const handleApplyPromo = (code: string) => {
    setAppliedPromo(code);
    localStorage.setItem('saraya_promo', code);
  };

  const handleClearPromo = () => {
    setAppliedPromo('');
    localStorage.removeItem('saraya_promo');
  };

  // 10. Favorites State (array of MenuItem IDs)
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('saraya_favs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return ['g1', 's1', 'd1']; // Initial favorites pre-loaded
  });

  useEffect(() => {
    localStorage.setItem('saraya_favs', JSON.stringify(favorites));
  }, [favorites]);

  const handleFavoriteToggle = (itemId: string, e: MouseEvent) => {
    e.stopPropagation(); // Prevent product details from opening
    const isFav = favorites.includes(itemId);
    const item = menuItems.find((m) => m.id === itemId);
    const itemName = item ? (isRtl ? item.nameAr : item.nameEn) : '';

    if (isFav) {
      setFavorites(favorites.filter((id) => id !== itemId));
      triggerPushOverlay(
        isRtl ? 'أزيلت من المفضلة 💔' : 'Removed from Favorites 💔',
        isRtl
          ? `تمت إزالة ${itemName} من قائمتك المفضلة.`
          : `Removed ${itemName} from your favorites list.`,
        'system'
      );
    } else {
      setFavorites([...favorites, itemId]);
      triggerPushOverlay(
        isRtl ? 'أضيفت للمفضلة ❤️' : 'Added to Favorites ❤️',
        isRtl
          ? `تم حفظ ${itemName} في قائمتك المفضلة للوصول السريع.`
          : `Saved ${itemName} to your favorites list.`,
        'system'
      );
    }
  };

  // 11. Notifications Logs State
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('saraya_notifs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return [
      {
        id: 'n1',
        titleAr: 'عروض الجمعة العائلية 🍗',
        titleEn: 'Friday Family Feast 🍗',
        bodyAr: 'احصل على طبق حمص بيروتي مجاني عند طلب أي صينية مشويات عائلية اليوم!',
        bodyEn: 'Get a free Hummus Beiruti plate when you order any Family Mixed Grill plate today!',
        timestamp: '11:00 AM',
        isRead: false,
        type: 'promo'
      },
      {
        id: 'n2',
        titleAr: 'كود خصم خاص بانتظارك 🎁',
        titleEn: 'Your Special Coupon Code 🎁',
        bodyAr: 'استخدم الكود ALFI20 لخصم 20% على طلبك القادم من سرايا الألفي.',
        bodyEn: 'Use coupon code ALFI20 to save 20% on your next luxury Arabic feast.',
        timestamp: 'Yesterday',
        isRead: true,
        type: 'promo'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('saraya_notifs', JSON.stringify(notifications));
  }, [notifications]);

  const handleMarkNotifRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllNotifsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  const handleClearAllNotifs = () => {
    setNotifications([]);
  };

  // 12. Active Order History State (used in tracking view)
  const [activeOrder, setActiveOrder] = useState<Order | null>(() => {
    const saved = localStorage.getItem('saraya_active_order');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return null;
  });

  useEffect(() => {
    if (activeOrder) {
      localStorage.setItem('saraya_active_order', JSON.stringify(activeOrder));
    } else {
      localStorage.removeItem('saraya_active_order');
    }
  }, [activeOrder]);

  // Real-time observer for the active customer order
  useEffect(() => {
    if (!activeOrder?.id) return;

    const unsubscribe = listenToActiveOrder(activeOrder.id, (updatedOrder) => {
      if (updatedOrder && updatedOrder.status !== activeOrder.status) {
        let notifTitleAr = '';
        let notifTitleEn = '';
        let notifBodyAr = '';
        let notifBodyEn = '';

        if (updatedOrder.status === 'preparing') {
          notifTitleAr = `جاري تحضير طلبك #${updatedOrder.id} 👨‍🍳`;
          notifTitleEn = `Preparing Order #${updatedOrder.id} 👨‍🍳`;
          notifBodyAr = 'يقوم الطهاة الآن بتحضير وجبتك اللذيذة بحب وعناية.';
          notifBodyEn = 'Our chefs are now preparing your delicious meal with care.';
        } else if (updatedOrder.status === 'delivering') {
          notifTitleAr = `طلبك في الطريق إليك 🛵`;
          notifTitleEn = `Order on the Way! 🛵`;
          notifBodyAr = 'انطلق مندوب التوصيل الآن وسيكون عندك خلال دقائق معدودة.';
          notifBodyEn = 'The delivery partner is on the way and will arrive shortly.';
        } else if (updatedOrder.status === 'delivered') {
          notifTitleAr = `تم توصيل الطلب بنجاح! 🎉`;
          notifTitleEn = `Delivered Successfully! 🎉`;
          notifBodyAr = 'بالهناء والشفاء! نتمنى أن تكون وجبتك لذيذة.';
          notifBodyEn = 'Enjoy your meal! We hope you loved your dining experience.';
        }

        if (notifTitleAr) {
          const newNotif: Notification = {
            id: `n-${Date.now()}`,
            titleAr: notifTitleAr,
            titleEn: notifTitleEn,
            bodyAr: notifBodyAr,
            bodyEn: notifBodyEn,
            timestamp: 'Just now',
            isRead: false,
            type: 'order'
          };
          setNotifications((prev) => [newNotif, ...prev]);
          triggerPushOverlay(
            language === 'ar' ? notifTitleAr : notifTitleEn,
            language === 'ar' ? notifBodyAr : notifBodyEn,
            'order'
          );
        }
        setActiveOrder(updatedOrder);
      }
    });

    return () => unsubscribe();
  }, [activeOrder?.id, activeOrder?.status, language]);

  const handlePlaceOrderSubmit = async (address: string, paymentMethod: string, scheduledTime?: string) => {
    // 1. Compute Pricing totals
    const subtotal = cart.reduce((acc, item) => {
      let extraCost = 0;
      item.customizations.extras.forEach((ext) => {
        if (ext === 'garlic') extraCost += 1.5;
        if (ext === 'bread') extraCost += 2.0;
        if (ext === 'pickles') extraCost += 1.0;
      });
      return acc + (item.menuItem.price + extraCost) * item.quantity;
    }, 0);

    const deliveryFee = 12.0;
    const vat = subtotal * 0.15;
    const discountPercent = appliedPromo === 'ALFI20' ? 20 : appliedPromo === 'FRIDAY' ? 15 : 0;
    const discountAmount = subtotal * (discountPercent / 100);
    const total = subtotal + deliveryFee + vat - discountAmount;

    // 2. Build the order object
    const newOrder: Order = {
      id: Math.floor(1000 + Math.random() * 9000).toString(),
      items: [...cart],
      subtotal,
      deliveryFee,
      discount: discountAmount,
      total,
      address,
      paymentMethod,
      status: 'placed',
      timestamp: new Date().toLocaleTimeString(),
      scheduledTime
    };

    // Save to Firestore under Auth User UID or "guest"
    try {
      await placeOrder(newOrder, auth.currentUser?.uid || 'guest');
    } catch (err) {
      console.error('Failed to save order in Firestore, proceeding locally:', err);
    }

    setActiveOrder(newOrder);

    // 3. Add to notifications log
    const notifTitleAr = `تم تأكيد طلبك #${newOrder.id} 🎉`;
    const notifTitleEn = `Order #${newOrder.id} Confirmed! 🎉`;
    const notifBodyAr = `طلبك اللذيذ بقيمة ${total.toFixed(2)} ر.س تم استلامه وجاري تجهيزه الآن بمطابخنا.`;
    const notifBodyEn = `Your fresh hot meal valued at ${total.toFixed(2)} SAR is received and is being prepared now.`;

    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      titleAr: notifTitleAr,
      titleEn: notifTitleEn,
      bodyAr: notifBodyAr,
      bodyEn: notifBodyEn,
      timestamp: 'Just now',
      isRead: false,
      type: 'order'
    };

    setNotifications([newNotif, ...notifications]);

    // 4. Trigger Instant Push Alert overlay
    triggerPushOverlay(notifTitleAr, notifBodyAr, 'order');

    // 5. Clear cart and active promo
    setCart([]);
    handleClearPromo();

    // 6. Navigate directly to tracking page
    navigateTo('tracking');
  };

  // 13. Simulated Instant Push Alert Banner state
  const [pushOverlay, setPushOverlay] = useState<{
    id: string;
    title: string;
    body: string;
    type: string;
  } | null>(null);

  const triggerPushOverlay = (titleAr: string, bodyAr: string, type: string) => {
    const title = isRtl ? titleAr : titleAr; // Translations handled at source
    setPushOverlay({
      id: `po-${Date.now()}`,
      title,
      body: bodyAr,
      type
    });
  };

  useEffect(() => {
    if (pushOverlay) {
      const timer = setTimeout(() => {
        setPushOverlay(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [pushOverlay]);

  // Handle manual developer notification trigger
  const handleTriggerManualNotif = () => {
    const rand = Math.random();
    if (rand < 0.5) {
      // Promo trigger
      const promoNotif: Notification = {
        id: `n-${Date.now()}`,
        titleAr: 'شاورما مجانية اليوم! 🌯',
        titleEn: 'Free Shawarma Wrap Today! 🌯',
        bodyAr: 'اطلب شاورما سرايا عائلية واحصل على شاورما صاج صغيرة مجاناً. استخدم كود: SHAW26',
        bodyEn: 'Buy Saraya Family Shawarma platter and get a mini saj wrap free. Code: SHAW26',
        timestamp: 'Just now',
        isRead: false,
        type: 'promo'
      };
      setNotifications([promoNotif, ...notifications]);
      triggerPushOverlay(
        isRtl ? promoNotif.titleAr : promoNotif.titleEn,
        isRtl ? promoNotif.bodyAr : promoNotif.bodyEn,
        'promo'
      );
    } else {
      // General announcement
      const systemNotif: Notification = {
        id: `n-${Date.now()}`,
        titleAr: 'ساعات العمل المحدثة 🕒',
        titleEn: 'Updated Opening Hours 🕒',
        bodyAr: 'مستمرون في خدمتكم يومياً من الساعة ١٢ ظهراً وحتى ٢ بعد منتصف الليل بمقرنا بالرياض.',
        bodyEn: 'We are happy to serve you daily from 12:00 PM until 2:00 AM at our Riyadh branch.',
        timestamp: 'Just now',
        isRead: false,
        type: 'system'
      };
      setNotifications([systemNotif, ...notifications]);
      triggerPushOverlay(
        isRtl ? systemNotif.titleAr : systemNotif.titleEn,
        isRtl ? systemNotif.bodyAr : systemNotif.bodyEn,
        'system'
      );
    }
  };

  // 14. Responsive Layout Controller (Simulator view vs Full edge-to-edge view)
  const [layoutMode, setLayoutMode] = useState<'desktop' | 'mobile'>('desktop');

  // Filter food list dynamically based on queries
  const filteredMenuItems = MENU_ITEMS.filter((item) => {
    const matchesSearch =
      item.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.descriptionAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.descriptionEn.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesVeg = !filterVegOnly || item.isVegetarian;
    const matchesSpicy = !filterSpicyOnly || item.isSpicy;
    const matchesPopular = !filterPopularOnly || item.isPopular;

    return matchesSearch && matchesCategory && matchesVeg && matchesSpicy && matchesPopular;
  });

  const cartItemsCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className={`min-h-screen transition-colors duration-300 bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-sans flex flex-col md:flex-row overflow-x-hidden ${isRtl ? 'rtl' : 'ltr'}`}>
      
      {/* BRANDING PANEL (Right side on RTL, Left side on LTR on Desktop screens) */}
      <div className="flex-1 p-6 md:p-12 flex flex-col justify-between max-w-full md:max-w-[45%] bg-gradient-to-br from-emerald-950 to-neutral-950 text-white relative overflow-hidden border-b md:border-b-0 md:border-r border-emerald-900/30">
        
        {/* Background ambient lighting effects */}
        <div className="absolute top-[-100px] left-[-100px] w-96 h-96 rounded-full bg-emerald-800/15 blur-3xl"></div>
        <div className="absolute bottom-[-100px] right-[-100px] w-80 h-80 rounded-full bg-emerald-700/10 blur-3xl"></div>

        {/* Top brand header */}
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-4">
            {/* Real Logo generated image with rounded styling */}
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-emerald-500/30 shadow-lg ring-4 ring-emerald-500/10">
              <img
                src="/src/assets/images/saraya_logo_1784391492427.jpg"
                alt="Saraya Al Alfi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-105"
              />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-1">
                {isRtl ? 'سرايا الألفي' : 'Saraya Al Alfi'}
              </h1>
              <p className="text-xs text-emerald-400 font-bold tracking-widest mt-0.5">
                {isRtl ? 'أصالة المذاق العربي الفاخر' : 'AUTHENTIC LUXURY ARABIC TASTE'}
              </p>
            </div>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed max-w-[380px] pt-2">
            {isRtl
              ? 'تطبيق الجوال المتكامل لتجربة طهي عربية أصيلة. اطلب أشهى المشويات، الشاورما الطازجة، والمقبلات الفاخرة المحضرة بعناية فائقة وتوصيلها ساخنة مباشرة لباب بيتك.'
              : 'A full-suite high-end mobile application showcasing traditional Arabic fine dining. Enjoy grilled platters, freshly carved shawarmas, and premium cold mezza, delivered straight to your door.'}
          </p>
        </div>

        {/* Dynamic Desktop Stats overview */}
        <div className="relative z-10 my-8 space-y-3 hidden md:block">
          <h3 className="text-xs uppercase font-black tracking-wider text-emerald-400">
            {isRtl ? 'معلومات الخدمة بالرياض' : 'Riyadh Branch Services'}
          </h3>

          <div className="grid grid-cols-2 gap-3.5 max-w-[420px]">
            <div className="p-3.5 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl space-y-1">
              <span className="text-[10px] text-neutral-400 block">{isRtl ? 'ساعات العمل' : 'Opening Hours'}</span>
              <span className="text-xs font-bold block text-white">12:00 PM - 02:00 AM</span>
            </div>
            <div className="p-3.5 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl space-y-1">
              <span className="text-[10px] text-neutral-400 block">{isRtl ? 'مدة التحضير' : 'Average Prep'}</span>
              <span className="text-xs font-bold block text-white">15 - 25 {isRtl ? 'دقيقة' : 'mins'}</span>
            </div>
            <div className="p-3.5 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl space-y-1">
              <span className="text-[10px] text-neutral-400 block">{isRtl ? 'نطاق التوصيل' : 'Delivery Zones'}</span>
              <span className="text-xs font-bold block text-white">{isRtl ? 'الرياض الكبرى 📍' : 'Greater Riyadh 📍'}</span>
            </div>
            <div className="p-3.5 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl space-y-1">
              <span className="text-[10px] text-neutral-400 block">{isRtl ? 'خصم متاح' : 'Active Coupon'}</span>
              <span className="text-xs font-bold block text-emerald-400">ALFI20 (20% Off)</span>
            </div>
          </div>
        </div>

        {/* Footer notes */}
        <div className="relative z-10 pt-6 border-t border-neutral-800/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="text-[11px] text-neutral-500">
            <p>© 2026 {isRtl ? 'مطاعم سرايا الألفي المحدودة.' : 'Saraya Al Alfi Restaurants Ltd.'}</p>
            <p className="mt-0.5">{isRtl ? 'تصميم مادي 3 متوافق بالكامل.' : 'Fully Material 3 Compliant.'}</p>
          </div>

          {/* Sizer Toggle */}
          <div className="flex gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800 shrink-0">
            <button
              onClick={() => setLayoutMode('desktop')}
              className={`py-1.5 px-3 rounded-lg text-[10px] font-black transition-all ${
                layoutMode === 'desktop'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
              id="layout_toggle_simulator"
            >
              {isRtl ? 'محاكي أندرويد' : 'Android Frame'}
            </button>
            <button
              onClick={() => setLayoutMode('mobile')}
              className={`py-1.5 px-3 rounded-lg text-[10px] font-black transition-all ${
                layoutMode === 'mobile'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
              id="layout_toggle_native"
            >
              {isRtl ? 'شاشة كاملة' : 'Full Screen'}
            </button>
          </div>
        </div>
      </div>

      {/* CORE ANDROID PHONE SIMULATOR WORKSPACE */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8 relative">
        
        {/* Floating Local Push Notification Banner Overlay */}
        <AnimatePresence>
          {pushOverlay && (
            <motion.div
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 24, opacity: 1 }}
              exit={{ y: -100, opacity: 0 }}
              className="absolute top-0 left-1/2 transform -translate-x-1/2 z-[100] w-[90%] max-w-[360px] bg-neutral-900/95 dark:bg-black/95 text-white p-3.5 rounded-3xl shadow-xl border border-neutral-800 flex gap-3 cursor-pointer"
              onClick={() => {
                setActiveTab('notifications');
                setPushOverlay(null);
              }}
              id="push_notification_banner"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-800 flex items-center justify-center text-xs shrink-0 shadow-inner">
                🔔
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-black truncate">{pushOverlay.title}</h4>
                <p className="text-[10px] text-neutral-400 line-clamp-2 mt-0.5 leading-tight">
                  {pushOverlay.body}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conditional Layout shell */}
        {layoutMode === 'desktop' ? (
          <DeviceSimulator
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            language={language}
            theme={theme}
            onBackPress={handleAndroidBack}
            onHomePress={handleAndroidHome}
          >
            {/* Splash screen layer */}
            <AnimatePresence>
              {showSplash && (
                <motion.div
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0 bg-neutral-950 z-[90] flex flex-col items-center justify-between py-16 px-6 text-center select-none"
                  id="splash_screen"
                >
                  <div></div>

                  {/* Brand Centered cluster */}
                  <div className="space-y-6 flex flex-col items-center">
                    {/* Glowing circular luxury logo */}
                    <motion.div
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2, type: 'spring' }}
                      className="w-32 h-32 rounded-full overflow-hidden border-2 border-emerald-500/50 shadow-[0_0_30px_rgba(5,150,105,0.25)] ring-8 ring-emerald-500/10 flex items-center justify-center"
                    >
                      <img
                        src="/src/assets/images/saraya_logo_1784391492427.jpg"
                        alt="Saraya Al Alfi"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover scale-105"
                      />
                    </motion.div>

                    <div className="space-y-1.5">
                      <h2 className="text-2xl font-black text-white tracking-tight">
                        {isRtl ? 'سرايا الألفي' : 'Saraya Al Alfi'}
                      </h2>
                      <p className="text-xs text-emerald-400 font-bold tracking-widest uppercase">
                        {t.appSubtitle}
                      </p>
                    </div>
                  </div>

                  {/* Loading indices bottom */}
                  <div className="space-y-4 flex flex-col items-center w-full max-w-[240px]">
                    {/* Spinner */}
                    <div className="w-8 h-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
                    <p className="text-[10px] text-neutral-500 tracking-wide">
                      {t.splashLoading}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Inner dynamic view wrapper depending on activeTab */}
            <div className="flex-1 w-full overflow-hidden flex flex-col bg-white dark:bg-neutral-900 transition-colors duration-250 relative">
              
              {/* VIEW: HOME SCREEN (tab === 'home') */}
              {activeTab === 'home' && (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Sticky Top Header bar with Notification bell */}
                  <div className="px-6 py-4 flex items-center justify-between bg-white dark:bg-neutral-900 shrink-0 border-b border-neutral-100/50 dark:border-neutral-800">
                    <div>
                      <span className="text-[9px] uppercase font-black text-emerald-800 dark:text-emerald-400 tracking-wider">
                        {isRtl ? 'مرحباً بك في' : 'WELCOME TO'}
                      </span>
                      <h2 className="text-base font-black text-neutral-900 dark:text-white leading-tight mt-0.5">
                        {t.appName}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigateTo('notifications')}
                        className="p-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-700 dark:text-neutral-300 rounded-xl relative transition-all active:scale-95"
                        id="top_bar_notif_btn"
                        aria-label="Notifications"
                      >
                        <Bell size={16} />
                        {notifications.filter((n) => !n.isRead).length > 0 && (
                          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-600 rounded-full ring-2 ring-white dark:ring-neutral-900"></span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Scrollable home grid content */}
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
                    
                    {/* OFFERS CAROUSEL SLIDESHOW */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider">
                          {t.offersSection}
                        </h3>
                      </div>

                      {/* Horizontal Scrolling Offers banners */}
                      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory">
                        {offers.map((offer) => {
                          const title = isRtl ? offer.titleAr : offer.titleEn;
                          const desc = isRtl ? offer.descriptionAr : offer.descriptionEn;
                          return (
                            <div
                              key={offer.id}
                              onClick={() => {
                                handleApplyPromo(offer.code);
                                triggerPushOverlay(
                                  isRtl ? 'تم تفعيل كود الخصم! 🎟️' : 'Promo Code Applied! 🎟️',
                                  isRtl
                                    ? `تم تطبيق الكود ${offer.code} بنجاح خصم ${offer.discountPercent}%`
                                    : `Promo ${offer.code} active. Saved ${offer.discountPercent}%!`,
                                  'promo'
                                );
                              }}
                              className="w-[280px] bg-neutral-900 text-white rounded-3xl overflow-hidden shadow-sm shrink-0 snap-center relative aspect-[2/1] cursor-pointer group hover:scale-[1.01] active:scale-[0.99] transition-all border border-neutral-800"
                              id={`offer_banner_${offer.id}`}
                            >
                              <img
                                src={offer.image}
                                alt={title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover absolute inset-0 opacity-40 group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 flex flex-col justify-end">
                                <span className="text-[8px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-black self-start mb-2">
                                  {isRtl ? 'عرض لفترة محدودة' : 'LIMITED OFFER'}
                                </span>
                                <h4 className="text-xs font-black tracking-tight leading-tight">
                                  {title}
                                </h4>
                                <p className="text-[9px] text-neutral-300 line-clamp-1 mt-1 leading-normal">
                                  {desc}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* FOOD CATEGORIES ROW CHIPS */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider">
                        {t.categoriesSection}
                      </h3>

                      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                        {categories.map((cat) => {
                          const isCatActive = activeCategory === cat.id;
                          const name = isRtl ? cat.nameAr : cat.nameEn;
                          return (
                            <button
                              key={cat.id}
                              onClick={() => {
                                setActiveCategory(cat.id);
                                navigateTo('menu');
                              }}
                              className={`py-2 px-4 rounded-xl text-xs font-bold whitespace-nowrap transition-all active:scale-95 border ${
                                isCatActive
                                  ? 'bg-emerald-800 dark:bg-emerald-600 text-white border-transparent shadow-sm font-black'
                                  : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-600 dark:text-neutral-400 border-neutral-100 dark:border-neutral-800 hover:bg-neutral-100'
                              }`}
                              id={`cat_chip_${cat.id}`}
                            >
                              {name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* POPULAR BEST SELLERS GRID */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider">
                          {t.popularSection}
                        </h3>
                        <button
                          onClick={() => {
                            setActiveCategory('all');
                            navigateTo('menu');
                          }}
                          className="text-xs font-bold text-emerald-850 dark:text-emerald-400 hover:underline"
                          id="view_all_popular_btn"
                        >
                          {isRtl ? 'عرض الكل' : 'View All'}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {menuItems.filter((item) => item.isPopular).map((item) => (
                          <ProductCard
                            key={item.id}
                            item={item}
                            language={language}
                            isFavorite={favorites.includes(item.id)}
                            onFavoriteToggle={handleFavoriteToggle}
                            onSelect={setSelectedProduct}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW: FOOD MENU (tab === 'menu') */}
              {activeTab === 'menu' && (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Header title search & filter */}
                  <div className="px-6 pt-4 pb-3.5 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 shrink-0 space-y-3">
                    <h2 className="text-base font-black text-neutral-900 dark:text-white">
                      {t.menuTitle}
                    </h2>

                    {/* Integrated Search input bar */}
                    <div className="relative">
                      <Search
                        className={`absolute top-1/2 transform -translate-y-1/2 text-neutral-400 ${isRtl ? 'right-3.5' : 'left-3.5'}`}
                        size={15}
                      />
                      <input
                        type="text"
                        placeholder={t.searchPlaceholder}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full text-xs py-3 rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-emerald-800 ${isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'}`}
                        id="menu_search_input"
                      />
                    </div>

                    {/* Categories scroll row */}
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                      {categories.map((cat) => {
                        const isCatActive = activeCategory === cat.id;
                        const name = isRtl ? cat.nameAr : cat.nameEn;
                        return (
                          <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`py-2 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                              isCatActive
                                ? 'bg-emerald-800 dark:bg-emerald-600 text-white border-transparent shadow-sm'
                                : 'bg-neutral-50 dark:bg-neutral-800/20 text-neutral-600 dark:text-neutral-400 border-neutral-100 dark:border-neutral-800'
                            }`}
                            id={`menu_cat_${cat.id}`}
                          >
                            {name}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom filters row (Veg, Spicy, Best sellers) */}
                    <div className="flex gap-1.5 pt-0.5">
                      <button
                        onClick={() => setFilterVegOnly(!filterVegOnly)}
                        className={`py-1 px-2.5 rounded-lg text-[9px] font-bold border flex items-center gap-1 transition-all ${
                          filterVegOnly
                            ? 'bg-green-100 dark:bg-green-950/40 text-green-700 border-green-500/20'
                            : 'bg-white dark:bg-neutral-900 text-neutral-500 border-neutral-200 dark:border-neutral-800'
                        }`}
                        id="filter_veg_btn"
                      >
                        <Leaf size={8} />
                        {t.filterVeg}
                      </button>
                      <button
                        onClick={() => setFilterSpicyOnly(!filterSpicyOnly)}
                        className={`py-1 px-2.5 rounded-lg text-[9px] font-bold border flex items-center gap-1 transition-all ${
                          filterSpicyOnly
                            ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 border-amber-500/20'
                            : 'bg-white dark:bg-neutral-900 text-neutral-500 border-neutral-200 dark:border-neutral-800'
                        }`}
                        id="filter_spicy_btn"
                      >
                        <Flame size={8} />
                        {t.filterSpicy}
                      </button>
                      <button
                        onClick={() => setFilterPopularOnly(!filterPopularOnly)}
                        className={`py-1 px-2.5 rounded-lg text-[9px] font-bold border flex items-center gap-1 transition-all ${
                          filterPopularOnly
                            ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 border-emerald-500/20'
                            : 'bg-white dark:bg-neutral-900 text-neutral-500 border-neutral-200 dark:border-neutral-800'
                        }`}
                        id="filter_popular_btn"
                      >
                        <Star size={8} />
                        {t.filterPopular}
                      </button>
                    </div>
                  </div>

                  {/* Grid of filtered products */}
                  <div className="flex-1 overflow-y-auto px-6 py-4">
                    {filteredMenuItems.length === 0 ? (
                      <div className="py-12 text-center text-xs text-neutral-400">
                        {isRtl ? 'لا توجد مأكولات مطابقة لبحثك.' : 'No meals match your criteria.'}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-4" id="menu_product_grid">
                        {filteredMenuItems.map((item) => (
                          <ProductCard
                            key={item.id}
                            item={item}
                            language={language}
                            isFavorite={favorites.includes(item.id)}
                            onFavoriteToggle={handleFavoriteToggle}
                            onSelect={setSelectedProduct}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* VIEW: FAVORITES (tab === 'favorites') */}
              {activeTab === 'favorites' && (
                <FavoritesView
                  language={language}
                  favorites={menuItems.filter((m) => favorites.includes(m.id))}
                  onFavoriteToggle={handleFavoriteToggle}
                  onSelect={setSelectedProduct}
                  onGoToMenu={() => navigateTo('menu')}
                />
              )}

              {/* VIEW: CART (tab === 'cart') */}
              {activeTab === 'cart' && (
                <CartSheet
                  cartItems={cart}
                  language={language}
                  onUpdateQuantity={handleUpdateCartQty}
                  onRemoveItem={handleRemoveCartItem}
                  onProceedToCheckout={() => navigateTo('checkout')}
                  appliedPromo={appliedPromo}
                  onApplyPromo={handleApplyPromo}
                  onClearPromo={handleClearPromo}
                />
              )}

              {/* VIEW: USER PROFILE (tab === 'profile') */}
              {activeTab === 'profile' && (
                <UserProfileView
                  language={language}
                  onLanguageToggle={setLanguage}
                  theme={theme}
                  onThemeToggle={setTheme}
                  user={user}
                  onUpdateUser={setUser}
                  onAdminClick={() => setIsAdminOpen(true)}
                />
              )}

              {/* VIEW: CHECKOUT FORM (tab === 'checkout') */}
              {activeTab === 'checkout' && (
                <CheckoutView
                  language={language}
                  user={user}
                  cartItems={cart}
                  appliedPromo={appliedPromo}
                  onPlaceOrder={handlePlaceOrderSubmit}
                  onBackToCart={() => navigateTo('cart')}
                />
              )}

              {/* VIEW: ORDER TRACKING (tab === 'tracking') */}
              {activeTab === 'tracking' && (
                <OrderTrackingView
                  language={language}
                  order={activeOrder}
                  onBackToHome={() => navigateTo('home')}
                />
              )}

              {/* VIEW: NOTIFICATION CENTER (tab === 'notifications') */}
              {activeTab === 'notifications' && (
                <NotificationCenter
                  language={language}
                  notifications={notifications}
                  onMarkRead={handleMarkNotifRead}
                  onMarkAllRead={handleMarkAllNotifsRead}
                  onClearAll={handleClearAllNotifs}
                  onBackToHome={() => navigateTo('home')}
                  onTriggerTestNotif={handleTriggerManualNotif}
                />
              )}

              {/* Floating WhatsApp Quick-Contact Customer Support Button */}
              {!showSplash && activeTab !== 'tracking' && !isAdminOpen && (
                <button
                  onClick={() => {
                    const phoneNum = '966501102200';
                    const msg = isRtl 
                      ? 'السلام عليكم، أرغب في الاستفسار عن خدمات مطعم سرايا الألفي.' 
                      : 'Hello, I would like to inquire about Saraya Al Alfi services.';
                    window.open(`https://wa.me/${phoneNum}?text=${encodeURIComponent(msg)}`, '_blank');
                  }}
                  className="absolute bottom-20 right-6 z-40 bg-[#25D366] hover:bg-[#1ebd54] text-white p-3 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer ring-4 ring-emerald-500/10 animate-bounce"
                  title="WhatsApp Support"
                  id="floating_whatsapp_btn"
                >
                  <Phone size={18} />
                </button>
              )}

              {/* VIEW: ADMIN DASHBOARD FULL SCREEN OVERLAY */}
              <AnimatePresence>
                {isAdminOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                    className="absolute inset-0 z-50 bg-white dark:bg-neutral-950 flex flex-col"
                    id="admin_dashboard_overlay"
                  >
                    <AdminDashboard
                      language={language}
                      onClose={() => setIsAdminOpen(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom M3 Navigation bar layer (always visible except on splash/details modal) */}
              <Navbar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                cartCount={cartItemsCount}
                language={language}
              />
            </div>

            {/* Expanded Product Details Bottom-sheet modal wrapper */}
            <AnimatePresence>
              {selectedProduct && (
                <ProductDetails
                  item={selectedProduct}
                  language={language}
                  onClose={() => setSelectedProduct(null)}
                  onAddToCart={handleAddToCart}
                />
              )}
            </AnimatePresence>
          </DeviceSimulator>
        ) : (
          /* NATIVE ECOSYSTEM - FULL SCREEN EDGE TO EDGE IF DESIRED */
          <div className="w-full max-w-xl h-[720px] bg-white dark:bg-neutral-900 rounded-[32px] overflow-hidden flex flex-col shadow-2xl relative border border-neutral-200/50 dark:border-neutral-800">
            {/* Same internal App content frame without surrounding physical notch phone container */}
            <div className="flex-1 overflow-hidden relative flex flex-col">
              
              {/* Inner views duplicates */}
              <div className="flex-1 w-full overflow-hidden flex flex-col bg-white dark:bg-neutral-900 transition-colors relative">
                {activeTab === 'home' && (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="px-6 py-4 flex items-center justify-between bg-white dark:bg-neutral-900 shrink-0 border-b border-neutral-100">
                      <div>
                        <span className="text-[9px] uppercase font-black text-emerald-800 dark:text-emerald-400 tracking-wider">{isRtl ? 'مرحباً بك في' : 'WELCOME TO'}</span>
                        <h2 className="text-base font-black text-neutral-900 dark:text-white leading-tight mt-0.5">{t.appName}</h2>
                      </div>
                      <button onClick={() => navigateTo('notifications')} className="p-2 bg-neutral-100 dark:bg-neutral-850 rounded-xl relative">
                        <Bell size={16} />
                        {notifications.filter((n) => !n.isRead).length > 0 && (
                          <span className="absolute top-1 right-1 w-2 h-2 bg-rose-600 rounded-full"></span>
                        )}
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
                      {/* Offers Row */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider">{t.offersSection}</h3>
                        <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-none">
                          {offers.map((offer) => (
                            <div key={offer.id} onClick={() => handleApplyPromo(offer.code)} className="w-[280px] bg-neutral-950 text-white rounded-3xl overflow-hidden shadow-sm shrink-0 relative aspect-[2.1/1] cursor-pointer">
                              <img src={offer.image} alt={offer.titleAr} referrerPolicy="no-referrer" className="w-full h-full object-cover absolute inset-0 opacity-40" />
                              <div className="absolute inset-0 bg-gradient-to-t from-black p-4 flex flex-col justify-end">
                                <h4 className="text-xs font-black">{isRtl ? offer.titleAr : offer.titleEn}</h4>
                                <p className="text-[9px] text-neutral-300 line-clamp-1 mt-1">{isRtl ? offer.descriptionAr : offer.descriptionEn}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Best Sellers */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider">{t.popularSection}</h3>
                        <div className="grid grid-cols-2 gap-4">
                          {menuItems.filter((item) => item.isPopular).map((item) => (
                            <ProductCard
                              key={item.id}
                              item={item}
                              language={language}
                              isFavorite={favorites.includes(item.id)}
                              onFavoriteToggle={handleFavoriteToggle}
                              onSelect={setSelectedProduct}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'menu' && (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="px-6 pt-4 pb-3.5 bg-white dark:bg-neutral-900 border-b border-neutral-100 shrink-0 space-y-3">
                      <h2 className="text-base font-black text-neutral-900 dark:text-white">{t.menuTitle}</h2>
                      <div className="relative">
                        <Search className={`absolute top-1/2 transform -translate-y-1/2 text-neutral-400 ${isRtl ? 'right-3' : 'left-3'}`} size={15} />
                        <input
                          type="text"
                          placeholder={t.searchPlaceholder}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className={`w-full text-xs py-3 rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 focus:outline-none ${isRtl ? 'pr-10' : 'pl-10'}`}
                        />
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto px-6 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        {filteredMenuItems.map((item) => (
                          <ProductCard
                            key={item.id}
                            item={item}
                            language={language}
                            isFavorite={favorites.includes(item.id)}
                            onFavoriteToggle={handleFavoriteToggle}
                            onSelect={setSelectedProduct}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'favorites' && (
                  <FavoritesView
                    language={language}
                    favorites={menuItems.filter((m) => favorites.includes(m.id))}
                    onFavoriteToggle={handleFavoriteToggle}
                    onSelect={setSelectedProduct}
                    onGoToMenu={() => navigateTo('menu')}
                  />
                )}

                {activeTab === 'cart' && (
                  <CartSheet
                    cartItems={cart}
                    language={language}
                    onUpdateQuantity={handleUpdateCartQty}
                    onRemoveItem={handleRemoveCartItem}
                    onProceedToCheckout={() => navigateTo('checkout')}
                    appliedPromo={appliedPromo}
                    onApplyPromo={handleApplyPromo}
                    onClearPromo={handleClearPromo}
                  />
                )}

                {activeTab === 'profile' && (
                  <UserProfileView
                    language={language}
                    onLanguageToggle={setLanguage}
                    theme={theme}
                    onThemeToggle={setTheme}
                    user={user}
                    onUpdateUser={setUser}
                    onAdminClick={() => setIsAdminOpen(true)}
                  />
                )}

                {activeTab === 'checkout' && (
                  <CheckoutView
                    language={language}
                    user={user}
                    cartItems={cart}
                    appliedPromo={appliedPromo}
                    onPlaceOrder={handlePlaceOrderSubmit}
                    onBackToCart={() => navigateTo('cart')}
                  />
                )}

                {activeTab === 'tracking' && (
                  <OrderTrackingView
                    language={language}
                    order={activeOrder}
                    onBackToHome={() => navigateTo('home')}
                  />
                )}

                {activeTab === 'notifications' && (
                  <NotificationCenter
                    language={language}
                    notifications={notifications}
                    onMarkRead={handleMarkNotifRead}
                    onMarkAllRead={handleMarkAllNotifsRead}
                    onClearAll={handleClearAllNotifs}
                    onBackToHome={() => navigateTo('home')}
                    onTriggerTestNotif={handleTriggerManualNotif}
                  />
                )}

                {/* Floating WhatsApp Quick-Contact Customer Support Button */}
                {!showSplash && activeTab !== 'tracking' && !isAdminOpen && (
                  <button
                    onClick={() => {
                      const phoneNum = '966501102200';
                      const msg = isRtl 
                        ? 'السلام عليكم، أرغب في الاستفسار عن خدمات مطعم سرايا الألفي.' 
                        : 'Hello, I would like to inquire about Saraya Al Alfi services.';
                      window.open(`https://wa.me/${phoneNum}?text=${encodeURIComponent(msg)}`, '_blank');
                    }}
                    className="absolute bottom-20 right-6 z-40 bg-[#25D366] hover:bg-[#1ebd54] text-white p-3 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer ring-4 ring-emerald-500/10 animate-bounce"
                    title="WhatsApp Support"
                    id="floating_whatsapp_btn_mobile"
                  >
                    <Phone size={18} />
                  </button>
                )}

                {/* VIEW: ADMIN DASHBOARD FULL SCREEN OVERLAY */}
                <AnimatePresence>
                  {isAdminOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 50 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 50 }}
                      className="absolute inset-0 z-50 bg-white dark:bg-neutral-950 flex flex-col"
                      id="admin_dashboard_overlay_mobile"
                    >
                      <AdminDashboard
                        language={language}
                        onClose={() => setIsAdminOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bottom Navigation */}
                <Navbar
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  cartCount={cartItemsCount}
                  language={language}
                />
              </div>

              {/* Product details sheet */}
              <AnimatePresence>
                {selectedProduct && (
                  <ProductDetails
                    item={selectedProduct}
                    language={language}
                    onClose={() => setSelectedProduct(null)}
                    onAddToCart={handleAddToCart}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
