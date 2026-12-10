import React, { useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Globe2,
  Linkedin,
  Mail,
  MessageCircle,
  Youtube
} from "lucide-react";
import { CurrencyCode } from "../lib/api";
import { PublicPageId } from "./CorporateNavbar";
import { CubeMark } from "./CubeMark";
import { PolicyDocKey } from "./GovernancePolicySection";

interface PublicFooterProps {
  onNavigatePage: (page: PublicPageId) => void;
  onSelectCatalogTab: (tab: "saas" | "custom") => void;
  onSelectPlatformLayer: (layer: "l1" | "l2" | "l3" | "l4") => void;
  onOpenPolicy: (doc: Exclude<PolicyDocKey, null>) => void;
  onEnlist: (planTier?: string, note?: string, prefillEmail?: string) => void;
  onGoLogin: () => void;
  onGoSignUp: () => void;
  onTrySandbox: () => void;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
}

const SOCIAL_CHANNELS = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/ninecube-digital",
    handle: "LinkedIn",
    icon: Linkedin,
    external: true
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@ninecubedigital",
    handle: "YouTube",
    icon: Youtube,
    external: true
  },
  {
    name: "Email our team",
    href: "mailto:hello@ninecube.digital",
    handle: "Email",
    icon: Mail,
    external: false
  }
];

const REGIONS = ["Bangladesh", "India", "Sri Lanka", "Pakistan", "Nepal"];

type FooterItem = {
  label: string;
  href?: string;
  accent?: boolean;
  dialog?: boolean;
  external?: boolean;
  onClick?: (event: React.MouseEvent) => void;
};

export function PublicFooter({
  onNavigatePage,
  onSelectCatalogTab,
  onSelectPlatformLayer,
  onOpenPolicy,
  onEnlist,
  onGoLogin,
  onGoSignUp,
  onTrySandbox,
  currency,
  setCurrency
}: PublicFooterProps) {
  const [briefEmail, setBriefEmail] = useState("");

  function handleBriefSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = briefEmail.trim();
    if (!cleaned) return;
    setBriefEmail("");
    onEnlist(
      "Professional",
      "Requesting NineCube Digital overview brief and guided business onboarding.",
      cleaned
    );
  }

  function routeTo(page: PublicPageId) {
    return (event: React.MouseEvent) => {
      event.preventDefault();
      onNavigatePage(page);
    };
  }

  function routeToLayer(layer: "l1" | "l2" | "l3" | "l4") {
    return (event: React.MouseEvent) => {
      event.preventDefault();
      onSelectPlatformLayer(layer);
      onNavigatePage("platform");
    };
  }

  const linkGroups: { title: string; items: FooterItem[] }[] = [
    {
      title: "Manage",
      items: [
        {
          label: "Storefront & Teams",
          href: "#/platform",
          onClick: routeToLayer("l1")
        },
        {
          label: "Inventory & Billing",
          href: "#/platform",
          onClick: routeToLayer("l2")
        },
        {
          label: "Channel Connectors",
          href: "#/platform",
          onClick: routeToLayer("l3")
        },
        {
          label: "Executive Dashboard",
          href: "#/platform",
          onClick: routeToLayer("l4")
        },
        {
          label: "How It Works Reels",
          href: "#/how-it-works",
          onClick: routeTo("how-it-works")
        }
      ]
    },
    {
      title: "Partner Programs",
      items: [
        {
          label: "Merchant Club",
          href: "#/club",
          onClick: routeTo("club")
        },
        {
          label: "Implementation Partners",
          onClick: (event) => {
            event.preventDefault();
            onEnlist(
              "Enterprise",
              "Partner Program Inquiry: Interested in becoming a NineCube Digital Implementation Partner."
            );
          }
        },
        {
          label: "Agency & Trade Referrals",
          onClick: (event) => {
            event.preventDefault();
            onEnlist(
              "Professional",
              "Partner Program Inquiry: Agency & Courier Referral Partner onboarding."
            );
          }
        },
        {
          label: "Business Software",
          href: "#/solutions",
          onClick: (event) => {
            event.preventDefault();
            onSelectCatalogTab("saas");
            onNavigatePage("solutions");
          }
        },
        {
          label: "Hands-On Services",
          href: "#/solutions",
          onClick: (event) => {
            event.preventDefault();
            onSelectCatalogTab("custom");
            onNavigatePage("solutions");
          }
        }
      ]
    },
    {
      title: "Legal Docs",
      items: [
        { label: "Terms of Service", dialog: true, onClick: () => onOpenPolicy("terms") },
        { label: "Privacy & Data Ownership", dialog: true, onClick: () => onOpenPolicy("privacy") },
        { label: "Staff Roles & Access", dialog: true, onClick: () => onOpenPolicy("rbac") },
        {
          label: "Accounting & Records Policy",
          dialog: true,
          onClick: () => onOpenPolicy("ledger")
        },
        {
          label: "Governance Center",
          href: "#/governance",
          onClick: routeTo("governance")
        }
      ]
    },
    {
      title: "Get Started",
      items: [
        {
          label: "Plans & Fit Selector",
          href: "#/plans",
          onClick: routeTo("plans")
        },
        {
          label: "Start Free Trial",
          onClick: (event) => {
            event.preventDefault();
            onTrySandbox();
          }
        },
        {
          label: "Enlist your business",
          accent: true,
          onClick: (event) => {
            event.preventDefault();
            onEnlist("Professional", "Enlisting our business on NineCube Digital.");
          }
        },
        {
          label: "Sign In",
          onClick: (event) => {
            event.preventDefault();
            onGoLogin();
          }
        },
        {
          label: "Create Account",
          onClick: (event) => {
            event.preventDefault();
            onGoSignUp();
          }
        }
      ]
    }
  ];

  return (
    <footer
      aria-label="Site footer"
      className="border-t-4 border-[#CFC9BE] bg-[#141112] text-[#F3EFEA]"
    >
      <div className="nc-container nc-gutter py-12 lg:py-16">
        {/* One compact, fully actionable conversion bar */}
        <div className="mb-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="nc-eyebrow text-[#F59626]">Ready when you are</p>
            <p className="font-display mt-1 text-base font-semibold text-[#F3EFEA] sm:text-lg">
              Run sales, stock, teams, and profit from one organized system.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={onTrySandbox}
              className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213] sm:flex-none sm:text-sm"
            >
              Start free trial
            </button>
            <button
              type="button"
              onClick={() =>
                onEnlist("Professional", "Enlisting our business on NineCube Digital.")
              }
              className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213] sm:flex-none sm:text-sm"
            >
              <span>Enlist your business</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 xl:grid-cols-12 xl:gap-8">
          {/* Brand, brief request & social media */}
          <div className="col-span-2 lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="flex items-center gap-2.5 text-left"
            >
              <CubeMark size={28} darkPanel />
              <div>
                <div className="font-display nc-text-sm font-semibold tracking-[-0.02em] text-[#F3EFEA]">
                  NineCube Digital
                </div>
                <div className="nc-text-xs text-[#9E9790]">
                  Business Software &amp; Regional Trade Network
                </div>
              </div>
            </button>

            <p className="nc-text-sm mt-4 max-w-[38ch] leading-relaxed text-[#B5AEA7]">
              Practical business software, hands-on services, and a verified regional trade
              network built for growing companies.
            </p>

            <form
              onSubmit={handleBriefSubmit}
              className="mt-5 flex max-w-[360px] flex-col gap-2 min-[380px]:flex-row"
            >
              <label htmlFor="footer-brief-email" className="sr-only">
                Work email for executive brief
              </label>
              <input
                id="footer-brief-email"
                type="email"
                required
                value={briefEmail}
                onChange={(e) => setBriefEmail(e.target.value)}
                placeholder="Work email for business brief"
                className="nc-neu-dark-inset nc-text-xs min-h-10 flex-1 rounded-xl px-3 text-[#F3EFEA] placeholder:text-[#8E8780]"
              />
              <button
                type="submit"
                className="nc-neu-accent nc-transition nc-text-xs min-h-10 shrink-0 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141112]"
              >
                Send brief
              </button>
            </form>

            <div className="mt-6">
              <div className="nc-text-xs font-medium text-[#8E8780]">Connect with us</div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {SOCIAL_CHANNELS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target={social.external ? "_blank" : undefined}
                      rel={social.external ? "noopener noreferrer" : undefined}
                      aria-label={social.name}
                      className="nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-[#D8D2CA] hover:border-[#F59626]/60 hover:bg-white/10 hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5 text-[#F59626]" />
                      <span>{social.handle}</span>
                    </a>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Professional",
                      "Connecting with NineCube Digital team via WhatsApp / Social Desk."
                    )
                  }
                  className="nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-[#D8D2CA] hover:border-[#F59626]/60 hover:bg-white/10 hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#F59626]" />
                  <span>Onboarding desk</span>
                </button>
              </div>
            </div>
          </div>

          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title} className="min-w-0 xl:col-span-2">
              <h3 className="nc-eyebrow text-[#8E8780]">{group.title}</h3>
              <ul className="nc-text-sm mt-4 space-y-1 text-[#B5AEA7]">
                {group.items.map((item) => {
                  const className = `nc-transition inline-flex min-h-9 items-center gap-1.5 text-left leading-snug hover:text-[#F3EFEA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59626] ${
                    item.accent ? "font-medium text-[#F59626] hover:underline" : ""
                  }`;
                  const content = (
                    <>
                      <span>{item.label}</span>
                      {item.accent ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
                    </>
                  );

                  return (
                    <li key={item.label}>
                      {item.href ? (
                        <a
                          href={item.href}
                          onClick={item.onClick}
                          className={className}
                        >
                          {content}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={item.onClick}
                          aria-haspopup={item.dialog ? "dialog" : undefined}
                          className={className}
                        >
                          {content}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom utility strip — region coverage, legal, currency, back to top */}
        <div className="nc-text-xs mt-12 flex flex-col gap-5 border-t border-white/10 pt-6 text-[#8E8780]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              © {new Date().getFullYear()} NineCube Digital · Business Software &amp; Regional
              Trade Network.
            </div>
            <div className="inline-flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-[#F59626]" aria-hidden="true" />
              <span className="font-mono-num">{REGIONS.join(" · ")}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" onClick={() => onOpenPolicy("privacy")} className="nc-transition hover:text-white">
              Privacy
            </button>
            <button type="button" onClick={() => onOpenPolicy("terms")} className="nc-transition hover:text-white">
              Terms
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="nc-transition inline-flex items-center gap-1 hover:text-white"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to top</span>
            </button>

            <div
              className="ml-auto inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/5 p-0.5"
              role="group"
              aria-label="Display currency"
            >
              {(["BDT", "USD"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={currency === code}
                  onClick={() => setCurrency(code)}
                  className={`nc-transition font-mono-num rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    currency === code
                      ? "bg-[#F59626] text-[#141112]"
                      : "text-[#B5AEA7] hover:text-white"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
