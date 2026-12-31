/**
 * ============================================================
 * بيانات متجر وعروض "هايبر الإخوة"
 * ============================================================
 * يمكن لصاحب المحل تعديل الأسعار أو إضافة وحذف العروض من هذا الملف فقط
 * دون الحاجة لتعديل كود الموقع.
 */

window.STORE_CONFIG = {
  name: "هايبر الإخوة",
  tagline: "بيع بأسعار الجملة",
  description:
    "هايبر ماركت متكامل في فيصل والهرم يوفر السلع الغذائية والاستهلاكية بأسعار الجملة على مدار 24 ساعة مع خدمة التوصيل المنزلي السريع.",
  address: "حمد ياسين، الطوابق، فيصل، دائري مدينة النور، الهرم، الجيزة، مصر",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=%D8%AD%D9%85%D8%AF+%D9%8A%D8%A7%D8%B3%D9%8A%D9%86+%D8%A7%D9%84%D8%B7%D9%88%D8%A7%D8%A8%D9%82+%D9%81%D9%8A%D8%B5%D9%84+%D8%AF%D8%A7%D8%A6%D8%B1%D9%8A+%D9%85%D8%AF%D9%8A%D9%86%D8%A9+%D8%A7%D9%84%D9%86%D9%88%D8%B1+%D8%A7%D9%84%D9%87%D8%B1%D9%85+%D8%A7%D9%84%D8%AC%D9%8A%D8%B2%D8%A9",
  whatsappNumber: "201116005207",
  whatsappDisplay: "01116005207",
  phoneNumber: "01039222284",
  hours: "مفتوح 24 ساعة",
  service: "توصيل منزلي سريع",
  openingDate: "الاثنين 28 ديسمبر 2026",
  currency: "جنيه",
  disclaimer: "العروض سارية حتى نفاد الكمية أو تغيير الأسعار (يُراجع بواسطة إدارة المحل).",
  deliveryFeeNote: "رسوم التوصيل ومناطق التغطية: [يُحدد بواسطة إدارة المحل عند تأكيد الطلب على واتساب]",
};

window.CATEGORIES = [
  { id: "all", label: "كل العروض", icon: "grid" },
  { id: "groceries", label: "بقالة", icon: "basket" },
  { id: "dairy-eggs", label: "ألبان وبيض", icon: "dairy" },
  { id: "canned-meat", label: "لحوم معلبة", icon: "can" },
  { id: "beverages", label: "مشروبات", icon: "drink" },
  { id: "snacks", label: "حلويات وسناكس", icon: "snack" },
];

/**
 * قائمة العروض الحالية
 * --------------------
 * لتعديل أي عرض: غيّر price (السعر الجديد) أو oldPrice (السعر القديم).
 * إذا كان السعر غير محدد بعد: اجعل price: null و oldPrice: null واكتب النص في priceLabel.
 */
window.OFFERS_DATA = [
  {
    id: "eggs-30",
    name: "طبق بيض 30 بيضة",
    subtitle: "كرتونة كاملة 30 بيضة طازجة",
    category: "dairy-eggs",
    price: 100,
    oldPrice: 130,
    image: "assets/images/offer-eggs.jpg",
    featured: true,
    badge: "الأكثر طلباً",
  },
  {
    id: "bordon-luncheon-3",
    name: "3 علب لانشون بوردن",
    subtitle: "عرض 3 علب معاً بنصف السعر",
    category: "canned-meat",
    price: 100,
    oldPrice: 200,
    image: "assets/images/offer-bordon.jpg",
    featured: true,
    badge: "وفر 50%",
  },
  {
    id: "tuna-3-cans",
    name: "3 علب تونة",
    subtitle: "عرض التوفير 3 علب تونة",
    category: "canned-meat",
    price: 100,
    oldPrice: 120,
    image: "assets/images/offer-tuna.jpg",
    featured: true,
  },
  {
    id: "juhayna-yogurt-6",
    name: "6 علب زبادي جهينة طبيعي (5+1)",
    subtitle: "عبوة 5 علب + علبة مجاناً",
    category: "dairy-eggs",
    price: 45,
    oldPrice: 55,
    image: "assets/images/offer-yogurt.jpg",
    featured: true,
    badge: "5 + 1 مجاناً",
  },
  {
    id: "soda-2-cans",
    name: "أي 2 كانز مياه غازية",
    subtitle: "اختر بين بيبسي، ميرندا، سفن أب، شاني، فيروز، شويبس",
    category: "beverages",
    price: 25,
    oldPrice: 30,
    image: "assets/images/offer-soda.jpg",
    featured: false,
  },
  {
    id: "basata-pasta",
    name: "كيس مكرونة بساطة",
    subtitle: "مكرونة بساطة بسعر الجملة",
    category: "groceries",
    price: 30,
    oldPrice: 35,
    image: "assets/images/offer-pasta.jpg",
    featured: false,
  },
  {
    id: "moro-chocolate",
    name: "شوكولاتة مورو",
    subtitle: "عرض خاص بنصف السعر",
    category: "snacks",
    price: 10,
    oldPrice: 20,
    image: "assets/images/offer-moro.jpg",
    featured: true,
    badge: "وفر 50%",
  },
  {
    id: "blue-shark-energy",
    name: "مشروب طاقة بلو شارك، كل النكهات",
    subtitle: "متوفر بجميع النكهات",
    category: "beverages",
    price: 10,
    oldPrice: 20,
    image: "assets/images/offer-blueshark.jpg",
    featured: false,
    badge: "وفر 50%",
  },
  {
    id: "gorilla-energy",
    name: "مشروب طاقة جوريلا، كل النكهات",
    subtitle: "متوفر بجميع النكهات",
    category: "beverages",
    price: 15,
    oldPrice: 25,
    image: "assets/images/offer-gorilla.jpg",
    featured: false,
  },
  {
    id: "chipsy-5-plus-1",
    name: "5 أكياس شيبسي + السادس هدية",
    subtitle: "اشتري 5 أكياس واحصل على السادس هدية",
    category: "snacks",
    price: null,
    oldPrice: null,
    priceLabel: "السعر يُحدد لاحقاً",
    image: "assets/images/offer-chipsy.jpg",
    featured: false,
    badge: "عرض هدية",
  },
];
