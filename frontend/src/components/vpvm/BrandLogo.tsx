import { brand } from "@/lib/brand";

export function BrandLogo() {
  return (
    <span className="brand-logo" aria-hidden="true">
      <img className="brand-logo-light" src={brand.logo} alt="" width="1289" height="285" />
      <img className="brand-logo-dark" src={brand.logoOnDark} alt="" width="1289" height="285" />
    </span>
  );
}
