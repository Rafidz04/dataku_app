import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Mail, Phone, Calendar, Pencil, Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });

  const handleSave = async () => {
    await updateUser(form);
    setEditing(false);
    toast({ title: "Profil Diperbarui", description: "Data profil berhasil disimpan." });
  };

  const handleCancel = () => {
    setForm({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
    setEditing(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-display font-bold">Profil Saya</h1>
        <p className="text-muted-foreground mt-1">Kelola informasi akun Anda</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-display">Informasi Pribadi</CardTitle>
              {!editing ? (
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  <Pencil className="w-4 h-4 mr-2" /> Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-1" /> Batal
                  </Button>
                  <Button size="sm" onClick={handleSave} className="gradient-primary text-primary-foreground">
                    <Save className="w-4 h-4 mr-1" /> Simpan
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20">
                <AvatarFallback className="gradient-primary text-primary-foreground text-2xl font-display font-bold">
                  {user?.avatar}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xl font-display font-bold">{user?.name}</p>
                <p className="text-sm text-muted-foreground">Member sejak {new Date(user?.joinDate || "").toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</p>
              </div>
            </div>

            {/* Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><User className="w-4 h-4" /> Nama Lengkap</Label>
                {editing ? (
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11" />
                ) : (
                  <p className="p-3 rounded-lg bg-secondary/50">{user?.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Mail className="w-4 h-4" /> Email</Label>
                {editing ? (
                  <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11" />
                ) : (
                  <p className="p-3 rounded-lg bg-secondary/50">{user?.email}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Phone className="w-4 h-4" /> Nomor Telepon</Label>
                {editing ? (
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-11" />
                ) : (
                  <p className="p-3 rounded-lg bg-secondary/50">{user?.phone}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Tanggal Bergabung</Label>
                <p className="p-3 rounded-lg bg-secondary/50">
                  {new Date(user?.joinDate || "").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
