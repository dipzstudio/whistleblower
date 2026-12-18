import Link from "next/link";
import { getLang, type P } from "@/lib/page";
import AuthGate from "@/components/AuthGate";
import Form from "@/components/Form";
import FormPage from "@/components/FormPage";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Create an account", "অ্যাকাউন্ট খুলুন") }; }

export default async function Signup({ params }: P) {
  const { t, L } = await getLang(params);
  return (
    <>
    <AuthGate to={L("/account/")} />
    <FormPage
      kicker={t("Create an account", "অ্যাকাউন্ট খুলুন")}
      title={t("Join as a member.", "সদস্য হিসেবে যোগ দিন।")}
      lede={t("An account keeps your donation history in one place and lets us send your receipts.", "অ্যাকাউন্টে আপনার সব দানের হিসাব এক জায়গায় থাকে, আর আমরা রসিদ পাঠাতে পারি।")}
      aside={<p>{t("Already a member? ", "আগেই সদস্য? ")}<Link href={L("/login")}>{t("Sign in", "লগ ইন")}</Link></p>}
    >
      <Form endpoint="/api/auth/signup" wrapData={false} redirect={L("/account/")}
        submit={t("Create account", "অ্যাকাউন্ট খুলুন")} ok="" err={t("Sorry, could not create the account.", "দুঃখিত, অ্যাকাউন্ট খোলা গেল না।")}
        errors={{ exists: t("This email already has an account. Try signing in.", "এই ইমেলে আগেই অ্যাকাউন্ট আছে। লগ ইন করে দেখুন।"), password: t("Password must be at least 8 characters.", "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"), email: t("Please check your email address.", "ইমেল ঠিকানাটি দেখে নিন।") }}
        fields={[
          { name: "name", label: t("Your name", "আপনার নাম"), required: true, auto: "name" },
          { name: "email", label: t("Email", "ইমেল"), type: "email", required: true, auto: "email" },
          { name: "phone", label: t("Phone (optional)", "ফোন (ঐচ্ছিক)"), type: "tel", auto: "tel" },
          { name: "password", label: t("Password (8 or more characters)", "পাসওয়ার্ড (৮ বা তার বেশি অক্ষর)"), type: "password", required: true, auto: "new-password" },
        ]} />
    </FormPage>
    </>
  );
}
