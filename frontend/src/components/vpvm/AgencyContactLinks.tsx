import { Mail, Phone } from "lucide-react";
import { brand, phoneDigits, whatsappLink } from "@/lib/brand";

export function AgencyContactLinks() {
  return (
    <ul className="agency-contact-links">
      <li>
        <a href={`mailto:${brand.email}`}><Mail aria-hidden="true" />{brand.email}</a>
      </li>
      <li className="agency-phone-row">
        <Phone aria-hidden="true" />
        <span className="agency-phone-numbers">
          {brand.phones.map((phone, index) => (
            <span key={phone.display}>
              {index > 0 && <span className="agency-phone-separator" aria-hidden="true">/</span>}
              <a href={`tel:+${phoneDigits(phone)}`}>{phone.display}</a>
            </span>
          ))}
        </span>
      </li>
      <li>
        <a className="agency-whatsapp" href={whatsappLink()} target="_blank" rel="noreferrer"
          aria-label="WhatsApp (opens in a new tab)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.1Z" />
            <path d="M8.3 7.7c.4-.4 1-.3 1.2.2l1 2-1 1.1a7 7 0 0 0 3.7 3.3l1-1.1 2.1 1c.5.3.5.9.1 1.3-.7.8-1.8 1-2.8.6-3.4-1.2-5.8-3.5-6.3-6.3-.2-.8.3-1.6 1-2.1Z" />
          </svg>
          WhatsApp
        </a>
      </li>
    </ul>
  );
}
