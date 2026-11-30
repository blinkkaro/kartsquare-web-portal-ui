import SelectRoleView from "@/components/pages/selectRole";
import { seoAuth } from "@/lib/seo/buildMetadata";

export const metadata = seoAuth({
  title: "Choose account type",
  description:
    "Choose how you will use kartsquare: as a customer, or as a service provider listing your business.",
});

export default function SelectRole() {
  return <SelectRoleView />;
}
