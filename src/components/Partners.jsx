// [file name in assets/partners, company name]. To add a partner, drop the logo there and add a line.
const PARTNERS = [
  ["primezone", "Primezone Estates Ltd"], ["al-mubarak", "Al-Mubarak Land and Property Management Ltd"], ["masaj-construction", "Masaj Construction Nig. Ltd"],
  ["dangaske", "Dangaske Real Estate Agent"], ["m-bello", "M. Bello Investment & Trust Real Estate Ltd"], ["aknan", "Aknan"],
  ["usama-muhammad", "Engr Usama Muhammad Land and Properties"], ["de-builders", "De-Builders Global Solution NG"], ["musabaha", "Musabaha Homes Ltd"],
  ["aa-dala", "A.A Dala"], ["fesfes", "Fesfes Real Estate"], ["ssa-construction", "SSA Construction Property NG Ltd"],
  ["kafinga", "Kafinga Home Decor"], ["aui-damuna", "A.U.I Damuna Real Estate Limited"], ["mds-group", "MDS Group Real Estate"],
  ["sulaiys", "Sulaiys Properties and Estate Agency Nigeria Ltd"], ["maslaha", "Maslaha Homes and Development Ltd"], ["tabarakallah", "Tabarakallah Masha Allah Global Resources"],
  ["aiym", "A.I.Y.M"], ["rijiyar-zaki", "Rijiyar Zaki Land & Properties Nigeria Limited"], ["legit-empire", "Legit Empire"],
  ["walyati", "Walyati Homes Limited"], ["fasaha", "Fasaha Construction and Properties Nig. Ltd"], ["skylark", "Skylark Homes & Properties Limited"],
  ["ami-smart-homes", "Ami Smart Homes & Properties Ltd"], ["partner-25", "Partner company"], ["rajisco", "Rajisco Global"],
  ["hajaj-estate", "Hajaj Estate"],
];
const logos = import.meta.glob("../assets/partners/*.webp", { eager: true, import: "default" });

export const Partners = () => (
  <ul className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 8rem), 1fr))" }}>
    {PARTNERS.map(([file, name]) => (
      <li key={file} className="aspect-square rounded-xl border border-slate-200 bg-white p-2">
        <img src={logos[`../assets/partners/${file}.webp`]} alt={name} title={name} loading="lazy" className="h-full w-full object-contain" />
      </li>
    ))}
  </ul>
);
