export const GALLERY_BASE = `${import.meta.env.BASE_URL}gallery`;

export type GalleryCategory =
  | 'All'
  | 'Campus & Honours'
  | 'Inauguration'
  | 'Stage & Cultural'
  | 'Mystery & Strategy'
  | 'Desks & Podium';

export interface ArchivePhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  category: Exclude<GalleryCategory, 'All'>;
  title: string;
  caption: string;
}

export const ARCHIVE_CATEGORIES: GalleryCategory[] = [
  'All',
  'Campus & Honours',
  'Inauguration',
  'Stage & Cultural',
  'Mystery & Strategy',
  'Desks & Podium',
];

export const OFFICIAL_ARCHIVE_PHOTOS: ArchivePhoto[] = [
  {
    id: 'ph_1472',
    src: `${GALLERY_BASE}/ph_1472.webp`,
    width: 393,
    height: 700,
    category: 'Campus & Honours',
    title: 'Festival Flagship Banner on Campus Facade',
    caption: "Model College's Dombivli East campus exterior draped with the vertical Model Vismayam banner welcoming contingents.",
  },
  {
    id: 'ph_1478',
    src: `${GALLERY_BASE}/ph_1478.webp`,
    width: 700,
    height: 700,
    category: 'Campus & Honours',
    title: 'Festival Courtyard & Welcome Boulevard',
    caption: 'Visiting college teams arriving through the fest standee corridor across the campus quadrangle.',
  },
  {
    id: 'ph_1427',
    src: `${GALLERY_BASE}/ph_1427.webp`,
    width: 700,
    height: 700,
    category: 'Campus & Honours',
    title: 'Best College Rolling Trophy Celebration',
    caption: 'Students and faculty leadership raising the Best College championship trophy together.',
  },
  {
    id: 'ph_1428',
    src: `${GALLERY_BASE}/ph_1428.webp`,
    width: 700,
    height: 700,
    category: 'Campus & Honours',
    title: 'Institutional Honour Felicitation',
    caption: 'Faculty coordinators and student representatives honoured during the Best College recognition ceremony.',
  },
  {
    id: 'ph_1483',
    src: `${GALLERY_BASE}/ph_1483.webp`,
    width: 700,
    height: 700,
    category: 'Inauguration',
    title: 'Ceremonial Lamp Lighting',
    caption: 'Management dignitaries and the Principal inaugurating the festival with traditional brass lamp lighting.',
  },
  {
    id: 'ph_1484',
    src: `${GALLERY_BASE}/ph_1484.webp`,
    width: 393,
    height: 700,
    category: 'Inauguration',
    title: 'Theme Scroll & Peacock Display',
    caption: 'The illuminated Model Vismayam theme scroll showcased in the auditorium foyer on opening morning.',
  },
  {
    id: 'ph_1479',
    src: `${GALLERY_BASE}/ph_1479.webp`,
    width: 700,
    height: 700,
    category: 'Inauguration',
    title: 'Opening Ceremony Assembly',
    caption: 'Faculty members, guests, and organizing leads gathered around the ceremonial diya for the fest invocation.',
  },
  {
    id: 'ph_1490',
    src: `${GALLERY_BASE}/ph_1490.webp`,
    width: 393,
    height: 700,
    category: 'Inauguration',
    title: 'Inaugural Welcome Invocation',
    caption: 'Host coordinators welcoming visiting contingents and judges inside the main auditorium.',
  },
  {
    id: 'ph_1466',
    src: `${GALLERY_BASE}/ph_1466.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Swarveda Singing Competition Finals',
    caption: 'Vocalists commanding the main auditorium stage beneath the Swarveda spotlight banner.',
  },
  {
    id: 'ph_1468',
    src: `${GALLERY_BASE}/ph_1468.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Full House in the Main Auditorium',
    caption: 'Packed auditorium tiers cheering on inter-collegiate finalists during the singing round.',
  },
  {
    id: 'ph_1445',
    src: `${GALLERY_BASE}/ph_1445.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Contingent Stage Celebration',
    caption: 'Organizing crew and performers celebrating right after wrapping a high-energy stage showcase.',
  },
  {
    id: 'ph_1434',
    src: `${GALLERY_BASE}/ph_1434.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Cultural Committee · Aaranya Alta Showcase',
    caption: 'Illustrated greenboard welcome for the Cultural Committee Mehndi competition.',
  },
  {
    id: 'ph_1436',
    src: `${GALLERY_BASE}/ph_1436.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Day 2 Stage & Contingent Ensemble',
    caption: 'Participants and student volunteers posing on stage with custom Model College craft letters.',
  },
  {
    id: 'ph_1437',
    src: `${GALLERY_BASE}/ph_1437.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: "Judges' Panel & Stage Briefing",
    caption: 'Finalists presenting before the jury panel in the main auditorium.',
  },
  {
    id: 'ph_1432',
    src: `${GALLERY_BASE}/ph_1432.webp`,
    width: 700,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Maha Yatra Finals Board Arena',
    caption: 'Contestants advancing across the life-sized custom Maha Yatra strategy board floor.',
  },
  {
    id: 'ph_1449',
    src: `${GALLERY_BASE}/ph_1449.webp`,
    width: 700,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Drishyyam Investigation Chamber',
    caption: 'UV-lit mystery room draped in caution tape and visual case files for detectives.',
  },
  {
    id: 'ph_1456',
    src: `${GALLERY_BASE}/ph_1456.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Drishyyam Hand-Painted Poster Art',
    caption: 'Student-illustrated mystery emblem guiding participants to the forensic clue room.',
  },
  {
    id: 'ph_1463',
    src: `${GALLERY_BASE}/ph_1463.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Escape the Room Threshold',
    caption: 'Timed puzzle-room entryway set up for student teams to crack codes against the clock.',
  },
  {
    id: 'ph_1452',
    src: `${GALLERY_BASE}/ph_1452.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Giant Tactical Relay Grid',
    caption: 'Day 2 strategic cone-and-dice floor challenge coordinated inside the indoor arena.',
  },
  {
    id: 'ph_1453',
    src: `${GALLERY_BASE}/ph_1453.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Modular Craft Tower Installation',
    caption: 'Vertical paper-and-origami craft installation built across campus display corridors.',
  },
  {
    id: 'ph_1509',
    src: `${GALLERY_BASE}/ph_1509.webp`,
    width: 466,
    height: 700,
    category: 'Desks & Podium',
    title: 'Central Registration Canopy Desks',
    caption: 'Committee registration volunteers assisting early-morning inter-collegiate contingents.',
  },
  {
    id: 'ph_1493',
    src: `${GALLERY_BASE}/ph_1493.webp`,
    width: 700,
    height: 700,
    category: 'Desks & Podium',
    title: 'Top Three Winners on the Victory Podium',
    caption: 'Champions taking the 1st, 2nd, and 3rd podium positions beneath the official Model Vismayam backdrop.',
  },
  {
    id: 'ph_1500',
    src: `${GALLERY_BASE}/ph_1500.webp`,
    width: 700,
    height: 700,
    category: 'Desks & Podium',
    title: 'Podium Certificate Felicitation',
    caption: 'Winners displaying merit certificates on the valedictory awards stage.',
  },
  {
    id: 'ph_1501',
    src: `${GALLERY_BASE}/ph_1501.webp`,
    width: 689,
    height: 700,
    category: 'Desks & Podium',
    title: 'Faculty Honouring Podium Champion',
    caption: 'Faculty mentor presenting the championship citation beneath the Keraleeya Samajam Model College banner.',
  },
];
