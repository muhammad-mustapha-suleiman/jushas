import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp, FaYoutube, FaEnvelope } from "react-icons/fa6";
import { SOCIALS } from "../lib/data.jsx";

const ICONS = { Facebook: FaFacebook, WhatsApp: FaWhatsapp, YouTube: FaYoutube, Instagram: FaInstagram, TikTok: FaTiktok, Email: FaEnvelope };

const LABELS = { Facebook: "Facebook page", WhatsApp: "WhatsApp", YouTube: "YouTube channel", Instagram: "Instagram page", TikTok: "TikTok page", Email: "Email us" };

export function SocialLinks({ className = "" }) {
  return (
    <ul aria-label="Follow J-UsHas Properties" className={`grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-left ${className || "justify-start"}`}>
      {SOCIALS.map(([name, url]) => {
        const Icon = ICONS[name];
        return <li key={name}><a className="inline-flex min-h-11 items-center gap-2 hover:underline" href={url} target={url.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer"><Icon className="text-xl" aria-hidden="true" />{LABELS[name]}</a></li>;
      })}
    </ul>
  );
}
