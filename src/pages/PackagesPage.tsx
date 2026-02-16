import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/services/mockApi";
import { useAuth } from "@/contexts/AuthContext";
import { DataPackage } from "@/types/models";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wifi, Search, Zap, Globe, Star, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const categoryIcons: Record<string, typeof Wifi> = {
  reguler: Wifi,
  promo: Zap,
  unlimited: Star,
  roaming: Globe,
};

const categoryLabels: Record<string, string> = {
  all: "Semua",
  reguler: "Reguler",
  promo: "Promo",
  unlimited: "Unlimited",
  roaming: "Roaming",
};

const PackagesPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [packages, setPackages] = useState<DataPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedPkg, setSelectedPkg] = useState<DataPackage | null>(null);
  const [buying, setBuying] = useState(false);
  const [buySuccess, setBuySuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("GoPay");

  useEffect(() => {
    api.getPackages().then((data) => {
      setPackages(data);
      setLoading(false);
    });
  }, []);

  const filtered = packages.filter((p) => {
    const matchCategory = category === "all" || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleBuy = async () => {
    if (!user || !selectedPkg) return;
    setBuying(true);
    await api.createTransaction({
      userId: user.id,
      packageId: selectedPkg.id,
      packageName: selectedPkg.name,
      quota: selectedPkg.quota,
      price: selectedPkg.price,
      paymentMethod,
      phoneNumber: user.phone,
    });
    setBuying(false);
    setBuySuccess(true);
    toast({ title: "Pembelian Berhasil! 🎉", description: `${selectedPkg.name} telah aktif di nomor ${user.phone}` });
  };

  const closeDialog = () => {
    setSelectedPkg(null);
    setBuySuccess(false);
    setPaymentMethod("GoPay");
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-display font-bold">Paket Data</h1>
        <p className="text-muted-foreground mt-1">Pilih paket terbaik untuk kebutuhan Anda</p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Cari paket..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 h-11" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {Object.entries(categoryLabels).map(([key, label]) => (
            <Button
              key={key}
              variant={category === key ? "default" : "outline"}
              size="sm"
              onClick={() => setCategory(key)}
              className={category === key ? "gradient-primary text-primary-foreground" : ""}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((pkg, i) => {
              const Icon = categoryIcons[pkg.category] || Wifi;
              return (
                <motion.div
                  key={pkg.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="relative overflow-hidden shadow-card hover:shadow-glow transition-all hover:-translate-y-1 cursor-pointer group"
                    onClick={() => setSelectedPkg(pkg)}
                  >
                    {pkg.popular && (
                      <div className="absolute top-3 right-3">
                        <Badge className="gradient-primary text-primary-foreground border-0 text-xs">Populer</Badge>
                      </div>
                    )}
                    <CardContent className="p-5">
                      <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:animate-pulse-glow transition-all">
                        <Icon className="w-5 h-5 text-primary-foreground" />
                      </div>
                      <h3 className="font-display font-bold text-lg">{pkg.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{pkg.description}</p>
                      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{pkg.quota}</span>
                        <span>•</span>
                        <span>{pkg.duration}</span>
                        <span>•</span>
                        <span>{pkg.speed}</span>
                      </div>
                      <div className="mt-4 flex items-end justify-between">
                        <p className="text-2xl font-display font-bold text-primary">
                          Rp {pkg.price.toLocaleString("id-ID")}
                        </p>
                        <Button size="sm" className="gradient-primary text-primary-foreground">Beli</Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {filtered.length === 0 && !loading && (
        <p className="text-center text-muted-foreground py-12">Tidak ada paket yang ditemukan</p>
      )}

      {/* Purchase Dialog */}
      <Dialog open={!!selectedPkg} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-md">
          {!buySuccess ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display">Konfirmasi Pembelian</DialogTitle>
                <DialogDescription>Pastikan detail pembelian Anda sudah benar</DialogDescription>
              </DialogHeader>
              {selectedPkg && (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-secondary/50 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Paket</span>
                      <span className="font-semibold">{selectedPkg.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Kuota</span>
                      <span>{selectedPkg.quota}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Durasi</span>
                      <span>{selectedPkg.duration}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Nomor</span>
                      <span>{user?.phone}</span>
                    </div>
                    <hr className="border-border" />
                    <div className="flex justify-between">
                      <span className="font-semibold">Total</span>
                      <span className="text-lg font-display font-bold text-primary">
                        Rp {selectedPkg.price.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Metode Pembayaran</label>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GoPay">GoPay</SelectItem>
                        <SelectItem value="OVO">OVO</SelectItem>
                        <SelectItem value="DANA">DANA</SelectItem>
                        <SelectItem value="ShopeePay">ShopeePay</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={closeDialog}>Batal</Button>
                <Button onClick={handleBuy} disabled={buying} className="gradient-primary text-primary-foreground">
                  {buying ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {buying ? "Memproses..." : "Bayar Sekarang"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <div className="text-center py-6 space-y-4">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
                <CheckCircle2 className="w-16 h-16 text-accent mx-auto" />
              </motion.div>
              <h3 className="text-xl font-display font-bold">Pembelian Berhasil!</h3>
              <p className="text-muted-foreground">Paket {selectedPkg?.name} telah aktif</p>
              <Button onClick={closeDialog} className="gradient-primary text-primary-foreground">Tutup</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PackagesPage;
