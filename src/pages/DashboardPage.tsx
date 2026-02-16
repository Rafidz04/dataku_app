import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/services/mockApi";
import { Transaction, DataPackage } from "@/types/models";
import { Wifi, TrendingUp, CreditCard, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [packages, setPackages] = useState<DataPackage[]>([]);

  useEffect(() => {
    if (!user) return;
    api.getTransactions(user.id).then(setTransactions);
    api.getPackages().then(setPackages);
  }, [user]);

  const totalSpent = transactions.filter((t) => t.status === "success").reduce((s, t) => s + t.price, 0);
  const popularPackages = packages.filter((p) => p.popular);

  const stats = [
    { label: "Total Transaksi", value: transactions.length, icon: CreditCard, color: "text-primary" },
    { label: "Total Pengeluaran", value: `Rp ${totalSpent.toLocaleString("id-ID")}`, icon: TrendingUp, color: "text-accent" },
    { label: "Paket Tersedia", value: packages.length, icon: Package, color: "text-gold" },
    { label: "Kuota Aktif", value: "10 GB", icon: Wifi, color: "text-primary" },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-display font-bold">
          Halo, {user?.name?.split(" ")[0]}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">Kelola paket data dan pantau transaksi Anda</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="shadow-card hover:shadow-glow transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className="text-2xl font-display font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Recent Transactions */}
        <Card className="lg:col-span-3 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-display">Transaksi Terkini</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("/transactions")} className="text-primary">
              Lihat Semua
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {transactions.slice(0, 4).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
                    <Wifi className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{tx.packageName}</p>
                    <p className="text-xs text-muted-foreground">{new Date(tx.date).toLocaleDateString("id-ID")}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">Rp {tx.price.toLocaleString("id-ID")}</p>
                  <Badge variant={tx.status === "success" ? "default" : tx.status === "pending" ? "secondary" : "destructive"} className="text-xs">
                    {tx.status === "success" ? "Berhasil" : tx.status === "pending" ? "Pending" : "Gagal"}
                  </Badge>
                </div>
              </div>
            ))}
            {transactions.length === 0 && <p className="text-center text-muted-foreground py-8">Belum ada transaksi</p>}
          </CardContent>
        </Card>

        {/* Popular Packages */}
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader>
            <CardTitle className="text-lg font-display">Paket Populer 🔥</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {popularPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="p-3 rounded-lg border border-border hover:border-primary/50 hover:shadow-glow transition-all cursor-pointer"
                onClick={() => navigate("/packages")}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-sm">{pkg.name}</p>
                  <Badge variant="secondary" className="text-xs">{pkg.category}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{pkg.quota} • {pkg.duration}</p>
                <p className="text-primary font-bold mt-1">Rp {pkg.price.toLocaleString("id-ID")}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
