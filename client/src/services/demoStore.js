/**
 * Clearly labelled Demo Mode local storage backing store.
 * ONLY used when Supabase credentials or Gemini API key are not configured,
 * ensuring evaluators can test every single end-to-end feature reliably.
 */

const KEYS = {
  users: 'pp_demo_users',
  session: 'pp_demo_session',
  profile: 'pp_demo_profile',
  reports: 'pp_demo_reports',
  tasks: 'pp_demo_tasks',
  enquiries: 'pp_demo_enquiries',
};

function todayPlus(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const DEMO_SAFETY_DISCLAIMER =
  'Always follow product label directions. Never mix chemicals or pesticides. Consult qualified pest-control professionals for serious or persistent infestations.';

export const DEFAULT_PREVENTIVE_TASKS_SEED = [
  {
    title: 'Clean kitchen drains',
    description: 'Flush sink drains with hot water and baking soda to remove organic buildup that attracts cockroaches and drain flies.',
    category: 'Kitchen',
    frequency: 'Weekly',
    due_date: todayPlus(0),
    reminder_enabled: true,
    reminder_time: '09:00',
  },
  {
    title: 'Dispose of garbage',
    description: 'Empty indoor bins into sealed outdoor containers and wipe lid rims to prevent ants, flies, and rodents.',
    category: 'Sanitation',
    frequency: 'Daily',
    due_date: todayPlus(0),
    reminder_enabled: true,
    reminder_time: '20:00',
  },
  {
    title: 'Inspect doors and windows',
    description: 'Check window screens, weather stripping, and door sweeps for tears or gaps larger than 2–3 mm.',
    category: 'Exterior',
    frequency: 'Monthly',
    due_date: todayPlus(2),
    reminder_enabled: true,
    reminder_time: '10:00',
  },
  {
    title: 'Check food storage areas',
    description: 'Inspect pantry shelves for torn packages or crumbs; move grains, sugar, and flour into airtight containers.',
    category: 'Storage',
    frequency: 'Weekly',
    due_date: todayPlus(3),
    reminder_enabled: true,
    reminder_time: '11:00',
  },
  {
    title: 'Clean hidden corners',
    description: 'Vacuum behind the refrigerator, under cabinets, and along baseboards where pests hide and lay eggs.',
    category: 'Kitchen',
    frequency: 'Weekly',
    due_date: todayPlus(4),
    reminder_enabled: true,
    reminder_time: '16:00',
  },
  {
    title: 'Inspect water leakage',
    description: 'Check under sinks, around water heaters, and bathroom pipes for dampness or slow leaks that attract pests.',
    category: 'Plumbing',
    frequency: 'Monthly',
    due_date: todayPlus(6),
    reminder_enabled: true,
    reminder_time: '10:30',
  },
  {
    title: 'Seal possible pest entry points',
    description: 'Seal cracks near utility pipes, cable lines, and wall junctions using appropriate caulk or steel wool mesh.',
    category: 'Inspection',
    frequency: 'Monthly',
    due_date: todayPlus(9),
    reminder_enabled: true,
    reminder_time: '15:00',
  },
];

// Explicit sample scenarios used ONLY when the user clicks "Demo Preview" without a Gemini API key
export const DEMO_PEST_SCENARIOS = [
  {
    key: 'cockroach',
    label: 'German Cockroach (Demo Sample)',
    pestName: 'German Cockroach',
    scientificName: 'Blattella germanica',
    category: 'Insect',
    confidence: 91,
    riskLevel: 'High',
    locationInHouse: 'Kitchen',
    description:
      'Small light-brown cockroach species with two dark parallel stripes behind the head. Thrives in warm, humid indoor areas near food and water.',
    infestationSigns: [
      'Small dark droppings resembling ground coffee or black pepper near hinges and corners.',
      'Musty, slightly oily odor in cabinets or behind appliances.',
      'Live sightings at night when kitchen lights are turned on.',
      'Light-brown oval egg capsules (oothecae) in warm crevices.',
    ],
    healthRisks: [
      'Can trigger asthma and allergic reactions, especially in children.',
      'May carry bacteria such as Salmonella and E. coli across food surfaces.',
    ],
    propertyRisks: [
      'Rapid reproduction leading to heavy indoor infestations within weeks.',
      'Stains and odors on paper, cabinets, and small appliance interiors.',
    ],
    preventiveMeasures: [
      'Wipe kitchen counters and sweep crumbs every evening.',
      'Store all dry food in rigid airtight containers.',
      'Fix dripping pipes and dry sinks overnight.',
      'Empty kitchen trash nightly into a tightly sealed bin.',
      'Seal cracks around cabinet backs and plumbing pipes.',
    ],
    safeTreatment: {
      cleaningMethods: [
        'Degrease stove edges, under-sink cabinets, and behind appliances using warm soapy water.',
        'Vacuum droppings and shed skins using a HEPA-filter vacuum and discard the bag promptly.',
        'Clean trash bin interiors weekly with mild household detergent and let dry completely.',
      ],
      safeTreatments: [
        'Place tamper-resistant gel baits or enclosed bait stations strictly following the product label.',
        'Use sticky monitoring traps along cabinet kickplates to track activity hotspots.',
        'Apply food-grade diatomaceous earth lightly in dry, inaccessible cracks away from airflow (follow label directions).',
      ],
      preventionTechniques: [
        'Remove cardboard boxes and paper bags that offer nesting harborage.',
        'Install fine-mesh drain covers over kitchen and bathroom drains at night.',
        'Keep pet food picked up overnight and stored in sealed bins.',
      ],
      inspectionAreas: [
        'Behind refrigerator compressor and dishwasher',
        'Under kitchen sink and around pipe collars',
        'Upper cabinet door hinges and drawer tracks',
        'Microwave, toaster, and coffee maker bases',
        'Bathroom vanity cabinets and warm utility closets',
      ],
      childPetSafety: [
        'Use enclosed, tamper-resistant bait stations placed out of reach of children and pets.',
        'Avoid spraying open aerosols around food-prep areas, dishes, or pet bowls.',
        'Never mix cleaning products or pesticides under any circumstance.',
        'Wash hands thoroughly after handling traps or inspecting cabinets.',
      ],
      whenToCallProfessional:
        'Contact a licensed pest-control professional immediately if you see cockroaches during daytime hours, spot multiple egg capsules, or continue seeing activity after two weeks of sanitation.',
      safetyDisclaimer: DEMO_SAFETY_DISCLAIMER,
    },
  },
  {
    key: 'ant',
    label: 'Household Sugar Ant (Demo Sample)',
    pestName: 'Odorous House Ant',
    scientificName: 'Tapinoma sessile',
    category: 'Insect',
    confidence: 87,
    riskLevel: 'Low',
    locationInHouse: 'Kitchen',
    description:
      'Tiny dark-brown to black foraging ants commonly found trailing along countertops in search of sweet foods and moisture.',
    infestationSigns: [
      'Organized lines of small ants moving between entry cracks and food sources.',
      'Clustering around sugar jars, fruit bowls, or pet dishes.',
      'Activity increases after rainfall or warm weather.',
    ],
    healthRisks: [
      'Generally do not sting or transmit serious disease, though they contaminate open food.',
      'Minor nuisance risk around food preparation zones.',
    ],
    propertyRisks: [
      'Can establish satellite nests inside damp wall voids or potted plants.',
      'Persistent repeat trails unless scent pathways are removed.',
    ],
    preventiveMeasures: [
      'Wipe countertops and sinks clean of sticky residue immediately.',
      'Store sweets, honey, and grains inside tightly sealed containers.',
      'Keep indoor floors free of crumbs and spills.',
      'Trim outdoor shrubs away from window frames and walls.',
    ],
    safeTreatment: {
      cleaningMethods: [
        'Wipe ant trails with a mild vinegar-and-water solution or soapy water to erase pheromone scent trails.',
        'Rinse recyclable bottles and jars before placing them in bins.',
        'Clean under kitchen appliances and around the garbage bin rim.',
      ],
      safeTreatments: [
        'Use enclosed, label-approved ant bait stations along trails so worker ants carry bait back to the colony.',
        'Apply silicone caulk around window frames and baseboard gaps once trails subside.',
        'Place sticky barriers or diatomaceous earth along dry exterior entry gaps per label instructions.',
      ],
      preventionTechniques: [
        'Repair leaky outdoor faucets and indoor under-sink traps.',
        'Check potted plants for nesting colonies before bringing them indoors.',
        'Maintain tight door sweeps and window screen fits.',
      ],
      inspectionAreas: [
        'Window sills and sliding door tracks',
        'Pantry shelves and around sugar/cereal jars',
        'Electrical outlet plates on exterior walls',
        'Under-sink cabinet plumbing openings',
      ],
      childPetSafety: [
        'Keep bait stations tucked behind appliances or inside cabinets inaccessible to kids and pets.',
        'Avoid strong chemical sprays near dining tables and pet feeding mats.',
        'Never mix vinegar, bleach, or commercial pest sprays.',
      ],
      whenToCallProfessional:
        'If large ants are emerging from structural wood, you notice fine sawdust piles (possible carpenter ants), or trails reappear across multiple rooms for over 3 weeks, schedule a professional inspection.',
      safetyDisclaimer: DEMO_SAFETY_DISCLAIMER,
    },
  },
  {
    key: 'mouse',
    label: 'House Mouse (Demo Sample)',
    pestName: 'House Mouse',
    scientificName: 'Mus musculus',
    category: 'Rodent',
    confidence: 89,
    riskLevel: 'High',
    locationInHouse: 'Store Room',
    description:
      'Small grayish-brown rodent with large rounded ears and a thin tail. Capable of squeezing through openings as small as a coin.',
    infestationSigns: [
      'Small rod-shaped dark droppings (3–6 mm) in cabinets, drawers, or corners.',
      'Gnaw marks on cardboard boxes, food bags, or wooden trim.',
      'Soft scratching noises inside walls or ceilings at night.',
      'Shredded paper, fabric, or insulation used as nesting material.',
    ],
    healthRisks: [
      'Can contaminate food and surfaces with harmful pathogens through urine and droppings.',
      'May carry allergens and parasites such as fleas or mites.',
    ],
    propertyRisks: [
      'Chewing electrical wiring creates serious fire hazards.',
      'Damages stored goods, drywall, insulation, and furniture.',
    ],
    preventiveMeasures: [
      'Seal all gaps larger than 6 mm around pipes, doors, and vents with steel wool and caulk.',
      'Store grains, pet food, and birdseed in heavy metal or thick plastic bins.',
      'Declutter storage rooms and keep boxes off the floor.',
      'Keep outdoor garbage sealed and compost away from the foundation.',
    ],
    safeTreatment: {
      cleaningMethods: [
        'Wear disposable gloves and a mask before cleaning droppings; never dry-sweep or vacuum dry droppings.',
        'Lightly mist droppings with a disinfectant solution following label instructions, wait, then wipe up with disposable paper towels.',
        'Wash all contaminated shelves and dishes thoroughly with hot soapy water.',
      ],
      safeTreatments: [
        'Use covered snap traps or humane live-catch traps placed flush against walls where mice travel.',
        'Prioritize physical exclusion (steel mesh, copper wool, metal kickplates) over poison baits indoors.',
        'Avoid loose rodenticide pellets indoors where pets, children, or trapped odors inside walls pose hazards.',
      ],
      preventionTechniques: [
        'Install metal brush door sweeps on exterior and garage doors.',
        'Keep yard vegetation trimmed back at least 30 cm from walls.',
        'Eliminate standing water sources and fix slow pipe drips.',
      ],
      inspectionAreas: [
        'Store room corners and behind stacked cartons',
        'Spaces behind stove, refrigerator, and washing machine',
        'Utility pipe entry points under kitchen sinks',
        'Garage door corners, attic access, and false ceilings',
      ],
      childPetSafety: [
        'Place traps inside tamper-resistant boxes or locked areas out of reach of children and pets.',
        'Keep household pets away from areas being disinfected until completely dry.',
        'Never mix bleach with ammonia or any other cleaning product during sanitization.',
        'Dispose of trapped rodents in double-sealed bags while wearing gloves.',
      ],
      whenToCallProfessional:
        'Always contact a qualified rodent-control specialist if you hear recurring noises in walls/attics, find gnawed electrical wires, or notice growing droppings over several days.',
      safetyDisclaimer: DEMO_SAFETY_DISCLAIMER,
    },
  },
  {
    key: 'mosquito',
    label: 'Household Mosquito (Demo Sample)',
    pestName: 'Container-Breeding Mosquito',
    scientificName: 'Aedes / Culex spp.',
    category: 'Insect',
    confidence: 84,
    riskLevel: 'Medium',
    locationInHouse: 'Balcony',
    description:
      'Slender flying insect that breeds in even small amounts of stagnant indoor or outdoor water such as flower trays, coolers, and clogged drains.',
    infestationSigns: [
      'Frequent mosquito bites indoors, especially at dawn or dusk.',
      'Buzzing around bedrooms, bathrooms, or potted plant corners.',
      'Tiny wriggling larvae visible in standing water trays or buckets.',
    ],
    healthRisks: [
      'Certain mosquito species can transmit vector-borne illnesses like dengue, chikungunya, or malaria.',
      'Bites cause itchy skin irritation and disrupted sleep.',
    ],
    propertyRisks: [
      'Persistent breeding zones signal drainage or water-pooling issues around the home.',
    ],
    preventiveMeasures: [
      'Empty and scrub flower pot saucers, AC trays, and buckets twice a week.',
      'Keep water tanks and overhead drums tightly covered with mesh.',
      'Install intact fine-mesh screens on all windows and balcony doors.',
      'Clear balcony drains and roof gutters regularly.',
    ],
    safeTreatment: {
      cleaningMethods: [
        'Dump stagnant water from trays, decorative bowls, and unused containers every 3–4 days.',
        'Scrub container walls to dislodge mosquito eggs that cling above waterlines.',
        'Keep bathroom floor drains clean and covered when not in use.',
      ],
      safeTreatments: [
        'Use fine window screens, bed nets, and oscillating fans (mosquitoes struggle in strong airflow).',
        'Use label-approved personal repellents or indoor traps following manufacturer instructions.',
        'Eliminate standing water first rather than relying solely on indoor chemical sprays.',
      ],
      preventionTechniques: [
        'Turn unused outdoor buckets, pots, and watering cans upside down.',
        'Fix leaking outdoor taps and air-conditioner drip lines.',
        'Avoid leaving wet laundry piled in dark, humid corners.',
      ],
      inspectionAreas: [
        'Balcony plant saucers and watering cans',
        'Bathroom floor traps and unused toilets',
        'AC condensation drip trays',
        'Overhead water tanks and terrace drains',
        'Behind dark curtains and under beds',
      ],
      childPetSafety: [
        'Prioritize mosquito nets and window screens in nurseries and children’s bedrooms.',
        'Never apply adult-strength repellents directly to infants’ hands or faces; follow label age limits.',
        'Ensure pet water bowls are refreshed and rinsed daily instead of left stagnant.',
      ],
      whenToCallProfessional:
        'Consult a licensed pest-control team or municipal vector-control service if breeding persists from surrounding drains, water bodies, or hard-to-reach roof tanks.',
      safetyDisclaimer: DEMO_SAFETY_DISCLAIMER,
    },
  },
];

export const DEMO_PROFESSIONALS_LIST = [
  {
    id: 'demo-pro-1',
    name: 'Arjun Kumar (Demo)',
    company_name: 'GreenShield Demo Services',
    service_category: 'General Pest Control',
    specialties: ['Cockroaches', 'Ants', 'Silverfish'],
    contact_number: '+91 90000 00101',
    email: 'demo-greenshield@example.com',
    service_location: 'Chennai & Suburbs',
    rating: 4.8,
    review_count: 124,
    experience_years: 9,
    verification_status: 'Demo Sample — Not Verified',
    is_demo: true,
  },
  {
    id: 'demo-pro-2',
    name: 'Meera Nair (Demo)',
    company_name: 'SafeHome Demo Solutions',
    service_category: 'Rodent Control',
    specialties: ['Mice', 'Rats', 'Exclusion Sealing'],
    contact_number: '+91 90000 00102',
    email: 'demo-safehome@example.com',
    service_location: 'Coimbatore Metro',
    rating: 4.7,
    review_count: 89,
    experience_years: 7,
    verification_status: 'Demo Sample — Not Verified',
    is_demo: true,
  },
  {
    id: 'demo-pro-3',
    name: 'Karthik Raja (Demo)',
    company_name: 'TimberGuard Demo Care',
    service_category: 'Termite Inspection',
    specialties: ['Termites', 'Wood Borers', 'Moisture Audits'],
    contact_number: '+91 90000 00103',
    email: 'demo-timberguard@example.com',
    service_location: 'Madurai District',
    rating: 4.9,
    review_count: 152,
    experience_years: 12,
    verification_status: 'Demo Sample — Not Verified',
    is_demo: true,
  },
  {
    id: 'demo-pro-4',
    name: 'Priya Menon (Demo)',
    company_name: 'EcoMist Demo Hygiene',
    service_category: 'Mosquito & Fly Control',
    specialties: ['Mosquitoes', 'Drain Flies', 'Breeding Audits'],
    contact_number: '+91 90000 00104',
    email: 'demo-ecomist@example.com',
    service_location: 'Bengaluru East',
    rating: 4.6,
    review_count: 73,
    experience_years: 6,
    verification_status: 'Demo Sample — Not Verified',
    is_demo: true,
  },
  {
    id: 'demo-pro-5',
    name: 'Suresh Babu (Demo)',
    company_name: 'RestAssured Demo Care',
    service_category: 'Bed Bug Treatment',
    specialties: ['Bed Bugs', 'Steam Treatment', 'Mattress Audits'],
    contact_number: '+91 90000 00105',
    email: 'demo-restassured@example.com',
    service_location: 'Trichy & Nearby',
    rating: 4.5,
    review_count: 64,
    experience_years: 8,
    verification_status: 'Demo Sample — Not Verified',
    is_demo: true,
  },
  {
    id: 'demo-pro-6',
    name: 'Divya Krishnan (Demo)',
    company_name: 'PureNest Demo IPM',
    service_category: 'Child & Pet Safe IPM',
    specialties: ['Eco-Friendly IPM', 'Ants', 'Spiders', 'Preventive Audits'],
    contact_number: '+91 90000 00106',
    email: 'demo-purenest@example.com',
    service_location: 'Chennai South',
    rating: 4.9,
    review_count: 118,
    experience_years: 10,
    verification_status: 'Demo Sample — Not Verified',
    is_demo: true,
  },
];

function makeInitialReports() {
  const s1 = DEMO_PEST_SCENARIOS[0];
  const s2 = DEMO_PEST_SCENARIOS[1];
  const s3 = DEMO_PEST_SCENARIOS[3];
  return [
    {
      id: 'demo-rep-1',
      pest_name: s1.pestName,
      scientific_name: s1.scientificName,
      category: s1.category,
      confidence: s1.confidence,
      risk_level: s1.riskLevel,
      status: 'Active',
      location_in_house: 'Kitchen',
      description: s1.description,
      infestation_signs: s1.infestationSigns,
      health_risks: s1.healthRisks,
      property_risks: s1.propertyRisks,
      preventive_measures: s1.preventiveMeasures,
      image_url: '',
      analysis_source: 'demo',
      identified_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      treatment: {
        cleaning_methods: s1.safeTreatment.cleaningMethods,
        safe_treatments: s1.safeTreatment.safeTreatments,
        prevention_techniques: s1.safeTreatment.preventionTechniques,
        inspection_areas: s1.safeTreatment.inspectionAreas,
        child_pet_safety: s1.safeTreatment.childPetSafety,
        when_to_call_professional: s1.safeTreatment.whenToCallProfessional,
        safety_disclaimer: s1.safeTreatment.safetyDisclaimer,
      },
    },
    {
      id: 'demo-rep-2',
      pest_name: s2.pestName,
      scientific_name: s2.scientificName,
      category: s2.category,
      confidence: s2.confidence,
      risk_level: s2.riskLevel,
      status: 'Resolved',
      location_in_house: 'Pantry',
      description: s2.description,
      infestation_signs: s2.infestationSigns,
      health_risks: s2.healthRisks,
      property_risks: s2.propertyRisks,
      preventive_measures: s2.preventiveMeasures,
      image_url: '',
      analysis_source: 'demo',
      identified_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9).toISOString(),
      treatment: {
        cleaning_methods: s2.safeTreatment.cleaningMethods,
        safe_treatments: s2.safeTreatment.safeTreatments,
        prevention_techniques: s2.safeTreatment.preventionTechniques,
        inspection_areas: s2.safeTreatment.inspectionAreas,
        child_pet_safety: s2.safeTreatment.childPetSafety,
        when_to_call_professional: s2.safeTreatment.whenToCallProfessional,
        safety_disclaimer: s2.safeTreatment.safetyDisclaimer,
      },
    },
    {
      id: 'demo-rep-3',
      pest_name: s3.pestName,
      scientific_name: s3.scientificName,
      category: s3.category,
      confidence: s3.confidence,
      risk_level: s3.riskLevel,
      status: 'Monitoring',
      location_in_house: 'Balcony',
      description: s3.description,
      infestation_signs: s3.infestationSigns,
      health_risks: s3.healthRisks,
      property_risks: s3.propertyRisks,
      preventive_measures: s3.preventiveMeasures,
      image_url: '',
      analysis_source: 'demo',
      identified_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      treatment: {
        cleaning_methods: s3.safeTreatment.cleaningMethods,
        safe_treatments: s3.safeTreatment.safeTreatments,
        prevention_techniques: s3.safeTreatment.preventionTechniques,
        inspection_areas: s3.safeTreatment.inspectionAreas,
        child_pet_safety: s3.safeTreatment.childPetSafety,
        when_to_call_professional: s3.safeTreatment.whenToCallProfessional,
        safety_disclaimer: s3.safeTreatment.safetyDisclaimer,
      },
    },
  ];
}

export function seedDemoStoreIfEmpty() {
  if (!localStorage.getItem(KEYS.reports)) {
    write(KEYS.reports, makeInitialReports());
  }
  if (!localStorage.getItem(KEYS.tasks)) {
    const tasks = DEFAULT_PREVENTIVE_TASKS_SEED.map((t, i) => ({
      ...t,
      id: `demo-task-${i + 1}`,
      completed: i === 1,
      completed_at: i === 1 ? new Date().toISOString() : null,
      created_at: new Date().toISOString(),
    }));
    write(KEYS.tasks, tasks);
  }
  if (!localStorage.getItem(KEYS.enquiries)) {
    write(KEYS.enquiries, []);
  }
}

export const demoStore = {
  getUsers: () => read(KEYS.users, []),
  saveUsers: (u) => write(KEYS.users, u),
  getSession: () => read(KEYS.session, null),
  saveSession: (s) => (s ? write(KEYS.session, s) : localStorage.removeItem(KEYS.session)),
  getProfile: () =>
    read(KEYS.profile, {
      id: '00000000-0000-0000-0000-000000000001',
      full_name: 'Narendran T',
      email: 'demo@pestpatrol.local',
      phone: '+91 90000 00000',
      household_name: 'Greenleaf Home',
      property_type: 'Independent House',
      household_size: 4,
      address: 'Demo Address, Tamil Nadu',
      has_children: true,
      has_pets: false,
      email_reminders: true,
    }),
  saveProfile: (p) => write(KEYS.profile, p),
  getReports: () => {
    seedDemoStoreIfEmpty();
    return read(KEYS.reports, []);
  },
  saveReports: (r) => write(KEYS.reports, r),
  getTasks: () => {
    seedDemoStoreIfEmpty();
    return read(KEYS.tasks, []);
  },
  saveTasks: (t) => write(KEYS.tasks, t),
  getEnquiries: () => {
    seedDemoStoreIfEmpty();
    return read(KEYS.enquiries, []);
  },
  saveEnquiries: (e) => write(KEYS.enquiries, e),
};
