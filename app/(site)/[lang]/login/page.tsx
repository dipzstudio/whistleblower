import Link from "next/link";
import { getLang, type P } from "@/lib/page";
import AuthGate from "@/components/AuthGate";
import Form from "@/components/Form";
import FormPage from "@/components/FormPage";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Sign in", "লগ ইন") }; }

export default async function Login({ params }: P) {
  const { t, L } = await getLang(params);
  return (
    <>
    <AuthGate to={L("/account/")} />
    <FormPage
      kicker={t("Sign in", "লগ ইন")}
      title={t("Welcome back.", "আবার স্বাগতম।")}
      lede={t("Sign in to see your donations and manage your details.", "আপনার দান দেখতে ও তথ্য বদলাতে লগ ইন করুন।")}
      aside={<p>{t("New here? ", "নতুন? ")}<Link href={L("/signup")}>{t("Create an account", "অ্যাকাউন্ট খুলুন")}</Link></p>}
    >
      <Form endpoint="/api/auth/login" wrapData={false} redirect={L("/account/")}
        submit={t("Sign in", "লগ ইন")} ok="" err={t("Sorry, could not sign in.", "দুঃখিত, লগ ইন করা গেল না।")}
        errors={{ credentials: t("Email or password is wrong.", "ইমেল বা পাসওয়ার্ড ভুল।"), email: t("Please check your email address.", "ইমেল ঠিকানাটি দেখে নিন।") }}
        fields={[
          { name: "email", label: t("Email", "ইমেল"), type: "email", required: true, auto: "email" },
          { name: "password", label: t("Password", "পাসওয়ার্ড"), type: "password", required: true, auto: "current-password" },
        ]} />
      <p className="small">{t("Forgot your password? Contact us and we will reset it. Self-service reset is coming.", "পাসওয়ার্ড ভুলে গেছেন? আমাদের জানান, আমরা রিসেট করে দেব। নিজে রিসেটের সুবিধা আসছে।")}</p>
    </FormPage>
    </>
  );
}
