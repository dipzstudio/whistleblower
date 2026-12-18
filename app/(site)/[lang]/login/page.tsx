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
        errors={{ credentials: t("Username/email or password is wrong.", "ইউজারনেম/ইমেল বা পাসওয়ার্ড ভুল।"), rate: t("Too many tries. Please wait a few minutes.", "অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট অপেক্ষা করুন।") }}
        fields={[
          { name: "identifier", label: t("Email or username", "ইমেল বা ইউজারনেম"), type: "text", required: true, auto: "username" },
          { name: "password", label: t("Password", "পাসওয়ার্ড"), type: "password", required: true, auto: "current-password" },
        ]}
        demo={{ title: t("For review: sample member login", "পর্যালোচনার জন্য: নমুনা সদস্য লগ ইন"), lines: [[t("Username", "ইউজারনেম"), "member1"], [t("Password", "পাসওয়ার্ড"), "member1234"]], fill: t("Fill these in", "এগুলো বসান"), values: { identifier: "member1", password: "member1234" } }} />
      <p className="small">{t("Forgot your password? Contact us and we will reset it. Self-service reset is coming.", "পাসওয়ার্ড ভুলে গেছেন? আমাদের জানান, আমরা রিসেট করে দেব। নিজে রিসেটের সুবিধা আসছে।")}</p>
    </FormPage>
    </>
  );
}
