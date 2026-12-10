import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBusinessDateTime,
  generateBookingId,
  getDefaultBusinessSettings,
  getDefaultEnabledServices,
  SERVICE_AREAS,
  SERVICE_CATALOG,
} from './business';
import {
  buildFaqSchema,
  buildLocalBusinessSchema,
  buildLocationSchema,
  buildPageMetadata,
  buildServiceSchema,
  getAllRoutes,
} from './seo';
import {
  detectImmediateDanger,
  FIELD_LIMITS,
  validateBookingPayload,
} from './validation';

test('validateBookingPayload accepts valid towing request with destination', () => {
  const result = validateBookingPayload({
    customerName: 'Jordan Miller',
    phone: '(425) 555-0192',
    service: 'Vehicle Towing',
    vehicleMake: 'Subaru',
    vehicleModel: 'Outback',
    vehicleYear: '2021',
    vehicleType: 'SUV / Crossover',
    pickupAddress: '9100 Frontier Cir, Lake Stevens, WA',
    destination: 'Everett Auto Clinic, Everett, WA',
    preferredDate: '2026-12-08',
    preferredTime: '17:30',
    problemDescription: 'Transmission will not shift into drive.',
    source: 'ai_chatbot',
  });
  assert.equal(result.valid, true);
  if (result.valid) {
    assert.equal(result.data.source, 'ai_chatbot');
    assert.equal(result.data.vehicleYear, '2021');
  }
});

test('validateBookingPayload requires destination for towing and transport services', () => {
  const result = validateBookingPayload({
    customerName: 'Jordan Miller',
    phone: '4255550192',
    service: 'Emergency Towing',
    vehicleMake: 'Honda',
    vehicleModel: 'Civic',
    vehicleYear: '2019',
    vehicleType: 'Sedan',
    pickupAddress: 'SR 9 & Market Pl, Lake Stevens, WA',
    destination: '',
    preferredDate: '2026-12-08',
    preferredTime: 'Now',
    problemDescription: 'Engine stalled and will not restart.',
  });
  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.ok(result.errors.destination);
  }
});

test('validateBookingPayload allows roadside assistance without destination', () => {
  const result = validateBookingPayload({
    customerName: 'Taylor Brooks',
    phone: '425-555-0144',
    service: 'Jump-Start Assistance',
    vehicleMake: 'Toyota',
    vehicleModel: 'RAV4',
    vehicleYear: '2020',
    vehicleType: 'SUV / Crossover',
    pickupAddress: 'Lundeen Park, Lake Stevens, WA',
    destination: '',
    preferredDate: '2026-12-08',
    preferredTime: '18:00',
    problemDescription: 'Battery dead after leaving lights on.',
  });
  assert.equal(result.valid, true);
});

test('validateBookingPayload blocks disabled service in business settings', () => {
  const enabled = getDefaultEnabledServices();
  enabled['vehicle-diagnostics'] = false;

  const result = validateBookingPayload(
    {
      customerName: 'Taylor Brooks',
      phone: '425-555-0144',
      service: 'Vehicle Diagnostics',
      vehicleMake: 'Ford',
      vehicleModel: 'F-150',
      vehicleYear: '2018',
      vehicleType: 'Pickup Truck',
      pickupAddress: 'Lake Stevens, WA',
      destination: '',
      preferredDate: '2026-12-08',
      preferredTime: '19:00',
      problemDescription: 'Check engine light flashing.',
    },
    enabled
  );
  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.match(result.errors.service, /currently unavailable/i);
  }
});

test('getDefaultBusinessSettings enables all services by default', () => {
  const settings = getDefaultBusinessSettings();
  assert.equal(settings.enabledServices['vehicle-towing'], true);
  assert.equal(settings.enabledServices['roadside-assistance'], true);
});

test('generateBookingId generates unique valid IDs', () => {
  const id1 = generateBookingId(new Date('2026-12-08T16:00:00-08:00'));
  const id2 = generateBookingId(new Date('2026-12-08T16:00:00-08:00'));
  assert.notEqual(id1, id2);
  assert.match(id1, /^ZNT-20261208-[A-Z0-9]{6}$/);
  assert.ok(FIELD_LIMITS.idRegex.test(id1));
});

test('detectImmediateDanger flags safety emergencies', () => {
  assert.equal(
    detectImmediateDanger('My car is on fire in the middle of I-5 and someone is injured'),
    true
  );
  assert.equal(
    detectImmediateDanger('My car has a flat tire in the Target parking lot'),
    false
  );
});

test('formatBusinessDateTime formats in Pacific Time (America/Los_Angeles)', () => {
  const formatted = formatBusinessDateTime('2026-12-09T00:39:00.000Z');
  assert.match(formatted, /Dec 08, 2026/);
  assert.match(formatted, /PST|PDT/);
});

test('SERVICE_CATALOG uses unique images across every service and never duplicates hero banner', () => {
  const images = SERVICE_CATALOG.map((service) => service.image);
  const uniqueImages = new Set(images);
  assert.equal(uniqueImages.size, SERVICE_CATALOG.length);
  assert.equal(uniqueImages.has('/images/hero-flatbed.jpg'), false);
});

test('getAllRoutes exposes 20+ unique crawlable URLs across services, locations, and guides', () => {
  const routes = getAllRoutes();
  assert.ok(routes.length >= 26, `Expected at least 26 routes, got ${routes.length}`);
  const paths = routes.map((r) => r.path);
  assert.equal(new Set(paths).size, routes.length);
});

test('Every service and Snohomish County location builds valid AEO/GEO schemas and metadata', () => {
  const businessSchema = buildLocalBusinessSchema();
  assert.equal(businessSchema.telephone, '+1 (425) 524-8826');
  assert.equal(businessSchema.hasOfferCatalog.itemListElement.length, SERVICE_CATALOG.length);

  for (const service of SERVICE_CATALOG) {
    assert.ok(service.quickAnswer.length > 40);
    assert.ok(service.faqs.length >= 3);
    const schema = buildServiceSchema(service);
    assert.equal(schema['@type'], 'Service');
    const faqSchema = buildFaqSchema(service.faqs);
    assert.equal(faqSchema['@type'], 'FAQPage');
  }

  for (const area of SERVICE_AREAS) {
    assert.ok(area.quickAnswer.length > 40);
    assert.ok(area.faqs.length >= 3);
    const locSchema = buildLocationSchema(area);
    assert.equal(locSchema['@type'], 'AutomotiveBusiness');
    const meta = buildPageMetadata({
      title: `Towing in ${area.cityTitle}`,
      description: area.quickAnswer,
      path: `/locations/${area.id}`,
      lat: area.lat,
      lng: area.lng,
    });
    assert.ok(meta.alternates?.canonical);
    assert.ok(meta.other?.['geo.position']);
  }
});
