export interface CategoryChecklistItem {
  parameter: string;
  whatToVerify: string;
}

export interface CategoryFaqItem {
  question: string;
  answer: string;
}

export interface CategorySeoInput {
  seoTitle: string;
  metaDescription: string;
  h1Heading: string;
  heroSummary: string;
  keywords: string[];
  topBrands: string[];
  popularSeries: string[];
  applications: string[];
  checklist: CategoryChecklistItem[];
  guideParagraphs: string[];
  faqs: CategoryFaqItem[];
}

export interface ResolvedCategorySeo extends CategorySeoInput {
  slug: string;
  name: string;
  coreCategory: string;
}

export interface CategorySeoSource {
  name?: string;
  slug?: string;
  coreCategory?: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  h1Heading?: string;
  keywords?: string[];
}

type PartialCategorySeed = Partial<CategorySeoInput> & {
  name?: string;
  coreCategory?: string;
  seoTitle: string;
  metaDescription: string;
  h1Heading: string;
  heroSummary: string;
  keywords: string[];
  topBrands: string[];
  popularSeries: string[];
  applications: string[];
  shortScope: string;
  checkHint: string;
  guideParagraphs: string[];
  extraFaqs: CategoryFaqItem[];
};

const BRAND_SLUG_SET = new Set([
  'Siemens',
  'Allen-Bradley',
  'ABB',
  'Danfoss',
  'Schneider Electric',
  'Omron',
  'Mitsubishi Electric',
  'Beckhoff',
  'Woodward',
  'Graviner',
  'Furuno',
  'Consilium',
  'Sperry Marine',
  'Rosemount',
  'Alfa Laval',
]);

export function isDirectoryBrand(brandName: string): boolean {
  return BRAND_SLUG_SET.has(brandName.trim());
}

function buildCategoryTitle(rawName: string, hintBrands: string[]): string {
  const brandLead = hintBrands.slice(0, 2).join(', ');
  const candidate = brandLead ? `${rawName} (${brandLead})` : rawName;
  if (candidate.length <= 54) return candidate;
  if (rawName.length <= 54) return rawName;
  return `${rawName.slice(0, 51).trimEnd()}...`;
}

export function formatCategoryDocumentTitle(baseSeoTitle: string): string {
  const clean = String(baseSeoTitle || '').replace(/\s+/g, ' ').trim();
  const withoutBrand = clean
    .replace(/\s*\|\s*Tawwakal(?:\s+Marine(?:\s+&\s+Automation)?)?$/i, '')
    .trim();
  const withTawwakal = `${withoutBrand} | Tawwakal`;
  if (withTawwakal.length <= 68) return withTawwakal;
  const shortened = withoutBrand.split('|')[0]?.trim() || withoutBrand;
  const compact = `${shortened} | Tawwakal`;
  if (compact.length <= 68) return compact;
  return `${shortened.slice(0, 56).trimEnd()} | Tawwakal`;
}

function buildFallbackMetaDescription(
  name: string,
  brands: string[],
  series: string[],
  coreCategory: string
): string {
  const cleanName = name.trim();
  const brandStr = brands.slice(0, 3).join(', ');
  const seriesStr = series.slice(0, 2).join(' & ');
  const isMarine = coreCategory.toLowerCase().includes('marine');
  const scope = isMarine ? 'marine & industrial spares' : 'industrial automation spares';
  const candidates = [
    `Buy surplus, new unused & tested ${cleanName} (${brandStr}) ${scope}. Includes 29-day warranty, real unit photos & global export from Bhavnagar, India.`,
    `Source obsolete & tested ${cleanName} spares (${brandStr}${seriesStr ? ` - ${seriesStr}` : ''}). Request nameplate photos, 29-day warranty & global quote.`,
    `Order ${cleanName} replacement spares from Tawwakal Bhavnagar near Alang. New, refurbished & used tested hardware with 29-day warranty & fast global dispatch.`,
  ];
  for (const cand of candidates) {
    const normalized = cand.replace(/\s+/g, ' ').trim();
    if (normalized.length >= 130 && normalized.length <= 160) return normalized;
  }
  const fallback = candidates[candidates.length - 1].replace(/\s+/g, ' ').trim();
  if (fallback.length > 160) {
    return `${fallback.slice(0, 157).trimEnd()}...`;
  }
  return fallback;
}

const RAW_CATEGORY_PROFILES: Record<string, PartialCategorySeed> = {
  'kongsberg-marine-automation': {
    name: 'Kongsberg Marine Automation',
    coreCategory: 'Marine Automation',
    seoTitle: 'Kongsberg Marine Spares: RCU-502, RTB-420, C20',
    metaDescription:
      'Buy surplus & new unused Kongsberg Marine Automation spares: RCU-502, RTB-420, RDIOR-420, AutoChief C20 & DataChief C20. 29-day warranty, worldwide export.',
    h1Heading: 'Kongsberg Marine Automation Systems & Spare Modules',
    heroSummary:
      'Stockist of obsolete and surplus Kongsberg Maritime control units, RCU-502 controllers, RTB-420 termination boards, RDIOR-420 I/O modules, RMP-420 power units, AutoChief C20 panels, and DataChief C20 CANbus hardware.',
    keywords: [
      'Kongsberg marine automation spares',
      'Kongsberg RCU-502 supplier',
      'Kongsberg RTB-420 termination board',
      'Kongsberg RDIOR-420 module',
      'Kongsberg AutoChief C20 spares',
      'Kongsberg DataChief C20 controller',
      'Kongsberg RMP-420 power unit',
      'Kongsberg RDi-32 RAi-16',
      'Kongsberg Norcontrol ship spares',
      'obsolete Kongsberg propulsion parts',
      'surplus marine automation Bhavnagar Alang',
      'Kongsberg RHUB-200-5 RSER-200',
    ],
    topBrands: ['Kongsberg', 'Norcontrol'],
    popularSeries: ['AutoChief C20 / ACP Ver. 3', 'DataChief C20 (RCU-502 / RDIOR-420 / RDi-32 / RAi-16)', 'RTB-420 & RMP-420', 'RHUB-200-5 & RSER-200'],
    applications: [
      'Main Engine Bridge & ECR Propulsion Control',
      'Vessel Alarm & Monitoring Systems (AMS)',
      'Distributed Shipboard CANopen I/O Networks',
      'Power Management & Switchboard Interlocks',
    ],
    shortScope: 'Kongsberg AutoChief, DataChief, and Norcontrol propulsion, alarm monitoring, and termination hardware',
    checkHint: 'module revision code, CANbus node address compatibility, 24V DC input terminals, and PCB part number on the white label',
    checklist: [
      { parameter: 'Exact Part & Revision', whatToVerify: 'Match full Kongsberg code and Ver./Rev suffix (e.g., ACP Ver. 3, RDIOR-420 Rev).' },
      { parameter: 'System Architecture', whatToVerify: 'Confirm compatibility with DataChief C20, AutoChief C20, or K-Chief networks.' },
      { parameter: 'Bus & Power Supply', whatToVerify: 'Verify 18-32V DC ship supply and dual redundant CANopen / Ethernet ports.' },
      { parameter: 'Photos & Warranty', whatToVerify: 'Request unedited label and connector photos with 29-day warranty confirmation.' },
    ],
    guideParagraphs: [
      'Vessels running Kongsberg DataChief C20, AutoChief C20, or legacy Norcontrol automation cannot risk bridge telegraph faults, ECR monitor blackouts, or port state detention caused by obsolete OEM lead times. Sourcing direct replacement RCU-502, RDIOR-420, RDi-32, RAi-16, or RTB-420 hardware restores shipboard loops without migrating the entire vessel control system.',
      'Before dispatching any Kongsberg module, our engineering desk checks the white barcode label, PCB board number, Ver./Rev hardware index, and conformal coating alongside CANopen / Ethernet RJ45 and Phoenix terminal blocks. Many C20 series units look identical from the front housing while carrying distinct hardware revision jumpers for ACP Ver. 3 or K-Chief 600 cabinets.',
      'Tawwakal Marine & Automation supplies New / Unused, Refurbished & Tested, and Used / Tested Kongsberg ship spares directly from Bhavnagar near Alang, India. Buyers receive real unit and label photographs prior to payment, a standard 29-day functional warranty, and fast DHL/FedEx air export to vessels worldwide.',
    ],
    extraFaqs: [
      {
        question: 'Why match the exact Kongsberg hardware revision before ordering?',
        answer: 'Kongsberg C20 and Norcontrol modules often carry specific firmware or hardware revision indexes (such as Rev B1 or ACP Ver. 3) required by existing shipboard CANopen nodes.',
      },
      {
        question: 'Do you supply individual Kongsberg termination boards like RTB-420 and RMP-420 separately?',
        answer: 'Yes. We supply standalone RTB-420 termination bases, RMP-420 power distribution modules, RHUB-200-5 hubs, and RSER-200 serial units as well as main RCU-502 controllers.',
      },
    ],
  },
  'plc-systems': {
    name: 'PLC Systems & CPU Modules',
    coreCategory: 'Industrial Automation',
    seoTitle: 'PLC Systems: Siemens S7, Allen-Bradley, Modicon',
    metaDescription:
      'Buy obsolete, surplus & new unused PLC CPU modules from Siemens S7-300/S7-400, Allen-Bradley ControlLogix & Modicon. 29-day warranty, global delivery.',
    h1Heading: 'PLC Systems, CPU Processors & Automation Racks',
    heroSummary:
      'Global stockist of new unused, refurbished, and legacy programmable logic controllers (PLCs), CPU processors, communication couplers, and rack backplanes across Siemens SIMATIC, Schneider Modicon, Allen-Bradley, Mitsubishi MELSEC, and Omron platforms.',
    keywords: [
      'obsolete PLC systems supplier',
      'surplus PLC CPU module India',
      'Siemens SIMATIC S7-300 S7-400 PLC',
      'Siemens 6ES7315 CPU stockist',
      'Allen-Bradley ControlLogix 1756 PLC',
      'Schneider Modicon TM251MESE M340',
      'Mitsubishi MELSEC Q FX PLC',
      'Omron Sysmac CJ1W CS1W PLC',
      'used tested industrial PLC',
      'discontinued PLC replacement India',
      'marine auxiliary PLC spares',
      'refurbished PLC processors Bhavnagar',
    ],
    topBrands: ['Siemens', 'Schneider Electric', 'Allen-Bradley', 'Mitsubishi Electric', 'Omron', 'ABB'],
    popularSeries: ['Siemens SIMATIC S7-300 / S7-400 / S7-1200 / S7-1500', 'Schneider Modicon M251 / M340 / Quantum', 'Allen-Bradley 1756 ControlLogix / CompactLogix', 'Mitsubishi MELSEC Q & FX Series'],
    applications: [
      'Factory Production Line & Process Control',
      'Marine Auxiliary Switchboards & Pump Automation',
      'Boiler, Purifier & Ballast Sequencing Panels',
      'Drop-in Legacy Line Maintenance Without Rewiring',
    ],
    shortScope: 'modular and compact PLC CPUs, base racks, and logic controllers across legacy and current OEM platforms',
    checkHint: 'exact catalog suffix, E-Stand hardware revision, firmware version, work memory, and fieldbus ports (PROFINET, PROFIBUS DP, Modbus TCP, EtherNet/IP)',
    checklist: [
      { parameter: 'Exact Catalog Code', whatToVerify: 'Match complete OEM ordering number including suffix (e.g., 6ES7315-2EH14-0AB0, TM251MESE).' },
      { parameter: 'Protocol & Ports', whatToVerify: 'Verify onboard Ethernet/PROFINET, Modbus TCP, RS-485, CANopen, or PROFIBUS DP/MPI ports.' },
      { parameter: 'Power & Memory', whatToVerify: 'Confirm 24V DC or AC supply voltage, memory card requirements, and E-Stand/firmware revision.' },
      { parameter: 'Nameplate Verification', whatToVerify: 'Request close-up photos of the front/side label and terminal blocks before dispatch.' },
    ],
    guideParagraphs: [
      'Unexpected PLC CPU failure on an active packaging line, chemical plant, or vessel ballast switchboard can stall operations for days while OEM distributors quote multi-month lead times or forced migrations. Sourcing an exact catalog replacement from Tawwakal keeps existing ladder logic, rack wiring, and fieldbus addresses intact.',
      'Always match the complete ordering number and suffix rather than just the family name: Siemens E-Stand hardware versions, Schneider Modicon memory variants (such as TM251MESE), and Allen-Bradley ControlLogix Series A/B/C modules determine firmware compatibility, onboard PROFINET/Modbus TCP ports, and MMC/SD memory card support.',
      'Tawwakal Marine & Automation stocks both factory-sealed surplus and bench-tested legacy PLC processors in Bhavnagar, Gujarat. Every unit carries clear condition disclosure (New / Unused, Refurbished & Tested, or Used / Tested), a standard 29-day warranty, and real pre-dispatch nameplate photos.',
    ],
    extraFaqs: [
      {
        question: 'Can buying an exact replacement PLC CPU avoid cabinet rewiring?',
        answer: 'Yes. Matching the exact OEM catalog number and revision allows drop-in installation onto existing terminal bases and backplanes without modifying panel wiring or PLC programs.',
      },
      {
        question: 'Does the E-Stand or firmware version matter when replacing a Siemens or Allen-Bradley PLC?',
        answer: 'Yes. Certain STEP 7, TIA Portal, and Studio 5000 hardware configurations require matching or backward-compatible hardware revisions and firmware levels—share your existing label photo for verification.',
      },
    ],
  },
  'hmi-panels': {
    name: 'HMI Touch Panels & Displays',
    coreCategory: 'Industrial Automation',
    seoTitle: 'HMI Touch Panels: Messung, Siemens, Pro-face, Beijer',
    metaDescription:
      'Shop surplus, obsolete & new unused HMI touch panels: Messung MS-100T-PE, Siemens SIMATIC, Pro-face & Beijer. 29-day warranty, global delivery.',
    h1Heading: 'HMI Touch Panels & Industrial Operator Displays',
    heroSummary:
      'Source new, surplus, and discontinued HMI touchscreens, operator interfaces, and panel displays from Messung, Siemens, Pro-face, Beijer, Mitsubishi GOT, and Schneider Magelis to recover damaged machine screens without HMI project rewrites.',
    keywords: [
      'HMI touch panel supplier India',
      'obsolete HMI replacement panel',
      'Messung MS-100T-PE MS-60T-PE',
      'Siemens SIMATIC Comfort TP OP HMI',
      'Pro-face GP AGP marine HMI',
      'Beijer E1000 iX operator display',
      'Allen-Bradley PanelView Plus HMI',
      'Schneider Magelis Harmony touchscreen',
      'Mitsubishi GOT1000 GOT2000 HMI',
      'surplus industrial operator screen',
      'ship ECR HMI display spares',
      'used tested HMI Bhavnagar',
    ],
    topBrands: ['Messung', 'Siemens', 'Pro-face', 'Beijer', 'Mitsubishi Electric', 'Schneider Electric', 'Allen-Bradley'],
    popularSeries: ['Messung MS-60T-PE / MS-100T-PE', 'Siemens TP / MP / Comfort Panels', 'Pro-face GP / AGP Series', 'Beijer / E-Series Marine Operator Panels'],
    applications: [
      'CNC, Packaging & Factory Floor Control Desks',
      'Marine Engine Control Room (ECR) Monitoring',
      'Pump, Compressor & HVAC Operator Stations',
      'Legacy Machine Replacement Without Screen Re-engineering',
    ],
    shortScope: 'resistive and TFT operator touch panels, keypad terminals, and marine-grade visualization displays',
    checkHint: 'cutout dimensions, rear RS-232/RS-485/Ethernet ports, DC supply voltage (usually 24V DC), and exact rear label part suffix',
    checklist: [
      { parameter: 'Rear Label Part #', whatToVerify: 'Match complete model and hardware suffix (e.g., MS-100T-PE, MS-60T-PE) so project backups load cleanly.' },
      { parameter: 'Panel Cutout & Size', whatToVerify: 'Check screen diagonal (e.g., 5.7" to 15") and cabinet cutout width/height before swap.' },
      { parameter: 'Communication Ports', whatToVerify: 'Verify RS-232, RS-422/485, Ethernet, or MPI/PROFIBUS ports matching your PLC.' },
      { parameter: 'Display & Touch Check', whatToVerify: 'Request power-on screen photos or testing video with your enquiry.' },
    ],
    guideParagraphs: [
      'Cracked touch overlays, failing CCFL/LED backlights, and salt-corroded operator keypads are among the fastest causes of industrial machine stoppages. Because proprietary HMI project source files are frequently locked or unavailable on older equipment, swapping an exact OEM operator terminal is far safer and faster than porting screens to a brand-new HMI platform.',
      'Before ordering a replacement Messung, Siemens SIMATIC, Pro-face GP, or Beijer panel, verify the exact rear sticker catalog number, cutout footprint, DC vs AC power input, and COM1/COM2/Ethernet serial port configuration. On marine ECR consoles, confirm sunlight/dimming bezel support and panel gasket condition.',
      'Tawwakal stocks hard-to-find HMI panels in Bhavnagar near Alang with transparent New / Unused, Refurbished & Tested, and Used / Tested grades. We can share power-up screen photos and rear label verification prior to shipment along with a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can I request a power-on display test photo before an HMI panel ships?',
        answer: 'Yes. Ask our team during enquiry to send power-up backlight, touch response, and rear label verification photos before dispatch.',
      },
      {
        question: 'Why must the full rear label code match on replacement HMIs like Messung or Pro-face?',
        answer: 'Minor model suffixes change memory capacity, built-in Ethernet/RS-485 port availability, or runtime firmware compatibility required by your backup file.',
      },
    ],
  },
  'vfd-inverters': {
    name: 'VFD & Inverters',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'VFD Drives & Inverters: Danfoss VLT, ABB, Siemens',
    metaDescription:
      'Buy surplus & tested VFD drives and AC inverters from Danfoss VLT, ABB ACS800/ACS550, Siemens SINAMICS & Lenze. 29-day warranty, fast shipping from India.',
    h1Heading: 'Variable Frequency Drives (VFDs) & AC Inverters',
    heroSummary:
      'Surplus, reconditioned, and new unused industrial and marine variable frequency drives (VFDs) and AC inverters for pump/fan energy control, crane hoists, winches, and conveyor motors across Danfoss VLT, ABB, Lenze, Siemens, and Yaskawa.',
    keywords: [
      'VFD drives supplier India',
      'obsolete VFD inverter stockist',
      'Danfoss VLT FC 302 FC 202 VLT 5000',
      'ABB ACS800 ACS550 ACS880 drive',
      'Lenze 8200 8400 Vector inverter',
      'Siemens SINAMICS G120 Micromaster 440',
      'Yaskawa V1000 A1000 inverter spares',
      'Schneider Altivar ATV61 ATV71 VFD',
      'marine AC VFD drive spares',
      'refurbished variable frequency drive',
      'surplus VFD Bhavnagar Alang',
      'three phase AC inverter replacement',
    ],
    topBrands: ['Danfoss', 'ABB', 'Siemens', 'Schneider Electric', 'Lenze', 'Mitsubishi Electric', 'Yaskawa'],
    popularSeries: ['Danfoss VLT FC 302 / FC 202 / VLT 5000 / 6000', 'ABB ACS550 / ACS800 / ACS880', 'Lenze 8200 & 8400 Vector', 'Siemens SINAMICS G120 / Micromaster 440'],
    applications: [
      'Centrifugal Pumps, Cooling Fans & Blowers',
      'Shipboard Thrusters, Winches & Cargo Pumps',
      'Conveyor Drives & Heavy Extrusion Lines',
      'HVAC Chiller & Compressor Motor Control',
    ],
    shortScope: 'single-phase and three-phase AC variable frequency inverters, drive control cards, and keypad operators',
    checkHint: 'motor kW/HP rating, input voltage (230V / 380-480V / 690V), frame size code, IP enclosure, and mounted fieldbus/I/O option boards',
    checklist: [
      { parameter: 'Voltage & Power Rating', whatToVerify: 'Confirm 1-phase/3-phase input voltage, output amps, and kW/HP rating on drive nameplate.' },
      { parameter: 'Frame & Option Cards', whatToVerify: 'Check exact typecode for EMC filter, brake chopper, PROFIBUS/Modbus card, and coating.' },
      { parameter: 'Enclosure Protection', whatToVerify: 'Verify IP20 panel-mount vs IP54/IP66 wall-mount enclosure for damp marine spaces.' },
      { parameter: 'Condition & Test Video', whatToVerify: 'Ask for DC-bus/power-up photos, testing video, and 29-day warranty confirmation.' },
    ],
    guideParagraphs: [
      'Engine-room seawater cooling pumps, cargo winches, and industrial conveyors rely on variable frequency drives that run continuously under high ambient temperatures and harmonic loads. When a legacy Danfoss VLT 5000, ABB ACS800, or Siemens Micromaster trips permanently, direct OEM replacements avoid expensive backplate modification and PLC drive-telegram rewrites.',
      'Checking only kW rating is rarely enough on modern VFDs: you must verify input voltage class (380-480V vs 525-690V), frame enclosure (IP20 vs IP54/IP66), integrated brake chopper, conformal PCB coating for marine humidity, and installed option cards (such as PROFIBUS DP, Modbus TCP, or encoder modules).',
      'Tawwakal Marine & Automation maintains VFD drives and spare drive cards ready for global courier or port forwarding from Bhavnagar, Gujarat. Each listing includes clear condition transparency, optional power-up/test verification media on request, and a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Why does the full Danfoss or ABB drive typecode matter?',
        answer: 'Option suffixes determine integrated RFI filters, brake choppers, conformal PCB coating, IP enclosure rating, and fieldbus cards—matching the full nameplate typecode avoids drive trips or mounting mismatches.',
      },
      {
        question: 'Can you also supply individual VFD option cards, keypads, or internal IGBT/driver boards?',
        answer: 'Yes. Alongside complete VFDs, we stock LCP keypads, PROFIBUS/Ethernet option modules, and drive power/control PCBs—send your faulty board or drive code in your enquiry.',
      },
    ],
  },
  'ac-dc-drives': {
    name: 'Industrial AC & DC Drives',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'AC & DC Drives: Lenze Vector, ABB DCS, SIMOREG',
    metaDescription:
      'Source obsolete & surplus AC/DC motor drives: Lenze E82EV, ABB DCS500/800, Siemens SIMOREG & Parker 590P. Real label photos, 29-day warranty, global delivery.',
    h1Heading: 'Industrial AC & DC Motor Drives & Power Stages',
    heroSummary:
      'Heavy-duty AC vector drives and DC armature controllers for high-torque rolling mills, cranes, winches, extruders, and continuous processing plants across Lenze, ABB, Siemens, and Parker SSD.',
    keywords: [
      'industrial AC DC drive supplier',
      'obsolete DC motor drive stockist',
      'Lenze E82EV751_4C040 vector drive',
      'ABB DCS500 DCS800 DC drive',
      'Siemens SIMOREG DC-Master 6RA70',
      'Siemens MASTERDRIVES 6SE70',
      'Parker Eurotherm 590P DC drive',
      'used tested DC armature controller',
      'marine deck winch drive spares',
      'rolling mill DC drive India',
      'surplus Lenze 8200 9300 vector',
      'reconditioned heavy torque drives',
    ],
    topBrands: ['Lenze', 'ABB', 'Siemens', 'Parker SSD', 'Danfoss', 'Allen-Bradley'],
    popularSeries: ['Lenze 8200 / 9300 Vector (E82EV Series)', 'ABB ACS800 & DCS500/800', 'Siemens SIMOREG DC-Master & MASTERDRIVES', 'Parker Eurotherm 590P'],
    applications: [
      'Rolling Mills, Wire Drawing & Web Tension Lines',
      'Marine Deck Winches, Windlasses & Cranes',
      'Heavy Extruders, Mixers & Hoist Machinery',
      'Legacy DC Drive Retrofit & Spare Replacement',
    ],
    shortScope: 'regenerative and non-regenerative AC/DC drives, field controllers, and drive power modules',
    checkHint: 'armature/mains voltage, rated continuous amps, field excitation current, and mounted feedback/communication modules',
    checklist: [
      { parameter: 'Drive Topology', whatToVerify: 'Confirm 2-quadrant vs 4-quadrant regenerative AC or DC configuration.' },
      { parameter: 'Input & Motor Amps', whatToVerify: 'Verify AC line voltage, DC armature voltage/amps, and cooling fan voltage.' },
      { parameter: 'Control & Feedback Card', whatToVerify: 'Confirm encoder, resolver, or analog tachometer board compatibility.' },
      { parameter: 'Nameplate Verification', whatToVerify: 'Request clear chassis sticker and terminal block photos before shipping.' },
    ],
    guideParagraphs: [
      'Many wire-drawing benches, steel rolling mills, and shipboard winches still run rugged DC shunt motors and high-inertia vector drives whose original Siemens SIMOREG, MASTERDRIVES, or Lenze 8200 Vector series have been discontinued by OEMs. Sourcing exact surplus AC/DC power stages avoids costly motor replacement and mechanical coupling changes.',
      'Critical checks on heavy drives include 2-quadrant non-regenerative vs 4-quadrant regenerative thyristor bridges, DC armature current limits, external field exciter ratings, and attached feedback or bus cards (such as Profibus FIF modules on Lenze E82EV units or CUD cards on 6RA70).',
      'Tawwakal Marine & Automation checks nameplate details and terminal hardware side by side against customer label photos, offers New / Unused and tested surplus condition choices, and dispatches globally with a standard 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'How do I know if I need a 2-quadrant or 4-quadrant DC drive replacement?',
        answer: 'Hoists, winches, and reversing mills requiring regenerative braking use 4-quadrant (anti-parallel SCR bridge) drives, while unidirectional lines typically use 2-quadrant units—verify the exact OEM catalog code.',
      },
      {
        question: 'Do Lenze 8200 Vector drives require the separate FIF communication or function module?',
        answer: 'Many Lenze 8200 units mount plug-in function/fieldbus modules (such as standard I/O or PROFIBUS PT) on the front slot—confirm whether you need the base inverter alone or with a specific front module.',
      },
    ],
  },
  'controllers': {
    name: 'Controllers & Control Units',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Controllers & Soft Starters: Schneider LTMR, SMC-3',
    metaDescription:
      'Buy surplus & new unused controllers: Schneider TeSys LTMR08PFM, Modicon TM251MESE, Allen-Bradley SMC-3 & PID units. 29-day warranty, global export.',
    h1Heading: 'Automation Controllers, Motor Managers & Soft Starters',
    heroSummary:
      'Global stockist of industrial and marine controllers, solid-state soft starters, motor management relays, and process controllers including Schneider Modicon TM251MESE, Schneider TeSys T LTMR08PFM, Allen-Bradley SMC-3, and PID control units.',
    keywords: [
      'motor controller supplier India',
      'Schneider LTMR08PFM TeSys T controller',
      'Schneider Modicon TM251MESE stockist',
      'Allen-Bradley 150-C3NBD SMC-3 starter',
      'solid state soft starter spares',
      'industrial PID process controller',
      'Eurotherm Watlow temperature controller',
      'MCC motor management relay spares',
      'surplus marine control unit',
      'obsolete automation controller Bhavnagar',
      'Modbus PROFIBUS motor manager',
      'new unused control unit export',
    ],
    topBrands: ['Schneider Electric', 'Allen-Bradley', 'Siemens', 'ComAp', 'DEIF', 'Omron', 'ABB'],
    popularSeries: ['Schneider TeSys T LTMR / LTME', 'Schneider Modicon M241 / M251', 'Allen-Bradley SMC-3 / SMC-Flex', 'PID & Sequence Control Units'],
    applications: [
      'MCC Motor Control Centers & Pump Switchboards',
      'Three-Phase Compressor, Chiller & Fan Starting',
      'Marine Auxiliary Machinery Power Monitoring',
      'Machine Logic, PID Temperature & Process Loops',
    ],
    shortScope: 'motor management controllers, solid-state soft starters, embedded logic controllers, and PID process control units',
    checkHint: 'control supply voltage (24V DC vs 100-240V AC), full-load amp range, fieldbus interface (Modbus/Ethernet/DeviceNet), and catalog suffix',
    checklist: [
      { parameter: 'Control Supply Voltage', whatToVerify: 'Confirm 24V DC vs 100-240V AC coil/logic power variant before ordering (critical on TeSys T & SMC).' },
      { parameter: 'Current / Load Range', whatToVerify: 'Match motor current rating (e.g., 0.4-8A on LTMR08 vs 3-480A on soft starters).' },
      { parameter: 'Bus & Auxiliary I/O', whatToVerify: 'Confirm Modbus RTU, Ethernet, CANopen, or hardwired start/stop terminal compatibility.' },
      { parameter: 'Condition & Photos', whatToVerify: 'Inspect physical unit and nameplate photos with your enquiry.' },
    ],
    guideParagraphs: [
      'Modern switchboards and process skids depend on intelligent motor management relays (like Schneider TeSys T LTMR series), solid-state soft starters (Allen-Bradley SMC-3 / SMC-Flex), and compact logic controllers (Modicon M251). A single shorted control unit can immobilize critical compressors, pumps, or chillers.',
      'Pay close attention to logic supply voltage and protocol letters inside controller part numbers—for example, PFM vs BDM on Schneider TeSys T differentiates 100-240V AC vs 24V DC control supply and Modbus vs Ethernet/CANopen communication, while CT current windows (0.4-8A vs 5-100A) must match installed motor feeders.',
      'Tawwakal Marine & Automation supplies New / Unused and tested surplus controllers directly from Bhavnagar, India, backed by real nameplate verification, transparent unit photos, and a standard 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'What does the suffix difference mean on Schneider TeSys T controllers like LTMR08PFM?',
        answer: 'Letters in TeSys T part numbers specify the internal CT current window (e.g., 08 = 0.4-8A), communication protocol (M = Modbus, E = Ethernet, P = PROFIBUS), and control voltage (F/FM = 100-240V AC vs B/BD = 24V DC).',
      },
      {
        question: 'Can you verify coil and control power voltage before shipping a soft starter?',
        answer: 'Yes. Send your nameplate photo or existing part number via Send Enquiry and we confirm line voltage, amp frame, and control terminal ratings before dispatch.',
      },
    ],
  },
  'watch-cabin-units': {
    name: 'Watch Cabin Unit Displays',
    coreCategory: 'Marine Automation',
    seoTitle: 'Watch Cabin Units (WCU): Marine UMS Cabin Alarms',
    metaDescription:
      'Buy new unused & surplus marine Watch Cabin Unit (WCU) displays & UMS engineer call panels. Real unit photos, 29-day warranty, global ship spares export.',
    h1Heading: 'Watch Cabin Unit (WCU) Displays & Engineer Call Panels',
    heroSummary:
      'Stockist of marine watch cabin alarm display units (WCU) for chief engineer cabins, duty engineer cabins, officers’ messrooms, and bridge UMS watchkeeping alarm extensions.',
    keywords: [
      'Watch Cabin Unit display WCU',
      'marine WCU alarm panel supplier',
      'ship duty engineer call unit',
      'UMS unmanned machinery space cabin alarm',
      'Kongsberg Norcontrol WCU spare',
      'marine cabin alarm repeater India',
      'vessel bridge watch alarm unit',
      'new unused Watch Cabin Unit Bhavnagar',
      'ship engine room cabin display',
      '24VDC marine alarm unit Alang',
    ],
    topBrands: ['Kongsberg', 'Norcontrol', 'SELCO', 'Consilium'],
    popularSeries: ['Marine Duty Engineer WCU Displays', 'Bridge / Mess Room Alarm Call Units', 'Unmanned Machinery Space (UMS) Extension Panels'],
    applications: [
      'Unmanned Machinery Space (UMS) Engineer Cabins',
      'Chief Engineer & Duty Officer Call Stations',
      'Ship Navigation Bridge & Officers’ Messrooms',
      'Engine Control Room Alarm Repeaters',
    ],
    shortScope: 'duty-engineer cabin alarm display units, buzzer/acknowledge panels, and UMS watch extension units',
    checkHint: '24V DC supply, serial/CANbus loop type, cutout/flush mounting dimensions, and vessel UMS alarm system compatibility',
    checklist: [
      { parameter: 'Interface Protocol', whatToVerify: 'Verify CANbus, RS-485 NMEA/Modbus, or parallel contact loop compatibility with main AMS.' },
      { parameter: 'Mounting & Bezel', whatToVerify: 'Check flush-mount cutout dimensions and cabin panel orientation.' },
      { parameter: 'Operating Voltage', whatToVerify: 'Confirm 24V DC shipboard emergency battery supply rating.' },
      { parameter: 'Live Unit Photos', whatToVerify: 'Request front bezel, rear terminal, and label photos prior to shipping.' },
    ],
    guideParagraphs: [
      'Unmanned Machinery Space (UMS) class rules require functioning remote duty-engineer cabin alarm repeaters so critical machinery, bilge, or fire warnings reach the on-watch officer immediately outside engine-room hours. Replacing faulty WCU panels quickly keeps vessel UMS certification compliant during port inspections.',
      'Cabin units vary significantly across shipboard AMS makers by bus protocol (CANopen, RS-485 NMEA/Modbus, or hardwired loop), recessed cutout height/width, buzzer mute logic, and front selector switch configuration. Matching rear terminal numbering and bezel dimensions saves carpentry and bulkhead rewiring in officer quarters.',
      'Tawwakal Marine & Automation stocks Watch Cabin Unit displays in New / Unused and tested surplus condition in Bhavnagar near Alang, providing pre-dispatch bezel and rear terminal photos along with a 29-day warranty and worldwide vessel forwarding.',
    ],
    extraFaqs: [
      {
        question: 'Are Watch Cabin Units compatible across any vessel AMS system?',
        answer: 'No. Serial/CANbus WCUs are tied to specific AMS maker protocols (such as Kongsberg, Norcontrol, or Prax), while relay-driven panels work with dry alarm contacts—verify rear label and terminal markings first.',
      },
      {
        question: 'Can you share bulkhead cutout size and rear terminal pinout photos before purchase?',
        answer: 'Yes. Submit an enquiry for the Watch Cabin Unit and our Bhavnagar team will send rear plug, sticker, and bezel measurements.',
      },
    ],
  },
  'network-switches': {
    name: 'Network Switches',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Network Switches: HP A3600, SCALANCE, Hirschmann',
    metaDescription:
      'Source surplus & new unused HP A3600, Siemens SCALANCE, Hirschmann & Moxa industrial Ethernet switches. 29-day warranty, global delivery from India.',
    h1Heading: 'Industrial & Marine Ethernet Network Switches',
    heroSummary:
      'Managed and unmanaged industrial Ethernet switches including HP A3600 series, Siemens SCALANCE, Hirschmann, and Moxa hardware for PLC ring networks, SCADA control rooms, and shipboard telemetry backbones.',
    keywords: [
      'HP A3600 network switch stockist',
      'HPE JG299A JD333A network switch',
      'industrial DIN rail Ethernet switch',
      'Siemens SCALANCE X switch spares',
      'Hirschmann RS20 RS30 Moxa EDS',
      'managed marine network switch',
      'surplus rackmount Ethernet switch India',
      'legacy SCADA control network switch',
      'SFP fiber industrial switch spare',
      'new unused network switch Bhavnagar',
    ],
    topBrands: ['HP / HPE', 'Siemens', 'Hirschmann', 'Moxa', 'Cisco', 'Kongsberg'],
    popularSeries: ['HP A3600 / HPE 3600 Series', 'Siemens SCALANCE X', 'Hirschmann RS / MACH', 'Moxa EDS Series'],
    applications: [
      'Control Room SCADA & PLC Ring Networks',
      'Marine Integrated Bridge & DataChief Backbones',
      'Redundant Fiber / Copper Plant Floor Telemetry',
      'Legacy Enterprise & Rackmount Network Spares',
    ],
    shortScope: 'managed rackmount and DIN-rail Ethernet switches, SFP fiber uplinks, and marine control network hubs',
    checkHint: 'port count (RJ45 vs SFP fiber), 24V DC vs 110/230V AC supply, PoE support, and exact HP/OEM switch revision',
    checklist: [
      { parameter: 'Port & Media Mix', whatToVerify: 'Confirm 10/100/1000 RJ45 ports and single-mode/multi-mode SFP fiber slots.' },
      { parameter: 'Power Input', whatToVerify: 'Verify redundant 24V DC DIN-rail input vs 100-240V AC rackmount PSU.' },
      { parameter: 'Switch Role', whatToVerify: 'Check managed (VLAN/RSTP/ring redundancy) vs unmanaged plug-and-play needs.' },
      { parameter: 'Nameplate Check', whatToVerify: 'Request full product label and port faceplate photos before ordering.' },
    ],
    guideParagraphs: [
      'Modern SCADA networks, DataChief alarm systems, and PROFINET/EtherNet-IP cells rely on managed switching hardware configured with strict VLANs, IGMP snooping, or redundant fiber ring protocols (MRP/RSTP). Dropping in a generic office switch often breaks cyclic PLC communication or causes packet storms.',
      'Whether maintaining legacy 19-inch rackmount HP A3600 enterprise switches or hardened 24V DC DIN-rail Moxa, Hirschmann, and Siemens SCALANCE switches, matching the exact part SKU ensures SFP transceiver modules, PoE budgets, and configuration files restore cleanly.',
      'Tawwakal supplies New / Unused and tested surplus industrial network switches from Bhavnagar, Gujarat with clear faceplate and serial label verification photos, 29-day functional warranty coverage, and urgent international courier shipping.',
    ],
    extraFaqs: [
      {
        question: 'Are HP A3600 and industrial DIN-rail Ethernet switches available in New / Unused condition?',
        answer: 'Yes, several switch models in our inventory are stocked in New / Unused surplus condition; condition and real unit photos are confirmed on every quotation.',
      },
      {
        question: 'Do managed switches ship with SFP transceivers or bare cages?',
        answer: 'Unless explicitly listed, SFP fiber optics are sold separately from the base switch chassis—let us know your multimode/singlemode wavelength requirements when enquiring.',
      },
    ],
  },
  'pcb-boards': {
    name: 'Electronic PCB Boards',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Marine & Industrial PCB Boards: Control & Drive Cards',
    metaDescription:
      'Buy obsolete & new unused marine and industrial PCB boards: drive gate cards, ship telegraph, OMD & PLC PCBs. 29-day warranty, global delivery from India.',
    h1Heading: 'Industrial & Marine Electronic Control PCB Boards',
    heroSummary:
      'Printed circuit boards (PCBs), VFD gate-driver cards, auxiliary power supply boards, communication interface cards, and hard-to-find marine console electronic assemblies across leading OEM automation platforms.',
    keywords: [
      'marine PCB boards supplier India',
      'obsolete electronic PCB card stockist',
      'VFD gate driver IGBT PCB board',
      'ship engine control PCB spares',
      'Kongsberg Nabco Graviner PCB board',
      'printed circuit board automation Alang',
      'surplus industrial control PCB',
      'Danfoss ABB inverter spare PCB',
      'new unused electronic board Bhavnagar',
      'legacy rack spare PCB cards',
    ],
    topBrands: ['Siemens', 'ABB', 'Kongsberg', 'Nabco', 'Graviner', 'Danfoss', 'JRCS', 'Yaskawa'],
    popularSeries: ['Drive Power & Gate Driver Boards', 'PLC Backplane & CPU PCBs', 'Ship Engine Telegraph & OMD PCBs', 'I/O Interface & Relay Cards'],
    applications: [
      'Inverter & Servo Drive Internal Repair',
      'Marine Engine Telegraph, Governor & OMD Consoles',
      'Boiler Burner Control & Alarm Matrix Panels',
      'Obsolete Control Rack Board Replacement',
    ],
    shortScope: 'bare and conformal-coated OEM electronic control PCBs, power cards, and interface boards',
    checkHint: 'exact silkscreen PCB code, sticker assembly number, revision index, and edge-connector pin layout',
    checklist: [
      { parameter: 'Silkscreen vs Assembly #', whatToVerify: 'Share BOTH the printed PCB board number and adhesive barcode sticker part code.' },
      { parameter: 'Hardware Revision & EPROM', whatToVerify: 'Check jumper settings, EEPROM/firmware chips, and revision letters carefully.' },
      { parameter: 'ESD & Physical Check', whatToVerify: 'Request high-resolution front and back PCB photographs showing all connectors.' },
      { parameter: 'Side-by-Side Matching', whatToVerify: 'Upload or email photos of your faulty board for visual verification.' },
    ],
    guideParagraphs: [
      'When an isolated power stage board, optocoupler card, or ship-console PCB burns out inside a large VFD or bridge console, OEMs rarely sell board-level spares—often quoting complete drive or rack replacements costing tens of thousands of dollars. Direct replacement OEM PCBs keep legacy capital equipment running sustainably.',
      'Identifying a bare PCB accurately requires checking both the copper/silkscreen board fabrication number AND the adhesive assembly/firmware barcode sticker, because one bare PCB layout can serve several different firmware-loaded part numbers or jumper options.',
      'Tawwakal stocks a wide range of New / Unused and inspected surplus marine and industrial PCB assemblies near Alang in Bhavnagar. Send clear top and bottom photographs of your damaged card for side-by-side layout verification, ESD-safe packing, and 29-day warranty support.',
    ],
    extraFaqs: [
      {
        question: 'Why are both the PCB silkscreen number and barcode sticker number needed?',
        answer: 'Manufacturers often share the same blank PCB revision across multiple firmware-programmed assembly numbers; checking both prevents subtle EPROM, resistor, or connector mismatches.',
      },
      {
        question: 'How are spare electronic PCB boards packed for international dispatch?',
        answer: 'Boards are packed in anti-static ESD shielding bags with rigid foam cushioning inside export cartons for DHL/FedEx air transit.',
      },
    ],
  },
  'mtl-intrinsic-safety-modules': {
    name: 'MTL Intrinsic Safety Modules',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'MTL Intrinsic Safety Barriers: MTL5500, MTL4500',
    metaDescription:
      'Buy new unused & surplus Eaton MTL intrinsic safety isolators & Zener barriers: MTL5500, MTL4500 & MTL7700 series. 29-day warranty, global delivery from India.',
    h1Heading: 'MTL Intrinsic Safety Barriers, Isolators & Hazardous Area Modules',
    heroSummary:
      'Surplus and new unused Eaton MTL intrinsic safety galvanic isolators, Zener barriers, analog/digital signal repeaters, and Ex hazardous-location interface modules for tankers, refineries, and chemical plants.',
    keywords: [
      'MTL intrinsic safety modules supplier',
      'Eaton MTL5500 galvanic isolator',
      'MTL5541 MTL5544 MTL5511 MTL5575',
      'MTL4500 backplane isolator module',
      'MTL7700 shunt diode Zener barrier',
      'hazardous area Ex barrier India',
      'marine tanker cargo IS barrier',
      'obsolete MTL4000 MTL5000 spares',
      'NAMUR switch IS isolator module',
      'HART intrinsic safety repeater',
      'surplus Eaton MTL Bhavnagar',
    ],
    topBrands: ['MTL (Eaton)', 'Pepperl+Fuchs', 'Turck', 'Stahl'],
    popularSeries: ['MTL5500 Series Galvanic Isolators', 'MTL4500 Backplane Modules', 'MTL7700 Shunt-Diode Zener Barriers', 'MTL5000 / MTL4000 Legacy Series'],
    applications: [
      'Oil & Chemical Tanker Cargo Monitoring Loops',
      'Refinery, Gas Terminal & Zone 0/1/2 Instrumentation',
      '4-20mA Transmitter, Thermocouple & Solenoid Isolation',
      'NAMUR Proximity Switch Intrinsically Safe Inputs',
    ],
    shortScope: 'galvanic isolators, Zener safety barriers, HART-transparent repeaters, and Ex loop interfaces',
    checkHint: 'exact MTL model suffix (e.g., MTL5541 vs MTL5544), number of channels, loop power vs passive input, and base/backplane compatibility',
    checklist: [
      { parameter: 'Exact Model & Channel Count', whatToVerify: 'Confirm 1-ch vs 2-ch model codes (e.g., AI, AO, DI switch/proximity, or solenoid driver).' },
      { parameter: 'DIN Rail vs Backplane', whatToVerify: 'MTL5500 mounts on DIN rail whereas MTL4500 plugs onto custom termination backplanes.' },
      { parameter: 'Signal & HART Pass-Through', whatToVerify: 'Check 4-20mA, NAMUR, thermocouple, or HART bidirectional support.' },
      { parameter: 'Label & Housing Check', whatToVerify: 'Request side-label and terminal block photos before confirming your order.' },
    ],
    guideParagraphs: [
      'Oil/chemical tankers, LNG terminals, and petrochemical plants rely on Eaton MTL intrinsic safety barriers to clamp electrical energy entering Zone 0, Zone 1, and Zone 2 hazardous atmospheres. Replacing damaged barriers loop-for-loop restores critical tank gauging, ESD valve, and gas-detection signals without re-certifying hazardous-area loop drawings.',
      'Even a single digit inside an MTL model code fundamentally changes loop function: MTL5541/5544 handle 4-20mA repeater/transmitter inputs, MTL5511/5514 handle switch/NAMUR discrete channels, while MTL4500 modules require system termination backplanes rather than standard DIN rails.',
      'Tawwakal Marine & Automation carries bulk New / Unused MTL intrinsic safety hardware alongside legacy MTL4000/5000 units ready for quick export from Bhavnagar, Gujarat with clear terminal plug checks and a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'What is the difference between Eaton MTL5500 and MTL4500 series modules?',
        answer: 'MTL5500 modules are standalone DIN-rail mounted galvanic isolators with removable blue/black screw terminals, whereas MTL4500 modules plug directly onto manufacturer-specific DCS termination backplanes.',
      },
      {
        question: 'Can you supply bulk quantities of MTL intrinsic safety modules for plant turnarounds?',
        answer: 'Yes. Many MTL barriers are stocked in multi-piece New / Unused quantities—include your required model numbers and piece count in the enquiry form for bulk availability.',
      },
    ],
  },
  'servo-drives': {
    name: 'Servo Drives & Amplifiers',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Obsolete Servo Drives: Yaskawa, Mitsubishi, Siemens',
    metaDescription:
      'Buy obsolete, refurbished & surplus servo drives: Yaskawa Sigma, Mitsubishi MR-J3/J4, Siemens SIMODRIVE & Kinetix. 29-day warranty, global delivery.',
    h1Heading: 'Industrial Servo Drives & Motion Amplifiers',
    heroSummary:
      'Obsolete, tested, and surplus AC/DC servo amplifiers and multi-axis motion drives from Yaskawa Sigma, Mitsubishi MELSERVO, Siemens SINAMICS S120 / SIMODRIVE 611, Fanuc, Allen-Bradley Kinetix, and Lenze.',
    keywords: [
      'obsolete servo drive supplier India',
      'Yaskawa Sigma SGDH SGDM SGDV drive',
      'Mitsubishi MELSERVO MR-J2S MR-J3 MR-J4',
      'Siemens SIMODRIVE 611 6SN1123 6SN1118',
      'Siemens SINAMICS S120 servo module',
      'Allen-Bradley Kinetix Ultra 3000 drive',
      'Fanuc Alpha Beta servo amplifier',
      'Lenze 9300 ECS servo controller',
      'surplus CNC servo amplifier stockist',
      'used tested AC servo drive Bhavnagar',
    ],
    topBrands: ['Yaskawa', 'Mitsubishi Electric', 'Siemens', 'Allen-Bradley', 'Omron', 'Lenze', 'Beckhoff'],
    popularSeries: ['Yaskawa Sigma-II / Sigma-5 / Sigma-7', 'Mitsubishi MELSERVO MR-J2S / J3 / J4', 'Siemens SIMODRIVE 611 & SINAMICS S120', 'Allen-Bradley Ultra / Kinetix'],
    applications: [
      'CNC Machining Centers & Precision Tooling',
      'High-Speed Packaging, Labeling & Bottling',
      'Robotic Pick-and-Place & Cut-to-Length Lines',
      'Printing & Textile Synchronized Axis Control',
    ],
    shortScope: 'single-axis and multi-axis servo amplifiers, power sections, and motion control drives',
    checkHint: 'command interface (pulse/analog, MECHATROLINK, SERCOS, EtherCAT, PROFINET), supply voltage, capacity code, and compatible motor encoder',
    checklist: [
      { parameter: 'Command Protocol', whatToVerify: 'Confirm analog/pulse train vs EtherCAT, MECHATROLINK, SSCNET, SERCOS, or PROFINET.' },
      { parameter: 'Voltage & Axis Capacity', whatToVerify: 'Match 200V vs 400V input class and rated output kW/amps to the connected servo motor.' },
      { parameter: 'Encoder Compatibility', whatToVerify: 'Ensure amplifier matches incremental, absolute serial, or resolver motor feedback.' },
      { parameter: 'Connector & Display Photos', whatToVerify: 'Request close-up nameplate and front connector photos with your enquiry.' },
    ],
    guideParagraphs: [
      'High-speed packaging, printing, CNC, and robotics machinery depend on tightly synchronized servo amplifiers whose parameters and high-speed optical buses (SSCNET, MECHATROLINK, SERCOS, EtherCAT) cannot easily accept substitute brands. Sourcing an exact legacy Yaskawa SGDH/SGDV, Mitsubishi MR-J2S/J3, or Siemens SIMODRIVE 611 keeps production tolerances exact.',
      'Before purchasing a servo drive, verify both the power section code AND plugged-in control card / option interface (such as dual-axis vs single-axis LT modules or 6SN1118 control cards), mains class (200V AC vs 400V AC), and absolute encoder battery compatibility.',
      'Tawwakal Marine & Automation checks full catalog suffixes, bus sockets, and cooling fans prior to shipping, providing transparent condition reporting, unedited chassis photos, and a standard 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'On Siemens SIMODRIVE 611 units, are power modules and 6SN1118 control cards sold separately or complete?',
        answer: 'Both options are common—confirm whether you need only the LT power module (6SN1123), only the closed-loop plug-in control board (6SN1118), or a complete tested assembly.',
      },
      {
        question: 'Why verify communication suffix letters on Yaskawa and Mitsubishi servo drives?',
        answer: 'Suffix letters distinguish standard pulse/analog inputs from network interfaces like MECHATROLINK-II/III, SSCNET III/H, or EtherCAT, which are not interchangeable.',
      },
    ],
  },
  'servo-motors': {
    name: 'Servo Motors & Resolvers',
    coreCategory: 'Industrial Automation',
    seoTitle: 'AC Servo Motors: Siemens 1FK7, Yaskawa, Mitsubishi',
    metaDescription:
      'Shop obsolete & surplus AC servo motors, brakes & encoders: Siemens 1FK7/1FT6, Yaskawa SGM & Mitsubishi MELSERVO. 29-day warranty, global delivery.',
    h1Heading: 'AC Synchronous Servo Motors, Encoders & Resolvers',
    heroSummary:
      'Surplus and tested brushless AC servo motors, holding-brake motors, resolvers, and optical encoder units from Siemens, Yaskawa, Mitsubishi, Allen-Bradley, and Lenze for CNC and factory motion axes.',
    keywords: [
      'AC servo motor supplier India',
      'obsolete servo motor replacement',
      'Siemens 1FK7 1FT6 1FT7 servo motor',
      'Yaskawa SGMGH SGMAH SGMJV motor',
      'Mitsubishi HC HG HF servo motor',
      'Allen-Bradley MPL servo motor spares',
      'servo motor with holding brake',
      'incremental absolute encoder servo',
      'surplus CNC axis motor Bhavnagar',
      'industrial resolver feedback motor',
    ],
    topBrands: ['Siemens', 'Yaskawa', 'Mitsubishi Electric', 'Allen-Bradley', 'Lenze', 'Omron'],
    popularSeries: ['Siemens 1FK7 / 1FT6 / 1FT7', 'Yaskawa SGM / SGMA / SGMG / SGMJ', 'Mitsubishi HC / HF / HG Series', 'Allen-Bradley MPL Series'],
    applications: [
      'Servo Axis Actuation & Linear Ballscrews',
      'Injection Molding, Forming & Packaging Axes',
      'CNC Spindle & Feed Drive Replacements',
      'Automated Marine & Crane Winch Feedback',
    ],
    shortScope: 'high-torque AC servo motors with integral brakes, optical encoders, and heavy-duty resolvers',
    checkHint: 'shaft diameter/keyway, holding brake option (24V DC), flange bolt circle, rated RPM, and exact encoder/resolver suffix',
    checklist: [
      { parameter: 'Brake & Shaft Option', whatToVerify: 'Check whether the replacement requires an internal 24V DC holding brake, keyway, or oil seal.' },
      { parameter: 'Encoder Type', whatToVerify: 'Confirm incremental vs absolute multi-turn encoder or resolver pinout.' },
      { parameter: 'Flange & Mounting', whatToVerify: 'Match shaft diameter, pilot boss, and connector orientation (rotatable vs fixed).' },
      { parameter: 'Nameplate Check', whatToVerify: 'Share full motor nameplate photo to confirm mechanical and electrical match.' },
    ],
    guideParagraphs: [
      'Oil ingress past front shaft seals, burnt holding brakes, and cracked optical encoder discs frequently disable servo motors on machine-tool and packaging axes. Substituting an aftermarket frame often forces custom adaptor flanges, new couplings, and amplifier auto-tuning problems.',
      'Even a single suffix letter on Siemens 1FK7, Yaskawa SGM, or Mitsubishi HG motors decides whether the shaft is smooth vs keyed, whether a 24V DC fail-safe holding brake is built in, and whether the feedback device is resolver, EnDat, incremental, or 20-bit multi-turn absolute.',
      'Tawwakal Marine & Automation inspects motor shaft keyways, power/encoder plug pins, and rating plates visually before packing in reinforced export boxes with a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a non-brake servo motor replace a holding-brake motor on vertical axes?',
        answer: 'No. Vertical or Z-axis ballscrews depend on the integrated 24V DC electromagnetic holding brake to keep loads from dropping on E-stop; always match the brake option code.',
      },
      {
        question: 'Do you provide connector and shaft close-up photos before dispatch?',
        answer: 'Yes. We share close-ups of the motor nameplate, shaft keyway/thread, and power/encoder receptacles before dispatch.',
      },
    ],
  },
  'io-modules': {
    name: 'I/O Modules & Expansion Racks',
    coreCategory: 'Industrial Automation',
    seoTitle: 'PLC I/O Modules: Siemens ET200, Beckhoff, Point I/O',
    metaDescription:
      'Buy new unused & surplus PLC I/O modules: Siemens SM321/ET200, Beckhoff EL/KL, Allen-Bradley Point I/O & Kongsberg RDi-32. 29-day warranty, global shipping.',
    h1Heading: 'Digital, Analog & Remote I/O Expansion Modules',
    heroSummary:
      'Stockist of digital input/output, analog 4-20mA/0-10V, RTD/thermocouple, and remote fieldbus I/O modules across Siemens SM321/SM331/ET200, Beckhoff EtherCAT KL/EL terminals, Allen-Bradley 1734/1756, and Kongsberg RDi/RAi systems.',
    keywords: [
      'PLC I/O module supplier India',
      'Siemens SM321 SM322 SM331 module',
      'Siemens ET200S ET200M ET200SP spares',
      'Beckhoff EL1008 EL2008 KL terminals',
      'Allen-Bradley 1734 Point I/O 1756',
      'Kongsberg RDi-32 RAi-16 RDO-16',
      'WAGO 750 fieldbus I/O module',
      'analog 4-20mA PLC input card',
      'surplus remote I/O expansion rack',
      'obsolete PLC I/O board Bhavnagar',
    ],
    topBrands: ['Siemens', 'Beckhoff', 'Allen-Bradley', 'Kongsberg', 'Schneider Electric', 'WAGO'],
    popularSeries: ['Siemens SM321 / SM322 / SM331 & ET200S/M/SP', 'Beckhoff Bus Terminals (KL / EL Series)', 'Allen-Bradley 1734 Point I/O & 1756 I/O', 'Kongsberg RDi-32 / RAi-16 / RDO-16'],
    applications: [
      'Field Sensor & Switch Acquisition in Cabinets',
      'Marine Engine Room Distributed I/O Nodes',
      '4-20mA Analog & RTD Temperature Monitoring',
      'Solenoid, Relay & Control Valve Discrete Outputs',
    ],
    shortScope: 'modular rack I/O cards, DIN-rail slice I/O, terminal bases, and bus couplers',
    checkHint: 'signal type (24V DC sink/source, 120/230V AC, relay, 4-20mA, RTD Pt100), channel count, isolation group, and terminal block inclusion',
    checklist: [
      { parameter: 'Signal & Polarity', whatToVerify: 'Verify 24V DC sinking vs sourcing inputs/outputs, or relay vs transistor output ratings.' },
      { parameter: 'Channel Density & Isolation', whatToVerify: 'Confirm 8/16/32 channels and whether channel-to-channel optical isolation is needed.' },
      { parameter: 'Terminal Base / Front Connector', whatToVerify: 'Check whether your installation reuses existing front plugs or requires a terminal module.' },
      { parameter: 'Part Suffix Verification', whatToVerify: 'Request photos of the full side catalog code and connector pins.' },
    ],
    guideParagraphs: [
      'Field shorts on limit switches, corroded offshore 4-20mA loops, and lightning surges routinely damage individual PLC input/output channels in ET200, ControlLogix, Beckhoff, and Kongsberg distributed racks. Replacing just the affected slice or backplane card brings field telemetry back online in minutes.',
      'Carefully check whether digital cards are sinking (NPN) or sourcing (PNP), whether outputs switch 24V DC solid-state vs dry relay contacts, and whether Siemens ET200/S7-300 front connectors or terminal bases (TM-E) are required with the module.',
      'Tawwakal stocks single-slot I/O modules, bus couplers, and terminal blocks in New / Unused and tested surplus grades from Bhavnagar, India, ready for global shipping with a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can Siemens S7-300 or ET200S I/O modules ship with matching front connectors or terminal modules?',
        answer: 'Yes, where stocked. Specify in your enquiry if you also require the 20-pin/40-pin front connector or ET200 terminal base along with the electronics module.',
      },
      {
        question: 'What is the difference between Beckhoff KL (K-bus) and EL (EtherCAT) I/O slices?',
        answer: 'Beckhoff KL terminals communicate over internal K-bus behind BK/BC couplers, while EL terminals run native high-speed EtherCAT behind EK couplers—they cannot be mixed on the same bus coupler.',
      },
    ],
  },
  'circuit-breakers': {
    name: 'Circuit Breakers & Switchgear',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Circuit Breakers: ABB Tmax, Schneider NSX, Terasaki',
    metaDescription:
      'Buy surplus & new unused MCCBs, ACBs & marine switchgear: ABB Tmax/Emax, Schneider Compact NSX/Masterpact & Terasaki. 29-day warranty, worldwide export.',
    h1Heading: 'Industrial & Marine Circuit Breakers & Switchgear',
    heroSummary:
      'Molded case circuit breakers (MCCB), air circuit breakers (ACB), motor protection breakers (MPCB), and electronic trip units from ABB Tmax/Emax, Schneider Compact NSX/Masterpact, Siemens 3VL/3WL, and Terasaki marine switchboards.',
    keywords: [
      'marine circuit breaker supplier',
      'obsolete MCCB ACB stockist India',
      'ABB Tmax Emax circuit breaker',
      'Schneider Compact NSX Masterpact ACB',
      'Terasaki TemBreak marine switchgear',
      'Siemens SENTRON 3VL 3WL breaker',
      'Merlin Gerin Compact NS breaker spares',
      'air circuit breaker trip unit UVR',
      'ship main switchboard breaker Alang',
      'surplus industrial MCCB Bhavnagar',
    ],
    topBrands: ['ABB', 'Schneider Electric', 'Siemens', 'Terasaki', 'Mitsubishi Electric', 'Merlin Gerin'],
    popularSeries: ['ABB Tmax XT / Sace Emax', 'Schneider Compact NS / NSX & Masterpact', 'Siemens SENTRON 3VL / 3WL', 'Terasaki TemBreak Marine Series'],
    applications: [
      'Ship Main & Emergency Switchboards',
      'Factory Main Distribution & Motor Control Panels',
      'Generator Protection & Shore Power Connections',
      'Heavy Industrial Feeder & Transformer Protection',
    ],
    shortScope: '3-pole and 4-pole MCCBs, air circuit breakers, electronic trip units, shunt trips, and motorized mechanisms',
    checkHint: 'frame rating (In amps), breaking capacity (Icu kA at 440V/690V AC), poles (3P/4P), fixed vs withdrawable cradle, and coil voltage of shunt/UVR accessories',
    checklist: [
      { parameter: 'Amps & Breaking Capacity', whatToVerify: 'Match rated current (In), frame size, and short-circuit kA rating (e.g., 50kA / 65kA at 415/440V AC).' },
      { parameter: 'Poles & Mounting', whatToVerify: 'Confirm 3-pole vs 4-pole, fixed vs plug-in/drawout cassette, and rear busbar orientation.' },
      { parameter: 'Trip Unit & Accessories', whatToVerify: 'Verify thermal-magnetic vs electronic trip unit, motor operator voltage, UVR, and shunt coils.' },
      { parameter: 'Nameplate & Contact Check', whatToVerify: 'Request nameplate and pole/contact photos before ordering.' },
    ],
    guideParagraphs: [
      'Older factory main distribution switchboards and shipboard 440V AC panels frequently rely on discontinued Merlin Gerin Compact NS, ABB Sace Emax, or Terasaki TemBreak molded-case and air circuit breakers. Matching the exact frame and drawout chassis avoids costly copper busbar re-machining and panel shutdowns.',
      'Beyond rated amperage and pole count, confirm short-circuit breaking capacity (kA at 415/440V or 690V AC), fixed vs withdrawable/plug-in base, Micrologic/PR trip-unit functionality, and internal shunt trip, undervoltage release (UVR), or motorized charging coil voltages.',
      'Tawwakal Marine & Automation inspects switchboard breakers in Bhavnagar near Alang, offering New / Unused and tested surplus breakers, standalone trip units, and coils with real contact photos and a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you supply only the Micrologic / electronic trip unit or UVR coil separately?',
        answer: 'Yes. In addition to complete MCCBs and ACBs, we frequently stock standalone trip units, undervoltage releases (UVR), shunt coils, and auxiliary switches—send the exact accessory part number.',
      },
      {
        question: 'Why must I check fixed vs drawout / plug-in configuration on Terasaki and Masterpact breakers?',
        answer: 'Drawout ACBs and plug-in MCCBs have specific rear moving contacts, interlock guides, and racking frames that differ from standard front-connected fixed breakers.',
      },
    ],
  },
  'power-supplies': {
    name: 'Industrial Power Supplies',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: '24V DC Power Supplies: Siemens SITOP, Phoenix QUINT',
    metaDescription:
      'Order surplus & new unused 24V DC DIN-rail SMPS power supplies: Siemens SITOP 6EP1, Phoenix Contact QUINT & PULS. 29-day warranty, global delivery.',
    h1Heading: 'Industrial & Marine DC Power Supplies (SMPS)',
    heroSummary:
      'Stockist of regulated 24V DC and multi-rail DIN-rail switch-mode power supplies, diode redundancy modules, and DC-DC converters across Siemens SITOP, Phoenix Contact QUINT, PULS, Omron, ABB, and NABCO.',
    keywords: [
      '24V DC DIN rail power supply',
      'Siemens SITOP 6EP1 power supply',
      'Phoenix Contact QUINT TRIO PSU',
      'PULS Dimension 24V 10A 20A SMPS',
      'marine 24VDC power supply unit',
      'redundant power supply module India',
      'Weidmuller Omron industrial SMPS',
      'ship console DC-DC converter',
      'surplus 400V 3-phase DC PSU',
      'new unused DIN rail SMPS Bhavnagar',
    ],
    topBrands: ['Siemens', 'Phoenix Contact', 'Weidmuller', 'Omron', 'ABB', 'PULS', 'NABCO'],
    popularSeries: ['Siemens SITOP Modular / Smart (6EP1)', 'Phoenix Contact QUINT / TRIO', 'PULS Dimension CS / QS', 'Marine Dual-Redundant 24V DC PSUs'],
    applications: [
      'PLC, HMI & Distributed Fieldbus Cabinet Power',
      'Marine Bridge & Engine Room 24V DC Consoles',
      'Redundant N+1 Fail-Safe Sensor & Valve Loops',
      'Industrial Relay & Control Circuit Power Rails',
    ],
    shortScope: '1-phase and 3-phase input regulated SMPS units, DC-DC converters, and diode redundancy modules',
    checkHint: 'AC/DC input range (120/230V 1-ph vs 400V 3-ph), DC output voltage (5V/12V/24V/48V), output current (A), and marine/hazardous approvals',
    checklist: [
      { parameter: 'Input Phase & Voltage', whatToVerify: 'Verify single-phase (85-264V AC) vs three-phase (3x400-500V AC) or DC-DC input range.' },
      { parameter: 'Output Voltage & Amps', whatToVerify: 'Confirm DC voltage (e.g., 24V DC) and continuous amps (2.5A, 5A, 10A, 20A, 40A).' },
      { parameter: 'Status & Redundancy', whatToVerify: 'Check whether a DC-OK relay contact or parallel load-sharing switch is required.' },
      { parameter: 'Label Verification', whatToVerify: 'Request nameplate and terminal connector photos with your enquiry.' },
    ],
    guideParagraphs: [
      'Dried electrolytic capacitors, overvoltage transients, and overheated enclosures regularly knock out 24V DC SMPS rails feeding critical PLCs, safety relays, and bridge consoles. High-inrush inductive loads require heavy industrial power supplies (such as Siemens SITOP and Phoenix QUINT) with reserve power-boost capacity rather than consumer supplies.',
      'Always verify whether the existing PSU takes wide-range single-phase AC (110-230V AC), three-phase 3x400-500V AC, or isolated DC-DC ship battery input (e.g., 110V DC / 24V DC), as well as DC-OK alarm relay terminals and N+1 redundancy diode requirements.',
      'Tawwakal stocks DIN-rail and panel-mount industrial and marine power supplies in Bhavnagar, Gujarat with clear condition labels, real terminal photos prior to dispatch, and a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a 20A 24V DC power supply replace a 10A model safely?',
        answer: 'Generally yes if cabinet DIN-rail width, cooling clearance, input phase rating, and downstream breaker coordination match—though matching the exact OEM catalog unit guarantees footprint and DC-OK wiring fit.',
      },
      {
        question: 'Do you carry three-phase 3x400V AC input Siemens SITOP power supplies?',
        answer: 'Yes. We supply both single-phase and three-phase SITOP Modular (6EP1436 / 6EP1437) and Phoenix QUINT power units—send your part number to check ready stock.',
      },
    ],
  },
  'industrial-computers': {
    name: 'Industrial Computers & IPCs',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Industrial PCs (IPCs): Siemens SIMATIC, Advantech',
    metaDescription:
      'Buy obsolete & surplus industrial computers (IPCs): Siemens SIMATIC IPC427/627/847, Advantech, Beckhoff & Hatteland. 29-day warranty, global delivery.',
    h1Heading: 'Industrial PCs (IPCs), Panel PCs & Marine Workstations',
    heroSummary:
      'Rugged fanless Box PCs, 19-inch rackmount industrial workstations, and marine type-approved Panel PCs from Siemens SIMATIC IPC, Advantech, Beckhoff, Kontron, and Hatteland for SCADA, ECDIS, and factory MES.',
    keywords: [
      'industrial PC IPC supplier India',
      'obsolete Siemens SIMATIC IPC spares',
      'Siemens IPC427D IPC627C IPC847',
      'Advantech ARK UNO panel PC',
      'Hatteland marine bridge computer',
      'Beckhoff industrial PC C60xx CP',
      'Kontron rugged rackmount PC',
      'SCADA WinCC legacy workstation',
      'ECDIS radar PC hardware spare',
      'surplus embedded fanless IPC Bhavnagar',
    ],
    topBrands: ['Siemens', 'Advantech', 'Beckhoff', 'Hatteland', 'Kontron'],
    popularSeries: ['Siemens SIMATIC IPC427 / IPC627 / IPC847', 'Advantech ARK / UNO / ACP', 'Beckhoff C60xx / CP Panel PCs', 'Marine Type-Approved Bridge Displays/Computers'],
    applications: [
      'SCADA & WinCC Operator Workstations',
      'Marine ECDIS, Radar & Conning Bridge Consoles',
      'Vision Inspection & High-Speed Data Acquisition',
      'Harsh-Environment Machine Control Cabinets',
    ],
    shortScope: 'fanless embedded Box IPCs, rackmount 4U industrial PCs, and integrated touch Panel PCs',
    checkHint: 'exact OEM configuration string, PSU (24V DC vs AC), storage bay (CFast/SSD/HDD), and legacy serial/PCI expansion slots',
    checklist: [
      { parameter: 'Configuration Code', whatToVerify: 'Share full MLFB/CTO order code so CPU, RAM, OS/storage slot, and ports match.' },
      { parameter: 'Power Input', whatToVerify: 'Confirm 24V DC isolated industrial/marine power vs 110/230V AC supply.' },
      { parameter: 'Expansion & I/O', whatToVerify: 'Verify legacy RS-232/485 COM ports, PCI/PCIe risers, VGA/DVI/DP outputs, and LAN count.' },
      { parameter: 'Unit & Label Photos', whatToVerify: 'Ask for rear I/O panel, side label, and power-on test confirmation.' },
    ],
    guideParagraphs: [
      'Legacy SCADA servers, CNC interfaces, and marine ECDIS/conning consoles often depend on older operating systems (Windows Embedded, XP, or Windows 7) and custom PCI/ISA fieldbus cards or isolated RS-422/NMEA COM ports that brand-new commercial PCs can no longer boot or accept.',
      'Matching the full Siemens SIMATIC IPC MLFB configuration string or Advantech/Hatteland model code ensures power supply input (isolated 24V DC vs 115/230V AC), motherboard chipset drivers, CFast/SSD carrier trays, and legacy PCI/PCIe risers fit your backup disk image cleanly.',
      'Tawwakal Marine & Automation checks rear I/O panels, CMOS/boot behavior, and side configuration labels prior to dispatch, providing clear pre-shipment photos and a standard 29-day warranty from Bhavnagar, India.',
    ],
    extraFaqs: [
      {
        question: 'Can I install my existing factory SSD or hard drive image into a replacement SIMATIC IPC?',
        answer: 'Yes, when the CPU/chipset generation and configuration code match cleanly. Share your full Siemens MLFB order string so we can confirm hardware compatibility before purchase.',
      },
      {
        question: 'Do marine and industrial IPCs ship with tested 24V DC power supplies installed?',
        answer: 'Yes, internal 24V DC or 100-240V AC power modules are confirmed per listing; request rear I/O and power-on test photos with your enquiry.',
      },
    ],
  },
  'contactors': {
    name: 'Contactors & Overload Relays',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Contactors & Relays: Schneider TeSys LC1D, SIRIUS',
    metaDescription:
      'Buy surplus & new unused contactors and overload relays: Schneider TeSys LC1D/LC1F, Siemens SIRIUS 3RT & ABB AF. 29-day warranty, worldwide shipping.',
    h1Heading: 'Industrial Contactors, Starters & Motor Overload Relays',
    heroSummary:
      'Global supply of AC/DC power contactors, reversing motor starters, thermal overload relays, and safety relays from Schneider Electric TeSys D/F, Siemens SIRIUS 3RT, ABB AF/AX, and Allen-Bradley.',
    keywords: [
      'industrial contactor supplier India',
      'Schneider TeSys LC1D LC1F contactor',
      'Siemens SIRIUS 3RT1 3RT2 contactor',
      'thermal overload relay LRD 3RU spares',
      'ABB AF AX A-line contactor stockist',
      'Allen-Bradley 100-C reversing contactor',
      'marine motor starter contactor',
      'high amp 4-pole contactor spares',
      'new unused Schneider Telemecanique relay',
      'obsolete switchboard contactor Bhavnagar',
    ],
    topBrands: ['Schneider Electric', 'Siemens', 'ABB', 'Allen-Bradley', 'Mitsubishi Electric', 'Danfoss'],
    popularSeries: ['Schneider TeSys LC1D / LC1F & LRD Relays', 'Siemens SIRIUS 3RT1 / 3RT2 & 3RU', 'ABB AF / A-Line Contactors', 'Allen-Bradley 100-C Bulletin'],
    applications: [
      'Three-Phase Motor Switching & Reversing Starters',
      'Marine Compressor, Ballast & Bilge Pump Panels',
      'Star-Delta & Heating Bank Load Control',
      'Safety Interlock & Emergency Stop Relays',
    ],
    shortScope: '3-pole and 4-pole AC/DC coil contactors, bimetallic/electronic overloads, and auxiliary contact blocks',
    checkHint: 'AC3 current/kW rating, coil voltage & frequency (e.g., 24V DC, 110V AC, 230V AC, 415V AC), and NO/NC auxiliary configuration',
    checklist: [
      { parameter: 'Coil Voltage & Type', whatToVerify: 'Check exact coil sticker voltage and AC (50/60 Hz) vs DC coil code before ordering.' },
      { parameter: 'AC-3 Amps & Poles', whatToVerify: 'Verify continuous motor duty current rating and 3P vs 4P main power poles.' },
      { parameter: 'Overload Range', whatToVerify: 'For thermal or electronic overloads, confirm exact FLA amp setting window.' },
      { parameter: 'Photos & Terminal Check', whatToVerify: 'Request top/front nameplate and coil terminal photos.' },
    ],
    guideParagraphs: [
      'Arc-pitted main contacts and chattering AC coils inside marine pump starters and factory MCC buckets eventually cause single-phasing or welded contacts. Direct OEM contactor replacements mount onto existing DIN-rails or backplate drill holes and align cleanly with plugged-in thermal overload relays.',
      'The single most common purchasing mistake on Schneider TeSys (LC1D/LC1F) and Siemens SIRIUS (3RT) contactors is mixing up coil codes—such as B7 (24V AC), BD (24V DC), F7 (110V AC), or M7/P7 (220/230V AC). Check both the top coil terminal tag and front AC-3 current rating carefully.',
      'Tawwakal Marine & Automation carries multi-brand New / Unused and inspected surplus contactors, spare coils, auxiliary add-on blocks, and overload relays from Bhavnagar, India with 29-day warranty protection.',
    ],
    extraFaqs: [
      {
        question: 'Are TeSys D / LC1F replacement magnetic coils available separately from the contactor body?',
        answer: 'Yes. On larger frame contactors (LC1D80+, LC1F, and Siemens 3RT), we can often supply either the complete contactor or standalone LX1 / 3RT replacement coils—verify your coil voltage sticker.',
      },
      {
        question: 'How do Schneider TeSys suffix codes like B7, BD, and M7 differ?',
        answer: 'On Schneider LC1D contactors, B7 indicates 24V 50/60Hz AC coil, BD indicates 24V DC coil, F7 is 110V AC, M7 is 220V AC, and P7 is 230V AC.',
      },
    ],
  },
  'detectors': {
    name: 'Detectors & Proximity Sensors',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Proximity & Level Detectors: Sick, Omron, UWT',
    metaDescription:
      'Source surplus & new unused inductive, photoelectric & level detectors: Sick, Omron, Pepperl+Fuchs, ifm & UWT. 29-day warranty, global delivery from India.',
    h1Heading: 'Proximity Detectors, Photoelectric & Ultrasonic Level Sensors',
    heroSummary:
      'Inductive, capacitive, photoelectric, magnetic, and rotary level detectors from Sick, Omron, Pepperl+Fuchs, ifm electronic, Turck, and UWT for machine indexing, valve limit feedback, and bulk silo detection.',
    keywords: [
      'industrial proximity detector supplier',
      'Sick photoelectric sensor India',
      'Omron E2E inductive proximity switch',
      'Pepperl+Fuchs NAMUR Ex detector',
      'ifm electronic Turck sensor spares',
      'UWT Rotonivo bulk level detector',
      'area safety light curtain spares',
      '3-wire PNP NPN industrial switch',
      'surplus M12 M18 M30 proximity sensor',
      'new unused Sick Omron Bhavnagar',
    ],
    topBrands: ['Sick', 'Omron', 'Pepperl+Fuchs', 'ifm electronic', 'Turck', 'UWT', 'Allen-Bradley'],
    popularSeries: ['Inductive & Capacitive Proximity Switches', 'Photoelectric Diffuse / Through-Beam', 'Rotonivo Level Limit Detectors', 'Area & Safety Light Curtains'],
    applications: [
      'Conveyor Object Presence & Machine Limit Indexing',
      'Valve Position & Actuator End-Stop Feedback',
      'Silo Bulk Solid & Hopper Level Detection',
      'High-Speed Packaging & Sorting Automation',
    ],
    shortScope: 'barrel-mounted proximity switches, optical/laser sensors, and mechanical/vibrating level detectors',
    checkHint: 'PNP vs NPN output, NO/NC logic, sensing distance (mm/m), flush vs non-flush body, and M12/M8/cable termination',
    checklist: [
      { parameter: 'Output & Switching Logic', whatToVerify: 'Confirm 3-wire DC PNP vs NPN, 2-wire AC/DC, or SPDT relay output and NO/NC function.' },
      { parameter: 'Thread & Sensing Range', whatToVerify: 'Match barrel size (M8/M12/M18/M30), shielded/unshielded housing, and sensing distance.' },
      { parameter: 'IP & Temperature Rating', whatToVerify: 'Verify IP67/IP68 washdown or high-temperature limits where applicable.' },
      { parameter: 'Part Code Match', whatToVerify: 'Share full sensor barrel code to verify connector pinout and suffix.' },
    ],
    guideParagraphs: [
      'Automated bottling, conveyor sortation, and valve-actuator open/closed limit feedback depend on millimeter-accurate inductive, capacitive, and photoelectric detectors. Substituting an unshielded sensor where a flush-mounted shielded barrel is required—or swapping NPN for PNP logic—immediately causes false PLC triggers.',
      'For hazardous areas and tanker cargo decks, verify whether two-wire NAMUR intrinsic-safety output (e.g., Pepperl+Fuchs NJ/NC series) is used ahead of an MTL or P+F Ex barrier rather than standard 24V DC 3-wire switching.',
      'Tawwakal stocks unused surplus and legacy industrial detectors from Sick, Omron, Pepperl+Fuchs, ifm, and UWT in Bhavnagar, India, complete with close-up housing and label photos before worldwide dispatch and a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a 3-wire PNP proximity sensor replace a 2-wire NAMUR detector?',
        answer: 'No. NAMUR sensors change current draw between 1mA and >2.1mA into a dedicated intrinsic-safety switch amplifier and cannot be swapped for standard 3-wire 24V DC PNP switches.',
      },
      {
        question: 'What does flush vs non-flush mounting mean on M12/M18/M30 inductive sensors?',
        answer: 'Flush (shielded) sensors can sit level with surrounding metal without false triggering, while non-flush (unshielded) sensors require a clear metal-free collar around the sensing face.',
      },
    ],
  },
  'indicators': {
    name: 'Indicators & Digital Panel Meters',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Panel Indicators & Annunciators: SELCO M1000, DEIF',
    metaDescription:
      'Buy surplus & tested panel indicators & marine alarm annunciators: SELCO M1000/H3000, DEIF XL/XDi, Omron K3HB & Red Lion. 29-day warranty, global delivery.',
    h1Heading: 'Digital Process Indicators, RPM Displays & Alarm Annunciators',
    heroSummary:
      'Flush-mount process indicators, multi-channel marine alarm annunciators (SELCO M1000, H3000), rudder angle / shaft RPM displays, and digital bargraph indicators for vessel switchboards and factory control desks.',
    keywords: [
      'digital panel indicator supplier India',
      'SELCO M1000 H3000 alarm annunciator',
      'marine alarm annunciator unit',
      'DEIF XL96 XDi bridge RPM indicator',
      'Red Lion PAX Omron K3HB indicator',
      '4-20mA Pt100 digital panel display',
      'rudder angle shaft speed indicator',
      'ship switchboard LED annunciator',
      'obsolete DIN panel meter Bhavnagar',
      'surplus marine panel displays Alang',
    ],
    topBrands: ['SELCO', 'DEIF', 'Omron', 'Red Lion', 'Autonics', 'Yokogawa'],
    popularSeries: ['SELCO M1000 / H3000 Marine Annunciators', 'DEIF XL / SINE Panel Indicators', 'Red Lion PAX / Omron K3HB', '4-20mA / Pt100 Digital Displays'],
    applications: [
      'Marine Switchboard & Engine Room Alarm Annunciation',
      'Shaft RPM, Rudder Angle & Pitch Indication',
      'Process Temperature, Pressure & Flow Readouts',
      'Panel Door Multi-Channel Fault Status Monitoring',
    ],
    shortScope: 'programmable LED/LCD panel indicators, multi-channel alarm annunciators, and DIN cutout meters',
    checkHint: 'DIN cutout size (48x96 / 72x72 / 96x96 / 144x144 mm), input signal (4-20mA, Pt100, digital NO/NC, CT/PT), and supply voltage',
    checklist: [
      { parameter: 'Signal Input Type', whatToVerify: 'Confirm 4-20mA/0-10V analog, Pt100/thermocouple, MPU pulse, or NO/NC dry alarm contacts.' },
      { parameter: 'Cutout & Faceplate Size', whatToVerify: 'Match DIN panel cutout dimensions (e.g., 96x48mm, 96x96mm, 144x144mm).' },
      { parameter: 'Power Supply & Alarms', whatToVerify: 'Check 24V DC vs 110/230V AC supply, relay outputs, and RS-485 Modbus option.' },
      { parameter: 'Unit Label Photos', whatToVerify: 'Request rear wiring diagram sticker and front bezel photos.' },
    ],
    guideParagraphs: [
      'Engine control rooms, bridge consoles, and factory process panels depend on high-visibility LED/LCD indicators and multi-window SELCO M1000 / H3000 alarm annunciators so operators spot lube-oil pressure drops, shaft RPM, or batch faults instantaneously.',
      'Even within the same panel meter series (such as Omron K3HB or DEIF XL96), rear plug-in slots dictate signal input (4-20mA process vs Pt100 vs AC amps vs frequency), alarm relay count, and auxiliary supply (24V DC vs 100-240V AC). Matching the rear terminal label sticker prevents costly console metalwork alterations.',
      'Tawwakal Marine & Automation carries tested surplus and unused indicators and marine annunciators in Bhavnagar near Alang, supplying crisp rear-sticker and front-scale photos ahead of shipment with a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can SELCO M1000 and H3000 alarm annunciators be programmed for Normally Open or Normally Closed contacts?',
        answer: 'Yes, most SELCO M1000/H3000 units allow DIP-switch or front/serial configuration of NO/NC input logic and horn/group relay modes—share your exact revision suffix so we confirm.',
      },
      {
        question: 'Why must panel cutout dimensions and supply voltage both be verified on DIN indicators?',
        answer: 'Standard footprints include 96x48mm, 72x72mm, and 96x96mm, and ordering a 230V AC unit for a 24V DC shipboard switchboard will prevent startup or damage.',
      },
    ],
  },
  'meters': {
    name: 'Meters & Panel Instruments',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Switchboard Meters & Analyzers: DEIF, PowerLogic',
    metaDescription:
      'Order surplus & new unused switchboard meters & power analyzers: DEIF XL/XDi, Schneider PowerLogic, ABB & Crompton. 29-day warranty, global delivery.',
    h1Heading: 'Digital Power Meters, Switchboard Meters & RPM Gauges',
    heroSummary:
      'Marine and industrial switchboard multifunction power analyzers, kW/kWh meters, synchroscopes, ammeters, voltmeters, and shaft RPM meters from DEIF, Schneider PowerLogic, ABB, Carlo Gavazzi, Crompton, and Yokogawa.',
    keywords: [
      'switchboard panel meter supplier',
      'DEIF XL72 XL96 marine RPM meter',
      'Schneider PowerLogic PM5000 PM8000',
      'digital 3-phase power analyzer India',
      'marine synchroscope reverse power meter',
      'analog scale switchboard ammeter',
      'Carlo Gavazzi ABB multifunction meter',
      'Crompton Yokogawa panel instruments',
      'ship generator kW frequency meter',
      'surplus marine meters Bhavnagar Alang',
    ],
    topBrands: ['DEIF', 'Schneider Electric', 'ABB', 'Carlo Gavazzi', 'Yokogawa', 'Crompton'],
    popularSeries: ['DEIF XL72 / XL96 / XDi Marine Meters', 'Schneider PowerLogic PM / ION Series', 'Analog & Moving-Iron Marine Scale Meters', 'Multi-Function 3-Phase Power Analyzers'],
    applications: [
      'Main Marine Switchboard Power & Frequency Metering',
      'Propulsion & Auxiliary Diesel Shaft RPM Gauges',
      'Industrial MCC Energy Sub-Metering & Harmonic Monitoring',
      'Generator Synchronizing & Reverse Power Displays',
    ],
    shortScope: '3-phase power meters, analog/digital marine RPM gauges, kW meters, and frequency indicators',
    checkHint: 'CT/PT secondary ratio (/5A or /1A, 100-690V AC), scale calibration (RPM/Hz/Amps), panel cutout size, and Modbus communication',
    checklist: [
      { parameter: 'CT / PT Input Rating', whatToVerify: 'Verify /5A vs /1A CT input and L-L voltage sensing range matching your switchboard.' },
      { parameter: 'Scale / Calibration Range', whatToVerify: 'For analog or RPM meters, check exact dial scale (e.g., 250-0-250 RPM) and input mA/V.' },
      { parameter: 'Supply & Comms', whatToVerify: 'Check aux power rating (24V DC vs AC) and RS-485 Modbus / Ethernet ports.' },
      { parameter: 'Dial & Rear Terminal Photos', whatToVerify: 'Ask for close-up front scale and rear wiring sticker photos.' },
    ],
    guideParagraphs: [
      'Accurate voltage, frequency, phase-sequence, and kW load readouts on main ship switchboards and industrial MCCs are critical before paralleling generators or diagnosing unbalanced feeders. Cracked switchboard dials or failed LCD multifunction analyzers leave operators blind during load swings.',
      'Before ordering any switchboard instrument, confirm CT secondary input rating (usually /5A or /1A), system line-to-line voltage (e.g., 440V vs 690V AC), dial range on analog or RPM scales (e.g., -250 to +250 RPM at +/-10V or 4-20mA), and auxiliary supply rating.',
      'Tawwakal Marine & Automation carries DEIF, Schneider PowerLogic, ABB, Crompton, and Yokogawa meters in Bhavnagar, Gujarat, offering clear front dial and rear terminal photographs with a standard 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a /1A CT switchboard ammeter or power meter be used on a /5A CT circuit?',
        answer: 'No, unless the meter explicitly accepts programmable 1A/5A inputs—always match CT secondary rating and dial scale on analog moving-iron meters.',
      },
      {
        question: 'Do you supply marine illuminated RPM meters such as DEIF XL72 and XL96?',
        answer: 'Yes. Specify the exact DEIF model, RPM/pitch dial calibration, and mA/V input signal when requesting availability and photos.',
      },
    ],
  },
  'recorders': {
    name: 'Chart & Digital Data Recorders',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Chart & Data Recorders: Yokogawa GX/DX, Eurotherm',
    metaDescription:
      'Buy obsolete & tested industrial chart recorders and paperless loggers: Yokogawa GX/DX/UR, Eurotherm 6100A & Honeywell. 29-day warranty, global delivery.',
    h1Heading: 'Digital Data Recorders, Chart Recorders & Process Loggers',
    heroSummary:
      'Paperless videographic data recorders, multi-channel strip and circular chart recorders, and machinery temperature loggers from Yokogawa, Eurotherm, Honeywell, Endress+Hauser, and Chino.',
    keywords: [
      'Yokogawa paperless chart recorder India',
      'Yokogawa DX1006 DX2006 UR10000 spares',
      'Eurotherm 6100A 6180A Chessell recorder',
      'Honeywell DR4300 DR4500 TrendView',
      'multi channel process data logger',
      'Chino strip chart recorder spare',
      'marine reefer temperature data logger',
      'obsolete industrial recorder stockist',
      'Endress+Hauser Memograph recorder',
      'refurbished videographic recorder Bhavnagar',
    ],
    topBrands: ['Yokogawa', 'Eurotherm', 'Honeywell', 'Endress+Hauser', 'Chino'],
    popularSeries: ['Yokogawa GX / DX / UR / MV Series', 'Eurotherm 6100A / 6180A / Chessell', 'Honeywell DR4300 / DR4500 / TrendView', 'Multi-Channel Exhaust/Process Loggers'],
    applications: [
      'Boiler, Heat-Treatment & Autoclave Compliance Logging',
      'Marine Reefer & Engine Machinery Temperature Records',
      'Continuous Water Treatment & Chemical Batch Recording',
      'Legacy Panel Drop-In Recorder Replacement',
    ],
    shortScope: '6 to 30+ channel universal analog/thermocouple videographic and strip-chart industrial recorders',
    checkHint: 'installed input channel count, universal I/O cards (mA/Pt100/TC), media slot (CF/SD/USB), and panel depth/supply voltage',
    checklist: [
      { parameter: 'Installed Channel Cards', whatToVerify: 'Confirm how many analog/TC/RTD input boards are fitted in the recorder slots.' },
      { parameter: 'Model & Suffix Code', whatToVerify: 'Share full model string (e.g., Yokogawa DX2006-...) to verify comms and math options.' },
      { parameter: 'Cutout & Depth', whatToVerify: 'Measure cabinet depth and bezel cutout before replacing legacy paper recorders.' },
      { parameter: 'Power-On Check', whatToVerify: 'Request display power-on and rear slot photographs with your enquiry.' },
    ],
    guideParagraphs: [
      'Heat-treatment furnaces, pharmaceutical autoclaves, water-treatment plants, and marine reefer cargo holds rely on calibrated multi-channel recorders for audit logs and regulatory compliance. When pen carriages wear out or LCD backlights fail on legacy Yokogawa, Eurotherm, or Honeywell units, matching the full model string preserves rear terminal blocks and plant historian formats.',
      'Yokogawa DX/UR and Eurotherm Chessell recorders are modular by slot: two chassis with the same base model may hold 6 vs 12 vs 24 channels, Ethernet/Modbus options, or 24V DC vs 100-240V AC power supplies. Always send the full side suffix label.',
      'Tawwakal Marine & Automation inspects display screens, rear I/O boards, and media slots before dispatch from Bhavnagar, Gujarat, offering transparent photos and a standard 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you confirm how many input channels are populated in a stocked Yokogawa or Eurotherm recorder?',
        answer: 'Yes. Send us the unit enquiry and our team verifies the rear slot hardware, channel card count, and suffix code with live photos.',
      },
      {
        question: 'Do paperless recorders support Type K thermocouple, Pt100, and 4-20mA signals?',
        answer: 'Most universal videographic loggers accept TC, RTD, DC volts, and 4-20mA with external shunt resistors—share your required input signal type in your enquiry.',
      },
    ],
  },
  'scanners': {
    name: 'Scanners & Optical Readers',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Industrial Scanners & Vision: Cognex DataMan, Sick',
    metaDescription:
      'Buy surplus & new unused fixed barcode scanners and vision sensors: Cognex DataMan, Sick CLV, Keyence SR/IV & Datalogic. 29-day warranty, global shipping.',
    h1Heading: 'Fixed Industrial Scanners, Vision Readers & Optical Monitors',
    heroSummary:
      'Fixed-mount 1D/2D industrial barcode scanners, vision sensors, and high-speed code readers from Cognex, Sick, Keyence, Datalogic, and Omron for automated packaging, pharma, and logistics lines.',
    keywords: [
      'Cognex DataMan industrial scanner',
      'Cognex In-Sight vision sensor spare',
      'Sick CLV barcode reader India',
      'Keyence SR IV vision reader stockist',
      'Datalogic Matrix fixed barcode scanner',
      'industrial 2D DataMatrix code reader',
      'PROFINET EtherNet/IP barcode scanner',
      'obsolete conveyor scanner replacement',
      'surplus optical scanner Bhavnagar',
      'factory vision automation spares',
    ],
    topBrands: ['Cognex', 'Sick', 'Keyence', 'Datalogic', 'Omron'],
    popularSeries: ['Cognex DataMan & In-Sight Vision', 'Sick CLV Barcode Scanners', 'Keyence SR / IV Series', 'Datalogic Matrix'],
    applications: [
      'Automated Packaging, Pharma & Bottling Verification',
      'High-Speed Conveyor Tracking & Sortation',
      'Robotic Quality Inspection & Code Grading',
      'Warehouse Automated Storage Identification',
    ],
    shortScope: 'fixed-mount optical barcode readers, vision sensors, and industrial signal scanners',
    checkHint: 'lens focal distance, illumination type, RS-232/PROFINET/EtherNet/IP output, and 24V DC connector pinout',
    checklist: [
      { parameter: 'Optical & Focal Spec', whatToVerify: 'Match working distance, field of view, and 1D/2D/DataMatrix decoding capability.' },
      { parameter: 'Network Protocol', whatToVerify: 'Confirm EtherNet/IP, PROFINET, TCP/IP, or serial RS-232/422 host interface.' },
      { parameter: 'Cables & Enclosure', whatToVerify: 'Check M12 connector gender/pin count and IP65/IP67 washdown housing.' },
      { parameter: 'Label Verification', whatToVerify: 'Ask for close-up lens/housing and part number label photos.' },
    ],
    guideParagraphs: [
      'High-speed bottling, pharma serialization, and conveyor sortation lines cannot operate when a fixed-mount optical reader suffers lens contamination or internal LED driver failure. Matching the exact Cognex DataMan, Keyence SR/IV, or Sick CLV model lets technicians swap units without re-teaching field of view or PLC Ethernet frames.',
      'Check lens focal length (short/long-range C-mount or liquid-lens), integrated red vs white ring illumination, polarization filters for shiny foil packaging, and exact industrial communication protocol (PROFINET, EtherNet/IP, or RS-232).',
      'Tawwakal supplies New / Unused and tested surplus optical scanners and vision sensors from Bhavnagar, India, inspected cleanly at the glass window and M12 connectors and backed by our 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Why must lens and lighting suffixes match on Cognex DataMan or Keyence SR scanners?',
        answer: 'Focal distance, narrow vs wide-angle FOV, and polarized lighting determine whether a barcode reads reliably at your conveyor height and speed.',
      },
      {
        question: 'Can you inspect the optical glass window and M12 pins before dispatch?',
        answer: 'Yes. Request macro lens, housing, and nameplate photos with your quote enquiry.',
      },
    ],
  },
  'sensors': {
    name: 'Industrial Sensors & Pickups',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'MPU Speed Pickups & Switches: Danfoss KPI, Woodward',
    metaDescription:
      'Order surplus & new unused MPU magnetic speed pickups, Danfoss KPS/KPI pressure switches & rotary encoders. 29-day warranty, worldwide export from India.',
    h1Heading: 'Industrial Sensors, MPU Speed Pickups & Marine Switches',
    heroSummary:
      'Magnetic pickup speed sensors (MPU), marine pressure and temperature switches (Danfoss KPI, KPS, KP, RT), incremental/absolute encoders, and engine vibration pickups for diesel generators, pumps, and factory machinery.',
    keywords: [
      'marine MPU magnetic speed pickup sensor',
      'Danfoss KPS33 KPS35 KPI35 pressure switch',
      'Danfoss KP RT marine thermostat switch',
      'Woodward Jaeger magnetic speed pickup',
      'rotary shaft encoder industrial spares',
      'Bently Nevada vibration proximity probe',
      'diesel engine flywheel speed sensor',
      'lube oil alarm pressure switch ship',
      'surplus marine sensors Alang Bhavnagar',
      'new unused Danfoss marine switches India',
    ],
    topBrands: ['Danfoss', 'Woodward', 'ifm electronic', 'Pepperl+Fuchs', 'Sika', 'Honeywell'],
    popularSeries: ['Danfoss KPS / KPI / KP / RT Marine Switches', 'Woodward & Jaeger Magnetic Speed Pickups (MPU)', 'Incremental & Absolute Shaft Encoders', 'Bently Nevada / Marine Vibration Probes'],
    applications: [
      'Diesel Generator & Main Engine RPM Pickup Loops',
      'Lube Oil, Sea Water & Starting Air Pressure Alarms',
      'Conveyor & Crane Rotary Position Encoders',
      'Hydraulic Power Pack & Compressor Safety Cutouts',
    ],
    shortScope: 'MPU speed probes, marine pressure/temperature switches, rotary encoders, and flow switches',
    checkHint: 'thread pitch & reach length (for MPUs/probes), bar/temperature set range, contact SPDT/DPDT rating, and electrical plug',
    checklist: [
      { parameter: 'Thread & Insertion Length', whatToVerify: 'Match exact thread (e.g., 5/8-18 UNF, G1/4, G3/8A, M12) and probe length.' },
      { parameter: 'Measurement / Trip Range', whatToVerify: 'Confirm bar/psi or °C regulation range and differential reset (auto vs manual).' },
      { parameter: 'Output Signal / Contacts', whatToVerify: 'Check AC voltage amplitude (MPU), HTL/TTL encoder pulse CPR, or SPDT switch contacts.' },
      { parameter: 'Label Match', whatToVerify: 'Send existing sensor nameplate photo for exact cross-verification.' },
    ],
    guideParagraphs: [
      'Diesel governor overspeed protection, lube-oil trip interlocks, and crane hoisting positioning rely on dependable speed pickups, heavy-vibration marine pressure switches (like Danfoss KPS/KP/RT), and shaft encoders. Vibration and thermal cycling slowly degrade coil windings and microswitch springs inside engine compartments.',
      'Before purchasing replacement MPUs or marine pressure switches, check UNF/BSP/metric thread pitch and insertion reach, bar calibration range, auto vs manual reset differential on safety cutouts, and pulse count (PPR/CPR) plus 5V TTL vs 24V HTL line drivers on rotary encoders.',
      'Tawwakal Marine & Automation carries New / Unused and tested surplus sensors and marine switches near Alang in Bhavnagar, complete with clear stamp/label photos and a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'What information is required to match a diesel engine Magnetic Pickup Unit (MPU)?',
        answer: 'Share the thread specification (commonly 5/8-18 UNF or 3/4-16 UNF), overall threaded barrel length, connector style (2-pin MIL plug vs flying leads), and OEM part number.',
      },
      {
        question: 'How do Danfoss KPS switches differ from standard KP pressure switches?',
        answer: 'Danfoss KPS switches feature a heavy-duty IP67 vibration-resistant die-cast housing designed specifically for marine engine rooms and high-shock machinery.',
      },
    ],
  },
  'transistors': {
    name: 'Power Transistors & IGBT Modules',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'IGBT Modules & Thyristors: Semikron, Infineon, Fuji',
    metaDescription:
      'Buy new unused & surplus IGBT modules, SCR thyristors & diode bridges: Semikron SKM/SKKT, Infineon, Mitsubishi CM & Fuji. 29-day warranty, global delivery.',
    h1Heading: 'Power IGBT Modules, Thyristors & Semiconductor Blocks',
    heroSummary:
      'High-power IGBT inverter bricks, dual SCR/diode thyristor modules, three-phase rectifier bridges, and IPM drive power modules from Infineon (Eupec), Semikron, Mitsubishi, Fuji Electric, and IXYS.',
    keywords: [
      'IGBT module supplier India',
      'Semikron SKM SKKT SKiiP IGBT module',
      'Infineon Eupec EconoPACK PrimePACK',
      'Mitsubishi CM Series IGBT brick',
      'Fuji Electric 6MBI 7MBR 2MBI IGBT',
      'VFD inverter IGBT repair spares',
      'SCR thyristor diode module stockist',
      'DC drive SCR power block',
      'thruster drive power semiconductor',
      'surplus industrial IGBT Bhavnagar',
    ],
    topBrands: ['Infineon / Eupec', 'Semikron', 'Mitsubishi Electric', 'Fuji Electric', 'ABB', 'IXYS'],
    popularSeries: ['Infineon / Eupec EconoPACK & PrimePACK', 'Semikron SKM / SKKT / SKiiP Modules', 'Mitsubishi CM Series IGBT Bricks', 'Fuji 6MBI / 7MBR / 2MBI Modules'],
    applications: [
      'VFD & Industrial Servo Drive Power Stage Repair',
      'Marine Shaft Generator & Thruster Inverters',
      'High-Current Rectifiers, Welders & Industrial UPS',
      'DC Drive SCR / Thyristor Controlled Bridges',
    ],
    shortScope: 'isolated-base IGBT power modules, SCR/diode thyristor packs, and IPM drive bricks',
    checkHint: 'exact module part number, collector-emitter voltage (600V/1200V/1700V), current rating (Ic), and internal circuit topology (Half-Bridge / Sixpack / PIM)',
    checklist: [
      { parameter: 'Voltage & Current Class', whatToVerify: 'Match exact Vces (600V, 1200V, 1700V) and Ic amps on the module face.' },
      { parameter: 'Circuit Topology & Pinout', whatToVerify: 'Confirm Dual (2MBI), Sixpack (6MBI), PIM (7MBR), or dual SCR (SKKT) internal layout.' },
      { parameter: 'Gate Resistor / Baseplate', whatToVerify: 'Verify mounting hole pitch and baseplate flatness before replacing drive bricks.' },
      { parameter: 'Macro Module Photos', whatToVerify: 'Request close-up top marking, bottom copper plate, and pin photos.' },
    ],
    guideParagraphs: [
      'Shorted motor cables or cooling-fan failures often blow high-power IGBT bricks or SCR thyristor packs inside industrial VFDs, shipboard thrusters, UPS units, and DC drives. Sourcing verified replacement semiconductor modules restores drive bridges at a fraction of whole-inverter cost.',
      'Never substitute an IGBT brick purely on current and voltage without verifying internal topology (Dual half-bridge, Sixpack, Chopper, or PIM), thermistor NTC integration, gate-emitter pin geometry, and copper DBC baseplate mounting footprint.',
      'Tawwakal stocks New / Unused and tested surplus Semikron, Infineon, Mitsubishi, and Fuji Electric power modules in Bhavnagar, India, supplying macro top-marking and copper-baseplate inspection photos plus a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you provide close-up laser/printed marking and pinout photos on IGBT modules?',
        answer: 'Yes. Before confirming any order, request close-up photos showing the exact top printing, serial batch, terminal pins, and copper baseplate.',
      },
      {
        question: 'What precautions apply before installing a replacement IGBT brick in a blown VFD?',
        answer: 'Always test the VFD gate-driver PCB resistors/optocouplers and DC-bus snubber capacitors before powering up a replacement IGBT module, otherwise an upstream driver fault can damage the new brick.',
      },
    ],
  },
  'adapters': {
    name: 'Adapters & Interface Modules',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Fieldbus Adapters & Gateways: Siemens 6ES7972, Moxa',
    metaDescription:
      'Source surplus & new unused PROFIBUS repeaters, drive fieldbus adapters & serial gateways: Siemens 6ES7972, Anybus & Moxa. 29-day warranty, global delivery.',
    h1Heading: 'Fieldbus Adapters, Serial Gateways & Communication Modules',
    heroSummary:
      'Industrial and marine communication adapters, PROFIBUS/RS-485 bus repeaters (Siemens 6ES7972-0AA01-0XA0), drive fieldbus cards, Modbus-to-Ethernet gateways, and NMEA/CANbus isolators.',
    keywords: [
      'Siemens 6ES7 972-0AA01-0XA0 repeater',
      'PROFIBUS DP optical link OLM adapter',
      'HMS Anybus Communicator gateway',
      'Moxa NPort MGate serial Ethernet converter',
      'ABB NPBA FPBA Danfoss MCA adapter',
      'Modbus RTU to TCP converter India',
      'marine NMEA 0183 RS485 isolator',
      'CANbus galvanic repeater module',
      'obsolete PLC comms adapter stockist',
      'surplus interface modules Bhavnagar',
    ],
    topBrands: ['Siemens', 'HMS Anybus', 'Moxa', 'Phoenix Contact', 'Kongsberg', 'ProSoft'],
    popularSeries: ['Siemens 6ES7 972 PROFIBUS Repeaters & Couplers', 'HMS Anybus Communicators', 'Moxa NPort / MGate Serial-Ethernet Gateways', 'Kongsberg RSER-200 / CAN Isolators'],
    applications: [
      'Extending Isolated PROFIBUS DP / RS-485 Segments',
      'Linking Legacy Serial Marine Equipment to Ethernet',
      'PLC Rack Communication Expansion & Protocol Bridging',
      'Galvanic Isolation of Noisy Switchboard Data Lines',
    ],
    shortScope: 'DIN-rail bus repeaters, optical fiber converters, protocol gateways, and drive fieldbus adapters',
    checkHint: 'supported baud rates/protocols, 24V DC power input, galvanic isolation rating, and DB9/RJ45/screw connector pinouts',
    checklist: [
      { parameter: 'Protocols Bridged', whatToVerify: 'Confirm exact source and target protocol (e.g., PROFIBUS DP, Modbus RTU/TCP, CANopen, NMEA 0183).' },
      { parameter: 'Drive / PLC Fitment', whatToVerify: 'For drive option adapters (e.g., ABB NPBA/FPBA, Danfoss MCA), confirm drive firmware compatibility.' },
      { parameter: 'Isolation & Termination', whatToVerify: 'Check built-in bus terminator switches and segment galvanic isolation.' },
      { parameter: 'Nameplate Check', whatToVerify: 'Request close-up photos of the front LEDs, ports, and catalog sticker.' },
    ],
    guideParagraphs: [
      'Long PROFIBUS DP runs across switchboards and engine rooms frequently suffer signal reflection, ground-potential shifts, and baud-rate drops without healthy bus repeaters and galvanic isolators. Replacing faulty repeaters or drive communication cards quickly resolves intermittent bus-fault alarms.',
      'When ordering protocol gateways (Moxa, Anybus) or drive-mounted fieldbus options (ABB NPBA/FPBA, Danfoss MCA, Siemens DP modules), confirm exact firmware revision, maximum baud rate (e.g., 1.5 Mbps vs 12 Mbps), and 24V DC terminal orientation.',
      'Tawwakal Marine & Automation carries New / Unused and tested surplus fieldbus repeaters, serial converters, and OEM option cards from Bhavnagar, India, ready for global shipping with a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a Siemens 6ES7 972-0AA01-0XA0 repeater isolate two PROFIBUS DP segments electrically?',
        answer: 'Yes. Standard RS-485 repeaters galvanically separate and regenerate PROFIBUS DP signals between segments up to 12 Mbit/s when powered at 24V DC.',
      },
      {
        question: 'Do drive fieldbus option boards work across different VFD firmware versions?',
        answer: 'Not always—share both your drive model/firmware rating and adapter part code so compatibility can be checked cleanly.',
      },
    ],
  },
  'amplifiers': {
    name: 'Amplifiers & Signal Conditioners',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Signal Conditioners & Valve Amps: Rexroth, P+F, PR',
    metaDescription:
      'Buy surplus & new unused 4-20mA signal isolators, RTD conditioners & Bosch Rexroth valve amplifier cards. 29-day warranty, global delivery from India.',
    h1Heading: 'Signal Amplifiers, Analog Isolators & Valve Driver Cards',
    heroSummary:
      'Industrial signal conditioners, galvanic 4-20mA isolators, load-cell amplifiers, and electro-hydraulic proportional valve driver cards from Bosch Rexroth, Pepperl+Fuchs, PR Electronics, Phoenix Contact, and Weidmuller.',
    keywords: [
      'signal conditioner isolator supplier',
      'Bosch Rexroth VT proportional amplifier',
      '4-20mA galvanic signal splitter India',
      'Pepperl+Fuchs KFD2 signal barrier',
      'PR Electronics Weidmuller RTD converter',
      'Vickers Parker hydraulic valve card',
      'load cell strain gauge amplifier',
      'DIN rail analog signal isolator',
      'obsolete Eurocard amplifier PCB',
      'surplus signal conditioning Bhavnagar',
    ],
    topBrands: ['Pepperl+Fuchs', 'Bosch Rexroth', 'Weidmuller', 'Phoenix Contact', 'PR Electronics', 'Vickers / Eaton'],
    popularSeries: ['PR Electronics & P+F Isolators', 'Bosch Rexroth VT Proportional Cards', 'Phoenix MINI / MACX Analog', 'Load-Cell & Strain-Gauge Amplifiers'],
    applications: [
      'Hydraulic Proportional Valve & Steering Gear Loops',
      'Eliminating Ground Loops in Long Marine 4-20mA Runs',
      'Pt100 / Thermocouple-to-4-20mA Linearization',
      'Load Cell & Crane Overload Monitoring Signals',
    ],
    shortScope: 'Eurocard rack valve amplifiers, DIN-rail signal splitters, RTD/mV conditioners, and Ex repeaters',
    checkHint: 'input/output range (0-10V, 4-20mA, RTD, PWM coil amps), Eurocard edge pinout vs DIN-rail screw terminals, and 24V DC supply',
    checklist: [
      { parameter: 'Signal Conversion', whatToVerify: 'Confirm exact input signal and conditioned output (4-20mA, +/-10V, or PWM dither coil current).' },
      { parameter: 'Eurocard vs DIN Module', whatToVerify: 'Verify card cage plug-in dimensions (3U Eurocard) vs standalone DIN-rail housing.' },
      { parameter: 'Loop Power & Dip Switches', whatToVerify: 'Check whether internal sensor excitation power (24V) is needed.' },
      { parameter: 'Photos & Terminal Label', whatToVerify: 'Ask for close-up DIP-switch/potentiometer face and side label photos.' },
    ],
    guideParagraphs: [
      'Ground loops between isolated vessel bulkheads or hydraulic power-pack racks often cause oscillating pressure signals or erratic proportional valve movement. Galvanic signal isolators and dedicated Eurocard valve drivers keep 4-20mA, +/-10V, and PWM solenoid loops clean and drift-free.',
      'For proportional hydraulic cards (such as Bosch Rexroth VT3000/VT-VRPA or Vickers), check 32-pin/48-pin DIN 41612 card edge pinouts, solenoid resistance, dither frequency, and ramp adjustment pots. On DIN-rail conditioners, confirm active vs passive 4-20mA loop power.',
      'Tawwakal Marine & Automation stocks unused surplus and tested signal conditioners and Eurocard amplifiers in Bhavnagar, India, supplying clean label and faceplate photos with a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you match obsolete Bosch Rexroth VT Eurocard amplifier cards by faceplate model?',
        answer: 'Yes. Send the full model code printed on the front aluminum faceplate (e.g., VT-VSPA1-1-1X/...) and photos of any jumper modifications.',
      },
      {
        question: 'Do DIN-rail 4-20mA isolators require external 24V DC auxiliary power?',
        answer: 'Active isolators and dual splitters require 24V DC supply, while loop-powered passive isolators draw power from the 4-20mA loop itself—confirm the datasheet spec before replacement.',
      },
    ],
  },
  'cables-connectors': {
    name: 'Cables & Heavy Duty Connectors',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Industrial Connectors & Cables: Harting Han, PROFIBUS',
    metaDescription:
      'Buy surplus & new unused Harting Han heavy connectors, Siemens PROFIBUS plugs & servo encoder cables. 29-day warranty, global delivery from India.',
    h1Heading: 'Heavy-Duty Industrial Connectors, Data Plugs & OEM Cables',
    heroSummary:
      'Stockist of Harting Han heavy-duty multi-pin hoods and inserts, Siemens PROFIBUS/PROFINET plugs, shielded servo power & encoder cables, and MIL-spec circular marine plugs.',
    keywords: [
      'Harting Han heavy duty connector India',
      'Siemens 6ES7 972 PROFIBUS connector',
      'Fanuc Yaskawa servo encoder cable',
      'MIL-DTL-5015 circular marine plug',
      'Ilme Amphenol multi pin industrial plug',
      'shielded PROFINET patch cord spares',
      'Han E Han B Han D insert hood',
      'crane deck disconnect plug connector',
      'new unused Harting connector Bhavnagar',
      'surplus automation harnesses India',
    ],
    topBrands: ['Harting', 'Siemens', 'Phoenix Contact', 'Amphenol', 'TE Connectivity', 'Ilme'],
    popularSeries: ['Harting Han E / Han B / Han D Inserts & Hoods', 'Siemens 6ES7 972 PROFIBUS Plugs', 'MIL-DTL-5015 Circular Marine Plugs', 'Pre-Terminated Servo & HMI Comms Cables'],
    applications: [
      'Panel-to-Field Disconnects on Cranes & Machinery',
      'Shielded PROFIBUS / CANbus / Ethernet Bus Drops',
      'Servo Drive Power & Optical Encoder Cabling',
      'Modular Control Cabinet Harness Assemblies',
    ],
    shortScope: 'rectangular multi-pin power connectors, bus terminal plugs, circular plugs, and shielded control cables',
    checkHint: 'pin count, insert series/gender (male/female crimp vs screw insert), current/voltage rating, and cable exit angle (90° vs 180°)',
    checklist: [
      { parameter: 'Pin Layout & Coding', whatToVerify: 'Verify exact contact count, male vs female pins, and polarization keys/housings.' },
      { parameter: 'Termination Style', whatToVerify: 'Check screw terminal, cage-clamp, or crimp insert requirements (plus hood lever style).' },
      { parameter: 'Cable Length & Pinout', whatToVerify: 'For PLC/HMI/servo cables, match both end connectors and exact wire length.' },
      { parameter: 'Macro Photos', whatToVerify: 'Request clear face-on pinout and label photos before shipping.' },
    ],
    guideParagraphs: [
      'Damaged connector pins on deck cranes, corroded circular sensor plugs, and flaky PROFIBUS bus terminators cause intermittent shutdowns that are notoriously difficult to diagnose. Replacing OEM connectors and factory-molded encoder cables eliminates shield-ground noise and loose pin resistance.',
      'Always verify contact insert coding (such as Harting Han 6E, 10E, 16E, 24E male vs female and screw vs crimp), hood locking-lever geometry (single vs double lever), and PG/M-thread gland size. On servo encoder cables, check oil-resistant drag-chain jacket ratings.',
      'Tawwakal Marine & Automation carries Harting, Siemens, Amphenol, and OEM harness components in Bhavnagar, India, complete with close-up pinout photos prior to shipping and a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'On Harting connectors, are the insert block and outer hood ordered together or separately?',
        answer: 'OEM part numbers distinguish standalone male/female inserts from outer hoods and bulkhead bases; let us know if you need the complete mated assembly.',
      },
      {
        question: 'Do Siemens PROFIBUS plugs include built-in terminating resistor switches and PG programming ports?',
        answer: 'Most 6ES7972-0BA/0BB models include the red terminating resistor switch, while 0BB suffixes add a piggyback PG/OP diagnostic port—specify your exact suffix.',
      },
    ],
  },
  'engine-room-controls': {
    name: 'Engine Room Controls & AMS',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine ECR & AMS Controls: Kongsberg, SELCO, NABCO',
    metaDescription:
      'Order tested & surplus marine Engine Room Controls (ECR) & AMS spares: Kongsberg, SELCO T2000/T3000, NABCO M-800 & JRCS. 29-day warranty, global delivery.',
    h1Heading: 'Engine Room Controls & Alarm Monitoring Systems (AMS)',
    heroSummary:
      'Marine engine control room (ECR) alarm annunciators, remote I/O units, generator protection relays (SELCO T2000/T3000), propulsion telegraphs (NABCO/Nabtesco M-800, Kongsberg C20), and Wartsila CCM engine spares.',
    keywords: [
      'marine engine room controls supplier',
      'ship alarm monitoring system AMS spares',
      'SELCO T2000 T3000 reverse power relay',
      'NABCO Nabtesco M-800 Micro-800 spares',
      'Kongsberg AutoChief DataChief ECR parts',
      'JRCS SMS EAV marine alarm board',
      'Wartsila WECS CCM cylinder control module',
      'main engine bridge telegraph spares',
      'ship switchboard synchronizer relay',
      'reconditioned marine ECR spares Alang',
    ],
    topBrands: ['Kongsberg', 'SELCO', 'Wartsila', 'NABCO / Nabtesco', 'JRCS', 'Lilaas', 'DEIF'],
    popularSeries: ['Kongsberg AutoChief / DataChief C20', 'SELCO T2000 / T3000 / M1000 / H3000', 'NABCO / Nabtesco M-800 / Micro-800', 'JRCS SMS / EAV Alarm Modules'],
    applications: [
      'Main Engine Bridge & ECR Telegraph Control',
      'Ship Main Switchboard Reverse Power & Synchronizing',
      'Diesel Generator Exhaust & Bearing Alarm Panels',
      'Engine-Mounted Cylinder & Safety Interlock Units',
    ],
    shortScope: 'shipboard AMS alarm panels, switchboard protection relays, propulsion control cards, and engine monitoring units',
    checkHint: 'vessel system generation (e.g., M-800 vs C20), 24V DC or 230/440V AC rating, and exact OEM PCB/module part number',
    checklist: [
      { parameter: 'System & Panel Match', whatToVerify: 'Confirm vessel AMS/propulsion system series (e.g., DataChief C20, SELCO M1000, NABCO).' },
      { parameter: 'Supply & CT/PT Input', whatToVerify: 'For switchboard relays (T2000/T3000), confirm 230V L-N vs 400-480V L-L and 5A/1A CT.' },
      { parameter: 'PCB Revision Sticker', whatToVerify: 'Share front faceplate and rear sticker photos to match hardware/firmware revisions.' },
      { parameter: 'Warranty & Condition', whatToVerify: 'All units include clear condition disclosure and 29-day warranty terms.' },
    ],
    guideParagraphs: [
      'Commercial vessels face immediate port delay or class restrictions if main engine bridge-to-ECR telegraphs, safety slowdown/shutdown circuits, or generator reverse-power protection fail. Legacy NABCO M-800, JRCS, Kongsberg, and SELCO boards often carry multi-week maker lead times unless sourced from verified maritime surplus stock.',
      'For switchboard protection relays such as SELCO T2000, T2100, and T3000, confirm exact line voltage (e.g., 400-450V AC L-L vs 230V L-N) and CT ratio, whereas engine-room PCB cards require matching both motherboard number and EPROM firmware sticker.',
      'Situated in Bhavnagar near the Alang marine recycling belt, Tawwakal Marine & Automation supplies New / Unused and tested ECR automation spares globally with clear faceplate and sticker photos and a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you help cross-verify shipboard ECR PCB cards by nameplate photo?',
        answer: 'Yes. Send clear photos of the existing engine room control board or relay nameplate via our enquiry form and we will match available unit photos side by side.',
      },
      {
        question: 'Are SELCO generator protection and reverse-power relays voltage-specific?',
        answer: 'Yes. SELCO T-series units carry specific terminal voltage inputs (such as 230V AC, 400/440V AC, or 480V AC)—always check the top sticker before ordering.',
      },
    ],
  },
  'bridge-navigation': {
    name: 'Bridge Navigation & Telecom',
    coreCategory: 'Marine Automation',
    seoTitle: 'Bridge Navigation Spares: Furuno, JRC, Sperry Marine',
    metaDescription:
      'Buy tested & surplus bridge navigation & marine telecom spares: Furuno, JRC, Sperry Marine, gyro repeaters & BNWAS. 29-day warranty, global delivery.',
    h1Heading: 'Bridge Navigation Electronics & Marine Telecom Spares',
    heroSummary:
      'Vessel bridge navigation and shipboard communication spares including gyrocompass repeaters, autopilot control heads, BNWAS watch alarms, AIS/GPS receivers, VHF/GMDSS units, and interface PCBs from Furuno, JRC, Sperry Marine, and Yokogawa.',
    keywords: [
      'marine bridge navigation spares',
      'Furuno JRC Sperry navigation parts',
      'ship gyrocompass repeater autopilot',
      'Yokogawa PT500A Tokimec PR-6000',
      'BNWAS bridge navigational watch alarm',
      'GMDSS VHF MF/HF AIS ship spares',
      'JRC NMEA distribution junction PCB',
      'obsolete wheelhouse electronics India',
      'used tested bridge navigation Alang',
      'marine navigation stockist Bhavnagar',
    ],
    topBrands: ['Furuno', 'JRC', 'Sperry Marine', 'Yokogawa', 'Tokimec', 'Simrad'],
    popularSeries: ['Furuno NavNet / GP / FA / FM Series', 'JRC CQD / JHS / JLR Bridge Electronics', 'Sperry Marine Navigat / Navipilot', 'Tokimec / Yokogawa Gyro Repeaters'],
    applications: [
      'Commercial Vessel Wheelhouse & Bridge Consoles',
      'Gyrocompass Heading Distribution & Steering Gear',
      'GMDSS Radio, AIS & Navtex Communication Desks',
      'Echo Sounder, Speed Log & BNWAS Alarm Integration',
    ],
    shortScope: 'bridge console PCBs, junction boxes, gyro repeaters, autopilot displays, and marine communication modules',
    checkHint: 'exact OEM unit code and PCB board number (e.g., JRC PCKD...), 24V DC vs 110/220V AC supply, and NMEA 0183/2000 interface',
    checklist: [
      { parameter: 'Board vs Complete Unit', whatToVerify: 'Specify whether you need the complete bridge unit or a specific internal PCB assembly.' },
      { parameter: 'Heading / Data Protocol', whatToVerify: 'Confirm synchro, stepper, or NMEA 0183 RS-422 interface compatibility.' },
      { parameter: 'Ship Supply Voltage', whatToVerify: 'Check 24V DC emergency battery bus vs 115/230V AC supply.' },
      { parameter: 'Unit Photos', whatToVerify: 'Request bezel, connector, and internal board label photos before shipping.' },
    ],
    guideParagraphs: [
      'Wheelhouse gyro repeaters, autopilots, speed logs, and GMDSS telecom consoles run continuously across long ocean passages, often using legacy synchro/stepper heading interfaces alongside NMEA 0183 feeds. Replacing a single power board, junction box PCB, or repeater unit avoids expensive bridge console retrofits.',
      'Before purchasing bridge navigation components, check whether the heading feed uses 1:1/360:1 synchro, 24V/35V stepper, or RS-422 NMEA 0183, and verify internal board part references cleanly against service manuals.',
      'Tawwakal Marine & Automation sources inspected surplus and New / Unused bridge navigation electronics in Bhavnagar near Alang, providing pre-shipment front, rear, and internal PCB verification photos plus a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you verify NMEA vs stepper/synchro heading format on gyro repeaters and autopilots?',
        answer: 'Yes. Share your existing repeater nameplate or internal PCB code and our team checks model suffix and input label details before quotation.',
      },
      {
        question: 'Are spare bridge power supplies and junction box PCBs available without buying a full console?',
        answer: 'Yes. Where available in stock, we supply standalone power boards, keypad assemblies, and junction units separately.',
      },
    ],
  },
  'marine-radar': {
    name: 'Marine Radar Systems & Scanners',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Radar Spares: Furuno FAR-2117, JRC, Sperry',
    metaDescription:
      'Source tested & surplus marine X-Band & S-Band radar spares: Furuno FAR-2117/2817, Sperry VisionMaster & JRC transceivers. 29-day warranty, worldwide export.',
    h1Heading: 'Marine Radar Displays, Transceivers & Scanner Spares',
    heroSummary:
      'X-Band and S-Band commercial marine ARPA radar spare assemblies including processor units, transceiver RF/IF boards, HV modulators, magnetrons, scanner turning units, and bridge radar control keyboards from Furuno, JRC, and Sperry Marine.',
    keywords: [
      'marine radar spares supplier India',
      'Furuno FAR-2117 FAR-2817 radar parts',
      'Furuno RTR-078 RTR-079 transceiver',
      'Sperry VisionMaster FT radar spares',
      'JRC JMA-5300 JMA-7100 JMA-9100 parts',
      'X-band S-band radar magnetron modulator',
      'ship radar scanner turning gearbox',
      'STN Atlas Radarpilot Kelvin Hughes',
      'used tested marine radar Alang Bhavnagar',
      'ARPA radar keyboard trackball unit',
    ],
    topBrands: ['Furuno', 'Sperry Marine', 'JRC', 'Kelvin Hughes', 'STN Atlas', 'Raytheon Anschütz'],
    popularSeries: ['Furuno FAR-21x7 / FAR-28x7 / FR Series', 'JRC JMA-5300 / JMA-7100 / JMA-9100', 'Sperry VisionMaster FT & BridgeMaster', 'STN Atlas Radarpilot'],
    applications: [
      'X-Band (3cm) & S-Band (10cm) Shipboard ARPA Radars',
      'Wheelhouse Radar Display & Keyboard Trackball Stations',
      'Masthead Scanner Turning Motors & Rotary Joints',
      'Radar Transceiver RF, IF & High-Voltage Modulator Sections',
    ],
    shortScope: 'ARPA radar processors, RF transceiver boards, display drivers, magnetron modules, and scanner parts',
    checkHint: 'radar band (X-Band 9 GHz vs S-Band 3 GHz), output power (10kW / 25kW / 30kW), exact board code, and scanner model',
    checklist: [
      { parameter: 'Radar Band & Output Power', whatToVerify: 'Match X-Band vs S-Band transmitter and output kW (12kW/25kW/30kW).' },
      { parameter: 'Exact PCB Assembly Code', whatToVerify: 'Share Furuno/JRC/Sperry PCB board number (e.g., 03P93xx, CMD/CMC modules).' },
      { parameter: 'Scanner / PSU Voltage', whatToVerify: 'Confirm 24V DC, 110V AC, or 220V AC/440V 3-phase turning unit supply.' },
      { parameter: 'Inspection Photos', whatToVerify: 'Request close-up photos of all RF connectors, board markings, and serial plates.' },
    ],
    guideParagraphs: [
      'Loss of X-band or S-band ARPA radar display, weak target echo return, or masthead scanner motor trip compromises vessel safety during coastal pilotage and fog transit. Repairing existing Furuno FAR-2117/2817, JRC JMA, or Sperry VisionMaster installations with OEM processor cards, transceiver modules, or keyboard units avoids lengthy wheelhouse dry-dock conversions.',
      'Marine radar hardware differs critically between X-Band (9.4 GHz, 12kW/25kW) and S-Band (3.0 GHz, 30kW), and between AC three-phase vs single-phase masthead turning gearboxes. Always verify exact transceiver box codes (e.g., RTR-078/079) and PCB assembly codes.',
      'Tawwakal Marine & Automation carries tested surplus and unused radar spares in Bhavnagar near Alang, offering detailed board and RF connector photographs prior to dispatch with a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can I buy a Furuno or JRC radar transceiver board separately instead of the complete up-mast gearbox?',
        answer: 'Yes. Individual IF amplifiers, HV modulator boards, PSU modules, trackball keyboards, and processor PCBs are often stocked separately—send the exact PCB code.',
      },
      {
        question: 'Why verify scanner PSU voltage (24V DC vs 115/230V vs 440V 3-phase) on radar turning motors?',
        answer: 'High-power X-Band and S-Band turning motors use ship-specific single-phase or three-phase mains voltages matching the masthead power junction box.',
      },
    ],
  },
  'oil-mist-detectors': {
    name: 'Oil Mist Detectors (OMD)',
    coreCategory: 'Marine Automation',
    seoTitle: 'Oil Mist Detectors (OMD): Graviner Mk5/6, Visatron',
    metaDescription:
      'Buy surplus & tested Oil Mist Detectors (OMD): Graviner Mk5/6/7 (44728-130), Schaller Visatron VN115/VN215 & Daihatsu. 29-day warranty, global delivery.',
    h1Heading: 'Marine Oil Mist Detectors (OMD) & Crankcase Safety Spares',
    heroSummary:
      'Stockist of marine crankcase oil mist detectors (OMD), optical measuring heads, main PCB boards, and suction valves for Kidde Graviner Mark 4/5/6/7, Schaller Visatron VN115/VN215, Daihatsu MD-9, and QMI systems.',
    keywords: [
      'Oil Mist Detector OMD spares India',
      'Graviner Mark 5 Mark 6 OMD',
      'Graviner 44728-130 main PCB',
      'Schaller Visatron VN115/87 VN215/87',
      'Daihatsu MD-9 MD-9M OMD spares',
      'crankcase oil mist measuring head',
      'QMI SpecTec marine OMD spares',
      'ship main engine OMD panel Alang',
      'reconditioned oil mist detector Bhavnagar',
      'SOLAS crankcase safety OMD parts',
    ],
    topBrands: ['Graviner', 'Schaller Automation', 'Daihatsu', 'QMI', 'Kongsberg'],
    popularSeries: ['Kidde Graviner Mark 5 / Mark 6 / Mark 7 (44728-130)', 'Schaller Visatron VN115/87 & VN215/87 Plus', 'Daihatsu MD-9 / MD-9M OMD', 'Optical Scavenger & Measuring Head Assemblies'],
    applications: [
      'Two-Stroke Slow-Speed Main Propulsion Diesel Engines',
      'Four-Stroke Medium-Speed Auxiliary & Gen-Set Engines',
      'Crankcase Explosion Prevention & Engine Slowdown Loops',
      'SOLAS / Classification Crankcase Safety Monitoring',
    ],
    shortScope: 'optical obscuration OMD control units, measuring heads, replacement main PCBs, and suction valve manifolds',
    checkHint: 'exact series (Graviner Mk5 vs Mk6 vs Mk7 or Visatron VN115/VN215), cylinder count/manifold type, and PCB assembly code',
    checklist: [
      { parameter: 'Exact OMD Series & Mk', whatToVerify: 'Confirm Graviner Mk4/Mk5/Mk6/Mk7 or Schaller Visatron VN115/VN215 variant.' },
      { parameter: 'PCB / Detector Head Code', whatToVerify: 'Match exact assembly number (e.g., 44728-130 Mk5 Main PCB) and optical head suffix.' },
      { parameter: 'Operating Supply & Air', whatToVerify: 'Verify 24V DC vs 110/220V AC supply and air-pressure regulator requirement.' },
      { parameter: 'Photos Before Dispatch', whatToVerify: 'Request close-up chassis, optic chamber, and board sticker photos.' },
    ],
    guideParagraphs: [
      'Crankcase oil mist detectors protect two-stroke and four-stroke marine diesel engines against catastrophic crankcase explosions—an alarm or fault on the engine OMD typically forces automated engine slowdown or port state detention. Keeping proven spares on board for Graviner Mark 5/6/7 and Schaller Visatron VN115/VN215 is essential engine-room practice.',
      'Carefully distinguish optical measuring heads, rotary scavenger housings, main microprocessor PCBs (such as Graviner 44728-130), and compressed-air pressure reducer blocks, as Mark 5, Mark 6, and Mark 7 electronics and CAN/RS-485 protocols are not interchangeable across generations.',
      'Tawwakal Marine & Automation carries tested and unused OMD units, detector heads, and individual OMD PCBs in Bhavnagar near Alang, backed by close-up chamber and board sticker photos and a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Are individual Graviner and Schaller OMD PCB boards available separately from complete detectors?',
        answer: 'Often yes. When stocked, we supply both complete OMD control units/measuring heads and individual replacement PCB assemblies—send your exact board or detector part number to check stock.',
      },
      {
        question: 'What is the main difference between Schaller Visatron VN115 and VN215 detectors?',
        answer: 'VN115 models serve medium-speed engines with a single/grouped suction manifold, while VN215 and VN87 plus models offer multi-channel header connections and different microprocessor board generations.',
      },
    ],
  },
  'transmitters': {
    name: 'Pressure & Level Transmitters',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Pressure & Level Transmitters: Rosemount 3051, MBS',
    metaDescription:
      'Buy surplus & new unused 4-20mA pressure & level transmitters: Rosemount 3051/2088, Danfoss MBS 3000/5100 & Yokogawa EJA. 29-day warranty, global delivery.',
    h1Heading: '4-20mA Pressure, Level & Differential Transmitters',
    heroSummary:
      'Industrial and marine 2-wire 4-20mA / HART pressure, differential pressure, hydrostatic tank level, and radar gauging transmitters from Rosemount, Danfoss MBS, Endress+Hauser, Yokogawa EJA, and Saab.',
    keywords: [
      'pressure transmitter supplier India',
      'Rosemount 3051 2051 2088 HART',
      'Danfoss MBS 3000 MBS 5100 marine',
      'Yokogawa EJA110 EJA430 EJX transmitter',
      'Endress+Hauser Cerabar Deltabar level',
      'Saab TankRadar Vega cargo level sensor',
      '4-20mA hydrostatic tank level probe',
      'differential pressure DP transmitter',
      'marine ATEX Ex pressure sensor',
      'surplus transmitters Bhavnagar Alang',
    ],
    topBrands: ['Rosemount', 'Danfoss', 'Endress+Hauser', 'Yokogawa', 'Wika', 'Saab / Emerson'],
    popularSeries: ['Rosemount 3051 / 2051 / 2088 Smart HART', 'Danfoss MBS 3000 / MBS 5100 / MBS 1900 Marine', 'Yokogawa EJA / EJX Series', 'Endress+Hauser Cerabar / Deltabar'],
    applications: [
      'Cargo, Ballast & Fuel Tank Hydrostatic Level Gauging',
      'Main Engine Lube Oil, Jacket Water & Scavenge Air',
      'Process Pipeline Differential Flow & DP Filters',
      'Boiler Steam Drum Pressure & Pump Discharge Loops',
    ],
    shortScope: '2-wire 4-20mA HART pressure sensors, DP cells, marine block pressure transmitters, and tank level probes',
    checkHint: 'pressure span (bar/psi/kPa), wetted diaphragm material (316L/Hastelloy), process connection (NPT/BSP/flange), and Ex/marine approvals',
    checklist: [
      { parameter: 'Measurement Range & Type', whatToVerify: 'Confirm gauge, absolute, or differential pressure span (e.g., 0-10 bar, 0-40 bar).' },
      { parameter: 'Process Thread / Flange', whatToVerify: 'Verify G1/4, G1/2, 1/4 NPT, 1/2 NPT, or DIN/ANSI manifold connection.' },
      { parameter: 'Output & Hazardous Area', whatToVerify: 'Confirm 4-20mA analog vs HART/FOUNDATION Fieldbus and ATEX/IECEx/DNV rating.' },
      { parameter: 'Nameplate Confirmation', whatToVerify: 'Request nameplate code photo to confirm model suffix and calibration span.' },
    ],
    guideParagraphs: [
      'Accurate 4-20mA pressure and tank-level telemetry keeps boiler drums, ballast tanks, fuel separators, and differential filters safe from over-pressurization or dry run. Marine block transmitters (Danfoss MBS 5100) and smart process cells (Rosemount 3051, Yokogawa EJA) endure intense hydraulic pulsations and corrosive vapor.',
      'Before purchasing any replacement transmitter, match the calibrated pressure span (or turn-down capability), wetted diaphragm metallurgy (316L stainless steel vs Hastelloy C-276 for acid/seawater service), thread port (1/4 NPT vs G1/2A), and intrinsic-safety/explosion-proof certification.',
      'Tawwakal Marine & Automation carries New / Unused and tested surplus process transmitters in Bhavnagar, India, supplying close-up nameplate code photographs ahead of shipping and a standard 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a HART smart transmitter like Rosemount 3051 or Yokogawa EJA be re-ranged on site?',
        answer: 'Yes—within the upper and lower sensor capsule range limits stamped on the nameplate, HART field communicators can zero-trim and rescale the 4-20mA span.',
      },
      {
        question: 'Why are Danfoss MBS 5100 transmitters common in marine engine rooms?',
        answer: 'MBS 5100 series units use a rugged block design with integrated damping/test port and marine classification approvals suited for diesel engine pulsation.',
      },
    ],
  },
  'heat-detectors': {
    name: 'Heat & Thermal Detectors',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Heat Detectors: Consilium Salwico, Autronica',
    metaDescription:
      'Order new unused & surplus marine heat detectors & thermal sensors: Consilium Salwico, Autronica BHH & Apollo. 29-day warranty, worldwide export.',
    h1Heading: 'Marine Heat Detectors & Engine Room Thermal Sensors',
    heroSummary:
      'Rate-of-rise, fixed-temperature, and intrinsically safe marine heat detectors and thermostat sensors from Consilium Salwico, Autronica, Tyco, Apollo, and Danfoss for ship engine rooms, galleys, and pump spaces.',
    keywords: [
      'marine heat detector supplier',
      'Consilium Salwico EV NS heat detector',
      'Autronica BHH BD marine thermal head',
      'Apollo Orbis XP95 marine heat sensor',
      'ship engine room thermal fire sensor',
      'rate of rise marine heat detector',
      'Ex intrinsically safe heat detector',
      'galley boiler room overheat sensor',
      'surplus Consilium Apollo spares Alang',
      'new unused marine detectors Bhavnagar',
    ],
    topBrands: ['Consilium', 'Autronica', 'Apollo', 'Tyco', 'Hochiki', 'Danfoss'],
    popularSeries: ['Consilium Salwico EV / NS / CS Heat Series', 'Autronica BHH / BD Series', 'Apollo Orbis / XP95 / Discovery Marine', 'Danfoss KPS / KP Marine Thermostats'],
    applications: [
      'Vessel Engine Room Overheat & Fire Zones',
      'Ship Galleys, Paint Stores & Incinerator Rooms',
      'Engine Exhaust, Jacket Water & Oil Heater Cutouts',
      'Hazardous Area Ex Cargo Pump Room Detection',
    ],
    shortScope: 'addressable and conventional marine heat detectors, fixed-temp alarm heads, and rugged engine thermostats',
    checkHint: 'loop compatibility (conventional vs Consilium/Autronica/Apollo protocol), alarm trip temp (°C), base type, and Ex IS rating',
    checklist: [
      { parameter: 'Panel / Loop Protocol', whatToVerify: 'Ensure detector matches your exact ship fire panel protocol (Salwico, Autronica, Apollo XP95, or conventional).' },
      { parameter: 'Trip Temperature Class', whatToVerify: 'Check fixed trip temp (e.g., 57°C, 78°C, 90°C) vs rate-of-rise response.' },
      { parameter: 'Socket / Mounting Base', whatToVerify: 'Verify whether detector base (standard, waterproof, or relay base) is needed.' },
      { parameter: 'Rear Label Check', whatToVerify: 'Share existing detector head and base part code for exact match.' },
    ],
    guideParagraphs: [
      'High-heat marine spaces such as galleys, purifier rooms, boiler tops, and incinerator compartments cannot use optical smoke detectors because cooking steam or oil vapor causes constant nuisance alarms. Rate-of-rise and fixed-temperature marine heat detectors monitor rapid thermal surges reliably.',
      'Marine fire loops are strictly protocol-bound: an Apollo Discovery head or Autronica AutroSafe loop sensor will not address properly on a Consilium Salwico CS3000 loop unless specifically bridged or matched. Confirm both head part code and waterproof/IS base requirement.',
      'Tawwakal Marine & Automation carries New / Unused and tested marine thermal detectors near Alang in Bhavnagar, offering clear head/base label confirmation photos and a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'When should I choose a fixed-temperature heat detector instead of rate-of-rise?',
        answer: 'Spaces with rapid normal heat spikes (like galleys, saunas, or boiler casings) usually require static fixed-temperature heads (e.g., 75°C-90°C) to avoid nuisance trips.',
      },
      {
        question: 'Are matching mounting bases and waterproof deckhead rings available with the heads?',
        answer: 'Yes, where stocked. Mention whether you need the complete head-and-base assembly or just the twist-lock replacement detector head.',
      },
    ],
  },
  'marine-fire-alarms': {
    name: 'Marine Fire Alarm Systems & Panels',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Fire Alarm Panels: Consilium CS3000, Autronica',
    metaDescription:
      'Buy surplus & tested marine fire alarm panels, loop cards & smoke detectors: Consilium Salwico CS3000/4000 & Autronica. 29-day warranty, global delivery.',
    h1Heading: 'Marine Fire Alarm Panels, Loop Boards & Ship Smoke Detectors',
    heroSummary:
      'Addressable marine fire detection control panels, loop controller cards, optical smoke detectors, manual call points, and repeater displays from Consilium Salwico, Autronica, Tyco/Thorn, and Nittan.',
    keywords: [
      'Consilium Salwico fire alarm spares',
      'Consilium CS3000 CS4000 NSAC panel',
      'Autronica AutroSafe BX marine fire',
      'Tyco Minerva MX marine loop card',
      'marine optical smoke detector head',
      'ship bridge fire repeater panel',
      'manual call point MCP marine spares',
      'SOLAS fire detection PCB card India',
      'obsolete marine fire panel Bhavnagar',
      'ship fire alarm spare parts Alang',
    ],
    topBrands: ['Consilium', 'Autronica', 'Tyco', 'Apollo', 'Nittan', 'Hochiki'],
    popularSeries: ['Consilium Salwico CS3000 / CS4000 / NSAC / EV', 'Autronica AutroSafe / BX', 'Tyco Minerva Marine & MX Loop Cards', 'Manual Call Points & Repeater Panels'],
    applications: [
      'Bridge Fire Alarm Main & Repeater Panels',
      'Vessel Accommodation, Cargo Hold & ECR Smoke Loops',
      'Emergency Shutdown & Fire Damper Interlocks',
      'Marine Gas & Flame Detection Sub-Systems',
    ],
    shortScope: 'SOLAS marine fire control panels, loop PCB cards, addressable detectors, and bridge repeater units',
    checkHint: 'exact OEM panel series (CS3000 vs CS4000), card slot part number, detector protocol, and marine Ex/type marks',
    checklist: [
      { parameter: 'System Series & Card Code', whatToVerify: 'Confirm CS3000/CS4000 or AutroSafe board part code and firmware sticker.' },
      { parameter: 'Detector Address / Protocol', whatToVerify: 'Match exact optical, heat, or multisensor detector series to existing panel loops.' },
      { parameter: 'Supply & Battery Charger', whatToVerify: 'Check 24V DC battery backup and 115/230V AC main panel PSU specs.' },
      { parameter: 'Photos Before Dispatch', whatToVerify: 'Request close-up photos of card labels, terminals, and detector bases.' },
    ],
    guideParagraphs: [
      'A single loop-fault alarm or dead battery-charger board on a wheelhouse fire panel puts a commercial vessel out of SOLAS compliance immediately. Sourcing verified replacement cards for Consilium Salwico CS3000/CS4000, Autronica AutroSafe, or Tyco Minerva loops prevents weeks of costly dockside waiting.',
      'Even inside one panel family, power/battery boards, 1-loop/2-loop line cards, relay output boards, and bridge repeater displays carry distinct OEM board codes and EPROM labels. Always verify card slot designation and system software generation.',
      'Tawwakal stocks marine fire panel PCBs, optical smoke detectors, and call points in Bhavnagar near Alang with transparent condition grading, close-up board photos before shipping, and a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you supply individual Consilium Salwico loop or charger boards without buying an entire panel?',
        answer: 'Yes. We frequently supply standalone Salwico CS3000/CS4000 PCBs, display boards, rectifier units, and loop cards—send your exact PCB code.',
      },
      {
        question: 'Are intrinsically safe Ex marine smoke detectors stocked for pump rooms and paint stores?',
        answer: 'Check with our team by sending the exact Ex detector model number so we can confirm ready stock and Zener/IS barrier requirements.',
      },
    ],
  },
  'control-valves': {
    name: 'Control Valves & Hydraulic Actuators',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Control Valves & Positioners: Fisher DVC, SIPART PS2',
    metaDescription:
      'Order surplus & new unused control valves, hydraulic actuators & smart positioners: Fisher DVC, Siemens SIPART PS2, Samson & Danfoss. 29-day warranty.',
    h1Heading: 'Industrial & Marine Control Valves, Positioners & Actuators',
    heroSummary:
      'Pneumatic, motorized, and electro-hydraulic control valves, digital smart valve positioners (Fisher DVC, Siemens SIPART PS2, Samson), and Pleiger/Danfoss marine actuators for engine cooling, fuel, and process pipelines.',
    keywords: [
      'industrial control valve supplier India',
      'Fisher DVC6000 DVC2000 positioner',
      'Siemens SIPART PS2 valve positioner',
      'Samson marine control valve spares',
      'Pleiger hydraulic valve actuator',
      'Danfoss 3-way marine cooling valve',
      'pneumatic diaphragm control valve',
      '4-20mA HART smart valve positioner',
      'boiler feedwater control valve actuator',
      'surplus marine valves Bhavnagar Alang',
    ],
    topBrands: ['Danfoss', 'Fisher / Emerson', 'Samson', 'Siemens', 'Bosch Rexroth', 'Pleiger'],
    popularSeries: ['Siemens SIPART PS2 / Fisher DVC6000 Positioners', 'Danfoss / Samson / Pleiger Marine Control Valves', 'Pneumatic Diaphragm & Quarter-Turn Actuators', '3-Way Fuel / Cooling Water Mixing Valves'],
    applications: [
      'Main Engine Cooling Water & Fuel Viscosity Control',
      'Steam Pressure Reduction & Boiler Feedwater Loops',
      'Chemical Process Proportional Flow Regulation',
      'Ship Ballast & Cargo Manifold Hydraulic Actuation',
    ],
    shortScope: 'proportional control valves, 4-20mA smart positioners, and electric/pneumatic valve actuators',
    checkHint: 'valve DN/inch size, pressure class (PN16/PN40/ANSI), body/trim alloy (bronze/SS316/cast steel), and actuator signal (4-20mA / 24V / pneumatic)',
    checklist: [
      { parameter: 'Size, Flange & Rating', whatToVerify: 'Confirm pipe DN/inch bore, flange standard (DIN PN vs JIS vs ANSI), and max temperature/bar.' },
      { parameter: 'Actuator Signal & Action', whatToVerify: 'Check 4-20mA, 24V DC/230V AC 3-point, or 3-15 psi / 0.2-1 bar pneumatic fail-safe.' },
      { parameter: 'Positioner Feedback', whatToVerify: 'Confirm HART, 4-20mA feedback, or limit switch requirements on mounted positioners.' },
      { parameter: 'Body Tag & Actuator Photos', whatToVerify: 'Send existing valve brass tag and positioner label photos to match trim & mounting yoke.' },
    ],
    guideParagraphs: [
      'Central freshwater cooling, boiler steam pressure, and HFO fuel-viscosity loops depend on smooth-traveling proportional control valves and responsive smart positioners. Sticky stems or failed piezo-air blocks inside SIPART PS2 or Fisher DVC positioners trigger process hunting and temperature alarms.',
      'Whether ordering a standalone smart positioner or a complete motorized/pneumatic 3-way valve, verify pipe flange standard (DIN PN16/40 vs JIS 5K/10K/16K vs ANSI), single- vs double-acting spring fail direction, and mounting yoke bracket compatibility.',
      'Tawwakal Marine & Automation carries New / Unused and inspected surplus control valves, linear/rotary actuators, and smart positioners in Bhavnagar, India, complete with brass nameplate verification photos and a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can Siemens SIPART PS2 or Fisher DVC positioners be ordered separately from the valve body?',
        answer: 'Yes. We frequently supply standalone digital/pneumatic positioners—verify single- vs double-acting output, explosion-proof housing, and NAMUR mounting yoke.',
      },
      {
        question: 'Why must DIN, JIS, and ANSI flange standards match on marine control valves?',
        answer: 'Pipe flange bolt-circle diameter and bolt hole counts differ across European (DIN), Japanese (JIS), and US (ANSI) piping—matching the brass tag prevents flange fabrication work.',
      },
    ],
  },
  'solenoid-valves': {
    name: 'Marine Solenoid Valves',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Marine Solenoid Valves: Danfoss EV220B, ASCO, Burkert',
    metaDescription:
      'Buy surplus & new unused marine solenoid valves: Danfoss EV220B/EV210B, ASCO, Burkert, Parker & Festo. 29-day warranty, global delivery from India.',
    h1Heading: 'High-Pressure Marine & Industrial Solenoid Valves',
    heroSummary:
      'Brass, gunmetal, and stainless-steel 2/2, 3/2, and 5/2 directional solenoid valves from Danfoss EV220B/EV210B, ASCO, Burkert, Parker, Festo, SMC, and NABCO for ship fuel, starting air, water, and pneumatic panels.',
    keywords: [
      'marine solenoid valve supplier India',
      'Danfoss EV220B EV210B EV250B valve',
      'ASCO 8210 8262 solenoid valve',
      'Burkert 5281 6213 process solenoid',
      'Festo SMC 5/2 NAMUR pneumatic valve',
      'NABCO high pressure starting air valve',
      '30 bar air starting solenoid valve',
      'SS316 fuel steam PTFE solenoid valve',
      'surplus marine valves Bhavnagar Alang',
      'new unused Danfoss ASCO stockist',
    ],
    topBrands: ['Danfoss', 'ASCO', 'Burkert', 'Parker', 'Festo', 'SMC', 'NABCO'],
    popularSeries: ['Danfoss EV210B / EV220B / EV250B Marine', 'ASCO 8210 / 8262 / Namur Series', 'Burkert 5281 / 6213 Process Valves', 'Festo / SMC 5/2 NAMUR Pneumatic Valves'],
    applications: [
      'Diesel Engine Starting Air & Fuel Shutoff Manifolds',
      'Purifier Water Seal, Operating Water & Steam Lines',
      'Pneumatic Cylinder & Quarter-Turn Actuator Pilots',
      'Refrigeration & Chiller Compressor Bypass Valves',
    ],
    shortScope: 'direct-acting and pilot-operated solenoid valves, NAMUR spool valves, and marine high-pressure assemblies',
    checkHint: 'port size (G1/4, G1/2, G1, NPT), seal material (EPDM/FKM/PTFE), NO vs NC operation, max bar pressure, and coil voltage (24V DC/110V/230V AC)',
    checklist: [
      { parameter: 'Coil Voltage & Wattage', whatToVerify: 'Always confirm both valve body code AND coil code (24V DC, 110V AC, or 230V AC, Ex vs standard).' },
      { parameter: 'Body, Seal & Fluid', whatToVerify: 'Match brass vs SS316 body and NBR/FKM/EPDM diaphragm to fuel oil, steam, air, or seawater.' },
      { parameter: 'Function & Orifice', whatToVerify: 'Confirm Normally Closed (NC) vs Normally Open (NO), 2-way vs 3/2, and differential bar.' },
      { parameter: 'Photos Before Shipping', whatToVerify: 'Request close-up valve casting and coil nameplate photos.' },
    ],
    guideParagraphs: [
      'From 30-bar main-engine air start manifolds and purifier operating-water pilots to pneumatic damper cylinders, marine and factory solenoid valves experience continuous cycling under aggressive media. Matching internal diaphragm elastomers (FKM/Viton for fuel oil, EPDM/PTFE for hot water/steam, NBR for clean air) is critical to valve life.',
      'Danfoss, ASCO, and Burkert frequently sell the brass/SS valve body under one catalog number and the snap-on magnetic coil under a separate ordering code. Confirm both body thread/orifice size and coil voltage/frequency (e.g., 24V DC vs 230V AC 50/60Hz) before ordering.',
      'Tawwakal Marine & Automation carries New / Unused and tested surplus solenoid valves in Bhavnagar near Alang with pre-dispatch photos and a standard 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Does a pilot-operated solenoid valve like Danfoss EV220B work on zero differential pressure?',
        answer: 'Servo/pilot-operated EV220B valves typically need a minimum pressure drop (around 0.1-0.3 bar) to lift the diaphragm; zero-pressure gravity lines require direct-acting EV210B or assisted-lift EV250B valves.',
      },
      {
        question: 'Can you match separate Danfoss or ASCO valve bodies with specific 24V DC or 230V AC coils?',
        answer: 'Yes. Specify both the port size/body part number and required coil voltage when requesting your quote.',
      },
    ],
  },
  'marine-joysticks': {
    name: 'Marine Joysticks & Deck Controllers',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Joysticks & Levers: Lilaas LIFI, Kongsberg',
    metaDescription:
      'Buy surplus & tested marine joysticks, propulsion levers & crane controls: Lilaas LIFI/LG, Kongsberg cJoy & Spohn+Burkhardt. 29-day warranty, global delivery.',
    h1Heading: 'Marine Propulsion Levers, DP Joysticks & Deck Crane Controllers',
    heroSummary:
      'Bridge wing telegraph levers, bow/stern thruster joysticks, DP vessel hand controllers, and heavy crane potentiometer levers from Lilaas (LIFI / LG Series), Kongsberg, Rolls-Royce, and Spohn + Burkhardt.',
    keywords: [
      'Lilaas LIFI 180 LG control lever',
      'marine DP joystick controller spares',
      'ship bridge propulsion telegraph lever',
      'azimuth bow thruster joystick unit',
      'Spohn + Burkhardt crane controller',
      'Kongsberg cJoy cPos bridge joystick',
      'potentiometer bridge wing lever',
      'offshore deck crane joystick spares',
      'marine thruster lever Bhavnagar Alang',
      'surplus vessel bridge levers India',
    ],
    topBrands: ['Lilaas', 'Kongsberg', 'Rolls-Royce', 'Spohn + Burkhardt', 'Jastram'],
    popularSeries: ['Lilaas LIFI / LG / LO Propulsion Levers', 'Kongsberg cJoy / cPos Bridge Joysticks', 'Spohn + Burkhardt Marine Crane Controllers', 'Twin-Screw & Thruster Azimuth Heads'],
    applications: [
      'Wheelhouse Main Console & Bridge Wing Propulsion',
      'Bow & Stern Tunnel Thruster Stepped/Proportional Control',
      'Dynamic Positioning (DP) Vessel Joystick Stations',
      'Offshore Deck Crane & Mooring Winch Stations',
    ],
    shortScope: 'potentiometer, CANbus, and dual-redundant bridge propulsion levers and rugged marine joysticks',
    checkHint: 'single vs dual lever, potentiometer ohms vs 4-20mA/CANopen output, detent notches, and scale plate markings',
    checklist: [
      { parameter: 'Electrical Output Type', whatToVerify: 'Confirm dual potentiometer (e.g., 5k/10k Ohm), 4-20mA, synchro, or CANbus interface.' },
      { parameter: 'Mechanical Arrangement', whatToVerify: 'Verify single vs twin handles, spring-return vs friction brake, and pitch/ahead-astern scale.' },
      { parameter: 'Panel Cutout & Connector', whatToVerify: 'Check bezel size, water-tight IP rating for exposed bridge wings, and plug pinout.' },
      { parameter: 'Lever & Label Photos', whatToVerify: 'Request top scale, base housing, and internal wiring tag photos.' },
    ],
    guideParagraphs: [
      'Exposed bridge wing pods, offshore supply vessel DP stations, and ship deck crane cabins expose control levers to salt spray, heavy mechanical torque, and continuous potentiometer wear. Replacing noisy potentiometers or worn cam-switch assemblies restores smooth pitch, RPM, and thruster steering response.',
      'Even externally identical Lilaas LIFI/LG levers and Spohn + Burkhardt crane joysticks hide completely different internal outputs: single vs dual 5k/10k Ohm potentiometers, 4-20mA transmitters, microswitch deadband detents, or motorized follow-up feedback.',
      'Tawwakal Marine & Automation inspects faceplate markings, handle detents, internal potentiometer gears, and wiring terminal blocks in Bhavnagar near Alang before global shipping under a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can you confirm potentiometer resistance and cam microswitch layout inside a stocked Lilaas or crane joystick?',
        answer: 'Yes. Open-cover wiring tag, internal gear/potentiometer, and faceplate photographs can be shared on enquiry.',
      },
      {
        question: 'Why must motorized vs manual follow-up bridge levers be distinguished carefully?',
        answer: 'Master/slave bridge-wing setups sometimes fit internal 24V DC servo follow-up motors so inactive wing levers track the active center console lever automatically.',
      },
    ],
  },
  'marine-coils': {
    name: 'Marine Solenoid Coils & Ignition Units',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Solenoid Coils & Igniters: Danfoss BB/BE/EBI',
    metaDescription:
      'Order surplus & new unused marine solenoid valve coils (Danfoss BB/BE/BG), Ex coils & boiler ignition transformers (EBI/Brahma). 29-day warranty.',
    h1Heading: 'Marine Solenoid Coils, Explosion-Proof Coils & Burner Igniters',
    heroSummary:
      'Replacement DIN and junction-box solenoid coils (Danfoss BB/BE/BG/BN, ASCO, Parker), Ex explosion-proof encapsulated coils, and auxiliary marine boiler high-voltage ignition transformers (Danfoss EBI, Brahma, Satronic).',
    keywords: [
      'Danfoss solenoid coil BB BE BG BN',
      'explosion proof Ex solenoid coil',
      'marine boiler ignition transformer',
      'Danfoss EBI Brahma igniter unit',
      'ASCO Burkert hydraulic solenoid coil',
      '24VDC 230VAC marine valve coil India',
      '13.5mm stem DIN 43650 solenoid coil',
      'auxiliary boiler spark igniter spare',
      'surplus Danfoss coils Bhavnagar Alang',
      'new unused shipboard valve coils',
    ],
    topBrands: ['Danfoss', 'ASCO', 'Burkert', 'Brahma', 'Siemens', 'Saacke'],
    popularSeries: ['Danfoss BB / BE / BG / BN Series Coils', 'ATEX / Ex d Explosion-Proof Encapsulated Coils', 'Marine Auxiliary Boiler Ignition Units (EBI / T8)', 'Hydraulic Directional Valve Spool Coils'],
    applications: [
      'Marine Solenoid Valve & Hydraulic Block Repairs',
      'Auxiliary Marine Boiler Spark Ignition Circuits',
      'Hazardous Area Fuel & Gas Line Valve Coils',
      'Refrigeration & Purifier Solenoid Maintenance',
    ],
    shortScope: 'encapsulated DIN/junction-box valve coils, hydraulic tube coils, and burner ignition transformers',
    checkHint: 'exact voltage & Hz (12V/24V DC, 110V/220V/240V AC), stem diameter (mm), wattage, and DIN 43650 plug vs conduit entry',
    checklist: [
      { parameter: 'Exact Bore & Stem Height', whatToVerify: 'Solenoid coils must match the valve armature tube diameter (e.g., 10mm, 13.5mm) cleanly.' },
      { parameter: 'Voltage, Hz & Wattage', whatToVerify: 'Confirm DC vs 50/60 Hz AC voltage to prevent instant overheating or weak valve pull.' },
      { parameter: 'Hazardous Rating', whatToVerify: 'Check whether ATEX Ex mb / Ex d conduit housing is needed for fuel/gas compartments.' },
      { parameter: 'Code & Plug Photos', whatToVerify: 'Request side rating stamp and electrical connector photos.' },
    ],
    guideParagraphs: [
      'Burnt solenoid coils and weak auxiliary-boiler high-voltage ignition transformers are quick-swap field consumables—yet mismatching a 50Hz AC coil onto a 60Hz shipboard bus or choosing the wrong armature bore size rapidly overheats windings and leaves valves stuck closed.',
      'Check three measurements cleanly: coil armature hole diameter and height (e.g., 13.5mm standard Danfoss clip-on vs ASCO spade), exact AC/DC voltage rating, and terminal enclosure (DIN 43650A 3-pin spade, encapsulated terminal box BE, or flying cable lead for Ex zones).',
      'Tawwakal Marine & Automation carries multi-piece New / Unused and tested surplus Danfoss coils, hydraulic spool coils, and marine boiler ignition transformers in Bhavnagar, India with 29-day warranty protection.',
    ],
    extraFaqs: [
      {
        question: 'Can a 50Hz solenoid coil run on a 60Hz shipboard AC electrical bus?',
        answer: 'Not safely unless the coil is dual-rated 50/60Hz on its nameplate; mismatched AC frequency lowers inductive reactance or pulling torque and causes overheating.',
      },
      {
        question: 'Are clip-on Danfoss BE/BB coils interchangeable with different terminal box styles?',
        answer: 'Clip-on Danfoss armature actuators generally share the 13.5mm stem interface across BB (spade), BE (terminal box), and BG (high wattage) series—verify wattage and Ex requirement.',
      },
    ],
  },
  'marine-thermometers': {
    name: 'Exhaust Thermometers & Sensors',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Exhaust Thermometers: Sika, Pt100, Type K',
    metaDescription:
      'Buy surplus & new unused marine exhaust thermometers, Type K thermocouples, Sika dial gauges & Pt100 probes. 29-day warranty, worldwide export.',
    h1Heading: 'Marine Exhaust Pyrometers, Pt100 Probes & Dial Thermometers',
    heroSummary:
      'Vibration-damped marine diesel exhaust gas thermocouples (Type K), duplex Pt100 RTD temperature probes, Sika mercury-free dial thermometers, and main engine bearing sensors.',
    keywords: [
      'marine exhaust temperature sensor Pt100',
      'Sika dial thermometer marine diesel',
      'ship engine cylinder thermocouple Type K',
      'Autronica bearing temperature sensor',
      'Jumo Noris Wika marine RTD probe',
      'glycerin vibration damped thermometer',
      'high temperature 600C exhaust gauge',
      'M18x1.5 G1/2 engine pocket probe',
      'surplus marine thermometers Alang',
      'new unused Sika gauges Bhavnagar',
    ],
    topBrands: ['Sika', 'Autronica', 'Jumo', 'Wika', 'Noris', 'Kongsberg'],
    popularSeries: ['Sika Vibration-Damped Exhaust Thermometers', 'Duplex Pt100 / Type-K Engine Thermocouples', 'Marine Cooling Water & Lube Oil Dial Gauges', 'Main Bearing & Scavenge Fire Probes'],
    applications: [
      'Main & Auxiliary Diesel Cylinder Exhaust Monitoring',
      'Lube Oil Cooler, Jacket Water & Fuel Heater Pipes',
      'Main Thrust & Crankshaft Bearing Monitoring Loops',
      'Marine Boiler Flue Gas & Economizer Sensors',
    ],
    shortScope: 'high-temp Type K thermocouples, RTD Pt100 immersion probes, and glycerin-filled marine dial thermometers',
    checkHint: 'sensor element (Pt100 3-wire/duplex vs Type K/J), immersion stem length (mm), thread pitch (M18x1.5, G1/2, G3/4), and temperature span',
    checklist: [
      { parameter: 'Element Type', whatToVerify: 'Confirm Pt100 (2/3/4-wire or duplex) vs Type K thermocouple or mechanical capillary bulb.' },
      { parameter: 'Stem & Thread Size', whatToVerify: 'Match exact pocket immersion length, probe diameter, and union thread pitch.' },
      { parameter: 'Temperature Range', whatToVerify: 'Verify 0-120°C/200°C for fluids vs 0-600°C / 800°C for cylinder exhaust gas.' },
      { parameter: 'Photos & Markings', whatToVerify: 'Send head/dial label photos and stem measurements with your enquiry.' },
    ],
    guideParagraphs: [
      'Cylinder exhaust deviation alarms, bearing overheat interlocks, and cooling-water loop indicators depend on shock-tolerant marine temperature probes. Heavy diesel vibration fatigue and high exhaust-gas heat regularly crack sensor leads and break mechanical thermometer internals.',
      'Never interchange Pt100 resistance thermometers with Type K millivolt thermocouples, and verify whether engine alarm systems expect single (3-wire) vs duplex (2x3-wire) sensor elements, exact pocket immersion length (mm), and union thread pitch (e.g., M18x1.5 or G1/2A).',
      'Tawwakal Marine & Automation stocks Sika, Wika, Jumo, and Autronica-style temperature instruments in Bhavnagar near Alang, verifying stem length, thread pitch, and markings via close-up photos before shipping with a 29-day warranty.',
    ],
    extraFaqs: [
      {
        question: 'Why must duplex Pt100 vs simplex Pt100 engine probes be distinguished carefully?',
        answer: 'Duplex Pt100 sensors contain two independent platinum elements inside one pocket—often feeding the local engine gauge/AMS panel simultaneously—while simplex units hold one element.',
      },
      {
        question: 'Can you measure stem diameter and thread pitch on stocked Sika thermometers before shipping?',
        answer: 'Yes. Send your enquiry with required pocket depth and thread spec, and our team confirms exact stem dimensions with photos.',
      },
    ],
  },
  'marine-transistors': {
    name: 'Marine Transistors & Electronic Modules',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Generator AVRs: Stamford SX440, Leroy-Somer',
    metaDescription:
      'Order surplus & new unused marine generator AVRs (Stamford SX440/MX321, Leroy-Somer R438/R448) & thruster power modules. 29-day warranty, global delivery.',
    h1Heading: 'Marine Generator AVRs, Power Electronics & Transistor Modules',
    heroSummary:
      'Shipboard auxiliary generator automatic voltage regulators (AVRs), exciter boards, rectifier modules, thruster drive IGBT bricks, and power conditioning boards from Stamford, Leroy-Somer, Basler, ABB, and DEIF.',
    keywords: [
      'marine generator AVR supplier India',
      'Stamford SX440 SX460 MX321 MX341 AVR',
      'Leroy-Somer R230 R438 R448 D510 AVR',
      'Basler Electric marine alternator AVR',
      'ship alternator rotating diode rectifier',
      'bow thruster SCR IGBT power module',
      'shaft generator exciter card spares',
      '50Hz 60Hz ship generator AVR Bhavnagar',
      'obsolete marine AVR Alang stockist',
      'new unused Stamford Leroy-Somer AVR',
    ],
    topBrands: ['Stamford', 'Leroy-Somer', 'Basler Electric', 'ABB', 'Siemens', 'DEIF'],
    popularSeries: ['Stamford MX / SX / AS Series AVRs', 'Leroy-Somer R230 / R438 / R448 / D510', 'Marine Shaft Generator Thyristor Bricks', 'Isolated Power Rectifiers & Exciter Cards'],
    applications: [
      'Ship Auxiliary Diesel Generator Voltage Regulation',
      'Emergency Alternator Exciter & PMG Sensing Control',
      'Marine Switchboard Synchronizing & Paralleling Droop',
      'Shipboard DC Bus Chargers & Bow Thruster Drives',
    ],
    shortScope: 'alternator AVR boards, marine thyristor/IGBT bridges, and power electronic conditioning modules',
    checkHint: 'exact AVR or semiconductor model code, exciter field voltage/amps, PMG vs shunt sensing input, and frequency selection (50/60 Hz)',
    checklist: [
      { parameter: 'Excitation System', whatToVerify: 'Confirm PMG, AREP, or shunt/self-excited alternator sensing input before replacing AVRs.' },
      { parameter: 'Model & Revision Code', whatToVerify: 'Match exact Stamford/Leroy-Somer/Basler part number and potentiometer layout.' },
      { parameter: 'Electrical Limits', whatToVerify: 'Check continuous field current, sensing voltage range (100-480V), and droop CT input.' },
      { parameter: 'Nameplate & Board Photos', whatToVerify: 'Request close-up photos of all markings, heat sinks, and fast-on terminals.' },
    ],
    guideParagraphs: [
      'Unstable shipboard alternator voltage, inability to build residual excitation on startup, or unstable reactive-load kVAR sharing during generator paralleling commonly points to failed AVRs or exciter rotating diode bridges. Keeping matched Stamford, Leroy-Somer, or Basler AVR spares aboard avoids blackouts during port maneuvering.',
      'Never interchange PMG/AREP AVR boards with self-excited (shunt) regulators: Stamford MX321/MX341 expect permanent magnet generator excitation input whereas SX440/SX460 rely on main stator voltage, and Leroy-Somer R438/R448 link closely to AREP auxiliary windings.',
      'Tawwakal Marine & Automation carries New / Unused and tested surplus marine AVR boards and power modules in Bhavnagar near Alang, backed by close-up board photos before shipping and a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a Stamford SX440 AVR replace an MX321 on a PMG-excited ship generator?',
        answer: 'No. SX440 is designed for self-excited (shunt) alternators, while MX321 and MX341 are powered by Permanent Magnet Generator (PMG) auxiliary windings—always match your alternator excitation architecture.',
      },
      {
        question: 'Do Stamford and Leroy-Somer AVRs include quadrature droop input for generator paralleling?',
        answer: 'Yes—models like SX440, MX321, and R448 provide S1/S2 quadrature droop CT terminals for parallel reactive load sharing; check your generator schematic before connecting.',
      },
    ],
  },
  'flame-scanners': {
    name: 'Flame & Boiler Burner Scanners',
    coreCategory: 'Marine Automation',
    seoTitle: 'Boiler Flame Scanners: Aalborg, Saacke, Siemens LFL1',
    metaDescription:
      'Buy surplus & new unused marine boiler flame scanners & burner relays: Aalborg, Saacke, Siemens LFL1/QRA2, Honeywell & Fireye. 29-day warranty, global delivery.',
    h1Heading: 'Marine Auxiliary Boiler Flame Scanners & Burner Safeguards',
    heroSummary:
      'UV and IR optical flame scanner heads, photocells, and burner sequence safeguard controls for ship auxiliary boilers and inert-gas systems from Aalborg, Saacke, Siemens (Landis & Staefa), Honeywell, Fireye, and Brahma.',
    keywords: [
      'marine boiler flame scanner supplier',
      'Aalborg Saacke burner control spares',
      'Siemens Landis LFL1.322 LFL1.635 LAL1',
      'Siemens QRA2 QRA10 UV flame sensor',
      'Honeywell Satronic Brahma burner relay',
      'Fireye UV1A 95UV flame safeguard',
      'ship auxiliary boiler photocell eye',
      'inert gas generator IGG burner spares',
      'obsolete burner sequence controller India',
      'marine flame detector Bhavnagar Alang',
    ],
    topBrands: ['Honeywell', 'Siemens / Landis', 'Saacke', 'Aalborg', 'Fireye', 'Brahma', 'Danfoss'],
    popularSeries: ['Siemens LFL1 / LAL1 / LFE10 / QRA2 UV Scanners', 'Honeywell Satronic / Brahma Burner Relays', 'Fireye UV1A / 95UV Flame Safeguards', 'Saacke & Aalborg Marine Boiler Controls'],
    applications: [
      'Ship Auxiliary Oil-Fired & Composite Boilers',
      'Vessel Inert Gas Generator (IGG) Combustion Monitoring',
      'Marine Sludge & Solid Waste Incinerator Burners',
      'Industrial Steam Boiler Flame-Failure Shutdown Loops',
    ],
    shortScope: 'optical UV/IR flame eyes, burner sequence relays, and complete marine boiler combustion monitors',
    checkHint: 'fuel flame spectrum (UV gas/pilot vs IR oil flame), voltage (110/220V AC), self-check shutter option, and pre-purge timing suffix',
    checklist: [
      { parameter: 'UV vs IR vs Photocell', whatToVerify: 'Verify whether your boiler requires UV tube, IR solid-state, or yellow/blue oil photocell.' },
      { parameter: 'Program Timing Suffix', whatToVerify: 'On burner relays (e.g., LFL1.322 vs LFL1.635), match exact timing code and base.' },
      { parameter: 'Shutter & Hazardous Spec', whatToVerify: 'Check continuous-operation self-check shutter requirements and IP/Ex conduit threads.' },
      { parameter: 'Unit & Base Photos', whatToVerify: 'Share full part code on both the relay box and plug-in socket base.' },
    ],
    guideParagraphs: [
      'Auxiliary steam boilers, tank-cleaning heaters, and inert-gas generators require immediate flame-failure lockouts whenever heavy-fuel combustion extinguishes. Solarized UV quartz tubes, heat-cracked photocells, and jammed cam timers inside Siemens LFL1/LAL1 or Satronic/Brahma controls leave ships without steam pressure for fuel heating.',
      'Burner sequence relays carry strict safety-timing suffixes—for instance, Siemens LFL1.322, LFL1.335, and LFL1.635 enforce totally different pre-purge, ignition, and safety-time intervals. Similarly, match 110V vs 220V AC supply and UV vs IR flame eye spectrum.',
      'Tawwakal Marine & Automation carries New / Unused and inspected surplus boiler burner relays and flame scanner heads in Bhavnagar near Alang, supplying clear casing and plug-base photos plus a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Can a Siemens LFL1.322 burner relay safely replace an LFL1.635?',
        answer: 'No. The three-digit suffix controls purge time, pre-ignition, and flame-failure safety lockout timing mandated by the boiler manufacturer—always match the exact timing code.',
      },
      {
        question: 'What is the difference between a standard QRA2 UV cell and a self-checking QRA53/QRA55 scanner?',
        answer: 'Continuous-operation industrial and marine burners often require shuttered self-check UV scanners (QRA53/55) that periodically block the UV tube to prove no false short-circuit exists.',
      },
    ],
  },
  'governors': {
    name: 'Governors & Marine Speed Actuators',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Governors: Woodward 2301D, 505E, UG-8, DEIF',
    metaDescription:
      'Buy surplus & tested marine engine governors & actuators: Woodward 2301D, 505/505E, easYgen, UG-8 & DEIF PPU-3/AGC-4. 29-day warranty, global delivery.',
    h1Heading: 'Electronic Governors, Genset PMS Controllers & Speed Actuators',
    heroSummary:
      'Stockist of marine and power-plant diesel/turbine speed governors, load-sharing controllers, and PMS units from Woodward (2301D, 505/505E, easYgen, EGCP-2/3, UG-8), DEIF (PPU-3, AGC-4, PPM-3), and ComAp (InteliGen / InteliSys).',
    keywords: [
      'Woodward governor supplier India',
      'Woodward 2301D 2301A 505 505E governor',
      'Woodward easYgen EGCP-2 EGCP-3 PMS',
      'Woodward UG-8 PSG PGA hydraulic governor',
      'DEIF PPU-3 AGC-4 PPM-3 GPC-3 controller',
      'ComAp InteliGen InteliSys NTC marine',
      'ProAct hydraulic electric speed actuator',
      'marine diesel generator speed governor',
      'turbine load sharing controller Alang',
      'reconditioned Woodward governor Bhavnagar',
      'obsolete generator PMS parts export',
    ],
    topBrands: ['Woodward', 'DEIF', 'ComAp', 'Heinzmann', 'GAC (Governors America)'],
    popularSeries: ['Woodward 2301D / 505 / 505E / EGCP-2 / EGCP-3 / easYgen', 'DEIF Multi-line 2 (PPU-3, AGC-4, PPM-3, GPC-3)', 'ComAp InteliGen NTC / InteliSys NTC BaseBox', 'Mechanical-Hydraulic UG-8 / PGA / ProAct'],
    applications: [
      'Marine Diesel & Auxiliary Gen-Set Synchronization',
      'Multi-Engine Load Sharing & Shipboard Blackout Prevention',
      'Steam Turbine Speed & Extraction/Admission Control',
      'Hazardous-Location (Class I Div 2) Gas/Diesel Engines',
    ],
    shortScope: 'digital engine speed governors, PMS paralleling controllers, hydraulic speed dials, and ProAct actuators',
    checkHint: 'exact Woodward 8-digit P/N (e.g., 8273-135, 9907-165, 8440-1809), supply voltage (18-32V DC vs 180-264V AC), and actuator current signal',
    checklist: [
      { parameter: 'Exact Part Number', whatToVerify: 'Always match Woodward 8-digit codes (e.g., 8273-135 vs 8440-1934) or DEIF option suffix.' },
      { parameter: 'Power Supply Variant', whatToVerify: 'Verify LVDC (18-32V DC) vs HV AC (180-264V AC) on 505/505E and 2301D units.' },
      { parameter: 'Actuator & Speed Input', whatToVerify: 'Check 0-200mA / 4-20mA actuator drive, MPU/proximity frequency, and J1939/CANbus.' },
      { parameter: 'Hazardous & Class Marks', whatToVerify: 'Request nameplate photos confirming CSA Class I Div 2 or DNV marine approval if needed.' },
    ],
    guideParagraphs: [
      'Engine speed hunting, failed black-start synchronizing, and generator trip-outs trace directly to worn mechanical-hydraulic UG-8 dials or damaged electronic load-sharing governors. Replacing an exact Woodward 2301D, 505/505E, EGCP-2/3, DEIF Multi-line 2, or ComAp InteliGen controller restores fuel-rack droop and kW load balance without panel rewiring.',
      'Woodward variants under identical model families behave very differently by 8-digit part number: for instance, LVDC (24V DC) vs HV (110/220V AC) power input, single vs dual 0-200mA/4-20mA actuator driver channels, reverse-acting vs direct-acting mechanical UG-8 shafts, and Class I Div 2 hazardous certifications.',
      'Tawwakal Marine & Automation carries tested and New / Unused governors, hydraulic actuators, and genset PMS modules in Bhavnagar near Alang, supplying exact 8-digit nameplate verification photos prior to shipment with a 29-day functional warranty.',
    ],
    extraFaqs: [
      {
        question: 'Why must Woodward governors match the exact 4+3 digit part number?',
        answer: 'Woodward variants under the same series name (such as 505 LVDC 8200-1300 vs 505E HV 9907-165, or EGCP-2 8406-120 vs 8406-121) have different power supplies, I/O counts, and hazardous-area ratings.',
      },
      {
        question: 'Can you confirm option cards fitted on DEIF Multi-line 2 (PPU-3 / AGC-4 / PPM-3) units?',
        answer: 'Yes. DEIF Multi-line controllers configure I/O, CANbus, and load-sharing slots via hardware option cards (e.g., G3, E1, H2, M12)—send your enquiry with the full sticker code to verify option match.',
      },
    ],
  },
};

export function getCuratedCategorySlugs(): string[] {
  return Object.keys(RAW_CATEGORY_PROFILES);
}

export function getCategorySeoProfile(
  categoryObj?: CategorySeoSource | null,
  fallbackSlug = ''
): ResolvedCategorySeo {
  const slug = String(categoryObj?.slug || fallbackSlug || '').trim().toLowerCase();
  const profile = RAW_CATEGORY_PROFILES[slug];
  const name =
    String(categoryObj?.name || profile?.name || '').trim() ||
    slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const coreCategory = String(
    categoryObj?.coreCategory || profile?.coreCategory || 'Marine & Industrial Automation'
  ).trim();

  const topBrands = profile?.topBrands || ['Siemens', 'ABB', 'Schneider Electric', 'Danfoss', 'Kongsberg'];
  const popularSeries = profile?.popularSeries || [`${name} OEM Control Modules`, `Legacy & Current ${name} Hardware`];
  const applications = profile?.applications || [
    'Marine Vessel Engine Room & Bridge Systems',
    'Industrial Manufacturing & Process Control Panels',
    'Switchgear, MCCs & Maintenance Turnarounds',
  ];

  const customDbTitle = String(categoryObj?.metaTitle || '').trim();
  const seoTitle = customDbTitle.length >= 15 ? customDbTitle : (profile?.seoTitle || buildCategoryTitle(name, topBrands));

  const customDbDesc = String(categoryObj?.metaDescription || '').trim();
  const metaDescription =
    customDbDesc.length >= 120 && customDbDesc.length <= 165
      ? customDbDesc
      : profile?.metaDescription || buildFallbackMetaDescription(name, topBrands, popularSeries, coreCategory);

  const customDbH1 = String(categoryObj?.h1Heading || '').trim();
  const h1Heading = customDbH1.length >= 6 ? customDbH1 : (profile?.h1Heading || name);

  const heroSummary =
    profile?.heroSummary ||
    String(categoryObj?.description || '').trim() ||
    `Source obsolete, surplus, and new unused ${name.toLowerCase()} from Tawwakal Marine & Automation in Bhavnagar near Alang, India. Share the exact manufacturer part number to check stock, real unit photos, and pricing.`;

  const customDbKeywords = Array.isArray(categoryObj?.keywords)
    ? categoryObj!.keywords.map((k) => String(k || '').trim()).filter(Boolean)
    : [];

  const keywords = Array.from(
    new Set([
      ...customDbKeywords,
      ...(profile?.keywords || []),
      name,
      `obsolete ${name}`,
      `surplus ${name} supplier India`,
      `${name} spare parts stockist`,
      ...topBrands.slice(0, 3).map((b) => `${b} ${name}`),
      'Tawwakal Marine & Automation',
      'Bhavnagar Alang automation spares',
    ])
  );

  const checklist: CategoryChecklistItem[] = profile?.checklist || [
    {
      parameter: 'Exact OEM Part Number',
      whatToVerify: 'Match the full part number and suffix from your nameplate or electrical schematic.',
    },
    {
      parameter: 'Electrical & Signal Ratings',
      whatToVerify: 'Confirm supply voltage (e.g., 24V DC vs 110/230V AC) and input/output signal type.',
    },
    {
      parameter: 'Hardware Revision & Mounting',
      whatToVerify: 'Check dimensions, DIN/panel cutout, and hardware revision index where applicable.',
    },
    {
      parameter: 'Condition & Real Photos',
      whatToVerify: 'Request unedited unit and label photos with 29-day warranty confirmation.',
    },
  ];

  const shortScope = profile?.shortScope || `${name.toLowerCase()} modules and spare assemblies`;
  const checkHint = profile?.checkHint || 'full part number, supply voltage, and nameplate markings';

  const guideParagraphs = profile?.guideParagraphs || [
    `Unexpected failures in ${shortScope} create expensive downtime when OEM factories quote multi-month lead times or enforce system-wide retrofits. Replacing a matched ${name.toLowerCase()} component protects existing panel wiring, PLC programs, and field calibration.`,
    `Before ordering any ${name.toLowerCase()} unit, verify ${checkHint}. Sharing clear front, rear, and rating-plate photos allows our engineering desk to match connectors, revision letters, and electrical limits cleanly.`,
    `Tawwakal Marine & Automation supplies New / Unused, Refurbished & Tested, and Used / Tested hardware from Bhavnagar near Alang, India, offering real unit verification photos prior to shipping, a standard 29-day warranty, and global DHL/FedEx air delivery.`,
  ];

  const faqs: CategoryFaqItem[] = [
    ...(profile?.extraFaqs || []),
    {
      question: `How do I check stock and price for ${name}?`,
      answer: `Click Ask for Price on any item (or use Send Enquiry) with the exact manufacturer part number, quantity, and delivery city/port. Our Bhavnagar team confirms current stock, condition, price, and shipping options.`,
    },
    {
      question: `What details should I verify on a ${name.toLowerCase()} nameplate before ordering?`,
      answer: `Verify the ${checkHint}. Send a clear photo of your existing label if you want side-by-side verification against our unit photos.`,
    },
    {
      question: `Can I see actual unit photos and testing details before dispatch?`,
      answer: `Yes. Even on listings showing our default placeholder graphic while photos are being updated, you can ask for unedited unit and nameplate photos (plus testing video where applicable) before confirming your order.`,
    },
    {
      question: `What condition grades and warranty apply to ${name}?`,
      answer: `Each listing discloses its exact condition (such as New / Unused, Brand New Sealed, Refurbished & Tested, or Used / Tested) and carries our 29-day warranty unless stated otherwise on your quote.`,
    },
  ];

  return {
    slug,
    name,
    coreCategory,
    seoTitle,
    metaDescription,
    h1Heading,
    heroSummary,
    keywords,
    topBrands,
    popularSeries,
    applications,
    checklist,
    guideParagraphs,
    faqs,
  };
}
