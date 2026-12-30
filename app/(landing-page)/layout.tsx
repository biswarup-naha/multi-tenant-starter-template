import { Footer } from "@/components/footer";
import { LandingPageHeader } from "@/components/landing-page-header";

export default function Layout(props: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <LandingPageHeader
        items={[
          { title: "Home", href: "/" },
          { title: "Features", href: "/#features" },
          { title: "Pricing", href: "/#pricing" },
          { title: "Github", href: "https://youtu.be/dQw4w9WgXcQ", external: true },
        ]}
      />
      <main className="flex-1">{props.children}</main>
      <Footer
        builtBy="Better Auth"
        builtByLink="https://better-auth.com/"
        githubLink="https://youtu.be/dQw4w9WgXcQ"
        twitterLink="https://twitter.com/"
        linkedinLink="linkedin.com/company/"
      />
    </div>
  );
}
