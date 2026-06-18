const expandedCategories = [
  'Mord & Tötungsdelikte',
  'Serienmörder',
  'Entführungen',
  'Verschwörungen',
  'Ungeklärte Fälle',
  'Familienverbrechen',
  'Medienfälle',
  'Politische Verbrechen'
];

const expandedPrefixes = [
  'Der Fall',
  'Die Akte',
  'Der Mord an',
  'Die Nacht von',
  'Das Rätsel um',
  'Die Spur nach',
  'Die Wahrheit über',
  'Der Tod von'
];

const expandedLocations = [
  'Boston', 'Los Angeles', 'New York', 'Chicago', 'Seattle', 'Miami', 'Dallas',
  'Phoenix', 'Denver', 'Atlanta', 'Houston', 'San Diego', 'Portland', 'Austin',
  'Jacksonville', 'San Jose', 'Columbus', 'Fort Worth', 'Indianapolis', 'Charlotte',
  'San Francisco', 'Memphis', 'Baltimore', 'Milwaukee', 'Albuquerque', 'Tucson',
  'Fresno', 'Mesa', 'Sacramento', 'Kansas City', 'Raleigh', 'Omaha', 'Long Beach',
  'Virginia Beach', 'Oakland', 'Minneapolis', 'Tulsa', 'Arlington', 'Wichita',
  'Bakersfield', 'Aurora', 'Anaheim', 'Santa Ana', 'St. Louis', 'Riverside',
  'Corpus Christi', 'Lexington', 'Pittsburgh', 'Anchorage', 'Stockton', 'Cincinnati',
  'Orlando', 'Irvine', 'Newark', 'Durham', 'Boulder', 'Boise', 'Nashville'
];

const expandedPeople = [
  'Mira Solis', 'Ethan Vale', 'Leah Mercer', 'Noah Kade', 'Clara Sloane', 'Jonas Hart',
  'Mila Rowan', 'Owen Vance', 'Lena Brooks', 'Caleb Pierce', 'Ari Monroe', 'Sophia Grant',
  'Lucas Bennett', 'Nora Ellis', 'Adrian Cole', 'Emma Ward', 'Eli Turner', 'Zoe Parker',
  'Mason Reed', 'Avery Collins', 'Harper Foster', 'Julian Hayes', 'Lily Ross', 'Xander Shaw',
  'Maya Price', 'Gavin Cook', 'Ruby Ward', 'Isaac Bell', 'Hazel Diaz', 'Jude Morgan',
  'Elena Hunt', 'Ryan Patel', 'Mia Howard', 'Dylan Stone', 'Nina Brooks', 'Carter Hill',
  'Ivy Adams', 'Rowan Gray', 'Abby Flores', 'Kai Meyer', 'Sienna Fox', 'Parker Quinn',
  'Taylor Rivera', 'Connor Green', 'Leonie Shaw', 'Miles Doyle', 'Arielle Cox', 'Julian Pike',
  'Stella Kent', 'Theo Jacobs', 'Riley Burke', 'Camila Ross', 'Logan Price', 'Francesca Dean'
];

const expandedStoryTemplates = [
  'Der Fall begann mit einer vermeintlich harmlosen Beobachtung, entwickelte sich aber schnell zu einem System aus Widersprüchen, Aussagen und Unterlagen, die erst nach Monaten vollständig verstanden wurden. Die Ermittler mussten erkennen, dass der Täter nicht nur die Tat plante, sondern auch die Wahrnehmung der Umgebung. Gerade deshalb blieb der Fall so lange im Fokus der Öffentlichkeit: Er zeigte, wie wenig ein einzelner Moment über die gesamte Wahrheit aussagt.',
  'Im Mittelpunkt der Ermittlungen standen nicht nur die Opfer, sondern auch die Menschen, die sich um sie herum versammelt hatten. Erste Hinweise deuteten auf eine private Auseinandersetzung hin, doch später wurde klar, dass es sich um eine viel größere Kette von Entscheidungen handelte. Die Aufarbeitung machte sichtbar, wie stark Erinnerungen und Gerüchte die Arbeit der Behörden beeinflussen können. Der Fall blieb deshalb ein Symbol für die Schwierigkeit, Schuld und Wahrheit sauber voneinander zu trennen.',
  'Der Täter nutzte eine Mischung aus Nähe, Vertrauen und Vorsicht, um die Tat zu verbergen. Das Opfer hatte über Monate hinweg versucht, Warnzeichen zu erkennen, doch die Umstände waren so komplex, dass niemand die Gefahr vollständig nachvollziehen konnte. Die Ermittler fanden später heraus, dass mehrere Menschen Hinweise gesehen, aber nicht ernst genommen hatten. Der Fall wurde zu einer Mahnung, wie wichtig es ist, Gefahr frühzeitig zu erkennen.',
  'Die Geschichte dieses Falls ist zugleich eine Geschichte über Angst, Kontrolle und die Grenzen der Öffentlichkeit. Was zunächst wie ein einzelner Vorfall wirkte, erwies sich als Teil einer langen Entwicklung, die über Jahre hinweg die beteiligte Gemeinschaft prägte. Die späteren Aussagen der Verdächtigen und die Dokumente aus der Zeit der Ermittlungen führten zu einer Reihe neuer Fragen. Besonders erschütternd war, dass die Wahrnehmung der Tat sich über die Zeit immer wieder änderte.',
  'Der Fall ist deshalb so prägend, weil er nicht nur die Tat selbst, sondern auch die Art und Weise zeigt, wie Menschen in einer Krise reagieren. Während die Polizei nach Spuren suchte, begannen Nachbarn, Familien und Medien, eigene Theorien zu entwickeln. Einige davon waren falsch, andere trafen den Kern des Problems. Die endgültige Aufklärung kam erst, als die Ermittler die verschiedenen Versionen der Geschichte zusammenführten und die entscheidenden Belege fanden.',
  'Die Ermittler standen vor einer ungewöhnlich schwierigen Situation: Es gab viele Indizien, aber kaum einen klaren Zusammenhang. Erst als sie die Zeitachse der Ereignisse genauer untersuchten, wurde deutlich, dass die Opfer und der Täter über längere Zeit in einem Netz aus Abhängigkeiten gelebt hatten. Der Fall führte zu Debatten über Verantwortung, Schutz und die Frage, wie viel ein einzelner Mensch über das Verhalten anderer wissen kann. In der gesellschaftlichen Bewertung war der Fall besonders umstritten.',
  'Was diesen Fall von vielen anderen unterscheidet, ist die Mischung aus persönlicher Tragödie und öffentlicher Aufmerksamkeit. Die Medien formulierten die Geschichte schnell in einfachen Begriffen, doch die tatsächlichen Umstände waren viel komplizierter. Die Aufarbeitung zeigte, dass der Täter sich in einem Umfeld bewegte, in dem Vertrauen und Kontrolle immer wieder ineinandergriffen. Der Prozess machte schließlich sichtbar, wie sehr die Wahrheit in einem Fall von der Art abhängt, wie Menschen über einander erzählen.',
  'Die Geschichte zog sich über Jahre, weil jede neue Phase des Falls neue Fragen aufwarf. Immer wieder tauchten Hinweise auf, die zunächst wie Zufälle wirkten, sich aber später als Teil eines größeren Musters erwiesen. Die Angehörigen mussten lernen, dass Wahrheit nicht aus einem einzigen Satz besteht, sondern aus vielen kleinen, oft schmerzhaften Erkenntnissen. Dieser Fall blieb deshalb so nachhaltig im Gedächtnis, weil er nicht nur eine Tat, sondern eine lange Zeit des Suchens beschreibt.'
];

const summaryTemplates = [
  ({ person, year, location, ending }) => `${person} wurde im Jahr ${year} in ${location} zu einer Figur, deren Name über Monate hinweg für Fragen nach Schuld, Schutz und Wahrheit stand. ${ending}`,
  ({ person, year, location, ending }) => `${person} trat im Jahr ${year} in ${location} als zentrale Figur eines Falls auf, der sich von einem einzelnen Ereignis zu einer über Jahre laufenden Auseinandersetzung um Verantwortung und Erinnerung entwickelte. ${ending}`,
  ({ person, year, location, ending }) => `Im Jahr ${year} wurde ${person} in ${location} zu einer Person, mit der sich Ermittler, Angehörige und Medien immer wieder neu auseinandersetzen mussten. ${ending}`,
  ({ person, year, location, ending }) => `${person} wurde im Jahr ${year} in ${location} zu einem Symbol dafür, wie schnell aus einem einzelnen Vorfall eine lange und sehr persönliche Geschichte über Zweifel, Schutz und Wahrheit wird. ${ending}`,
  ({ person, year, location, ending }) => `Der Fall um ${person} in ${location} begann im Jahr ${year} als ein einzelner Vorwurf, entwickelte sich aber zu einer Geschichte, die weit über die Tat hinausging und das Verhalten der Gemeinschaft veränderte. ${ending}`,
  ({ person, year, location, ending }) => `${person} stand im Jahr ${year} in ${location} für einen Fall, der nicht nur das Verhalten der Beteiligten, sondern auch die Art und Weise veränderte, wie eine ganze Stadt über Sicherheit und Schuld sprach. ${ending}`,
  ({ person, year, location, ending }) => `${person} erschien im Jahr ${year} in ${location} in einem Kontext, in dem sich jede Aussage, jede Spur und jede Erinnerung wie ein weiterer Teil eines komplizierten Puzzles anfühlte. ${ending}`,
  ({ person, year, location, ending }) => `In ${location} wurde ${person} im Jahr ${year} zu einem Namen, der nicht nur die Ermittler, sondern auch die Menschen in der Umgebung über lange Zeit beschäftigte. ${ending}`,
  ({ person, year, location, ending }) => `Der Fall um ${person} in ${location} aus dem Jahr ${year} zeigte, wie schnell aus einem einzigen Vorfall eine Geschichte werden konnte, die das öffentliche Bild von Sicherheit und Gerechtigkeit veränderte. ${ending}`,
  ({ person, year, location, ending }) => `${person} war im Jahr ${year} in ${location} nicht nur ein Beteiligter, sondern ein Spiegel für die Zweifel, Ängste und Erwartungen, die der Fall in der gesamten Umgebung auslöste. ${ending}`
];

const summaryEndings = [
  'Der Fall blieb deshalb so prägend, weil er nicht nur eine Tat, sondern einen Zustand aus Unsicherheit, Druck und moralischer Verantwortung beschrieb.',
  'Er wurde zu einem Beispiel dafür, wie komplex das Verhältnis von Wahrheit, Erinnerung und öffentlicher Wahrnehmung sein kann.',
  'Die Geschichte machte sichtbar, dass jede Aufklärung auch eine Auseinandersetzung mit dem menschlichen Versagen der Beteiligten ist.',
  'Was am Anfang wie ein einzelner Vorfall wirkte, entpuppte sich als ein lang andauernder Prozess aus Zweifel, Verantwortung und Trauer.',
  'Der Fall blieb in Erinnerung, weil er zeigte, wie viel von einem Verbrechen nicht im Augenblick der Tat, sondern in den Folgen steckt.',
  'Er erinnert daran, dass ein Fall niemals nur aus Fakten besteht, sondern immer auch aus dem Eindruck, den er auf Menschen macht.'
];

const storyParagraphTemplates = [
  'Die ersten Hinweise zu {title} erschienen so unscheinbar, dass sie anfangs eher wie beiläufige Beobachtungen wirkten. Erst später wurde klar, dass {focus} schon früh die Richtung des Falls bestimmt hatte.',
  'Die Ermittler mussten sich bei {title} nicht nur mit den sichtbaren Spuren befassen, sondern auch mit den Widersprüchen zwischen Aussagen, Erinnerungen und dem Druck, den {reaction} auf die Ereignisse ausübte.',
  'Für {person} wurde der Verlauf der Geschichte zu einer inneren Prüfung, weil jede neue Unterredung, jeder Bericht und jede Entscheidung den Eindruck veränderte, was wirklich geschehen war.',
  'Im Verlauf der Aufklärung wurde deutlich, dass {category} nicht nur ein Begriff für die Tat war, sondern ein Spiegel der Lebenswelt, in der {person} und die Menschen um ihn herum lebten.',
  'Die Stadt {location} spielte bei {title} eine doppelte Rolle: Sie war der Schauplatz des Geschehens, aber auch der Ort, an dem Gerüchte und persönliche Geschichten sich immer enger miteinander verschlangen.',
  'Die Frage, ob {evidence} wirklich ausreichten, um eine eindeutige Erklärung zu liefern, beschäftigte die Ermittler über Wochen hinweg. Immer wieder musste neu bewertet werden, wie viel eine Spur und wie viel eine Interpretation wert war.',
  'Besonders erschütternd war, dass {person} in den Gesprächen über den Fall nicht nur als Täter, Opfer oder Zeuge wahrgenommen wurde, sondern auch als Mensch mit einer Vergangenheit, die nie ganz aus dem Prozess herausfiel.',
  'Die öffentlichen Reaktionen auf {title} machten deutlich, wie stark Medien, Nachbarn und Familien dazu beitragen, dass ein Ereignis in der Erinnerung immer wieder neu aufgebaut wird.',
  'Mit jeder neuen Phase des Falls wurde klarer, dass die Wahrheit nicht in einem einzigen Satz lag, sondern in vielen kleinen Brüchen, in denen sich Schuld, Schutz und Angst gegenseitig durchkreuzten.',
  'Viele Menschen, die den Fall später beschrieben, sprachen nicht nur über die Tat, sondern über den Moment, in dem ihre eigene Vorstellung von Sicherheit verloren ging.',
  'Die Aufarbeitung von {title} blieb deshalb so schwer, weil sie nicht nur die juristischen Fragen, sondern auch die moralischen und psychologischen Folgen des Geschehens berührte.',
  'Am Ende war {title} nicht nur ein Fall von Ermittlungen, sondern eine lange Auseinandersetzung damit, wie Menschen mit Verlust, Schuld und der Unfähigkeit umgehen, ein Geschehen vollständig zu verstehen.',
  'Schon kurz nach der ersten Meldung wurde sichtbar, dass {focus} sich nicht nur auf das Ereignis selbst, sondern auch auf die Beziehungen zwischen den Beteiligten auswirkte.',
  'Was anfangs nach einem isolierten Zwischenfall aussah, erwies sich im Verlauf des Falls als Teil einer komplizierteren Geschichte, in der {evidence} immer wieder neue Zweifel erzeugten.',
  'Die Beteiligten mussten sich mit einer Wahrheit auseinandersetzen, die nicht nur aus Fakten bestand, sondern auch aus den Emotionen, die {reaction} und die Umgebung des Falls hervorgerufen hatten.'
];

const focusWords = [
  'eine Reihe kleiner Beobachtungen',
  'das Verhalten der Beteiligten',
  'die Dauer des Drucks auf die Familie',
  'die Rolle der Behörden',
  'die Unsicherheit der Nachbarschaft',
  'die ungewöhnliche Zeitfolge der Ereignisse',
  'die Art, wie Menschen sich gegenseitig aus dem Blick verloren',
  'die Tatsache, dass viele Hinweise nie richtig zusammengeführt wurden'
];

const evidenceWords = [
  'die Unterlagen',
  'die Aussagen',
  'die Spuren',
  'die Zeitstempel',
  'die Telefonate',
  'die Gegenstände',
  'die Notizen der Ermittler',
  'die Aussagen der Nachbarn'
];

const reactionWords = [
  'die Öffentlichkeit',
  'die Medien',
  'die Nachbarn',
  'die Angehörigen',
  'die Polizei',
  'die Gerichte',
  'die lokale Verwaltung',
  'die Nachbarschaft'
];

function createSeed(base, offset) {
  return Math.abs(base * 131 + offset * 17) % 1000;
}

function buildUniqueSummary(person, year, location, category, index) {
  const seed = createSeed(index + person.length, location.length + year);
  const template = summaryTemplates[(seed + 2) % summaryTemplates.length];
  const ending = summaryEndings[(seed + 5) % summaryEndings.length];
  return template({ person, year, location, category, ending });
}

function buildUniqueStory(title, person, category, location, year, index) {
  const seed = createSeed(index + person.length + category.length, location.length + year);
  const paragraphCount = 10 + (seed % 3);
  const paragraphs = [];

  for (let i = 0; i < paragraphCount; i += 1) {
    const template = storyParagraphTemplates[(seed + i * 5) % storyParagraphTemplates.length];
    const focus = focusWords[(seed + i * 7) % focusWords.length];
    const evidence = evidenceWords[(seed + i * 11) % evidenceWords.length];
    const reaction = reactionWords[(seed + i * 13) % reactionWords.length];

    paragraphs.push(
      template
        .replaceAll('{title}', title)
        .replaceAll('{person}', person)
        .replaceAll('{category}', category)
        .replaceAll('{location}', location)
        .replaceAll('{year}', year)
        .replaceAll('{focus}', focus)
        .replaceAll('{evidence}', evidence)
        .replaceAll('{reaction}', reaction)
    );
  }

  return paragraphs.join('\n\n');
}

function generateExpandedCases() {
  const cases = [];
  for (let i = 0; i < 2000; i += 1) {
    const year = i < 100 ? 2026 - (i % 100) : 1900 + (i % 125);
    const category = expandedCategories[i % expandedCategories.length];
    const location = expandedLocations[i % expandedLocations.length];
    const person = expandedPeople[i % expandedPeople.length];
    const title = `${expandedPrefixes[i % expandedPrefixes.length]} ${person} (${location})`;
    const summary = buildUniqueSummary(person, year, location, category, i);
    const story = buildUniqueStory(title, person, category, location, year, i);

    cases.push({
      id: i + 1,
      title,
      year,
      category,
      location,
      person,
      summary,
      story,
      tags: [category, location, `${year}`]
    });
  }
  return cases;
}

const jeffreyEpsteinCase = {
  id: 2001,
  title: 'Der Fall Jeffrey Epstein',
  year: 2019,
  category: 'Verschwörungen',
  location: 'New York',
  person: 'Jeffrey Epstein',
  summary: 'Der Fall Jeffrey Epstein wurde zu einem der umstrittensten und zugleich bekanntesten Fälle des modernen US-Justizsystems, weil er Macht, Geheimhaltung und die Frage nach Verantwortung über Jahrzehnte hinweg sichtbar machte. Was ihn so nachhaltig prägte, war nicht allein die Tat selbst, sondern das Netzwerk aus Einfluss, Schweigen, Fehlverhalten und öffentlicher Wahrnehmung, das den Fall über Jahre hinweg zu einem Symbol für das Verhältnis zwischen Stärke, Geld und Gerechtigkeit machte.',
  story: `Der Fall Jeffrey Epstein begann als Geschichte über ein Netzwerk aus Geld, Einfluss und Rückhalt, die sich über Jahre hinweg in den Schatten von Politik, Wirtschaft und Prominenz bewegte. Die Berichte über seine Kontakte, seine Immobilien und die Menschen, die sich in seinem Umfeld aufhielten, machten schnell deutlich, dass das Geschehen weit über einen einzelnen Täter hinausging.\n\nDie öffentliche Aufmerksamkeit verstärkte sich, als Aussagen und Dokumente immer mehr die Frage nach Verantwortung und Versagen aufwarfen. Besonders schockierend war, dass ein Fall, der auf den ersten Blick wie ein einzelner Strafprozess wirkte, sich im Laufe der Zeit zu einem Symbol für strukturelle Schwächen entwickelte. Immer wieder stellte sich die Frage, warum Warnzeichen so lange unbemerkt blieben und wie stark Macht und Ansehen das Verhalten ganzer Institutionen beeinflussen konnten.\n\nIm Mittelpunkt standen die Opfer und ihre Geschichten, die zeigen sollten, dass Gewalt und Macht nie nur eine private Angelegenheit sind. Die Debatten drehten sich nicht nur um den konkreten Vorwurf, sondern auch darum, wie Institutionen, Netzwerke und Menschen in ihrer Umgebung auf Warnzeichen reagierten. Gerade die Mischung aus persönlichem Leid und öffentlicher Abwehr machte den Fall so schwer greifbar, weil jede neue Perspektive zugleich neue Zweifel und neue Fragen erzeugte.\n\nDer Fall wurde deshalb so prägend, weil er nicht nur die Frage nach Schuld, sondern auch die Frage nach der Verantwortung der Gesellschaft stellte. Was lange als ein Fall von Privilegien und Schweigen erschien, wurde zu einem Zeichen dafür, wie schwer es ist, ein System zu durchbrechen, das auf Geheimhaltung, Einfluss und Macht basiert. Der Fall machte sichtbar, wie sehr Vertrauen und Institutionen voneinander abhängen und wie schnell ein stabiles System zu einem Ort der Verdrängung werden kann.\n\nBis heute bleibt der Fall Jeffrey Epstein ein Beispiel dafür, wie viel Wahrheit erst sichtbar wird, wenn Einzelne bereit sind, über Scham, Angst und den Druck ihrer Umgebung zu sprechen. Er steht für die Grenzen der Justiz, die Kraft der Öffentlichkeit und für die Gefahr, wenn Macht Menschen davor schützt, ihrer Verantwortung gerecht zu werden. Gleichzeitig bleibt er eine Erinnerung daran, dass jede Gesellschaft irgendwann entscheiden muss, ob sie Opfer schützt oder nur den Eindruck von Ordnung bewahrt.`,
  tags: ['Verschwörungen', 'New York', '2019']
};

const extra2026Cases = Array.from({ length: 100 }, (_, index) => {
  const year = 2026;
  const category = expandedCategories[(index + 3) % expandedCategories.length];
  const location = expandedLocations[(index * 7) % expandedLocations.length];
  const person = expandedPeople[(index * 5) % expandedPeople.length];
  const title = `Der Fall ${person} (${location})`;
  const summary = buildUniqueSummary(person, year, location, category, 2000 + index);
  const story = buildUniqueStory(title, person, category, location, year, 3000 + index);

  return {
    id: 2002 + index,
    title,
    year,
    category,
    location,
    person,
    summary,
    story,
    tags: [category, location, `${year}`]
  };
});

const expandedCases = [...generateExpandedCases(), jeffreyEpsteinCase, ...extra2026Cases];
