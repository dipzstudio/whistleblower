import AuthLink from "@/components/AuthLink";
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
      title={t("Create your free account.", "বিনামূল্যে অ্যাকাউন্ট খুলুন।")}
      lede={t("One simple account for everything: donate, start a fundraiser, ask for support and keep track of it all in one place. No special role needed.", "সবকিছুর জন্য একটাই সহজ অ্যাকাউন্ট: দান করুন, তহবিল শুরু করুন, সাহায্য চান, আর সবকিছুর হিসাব এক জায়গায় রাখুন। আলাদা কোনো ভূমিকা লাগে না।")}
      aside={<p>{t("Already have an account? ", "আগেই অ্যাকাউন্ট আছে? ")}<AuthLink href={L("/login")}>{t("Sign in", "লগ ইন")}</AuthLink></p>}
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
