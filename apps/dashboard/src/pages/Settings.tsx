import { useAuth } from "@/lib/auth";

export default function Settings() {
  const { session, signOut } = useAuth();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">الإعدادات</h1>

      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">الحساب الحالي</p>
        <p className="mt-2 font-medium">{session?.user.email}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          الصلاحية تُقرأ من قاعدة البيانات عند كل طلب، وتغييرها يسري فورًا.
        </p>
        <button
          type="button"
          onClick={() => void signOut()}
          className="mt-4 rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:border-destructive hover:text-destructive"
        >
          تسجيل الخروج
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">مصدر البيانات</p>
        <p className="mt-2">
          كل ما في هذه اللوحة يأتي من واجهة <span className="font-mono text-xs">/api/admin</span> في تطبيق
          الـ API، ويتم التحقق من جلسة Supabase عبر ترويسة Bearer. لا تُقرأ الجداول مباشرة من المتصفح.
        </p>
      </div>
    </div>
  );
}
