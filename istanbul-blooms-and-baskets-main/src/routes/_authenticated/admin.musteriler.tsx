import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminCard, AdminPage, AdminState } from "@/components/admin/admin-ui";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/musteriler")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const query = useQuery({
    queryKey: ["admin", "customers"],
    queryFn: async () => {
      const [profiles, orders] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(1000),
        supabase.from("orders").select("user_id, total, status").limit(1000),
      ]);
      if (profiles.error) throw profiles.error;
      if (orders.error) throw orders.error;
      return profiles.data.map((p) => {
        const own = orders.data.filter((o) => o.user_id === p.id && o.status !== "cancelled");
        return { ...p, orderCount: own.length, spent: own.reduce((s, o) => s + o.total, 0) };
      });
    },
  });

  return (
    <AdminPage title="Müşteriler" description="Kayıtlı müşterileriniz ve sipariş özetleri">
      <AdminCard className="overflow-x-auto">
        <AdminState loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} />
        {query.data && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ad Soyad</TableHead>
                <TableHead>E-posta</TableHead>
                <TableHead>Telefon</TableHead>
                <TableHead>Üyelik Tarihi</TableHead>
                <TableHead>Sipariş</TableHead>
                <TableHead>Toplam Harcama</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Henüz kayıtlı müşteri yok.</TableCell></TableRow>}
              {query.data.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.full_name || "—"}</TableCell>
                  <TableCell>{c.email || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">{c.phone || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(c.created_at)}</TableCell>
                  <TableCell>{c.orderCount}</TableCell>
                  <TableCell className="whitespace-nowrap font-medium">{formatPrice(c.spent)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AdminCard>
    </AdminPage>
  );
}
