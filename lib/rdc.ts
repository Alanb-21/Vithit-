// Retail distribution centres VITHIT ships pallets into (Irish grocery). This is
// the ship-to-depot side the sister demo modelled: the brand does not run its
// own vans, it books pallet slots into each multiple's RDC and the RDC fans out
// to that banner's stores.
//
// ponytail: authored static figures, not derived from the series model. They are
// deterministic and plausible for a demo; wire to real depot feeds (cases in,
// OTIF, slot booking) when this stops being illustrative.

export interface Rdc {
  id: string;
  name: string;
  operator: string;
  location: string;
  /** Banners this RDC serves. */
  banners: string;
  /** Cases dispatched into this RDC in the latest week. */
  casesWeek: number;
  /** Days of stock cover held at the depot. */
  coverDays: number;
  /** On-time-in-full delivery performance, last 8 weeks. */
  otif: number;
  /** Next booked inbound pallet slot. */
  nextSlot: string;
}

export const RDCS: Rdc[] = [
  {
    id: "tesco-donabate",
    name: "Donabate RDC",
    operator: "Tesco Ireland",
    location: "Donabate, Co. Dublin",
    banners: "Tesco",
    casesWeek: 4820,
    coverDays: 9,
    otif: 98.4,
    nextSlot: "Tue 09:30",
  },
  {
    id: "musgrave-kilcock",
    name: "Kilcock RDC",
    operator: "Musgrave",
    location: "Kilcock, Co. Kildare",
    banners: "SuperValu, Centra",
    casesWeek: 5610,
    coverDays: 11,
    otif: 97.1,
    nextSlot: "Wed 07:00",
  },
  {
    id: "bwg-walkinstown",
    name: "Walkinstown RDC",
    operator: "BWG Foods",
    location: "Walkinstown, Dublin 12",
    banners: "Spar, Mace, Londis",
    casesWeek: 3940,
    coverDays: 7,
    otif: 95.6,
    nextSlot: "Thu 06:30",
  },
  {
    id: "dunnes-citywest",
    name: "City West RDC",
    operator: "Dunnes Stores",
    location: "City West, Co. Dublin",
    banners: "Dunnes",
    casesWeek: 2760,
    coverDays: 6,
    otif: 93.2,
    nextSlot: "Fri 11:00",
  },
  {
    id: "aldi-naas",
    name: "Naas RDC",
    operator: "Aldi Ireland",
    location: "Naas, Co. Kildare",
    banners: "Aldi",
    casesWeek: 2180,
    coverDays: 8,
    otif: 96.8,
    nextSlot: "Mon 08:00",
  },
  {
    id: "lidl-newbridge",
    name: "Newbridge RDC",
    operator: "Lidl Ireland",
    location: "Newbridge, Co. Kildare",
    banners: "Lidl",
    casesWeek: 2030,
    coverDays: 8,
    otif: 96.1,
    nextSlot: "Mon 13:30",
  },
];
