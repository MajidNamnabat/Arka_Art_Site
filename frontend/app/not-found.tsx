import Link from "next/link";
import { Photo } from "@/components/ui";
export default function Missing() {
  return (
    <section className="narrow">
      <h1>۴۰۴ · صفحه پیدا نشد</h1>
      <p>ممکن است نشانی تغییر کرده باشد.</p>
      <div className="actions">
        <Link prefetch={false} className="btn" href="/">
          خانه
        </Link>
        <Link prefetch={false} href="/shop">
          مشاهده فروشگاه
        </Link>
      </div>
      <Photo id={6} label="هلال" />
    </section>
  );
}
