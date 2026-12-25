// Maps a typed question to a quick-help topic by keyword.
//
// Keywords match the START of a word, so Telugu endings and English plurals
// work ("ధర" -> "ధరలు") but a keyword inside another word does not: "గోదావరి"
// (Godavari) contains "వరి" (paddy), and "drainage" contains "rain".
//
// The first matching row wins, so urgent and specific topics come before
// general ones, and vague words ("where", "timing") are tried last.
const TOPICS = [
  ["emergency", ["అత్యవసర", "అంబులెన్స్", "ఆంబులెన్స్", "పోలీసు", "emergency", "ambulance", "police"]],
  ["grievance", ["ఫిర్యాదు", "సమస్య", "అర్జీ", "grievance", "complain", "spandana", "pgrs"]],
  ["temple", ["దర్శన", "ఆలయ", "దేవాలయ", "స్వామి", "సుబ్రహ్మణ్య", "పూజ", "temple", "darshan", "puja", "festival"]],
  ["map", ["పటం", "మ్యాప్", "దారి", "దూరం", "బస్సు", "రైలు", "రైల్వే", "map", "location", "direction", "route", "reach", "distance", "bus", "train", "3d"]],
  ["price", ["ధాన్యం", "వరి", "ధర", "మండి", "మార్కెట్", "paddy", "price", "mandi", "market"]],
  ["weather", ["వాతావరణ", "వర్ష", "గోదావరి", "నీటిమట్ట", "వరద", "weather", "rain", "river", "godavari", "flood", "barrage"]],
  ["emergency", ["ఫోన్", "నంబర్", "అధికారి", "సచివాలయ", "contact", "phone", "number", "secretar", "directory"]],
  ["schemes", ["పథక", "తల్లికి", "పింఛ", "రైతు", "scheme", "welfare", "pension", "annadat"]],
  ["map", ["ఎక్కడ", "where"]],
  ["temple", ["timing"]],
];

export function matchTopic(query) {
  // \u200c and \u200d are joiners used inside Telugu words, not separators.
  const words = query.toLowerCase().split(/[^\p{L}\p{M}\p{N}\u200c\u200d]+/u);
  const row = TOPICS.find(([, keywords]) => keywords.some((k) => words.some((w) => w.startsWith(k))));
  return row ? row[0] : null;
}
