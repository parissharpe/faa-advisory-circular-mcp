export type SubjectArea =
  | "safety"
  | "arff"
  | "equipment"
  | "fueling"
  | "design"
  | "pavement"
  | "markings"
  | "lighting"
  | "terminals"
  | "construction"
  | "maintenance"
  | "heliports"
  | "wildlife"
  | "winter_ops"
  | "sms";

export type Applicability = "part139" | "general_aviation";

export interface AdvisoryCircular {
  number: string;
  number_base: string;
  title: string;
  subject_area: SubjectArea;
  applicability: Applicability[];
  status: "current" | "cancelled" | "superseded";
  superseded_by?: string;
  supersedes?: string[];
  issue_date: string;
  summary: string;
  what_it_adds: string;
  regulatory_ref?: string;
  faa_url: string;
  pdf_url?: string;
  related_acs?: string[];
  keywords: string[];
}

function acUrl(number: string): string {
  const slug = number.replace(/\//g, "-");
  return `https://www.faa.gov/airports/resources/advisory_circulars/index.cfm/go/document.information/documentNumber/${slug}`;
}

function pdfUrl(number: string): string {
  const slug = number.replace("/", "_").replace("/", "_");
  return `https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_${slug}.pdf`;
}

export const CIRCULARS: AdvisoryCircular[] = [
  // ─── SAFETY (150/5200) ───────────────────────────────────────────────────
  {
    number: "150/5200-28F",
    number_base: "150/5200-28",
    title: "Notices to Airmen (NOTAMs) for Airport Operators",
    subject_area: "safety",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5200-28E"],
    issue_date: "2015-09-30",
    summary:
      "Provides guidance to airport operators on the content, format, timing, and distribution of NOTAMs. Covers when NOTAMs must be issued for airport conditions that affect safety of aircraft operations, including construction, closures, lighting outages, and surface conditions.",
    what_it_adds:
      "Clarifies NOTAM responsibilities for Part 139 certificated airports and public-use GA airports. Introduces guidance on D-NOTAMs vs. FDC NOTAMs, outlines required content fields, and specifies that operators should notify the nearest Flight Service Station (FSS) or NOTAM office. Emphasizes timely issuance before the unsafe condition arises.",
    regulatory_ref: "14 CFR Part 139.339",
    faa_url: acUrl("150/5200-28F"),
    pdf_url: pdfUrl("150/5200-28F"),
    keywords: ["notam", "notices to airmen", "closure", "construction", "lighting outage", "surface conditions", "fss"],
    related_acs: ["150/5370-2G"],
  },
  {
    number: "150/5200-30D",
    number_base: "150/5200-30",
    title: "Airport Winter Safety and Operations",
    subject_area: "winter_ops",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5200-30C"],
    issue_date: "2016-08-26",
    summary:
      "Provides guidance for managing winter operations at airports, including snow and ice removal, surface condition reporting, and the use of deicing and anti-icing chemicals. Establishes the framework for an Airport Snow and Ice Control Plan (ASICP).",
    what_it_adds:
      "Introduces the Runway Condition Assessment Matrix (RCAM) and MU values. Requires development of an Airport Snow and Ice Control Plan coordinated with the ATC facility. Details equipment requirements, staffing, chemical application rates, and the SNOWTAM/runway condition code reporting system. Addresses priority order for clearing runways, taxiways, and ramps.",
    regulatory_ref: "14 CFR Part 139.313",
    faa_url: acUrl("150/5200-30D"),
    pdf_url: pdfUrl("150/5200-30D"),
    keywords: ["snow", "ice", "winter operations", "deicing", "anti-icing", "rcam", "mu values", "snowtam", "runway condition", "asicp"],
    related_acs: ["150/5220-18A"],
  },
  {
    number: "150/5200-31C",
    number_base: "150/5200-31",
    title: "Airport Emergency Plan",
    subject_area: "safety",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5200-31B"],
    issue_date: "2009-07-01",
    summary:
      "Provides guidance to Part 139-certificated airport operators for developing, maintaining, and exercising an Airport Emergency Plan (AEP). The AEP must address a full range of emergencies that could occur at or near the airport.",
    what_it_adds:
      "Specifies minimum content requirements for the AEP, including: aircraft emergencies (accident/incident), bomb threats, sabotage, hijacking, natural disasters, hazmat incidents, and structural fires. Requires coordination with local emergency services (fire, police, EMS). Mandates a full-scale exercise at least once every three years, a tabletop exercise in intervening years, and an annual review of the AEP. Includes checklist templates and example ESF annexes.",
    regulatory_ref: "14 CFR Part 139.325",
    faa_url: acUrl("150/5200-31C"),
    pdf_url: pdfUrl("150/5200-31C"),
    keywords: ["emergency plan", "aep", "airport emergency", "bomb threat", "hazmat", "exercise", "drill", "tabletop"],
    related_acs: ["150/5210-6D", "150/5210-13C"],
  },
  {
    number: "150/5200-33C",
    number_base: "150/5200-33",
    title: "Hazardous Wildlife Attractants On or Near Airports",
    subject_area: "wildlife",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5200-33B"],
    issue_date: "2020-08-28",
    summary:
      "Provides guidance to airport operators on reducing the attractiveness of airports and their immediate surroundings to hazardous wildlife. Covers land-use practices, food sources, standing water, vegetation, and waste management that attract birds and other animals that pose a strike hazard.",
    what_it_adds:
      "Defines the separating distances from airports for wetlands, water retention areas, and other attractants. Requires airports to consult with USDA Wildlife Services when a hazardous wildlife issue is identified. Establishes the Wildlife Hazard Management Plan (WHMP) requirement for Part 139 airports that experience a strike triggering a wildlife hazard assessment. Addresses specific attractants including landfills, wastewater treatment facilities, agricultural fields, and open-water areas within the Airport Operations Area (AOA) and 5-mile radius.",
    regulatory_ref: "14 CFR Part 139.337",
    faa_url: acUrl("150/5200-33C"),
    pdf_url: pdfUrl("150/5200-33C"),
    keywords: ["wildlife", "bird strike", "wildlife hazard", "whmp", "wildlife hazard management plan", "usda", "wetlands", "landfill", "attractants"],
    related_acs: ["150/5200-34C"],
  },
  {
    number: "150/5200-34C",
    number_base: "150/5200-34",
    title: "Construction or Establishment of Landfills Near Public Airports",
    subject_area: "wildlife",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5200-34B"],
    issue_date: "2020-10-16",
    summary:
      "Provides guidance on the FAA's policy regarding construction or establishment of landfills near public-use airports. Addresses the wildlife hazard that landfills create for aviation safety, particularly bird strikes.",
    what_it_adds:
      "Specifies that FAA will object to landfills within 5,000 feet of any runway used by turbine-powered aircraft, and within 10,000 feet of any runway used or planned to be used by turbine-powered aircraft at airports serving air carrier operations. Describes the FAA notification and review process. Provides guidance to airport operators on how to comment on proposed nearby landfills through the local planning/zoning process.",
    regulatory_ref: "49 U.S.C. § 44718",
    faa_url: acUrl("150/5200-34C"),
    pdf_url: pdfUrl("150/5200-34C"),
    keywords: ["landfill", "wildlife", "bird strike", "solid waste", "zoning", "compatible land use"],
    related_acs: ["150/5200-33C"],
  },
  {
    number: "150/5200-37A",
    number_base: "150/5200-37",
    title: "Introduction to Safety Management Systems (SMS) for Airport Operators",
    subject_area: "sms",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5200-37"],
    issue_date: "2021-01-13",
    summary:
      "Introduces the Safety Management System (SMS) framework for airport operators. An SMS is a systematic, explicit, and comprehensive process for managing safety risks, integrating safety management into all aspects of airport operations.",
    what_it_adds:
      "Describes the four SMS components: Safety Policy, Safety Risk Management (SRM), Safety Assurance (SA), and Safety Promotion. Explains how to implement a hazard identification system, conduct risk assessments, and establish safety performance indicators (SPIs). Provides templates for safety case documentation. The AC reflects that SMS is now required at Part 139 certificated airports serving air carrier aircraft under 14 CFR Part 139.403. Appendices include a gap analysis tool and sample SMS manual outline.",
    regulatory_ref: "14 CFR Part 139, Subpart E; 14 CFR Part 5",
    faa_url: acUrl("150/5200-37A"),
    pdf_url: pdfUrl("150/5200-37A"),
    keywords: ["sms", "safety management system", "hazard", "risk management", "safety assurance", "safety policy", "srm", "safety promotion"],
  },

  // ─── ARFF (150/5210) ─────────────────────────────────────────────────────
  {
    number: "150/5210-6D",
    number_base: "150/5210-6",
    title: "Aircraft Rescue and Fire Fighting (ARFF) Communications",
    subject_area: "arff",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5210-6C"],
    issue_date: "2003-07-29",
    summary:
      "Provides guidance on communications systems and procedures for Aircraft Rescue and Fire Fighting (ARFF) operations at Part 139 airports, including communications between ARFF vehicles, the Airport Traffic Control Tower (ATCT), the Airport Communications Center, and mutual aid agencies.",
    what_it_adds:
      "Specifies minimum radio frequency requirements, interoperability with ATC, and the Airport Emergency Communications Center (ECC) concept. Addresses command and control communications during an aircraft emergency. Recommends use of dedicated ARFF frequencies and vehicle-mounted radio systems. Describes requirements for communications during mass casualty incidents and coordination with off-airport emergency services.",
    regulatory_ref: "14 CFR Part 139.319",
    faa_url: acUrl("150/5210-6D"),
    pdf_url: pdfUrl("150/5210-6D"),
    keywords: ["arff", "communications", "radio", "fire fighting", "atct", "emergency communications", "interoperability"],
    related_acs: ["150/5200-31C", "150/5210-13C"],
  },
  {
    number: "150/5210-13C",
    number_base: "150/5210-13",
    title: "Water Rescue Plans, Facilities, and Equipment for Airport Operators",
    subject_area: "arff",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5210-13B"],
    issue_date: "2012-09-28",
    summary:
      "Provides guidance to Part 139-certificated airport operators that serve air carriers over water on developing water rescue plans and obtaining or contracting for adequate water rescue equipment and facilities.",
    what_it_adds:
      "Applicable to airports that have land or takeoff flight paths over open water, where a downed aircraft would require water rescue. Covers plan development, coordination with Coast Guard and other maritime rescue agencies, required equipment (boats, personal flotation devices, rescue swimmers), training requirements, and response time standards. Includes guidance for airports where flight paths cross rivers, lakes, bays, or coastal waters.",
    regulatory_ref: "14 CFR Part 139.319(k)",
    faa_url: acUrl("150/5210-13C"),
    pdf_url: pdfUrl("150/5210-13C"),
    keywords: ["water rescue", "overwater operations", "arff", "coast guard", "maritime rescue", "ditching"],
    related_acs: ["150/5200-31C", "150/5210-6D"],
  },
  {
    number: "150/5210-14B",
    number_base: "150/5210-14",
    title: "Aircraft Rescue and Fire Fighting (ARFF) Personnel Protective Clothing",
    subject_area: "arff",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5210-14A"],
    issue_date: "2017-09-12",
    summary:
      "Provides guidance on selection, maintenance, and use of personal protective clothing (PPC) and self-contained breathing apparatus (SCBA) for ARFF personnel at Part 139-certificated airports.",
    what_it_adds:
      "References NFPA 1971 standards for structural firefighting protective ensembles and NFPA 1976 for proximity suits. Specifies that ARFF personnel must be equipped with both types of gear. Details SCBA requirements including cylinder duration and fit testing. Addresses storage, inspection, and decontamination of PPC. Introduces guidance on thermal imaging cameras (TICs) as supplemental gear.",
    regulatory_ref: "14 CFR Part 139.319(h)",
    faa_url: acUrl("150/5210-14B"),
    pdf_url: pdfUrl("150/5210-14B"),
    keywords: ["arff", "protective clothing", "ppc", "scba", "proximity suit", "nfpa", "self-contained breathing apparatus", "ppe"],
    related_acs: ["150/5210-17B"],
  },
  {
    number: "150/5210-17C",
    number_base: "150/5210-17",
    title: "Programs for Training of Aircraft Rescue and Firefighting Personnel",
    subject_area: "arff",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5210-17B"],
    issue_date: "2020-07-13",
    summary:
      "Establishes training program standards for ARFF personnel at Part 139-certificated airports. Covers initial qualification training, annual recurrent training, and live-fire training frequency requirements.",
    what_it_adds:
      "Specifies initial ARFF qualification training topics including aircraft familiarization, extinguishing agent use, vehicle operation, rescue techniques, and incident command. Requires annual live-fire training. Introduces currency requirements and documentation/recordkeeping expectations. Provides curriculum guidance and lists FAA Academy training resources. Addresses recurrent training intervals and the use of simulation vs. actual fire training.",
    regulatory_ref: "14 CFR Part 139.319(i)",
    faa_url: acUrl("150/5210-17C"),
    pdf_url: pdfUrl("150/5210-17C"),
    keywords: ["arff", "training", "live fire", "recurrent training", "arff certification", "firefighting training"],
    related_acs: ["150/5210-14B", "150/5210-18A", "150/5220-17B"],
  },
  {
    number: "150/5210-18A",
    number_base: "150/5210-18",
    title: "Systems for Interactive Training of Airport Personnel",
    subject_area: "arff",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5210-18"],
    issue_date: "2014-10-01",
    summary:
      "Provides guidance on computer-based and simulation-based training systems for airport operations and ARFF personnel, describing how interactive training systems can supplement but not fully replace live training.",
    what_it_adds:
      "Defines acceptable interactive training system (ITS) types including computer-based training (CBT), full-mission simulators, and partial-task trainers. Specifies that ITS can satisfy certain recurrent training requirements for ARFF operations, airport operations vehicles, and hazmat awareness. Outlines validation requirements for training systems and documentation procedures. Clarifies that live-fire training cannot be replaced by simulation.",
    regulatory_ref: "14 CFR Part 139.319",
    faa_url: acUrl("150/5210-18A"),
    pdf_url: pdfUrl("150/5210-18A"),
    keywords: ["training", "simulation", "cbt", "interactive training", "arff training", "airport operations training"],
    related_acs: ["150/5210-17C"],
  },
  {
    number: "150/5210-19B",
    number_base: "150/5210-19",
    title: "Driver's Enhanced Vision System (DEVS)",
    subject_area: "arff",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5210-19A"],
    issue_date: "2014-10-01",
    summary:
      "Provides guidance on the use of Driver's Enhanced Vision Systems (DEVS) on ARFF vehicles to improve situational awareness and response capability in low-visibility conditions such as fog, smoke, and darkness.",
    what_it_adds:
      "Describes DEVS technologies including thermal/infrared cameras, forward-looking infrared (FLIR) systems, and radar-based systems. Provides guidance on display placement in the vehicle cab, performance criteria, and use limitations. States that DEVS may be installed on ARFF vehicles per AC 150/5220-10 guidance but does not reduce staffing requirements. Covers maintenance and periodic testing intervals.",
    regulatory_ref: "14 CFR Part 139.319",
    faa_url: acUrl("150/5210-19B"),
    pdf_url: pdfUrl("150/5210-19B"),
    keywords: ["devs", "driver enhanced vision", "flir", "thermal imaging", "arff vehicle", "low visibility", "fog"],
    related_acs: ["150/5220-10E"],
  },

  // ─── EQUIPMENT (150/5220) ─────────────────────────────────────────────────
  {
    number: "150/5220-10E",
    number_base: "150/5220-10",
    title: "Guide Specification for Aircraft Rescue and Firefighting Vehicles",
    subject_area: "equipment",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5220-10D"],
    issue_date: "2014-10-01",
    summary:
      "Provides guide specifications for the procurement of Aircraft Rescue and Firefighting (ARFF) vehicles, including minimum performance standards for water/foam capacity, discharge rates, vehicle speed and range, and agent delivery systems.",
    what_it_adds:
      "Specifies minimum requirements for ARFF index-based vehicle configurations (Index A through E). Details water tank capacities (e.g., Index B: 500 gallons minimum), AFFF (aqueous film-forming foam) percentages, dry chemical/halogenated agent alternatives, and complementary agent systems. Addresses vehicle speed requirements (response time to runway end within 3 minutes), turret characteristics, and vehicle dimensions compatible with airport geometry. Includes guide specification language for procurement solicitations.",
    regulatory_ref: "14 CFR Part 139.319(b)(c)",
    faa_url: acUrl("150/5220-10E"),
    pdf_url: pdfUrl("150/5220-10E"),
    keywords: ["arff vehicle", "fire truck", "foam tender", "arff index", "afff", "dry chemical", "turret", "vehicle specification"],
    related_acs: ["150/5210-19B", "150/5220-17B"],
  },
  {
    number: "150/5220-17B",
    number_base: "150/5220-17",
    title: "Design Standards for an Aircraft Rescue and Firefighting Training Facility",
    subject_area: "equipment",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5220-17A"],
    issue_date: "2010-10-05",
    summary:
      "Provides design standards and guidance for the construction of on-airport Aircraft Rescue and Firefighting (ARFF) training facilities, including fire training pits, mock aircraft structures, and associated infrastructure.",
    what_it_adds:
      "Describes acceptable aircraft mock-up types (fuselage simulators, engine simulators), gas/propane fire pit design, foam discharge infrastructure, environmental controls (run-off capture, vapor recovery), and facility layout considerations. Addresses safety zones around training fires, wind direction considerations, and FAA environmental compliance requirements. Useful for airports planning capital improvements for ARFF training capability.",
    regulatory_ref: "14 CFR Part 139.319(i)",
    faa_url: acUrl("150/5220-17B"),
    pdf_url: pdfUrl("150/5220-17B"),
    keywords: ["arff training facility", "fire pit", "aircraft mock-up", "training facility design", "fire simulator"],
    related_acs: ["150/5210-17C"],
  },
  {
    number: "150/5220-21C",
    number_base: "150/5220-21",
    title: "Aircraft Boarding Equipment",
    subject_area: "equipment",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5220-21B"],
    issue_date: "2012-09-07",
    summary:
      "Provides guidance on the design, acquisition, installation, and maintenance of aircraft boarding equipment including passenger boarding bridges (jetways/loadbridges), airstairs, and mobile lounges used at commercial service airports.",
    what_it_adds:
      "Covers aircraft compatibility, structural load requirements, cab range of motion, utility connections (preconditioned air, ground power units), weather protection, and ADA accessibility requirements. Addresses maintenance inspection intervals, operator certification, and emergency release procedures. Includes guidance on retrofit of existing gate installations.",
    regulatory_ref: "14 CFR Part 139",
    faa_url: acUrl("150/5220-21C"),
    pdf_url: pdfUrl("150/5220-21C"),
    keywords: ["boarding bridge", "jetway", "loadbridge", "airstairs", "mobile lounge", "gate equipment", "pca", "gpu"],
    related_acs: ["150/5360-9"],
  },
  {
    number: "150/5220-24",
    number_base: "150/5220-24",
    title: "Foreign Object Debris (FOD) Detection Equipment",
    subject_area: "equipment",
    applicability: ["part139", "general_aviation"],
    status: "current",
    issue_date: "2009-10-14",
    summary:
      "Provides guidance on the evaluation, selection, and use of automated Foreign Object Debris (FOD) detection systems for runways and taxiways. FOD poses a significant hazard to aircraft engines, tires, and landing gear.",
    what_it_adds:
      "Describes FOD detection technology types including radar-based systems, optical/video systems, and active millimeter-wave systems. Addresses detection range, false alarm rates, integration with airport operations, and notification procedures. Recommends FOD detection as a supplement to (not replacement for) scheduled FOD walks. Includes evaluation criteria for system procurement.",
    faa_url: acUrl("150/5220-24"),
    pdf_url: pdfUrl("150/5220-24"),
    keywords: ["fod", "foreign object debris", "runway inspection", "fod detection", "runway safety"],
    related_acs: ["150/5200-28F"],
  },

  // ─── FUELING (150/5230) ──────────────────────────────────────────────────
  {
    number: "150/5230-4C",
    number_base: "150/5230-4",
    title: "Aircraft Fuel Storage, Handling, Training, and Dispensing on Airports",
    subject_area: "fueling",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5230-4B"],
    issue_date: "2012-10-31",
    summary:
      "Provides guidance to airport operators and fixed base operators (FBOs) on safe practices for aircraft fuel storage, handling, training of fueling personnel, and fuel dispensing procedures. Addresses both Jet-A and Avgas fueling operations.",
    what_it_adds:
      "Specifies fuel quality control procedures including sampling, testing, and records. Covers bonding and grounding requirements during fueling. Addresses fuel farm design and secondary containment. Requires periodic inspections of fueling equipment and annual or biennial proficiency testing for fueling personnel. Addresses the use of additives, filter/water separator maintenance, and contamination response. References NFPA 407 and industry standards (ATA 103, API).",
    regulatory_ref: "14 CFR Part 139.321",
    faa_url: acUrl("150/5230-4C"),
    pdf_url: pdfUrl("150/5230-4C"),
    keywords: ["fueling", "fuel storage", "jet-a", "avgas", "fuel quality", "bonding", "grounding", "fbo", "fuel farm", "secondary containment"],
    related_acs: ["150/5200-33C"],
  },

  // ─── DESIGN (150/5300) ──────────────────────────────────────────────────
  {
    number: "150/5300-13B",
    number_base: "150/5300-13",
    title: "Airport Design",
    subject_area: "design",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5300-13A"],
    issue_date: "2022-06-29",
    summary:
      "The primary FAA standard for physical design of airports. Provides standards for runway and taxiway geometry, separation distances, runway safety areas (RSA), object-free areas (OFA), obstacle-free zones (OFZ), and runway protection zones (RPZ) for all airport reference code (ARC) categories.",
    what_it_adds:
      "Defines Airport Reference Codes (A-I through E-VI) based on aircraft approach speed and wingspan. Specifies dimensional standards for: runways, taxiways, taxiway safety areas, threshold siting surfaces, clearway/stopway definitions. Addresses RSA dimensions and grading requirements, Engineered Materials Arresting System (EMAS) criteria. Revised B edition updates standards for displaced thresholds, low-visibility operations, and parallel runway spacing. Essential reference for any capital improvement project.",
    regulatory_ref: "14 CFR Part 77; FAA Order 5100.38",
    faa_url: acUrl("150/5300-13B"),
    pdf_url: pdfUrl("150/5300-13B"),
    keywords: ["airport design", "runway design", "taxiway design", "arc", "airport reference code", "rsa", "runway safety area", "ofa", "rpz", "runway protection zone", "emas"],
    related_acs: ["150/5325-4B", "150/5320-6G", "150/5340-1M"],
  },
  {
    number: "150/5325-4B",
    number_base: "150/5325-4",
    title: "Runway Length Requirements for Airport Design",
    subject_area: "design",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5325-4A"],
    issue_date: "2005-07-01",
    summary:
      "Provides guidance on determining the appropriate runway length for an airport based on the critical aircraft, elevation, temperature, and pavement gradient. Includes aircraft performance data and runway length analysis methodology.",
    what_it_adds:
      "Contains aircraft performance tables for over 200 aircraft types used in fleet planning. Describes the methodology for selecting the critical aircraft for runway length design. Addresses the effect of altitude and mean maximum temperature on runway length requirements. Provides guidance for calculating required effective runway length for balanced field condition. Essential for planning runway extensions or new runway projects.",
    faa_url: acUrl("150/5325-4B"),
    pdf_url: pdfUrl("150/5325-4B"),
    keywords: ["runway length", "aircraft performance", "critical aircraft", "elevation", "temperature", "balanced field length", "runway design"],
    related_acs: ["150/5300-13B"],
  },

  // ─── PAVEMENT (150/5320, 150/5335) ──────────────────────────────────────
  {
    number: "150/5320-6G",
    number_base: "150/5320-6",
    title: "Airport Pavement Design and Evaluation",
    subject_area: "pavement",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5320-6F"],
    issue_date: "2021-09-30",
    summary:
      "The primary FAA document for the structural design and evaluation of airport pavements (flexible/asphalt and rigid/concrete). Provides design methodologies for new construction, overlays, and pavement evaluation for all aircraft weight categories.",
    what_it_adds:
      "Introduces the FAA Rigid and Flexible Iterative Elastic Layered Design (FAARFIELD) software as the official design tool. Specifies subgrade evaluation procedures, material specifications, and layer thickness requirements for different aircraft gross weights and gear configurations. Addresses pavement evaluation via Pavement Condition Index (PCI), deflection testing, and NDT methods. Covers design for wide-body aircraft including B-777, B-747-8, and A380. G revision updates aggregate requirements and introduces FAARFIELD 2.x compatibility.",
    faa_url: acUrl("150/5320-6G"),
    pdf_url: pdfUrl("150/5320-6G"),
    keywords: ["pavement design", "faarfield", "pci", "pavement evaluation", "asphalt", "concrete", "overlay", "subgrade", "flexible pavement", "rigid pavement"],
    related_acs: ["150/5335-5C", "150/5380-6C", "150/5370-10H"],
  },
  {
    number: "150/5335-5C",
    number_base: "150/5335-5",
    title: "Standardized Method of Reporting Airport Pavement Strength – PCN",
    subject_area: "pavement",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5335-5B"],
    issue_date: "2014-09-30",
    summary:
      "Provides the standardized method for reporting airport pavement strength using the Pavement Classification Number (PCN) system, which is the ICAO-standard method for communicating pavement bearing capacity to aircraft operators.",
    what_it_adds:
      "Describes how to calculate PCN from FAARFIELD analysis or empirical data. Explains the five PCN components: pavement type (R/F), subgrade category (A/B/C/D), tire pressure limit (W/X/Y/Z), evaluation method (T/U), and PCN number. Addresses the relationship between PCN and ACN (Aircraft Classification Number) for overload analysis. Covers how to publish PCN on AIPs (Airport/Facility Directory) and NOTAMs.",
    faa_url: acUrl("150/5335-5C"),
    pdf_url: pdfUrl("150/5335-5C"),
    keywords: ["pcn", "pavement classification number", "acn", "pavement strength", "load bearing", "overweight aircraft"],
    related_acs: ["150/5320-6G"],
  },

  // ─── MARKINGS (150/5340) ────────────────────────────────────────────────
  {
    number: "150/5340-1M",
    number_base: "150/5340-1",
    title: "Standards for Airport Markings",
    subject_area: "markings",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5340-1L"],
    issue_date: "2020-10-26",
    summary:
      "The primary FAA standard for all airport pavement markings, including runway markings, taxiway markings, apron/ramp markings, and holding position markings. Specifies colors, dimensions, placement, and retroreflectivity requirements.",
    what_it_adds:
      "Covers: runway designation numbers and centerline, threshold markings, aiming point, touchdown zone markings, side stripes, displaced threshold markings, closed runway markings. Taxiway centerline markings, edge markings, surface painted holding position signs, enhanced taxiway centerline markings, taxiway/runway intersection markings. Geographic Position Markings (GPM). M revision clarifies retroreflectivity minimums, updates runway status light holding position marking dimensions, and adds guidance on VOA (Vehicle Operations Area) markings.",
    regulatory_ref: "14 CFR Part 139.311",
    faa_url: acUrl("150/5340-1M"),
    pdf_url: pdfUrl("150/5340-1M"),
    keywords: ["runway markings", "taxiway markings", "holding position", "threshold markings", "centerline", "pavement markings", "retroreflectivity", "gpm"],
    related_acs: ["150/5340-18G", "150/5340-30J"],
  },
  {
    number: "150/5340-18G",
    number_base: "150/5340-18",
    title: "Standards for Airport Sign Systems",
    subject_area: "markings",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5340-18F"],
    issue_date: "2020-12-07",
    summary:
      "Establishes FAA standards for airport signage systems, including mandatory instruction signs, location signs, direction signs, destination signs, information signs, and runway distance remaining signs. Specifies mounting, illumination, and placement requirements.",
    what_it_adds:
      "Defines sign categories: Mandatory (red/white — never cross without clearance), Location (black/yellow), Direction (yellow/black), Destination (yellow/black with arrow). Specifies sign dimensions based on airport ARC. Covers Low Visibility Operations (LVO) sign enhancements. Addresses sign placement distances from taxiway centerlines and runways. Details illumination requirements (internal vs. retroreflective external). G revision updates taxiway ending marker requirements and clarifies sign placement at complex intersections.",
    regulatory_ref: "14 CFR Part 139.311",
    faa_url: acUrl("150/5340-18G"),
    pdf_url: pdfUrl("150/5340-18G"),
    keywords: ["airport signs", "mandatory sign", "location sign", "direction sign", "taxiway sign", "runway sign", "runway remaining", "illuminated signs"],
    related_acs: ["150/5340-1M", "150/5345-44K"],
  },
  {
    number: "150/5340-26D",
    number_base: "150/5340-26",
    title: "Maintenance of Airport Visual Aid Facilities",
    subject_area: "markings",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5340-26C"],
    issue_date: "2017-09-15",
    summary:
      "Provides guidance on maintenance standards, inspection intervals, and procedures for maintaining airport visual aids including airfield lighting, signs, markings, and visual approach slope indicators.",
    what_it_adds:
      "Establishes recommended inspection intervals: daily, weekly, monthly, semi-annual, and annual maintenance checks. Provides specific inspection criteria for PAPI, VASI, REIL, threshold lights, runway edge lights, taxiway lights, and signage. Addresses NOTAMs required when visual aids are out of service. Covers documentation, recordkeeping, and maintenance history requirements. Discusses contracted vs. in-house maintenance considerations.",
    regulatory_ref: "14 CFR Part 139.311, 139.313",
    faa_url: acUrl("150/5340-26D"),
    pdf_url: pdfUrl("150/5340-26D"),
    keywords: ["visual aids", "airfield lighting maintenance", "papi maintenance", "sign maintenance", "inspection", "maintenance program"],
    related_acs: ["150/5340-30J", "150/5345-28H", "150/5340-1M"],
  },
  {
    number: "150/5340-30J",
    number_base: "150/5340-30",
    title: "Design and Installation Details for Airport Visual Aids",
    subject_area: "markings",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5340-30I"],
    issue_date: "2021-03-02",
    summary:
      "Provides detailed design and installation guidance for airport visual aids including lighting systems, visual approach slope indicators, REILs, and associated underground electrical systems. Companion to AC 150/5345 specification series.",
    what_it_adds:
      "Provides wiring diagrams, circuit configurations, and series circuit design guidance for airfield lighting. Covers L-824 cable burial depth requirements, transformer vault design, light base and can installation, and conduit systems. Addresses wind cone placement, beacon siting, segmented circle requirements. Includes guidance for LED retrofit projects. J revision integrates updates from recent 150/5345 specification revisions and adds guidance on LED power supply compatibility.",
    faa_url: acUrl("150/5340-30J"),
    pdf_url: pdfUrl("150/5340-30J"),
    keywords: ["airfield lighting design", "visual aids", "l-824 cable", "series circuit", "transformer", "led retrofit", "wiring", "installation"],
    related_acs: ["150/5340-26D", "150/5345-28H", "150/5345-46E"],
  },

  // ─── LIGHTING (150/5345) ─────────────────────────────────────────────────
  {
    number: "150/5345-28H",
    number_base: "150/5345-28",
    title: "Precision Approach Path Indicator (PAPI) Systems",
    subject_area: "lighting",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5345-28G"],
    issue_date: "2017-09-07",
    summary:
      "Provides FAA specifications for Precision Approach Path Indicator (PAPI) light systems. PAPI provides a visual glide path reference for pilots on approach, using a row of lights that show on-path, above-path, or below-path indication.",
    what_it_adds:
      "Specifies photometric performance, beam angles, and light unit configurations for the 4-box PAPI system. Addresses siting requirements: distance from threshold, lateral placement, obstacles in the approach path. Covers installation standards for the light housing, frangible mounting base, and electrical connections. Provides guidance on setting the glide path angle and checking alignment with published instrument approach procedures. H revision updates LED unit specifications and photometric requirements.",
    regulatory_ref: "14 CFR Part 139.311",
    faa_url: acUrl("150/5345-28H"),
    pdf_url: pdfUrl("150/5345-28H"),
    keywords: ["papi", "precision approach path indicator", "glide path", "visual approach", "approach lighting", "vasi"],
    related_acs: ["150/5340-26D", "150/5340-30J"],
  },
  {
    number: "150/5345-44K",
    number_base: "150/5345-44",
    title: "Specification for Taxiway and Runway Signs",
    subject_area: "lighting",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5345-44J"],
    issue_date: "2020-12-08",
    summary:
      "Provides FAA specifications for the physical sign units used in airport sign systems (internally illuminated and retroreflective). Companion specification to AC 150/5340-18 (Standards for Airport Sign Systems).",
    what_it_adds:
      "Specifies dimensions, face materials, letter font (FAA Form 7480-1), color (mandatory red/white, location/direction yellow/black), retroreflectivity, and structural requirements. Covers LED illumination units and replacement panel requirements. Addresses frangibility requirements for signs within the Runway Safety Area. K revision updates LED color temperature requirements and adds guidance on color-coded mandatory/location combination signs.",
    faa_url: acUrl("150/5345-44K"),
    pdf_url: pdfUrl("150/5345-44K"),
    keywords: ["taxiway signs", "runway signs", "illuminated signs", "mandatory signs", "frangible signs", "sign specification"],
    related_acs: ["150/5340-18G"],
  },
  {
    number: "150/5345-46E",
    number_base: "150/5345-46",
    title: "Specification for Runway and Taxiway Light Fixtures",
    subject_area: "lighting",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5345-46D"],
    issue_date: "2017-09-12",
    summary:
      "Provides FAA specifications for runway edge lights, taxiway edge lights, and in-pavement lighting fixtures. Covers photometric performance, colorimetry, frangibility, and electrical connection requirements for FAA-approved light fixtures.",
    what_it_adds:
      "Specifies minimum intensity requirements for runway edge lights (high/medium/low intensity). Addresses LED fixture performance standards replacing incandescent specifications. Covers in-pavement runway centerline lights and touchdown zone lights. Details frangible coupling requirements. Includes guidance on LED retrofit compatibility with existing series circuits and constant current regulators.",
    faa_url: acUrl("150/5345-46E"),
    pdf_url: pdfUrl("150/5345-46E"),
    keywords: ["runway edge lights", "taxiway edge lights", "airfield lighting", "hirl", "mirl", "lirl", "led airfield lights", "in-pavement lights"],
    related_acs: ["150/5340-30J", "150/5345-53D"],
  },
  {
    number: "150/5345-53D",
    number_base: "150/5345-53",
    title: "Airport Lighting Equipment Certification Program",
    subject_area: "lighting",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5345-53C"],
    issue_date: "2014-10-01",
    summary:
      "Describes the FAA's L-890 Airport Lighting Equipment Certification Program, which certifies that manufacturers' products meet FAA specifications before purchase for federally funded airport projects.",
    what_it_adds:
      "Lists currently certified products including fixtures, regulators, cable, connectors, and signs. Explains the application process for manufacturers to certify new products. Defines the Qualified Products List (QPL) and how to verify a product appears on it before specification in airport lighting projects funded by AIP grants. D revision updates the program to include LED products and updates testing laboratory requirements.",
    faa_url: acUrl("150/5345-53D"),
    pdf_url: pdfUrl("150/5345-53D"),
    keywords: ["lighting certification", "qpl", "qualified products list", "aip", "faa approved lighting", "l-890"],
    related_acs: ["150/5345-46E", "150/5345-44K"],
  },

  // ─── TERMINALS (150/5360) ────────────────────────────────────────────────
  {
    number: "150/5360-9",
    number_base: "150/5360-9",
    title: "Planning and Design of Airport Terminal Facilities at Non-Hub Locations",
    subject_area: "terminals",
    applicability: ["part139"],
    status: "current",
    issue_date: "1980-04-01",
    summary:
      "Provides guidance on planning and designing airport terminal buildings at non-hub commercial service airports. Covers passenger flow, space programming, baggage handling, concessions, and facility sizing.",
    what_it_adds:
      "Provides planning-level space standards for check-in/ticketing, security screening, gate hold rooms, baggage claim, and curb space. Addresses vehicle parking, ground transportation connections, and landside/airside interface. Covers lease agreements, utility planning, and phased development. Though older, remains a foundational reference for smaller commercial service airports planning terminal improvements. Users should supplement with current ADA requirements and TSA checkpoint design guidance.",
    faa_url: acUrl("150/5360-9"),
    pdf_url: pdfUrl("150/5360-9"),
    keywords: ["terminal design", "passenger terminal", "gate", "baggage claim", "check-in", "concourse", "terminal planning"],
    related_acs: ["150/5220-21C", "150/5360-14B"],
  },
  {
    number: "150/5360-14B",
    number_base: "150/5360-14",
    title: "Access to Airports by Individuals with Disabilities",
    subject_area: "terminals",
    applicability: ["part139"],
    status: "current",
    supersedes: ["150/5360-14A"],
    issue_date: "2019-06-17",
    summary:
      "Provides guidance to airport operators on providing accessibility for individuals with disabilities throughout the airport, including terminal buildings, ground transportation facilities, parking, and airside areas. Addresses compliance with the Americans with Disabilities Act (ADA) and Air Carrier Access Act (ACAA).",
    what_it_adds:
      "Covers accessible routes, parking, curb cuts, terminal wayfinding, signage in Braille, tactile paving, hearing loop systems, accessible restrooms, accessible ticketing, and gate hold room requirements. Addresses accessible boarding bridges and alternative accessible boarding means. Distinguishes between ADA (Title II public entities) and ACAA responsibilities. B revision adds guidance on autonomous wheelchair systems and enhanced hearing loop coverage requirements.",
    regulatory_ref: "49 CFR Part 27; 14 CFR Part 382",
    faa_url: acUrl("150/5360-14B"),
    pdf_url: pdfUrl("150/5360-14B"),
    keywords: ["ada", "accessibility", "disability", "wheelchair", "hearing loop", "acaa", "accessible boarding"],
    related_acs: ["150/5360-9"],
  },

  // ─── CONSTRUCTION (150/5370) ─────────────────────────────────────────────
  {
    number: "150/5370-2G",
    number_base: "150/5370-2",
    title: "Operational Safety on Airports During Construction",
    subject_area: "construction",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5370-2F"],
    issue_date: "2011-01-17",
    summary:
      "Provides guidance on maintaining safe airport operations during construction, renovation, or maintenance activities on or near movement areas. A foundational document for any airport construction project.",
    what_it_adds:
      "Requires development of a Construction Safety and Phasing Plan (CSPP) and a Safety Plan Compliance Document (SPCD) for any construction affecting movement areas. Covers: temporary closures, displaced thresholds, NOTAM requirements, contractor vehicle movement restrictions, runway safety area encroachments, marking and lighting of construction areas, FOD control, and worker briefing requirements. Mandates coordination with Air Traffic Control and the FAA Airport District Office. Requires the airport operator to designate a Construction Safety Officer for each project.",
    regulatory_ref: "14 CFR Part 139.311",
    faa_url: acUrl("150/5370-2G"),
    pdf_url: pdfUrl("150/5370-2G"),
    keywords: ["construction safety", "cspp", "construction safety phasing plan", "airfield construction", "rsa encroachment", "construction notam", "contractor vehicles", "movement area"],
    related_acs: ["150/5200-28F", "150/5340-1M"],
  },
  {
    number: "150/5370-10H",
    number_base: "150/5370-10",
    title: "Standards for Specifying Construction of Airports",
    subject_area: "construction",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5370-10G"],
    issue_date: "2018-10-16",
    summary:
      "Provides standard technical specifications for airport construction projects funded through the FAA's Airport Improvement Program (AIP). Contains P-series (pavement), D-series (drainage), T-series (turfing/seeding), and other standard contract items.",
    what_it_adds:
      "Contains master specifications for P-101 through P-632 including HMA paving, PCC paving, base courses, subbase, drainage pipe, structures, and markings. Specifies material quality requirements, test methods, and acceptance criteria. Provides standard pay item descriptions and method of measurement. H revision updates aggregate gradation requirements, introduces updated P-401 HMA specifications, and incorporates revised P-501 PCC specifications for FAA standard mixes.",
    faa_url: acUrl("150/5370-10H"),
    pdf_url: pdfUrl("150/5370-10H"),
    keywords: ["construction specifications", "aip", "pavement construction", "p-series", "hma", "pcc", "contract specifications", "standard specifications"],
    related_acs: ["150/5320-6G"],
  },

  // ─── MAINTENANCE (150/5380) ──────────────────────────────────────────────
  {
    number: "150/5380-6C",
    number_base: "150/5380-6",
    title: "Guidelines and Procedures for Maintenance of Airport Pavements",
    subject_area: "maintenance",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5380-6B"],
    issue_date: "2003-07-29",
    summary:
      "Provides guidelines and procedures for inspecting, evaluating, and maintaining airport pavement systems (runways, taxiways, and aprons). Covers distress identification, maintenance techniques, and pavement management principles.",
    what_it_adds:
      "Describes common pavement distress types for both flexible (asphalt) and rigid (concrete) pavements with photographs and descriptions. Covers maintenance treatments: crack sealing, joint sealing, patching, surface treatments, and micro-surfacing. Addresses FOD awareness in maintenance activities. Provides guidance on frequency of maintenance inspections and documentation. Companion to the Airport Pavement Management Program guidance in AC 150/5380-7B.",
    faa_url: acUrl("150/5380-6C"),
    pdf_url: pdfUrl("150/5380-6C"),
    keywords: ["pavement maintenance", "crack sealing", "patching", "distress", "runway maintenance", "taxiway maintenance", "pavement inspection"],
    related_acs: ["150/5380-7B", "150/5320-6G", "150/5335-5C"],
  },
  {
    number: "150/5380-7B",
    number_base: "150/5380-7",
    title: "Airport Pavement Management Program",
    subject_area: "maintenance",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5380-7A"],
    issue_date: "2014-09-28",
    summary:
      "Provides guidance on developing and implementing an Airport Pavement Management Program (APMP), a systematic process for scheduling and budgeting pavement maintenance and rehabilitation to maximize pavement life at least cost.",
    what_it_adds:
      "Describes how to conduct a Pavement Condition Index (PCI) survey using ASTM D5340, enter data into the PAVER or FAA APMS software, and generate Maintenance and Repair (M&R) cost projections. Covers network-level vs. project-level analysis. Addresses FAA AIP eligibility of pavement management systems and how PCI data supports grant applications. A good APMP is often required for AIP grant eligibility.",
    faa_url: acUrl("150/5380-7B"),
    pdf_url: pdfUrl("150/5380-7B"),
    keywords: ["pavement management", "pci", "pavement condition index", "apmp", "paver software", "maintenance planning", "m&r", "aip eligibility"],
    related_acs: ["150/5380-6C", "150/5320-6G"],
  },

  // ─── HELIPORTS (150/5390) ────────────────────────────────────────────────
  {
    number: "150/5390-2C",
    number_base: "150/5390-2",
    title: "Heliport Design",
    subject_area: "heliports",
    applicability: ["part139", "general_aviation"],
    status: "current",
    supersedes: ["150/5390-2B"],
    issue_date: "2012-09-30",
    summary:
      "Provides design standards for heliports at airports, hospitals, building rooftops, and stand-alone heliport facilities. Covers Final Approach and Takeoff (FATO) area dimensions, obstacle-free areas, marking, lighting, and obstruction clearance surfaces.",
    what_it_adds:
      "Specifies FATO dimensions based on design helicopter (small/large/heavy). Covers Touchdown and Liftoff (TLOF) pad dimensions, surface gradients, and load-bearing requirements. Addresses surface lighting (perimeter lights, floodlighting, beacon), wind cones, and approach path indicator systems (HAPI). Covers elevated, surface-level, and rooftop heliport types. C revision incorporates updated dimensions for large and heavy helicopter categories and adds guidance for Offshore Helidecks.",
    faa_url: acUrl("150/5390-2C"),
    pdf_url: pdfUrl("150/5390-2C"),
    keywords: ["heliport design", "helipad", "fato", "tlof", "helicopter", "rooftop heliport", "hapi", "heliport lighting"],
    related_acs: ["150/5300-13B"],
  },
];

export function searchCirculars(query: string): AdvisoryCircular[] {
  const q = query.toLowerCase();
  return CIRCULARS.filter((ac) => {
    return (
      ac.number.toLowerCase().includes(q) ||
      ac.number_base.toLowerCase().includes(q) ||
      ac.title.toLowerCase().includes(q) ||
      ac.summary.toLowerCase().includes(q) ||
      ac.what_it_adds.toLowerCase().includes(q) ||
      ac.keywords.some((k) => k.toLowerCase().includes(q)) ||
      ac.subject_area.toLowerCase().includes(q)
    );
  });
}

export function getCircularByNumber(number: string): AdvisoryCircular | undefined {
  const n = number.trim().toUpperCase().replace(/\s+/g, "");
  return CIRCULARS.find(
    (ac) =>
      ac.number.replace(/\s+/g, "").toUpperCase() === n ||
      ac.number_base.replace(/\s+/g, "").toUpperCase() === n
  );
}

export function getCircularsByApplicability(
  applicability: Applicability
): AdvisoryCircular[] {
  return CIRCULARS.filter((ac) => ac.applicability.includes(applicability));
}

export function getCircularsBySubject(subject: SubjectArea): AdvisoryCircular[] {
  return CIRCULARS.filter((ac) => ac.subject_area === subject);
}

export const SUBJECT_LABELS: Record<SubjectArea, string> = {
  safety: "Safety & Operations",
  arff: "Aircraft Rescue & Fire Fighting (ARFF)",
  equipment: "Airport Equipment",
  fueling: "Fueling",
  design: "Airport Design",
  pavement: "Pavement Design & Evaluation",
  markings: "Markings",
  lighting: "Lighting",
  terminals: "Terminals & Facilities",
  construction: "Construction",
  maintenance: "Maintenance",
  heliports: "Heliports",
  wildlife: "Wildlife Hazard Management",
  winter_ops: "Winter Operations",
  sms: "Safety Management Systems (SMS)",
};
