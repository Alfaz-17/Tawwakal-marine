import mongoose, { Schema, model, models, type Model } from 'mongoose';

const UserSchema = new Schema<any>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true });

export const User: Model<any> = (models?.User as Model<any>) || model<any>('User', UserSchema);

const CategorySchema = new Schema<any>({
  name: { type: String, required: true },
  slug: { type: String, unique: true, sparse: true },
  previousSlugs: [{ type: String, index: true }],
  coreCategory: { 
    type: String, 
    enum: ['Industrial Automation', 'Marine Automation', 'Marine & Industrial Automation'],
    default: 'Industrial Automation',
    index: true 
  },
  division: { 
    type: String, 
    enum: ['industrial', 'marine', 'both', 'general'], 
    default: 'both' 
  },
  displayOrder: { type: Number, default: 0 },
  description: { type: String },
  image: { type: String },
  metaTitle: { type: String },
  metaDescription: { type: String },
  h1Heading: { type: String },
  keywords: [{ type: String }],
  seoUpdatedAt: { type: Date }
}, { timestamps: true });

CategorySchema.pre('save', function(this: any) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  }
});

export const Category: Model<any> = (models?.Category as Model<any>) || model<any>('Category', CategorySchema);

const ProductSchema = new Schema<any>({
  title: { type: String, required: true },
  slug: { type: String, unique: true, sparse: true },
  previousSlugs: [{ type: String, index: true }],
  partNumber: { type: String, trim: true, index: true }, // Exact manufacturer part code (e.g. 6ES7315-2EH14-0AB0)
  modelNumber: { type: String, trim: true },             // Model designation (e.g. S7-300 CPU 315)
  metaTitle: { type: String },
  metaDescription: { type: String },
  description: { type: String },
  category: { type: Schema.Types.ObjectId, ref: 'Category' },
  coreCategory: { type: String, index: true },
  division: { 
    type: String, 
    enum: ['industrial-automation', 'marine-automation', 'both'], 
    default: 'both',
    index: true
  },
  brand: { type: Schema.Types.ObjectId, ref: 'Brand' },
  brandName: { type: String, index: true }, // Fallback for quick search & display
  condition: { 
    type: String, 
    enum: ['new-unused', 'refurbished-tested', 'brand-new-sealed', 'new-open-box', 'used-tested', 'reconditioned'], 
    default: 'refurbished-tested' 
  },
  testingStatus: { type: String, default: '' },
  warranty: { type: String, default: '29 days' },
  currency: { type: String, default: 'INR' },
  priceValidUntil: { type: Date },
  stockQuantity: { type: Number, min: 0 },
  leadTime: { type: String, default: '' },
  testMethod: { type: String, default: '' },
  gtin: { type: String, trim: true },
  countryOfOrigin: { type: String, default: '' },
  weight: { type: String, default: '' },
  dimensions: { type: String, default: '' },
  hardwareRevision: { type: String, default: '' },
  firmwareRevision: { type: String, default: '' },
  approvals: [{ type: String }],
  replaces: [{ type: String }],
  successorParts: [{ type: String }],
  relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  focusKeyword: { type: String, default: '' },
  secondaryKeywords: [{ type: String }],
  alternatePartNumbers: [{ type: String }],
  altPartNumbers: [{ type: String }],
  summary: { type: String, default: '' },
  faq: [{ question: String, answer: String }],
  imageAlts: [{ type: String }],
  canonicalOverride: { type: String, default: '' },
  noindex: { type: Boolean, default: false },
  seoApproved: { type: Boolean, default: false },
  seoLastUpdated: { type: Date },
  seoGeneratedAt: { type: Date },
  seoPromptVersion: { type: String, default: '' },
  originLocation: { type: String, default: 'Bhavnagar / Alang Stock Hub' },
  specifications: { type: Schema.Types.Mixed },
  keywords: [{ type: String }],
  sku: { type: String, index: true },
  price: { type: Number, default: 0 },
  availability: { type: String, enum: ['in-stock', 'out-of-stock', 'on-demand'], default: 'in-stock' },
  status: {
    type: String,
    enum: ['research-candidate', 'verified', 'published', 'archived'],
    default: 'published',
    index: true
  },
  datasheetUrl: { type: String },
  verificationSource: { type: String },
  verifiedAt: { type: Date },
  imageRightsConfirmed: { type: Boolean, default: false },
  imageSource: { type: String },
  image: { type: String, default: '/product-placeholder.webp' },
  images: [{ type: String }],
  featured: { type: Boolean, default: false },
  reviews: [{
    userName: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    date: { type: Date, default: Date.now },
    isVerified: { type: Boolean, default: false }
  }],
  questions: [{
    question: String,
    answer: String,
    userName: String,
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// Compound text index for lightning fast B2B search by Part #, Model, Title, Brand, SKU
ProductSchema.index({
  partNumber: 'text',
  modelNumber: 'text',
  title: 'text',
  brandName: 'text',
  sku: 'text',
  keywords: 'text'
});

// High-speed sorting & filtering indexes for catalog queries
ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ brand: 1, createdAt: -1 });
ProductSchema.index({ division: 1, createdAt: -1 });
ProductSchema.index({ featured: 1, createdAt: -1 });
ProductSchema.index({ createdAt: -1 });

const preSaveProduct = function(this: any) {
  if (!this.slug && this.title) {
    const slugSeed =
      this.partNumber && !String(this.title).toLowerCase().includes(String(this.partNumber).toLowerCase())
        ? `${this.brandName || ''} ${this.partNumber} ${this.title}`
        : `${this.brandName || ''} ${this.title}`;
    this.slug = slugSeed
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  if (this.condition === 'new-unused') {
    if (this.testingStatus === '100% Bench & I/O Tested') this.testingStatus = '';
    if (this.warranty === '12 Months Technical Warranty') this.warranty = '29 days';
  }
  if (!this.warranty || !String(this.warranty).trim()) {
    this.warranty = '29 days';
  }
};

ProductSchema.pre('save', preSaveProduct);

export const Product: Model<any> = (models?.Product as Model<any>) || model<any>('Product', ProductSchema);

const SearchConsoleConnectionSchema = new Schema<any>({
  propertyUrl: { type: String, required: true },
  encryptedRefreshToken: { type: String, required: true },
  connectedBy: { type: String, default: '' },
  connectedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export const SearchConsoleConnection: Model<any> = (models?.SearchConsoleConnection as Model<any>) || model<any>('SearchConsoleConnection', SearchConsoleConnectionSchema);

const BrandSchema = new Schema<any>({
  name: { type: String, required: true },
  logo: { type: String },
  description: { type: String }
}, { timestamps: true });

export const Brand: Model<any> = (models?.Brand as Model<any>) || model<any>('Brand', BrandSchema);

const BlogSchema = new Schema<any>({
  title: { type: String, required: true },
  slug: { type: String, unique: true, sparse: true },
  excerpt: { type: String },
  content: { type: String },
  image: { type: String },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

const preSaveBlog = function(this: any) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  }
  if (this.condition === 'new-unused') {
    if (this.testingStatus === '100% Bench & I/O Tested') this.testingStatus = '';
    if (this.warranty === '12 Months Technical Warranty') this.warranty = '29 days';
  }
  if (!this.warranty || !String(this.warranty).trim()) {
    this.warranty = '29 days';
  }
};

BlogSchema.pre('save', preSaveBlog);

export const Blog: Model<any> = (models?.Blog as Model<any>) || model<any>('Blog', BlogSchema);

const OrderItemSchema = new Schema<any>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: false },
  productTitle: { type: String, required: true },
  partNumber: { type: String },
  modelNumber: { type: String },
  preferredCondition: { type: String },
  quantity: { type: Number, required: true, default: 1, min: 1 }
});

const OrderAttachmentSchema = new Schema<any>({
  name: { type: String, required: true },
  url: { type: String, required: true },
  mimeType: { type: String },
  size: { type: Number }
}, { _id: false });

const OrderSchema = new Schema<any>({
  customerName: { type: String, required: true },
  customerPhone: { type: String },
  customerEmail: { type: String },
  companyName: { type: String },               // B2B Company / Ship Management
  vesselName: { type: String },                // Vessel Name (for marine deliveries)
  imoNumber: { type: String },                 // IMO number for ship identification
  deliveryCountry: { type: String },           // Target country
  deliveryPort: { type: String },              // Target port / city (e.g. Singapore, Alang, Rotterdam)
  requiredDate: { type: String },              // Requested delivery deadline
  urgency: { 
    type: String, 
    enum: ['standard', 'urgent', 'vessel-breakdown'], 
    default: 'standard' 
  },
  partListText: { type: String },              // Free-form RFQ notes or BOM
  items: [OrderItemSchema],
  attachments: [OrderAttachmentSchema],
  status: { 
    type: String, 
    enum: [
      'new',
      'pending',
      'under-review',
      'supplier-verification',
      'quotation-prepared',
      'quotation-sent',
      'quoted',
      'negotiation',
      'confirmed',
      'completed',
      'won',
      'lost',
      'cancelled',
    ],
    default: 'pending'
  },
  notes: { type: String }
}, { timestamps: true });

export const Order: Model<any> = (models?.Order as Model<any>) || model<any>('Order', OrderSchema);

const StockRecordSchema = new Schema<any>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  quantity: { type: Number, default: 0, min: 0 },
  condition: {
    type: String,
    enum: ['new-unused', 'refurbished-tested', 'brand-new-sealed', 'new-open-box', 'used-tested', 'reconditioned'],
    default: 'refurbished-tested'
  },
  location: { type: String, trim: true },
  serialNumber: { type: String, trim: true },
  testingNotes: { type: String },
  verifiedAt: { type: Date }
}, { timestamps: true });

export const StockRecord: Model<any> = (models?.StockRecord as Model<any>) || model<any>('StockRecord', StockRecordSchema);

const SupplierOfferSchema = new Schema<any>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  supplierName: { type: String, required: true, trim: true },
  supplierContact: { type: String, trim: true },
  condition: { type: String, default: 'used-tested' },
  unitCost: { type: Number, min: 0 },
  currency: { type: String, default: 'USD' },
  leadTimeDays: { type: Number, min: 0 },
  moq: { type: Number, default: 1, min: 1 },
  notes: { type: String },
  lastCheckedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export const SupplierOffer: Model<any> = (models?.SupplierOffer as Model<any>) || model<any>('SupplierOffer', SupplierOfferSchema);

const SettingsSchema = new Schema<any>({
  autoBackgroundRemoval: { type: Boolean, default: false },
  applyWatermark: { type: Boolean, default: true },
  watermarkText: { type: String, default: 'Tawwakal Automation' },
  geminiModel: { type: String, default: 'gemini-2.5-flash' }
}, { timestamps: true });

export const Settings: Model<any> = (models?.Settings as Model<any>) || model<any>('Settings', SettingsSchema);

const ChatRateLimitSchema = new Schema<any>({
  ip: { type: String, required: true },
  count: { type: Number, default: 0 },
  date: { type: String, required: true }
});

export const ChatRateLimit: Model<any> = (models?.ChatRateLimit as Model<any>) || model<any>('ChatRateLimit', ChatRateLimitSchema);
