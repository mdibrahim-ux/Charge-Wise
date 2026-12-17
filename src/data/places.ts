export type PlaceSize = "metro" | "city" | "town";
export type Place = {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  elev: number;
  size: PlaceSize;
  hilly?: boolean;
};

const p = (
  name: string,
  region: string,
  lat: number,
  lon: number,
  elev: number,
  size: PlaceSize = "town",
  hilly = false,
): Place => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
  name,
  region,
  lat,
  lon,
  elev,
  size,
  hilly,
});

export const PLACES: Place[] = [
  p("Bengaluru", "Karnataka", 12.9716, 77.5946, 920, "metro"),
  p("Hoskote", "Karnataka", 13.0707, 77.7982, 880),
  p("Kolar", "Karnataka", 13.1367, 78.1292, 820),
  p("Mulbagal", "Karnataka", 13.165, 78.3936, 800),
  p("Palamaner", "Andhra Pradesh", 13.2, 78.75, 690),
  p("Chittoor", "Andhra Pradesh", 13.2172, 79.1003, 330),
  p("Vellore", "Tamil Nadu", 12.9165, 79.1325, 216, "city"),
  p("Ranipet", "Tamil Nadu", 12.9483, 79.3194, 170),
  p("Sriperumbudur", "Tamil Nadu", 12.9675, 79.9419, 40),
  p("Chennai", "Tamil Nadu", 13.0827, 80.2707, 7, "metro"),
  p("Bidadi", "Karnataka", 12.797, 77.391, 780),
  p("Ramanagara", "Karnataka", 12.722, 77.281, 750),
  p("Channapatna", "Karnataka", 12.6518, 77.2089, 740),
  p("Maddur", "Karnataka", 12.5843, 77.044, 700),
  p("Mandya", "Karnataka", 12.5223, 76.897, 680),
  p("Srirangapatna", "Karnataka", 12.4141, 76.704, 690),
  p("Mysuru", "Karnataka", 12.2958, 76.6394, 770, "city"),
  p("Hunsur", "Karnataka", 12.3093, 76.292, 830),
  p("Kushalnagar", "Karnataka", 12.4575, 75.959, 860, "town", true),
  p("Madikeri", "Karnataka", 12.4244, 75.7382, 1150, "town", true),
  p("Tumakuru", "Karnataka", 13.3379, 77.1173, 820, "city"),
  p("Hassan", "Karnataka", 13.0072, 76.0962, 970),
  p("Sakleshpur", "Karnataka", 12.9447, 75.7849, 950, "town", true),
  p("Chikkamagaluru", "Karnataka", 13.3161, 75.772, 1090, "town", true),
  p("Mangaluru", "Karnataka", 12.9141, 74.856, 20, "city"),
  p("Hosur", "Tamil Nadu", 12.7409, 77.8253, 880),
  p("Krishnagiri", "Tamil Nadu", 12.5266, 78.215, 500),
  p("Dharmapuri", "Tamil Nadu", 12.1211, 78.1582, 470),
  p("Salem", "Tamil Nadu", 11.6643, 78.146, 280, "city"),
  p("Erode", "Tamil Nadu", 11.341, 77.7172, 180),
  p("Tiruppur", "Tamil Nadu", 11.1085, 77.3411, 300),
  p("Coimbatore", "Tamil Nadu", 11.0168, 76.9558, 410, "city"),
  p("Ooty", "Tamil Nadu", 11.4102, 76.695, 2240, "town", true),
  p("Palakkad", "Kerala", 10.7867, 76.6548, 85),
  p("Thrissur", "Kerala", 10.5276, 76.2144, 3),
  p("Kochi", "Kerala", 9.9312, 76.2673, 5, "city"),
  p("Chitradurga", "Karnataka", 14.2251, 76.398, 730),
  p("Davanagere", "Karnataka", 14.4644, 75.9218, 600),
  p("Hubballi", "Karnataka", 15.3647, 75.124, 640, "city"),
  p("Belagavi", "Karnataka", 15.8497, 74.4977, 750),
  p("Panaji", "Goa", 15.4909, 73.8278, 10, "city"),
  p("Kolhapur", "Maharashtra", 16.705, 74.2433, 570),
  p("Satara", "Maharashtra", 17.6805, 74.0183, 690),
  p("Pune", "Maharashtra", 18.5204, 73.8567, 560, "metro"),
  p("Talegaon", "Maharashtra", 18.735, 73.675, 610),
  p("Lonavala", "Maharashtra", 18.7546, 73.4062, 620, "town", true),
  p("Khopoli", "Maharashtra", 18.7856, 73.345, 70),
  p("Panvel", "Maharashtra", 18.9894, 73.1175, 20),
  p("Navi Mumbai", "Maharashtra", 19.033, 73.0297, 15),
  p("Mumbai", "Maharashtra", 19.076, 72.8777, 10, "metro"),
];

export const placeById = (id: string) => PLACES.find((x) => x.id === id);

export const POPULAR_ROUTES: [string, string][] = [
  ["bengaluru", "mysuru"],
  ["mumbai", "pune"],
  ["bengaluru", "chennai"],
  ["bengaluru", "madikeri"],
];

/** Sample "current location" used by the GPS button. */
export const GPS_PLACE_ID = "bengaluru";
