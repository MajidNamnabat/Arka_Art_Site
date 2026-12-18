import { dashboard, session } from "@/lib/db";
import Admin from "./panel";
import "./admin.css";
export const metadata = {
  title: "مدیریت استودیو",
  robots: { index: false, follow: false },
};
export default async function AdminPage() {
  return <Admin data={(await session()) ? dashboard() : null} />;
}
