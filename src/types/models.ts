export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  joinDate: string;
}

export interface DataPackage {
  id: number;
  name: string;
  quota: string;
  duration: string;
  price: number;
  category: "reguler" | "promo" | "unlimited" | "roaming";
  description: string;
  speed: string;
  popular?: boolean;
}

export interface Transaction {
  id: string;
  userId: number;
  packageId: number;
  packageName: string;
  quota: string;
  price: number;
  date: string;
  status: "success" | "pending" | "failed";
  paymentMethod: string;
  phoneNumber: string;
}
