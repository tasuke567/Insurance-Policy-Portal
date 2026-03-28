export interface User {
  id: number;
  email: string;
  name: string;
  role: 'customer' | 'admin';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Product {
  id: number;
  name: string;
  type: 'life' | 'health' | 'accident' | 'savings';
  premium: number;          // annual premium (THB)
  coverage: number;         // sum insured (THB)
  description: string;
  image: string;
  features: string[];
}

export interface Policy {
  id: number;
  userId: number;
  productId: number;
  product?: Product;
  policyNumber: string;
  status: 'active' | 'pending' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  premium: number;
  coverage: number;
  beneficiaryName: string;
  beneficiaryRelation: string;
}

export interface PolicyApplication {
  // Step 1: Personal Info
  firstName: string;
  lastName: string;
  birthDate: string;
  idCardNumber: string;
  phone: string;
  address: string;
  // Step 2: Plan Selection
  productId: number;
  paymentFrequency: 'monthly' | 'quarterly' | 'annual';
  // Step 3: Beneficiary
  beneficiaryName: string;
  beneficiaryRelation: string;
}

export interface Inquiry {
  id?: number;
  userId?: number;
  name: string;
  email: string;
  phone: string;
  productId: number;
  message: string;
  createdAt?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export type PolicyStatus = Policy['status'];
export type ProductType = Product['type'];
