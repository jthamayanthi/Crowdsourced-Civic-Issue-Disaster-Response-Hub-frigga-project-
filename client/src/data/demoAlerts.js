// Demo alerts shown only when the database has no live alerts (or the API is unreachable).
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

export const demoAlerts = [
  { _id: 'demo-1', demo: true, severity: 'critical', active: true, region: 'Chennai, Tamil Nadu', createdAt: hoursAgo(1),
    title: 'Flood warning: heavy rainfall',
    message: 'Very heavy rain expected over the next 24 hours. Low-lying areas such as Velachery and Mudichur may see waterlogging. Move vehicles to higher ground and avoid underpasses.' },
  { _id: 'demo-2', demo: true, severity: 'warning', active: true, region: 'Cuddalore to Nagapattinam coast', createdAt: hoursAgo(5),
    title: 'Cyclone watch for the coast',
    message: 'A low-pressure system over the Bay of Bengal may intensify. Fishermen are advised not to venture into the sea. Keep a charged phone, torch and drinking water ready.' },
  { _id: 'demo-3', demo: true, severity: 'warning', active: true, region: 'OMR and ECR, Chennai', createdAt: hoursAgo(9),
    title: 'Traffic diversion due to waterlogging',
    message: 'Several stretches are slow-moving after heavy showers. Use alternate routes and follow traffic police updates before travelling.' },
  { _id: 'demo-4', demo: true, severity: 'info', active: true, region: 'Velachery, Chennai', createdAt: hoursAgo(14),
    title: 'Relief camp now open',
    message: 'A relief camp with food, drinking water and medical aid is open at the Corporation school hall. Families needing shelter can walk in at any time.' },
];

export default demoAlerts;
