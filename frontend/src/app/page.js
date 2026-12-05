// DEFINES THE HOME PAGE - All users, logged in or not, can view the shop.
import { redirect } from "next/navigation";

export default function HomePage() {
    redirect("/shop");
}
