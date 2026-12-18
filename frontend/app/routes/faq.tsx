import { redirect } from "react-router";

export function loader() {
  return redirect("/kontak#faq");
}

export default function FaqRedirectPage() {
  return null;
}
