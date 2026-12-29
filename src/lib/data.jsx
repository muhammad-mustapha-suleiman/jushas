import DESIGN from "../assets/sample-bungalow-design.jpg";
import BUNGALOW from "../assets/sample-family-bungalow.jpg";
import LAND from "../assets/sample-land-plot.jpg";
import SHOPS from "../assets/sample-shop-building.jpg";


export const NAVY = "#0C1E4A", GOLD = "#E5AC24";
export const WA = "https://wa.me/2348131823828";
export const ask = (text) => `${WA}?text=${encodeURIComponent(text)}`;
export const NAME = "J-UsHas Properties";
// [key saved in the database, name, what it does]
export const CATEGORIES = [
  ["sale", "Buy", "Find houses and other property for sale."],
  ["lease", "Lease", "Take a property on a longer-term lease."],
  ["rent", "Rental", "Find a home or space to rent."],
  ["service", "Service apartments", "Furnished apartments with services, for shorter or longer stays."],
  ["land", "Lands", "Plots of land for building or investment."],
  ["farm", "Farmlands", "Land for farming and agricultural use."],
  ["commercial", "Shop/Plaza", "Shops, stores and plazas for business."],
  ["events", "Event halls", "Halls for weddings, meetings and other occasions."],
];
export const CATS = Object.fromEntries(CATEGORIES.map(([k, name]) => [k, name]));
// Wording on a listing itself, where "Buy" would read oddly.
export const BADGES = { ...CATS, sale: "For sale" };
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
export const sample = (id, category, title, ptype, img, about) => ({ id, category, title, ptype, location: "Kano", price: null, status: "Sample", description: `${about}\n\nSample listing to show the layout. It is not confirmed as available.`, images: [img] });
export const SAMPLES = [
  sample(1, "sale", "Bungalow design", "Bungalow", DESIGN, "A design concept for a bungalow with a pitched roof, brick and stone finishes, a covered veranda and a paved compound."),
  sample(2, "sale", "Family bungalow", "Bungalow", BUNGALOW, "A bungalow with a tiled front porch, stainless steel railings, stone-finished pillars and parking space in front."),
  sample(3, "land", "Open plot of land", "Land", LAND, "A level, grassed plot with block work marking part of the boundary and a neighbouring building behind it."),
  sample(4, "commercial", "Two-storey shop building", "Shop", SHOPS, "A street-facing building with shops on the ground floor, upper-floor balconies and a stone-tiled finish."),
];

export const SOCIALS = [
  ["Facebook", "https://www.facebook.com/profile.php?id=61577271255425"],
  ["WhatsApp", WA],
  ["YouTube", "https://youtube.com/@j-ushaspropertycompany"],
  ["Instagram", "https://www.instagram.com/j_us.has_properties/"],
  ["TikTok", "https://tiktok.me/jushas.property.s"],
  ["Email", "mailto:jushascompany@gmail.com"],
];
