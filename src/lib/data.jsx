
export const NAVY = "#0C1E4A", GOLD = "#0C1E4A";
export const WA = "https://wa.me/2348131823828";
export const ask = (text) => `${WA}?text=${encodeURIComponent(text)}`;
export const NAME = "J'USHAS Property Services Ltd";
export const CATS = { sale: "For sale", rent: "For rent", land: "Land", commercial: "Commercial" };
export const SERVICES = [
  ["Buying and selling houses", "For people looking for a house to buy, and owners with a house to sell."],
  ["Buying and selling land", "For buyers looking for a plot and owners who want to sell one."],
  ["Shops and stores", "Buy or sell a shop or store, find one to rent, or let us rent yours out."],
  ["Property management", "For owners who need someone to look after a property and deal with tenants."],
  ["Property consultation", "For individuals and businesses who want advice on property or where to invest in it."],
  ["Documentation and verification", "For buyers and owners who need property papers and land checked before going further."],
  ["Property marketing", "For owners who want a property presented to buyers or tenants."],
  ["House construction", "For clients who want a house built."],
  ["Interior design", "For homes, offices and shops that need their inside spaces planned and finished."],
  ["Modelling", "For clients who want to see a model of a building or design before work starts."],
  ["Building materials", "Materials for your building work. Tell us what you need and how much."],
];
export const STEPS = ["Find a property or service", "Contact us", "Discuss your requirements", "Arrange an inspection or consultation", "Proceed with the appropriate transaction process"];
export const FAQ = [
  ["How do I ask about a property?", "Open the property and use the enquiry form or WhatsApp button."],
  ["How do I arrange an inspection?", "Send an inspection request. We will discuss a time and any terms with you."],
  ["How do buying and renting work?", "It starts with your requirements and an inspection. Ask us for the steps and costs for the property you choose."],
  ["What should I send for management or documentation help?", "Tell us the property location, what you need and how to reach you."],
];
export const NAV = [["", "Home"], ["properties", "Properties"], ["services", "Our Services"], ["about", "About Us"], ["contact", "Contact"]];
export const sample = (id, category, title, ptype, img) => ({ id, category, title, ptype, location: "Kano", price: null, status: "Sample", description: "Sample entry to show the layout. This is not a property on offer.", images: [`https://images.unsplash.com/photo-${img}?auto=format&fit=crop&w=1200&q=75`] });
export const SAMPLES = [
  sample(1, "sale", "Family duplex", "Duplex", "1600596542815-ffad4c1539a9"),
  sample(2, "sale", "Modern villa", "Villa", "1613977257592-4871e5fcd7c4"),
  sample(3, "rent", "Family house", "House", "1564013799919-ab600027ffc6"),
  sample(4, "commercial", "Office and shop space", "Office", "1762811054950-b74e0a055c80"),
];

export const SOCIALS = [
  ["Facebook", "https://www.facebook.com/profile.php?id=61577271255425"],
  ["WhatsApp", WA],
  ["YouTube", "https://youtube.com/@j-ushaspropertycompany"],
  ["Instagram", "https://www.instagram.com/j_us.has_properties/"],
  ["TikTok", "https://tiktok.me/jushas.property.s"],
  ["Email", "mailto:jushascompany@gmail.com"],
];
