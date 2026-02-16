import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/services/mockApi";
import { Transaction } from "@/types/models";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Wifi, Search, Loader2 } from "lucide-react";

const TransactionsPage = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    api.getTransactions(user.id).then((data) => {
      console.log(data, ">>>>>");
      setTransactions(data);
      setLoading(false);
    });
  }, [user]);

  const filtered = transactions.filter((t) => {
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    const matchSearch =
      t.packageName.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statusLabel = (s: string) =>
    s === "success" ? "Berhasil" : s === "pending" ? "Pending" : "Gagal";
  const statusVariant = (s: string) =>
    s === "success"
      ? ("default" as const)
      : s === "pending"
        ? ("secondary" as const)
        : ("destructive" as const);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-display font-bold">Riwayat Transaksi</h1>
        <p className="text-muted-foreground mt-1">
          Lihat seluruh riwayat pembelian paket data Anda
        </p>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari transaksi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-11"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44 h-11">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="success">Berhasil</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Gagal</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-lg font-display">
              {filtered.length} Transaksi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-left">
                    <th className="pb-3 font-medium">ID</th>
                    <th className="pb-3 font-medium">Paket</th>
                    <th className="pb-3 font-medium">Kuota</th>
                    <th className="pb-3 font-medium">Nomor</th>
                    <th className="pb-3 font-medium">Pembayaran</th>
                    <th className="pb-3 font-medium">Tanggal</th>
                    <th className="pb-3 font-medium">Harga</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-secondary/30 transition-colors"
                    >
                      <td className="py-3 font-mono text-xs">{tx.id}</td>
                      <td className="py-3 font-medium">{tx.packageName}</td>
                      <td className="py-3">{tx.quota}</td>
                      <td className="py-3">{tx.phoneNumber}</td>
                      <td className="py-3">{tx.paymentMethod}</td>
                      <td className="py-3">
                        {new Date(tx.date).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="py-3 font-semibold">
                        Rp {tx.price.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3">
                        <Badge variant={statusVariant(tx.status)}>
                          {statusLabel(tx.status)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {filtered.map((tx, i) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-lg border border-border space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                        <Wifi className="w-4 h-4 text-primary-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">
                          {tx.packageName}
                        </p>
                        <p className="text-xs text-muted-foreground">{tx.id}</p>
                      </div>
                    </div>
                    <Badge variant={statusVariant(tx.status)}>
                      {statusLabel(tx.status)}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <span>Kuota: {tx.quota}</span>
                    <span>Via: {tx.paymentMethod}</span>
                    <span>{new Date(tx.date).toLocaleDateString("id-ID")}</span>
                    <span className="font-semibold text-foreground">
                      Rp {tx.price.toLocaleString("id-ID")}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

            {filtered.length === 0 && (
              <p className="text-center text-muted-foreground py-12">
                Tidak ada transaksi ditemukan
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TransactionsPage;
