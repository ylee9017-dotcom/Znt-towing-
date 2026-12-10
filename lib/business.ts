export const BUSINESS_INFO = {
  name: 'ZNT Towing',
  phoneDisplay: '+1 (425) 524-8826',
  phoneHref: 'tel:+14255248826',
  address: '11324 21st Pl NE, Lake Stevens, WA 98258, USA',
  shortAddress: '11324 21st Pl NE, Lake Stevens, WA 98258',
  hours: '24 hours, 7 days',
  primaryLocation: 'Lake Stevens, Washington',
  yelpUrl: 'https://www.yelp.com/biz/znt-towing-lake-stevens?osq=Towing',
  tagline: "Stranded? We're Here to Get You Moving.",
  timezone: 'America/Los_Angeles',
  coordinates: {
    lat: 48.0195,
    lng: -122.0785,
  },
} as const;

export type ServiceCategory = 'towing' | 'roadside';

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface TowingServiceItem {
  slug: string;
  name: string;
  category: ServiceCategory;
  shortDescription: string;
  detailedDescription: string;
  quickAnswer: string;
  requiresDestination: boolean;
  typicalSituations: string[];
  prepChecklist: string[];
  faqs: ServiceFaqItem[];
  image: string;
  defaultEnabled: boolean;
}

export const SERVICE_CATALOG: TowingServiceItem[] = [
  {
    slug: 'vehicle-towing',
    name: 'Vehicle Towing',
    category: 'towing',
    shortDescription:
      'Safe local vehicle towing from Lake Stevens neighborhoods, parking lots, and Snohomish County roadways.',
    detailedDescription:
      'Request transport for inoperable cars, sedans, SUVs, and light trucks to a repair shop, dealership, or home address. Confirm pickup and destination details with our team before dispatch.',
    quickAnswer:
      'ZNT Towing provides 24/7 local vehicle towing from Lake Stevens (11324 21st Pl NE, Lake Stevens, WA 98258) across Snohomish County. Call +1 (425) 524-8826 with your vehicle year, make, model, drivetrain, pickup location, and drop-off address to confirm dispatch availability directly.',
    requiresDestination: true,
    typicalSituations: [
      'Mechanical failure or stalling on local roads',
      'Non-running vehicle relocation to a service facility',
      'Scheduled transfer between residence and repair shop',
    ],
    prepChecklist: [
      'Vehicle year, make, model, and AWD/4WD/FWD/RWD drivetrain',
      'Exact pickup street address, parking level, or cross street',
      'Drop-off repair shop, dealership, or residential destination',
      'Key accessibility and whether the wheels roll freely in neutral',
    ],
    faqs: [
      {
        question: 'How do I request local vehicle towing in Lake Stevens, WA?',
        answer:
          'Call ZNT Towing directly at +1 (425) 524-8826 (listed hours: 24 hours, 7 days) or organize your vehicle, pickup location, and destination details online first so our team can confirm dispatch availability.',
      },
      {
        question: 'What details should I share before a tow truck is dispatched?',
        answer:
          'Share your vehicle year, make, model, drivetrain (such as AWD or 4WD), whether keys are accessible, exact pickup location, and intended drop-off destination.',
      },
      {
        question: 'Which cities around Lake Stevens are covered for vehicle towing?',
        answer:
          'ZNT Towing operates from Lake Stevens and serves nearby Snohomish County communities including Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls.',
      },
    ],
    image: '/images/service-vehicle-towing.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'emergency-towing',
    name: 'Emergency Towing',
    category: 'towing',
    shortDescription:
      '24/7 towing request intake for urgent breakdowns and disabled vehicles across Lake Stevens and nearby corridors.',
    detailedDescription:
      'When your vehicle cannot be driven safely, submit an urgent towing request online or call directly. If anyone is injured or in immediate danger on a roadway, contact 911 or local emergency services first.',
    quickAnswer:
      'For urgent breakdowns in Lake Stevens or along SR 9, SR 204, US 2, or I-5, move passengers out of active traffic lanes, call 911 first if anyone is injured or in danger, and call ZNT Towing 24/7 at +1 (425) 524-8826 to coordinate vehicle recovery.',
    requiresDestination: true,
    typicalSituations: [
      'Sudden breakdown on SR 9, US 2, or I-5 corridors',
      'Disabled vehicle blocking a driveway or shoulder',
      'Late-night or weekend urgent towing requests',
    ],
    prepChecklist: [
      'Confirm all passengers are safely off the travel lane',
      'Highway milepost, exit number, or closest cross street',
      'Vehicle make, model, and whether steering or wheels are locked',
      'Target repair shop or safe destination address',
    ],
    faqs: [
      {
        question: 'Should I call 911 or ZNT Towing first during a highway breakdown?',
        answer:
          'Always call 911 first if anyone is injured, if a vehicle is blocking live traffic lanes in dangerous visibility, or if fuel is leaking. Once everyone is safe, call ZNT Towing at +1 (425) 524-8826.',
      },
      {
        question: 'Are ZNT Towing listed hours open 24/7 for urgent requests?',
        answer:
          'Yes. ZNT Towing lists operating hours of 24 hours, 7 days a week for Lake Stevens and surrounding Snohomish County roadways.',
      },
      {
        question: 'Does online intake confirm an immediate tow truck arrival time?',
        answer:
          'No. Online checklists and the virtual assistant organize your vehicle and location information, and dispatch availability is confirmed directly by phone at +1 (425) 524-8826.',
      },
    ],
    image: '/images/service-recovery.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'vehicle-transport',
    name: 'Vehicle Transport',
    category: 'towing',
    shortDescription:
      'Point-to-point vehicle hauling for project cars, non-running purchases, and scheduled regional moves.',
    detailedDescription:
      'Coordinate planned vehicle transport between residences, auction pickup points, and repair shops throughout Snohomish County and surrounding Washington communities.',
    quickAnswer:
      'ZNT Towing coordinates scheduled point-to-point vehicle transport across Lake Stevens and Snohomish County for non-running vehicles, shop transfers, and residential relocations. Call +1 (425) 524-8826 with origin and destination addresses, preferred schedule, and clearance notes to arrange transport.',
    requiresDestination: true,
    typicalSituations: [
      'Moving a newly purchased or non-registered vehicle',
      'Transferring a vehicle between home and specialty shop',
      'Scheduled daytime vehicle relocation',
    ],
    prepChecklist: [
      'Origin and destination addresses plus hours of any receiving shop',
      'Ground clearance notes or low-profile bumper information',
      'Rolling status (whether tires hold air and brakes release)',
      'Preferred date and contact person at both pickup and drop-off',
    ],
    faqs: [
      {
        question: 'Can I schedule point-to-point vehicle transport ahead of time?',
        answer:
          'Yes. You can organize your preferred date, pickup street, and drop-off facility online and call +1 (425) 524-8826 to confirm scheduling directly.',
      },
      {
        question: 'Can ZNT Towing transport non-running project vehicles or shop transfers?',
        answer:
          'Yes, provided steering, tire inflation, and parking clearance allow safe loading. Share mechanical notes ahead of pickup so our operator is prepared.',
      },
      {
        question: 'Do I need both origin and destination addresses before calling?',
        answer:
          'Yes. Having both pickup and delivery addresses ready helps ZNT Towing confirm routing and availability accurately.',
      },
    ],
    image: '/images/service-transport.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'roadside-assistance',
    name: 'Roadside Assistance',
    category: 'roadside',
    shortDescription:
      'General roadside support when your vehicle is immobilized and needs on-site evaluation or assistance.',
    detailedDescription:
      'Describe what happened and where your vehicle is located. ZNT Towing will review your request and confirm whether on-site roadside assistance or a tow is the right fit.',
    quickAnswer:
      'ZNT Towing offers 24/7 roadside assistance in Lake Stevens and Snohomish County, including jump-starts, spare tire changes, fuel delivery, vehicle lockouts, and preliminary checks. Call +1 (425) 524-8826 to discuss whether on-site assistance or towing fits your vehicle issue.',
    requiresDestination: false,
    typicalSituations: [
      'Unexpected dashboard warning lights or sudden stop',
      'Vehicle stuck in a driveway or parking stall',
      'Uncertain whether on-site help or a tow is needed',
    ],
    prepChecklist: [
      'Brief summary of symptoms (no-crank, flat tire, warning lights, lockout)',
      'Exact parked location (driveway, shoulder, shopping center, or garage)',
      'Vehicle year, make, and model',
      'Callback phone number where you can be reached cleanly',
    ],
    faqs: [
      {
        question: 'What roadside assistance services does ZNT Towing provide?',
        answer:
          'ZNT Towing handles battery jump-starts, flat tire assistance, fuel delivery, vehicle lockout help, and preliminary diagnostic checks across Lake Stevens and Snohomish County.',
      },
      {
        question: 'What if I am unsure whether I need roadside help or a tow truck?',
        answer:
          'You can ask our Virtual Roadside Assistant or call +1 (425) 524-8826 directly to describe your symptoms so our team can confirm the best next step.',
      },
      {
        question: 'Is a destination address required for roadside assistance?',
        answer:
          'No destination address is needed when your vehicle only requires on-site roadside help. If towing becomes necessary later, you can confirm a shop or home address then.',
      },
    ],
    image: '/images/service-roadside.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'jump-start-assistance',
    name: 'Jump-Start Assistance',
    category: 'roadside',
    shortDescription:
      'Battery boost assistance when your car will not crank in a driveway, workplace lot, or roadside pullout.',
    detailedDescription:
      'Request battery jump-start assistance for dead or weak 12V batteries. Share your vehicle make, model, year, and parking accessibility so we can prepare appropriately.',
    quickAnswer:
      'If your 12V car battery is dead in Lake Stevens or nearby Snohomish County, call ZNT Towing 24/7 at +1 (425) 524-8826 for jump-start assistance. Share whether the vehicle is nose-in, backed in, or inside a garage so the service vehicle can access battery terminals safely.',
    requiresDestination: false,
    typicalSituations: [
      'Interior or headlights left on overnight',
      'Cold Pacific Northwest morning no-start condition',
      'Clicking starter or dim dashboard electronics',
    ],
    prepChecklist: [
      'Whether the front hood is accessible (parked nose-in vs. backed-in)',
      'Vehicle make/model/year (or whether battery is trunk/under-seat mounted)',
      'Low-clearance garage or gated lot entry instructions if applicable',
      'Exact address and callback phone number',
    ],
    faqs: [
      {
        question: 'Why does parking orientation matter for jump-start assistance?',
        answer:
          'Knowing if your car is parked nose-in against a wall or inside a tight stall helps ZNT Towing plan safe booster positioning and cable reach before arrival.',
      },
      {
        question: 'Can you help hybrid or trunk-battery vehicles that will not power on?',
        answer:
          'Share your vehicle make, model, and year when calling +1 (425) 524-8826 so we can review manufacturer jump-post locations and confirm service suitability.',
      },
      {
        question: 'What if my car still will not stay running after a jump-start?',
        answer:
          'If a bad alternator or starter prevents the vehicle from running safely, ZNT Towing can discuss towing options to a repair shop.',
      },
    ],
    image: '/images/service-jumpstart.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'flat-tire-assistance',
    name: 'Flat Tire Assistance',
    category: 'roadside',
    shortDescription:
      'Help with spare tire installation or getting your vehicle safely moved if no usable spare is available.',
    detailedDescription:
      'Let us know if you have a serviceable spare tire and wheel lock key, or if the vehicle needs towing to a tire shop.',
    quickAnswer:
      'Need flat tire help in Lake Stevens, Marysville, or Everett? Call ZNT Towing at +1 (425) 524-8826 with your location, which tire is flat, and whether you have an inflated spare tire and wheel lock key ready so we can arrange a spare change or tow.',
    requiresDestination: false,
    typicalSituations: [
      'Puncture or sidewall blowout on local roads',
      'Damaged rim or missing lug wrench',
      'Safe spare swap in a parking lot or shoulder',
    ],
    prepChecklist: [
      'Confirm whether your vehicle carries a usable spare tire (not just a sealant kit)',
      'Locate your wheel lock key adapter if your wheels use locking lug nuts',
      'Note which tire is damaged and whether the shoulder is level and wide',
      'Identify a nearby tire shop if no spare tire is present',
    ],
    faqs: [
      {
        question: 'What if my vehicle came with no spare tire or my spare is flat?',
        answer:
          'Many newer vehicles omit spare tires. If you do not have an inflated spare or have a broken wheel stud, ZNT Towing can discuss towing your vehicle to a local tire center.',
      },
      {
        question: 'Why should I locate my wheel lock key before calling?',
        answer:
          'Aftermarket or factory locking lug nuts cannot be safely removed without the matching key socket, typically stored in the glovebox or trunk tray.',
      },
      {
        question: 'Is it safe to wait inside a vehicle on a narrow highway shoulder?',
        answer:
          'On busy corridors like SR 9, US 2, or I-5, step safely behind a guardrail well away from traffic whenever possible and call 911 if your lane is unsafe.',
      },
    ],
    image: '/images/service-tire-fuel.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'fuel-delivery',
    name: 'Fuel Delivery',
    category: 'roadside',
    shortDescription:
      'Emergency fuel delivery when you run out of gas before reaching a station near Lake Stevens.',
    detailedDescription:
      'Request emergency fuel delivery with your exact location and fuel type (regular unleaded, premium, or diesel) so we can review and confirm your request.',
    quickAnswer:
      'If you ran out of gas near Lake Stevens, SR 9, or US 2, turn on your hazard lights, pull safely off the road, and call ZNT Towing 24/7 at +1 (425) 524-8826. Specify your exact fuel grade (regular unleaded, premium, or diesel) and location for prompt assistance.',
    requiresDestination: false,
    typicalSituations: [
      'Ran dry on SR 9 or highway off-ramps',
      'Inaccurate fuel gauge reading',
      'Stranded in a commercial lot after hours',
    ],
    prepChecklist: [
      'Exact fuel grade required (regular unleaded, premium, or diesel)',
      'Exact highway exit, milepost, or parking lot address',
      'Confirm capless fuel funnel is available if your vehicle uses one',
      'Keep hazard lights on and remain clear of live traffic lanes',
    ],
    faqs: [
      {
        question: 'What fuel details must I provide when requesting fuel delivery?',
        answer:
          'Always specify whether your vehicle uses regular unleaded gasoline, premium gasoline, or diesel fuel before dispatch is confirmed.',
      },
      {
        question: 'Where around Lake Stevens can ZNT Towing deliver emergency fuel?',
        answer:
          'ZNT Towing serves Lake Stevens and nearby Snohomish County routes including Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls.',
      },
      {
        question: 'What if the car will not restart even after adding fuel?',
        answer:
          'If fuel pump priming or another issue prevents restarting, we can help coordinate towing to a repair facility.',
      },
    ],
    image: '/images/service-fuel.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'vehicle-lockout',
    name: 'Vehicle Lockout',
    category: 'roadside',
    shortDescription:
      'Lockout assistance when keys are locked inside the cabin or trunk of your vehicle.',
    detailedDescription:
      'Share your vehicle year, make, model, and location to request non-destructive vehicle entry assistance. Photo ID and vehicle registration verification may be required on site.',
    quickAnswer:
      'Locked your keys inside your car in Lake Stevens or Snohomish County? Call ZNT Towing 24/7 at +1 (425) 524-8826 with your vehicle year, make, model, and parked location. Please have photo ID and proof of ownership/registration accessible once the vehicle is unlocked.',
    requiresDestination: false,
    typicalSituations: [
      'Keys locked inside the passenger cabin',
      'Fob battery failed with keys locked in trunk',
      'Accidental lock during errands or school pickup',
    ],
    prepChecklist: [
      'Vehicle year, make, model, and whether keys are in the cabin or trunk',
      'Photo ID and access to vehicle registration once opened',
      'Let our team know immediately if a child or pet is locked inside (call 911 first)',
      'Exact parking stall, store entrance, or residential street address',
    ],
    faqs: [
      {
        question: 'What should I do if a child or pet is locked inside a vehicle?',
        answer:
          'Call 911 immediately if a child, infant, or pet is locked inside a vehicle, especially in warm or freezing weather, before making any other call.',
      },
      {
        question: 'Do I need identification for vehicle lockout assistance?',
        answer:
          'Yes. Photo ID and vehicle registration or proof of authorization may be required on site to protect vehicle owners.',
      },
      {
        question: 'Can you assist with keys locked inside a shopping center lot in Lake Stevens?',
        answer:
          'Yes. Share the parking area landmark or cross streets such as Frontier Village, Lundeen Pkwy, or residential streets when calling +1 (425) 524-8826.',
      },
    ],
    image: '/images/service-lockout.jpg',
    defaultEnabled: true,
  },
  {
    slug: 'vehicle-diagnostics',
    name: 'Vehicle Diagnostics',
    category: 'roadside',
    shortDescription:
      'Preliminary on-site check to help determine whether your vehicle needs a tow or basic roadside help.',
    detailedDescription:
      'Request preliminary vehicle diagnostics information when experiencing no-start or warning indicator issues. Final mechanical repairs are performed by qualified repair facilities.',
    quickAnswer:
      'ZNT Towing offers preliminary on-site checks in Lake Stevens to help assess no-start, battery, or warning indicator issues before deciding between roadside assistance or a tow. Call +1 (425) 524-8826; full mechanical diagnosis and repairs are completed by qualified automotive repair shops.',
    requiresDestination: false,
    typicalSituations: [
      'Check engine light or sudden no-crank condition',
      'Determining battery vs. alternator or starter issue',
      'Evaluating whether a tow to a shop is required',
    ],
    prepChecklist: [
      'Describe active dashboard warning lights or recent noises before stalling',
      'Note whether the starter clicks, cranks slowly, or stays silent',
      'Vehicle year, make, model, and mileage if known',
      'Preferred repair shop name in case a tow is the safest option',
    ],
    faqs: [
      {
        question: 'Does ZNT Towing perform full engine or transmission repairs on the roadside?',
        answer:
          'No. ZNT Towing provides preliminary checks to assess whether roadside help or towing is appropriate; mechanical repairs are performed by qualified automotive repair shops.',
      },
      {
        question: 'When is preliminary diagnostics useful before requesting a tow?',
        answer:
          'When you are unsure whether a dead 12V battery or a deeper mechanical/electrical failure stopped your vehicle, sharing symptoms with our team helps determine the right response.',
      },
      {
        question: 'Can I still arrange a tow if preliminary checks show it is not drivable?',
        answer:
          'Yes. You can coordinate towing from your parked spot to a local Lake Stevens or Snohomish County repair shop.',
      },
    ],
    image: '/images/service-diagnostics.jpg',
    defaultEnabled: true,
  },
];

export interface ServiceAreaHub {
  id: string;
  name: string;
  cityTitle: string;
  county: string;
  corridors: string;
  localHighways: string[];
  landmarks: string[];
  zipCodes: string[];
  lat: number;
  lng: number;
  notes: string;
  quickAnswer: string;
  faqs: ServiceFaqItem[];
}

export const SERVICE_AREAS: ServiceAreaHub[] = [
  {
    id: 'lake-stevens',
    name: 'Lake Stevens (Primary Base)',
    cityTitle: 'Lake Stevens, WA',
    county: 'Snohomish County',
    corridors: 'SR 9, SR 204, Frontier Village, Lundeen Pkwy',
    localHighways: ['WA-9 (SR 9)', 'WA-204 (SR 204)', '20th St SE', 'Lundeen Pkwy', 'Grade Rd'],
    landmarks: ['Frontier Village', 'Lake Stevens Civic Center', 'Lundeen Park', 'Davies Beach', 'North Cove Park'],
    zipCodes: ['98258'],
    lat: 48.0195,
    lng: -122.0785,
    notes: 'Listed address: 11324 21st Pl NE, Lake Stevens, WA 98258.',
    quickAnswer:
      'ZNT Towing is based directly in Lake Stevens at 11324 21st Pl NE, Lake Stevens, WA 98258, with listed operating hours of 24 hours, 7 days. Call +1 (425) 524-8826 for local vehicle towing, emergency recovery, jump-starts, flat tire help, fuel delivery, and lockout assistance across ZIP code 98258.',
    faqs: [
      {
        question: 'Where is ZNT Towing located in Lake Stevens, Washington?',
        answer:
          'ZNT Towing lists its primary business address at 11324 21st Pl NE, Lake Stevens, WA 98258, USA.',
      },
      {
        question: 'What corridors around Lake Stevens does ZNT Towing cover?',
        answer:
          'Service requests cover SR 9, SR 204, Frontier Village, Lundeen Pkwy, 20th St SE, Soper Hill, and lakeside neighborhoods throughout Lake Stevens.',
      },
      {
        question: 'How can I reach ZNT Towing in Lake Stevens 24/7?',
        answer:
          'Call +1 (425) 524-8826 directly any time, or use our Virtual Roadside Assistant to organize your vehicle and location details beforehand.',
      },
    ],
  },
  {
    id: 'marysville',
    name: 'Marysville, WA',
    cityTitle: 'Marysville, WA',
    county: 'Snohomish County',
    corridors: 'I-5, State Ave, Smokey Point Blvd, SR 528',
    localHighways: ['I-5', 'WA-528 (4th St)', 'WA-529', 'State Ave', '88th St NE'],
    landmarks: ['Marysville Civic Center', 'Ebey Waterfront Park', 'Cedarcrest Municipal Corridor', 'Jennings Park'],
    zipCodes: ['98270', '98271'],
    lat: 48.0518,
    lng: -122.1771,
    notes: 'Neighboring coverage north and west of Lake Stevens.',
    quickAnswer:
      'ZNT Towing serves Marysville, WA (ZIP codes 98270 and 98271) from its nearby Lake Stevens base just east across SR 9 and Sunnyside Blvd. Call +1 (425) 524-8826 24/7 for vehicle towing, jump-starts, lockouts, fuel delivery, or tire help along I-5, State Ave, and SR 528.',
    faqs: [
      {
        question: 'Does ZNT Towing handle towing and roadside calls in Marysville, WA?',
        answer:
          'Yes. Marysville is directly neighboring our Lake Stevens base, covering State Ave, I-5 exits, SR 528, and Smokey Point commercial zones.',
      },
      {
        question: 'What information helps confirm a Marysville highway pickup quickly?',
        answer:
          'Share whether you are northbound or southbound on I-5 or an exact cross street along State Ave or 4th St, along with your vehicle model and destination.',
      },
      {
        question: 'Can I request battery or lockout help in a Marysville parking lot?',
        answer:
          'Yes. Call +1 (425) 524-8826 with the store or parking lot address and our team will review your roadside request directly.',
      },
    ],
  },
  {
    id: 'everett',
    name: 'Everett, WA',
    cityTitle: 'Everett, WA',
    county: 'Snohomish County',
    corridors: 'I-5, US 2 Trestle, Evergreen Way, Broadway',
    localHighways: ['I-5', 'US 2 Trestle', 'WA-526 (Boeing Freeway)', 'WA-529', 'Evergreen Way'],
    landmarks: ['Everett Station', 'Naval Station Everett Vicinity', 'Everett Mall Way', 'Hewitt Ave Trestle'],
    zipCodes: ['98201', '98203', '98204', '98208'],
    lat: 47.979,
    lng: -122.2021,
    notes: 'West across the US 2 trestle and Hewitt Ave corridor.',
    quickAnswer:
      'ZNT Towing supports towing and roadside assistance requests across Everett, WA (98201, 98203, 98204, 98208), connected directly to Lake Stevens via the US 2 trestle and SR 204. Call +1 (425) 524-8826 24/7 for towing, transport, or roadside help along I-5, Evergreen Way, and Broadway.',
    faqs: [
      {
        question: 'Does ZNT Towing serve Everett and the US 2 trestle corridor?',
        answer:
          'Yes. Everett is directly west of Lake Stevens via SR 204 and US 2, and ZNT Towing handles towing and roadside requests across central, north, and south Everett.',
      },
      {
        question: 'What safety step is essential if my car stalls near the US 2 trestle or I-5 in Everett?',
        answer:
          'Never walk across elevated bridge or interstate traffic lanes. Remain safely protected or clear behind barriers, call 911 if your vehicle blocks traffic, and call +1 (425) 524-8826.',
      },
      {
        question: 'Can ZNT Towing deliver vehicles to Everett repair shops or dealerships?',
        answer:
          'Yes. Point-to-point towing and vehicle transport can drop off at auto repair facilities, tire centers, or dealerships throughout Everett and Snohomish County.',
      },
    ],
  },
  {
    id: 'snohomish',
    name: 'Snohomish, WA',
    cityTitle: 'Snohomish, WA',
    county: 'Snohomish County',
    corridors: 'SR 9, Bickford Ave, US 2, Avenue D',
    localHighways: ['WA-9 (SR 9)', 'US 2', 'Bickford Ave', 'Avenue D', 'Machias Rd'],
    landmarks: ['Historic Downtown Snohomish', 'Snohomish Station', 'Blackmans Lake', 'Harvey Field Vicinity'],
    zipCodes: ['98290', '98296'],
    lat: 47.9129,
    lng: -122.0982,
    notes: 'South along SR 9 and historic Snohomish corridors.',
    quickAnswer:
      'ZNT Towing covers Snohomish, WA (98290, 98296) south along SR 9, Bickford Ave, US 2, and historic First Street / Avenue D. Call +1 (425) 524-8826 24/7 for vehicle towing, emergency recovery, lockouts, jump-starts, flat tire changes, or fuel delivery.',
    faqs: [
      {
        question: 'Does ZNT Towing cover SR 9 between Lake Stevens and Snohomish?',
        answer:
          'Yes. SR 9 connects Lake Stevens and Snohomish directly, including Bickford Ave, Machias Rd, and surrounding rural and commercial roads.',
      },
      {
        question: 'Can ZNT Towing assist vehicles at Snohomish shopping centers or residential driveways?',
        answer:
          'Yes. Share your parking lot location or residential driveway clearance details when calling +1 (425) 524-8826.',
      },
      {
        question: 'Are jump-starts and lockout help available in Snohomish after hours?',
        answer:
          'ZNT Towing lists 24/7 operating hours and accepts towing and roadside calls across Snohomish any day of the week.',
      },
    ],
  },
  {
    id: 'monroe',
    name: 'Monroe, WA',
    cityTitle: 'Monroe, WA',
    county: 'Snohomish County',
    corridors: 'US 2, SR 522, Fryelands Blvd',
    localHighways: ['US 2', 'WA-522 (SR 522)', 'WA-203 (SR 203)', 'Fryelands Blvd SE'],
    landmarks: ['Evergreen State Fair Park', 'Lake Tye Park', 'Downtown Monroe Main St', 'Skykomish River Bridge'],
    zipCodes: ['98272'],
    lat: 47.8554,
    lng: -121.971,
    notes: 'East along US 2 and the Skykomish Valley gateway.',
    quickAnswer:
      'ZNT Towing serves Monroe, WA (98272) along US 2, SR 522, SR 203, Fryelands Blvd, and Skykomish Valley routes. Call +1 (425) 524-8826 24/7 to arrange local towing, transport, or roadside assistance in Monroe.',
    faqs: [
      {
        question: 'Does ZNT Towing operate along US 2 and SR 522 in Monroe?',
        answer:
          'Yes. ZNT Towing handles towing and roadside requests across Monroe, Fryelands Blvd, US 2, and SR 522 interchanges.',
      },
      {
        question: 'Can ZNT Towing haul a disabled vehicle from Monroe to a Lake Stevens or Everett shop?',
        answer:
          'Yes. Point-to-point vehicle towing and transport can relocate your vehicle from Monroe to any chosen shop or address in Snohomish County.',
      },
      {
        question: 'What details help when calling from US 2 near Monroe?',
        answer:
          'Note eastbound vs. westbound direction, nearest exit or cross street (such as Fryelands Blvd or Chain Lake Rd), and your vehicle drivetrain.',
      },
    ],
  },
  {
    id: 'arlington',
    name: 'Arlington, WA',
    cityTitle: 'Arlington, WA',
    county: 'Snohomish County',
    corridors: 'SR 9, I-5, Smokey Point, Olympic Ave',
    localHighways: ['WA-9 (SR 9)', 'I-5', 'WA-530 (SR 530)', '172nd St NE (Smokey Point)', 'Olympic Ave'],
    landmarks: ['Smokey Point Corridor', 'Arlington Municipal Airport Vicinity', 'Downtown Olympic Ave', 'Stillaguamish Valley'],
    zipCodes: ['98223'],
    lat: 48.1987,
    lng: -122.1251,
    notes: 'Northbound SR 9 and Smokey Point commercial corridor.',
    quickAnswer:
      'ZNT Towing serves Arlington, WA (98223) along northbound SR 9, Smokey Point (172nd St NE), I-5, SR 530, and Olympic Ave. Call +1 (425) 524-8826 24/7 to confirm towing, vehicle transport, or roadside assistance availability.',
    faqs: [
      {
        question: 'Does ZNT Towing cover Arlington and Smokey Point?',
        answer:
          'Yes. We serve northbound SR 9, Smokey Point Blvd, 172nd St NE, I-5 corridors, and downtown Arlington.',
      },
      {
        question: 'What roadside help can ZNT Towing provide in Arlington?',
        answer:
          'Available services include jump-start assistance, flat tire changes (with usable spare), emergency fuel delivery, vehicle lockouts, and vehicle towing.',
      },
      {
        question: 'Can I organize my Arlington towing details before placing a phone call?',
        answer:
          'Yes. Use the online request summary form or Virtual Roadside Assistant to gather your pickup spot, vehicle info, and destination first.',
      },
    ],
  },
  {
    id: 'granite-falls',
    name: 'Granite Falls, WA',
    cityTitle: 'Granite Falls, WA',
    county: 'Snohomish County',
    corridors: 'SR 92, Mountain Loop Hwy',
    localHighways: ['WA-92 (SR 92)', 'Mountain Loop Hwy', 'Stanley St', 'Granite Ave'],
    landmarks: ['Downtown Granite Falls', 'Perrone Creek Corridor', 'Mountain Loop Gateway'],
    zipCodes: ['98252'],
    lat: 48.0837,
    lng: -121.9693,
    notes: 'Northeast along SR 92 from Lake Stevens.',
    quickAnswer:
      'ZNT Towing covers Granite Falls, WA (98252) directly northeast from Lake Stevens along SR 92 and the Mountain Loop Highway gateway. Call +1 (425) 524-8826 24/7 to check availability for towing, emergency recovery intake, jump-starts, or lockouts.',
    faqs: [
      {
        question: 'How close is ZNT Towing to Granite Falls, WA?',
        answer:
          'Granite Falls connects directly southwest to our Lake Stevens base via SR 92, making it a primary neighboring service corridor.',
      },
      {
        question: 'What if cell reception is limited further east on Mountain Loop Highway?',
        answer:
          'Note exact mileposts or trailhead landmarks while you have signal, pull safely off the roadway, and call +1 (425) 524-8826 (or 911 in an emergency).',
      },
      {
        question: 'Can ZNT Towing transport vehicles from Granite Falls to Lake Stevens or Everett repair shops?',
        answer:
          'Yes. Share your pickup spot in Granite Falls and target repair shop address when calling to coordinate transport.',
      },
    ],
  },
];

export type EnabledServicesMap = Record<string, boolean>;

export interface BusinessSettings {
  enabledServices: EnabledServicesMap;
}

export function getDefaultEnabledServices(): EnabledServicesMap {
  const map: EnabledServicesMap = {};
  for (const s of SERVICE_CATALOG) {
    map[s.slug] = s.defaultEnabled;
  }
  return map;
}

export function getDefaultBusinessSettings(): BusinessSettings {
  return {
    enabledServices: getDefaultEnabledServices(),
  };
}

export function formatBusinessDateTime(isoOrDate: string | Date | number): string {
  try {
    const date = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(date.getTime())) return 'Pending timestamp';
    return new Intl.DateTimeFormat('en-US', {
      timeZone: BUSINESS_INFO.timezone,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(date);
  } catch {
    return 'Pending timestamp';
  }
}

export function getBusinessDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_INFO.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}${month}${day}`;
}

export function getBusinessTodayIso(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_INFO.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function generateBookingId(date: Date = new Date()): string {
  const datePart = getBusinessDateKey(date);
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(6);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < bytes.length; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `ZNT-${datePart}-${suffix}`;
}
