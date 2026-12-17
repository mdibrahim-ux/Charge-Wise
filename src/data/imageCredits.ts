/** Real photographs from Wikimedia Commons, used under their stated licences (resized/cropped). */
export type ImageCredit = {
  file: string;
  subject: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

export const IMAGE_CREDITS: ImageCredit[] = [
  {
    file: "/images/photo-bengaluru-orr.webp",
    subject: "Hero · Outer Ring Road, Bengaluru",
    title: "Outer Ring Road from Bangalore Central (7988561197).jpg",
    author: "Ashwin Kumar from Bangalore, India",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Outer_Ring_Road_from_Bangalore_Central_(7988561197).jpg",
  },
  {
    file: "/images/photo-ather-grid-charger.webp",
    subject: "Ather Grid fast charger, Bengaluru",
    title: "Green Vehicle Expo 2025 (Bangalore International Exhibition Centre) 115.jpg",
    author: "Gpkp",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Green_Vehicle_Expo_2025_(Bangalore_International_Exhibition_Centre)_115.jpg",
  },
];

export const creditFor = (file: string | null) => IMAGE_CREDITS.find((c) => c.file === file);

/** Manufacturer product images supplied by the site owner. Copyright remains with each manufacturer. */
export const MANUFACTURER_IMAGES: { subject: string; owner: string; url: string }[] = [
  {
    subject: "Ather 450S, Ather Rizta, Ather Konarc",
    owner: "Ather Energy",
    url: "https://www.atherenergy.com",
  },
  {
    subject: "TVS iQube",
    owner: "TVS Motor Company",
    url: "https://www.tvsmotor.com/electric-scooters/tvs-iqube",
  },
  {
    subject: "Ola S1 Pro+, S1 X+ and S1 Z",
    owner: "Ola Electric",
    url: "https://www.olaelectric.com",
  },
  { subject: "Bajaj Chetak", owner: "Bajaj Auto", url: "https://www.chetak.com" },
];
