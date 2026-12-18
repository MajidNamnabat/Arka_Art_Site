import Link from "next/link";
import { icons, items } from "@/catalog";
export type Product = (typeof items)[number] & { image: number; stock: number };
export const fa = (n: number) => n.toLocaleString("fa-IR");
export const money = (n: number) => fa(n) + " تومان";
export function Icon({ i }: { i: number }) {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[i]} />
    </svg>
  );
}
export function Photo({
  id,
  label = "",
  priority = false,
  sizes = "(max-width: 689px) 91vw, 50vw",
}: {
  id: number;
  label?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <span className="photo">
      <img
        alt={label}
        decoding="async"
        srcSet={
          id > 100
            ? undefined
            : `/images/thumb/${id}-224.webp 224w, /images/thumb/${id}-384.webp 384w, ${id > 0 && id < 4 ? `/images/thumb/${id}-416.webp 416w, ` : ""}/images/${id}.webp ${id < 4 ? 621 : 412}w`
        }
        sizes={id > 100 ? undefined : sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        src={id > 100 ? "/media/" + id : "/images/" + id + ".webp"}
      />
    </span>
  );
}
export function Card({
  id,
  name,
  href,
  price,
}: {
  id: number;
  name: string;
  href: string;
  price?: number;
}) {
  return (
    <Link prefetch={false} className="card" href={href}>
      <Photo
        id={id}
        sizes={
          price
            ? "(max-width:689px) 45vw,(max-width:999px) 30vw, (max-width:1420px) 23vw, 306px"
            : id > 0 && id < 4
              ? "(max-width:689px) 91vw, min(30vw, 413px)"
              : undefined
        }
      />
      <strong>
        {name}
        <Icon i={4} />
      </strong>
      {price && <span>{money(price)}</span>}
    </Link>
  );
}
export function Grid({ list }: { list: Product[] }) {
  return (
    <div className="grid products">
      {list.map((p) => (
        <Card key={p.id} {...p} id={p.image} href={"/product/" + p.slug} />
      ))}
    </div>
  );
}
export function Crumb({
  name,
  parent = "خانه",
  href = "/",
}: {
  name: string;
  parent?: string;
  href?: string;
}) {
  return (
    <div className="crumb">
      <Link prefetch={false} href={href}>
        {parent}
      </Link>
      　 /　 {name}
    </div>
  );
}
export function Feature({
  primary = false,
  tag,
  title,
  text,
  id,
  href,
  cta,
}: {
  primary?: boolean;
  tag: string;
  title: string;
  text: string;
  id: number;
  href: string;
  cta: string;
}) {
  return (
    <section className="feature">
      <Photo id={id} label={title} />
      <div>
        <div className="eyebrow">{tag}</div>
        {primary ? <h1>{title}</h1> : <h2>{title}</h2>}
        <p>{text}</p>
        <Link prefetch={false} className="link" href={href}>
          {cta} ←
        </Link>
      </div>
    </section>
  );
}
