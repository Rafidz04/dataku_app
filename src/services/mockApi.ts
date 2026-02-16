import { User, DataPackage, Transaction } from "@/types/models";

// json-server base URL — jalankan: npx json-server --watch db.json --port 3001
const BASE_URL = "http://localhost:3001";

// ============ FALLBACK MOCK DATA (digunakan jika json-server tidak berjalan) ============

const mockUsers: User[] = [
  {
    id: 1,
    name: "Budi Santoso",
    email: "budi@email.com",
    phone: "081234567890",
    avatar: "BS",
    joinDate: "2024-01-15",
  },
  {
    id: 2,
    name: "Siti Rahayu",
    email: "siti@email.com",
    phone: "082198765432",
    avatar: "SR",
    joinDate: "2024-03-22",
  },
  {
    id: 3,
    name: "Ahmad Wijaya",
    email: "ahmad@email.com",
    phone: "085312345678",
    avatar: "AW",
    joinDate: "2024-06-10",
  },
];

const mockPackages: DataPackage[] = [
  {
    id: 1,
    name: "Starter 1GB",
    quota: "1 GB",
    duration: "7 hari",
    price: 15000,
    category: "reguler",
    description: "Paket hemat untuk browsing ringan",
    speed: "Up to 10 Mbps",
  },
  {
    id: 2,
    name: "Basic 3GB",
    quota: "3 GB",
    duration: "30 hari",
    price: 35000,
    category: "reguler",
    description: "Cocok untuk kebutuhan sehari-hari",
    speed: "Up to 15 Mbps",
  },
  {
    id: 3,
    name: "Super 10GB",
    quota: "10 GB",
    duration: "30 hari",
    price: 65000,
    category: "reguler",
    description: "Paket favorit untuk streaming",
    speed: "Up to 25 Mbps",
    popular: true,
  },
  {
    id: 4,
    name: "Mega 25GB",
    quota: "25 GB",
    duration: "30 hari",
    price: 99000,
    category: "reguler",
    description: "Internet super cepat tanpa batas",
    speed: "Up to 50 Mbps",
  },
  {
    id: 5,
    name: "Flash Sale 5GB",
    quota: "5 GB",
    duration: "15 hari",
    price: 25000,
    category: "promo",
    description: "Promo terbatas! Hemat hingga 50%",
    speed: "Up to 20 Mbps",
    popular: true,
  },
  {
    id: 6,
    name: "Weekend 8GB",
    quota: "8 GB",
    duration: "3 hari",
    price: 20000,
    category: "promo",
    description: "Khusus weekend, kuota melimpah",
    speed: "Up to 30 Mbps",
  },
  {
    id: 7,
    name: "Unlimited Lite",
    quota: "Unlimited (FUP 15GB)",
    duration: "30 hari",
    price: 89000,
    category: "unlimited",
    description: "Internet tanpa batas dengan FUP",
    speed: "Up to 30 Mbps",
  },
  {
    id: 8,
    name: "Unlimited Max",
    quota: "Unlimited (FUP 50GB)",
    duration: "30 hari",
    price: 149000,
    category: "unlimited",
    description: "Paket unlimited premium",
    speed: "Up to 100 Mbps",
    popular: true,
  },
  {
    id: 9,
    name: "Roaming Asia",
    quota: "3 GB",
    duration: "7 hari",
    price: 150000,
    category: "roaming",
    description: "Internet di seluruh Asia Tenggara",
    speed: "Up to 10 Mbps",
  },
  {
    id: 10,
    name: "Roaming Global",
    quota: "5 GB",
    duration: "15 hari",
    price: 350000,
    category: "roaming",
    description: "Akses internet di 100+ negara",
    speed: "Up to 15 Mbps",
  },
];

let mockTransactions: Transaction[] = [
  {
    id: "TXN001",
    userId: 1,
    packageId: 3,
    packageName: "Super 10GB",
    quota: "10 GB",
    price: 65000,
    date: "2026-02-10T14:30:00",
    status: "success",
    paymentMethod: "GoPay",
    phoneNumber: "081234567890",
  },
  {
    id: "TXN002",
    userId: 1,
    packageId: 5,
    packageName: "Flash Sale 5GB",
    quota: "5 GB",
    price: 25000,
    date: "2026-02-08T09:15:00",
    status: "success",
    paymentMethod: "OVO",
    phoneNumber: "081234567890",
  },
  {
    id: "TXN003",
    userId: 1,
    packageId: 8,
    packageName: "Unlimited Max",
    quota: "Unlimited (FUP 50GB)",
    price: 149000,
    date: "2026-01-20T18:45:00",
    status: "success",
    paymentMethod: "Bank Transfer",
    phoneNumber: "081234567890",
  },
  {
    id: "TXN004",
    userId: 2,
    packageId: 2,
    packageName: "Basic 3GB",
    quota: "3 GB",
    price: 35000,
    date: "2026-02-12T11:00:00",
    status: "pending",
    paymentMethod: "DANA",
    phoneNumber: "082198765432",
  },
  {
    id: "TXN005",
    userId: 2,
    packageId: 7,
    packageName: "Unlimited Lite",
    quota: "Unlimited (FUP 15GB)",
    price: 89000,
    date: "2026-02-05T16:20:00",
    status: "success",
    paymentMethod: "GoPay",
    phoneNumber: "082198765432",
  },
];

// ============ HELPER: fetch with fallback ============

let jsonServerAvailable: boolean | null = null;

async function checkJsonServer(): Promise<boolean> {
  if (jsonServerAvailable !== null) return jsonServerAvailable;
  try {
    const res = await fetch(`${BASE_URL}/users`, {
      signal: AbortSignal.timeout(2000),
    });
    jsonServerAvailable = res.ok;
  } catch {
    jsonServerAvailable = false;
  }
  console.log(
    `[API] json-server ${jsonServerAvailable ? "✅ terhubung" : "❌ tidak tersedia, menggunakan mock data"}`,
  );
  return jsonServerAvailable;
}

async function fetchOrFallback<T>(
  endpoint: string,
  fallback: () => T,
  options?: RequestInit,
): Promise<T> {
  const available = await checkJsonServer();
  if (available) {
    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn(
        `[API] Fetch gagal untuk ${endpoint}, fallback ke mock:`,
        err,
      );
    }
  }
  // Simulate network delay for mock
  await new Promise((r) => setTimeout(r, 300 + Math.random() * 500));
  return fallback();
}

// ============ API SERVICE ============

export const api = {
  // Auth — json-server tidak punya auth, jadi kita cari user berdasarkan email
  login: async (email: string, password: string): Promise<User | null> => {
    const available = await checkJsonServer();
    if (available) {
      try {
        const res = await fetch(
          `${BASE_URL}/users?email=${encodeURIComponent(email)}`,
        );
        const users = await res.json();
        if (users.length > 0 && password === "password123") {
          const { password: _, ...user } = users[0];
          return user as User;
        }
        return null;
      } catch {
        // fallback
      }
    }
    await new Promise((r) => setTimeout(r, 800));
    const user = mockUsers.find((u) => u.email === email);
    if (user && password === "password123") return user;
    return null;
  },

  // GET /users/:id
  getUser: async (id: number): Promise<User | null> => {
    return fetchOrFallback(
      `/users/${id}`,
      () => mockUsers.find((u) => u.id === id) || null,
    );
  },

  // PATCH /users/:id
  updateUser: async (id: number, data: Partial<User>): Promise<User | null> => {
    return fetchOrFallback(
      `/users/${id}`,
      () => {
        const idx = mockUsers.findIndex((u) => u.id === id);
        if (idx === -1) return null;
        mockUsers[idx] = { ...mockUsers[idx], ...data };
        return mockUsers[idx];
      },
      { method: "PATCH", body: JSON.stringify(data) },
    );
  },

  // GET /packages
  getPackages: async (): Promise<DataPackage[]> => {
    return fetchOrFallback("/packages", () => mockPackages);
  },

  // GET /packages/:id
  getPackageById: async (id: number): Promise<DataPackage | null> => {
    return fetchOrFallback(
      `/packages/${id}`,
      () => mockPackages.find((p) => p.id === id) || null,
    );
  },

  // GET /transactions?userId=:id&_sort=date&_order=desc
  getTransactions: async (userId?: number): Promise<Transaction[]> => {
    try {
      let url = `${BASE_URL}/transactions`;

      if (userId !== undefined) {
        url += `?userId=${Number(userId)}`;
      }

      console.log("Fetching:", url);

      const res = await fetch(url);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data: Transaction[] = await res.json();

      return data.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    } catch (err) {
      console.error("GET transactions error:", err);
      return [];
    }
  },

  // getTransactions: async (userId: number): Promise<Transaction[]> => {
  //   return fetchOrFallback(
  //     `/transactions?userId=${userId}&_sort=date&_order=desc`,
  //     () => mockTransactions.filter((t) => t.userId === userId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  //   );
  // },

  // POST /transactions
  createTransaction: async (
    tx: Omit<Transaction, "id" | "date" | "status">,
  ): Promise<Transaction | null> => {
    try {
      const newTx: Transaction = {
        ...tx,
        userId: Number(tx.userId),
        packageId: Number(tx.packageId),
        id: `TXN${Date.now()}`,
        date: new Date().toISOString(),
        status: "success",
      };

      const res = await fetch(`${BASE_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newTx),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      return await res.json();
    } catch (error) {
      console.error("Error creating transaction:", error);
      return null;
    }
  },

  // createTransaction: async (tx: Omit<Transaction, "id" | "date" | "status">): Promise<Transaction> => {
  //   const newTx: Transaction = {
  //     ...tx,
  //     id: `TXN${String(Date.now()).slice(-6)}`,
  //     date: new Date().toISOString(),
  //     status: "success",
  //   };

  //   return fetchOrFallback(
  //     "/transactions",
  //     () => {
  //       mockTransactions = [newTx, ...mockTransactions];
  //       return newTx;
  //     },
  //     { method: "POST", body: JSON.stringify(newTx) }
  //   );
  // },

  // DELETE /transactions/:id
  deleteTransaction: async (id: string): Promise<boolean> => {
    const available = await checkJsonServer();
    if (available) {
      try {
        const res = await fetch(`${BASE_URL}/transactions/${id}`, {
          method: "DELETE",
        });
        return res.ok;
      } catch {
        /* fallback */
      }
    }
    mockTransactions = mockTransactions.filter((t) => t.id !== id);
    return true;
  },
};
