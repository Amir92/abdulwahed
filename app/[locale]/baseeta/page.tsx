import { Link } from "@/i18n/navigation";

import { HeaderV2 } from "@/components/header-v2";
import { Footer } from "@/components/footer";
import { BottomNav } from "@/components/bottom-nav";
import { Button } from "@/components/ui/button";

export default function BaseetaPage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <HeaderV2 />
      <main className="mx-auto max-w-2xl px-4 py-12 text-center space-y-6">
        <span className="inline-block rounded-xl bg-gradient-to-br from-[#6bc0bd] to-[#5aaf9e] px-4 py-2 text-lg font-bold text-white">
          Baseeta
        </span>
        <h1 className="text-2xl font-bold text-foreground">Split your purchases with Baseeta</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Pay in installments with your card at checkout. Select Baseeta as your payment method,
          enter your card details, and complete payment securely through Payfort.
        </p>
        <Button asChild className="bg-gradient-to-r from-[#6bc0bd] to-[#5aaf9e] text-white">
          <Link href="/">Continue shopping</Link>
        </Button>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
