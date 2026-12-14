import { Language, OrderStatus } from '../types/momafi';

export interface Translations {
  brandName: string;
  slogan: string;
  daUnit: string;
  lightLabel: string;
  darkLabel: string;
  navProduct: string;
  navOrder: string;
  navRatings: string;
  navContact: string;
  navStats: string;
  navProduction: string;
  navOrders: string;
  signIn: string;
  signOut: string;
  orderBricksBtn: string;
  signedInAs: string;
  adminPreviewLabel: string;
  customerAccountLabel: string;
  returnAdminDesk: string;
  heroKicker: string;
  heroTitle: string;
  heroBodyPrefix: string;
  heroBodySuffix: string;
  placeCommand: string;
  contactSalesYard: string;
  unitPriceLabel: string;
  goodsRatingLabel: string;
  serviceRatingLabel: string;
  productKicker: string;
  productName: string;
  perSingleBrick: string;
  specDimensionsLabel: string;
  specDimensionsValue: string;
  specMaterialLabel: string;
  specMaterialValue: string;
  specStructureLabel: string;
  specStructureValue: string;
  specPaymentLabel: string;
  specPaymentValue: string;
  selectQuantity: string;
  estimatedTotal: string;
  continueToOrder: string;
  commandFormKicker: string;
  commandFormTitle: string;
  commandFormSub: string;
  orderConfirmedTitle: string;
  orderConfirmedPrefix: string;
  orderConfirmedMiddle: string;
  orderConfirmedSuffix: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  qtyLabel: string;
  orderTotalLabel: string;
  addressLabel: string;
  addressPlaceholder: string;
  noteLabel: string;
  notePlaceholder: string;
  submittingOrder: string;
  confirmOrderBtn: string;
  connectingGoogle: string;
  signInToConfirm: string;
  yourCommandsTitle: string;
  ordersCountSingular: string;
  ordersCountPlural: string;
  signInToTrack: string;
  noOrdersYet: string;
  noOrdersSub: string;
  bricksWord: string;
  ratingsKicker: string;
  ratingsTitle: string;
  goodsScoreLabel: string;
  serviceScoreLabel: string;
  reviewsSingular: string;
  reviewsPlural: string;
  rateTitle: string;
  reviewSavedMsg: string;
  yourNameLabel: string;
  yourNamePlaceholder: string;
  brickQualityLabel: string;
  serviceDeliveryLabel: string;
  reviewCommentLabel: string;
  reviewCommentPlaceholder: string;
  publishingReview: string;
  publishRatingBtn: string;
  signInToRate: string;
  noReviewsYet: string;
  contactKicker: string;
  contactTitle: string;
  directSalesLine: string;
  accountingEmailLabel: string;
  yardLocationLabel: string;
  dispatchHoursLabel: string;
  footerSub: string;
  adminDeskTitle: string;
  previewStorefront: string;
  adminOverviewKicker: string;
  adminOverviewTitle: string;
  soldTodayLabel: string;
  todaysIncomeLabel: string;
  totalIncomeLabel: string;
  yardStockLabel: string;
  clientRatingsKpiLabel: string;
  ordersWord: string;
  producedWord: string;
  totalWord: string;
  priceManagerTitle: string;
  priceManagerSub: string;
  currentPriceLabel: string;
  newPriceLabel: string;
  savePriceBtn: string;
  savingPriceBtn: string;
  priceSavedMsg: string;
  diagramTitle: string;
  diagramSub: string;
  bricksMadeLegend: string;
  bricksSoldLegend: string;
  selectedDateLabel: string;
  producedLabel: string;
  soldLabel: string;
  salesCostLabel: string;
  recordedBatchesTitle: string;
  noBatchesYet: string;
  costLabel: string;
  insertProdTitle: string;
  insertProdSub: string;
  batchSavedMsg: string;
  prodDateLabel: string;
  bricksMadeLabel: string;
  batchCostLabel: string;
  kilnNoteLabel: string;
  kilnNotePlaceholder: string;
  netMarginLabel: string;
  insertBatchBtn: string;
  savingBatchBtn: string;
  ordersLedgerTitle: string;
  totalRecordedOrdersSuffix: string;
  searchPlaceholder: string;
  allFilter: string;
  noMatchingOrders: string;
  colDate: string;
  colCustomer: string;
  colContact: string;
  colAddress: string;
  colBricks: string;
  colTotal: string;
  colStatus: string;
  adminRatingsTitle: string;
  noClientRatingsAdmin: string;
  statusLabels: Record<OrderStatus, string>;
  statusShort: Record<OrderStatus, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Momafi',
    slogan: 'Precision Stone & Cement. Built to Endure.',
    daUnit: 'DA',
    lightLabel: 'Light',
    darkLabel: 'Dark',
    navProduct: 'The Brick',
    navOrder: 'Order Form',
    navRatings: 'Ratings',
    navContact: 'Contact',
    navStats: 'Statistics',
    navProduction: 'Production',
    navOrders: 'Orders',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    orderBricksBtn: 'Order Bricks',
    signedInAs: 'Signed in as',
    adminPreviewLabel: 'Admin Previewing Storefront',
    customerAccountLabel: 'Customer Account',
    returnAdminDesk: 'Return to Accountant Desk',
    heroKicker: 'Momafi Masonry Works · Baidaa Bordj - Setif',
    heroTitle: 'Gray Stone & Cement Bricks, Direct from the Yard.',
    heroBodyPrefix:
      'High-strength pressed gray building bricks crafted from crushed quarry stone and cement. Direct factory pricing at',
    heroBodySuffix: 'per single brick.',
    placeCommand: 'Place Command',
    contactSalesYard: 'Contact Sales Yard',
    unitPriceLabel: 'Unit Price',
    goodsRatingLabel: 'Goods Rating',
    serviceRatingLabel: 'Service Rating',
    productKicker: 'Masonry Grade A · In Stock at Baidaa Bordj - Setif',
    productName: 'Momafi Stone-Cement Brick',
    perSingleBrick: 'per single brick',
    specDimensionsLabel: 'Standard Dimensions',
    specDimensionsValue: '400 × 200 × 150 mm',
    specMaterialLabel: 'Composition',
    specMaterialValue: 'Crushed Quarry Stone & Cement',
    specStructureLabel: 'Core Design',
    specStructureValue: 'High-Density Hollow Aggregate',
    specPaymentLabel: 'Payment Method',
    specPaymentValue: 'Cash on Delivery / Yard',
    selectQuantity: 'Select Quantity (Bricks)',
    estimatedTotal: 'Estimated Total',
    continueToOrder: 'Continue to Order Form',
    commandFormKicker: 'Command Form',
    commandFormTitle: 'Order Momafi Building Bricks',
    commandFormSub:
      'Enter your brick quantity and delivery details. Our dispatch team confirms every command by phone.',
    orderConfirmedTitle: 'Command Confirmed — Pending Yard Dispatch',
    orderConfirmedPrefix: 'Thank you,',
    orderConfirmedMiddle: 'Your order for',
    orderConfirmedSuffix: 'has been recorded.',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'e.g. Karim Benali',
    phoneLabel: 'Phone Number',
    phonePlaceholder: 'e.g. 0772281897',
    qtyLabel: 'Quantity (Bricks)',
    orderTotalLabel: 'Order Total',
    addressLabel: 'Delivery Address / Site',
    addressPlaceholder: 'District, Municipality, Wilaya',
    noteLabel: 'Delivery Notes (Optional)',
    notePlaceholder: 'Preferred unloading time, truck access notes...',
    submittingOrder: 'Submitting Command...',
    confirmOrderBtn: 'Confirm Order',
    connectingGoogle: 'Connecting Google Account...',
    signInToConfirm: 'Sign in with Google to Confirm Command',
    yourCommandsTitle: 'Your Commands',
    ordersCountSingular: 'order',
    ordersCountPlural: 'orders',
    signInToTrack: 'Sign in with your Google account to track your brick orders and delivery status.',
    noOrdersYet: 'No commands submitted yet.',
    noOrdersSub: 'Your confirmed brick orders will appear here with live dispatch status.',
    bricksWord: 'bricks',
    ratingsKicker: 'Verified Client Feedback',
    ratingsTitle: 'Ratings on Brick Quality & Service',
    goodsScoreLabel: 'Goods Score:',
    serviceScoreLabel: 'Service Score:',
    reviewsSingular: 'review',
    reviewsPlural: 'reviews',
    rateTitle: 'Rate Our Goods & Service',
    reviewSavedMsg: 'Thank you! Your rating is now live.',
    yourNameLabel: 'Your Name',
    yourNamePlaceholder: 'e.g. Yacine M.',
    brickQualityLabel: 'Brick Quality',
    serviceDeliveryLabel: 'Service & Delivery',
    reviewCommentLabel: 'Review Comment',
    reviewCommentPlaceholder: 'Share how the stone-cement bricks held up on site and how delivery went...',
    publishingReview: 'Publishing...',
    publishRatingBtn: 'Publish Client Rating',
    signInToRate: 'Sign In with Google to Rate',
    noReviewsYet: 'No client reviews yet. Be the first builder to rate Momafi bricks and service.',
    contactKicker: 'Direct Contact',
    contactTitle: 'Reach Momafi Dispatch & Sales',
    directSalesLine: 'Direct Sales Line',
    accountingEmailLabel: 'Accounting & Orders Email',
    yardLocationLabel: 'Brickyard Location',
    dispatchHoursLabel: 'Dispatch Hours',
    footerSub: 'Stone & Cement Building Bricks · Baidaa Bordj - Setif',
    adminDeskTitle: 'Accountant & Admin Desk',
    previewStorefront: 'Preview Storefront',
    adminOverviewKicker: 'Financial & Sales Overview',
    adminOverviewTitle: 'Daily Sales, Income & Yard Ledger',
    soldTodayLabel: 'Sold Today',
    todaysIncomeLabel: "Today's Income",
    totalIncomeLabel: 'Total Income',
    yardStockLabel: 'Yard Stock Balance',
    clientRatingsKpiLabel: 'Client Ratings',
    ordersWord: 'orders',
    producedWord: 'produced',
    totalWord: 'total',
    priceManagerTitle: 'Brick Unit Price Setting',
    priceManagerSub: 'Adjust the price of a single brick across the storefront (default: 30 DA).',
    currentPriceLabel: 'Active Storefront Price',
    newPriceLabel: 'New Price per Brick (DA)',
    savePriceBtn: 'Update Unit Price',
    savingPriceBtn: 'Saving...',
    priceSavedMsg: 'Storefront unit price updated.',
    diagramTitle: 'Production & Sales Diagram',
    diagramSub: 'Daily bricks manufactured vs. bricks ordered across recent dates',
    bricksMadeLegend: 'Bricks Made',
    bricksSoldLegend: 'Bricks Sold',
    selectedDateLabel: 'Selected Date',
    producedLabel: 'Produced',
    soldLabel: 'Sold',
    salesCostLabel: 'Sales / Cost',
    recordedBatchesTitle: 'Recorded Production Batches',
    noBatchesYet: 'No production batches logged yet. Insert your first batch using the form.',
    costLabel: 'Cost',
    insertProdTitle: 'Insert Production Information',
    insertProdSub: 'Log bricks manufactured and batch cost to update the diagram and stock ledger.',
    batchSavedMsg: 'Production batch recorded in ledger.',
    prodDateLabel: 'Production Date',
    bricksMadeLabel: 'Bricks Made (Units)',
    batchCostLabel: 'Batch Cost (DA)',
    kilnNoteLabel: 'Production / Accounting Note',
    kilnNotePlaceholder: 'e.g. Press Line A morning batch, stone aggregate check...',
    netMarginLabel: 'Net Accounting Margin (All Time)',
    insertBatchBtn: 'Insert Into Ledger & Diagram',
    savingBatchBtn: 'Saving Entry...',
    ordersLedgerTitle: 'Customer Commands & Contact Ledger',
    totalRecordedOrdersSuffix: 'total customer commands recorded',
    searchPlaceholder: 'Search client, phone, address...',
    allFilter: 'All',
    noMatchingOrders: 'No customer orders match the current filter.',
    colDate: 'Date',
    colCustomer: 'Customer',
    colContact: 'Contact',
    colAddress: 'Delivery Address',
    colBricks: 'Bricks',
    colTotal: 'Total (DA)',
    colStatus: 'Status',
    adminRatingsTitle: 'Client Ratings on Services & Goods',
    noClientRatingsAdmin: 'No client ratings submitted yet.',
    statusLabels: {
      pending: 'Pending Confirmation',
      confirmed: 'Confirmed in Yard',
      dispatched: 'In Transit',
      delivered: 'Delivered',
    },
    statusShort: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      dispatched: 'Dispatched',
      delivered: 'Delivered',
    },
  },
  ar: {
    brandName: 'مومافي',
    slogan: 'صلابة الحجر والإسمنت. بناء يدوم.',
    daUnit: 'دج',
    lightLabel: 'فاتح',
    darkLabel: 'داكن',
    navProduct: 'الآجر',
    navOrder: 'استمارة الطلب',
    navRatings: 'التقييمات',
    navContact: 'اتصل بنا',
    navStats: 'الإحصائيات',
    navProduction: 'الإنتاج',
    navOrders: 'الطلبات',
    signIn: 'تسجيل الدخول',
    signOut: 'تسجيل الخروج',
    orderBricksBtn: 'اطلب الآجر',
    signedInAs: 'مسجل الدخول باسم',
    adminPreviewLabel: 'معاينة واجهة الزبائن (حساب المحاسب)',
    customerAccountLabel: 'حساب زبون',
    returnAdminDesk: 'العودة إلى لوحة المحاسب',
    heroKicker: 'مصنع مومافي لمواد البناء · البيضاء برج - سطيف',
    heroTitle: 'آجر الحجر والإسمنت الرمادي، مباشرة من المصنع.',
    heroBodyPrefix:
      'آجر بناء رمادي مضغوط عالي المتانة مصنوع من الحجر المسحوق والإسمنت. سعر المصنع المباشر هو',
    heroBodySuffix: 'للآجرة الواحدة.',
    placeCommand: 'تقديم طلبية',
    contactSalesYard: 'تواصل مع المبيعات',
    unitPriceLabel: 'سعر الوحدة',
    goodsRatingLabel: 'تقييم المنتوج',
    serviceRatingLabel: 'تقييم الخدمة',
    productKicker: 'جودة بناء ممتازة · متوفر في البيضاء برج - سطيف',
    productName: 'آجر مومافي بالحجر والإسمنت',
    perSingleBrick: 'للآجرة الواحدة',
    specDimensionsLabel: 'الأبعاد القياسية',
    specDimensionsValue: '400 × 200 × 150 مم',
    specMaterialLabel: 'المكونات',
    specMaterialValue: 'حصى حجري مسحوق وإسمنت',
    specStructureLabel: 'التصميم الهيكلي',
    specStructureValue: 'آجر رمادي مجوف عالي الكثافة',
    specPaymentLabel: 'طريقة الدفع',
    specPaymentValue: 'الدفع عند الاستلام أو بالمصنع',
    selectQuantity: 'اختر الكمية (عدد الآجر)',
    estimatedTotal: 'المبلغ الإجمالي التقديري',
    continueToOrder: 'المتابعة إلى استمارة الطلب',
    commandFormKicker: 'استمارة الطلب',
    commandFormTitle: 'اطلب آجر مومافي للبناء',
    commandFormSub: 'أدخل الكمية المطلوبة ومعلومات التوصيل، وسيتم تأكيد الطلبية هاتفياً.',
    orderConfirmedTitle: 'تم تأكيد الطلبية — قيد التجهيز',
    orderConfirmedPrefix: 'شكراً لك،',
    orderConfirmedMiddle: 'تم تسجيل طلبيتك لـ',
    orderConfirmedSuffix: 'بنجاح.',
    fullNameLabel: 'الاسم الكامل',
    fullNamePlaceholder: 'مثال: كريم بن علي',
    phoneLabel: 'رقم الهاتف',
    phonePlaceholder: 'مثال: 0772281897',
    qtyLabel: 'الكمية (عدد الآجر)',
    orderTotalLabel: 'إجمالي الطلبية',
    addressLabel: 'عنوان التوصيل / الورشة',
    addressPlaceholder: 'الحي، البلدية، الولاية',
    noteLabel: 'ملاحظات التوصيل (اختياري)',
    notePlaceholder: 'توقيت التفريغ المفضل أو تفاصيل الطريق...',
    submittingOrder: 'جاري إرسال الطلبية...',
    confirmOrderBtn: 'تأكيد الطلبية',
    connectingGoogle: 'جاري الاتصال بحساب Google...',
    signInToConfirm: 'سجل الدخول بحساب Google لتأكيد الطلبية',
    yourCommandsTitle: 'طلبياتك السابقة',
    ordersCountSingular: 'طلبية',
    ordersCountPlural: 'طلبيات',
    signInToTrack: 'سجل الدخول بحساب Google لمتابعة طلبياتك وحالة الشحن.',
    noOrdersYet: 'لا توجد طلبيات مسجلة بعد.',
    noOrdersSub: 'ستظهر طلبياتك المؤكدة هنا مع حالة التجهيز والتوصيل.',
    bricksWord: 'آجرة',
    ratingsKicker: 'آراء وتقييمات الزبائن',
    ratingsTitle: 'تقييم جودة الآجر وخدمة التوصيل',
    goodsScoreLabel: 'تقييم المنتوج:',
    serviceScoreLabel: 'تقييم الخدمة:',
    reviewsSingular: 'تقييم',
    reviewsPlural: 'تقييمات',
    rateTitle: 'قيّم منتوجنا وخدمتنا',
    reviewSavedMsg: 'شكراً لك! تم نشر تقييمك بنجاح.',
    yourNameLabel: 'الاسم',
    yourNamePlaceholder: 'مثال: ياسين م.',
    brickQualityLabel: 'جودة الآجر',
    serviceDeliveryLabel: 'الخدمة والتوصيل',
    reviewCommentLabel: 'تعليقك',
    reviewCommentPlaceholder: 'شاركنا تجربتك مع صلابة الآجر ودقة موعد التوصيل...',
    publishingReview: 'جاري النشر...',
    publishRatingBtn: 'نشر التقييم',
    signInToRate: 'سجل الدخول بـ Google لإضافة تقييم',
    noReviewsYet: 'لا توجد تقييمات بعد. كن أول من يقيّم آجر مومافي.',
    contactKicker: 'التواصل المباشر',
    contactTitle: 'تواصل مع مصنع ومبيعات مومافي',
    directSalesLine: 'هاتف المبيعات المباشر',
    accountingEmailLabel: 'البريد الإلكتروني والمحاسبة',
    yardLocationLabel: 'موقع المصنع',
    dispatchHoursLabel: 'أوقات العمل والتسليم',
    footerSub: 'آجر الحجر والإسمنت · البيضاء برج - سطيف',
    adminDeskTitle: 'مكتب المحاسب والإدارة',
    previewStorefront: 'معاينة واجهة الزبائن',
    adminOverviewKicker: 'ملخص المبيعات والمداخيل',
    adminOverviewTitle: 'إحصائيات اليوم، المداخيل والمخزون',
    soldTodayLabel: 'مبيعات اليوم',
    todaysIncomeLabel: 'مداخيل اليوم',
    totalIncomeLabel: 'إجمالي المداخيل',
    yardStockLabel: 'رصيد المخزون بالمصنع',
    clientRatingsKpiLabel: 'تقييمات الزبائن',
    ordersWord: 'طلبيات',
    producedWord: 'منتجة',
    totalWord: 'إجمالي',
    priceManagerTitle: 'تحديد سعر الآجرة الواحدة',
    priceManagerSub: 'يمكن للمحاسب تعديل سعر الوحدة في الموقع (الافتراضي: 30 دج).',
    currentPriceLabel: 'السعر النشط حالياً',
    newPriceLabel: 'السعر الجديد للآجرة (دج)',
    savePriceBtn: 'تحديث السعر',
    savingPriceBtn: 'جاري الحفظ...',
    priceSavedMsg: 'تم تحديث سعر الآجرة في واجهة الزبائن.',
    diagramTitle: 'مخطط الإنتاج والمبيعات',
    diagramSub: 'مقارنة بين كمية الآجر المصنوع والمباع خلال الأيام الأخيرة',
    bricksMadeLegend: 'الآجر المصنوع',
    bricksSoldLegend: 'الآجر المباع',
    selectedDateLabel: 'التاريخ المحدد',
    producedLabel: 'المصنوع',
    soldLabel: 'المباع',
    salesCostLabel: 'المبيعات / التكلفة',
    recordedBatchesTitle: 'سجل دفعات الإنتاج المسجلة',
    noBatchesYet: 'لا توجد دفعات إنتاج مسجلة بعد. أضف أول دفعة من النموذج المجاور.',
    costLabel: 'التكلفة',
    insertProdTitle: 'إدخال بيانات الإنتاج اليومي',
    insertProdSub: 'أدخل عدد الآجر المصنوع وتكلفة الدفعة لتحديث المخطط والمخزون.',
    batchSavedMsg: 'تم تسجيل دفعة الإنتاج بنجاح.',
    prodDateLabel: 'تاريخ الإنتاج',
    bricksMadeLabel: 'عدد الآجر المصنوع',
    batchCostLabel: 'تكلفة الإنتاج (دج)',
    kilnNoteLabel: 'ملاحظة الإنتاج / المحاسبة',
    kilnNotePlaceholder: 'مثال: دفعة الصباح، خلطة الحصى والإسمنت...',
    netMarginLabel: 'صافي الفارق المحاسبي (الإجمالي)',
    insertBatchBtn: 'إضافة إلى السجل والمخطط',
    savingBatchBtn: 'جاري التسجيل...',
    ordersLedgerTitle: 'سجل طلبيات الزبائن ومعلومات الاتصال',
    totalRecordedOrdersSuffix: 'طلبية مسجلة إجمالاً',
    searchPlaceholder: 'ابحث بالاسم، الهاتف، أو العنوان...',
    allFilter: 'الكل',
    noMatchingOrders: 'لا توجد طلبيات تطابق هذا البحث.',
    colDate: 'التاريخ',
    colCustomer: 'الزبون',
    colContact: 'معلومات الاتصال',
    colAddress: 'عنوان التوصيل',
    colBricks: 'الكمية',
    colTotal: 'المبلغ (دج)',
    colStatus: 'الحالة',
    adminRatingsTitle: 'تقييمات الزبائن للمنتوج والخدمات',
    noClientRatingsAdmin: 'لم يتم إرسال أي تقييمات بعد.',
    statusLabels: {
      pending: 'قيد الانتظار',
      confirmed: 'تم التأكيد',
      dispatched: 'في الطريق',
      delivered: 'تم التسليم',
    },
    statusShort: {
      pending: 'انتظار',
      confirmed: 'مؤكد',
      dispatched: 'مشحون',
      delivered: 'مُسلّم',
    },
  },
};
