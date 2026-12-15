/**
 * FILE: web/src/lib/types.ts
 * WHAT: TypeScript interfaces for API listings, users, verification, reports and filters.
 */
export type Band = 'safe' | 'caution' | 'high';

export type Group = 'houses' | 'flats' | 'plots' | 'commercial' | 'cars' | 'property';

export interface Factor {
  key: string;
  label: string;
  points: number;
  max: number;
  reason: string;
  evidence: string[];
  status: 'good' | 'warn' | 'bad';
  imageCount?: number;
  median?: number;
  sampleSize?: number;
  matches?: string[];
  romanUrdu?: string[];
  trustScore?: number | null;
  verifiedAdvertiser?: boolean;
  openReports?: number;
}

export interface Spec {
  label: string;
  value: string | number;
}

export interface CarDetails {
  make?: string | null;
  model?: string | null;
  year?: number | string | null;
  mileageKm?: number | null;
  engineCc?: number | null;
  fuel?: string | null;
  transmission?: string | null;
  condition?: string | null;
}

export interface SellerPhone {
  kind: string;
  masked: string;
}

export interface Seller {
  sellerId: number | null;
  name: string;
  agencyName: string | null;
  sellerType: string;
  source: string;
  rating: number | null;
  reviewCount: number;
  marketplaceVerified: boolean;
  trustScore: number | null;
  trustConfidence: number | null;
  trustComponents: Record<string, unknown> | null;
  city: string | null;
  memberSince: string | null;
  activeAds: number | null;
  phones: SellerPhone[];
  verifiedAdvertiser?: boolean;
  isOwner?: boolean;
}

export interface PriceObservation {
  date: string;
  price: number;
  label: string;
  type: string;
}

export interface Listing {
  uid: string;
  source: string;
  sourceLabel: string;
  sourceAdId: string;
  url: string;
  title: string;
  summary: string;
  description?: string;
  price: number;
  currency: string;
  purpose: 'for-sale' | 'for-rent' | string;
  categorySlug: string;
  categoryName: string;
  group: Group;
  groupLabel: string;
  city: string | null;
  location: string | null;
  lat: number | null;
  lng: number | null;
  area: number | null;
  areaLabel: string | null;
  rooms: number | null;
  baths: number | null;
  specs: Spec[];
  car: CarDetails | null;
  imageCount: number;
  representativeImages: boolean;
  imageNote: string | null;
  images: string[];
  cover: string;
  isVerified: boolean;
  sellerName: string | null;
  agencyName: string | null;
  score: number;
  band: Band;
  bandLabel: string;
  bandTone: Band;
  factors: Factor[];
  topReason: string;
  firstSeen: string | null;
  lastSeen: string | null;
  sourceCreatedAt: string | null;
  sourceUpdatedAt: string | null;
  origin?: string;
  isTrufyndAd?: boolean;
  adStatus?: string;
  isOwner?: boolean;
  alertEnabled?: boolean;
  saved: boolean;
  reported: boolean;
  phones?: SellerPhone[];
  seller?: Seller;
  similar?: Listing[];
  priceHistory?: PriceObservation[];
  trackedSince?: string | null;
  lastChecked?: string | null;
  openReports?: number;
  reportsByReason?: Record<string, number>;
  savedAt?: string;
  priceAtSave?: number | null;
  priceChange?: { from: number; to: number; amount: number; percent: number } | null;
  unavailable?: boolean;
}

export interface SearchFilters {
  q?: string;
  group?: string;
  purpose?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  band?: string;
  minScore?: number;
  maxScore?: number;
  source?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface ParsedQuery {
  filters: SearchFilters;
  chips: Array<{ key: string; label: string }>;
  q: string;
  confidence: number;
  original?: string;
}

export interface SearchResponse {
  items: Listing[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  filters: SearchFilters;
  parsed?: ParsedQuery | null;
  relaxed?: boolean;
}

export interface HomeData {
  stats: {
    listings: number;
    checked: number;
    high_risk: number;
    safe: number;
    sellers: number;
    verified_sellers: number;
    cities: number;
    last_updated: string;
    avg_score: number;
  };
  picks: Listing[];
  risky: Listing[];
  sources: Array<{ source: string; source_label: string; count: number }>;
  bands: Array<{ band: Band; count: number }>;
  purpose: Array<{ purpose: string; count: number }>;
  cities: Array<{ city: string; count: number }>;
  generatedAt: string;
}

export interface Alert {
  id: number;
  listing_uid: string | null;
  kind: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  listing: { uid: string; title: string; cover: string; score: number; band: Band } | null;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  phone: string | null;
  phoneVerified: boolean;
  emailVerified?: boolean;
  createdAt?: string;
}

export interface UploadResult {
  id: number;
  kind: string;
  originalName: string;
  mimeType: string;
  size: number;
  private: boolean;
  url: string | null;
}

export interface ReportProof {
  id: number;
  name: string;
  mime: string;
  size?: number;
}

export interface PhoneVerificationStatus {
  phone: string | null;
  verified: boolean;
  verifiedAt: string | null;
  pending: { phone: string; expiresAt: string; attempts: number; locked: boolean } | null;
}

export interface CnicStatus {
  submitted: boolean;
  status: 'none' | 'pending' | 'approved' | 'rejected' | string;
  maskedCnic: string | null;
  cnicName: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  submittedAt: string | null;
  updatedAt: string | null;
  phoneVerified: boolean;
  approved: boolean;
  canPostAd: boolean;
}

export interface VerificationStatus {
  phone: PhoneVerificationStatus;
  cnic: CnicStatus;
  canPostAd: boolean;
}

export interface UserAdEdit {
  uid: string;
  title: string;
  description: string;
  purpose: string;
  group: string;
  categorySlug: string;
  categoryName: string;
  price: number;
  city: string | null;
  location: string | null;
  lat: number | null;
  lng: number | null;
  area: number | null;
  areaValue: number | null;
  areaUnit: string | null;
  rooms: number | null;
  baths: number | null;
  images: string[];
  imageIds: number[];
  imageCount: number;
  attrs: Record<string, unknown>;
  car: Record<string, unknown> | null;
  adStatus: string;
  score: number | null;
  band: Band | null;
  factors: Factor[];
  firstSeen?: string | null;
  lastSeen?: string | null;
}

export interface Meta {
  purpose: Array<{ purpose: string; count: number }>;
  groups: Array<{ category_slug: string; category_name: string; count: number }>;
  cities: Array<{ city: string; count: number }>;
  sources: Array<{ source: string; source_label: string; count: number }>;
  bands: Array<{ band: Band; count: number }>;
  priceStats: Array<{ purpose: string; p10: number; p50: number; p90: number }>;
}
