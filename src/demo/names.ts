import { here, setNames } from '@/lib/i18n'

/**
 * The demo is written for a tile maker in Porto. In Malaysia the same tile maker is in Ipoh,
 * so its people, customers and cities change here. Your own data doesn't need this file.
 */
const malaysia: Record<string, string> = {
  // The team
  'Inês Matos': 'Aisyah Rahman', 'Teresa Quintela': 'Michelle Tan', 'Joost van Rijn': 'Suresh Kumar', 'Marta Sá': 'Farah Idris', 'Rui Teles': 'Hafiz Osman',
  'Nuno Faria': 'Daniel Lim', 'Ana Reis': 'Priya Nair', 'Beatriz Lobo': 'Zulaikha Noor',
  Inês: 'Aisyah', Teresa: 'Michelle', Joost: 'Suresh', Marta: 'Farah', Rui: 'Hafiz', Nuno: 'Daniel', Ana: 'Priya', Beatriz: 'Zulaikha',
  // Customers, and who to call
  'Studio Oduya': 'Studio Yusof', 'Ade Oduya': 'Adam Yusof', 'Hotel Brisa': 'Hotel Bayu', 'Rita Brandão': 'Rohana Hassan', 'Cantina do Largo': 'Kopitiam Dataran', 'Zé Carvalho': 'Zul Karim',
  'Clara Nogueira': 'Clara Fernandez', 'Ferreira & Filhos': 'Firdaus & Sons', 'Duarte Ferreira': 'Danial Firdaus', 'Pousada da Ria': 'Chalet Muara', 'Sofia Tavares': 'Sofia Tahir',
  'Lagoa Swim Club': 'Lagun Swim Club', 'Tiago Lagoa': 'Taufik Ramli', 'Lagoa pool house': 'Lagun pool house', 'Marlow & Finch Interiors': 'Wong & Lee Interiors', 'Hannah Marlow': 'Grace Wong',
  'Okafor Build': 'Ong Build', 'Chidi Okafor': 'Charles Ong', 'Greta Lindqvist': 'Linh Tran', 'Kessler Bäder': 'Mori Bathrooms', 'Jonas Kessler': 'Kenji Mori', 'Atelier Moreau': 'Atelier Murni',
  'Camille Moreau': 'Camelia Murni', 'Ines Vidal': 'Intan Wijaya', 'Nordhavn Bakery': 'Northam Bakery', 'Mikkel Holm': 'Miguel Reyes', 'Casa Tramonto': 'Casa Sokha', 'Elena Greco': 'Elena Sok', 'Pim Dekker': 'Pim Suda',
  Rita: 'Rohana', Ade: 'Adam', Greta: 'Linh', Clara: 'Clara',
  // Places
  'Metadata Rotterdam': 'Metadata Port Klang', 'Rua do Forno 18, 4000 Porto': '18 Jalan Tanur, 30000 Ipoh', 'Avenida do Mar 7': '7 Jalan Pantai', Porto: 'Ipoh', Lisbon: 'Kuala Lumpur', Évora: 'Melaka', Coimbra: 'Shah Alam', Faro: 'Johor Bahru', Aveiro: 'Kuantan', Braga: 'Langkawi',
  Bristol: 'Tampines', Leeds: 'Jurong', Malmö: 'Da Nang', Rotterdam: 'Bangkok', Utrecht: 'Chiang Mai', Leipzig: 'Osaka', Galway: 'Wellington', Lyon: 'Bandar Seri Begawan', Valencia: 'Surabaya', Aarhus: 'Cebu', Bari: 'Siem Reap',
  'Rua do Forno, in front of 18': 'Jalan Tanur, di hadapan 18', 'Workshop, Rua do Forno 22': 'Bengkel, 22 Jalan Tanur',
  // Numbers
  '+351 220 000 118': '+60 5-200 0118', 'PT50 0000 0000 0000 0000 0000 0': 'Bank Contoh, 0000 0000 0000',
}
/** Named as they are on the maps. */
const countries: Record<string, string> = {
  Portugal: 'Malaysia', 'United Kingdom': 'Singapore', Spain: 'Indonesia', France: 'Brunei', Netherlands: 'Thailand', Sweden: 'Vietnam', 'United States of America': 'Australia',
  'United States': 'Australia', Germany: 'Japan', Japan: 'South Korea', Ireland: 'New Zealand', Denmark: 'Philippines', Italy: 'Cambodia', Brazil: 'India',
}

const local = here.country === 'MY'
export const land = (name: string) => (local && countries[name]) || name

if (local) {
  const slug = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const names = new Map(Object.entries(malaysia))
  for (const [from, to] of Object.entries(malaysia)) {
    // Addresses on the web, such as /customers/hotel-brisa and ines@metadata.example.
    if (from.includes(' ') && !/\d/.test(from)) names.set(slug(from), slug(to))
    else if (!from.includes(' ')) names.set(`${slug(from)}@`, `${slug(to)}@`)
  }
  const any = new RegExp(`(?<![\\p{L}\\d])(${[...names.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[+]/g, '\\$&')).join('|')})(?:(?<=@)|(?![\\p{L}\\d]))`, 'gu')
  setNames((text) => text.replace(any, (name) => names.get(name) ?? name))
}
