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

type PartialCategorySeed = Partial<CategorySeoInput> & {
  name?: string;
  coreCategory?: string;
  topBrands: string[];
  popularSeries: string[];
  applications: string[];
  shortScope: string;
  checkHint: string;
  extraFaqs?: CategoryFaqItem[];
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
  const withoutBrand = clean.replace(/\s*\|\s*Tawwakal(?:\s+Marine(?:\s+&\s+Automation)?)?$/i, '').trim();
  const withTawwakal = `${withoutBrand} | Tawwakal`;
  if (withTawwakal.length <= 68) return withTawwakal;
  const shortened = withoutBrand.split('|')[0]?.trim() || withoutBrand;
  const compact = `${shortened} | Tawwakal`;
  if (compact.length <= 68) return compact;
  return `${shortened.slice(0, 56).trimEnd()} | Tawwakal`;
}

function buildMetaDescription(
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
  const base = brandStr
    ? `Source ${cleanName} (${brandStr}${seriesStr ? ` - ${seriesStr}` : ''}) ${scope} from Tawwakal Bhavnagar.`
    : `Source ${cleanName} ${scope} from Tawwakal Marine & Automation in Bhavnagar, India.`;
  const candidates = [
    `${base} Request real unit photos, 29-day warranty & price quote.`,
    `${cleanName} (${brands.slice(0, 2).join(', ')}) from Tawwakal Bhavnagar, India. Request real unit photos, 29-day warranty & price.`,
    `Source ${cleanName} spares in Bhavnagar, India. Request availability, real unit photos, 29-day warranty terms & price quote from Tawwakal.`,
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
    seoTitle: 'Kongsberg Marine Automation Spares | RCU-502, RTB-420, RMP',
    h1Heading: 'Kongsberg Marine Automation Systems & Spare Modules',
    heroSummary:
      'Find Kongsberg Maritime control units, RCU-502 controllers, RTB-420 termination boards, RDIOR-420 I/O modules, RMP-420 power units, AutoChief C20 panels, and DataChief C20 CANbus hardware for vessel propulsion and alarm systems.',
    keywords: [
      'Kongsberg marine automation spares',
      'Kongsberg RCU-502',
      'Kongsberg RTB-420',
      'Kongsberg RDIOR-420',
      'Kongsberg AutoChief C20',
      'Kongsberg DataChief C20',
      'Kongsberg RMP-420',
      'ship automation spares India',
    ],
    topBrands: ['Kongsberg'],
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
      { parameter: 'Exact Part & Revision', whatToVerify: 'Match full Kongsberg code and Ver./Rev suffix (e.g., ACP Ver. 3, RDIOR-420).' },
      { parameter: 'System Architecture', whatToVerify: 'Confirm compatibility with DataChief C20, AutoChief C20, or K-Chief networks.' },
      { parameter: 'Bus & Power Supply', whatToVerify: 'Verify 18-32V DC ship supply and dual redundant CANopen / Ethernet ports.' },
      { parameter: 'Photos & Warranty', whatToVerify: 'Request unedited label and connector photos with 29-day warranty confirmation.' },
    ],
    extraFaqs: [
      {
        question: 'Why match the exact Kongsberg hardware revision before ordering?',
        answer: 'Kongsberg C20 and Norcontrol modules often carry specific firmware or hardware revision indexes (such as Rev B1 or ACP Ver. 3) required by existing shipboard CANopen nodes.',
      },
    ],
  },
  'plc-systems': {
    name: 'PLC Systems & CPU Modules',
    coreCategory: 'Industrial Automation',
    seoTitle: 'PLC Systems & CPU Modules | Siemens, Allen-Bradley, Modicon',
    h1Heading: 'PLC Systems, CPU Processors & Automation Racks',
    heroSummary:
      'Source programmable logic controllers (PLCs), CPU processors, communication couplers, and rack backplanes for Siemens SIMATIC, Schneider Modicon, Allen-Bradley, Mitsubishi MELSEC, and Omron industrial and shipboard control cabinets.',
    keywords: [
      'PLC systems supplier India',
      'PLC CPU module stockist',
      'Siemens S7-300 S7-400 PLC',
      'Schneider Modicon TM251MESE',
      'Allen-Bradley ControlLogix',
      'used & new surplus PLC Bhavnagar',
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
    extraFaqs: [
      {
        question: 'Can buying an exact replacement PLC CPU avoid cabinet rewiring?',
        answer: 'Yes. Matching the exact OEM catalog number and revision allows drop-in installation onto existing terminal bases and backplanes without modifying panel wiring or PLC programs.',
      },
    ],
  },
  'hmi-panels': {
    name: 'HMI Touch Panels & Displays',
    coreCategory: 'Industrial Automation',
    seoTitle: 'HMI Touch Panels & Operator Displays | Messung, Siemens, Pro-face',
    h1Heading: 'HMI Touch Panels & Industrial Operator Displays',
    heroSummary:
      'Browse industrial and marine HMI touchscreens, operator interfaces, and panel displays from Messung, Siemens, Pro-face, Beijer, Mitsubishi, and Schneider Electric to keep machine visualization and control stations operational.',
    keywords: [
      'HMI touch panel supplier',
      'Messung MS-100T-PE MS-60T-PE',
      'Siemens Comfort SIMATIC HMI',
      'Pro-face marine HMI panel',
      'industrial operator display spares India',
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
  },
  'vfd-inverters': {
    name: 'VFD & Inverters',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'VFD Drives & Inverters | Danfoss VLT, ABB, Siemens, Yaskawa',
    h1Heading: 'Variable Frequency Drives (VFDs) & AC Inverters',
    heroSummary:
      'Industrial and marine variable frequency drives (VFDs) and frequency inverters for motor speed control, pump/fan energy management, crane hoists, and auxiliary machinery across Danfoss VLT, ABB, Lenze, Siemens, and Yaskawa series.',
    keywords: [
      'VFD drives supplier India',
      'Danfoss VLT Aqua AutomationDrive',
      'ABB ACS800 ACS550 inverter',
      'Lenze 8200 Vector drive',
      'marine AC VFD spares',
      'surplus variable frequency drive Bhavnagar',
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
    extraFaqs: [
      {
        question: 'Why does the full Danfoss or ABB drive typecode matter?',
        answer: 'Option suffixes determine integrated RFI filters, brake choppers, conformal PCB coating, IP enclosure rating, and fieldbus cards—matching the full nameplate typecode avoids drive trips or mounting mismatches.',
      },
    ],
  },
  'ac-dc-drives': {
    name: 'Industrial AC & DC Drives',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Industrial AC & DC Drives | Lenze, ABB, Siemens, Parker',
    h1Heading: 'Industrial AC & DC Motor Drives & Power Stages',
    heroSummary:
      'Industrial AC vector drives and DC armature drives for heavy torque machinery, rolling mills, cranes, marine winches, and continuous manufacturing lines.',
    keywords: [
      'industrial AC DC drive supplier',
      'Lenze E82EV751_4C040',
      'ABB DCS800 DC drive',
      'Siemens Masterdrives SIMOREG',
      'used DC motor drive India',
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
  },
  'controllers': {
    name: 'Controllers & Control Units',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Controllers & Motor Control Units | Schneider, Allen-Bradley',
    h1Heading: 'Automation Controllers, Motor Managers & Soft Starters',
    heroSummary:
      'Explore industrial and marine controllers, solid-state soft starters, motor management relays, and process controllers including Schneider Modicon TM251MESE, Schneider TeSys T LTMR08PFM, Allen-Bradley SMC-3, and process control units.',
    keywords: [
      'motor controller supplier India',
      'Schneider LTMR08PFM TeSys T',
      'Schneider TM251MESE',
      'Allen-Bradley 150-C3NBD SMC-3',
      'industrial control unit spares',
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
  },
  'watch-cabin-units': {
    name: 'Watch Cabin Unit Displays',
    coreCategory: 'Marine Automation',
    seoTitle: 'Watch Cabin Unit (WCU) Displays | Marine Bridge & Cabin Alarms',
    h1Heading: 'Watch Cabin Unit (WCU) Displays & Engineer Call Panels',
    heroSummary:
      'Marine watch cabin alarm display units (WCU) for chief engineer, duty engineer cabins, ship officers’ messes, and vessel bridge watchkeeping alarm extensions.',
    keywords: [
      'Watch Cabin Unit display',
      'marine WCU alarm unit',
      'ship duty engineer alarm panel',
      'Kongsberg Prax Norcontrol WCU',
      'marine cabin unit spares',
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
  },
  'network-switches': {
    name: 'Network Switches',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Industrial & Marine Network Switches | HP A3600, Moxa, Hirschmann',
    h1Heading: 'Industrial & Marine Ethernet Network Switches',
    heroSummary:
      'Managed and unmanaged industrial Ethernet switches including HP A3600 series, Hirschmann, Moxa, Siemens SCALANCE, and marine control-network switching hardware for PLC, SCADA, and bridge telemetry networks.',
    keywords: [
      'HP A3600 network switch',
      'industrial Ethernet switch DIN rail',
      'Hirschmann Moxa marine switch',
      'Siemens SCALANCE switch spare',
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
  },
  'pcb-boards': {
    name: 'Electronic PCB Boards',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Industrial & Marine Electronic PCB Boards | Control & Drive Cards',
    h1Heading: 'Industrial & Marine Electronic Control PCB Boards',
    heroSummary:
      'Printed circuit boards (PCBs), drive gate-driver cards, power supply boards, communication interface cards, and shipboard automation assemblies for hard-to-find OEM control systems.',
    keywords: [
      'marine PCB boards supplier',
      'industrial electronic PCB spare',
      'VFD gate driver PCB card',
      'Kongsberg Nabco Graviner PCB',
      'printed circuit board automation Bhavnagar',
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
  },
  'mtl-intrinsic-safety-modules': {
    name: 'MTL Intrinsic Safety Modules',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'MTL Intrinsic Safety Modules & Barriers | MTL4500, MTL5500, MTL7700',
    h1Heading: 'MTL Intrinsic Safety Barriers, Isolators & Hazardous Area Modules',
    heroSummary:
      'Eaton MTL intrinsic safety galvanic isolators, Zener barriers, analog/digital signal conditioners, and hazardous-location interface modules for tanker vessels, oil & gas platforms, and chemical processing plants.',
    keywords: [
      'MTL intrinsic safety modules',
      'MTL5500 MTL4500 isolator supplier',
      'Eaton MTL barrier India',
      'hazardous area Ex barrier spares',
      'marine tanker IS barrier',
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
  },
  'servo-drives': {
    name: 'Servo Drives & Amplifiers',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Servo Drives & Amplifiers | Yaskawa, Mitsubishi, Siemens, Fanuc',
    h1Heading: 'Industrial Servo Drives & Motion Amplifiers',
    heroSummary:
      'AC/DC servo amplifiers and precision multi-axis motion drives from Yaskawa Sigma, Mitsubishi MELSERVO, Siemens SINAMICS S120/SIMODRIVE, Fanuc, Allen-Bradley Kinetix, and Lenze for CNC and high-speed packaging machinery.',
    keywords: [
      'servo drive supplier India',
      'Yaskawa Sigma servo amplifier',
      'Mitsubishi MR-J3 MR-J4 servo',
      'Siemens SIMODRIVE 611',
      'Allen-Bradley Kinetix servo drive',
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
  },
  'servo-motors': {
    name: 'Servo Motors & Resolvers',
    coreCategory: 'Industrial Automation',
    seoTitle: 'AC Servo Motors & Feedback Units | Siemens, Yaskawa, Fanuc',
    h1Heading: 'AC Synchronous Servo Motors, Encoders & Resolvers',
    heroSummary:
      'Brushless AC servo motors, geared actuators, resolvers, and optical encoder units from Siemens, Yaskawa, Mitsubishi, Fanuc, Allen-Bradley, and Lenze for industrial motion systems.',
    keywords: [
      'AC servo motor supplier',
      'Siemens 1FK7 1FT6 servo motor',
      'Yaskawa SGMGH SGMAH motor',
      'industrial servo motor spares',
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
  },
  'io-modules': {
    name: 'I/O Modules & Expansion Racks',
    coreCategory: 'Industrial Automation',
    seoTitle: 'PLC I/O Modules & Expansion Cards | Siemens ET200, Allen-Bradley',
    h1Heading: 'Digital, Analog & Remote I/O Expansion Modules',
    heroSummary:
      'Digital input/output, analog 4-20mA/0-10V, thermocouple/Pt100, and remote fieldbus I/O modules including Siemens SM321/SM331/ET200, Beckhoff EtherCAT KL/EL terminals, Allen-Bradley Point I/O, and Kongsberg RDi/RAi cards.',
    keywords: [
      'PLC I/O module supplier',
      'Siemens SM321 SM322 SM331 ET200',
      'Beckhoff EL KL terminals',
      'Kongsberg RDi-32 RAi-16',
      'remote I/O module spares',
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
  },
  'circuit-breakers': {
    name: 'Circuit Breakers & Switchgear',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Circuit Breakers, MCCBs & ACBs | ABB, Siemens, Schneider, Terasaki',
    h1Heading: 'Industrial & Marine Circuit Breakers & Switchgear',
    heroSummary:
      'Molded case circuit breakers (MCCB), air circuit breakers (ACB), motor protection breakers (MPCB), and trip units from ABB Tmax/Emax, Schneider Compact NSX/Masterpact, Siemens 3VL/3WT, and Terasaki marine switchgear.',
    keywords: [
      'circuit breaker supplier India',
      'ABB Tmax Emax ACB MCCB',
      'Schneider Compact NSX Masterpact',
      'Terasaki marine circuit breaker',
      'Siemens 3VL 3WL switchgear',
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
  },
  'power-supplies': {
    name: 'Industrial Power Supplies',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Industrial Power Supplies | 24V DC DIN-Rail PSU (Siemens SITOP, Phoenix)',
    h1Heading: 'Industrial & Marine DC Power Supplies (SMPS)',
    heroSummary:
      'Regulated 24V DC and multi-rail DIN-rail switch-mode power supplies, redundancy modules, and buffer units from Siemens SITOP, Phoenix Contact QUINT, Weidmuller, ABB, Omron, and PULS for shipboard and factory cabinets.',
    keywords: [
      'industrial 24V DC power supply',
      'Siemens SITOP power supply',
      'Phoenix Contact QUINT PSU',
      'marine SMPS 24VDC 10A 20A',
      'DIN rail power supply spares',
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
  },
  'industrial-computers': {
    name: 'Industrial Computers & IPCs',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Industrial Computers & Box IPCs | Siemens SIMATIC IPC, Advantech',
    h1Heading: 'Industrial PCs (IPCs), Panel PCs & Marine Workstations',
    heroSummary:
      'Rugged fanless Box PCs, rackmount workstations, and touch Panel PCs from Siemens SIMATIC IPC, Advantech, Beckhoff, Kontron, and Hatteland for SCADA, ECDIS/navigation stations, and factory MES.',
    keywords: [
      'industrial PC IPC supplier',
      'Siemens SIMATIC IPC spares',
      'Advantech marine box PC',
      'Hatteland marine computer display',
      'Beckhoff industrial PC India',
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
  },
  'contactors': {
    name: 'Contactors & Overload Relays',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Contactors & Overload Relays | Schneider TeSys, Siemens SIRIUS, ABB',
    h1Heading: 'Industrial Contactors, Starters & Motor Overload Relays',
    heroSummary:
      'Power contactors, reversing starters, thermal overload relays, and safety relays from Schneider Electric TeSys D/F, Siemens SIRIUS 3RT, ABB AF/AX, and Allen-Bradley for marine and factory motor control centers.',
    keywords: [
      'industrial contactor supplier',
      'Schneider TeSys LC1D LC1F',
      'Siemens SIRIUS 3RT contactor',
      'thermal overload relay spares',
      'ABB AF contactor India',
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
  },
  'detectors': {
    name: 'Detectors & Proximity Sensors',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Industrial Detectors & Proximity Sensors | Sick, Omron, Pepperl+Fuchs',
    h1Heading: 'Proximity Detectors, Photoelectric & Ultrasonic Level Sensors',
    heroSummary:
      'Inductive, capacitive, photoelectric, magnetic, and rotary level detectors from Sick, Omron, Pepperl+Fuchs, ifm, Turck, Baumer, and UWT for machine positioning, conveyor automation, and bulk silo monitoring.',
    keywords: [
      'industrial proximity detector supplier',
      'Sick Omron photoelectric sensor',
      'Pepperl+Fuchs inductive switch',
      'UWT Rotonivo level detector',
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
  },
  'indicators': {
    name: 'Indicators & Digital Panel Meters',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Digital Panel Indicators & Alarm Annunciators | SELCO, Omron, Red Lion',
    h1Heading: 'Digital Process Indicators, RPM Displays & Alarm Annunciators',
    heroSummary:
      'Flush-mount panel indicators, multi-channel marine alarm annunciators (SELCO M1000, H3000), digital process displays, and bargraph indicators for engine rooms, switchboards, and industrial control panels.',
    keywords: [
      'digital panel indicator supplier',
      'SELCO M1000 H3000 annunciator',
      'marine alarm annunciator India',
      'Red Lion Omron panel display',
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
  },
  'meters': {
    name: 'Meters & Panel Instruments',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Power Meters, Ammeters & Panel Instruments | Schneider, DEIF, ABB',
    h1Heading: 'Digital Power Meters, Switchboard Meters & RPM Gauges',
    heroSummary:
      'Switchboard multifunctions meters, kW/kWh power analyzers, generator synchroscopes, ammeters, voltmeters, and marine RPM meters from Schneider PowerLogic, DEIF, Carlo Gavazzi, Crompton, and Yokogawa.',
    keywords: [
      'switchboard panel meter supplier',
      'DEIF XL96 marine RPM meter',
      'Schneider PowerLogic PM5000',
      'digital power analyzer marine switchboard',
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
  },
  'recorders': {
    name: 'Chart & Digital Data Recorders',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Paperless Data Loggers & Chart Recorders | Yokogawa, Eurotherm, Honeywell',
    h1Heading: 'Digital Data Recorders, Chart Recorders & Process Loggers',
    heroSummary:
      'Paperless videographic data recorders, multi-channel strip/circular chart recorders, and marine machinery temperature loggers from Yokogawa, Eurotherm, Honeywell, Endress+Hauser, and Chino.',
    keywords: [
      'Yokogawa paperless chart recorder',
      'Eurotherm Chessell recorder',
      'marine data logger spare',
      'Honeywell chart recorder India',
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
  },
  'scanners': {
    name: 'Scanners & Optical Readers',
    coreCategory: 'Industrial Automation',
    seoTitle: 'Industrial Barcode Scanners & Optical Readers | Cognex, Sick, Keyence',
    h1Heading: 'Fixed Industrial Scanners, Vision Readers & Optical Monitors',
    heroSummary:
      'Fixed-mount 1D/2D industrial barcode scanners, vision sensors, and marine temperature/signal scanning units from Cognex, Sick, Keyence, Datalogic, and Omron.',
    keywords: [
      'Cognex DataMan industrial scanner',
      'Sick barcode reader spare',
      'Keyence vision sensor India',
      'fixed mount industrial scanner',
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
  },
  'sensors': {
    name: 'Industrial Sensors & Pickups',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Industrial Sensors, Speed Pickups & Pressure Switches | Danfoss, Woodward',
    h1Heading: 'Industrial Sensors, MPU Speed Pickups & Marine Switches',
    heroSummary:
      'Magnetic pickup speed sensors (MPU), pressure/temperature switches (Danfoss KPI/KPS/KP/RT), encoders, and vibration pickups for diesel engines, gearboxes, pumps, and factory machinery.',
    keywords: [
      'marine speed pickup sensor MPU',
      'Danfoss KPI KPS pressure switch',
      'rotary encoder industrial spare',
      'marine vibration sensor Bhavnagar',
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
  },
  'transistors': {
    name: 'Power Transistors & IGBT Modules',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'IGBT Modules, Power Transistors & Thyristor Blocks | Infineon, Semikron',
    h1Heading: 'Power IGBT Modules, Thyristors & Semiconductor Blocks',
    heroSummary:
      'High-power IGBT inverter bricks, dual diode/thyristor modules, rectifier bridges, and power MOSFET blocks from Infineon (Eupec), Semikron, Mitsubishi, Fuji Electric, and IXYS for VFD, UPS, and thruster repairs.',
    keywords: [
      'IGBT module supplier India',
      'Semikron Infineon Mitsubishi IGBT',
      'Fuji Electric power transistor block',
      'VFD inverter IGBT repair spare',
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
  },
  'adapters': {
    name: 'Adapters & Interface Modules',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Fieldbus Adapters & Protocol Converters | Siemens, Anybus, Moxa',
    h1Heading: 'Fieldbus Adapters, Serial Gateways & Communication Modules',
    heroSummary:
      'Industrial and marine communication adapters, PROFIBUS/PROFINET repeaters (Siemens 6ES7972-0AA01-0XA0), Modbus-to-Ethernet gateways, CANbus isolators, and serial RS-232/RS-485 converters.',
    keywords: [
      'Siemens 6ES7 972-0AA01-0XA0 repeater',
      'Anybus Moxa protocol converter',
      'RS485 PROFIBUS CANbus adapter',
      'marine NMEA Modbus gateway',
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
  },
  'amplifiers': {
    name: 'Amplifiers & Signal Conditioners',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Signal Conditioners, Isolators & Proportional Amplifiers | Rexroth, P+F',
    h1Heading: 'Signal Amplifiers, Analog Isolators & Valve Driver Cards',
    heroSummary:
      'Industrial signal conditioners, galvanic 4-20mA isolators, load-cell amplifiers, intrinsically safe barriers, and electro-hydraulic proportional valve amplifier cards (Bosch Rexroth, Parker, Vickers, Pepperl+Fuchs).',
    keywords: [
      'signal conditioner isolator supplier',
      'Bosch Rexroth proportional amplifier',
      '4-20mA galvanic isolator India',
      'Pepperl+Fuchs Weidmuller signal converter',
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
  },
  'cables-connectors': {
    name: 'Cables & Heavy Duty Connectors',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Industrial Connectors & Automation Cables | Harting, Siemens, Fanuc',
    h1Heading: 'Heavy-Duty Industrial Connectors, Data Plugs & OEM Cables',
    heroSummary:
      'Harting Han heavy-duty multi-pin hoods/inserts, Siemens PROFIBUS/PROFINET connectors, shielded servo power & encoder cables, and MIL-spec circular marine plugs for panels and field instruments.',
    keywords: [
      'Harting Han industrial connector',
      'Siemens PROFIBUS DP connector',
      'servo motor encoder cable',
      'heavy duty multi pin marine plug',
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
  },
  'engine-room-controls': {
    name: 'Engine Room Controls & AMS',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Engine Room Controls & AMS Spares | Kongsberg, SELCO, Nabtesco',
    h1Heading: 'Engine Room Controls & Alarm Monitoring Systems (AMS)',
    heroSummary:
      'Marine engine control room (ECR) alarm annunciators, remote I/O nodes, generator load-sharing relays (SELCO T2000/T3000/M1000), bridge-to-engine propulsion telegraphs (NABCO/Nabtesco/Kongsberg), and Wartsila CCM modules.',
    keywords: [
      'marine engine room controls',
      'ship alarm monitoring system AMS',
      'NABCO Nabtesco propulsion spares',
      'SELCO reverse power alarm relay',
      'Kongsberg Wartsila marine spares',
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
    extraFaqs: [
      {
        question: 'Can you help cross-verify shipboard ECR PCB cards by nameplate photo?',
        answer: 'Yes. Send clear photos of the existing engine room control board or relay nameplate via our enquiry form and we will match available unit photos side by side.',
      },
    ],
  },
  'bridge-navigation': {
    name: 'Bridge Navigation & Telecom',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Bridge Navigation & Telecom Spares | Furuno, JRC, Sperry',
    h1Heading: 'Bridge Navigation Electronics & Marine Telecom Spares',
    heroSummary:
      'Vessel bridge navigation and communication spares including AIS/GPS receivers, gyrocompass repeaters, BNWAS watch alarms, autopilot control heads, VHF/GMDSS units, and junction boards from Furuno, JRC, Sperry Marine, and Tokimec.',
    keywords: [
      'marine bridge navigation spares',
      'Furuno JRC Sperry navigation parts',
      'ship gyrocompass repeater autopilot',
      'BNWAS GMDSS VHF marine spares India',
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
  },
  'marine-radar': {
    name: 'Marine Radar Systems & Scanners',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Radar Systems, Processors & Scanners | Furuno, JRC, Sperry',
    h1Heading: 'Marine Radar Displays, Transceivers & Scanner Spares',
    heroSummary:
      'X-Band and S-Band marine ARPA radar spares including radar processor units, transceiver PCBs, modulator cards, magnetrons, scanner turning units, and bridge radar monitors from Furuno, JRC, Kelvin Hughes, and Sperry Marine.',
    keywords: [
      'marine radar spares supplier',
      'Furuno FAR-2117 FAR-2817 spares',
      'Sperry VisionMaster radar parts',
      'JRC X-band S-band radar transceiver',
      'ship radar scanner motor magnetron',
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
  },
  'oil-mist-detectors': {
    name: 'Oil Mist Detectors (OMD)',
    coreCategory: 'Marine Automation',
    seoTitle: 'Oil Mist Detectors (OMD) | Graviner Mk5 Mk6, Schaller Visatron',
    h1Heading: 'Marine Oil Mist Detectors (OMD) & Crankcase Safety Spares',
    heroSummary:
      'Marine diesel engine crankcase oil mist detector (OMD) control panels, measuring heads, optical PCB assemblies, and sensors for Kidde Graviner Mark 4/5/6/7, Schaller Visatron VN115/VN215, Daihatsu MD-9, and SpecTec.',
    keywords: [
      'Oil Mist Detector OMD spares',
      'Graviner Mark 5 Mark 6 PCB 44728-130',
      'Schaller Visatron VN115 VN215',
      'Daihatsu MD-9 OMD',
      'marine crankcase oil mist detector India',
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
    extraFaqs: [
      {
        question: 'Are individual Graviner and Schaller OMD PCB boards available separately from complete detectors?',
        answer: 'Often yes. When stocked, we supply both complete OMD control units/measuring heads and individual replacement PCB assemblies — send your exact board or detector part number to check stock.',
      },
    ],
  },
  'transmitters': {
    name: 'Pressure & Level Transmitters',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Pressure & Level Transmitters | Rosemount, Danfoss MBS, Endress+Hauser',
    h1Heading: '4-20mA Pressure, Level & Differential Transmitters',
    heroSummary:
      'Industrial and marine 4-20mA / HART pressure, differential pressure, hydrostatic tank level, and radar gauging transmitters from Rosemount, Danfoss MBS, Endress+Hauser, Yokogawa EJA, and Saab TankRadar.',
    keywords: [
      'pressure transmitter supplier India',
      'Rosemount 3051 2088 transmitter',
      'Danfoss MBS 3000 5100 marine',
      'Endress+Hauser marine level sensor',
      'Yokogawa EJA pressure transmitter',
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
  },
  'heat-detectors': {
    name: 'Heat & Thermal Detectors',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Heat & Thermal Detectors | Consilium Salwico, Autronica, Apollo',
    h1Heading: 'Marine Heat Detectors & Engine Room Thermal Sensors',
    heroSummary:
      'Rate-of-rise, fixed-temperature, and intrinsically safe marine heat detectors and thermostat sensors from Consilium Salwico, Autronica, Tyco, Apollo, and Danfoss for ship engine rooms, galleys, and machinery spaces.',
    keywords: [
      'marine heat detector supplier',
      'Consilium Salwico heat detector',
      'Autronica marine thermal sensor',
      'ship engine room fire heat sensor',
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
  },
  'marine-fire-alarms': {
    name: 'Marine Fire Alarm Systems & Panels',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Fire Alarm Panels & Detectors | Consilium Salwico, Autronica',
    h1Heading: 'Marine Fire Alarm Panels, Loop Boards & Ship Smoke Detectors',
    heroSummary:
      'Addressable marine fire detection panels, loop controller cards, optical smoke detectors, flame detectors, manual call points, and repeater units from Consilium Salwico, Autronica, Tyco/Thorn, and Nittan.',
    keywords: [
      'Consilium Salwico fire alarm spares',
      'marine fire alarm panel controller',
      'Autronica ship smoke detector',
      'Tyco Minerva marine fire module',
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
  },
  'control-valves': {
    name: 'Control Valves & Hydraulic Actuators',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Control Valves, Positioners & Actuators | Fisher, Samson, Danfoss',
    h1Heading: 'Industrial & Marine Control Valves, Positioners & Actuators',
    heroSummary:
      'Pneumatic, motorized, and electro-hydraulic control valves, digital smart valve positioners (Fisher DVC, Siemens SIPART, Samson), and marine steering/throttle actuators for ship machinery and process plants.',
    keywords: [
      'industrial control valve actuator',
      'Fisher DVC Siemens SIPART positioner',
      'marine pneumatic electric control valve',
      'Samson Pleiger hydraulic actuator spares',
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
  },
  'solenoid-valves': {
    name: 'Marine Solenoid Valves',
    coreCategory: 'Marine & Industrial Automation',
    seoTitle: 'Marine & Industrial Solenoid Valves | Danfoss, ASCO, Burkert, Parker',
    h1Heading: 'High-Pressure Marine & Industrial Solenoid Valves',
    heroSummary:
      'Brass and stainless steel 2/2, 3/2, and 5/2 directional solenoid valves from Danfoss EV220B/EV210B, ASCO Numatics, Burkert, Parker, Festo, and SMC for marine fuel, starting air, water, and pneumatic automation.',
    keywords: [
      'marine solenoid valve supplier',
      'Danfoss EV220B EV210B valve',
      'ASCO Burkert solenoid valve India',
      'high pressure starting air solenoid',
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
  },
  'marine-joysticks': {
    name: 'Marine Joysticks & Deck Controllers',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Joysticks, Azimuth & Crane Levers | Lilaas, Jastram, Kongsberg',
    h1Heading: 'Marine Propulsion Levers, DP Joysticks & Deck Crane Controllers',
    heroSummary:
      'Bridge wing control levers, thruster joysticks, dynamic positioning (DP) hand controllers, and shipboard crane potentiometer levers from Lilaas (LIFI / LG Series), Kongsberg, Ulstein, and Rolls-Royce.',
    keywords: [
      'Lilaas LIFI 180 control lever',
      'marine DP joystick controller',
      'ship bridge propulsion telegraph lever',
      'thruster azimuth joystick spares',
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
  },
  'marine-coils': {
    name: 'Marine Solenoid Coils & Ignition Units',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Solenoid Coils & Boiler Ignition Transformers | Danfoss, ASCO',
    h1Heading: 'Marine Solenoid Coils, Explosion-Proof Coils & Burner Igniters',
    heroSummary:
      'Replacement DIN and flying-lead solenoid valve coils (Danfoss BB/BE/BG/BN, ASCO, Parker), Ex explosion-proof encapsulated coils, and auxiliary marine boiler high-voltage ignition transformers (Danfoss EBI, Brahma, Satronic).',
    keywords: [
      'Danfoss solenoid coil BB BE marine',
      'explosion proof Ex solenoid coil',
      'marine boiler ignition transformer',
      'Danfoss EBI Brahma igniter spare',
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
  },
  'marine-thermometers': {
    name: 'Exhaust Thermometers & Sensors',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Exhaust Thermometers & Pt100 Sensors | Sika, Autronica, Jumo',
    h1Heading: 'Marine Exhaust Pyrometers, Pt100 Probes & Dial Thermometers',
    heroSummary:
      'Marine diesel engine exhaust gas thermocouples (Type K), duplex Pt100 RTD temperature sensors, vibration-resistant Sika nitrogen/mercury-free dial thermometers, and main bearing temperature probes.',
    keywords: [
      'marine exhaust temperature sensor Pt100',
      'Sika dial thermometer marine diesel',
      'ship engine thermocouple Type K',
      'Autronica bearing temperature sensor',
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
  },
  'marine-transistors': {
    name: 'Marine Transistors & Electronic Modules',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Power Electronics, AVRs & Thyristor Modules | Stamford, Leroy-Somer',
    h1Heading: 'Marine Generator AVRs, Power Electronics & Transistor Modules',
    heroSummary:
      'Marine alternator automatic voltage regulators (AVRs), static exciter modules, battery charger regulator cards, thruster drive IGBT bricks, and marine power semiconductor assemblies (Stamford, Leroy-Somer, Basler, ABB).',
    keywords: [
      'marine generator AVR supplier',
      'Stamford SX440 MX321 Leroy-Somer AVR',
      'marine thruster thyristor IGBT spare',
      'ship alternator voltage regulator India',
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
  },
  'flame-scanners': {
    name: 'Flame & Boiler Burner Scanners',
    coreCategory: 'Marine Automation',
    seoTitle: 'Marine Boiler Flame Scanners & Burner Controls | Aalborg, Saacke, Honeywell',
    h1Heading: 'Marine Auxiliary Boiler Flame Scanners & Burner Safeguards',
    heroSummary:
      'UV/IR flame scanner eyes, photocells, and burner sequence safeguard controllers for marine auxiliary boilers and inert gas systems from Aalborg, Saacke, Honeywell, Siemens (Landis & Staefa), Fireye, and Brahma.',
    keywords: [
      'marine boiler flame scanner supplier',
      'Aalborg Saacke burner control spare',
      'Honeywell Fireye UV flame detector',
      'Siemens Landis LFE LFL LAL burner relay',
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
  },
  'governors': {
    name: 'Governors & Marine Speed Actuators',
    coreCategory: 'Marine Automation',
    seoTitle: 'Woodward Governors, DEIF, ComAp & Engine Speed Controllers',
    h1Heading: 'Electronic Governors, Genset PMS Controllers & Speed Actuators',
    heroSummary:
      'Marine and power-plant engine speed governors, digital load-sharing controllers, and power management units from Woodward (2301D, 505/505E, easYgen, EGCP-2/3, UG-8), DEIF (PPU-3, AGC-4, PPM-3, GPC-3), and ComAp (InteliGen / InteliSys).',
    keywords: [
      'Woodward governor 2301D 505E easYgen',
      'DEIF PPU-3 AGC-4 PPM-3 GPC-3',
      'ComAp InteliGen InteliSys marine',
      'marine engine speed governor actuator India',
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
    extraFaqs: [
      {
        question: 'Why must Woodward governors match the exact 4+3 digit part number?',
        answer: 'Woodward variants under the same series name (such as 505 LVDC 8200-1300 vs 505E HV 9907-165, or EGCP-2 8406-120 vs 8406-121) have different power supplies, I/O counts, and hazardous-area ratings.',
      },
    ],
  },
};

export function getCategorySeoProfile(
  categoryObj?: { name?: string; slug?: string; coreCategory?: string; description?: string } | null,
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

  const seoTitle = profile?.seoTitle || buildCategoryTitle(name, topBrands);
  const metaDescription =
    profile?.metaDescription || buildMetaDescription(name, topBrands, popularSeries, coreCategory);
  const h1Heading = profile?.h1Heading || name;
  const heroSummary =
    profile?.heroSummary ||
    String(categoryObj?.description || '').trim() ||
    `Browse ${name.toLowerCase()} stocked and supplied by Tawwakal Marine & Automation from Bhavnagar near Alang, India. Share the exact manufacturer part number to check stock, real unit photos, and pricing.`;

  const keywords = Array.from(
    new Set([
      ...(profile?.keywords || []),
      name,
      `${name} supplier India`,
      `${name} spare parts`,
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
    `Tawwakal Marine & Automation supplies ${shortScope} from our stock hub in Bhavnagar near Alang, Gujarat, India. Engineers and vessel superintendents use our ${name.toLowerCase()} range to replace failed or discontinued OEM hardware without expensive cabinet rewiring or long factory lead times.`,
    `Before ordering any ${name.toLowerCase()} component, confirm the ${checkHint}. Every item clearly states its supplied condition (New / Unused, Refurbished & Tested, or Used / Tested) along with a standard 29-day warranty and worldwide air delivery via DHL, FedEx, or nominated freight forwarders.`,
  ];

  const faqs: CategoryFaqItem[] = [
    ...(profile?.extraFaqs || []),
    {
      question: `How do I check stock and price for ${name}?`,
      answer: `Click Ask for Price on any item (or use Send Enquiry) with the exact manufacturer part number, quantity, and delivery city/port. Our Bhavnagar team confirms current stock, price, and shipping options.`,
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
