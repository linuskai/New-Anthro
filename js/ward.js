/* Hospital Escape 3D · the two worst things that can happen on the ward: an attending who "only needs a minute",
   and a nurse who needs an IV line placed. Both cost real game time. */

// ---------- the attending: three rounds, every answer costs something ----------
/* more rounds, picked now and then instead of the classic ones */
const OA_MORE = [[
  { q: "„Kollege! Kurze Frage: Lieben Sie Ihren Beruf?“ Er wartet nicht auf die Antwort. „Wunderbar. Dann wird Ihnen der Samstag gefallen.“", options: [
    opt("„Ich liebe meinen Beruf. Nicht den Samstag.“", () => say("„Das ist dasselbe.“ Er trägt dich ein. Mit Herzchen.", pen({ duties: 1 }))),
    opt("„Ich liebe meine Familie.“", () => say("„Die Klinik IST Ihre Familie. Fragen Sie die Geschäftsführung.“", pen({ mins: 6 }))),
    bluff("„Samstag habe ich Hochzeit.“", .35, "„Ihre eigene? … Na gut. Aber nur dieses eine Mal.“", "„Ihre? Schon wieder? Das war doch letzten Monat.“", { duties: 1 })] },
  { q: "Er hält dir sein Handy hin. „Mein neues Boot. Finanziert durch Ihre Überstunden. Kleiner Scherz.“ Es ist kein Scherz.", options: [
    opt("„Schönes Boot.“", () => say("„Nicht wahr? Es heißt ‚Bereitschaft‘. Wie Sie am Wochenende.“", pen({ mins: 5, duties: 1 }))),
    opt("„Wo ist meine Kabine?“", () => say("Er lacht laut. Zu laut. Dann gibt er dir drei Briefe. „Zum Lachen gibt's Arbeit.“", pen({ tasks: ["3 Briefe (Lach-Strafe)"] }))),
    breakFree(25, "Während er Fotos vom Bootsmotor zeigt, gehst du einfach. Er merkt es erst bei Foto 41.")] },
  { q: "„Ich habe gehört, Sie hatten heute Pause. Wie lange?“ Er zückt einen Taschenrechner.", options: [
    opt("„Sieben Minuten.“", () => say("„Sieben! Das sind fast zwei Prozent Ihrer Tagesarbeitszeit. Unverschämt.“ Er rechnet laut weiter.", pen({ mins: 9 }))),
    opt("„Ich hatte keine Pause.“", () => say("„Dann sind Sie ja ausgeruht.“ Logik des Hauses.", pen({ mins: 4 }))),
    opt("„Ich war auf Toilette.“", () => say("„Zweimal. Ich habe gezählt.“ Er notiert es. Im Ordner „Leistungsträger?“", pen({ nerves: 1 })))] },
  { q: "„Neues Leitbild: ‚Der Mensch im Mittelpunkt‘. Sie sind ein Mensch. Also stehen Sie im Mittelpunkt. Von allem.“", options: [
    opt("„Kann ich auch am Rand stehen?“", () => say("„Am Rand stehen die Teilzeitkräfte. Wollen Sie Teilzeit? Haha. Nein.“", pen({ mins: 5 }))),
    opt("„Wer hat sich das ausgedacht?“", () => say("„Eine Unternehmensberatung. Für 400.000 Euro. Dafür haben wir die Kaffeemaschine gestrichen.“", pen({ mins: 4 }))),
    opt("Applaudieren.", () => free("Er ist so gerührt, dass er vergisst, was er wollte. Du gehst rückwärts."))] },
  { q: "„Sie sind ja jung. Sie brauchen keinen Schlaf. Schlaf ist was für Leute mit Tarifvertrag.“", options: [
    opt("„Ich HABE einen Tarifvertrag.“", () => say("„Ja, aber nicht mit mir.“", pen({ mins: 6 }))),
    opt("„Dann schlafe ich eben im Dienst.“", () => say("„Gerne! Im Nachtdienst. Diese Woche dreimal.“", pen({ duties: 2 }))),
    bluff("„Der Betriebsrat hört mit.“", .5, "Er schaut sich hektisch um. Du nutzt die Sekunde.", "„Der Betriebsrat? Das ist mein Schwager.“", { mins: 8 })] },
], [
  { q: "„Kleine Bitte: Sie übernehmen ab morgen die Qualitätssicherung. Das ist eine Ehre. Und unbezahlt. Also doppelt Ehre.“", options: [
    opt("„Ich fühle mich geehrt.“", () => say("„Sehr gut. Die erste Sitzung ist heute um 19 Uhr. Kurz. Drei Stunden.“", pen({ mins: 10, tasks: ["QM-Sitzung 19 Uhr"] }))),
    opt("„Ich verzichte auf die Ehre.“", () => say("„Das geht nicht. Die Ehre hat schon zugesagt.“", pen({ tasks: ["Qualitätssicherung (Ehrenamt)"] }))),
    opt("„Wer hat das bisher gemacht?“", () => say("„Dr. Kurz. Er ist jetzt in der Reha. Burnout. Aber sehr gut dokumentiert.“", pen({ nerves: 1 })))] },
  { q: "„Die Patientin in Zimmer 9 ist sehr zufrieden mit Ihnen. Deshalb bekommen Sie jetzt auch Zimmer 10 bis 22.“", options: [
    opt("„Danke, glaube ich.“", () => say("„Gern. Leistung muss sich lohnen. Mit mehr Leistung.“", pen({ tasks: ["Zi. 10–22"], mins: 4 }))),
    opt("„Kann ich unzufriedener werden?“", () => say("„Versuchen Sie's. Dann bekommen Sie die Beschwerdestelle.“", pen({ mins: 6 }))),
    breakFree(30, "Du rufst „Zimmer 9 klingelt!“ und rennst. Zimmer 9 hat nicht geklingelt. Egal.")] },
  { q: "„Ich bräuchte von Ihnen einen Vortrag für die Chefarzt-Runde. Morgen. Thema: ‚Warum wir keine Überstunden haben‘.“", options: [
    opt("„Das wird ein kurzer Vortrag.“", () => say("„Genau. Zehn Folien. Mit Grafiken. Und Ihrer Unterschrift.“", pen({ tasks: ["Vortrag „Keine Überstunden“"], mins: 5 }))),
    opt("„Darf ich die Wahrheit sagen?“", () => say("„Natürlich! Auf Folie 1. Dann löschen wir Folie 1.“", pen({ mins: 7 }))),
    opt("„Ich habe keine Folienvorlage.“", () => say("„Die Vorlage ist im Intranet. Seit 2015 kaputt. Bauen Sie sie neu.“", pen({ tasks: ["Folienvorlage reparieren"], mins: 4 })))] },
  { q: "„Wir messen jetzt Ihre Effizienz. Mit dieser App.“ Sie heißt „Schritte“. Du hast heute 23.000.", options: [
    opt("„23.000 Schritte, nicht schlecht.“", () => say("„Zu viele. Wer viel läuft, hat zu wenig Patienten pro Quadratmeter.“", pen({ mins: 6 }))),
    opt("„Die zählt auch die Treppe zur Kantine.“", () => say("„Die Kantine ist geschlossen. Was machen Sie da?“ Verhör, 9 Minuten.", pen({ mins: 9 }))),
    opt("Das Handy in den Wäschewagen werfen.", () => free("Die App zählt jetzt Waschgänge. Du bist plötzlich hocheffizient."))] },
  { q: "„Die Geschäftsführung bedankt sich für Ihren Einsatz. Hier ist Ihr Geschenk.“ Ein Kugelschreiber mit Logo. Er schreibt nicht.", options: [
    opt("„Er schreibt nicht.“", () => say("„Wie unsere Gehaltsabrechnung. Ein Kunstwerk.“", pen({ mins: 3 }))),
    opt("„Danke, ich bin gerührt.“", () => say("„Gut. Dann unterschreiben Sie hier, dass Sie ihn erhalten haben.“ Mit welchem Stift?", pen({ mins: 5, tasks: ["Empfangsbestätigung Kuli"] }))),
    opt("„Kann ich stattdessen Urlaub haben?“", () => say("Er lacht so laut, dass zwei Patienten aufwachen. Die wollen jetzt dich.", pen({ tasks: ["2 wache Patienten"], nerves: 1 })))] },
], [
  { q: "„Ihr Dienstplan für Dezember: Weihnachten, weil Sie ja keine Kinder haben. Silvester, weil Sie ja keine Freunde haben.“", options: [
    opt("„Woher wissen Sie das?“", () => say("„Ich lese Ihre Arztbriefe. Da steht viel über Einsamkeit.“", pen({ duties: 1, nerves: 1 }))),
    opt("„Ich habe Freunde!“", () => say("„Dann bringen Sie sie mit. Wir brauchen Leute.“", pen({ duties: 1 }))),
    bluff("„Ich kündige.“", .45, "Er wird kreidebleich. „Machen wir doch … Ostern draus?“ Du gehst.", "„Haha. Kündigungsfrist sechs Monate. Sechs Weihnachten.“ Er lacht über seine eigene Rechnung.", { duties: 2 })] },
  { q: "„Ein Rat von Herzen: Wer früh geht, kommt nie weit. Ich bin nie früh gegangen. Und schauen Sie, wo ich heute bin.“ Er steht unter einer kaputten Neonröhre.", options: [
    opt("„Im Flur.“", () => say("„… Im Flur der KARRIERE.“ Er räuspert sich. „Gehen Sie. Bevor ich es mir anders überlege.“", [], 1)),
    opt("„Wo denn?“", () => say("„Oberarzt. Seit 19 Jahren.“ Stille. Für einen Moment tut er dir leid. Für genau einen.", pen({ mins: 4 }))),
    opt("„Inspirierend.“", () => free("Er ist so geschmeichelt, dass er dir einen schönen Abend wünscht. Zum ersten Mal seit 2006."))] },
  { q: "„Sie wollen gehen? Bitte. Ich sage nur: Leute, die gehen, nennen wir hier ‚Verlust‘. In der Bilanz.“", options: [
    opt("„Dann bin ich gern ein Verlust.“", () => free("„Ein ABSCHREIBUNGSFALL!“, ruft er dir nach. Klingt wie Freiheit.")),
    opt("„Und Leute, die bleiben, sind ein Gewinn?“", () => say("„Nein. Fixkosten.“ Er geht kopfschüttelnd. Du auch.", [], 1)),
    opt("„Ich bleibe noch fünf Minuten.“", () => say("Es werden 50. Es werden immer 50.", pen({ mins: 20 })))] },
  { q: "„Bevor Sie gehen: Teamfoto für die Homepage. ‚Glückliche Mitarbeitende‘. Lächeln Sie.“", options: [
    opt("Lächeln.", () => say("Der Fotograf braucht 34 Versuche. Dein Lächeln macht Überstunden.", pen({ mins: 10 }))),
    opt("„Ich bin nicht glücklich.“", () => say("„Dann eben ‚Mitarbeitende‘. Das Glück retuschieren wir rein.“", pen({ mins: 4 }))),
    opt("Aus dem Bild laufen.", () => free("Auf der Homepage sieht man jetzt einen verwischten Kittel. Er wird Mitarbeiter des Monats."))] },
  { q: "„Okay, gehen Sie. Aber denken Sie dran: Die Patienten brauchen Sie. Ich brauche Sie. Die Excel braucht Sie.“ Er meint vor allem die Excel.", options: [
    opt("„Die Excel kommt klar.“", () => free("„Die Excel kommt NIE klar!“ Er hält sie wie ein Baby. Du gehst.")),
    opt("„Ich brauche auch mich.“", () => say("Er blinzelt. Er hat diesen Satz noch nie gehört. Er muss sich setzen. Du nutzt das.", [], 1)),
    opt("„Dann komme ich morgen um 6.“", () => say("„5:30. Für die Excel.“", pen({ mins: 3, tasks: ["5:30 Excel"] })))] },
]];
const oaRound = (classic, i) => Math.random() < .55 ? pick(OA_MORE[i]) : classic;
function oberarztDialog(e) {
  const goal = run.route && run.route !== "stay" ? mission() : null;
  const s1 = pick([
    { q: "„Ah, Kollege! Gut, dass ich Sie noch erwische. Nur gaaanz kurz.“ Er stellt sich zwischen dich und den Flur. Er hat das geübt.", options: [
      opt("„Ich habe eigentlich Feierabend.“", () => say("„Feierabend.“ Er wiederholt das Wort, als hätte er es noch nie gehört. Dann lacht er. Sehr lange.", pen({ mins: 8 }))),
      opt("„Natürlich, Herr Oberarzt.“", () => say("„So mag ich das.“ Er holt sich erst mal einen Kaffee. Du wartest.", pen({ mins: 6 }))),
      bluff("„Ich werde im Schockraum gebraucht!“", .3, "Er tritt zur Seite. „Gehen Sie. Wir reden morgen. Um 6:30.“", "„Der Schockraum ist leer. Ich komme gerade von da.“ Er legt dir die Hand auf die Schulter. Fest.", { mins: 12, nerves: 1 })] },
    { q: "„Wissen Sie, was ich in Ihrem Alter gemacht habe? 36-Stunden-Dienste. Danach Forschung. Und ich war DANKBAR.“", options: [
      opt("„Das war bestimmt hart.“", () => say("„Hart? Es war WUNDERBAR.“ Er erzählt dir von 1994. Von jedem einzelnen Dienst.", pen({ mins: 14 }))),
      opt("„Und heute haben Sie Rückenschmerzen.“", () => say("Er hält inne. Dann trägt er dich für Silvester ein. Mit Kugelschreiber. Nicht radierbar.", pen({ duties: 1, mins: 4 }))),
      opt("Nicken. Einfach nicken.", () => say("Du nickst 11 Minuten lang. Dein Nacken hat jetzt auch Burnout.", pen({ mins: 11, energy: 10 })))] },
    { q: "Er schaut auf die Uhr. Dann auf dich. „17 Uhr und Sie haben noch Jacke an? Haben Sie etwa vor zu GEHEN?“", options: [
      opt("„Nein, mir ist nur kalt.“", () => say("„Gut. Dann können Sie ja noch die Aufnahmen machen. Die sind warm.“", pen({ mins: 6, tasks: ["2 Aufnahmen (ZNA)"] }))),
      opt("„Doch.“", () => say("Stille. Er notiert sich etwas. Du weißt nicht, was. Das ist das Schlimmste.", pen({ nerves: 1, mins: 4 }))),
      breakFree(20, "Du drehst dich um und gehst. Hinter dir: „WIR SPRECHEN UNS NOCH!“ Ihr sprecht euch noch.")] },
    { q: "„Sie sehen müde aus.“ Er mustert dich von oben bis unten. „Das ist gut. Müdigkeit ist nur Schwäche, die den Körper verlässt.“", options: [
      opt("„Ich bin seit 31 Stunden wach.“", () => say("„31? Süß. Ich war 1997 mal 74 Stunden wach. Bei einer Lebertransplantation. Ich habe dabei habilitiert.“", pen({ mins: 9 }))),
      opt("„Danke, Sie auch.“", () => say("Er lacht nicht. Er schreibt nur etwas auf. In ein Notizbuch mit der Aufschrift „PERSONALGESPRÄCHE“.", pen({ nerves: 1, mins: 3 }))),
      opt("Gähnen. Laut.", () => say("„Gähnen ist ansteckend. Auch Faulheit. Ich setze Sie besser auf den Nachtdienst, da stecken Sie niemanden an.“", pen({ duties: 1 })))] },
    { q: "„Ah, der Kollege mit der Work-Life-Balance.“ Er spricht das Wort aus wie eine Geschlechtskrankheit.", options: [
      opt("„Life ist hier eher ein Gerücht.“", () => say("„Gute Einstellung! Das schreibe ich in Ihre Beurteilung. Unter ‚Belastbarkeit‘. Mit Fragezeichen.“", pen({ mins: 6 }))),
      opt("„Balance ist wichtig für die Patientensicherheit.“", () => say("„Für die Patientensicherheit ist wichtig, dass jemand da ist. Sie zum Beispiel. Bis morgen früh.“", pen({ mins: 8, tasks: ["Patientensicherheit (bis morgen früh)"] }))),
      bluff("„Mein Psychologe sagt, ich soll Grenzen setzen.“", .4, "Er tritt einen Schritt zurück. Psychologen machen ihm Angst. Sie dokumentieren.", "„Sagen Sie Ihrem Psychologen, er kann gern Samstag für Sie einspringen.“", { duties: 1, mins: 4 })] }]);
  const s2 = pick([
    { q: "„Drei Kleinigkeiten: die Briefe von Zimmer 4 bis 19, die Angehörigen in Zimmer 7, und morgen halten Sie die Fortbildung. Thema: Effizienz.“", options: [
      opt("„Alles klar.“", () => say("„Wusste ich's doch.“ Er klopft dir auf die Schulter. Es klingt wie ein Stempel.", pen({ mins: 5, tasks: ["Briefe Zi. 4–19", "Angehörige Zi. 7", "Fortbildung „Effizienz“"] }))),
      opt("„Nur die Briefe.“", () => say("„Die Fortbildung übernehmen Sie trotzdem. Freiwillig.“ Er betont „freiwillig“ wie eine Diagnose.", pen({ mins: 5, tasks: ["Briefe Zi. 4–19"], duties: 1 }))),
      opt("„Das schaffe ich nicht.“", () => say("„Das sagt jeder. Und dann schafft es jeder.“ Er lächelt wie ein Kalender ohne Feiertage.", pen({ mins: 6, nerves: 1, tasks: ["Briefe Zi. 4–19", "Fortbildung „Effizienz“"] })))] },
    { q: "„Ihre Arztbriefe. Ich habe sie korrigiert.“ Er reicht dir einen Stapel. Mehr Rot als Weiß. Auf Seite 1 steht nur: „Nein.“", options: [
      opt("„Ich schaue sie jetzt mit Ihnen durch.“", () => say("140 Anmerkungen. Bei 38 steht „siehe oben“. Oben steht „siehe unten“.", pen({ mins: 18 }))),
      opt("„Ich mache sie morgen neu.“", () => say("„Heute. Morgen ist Version 8 fällig.“", pen({ mins: 4, tasks: ["Arztbriefe neu (Version 7)"] }))),
      opt("„Die hat die KI geschrieben.“", () => say("„Dann korrigiert die KI eben auch. Bis morgen. Sie sind die KI.“ Er lacht nicht.", pen({ nerves: 1, tasks: ["140 Anmerkungen einarbeiten"] })))] },
    { q: "„Kurze Frage zur Visite morgen, 6:30. Sie stellen alle 34 Patienten vor. Auswendig. Mit Laborwerten. Und dem Kalium von gestern.“", options: [
      opt("„Kalium von gestern war 4,1.“", () => say("„4,2. Aber ich mag Ihren Mut.“ Er gibt dir die Liste trotzdem. Doppelseitig.", pen({ mins: 8, tasks: ["34 Patienten auswendig lernen"] }))),
      opt("„Kann das nicht der PJler?“", () => say("„Jonas? Jonas macht schon die Visite von Station 3. Und die von 4. Er weint, aber er macht sie.“", pen({ mins: 6, duties: 1 }))),
      opt("„Ich hab morgen frei.“", () => say("„Hatten Sie.“ Zwei Wörter. Ein ganzer Urlaub.", pen({ duties: 1, nerves: 1 })))] },
    { q: "„Ihr Kollege Dr. Kurz ist krank. Wieder. Sie übernehmen seine Patienten, seine Briefe und seinen Dienst. Und seine Brötchen-Schulden beim Bäcker.“", options: [
      opt("„Selbstverständlich.“", () => say("„Sehen Sie, deshalb sind Sie mein Lieblings-Assistent. Mein einziger, aber trotzdem.“", pen({ mins: 6, tasks: ["Patienten von Dr. Kurz", "Briefe von Dr. Kurz"], duties: 1 }))),
      opt("„Ist er wirklich krank?“", () => say("„Er hat ein Attest. Von Dr. Glatt. Dermatologie. Diagnose: ‚Teint fahl‘.“ Du übernimmst trotzdem.", pen({ mins: 8, tasks: ["Patienten von Dr. Kurz"] }))),
      opt("„Dann werde ich auch krank.“", () => say("„Gute Idee. Aber erst nach Ihrem Dienst. Krankheit ist im Dienstplan nicht vorgesehen.“", pen({ nerves: 1, duties: 1 })))] },
    { q: "Er hält dir sein Handy hin. „Lesen Sie mal die Mail vom Controlling vor. Laut. Damit es alle hören.“ Die Mail heißt: „Ihre Station: Kostenausreißer“.", options: [
      opt("Vorlesen.", () => say("„… insbesondere die Ärztin bzw. der Arzt mit den meisten Überstunden verursacht Kosten.“ Das bist du. Alle schauen dich an. Er nickt zufrieden.", pen({ nerves: 1, mins: 7 }))),
      opt("„Mein Akku ist leer. Und meine Augen.“", () => say("„Dann lese ich vor.“ Er liest sehr langsam. Mit Betonung. Mit Pausen. 14 Minuten.", pen({ mins: 14 }))),
      opt("Das Handy fallen lassen. Aus Versehen.", () => say("Das Display zerspringt. Sein Gesicht auch. „Das ziehe ich Ihnen vom Fortbildungsbudget ab.“ Ihr Fortbildungsbudget war 0 €. Jetzt ist es −899 €.", pen({ nerves: 2 })))] }]);
  const s3 = pick([
    { q: "„Und, mal ganz offen: Wo sehen Sie sich in fünf Jahren?“", options: [
      opt("„Hier. Natürlich.“", () => say("Er strahlt. Er glaubt es. Du fast auch. Das ist das Traurigste an diesem Abend.", pen({ mins: 6 }))),
      opt(goal ? `„Ehrlich gesagt: ${goal.title}.“` : "„Ehrlich gesagt: zu Hause.“", () => say("„Dann können Sie ja vorher noch Weihnachten machen.“ Er trägt dich ein. Und Silvester, als Bonus.", pen({ duties: 2 }))),
      opt("„Ich sehe mich gar nicht. Ich bin zu müde.“", () => say("„Das nennt man Resilienz.“ Er empfiehlt dir ein Buch. Er hat es geschrieben.", pen({ mins: 10, nerves: 1 })))] },
    { q: "„Ach, und bevor ich's vergesse: Samstag. Sie wissen schon.“ Er weiß, dass du es weißt. Du weißt, dass er es weiß.", options: [
      opt("„Ja.“", () => say("„Teamplayer.“ Er sagt das Wort, als würde er dir einen Orden anheften. Es ist ein Dienstplan.", pen({ duties: 1 }))),
      opt("„Nein.“", () => say("Er schaut dich lange an. Dann sagt er nur: „Interessant.“ Du wirst nachts davon träumen.", pen({ nerves: 2 })), () => run.nerves >= 3 ? "−30 % Energie" : "braucht 60 % Energie", () => run.nerves < 3),
      bluff("„Da ist die Hochzeit meiner Schwester.“", .35, "Er glaubt dir. Du hast keine Schwester. Jetzt schon.", "„Die hat doch schon zweimal dieses Jahr geheiratet.“ Strafdienst.", { duties: 2 })] },
    { q: "„Letzte Sache: Ihre Überstunden. 312. Die verfallen ja leider. Aber das wissen Sie. Sie sind ja nicht wegen des Geldes hier.“", options: [
      opt("„Natürlich nicht.“", () => say("„Eben.“ Er geht. Endlich. Er dreht sich nochmal um. „Ach, und…“ Nein. Doch nicht. Doch. Doch nicht.", pen({ mins: 5 }))),
      opt("„Doch, eigentlich schon.“", () => say("Er schaut dich an wie einen Laborwert, der nicht ins Bild passt. „Interessant. Wir sprechen nächstes Quartal.“", pen({ nerves: 1, mins: 3 }))),
      opt("„Kann ich die spenden? An Dr. Kurz?“", () => say("„Rührend.“ Er nimmt sie. Für sich. „Ich habe auch so viele.“", pen({ mins: 4 })))] },
    { q: "„Noch eine Sache für Ihre Entwicklung: Ihre Arztbriefe sind zu kurz. Und zu lang. Und zu spät. Und zu früh, das ist verdächtig.“", options: [
      opt("„Wie soll ich sie denn schreiben?“", () => say("„Richtig.“ Er geht. Das war die ganze Antwort. Du wirst sie nie verstehen.", pen({ mins: 4, nerves: 1 }))),
      opt("„Ich nehme mir das zu Herzen.“", () => say("„Gut. Ihr Herz ist ja jung. Das hält das aus.“ Er klopft dir auf die Brust. Etwas zu fest.", pen({ mins: 3, energy: 10 }))),
      opt("„Und Ihre Visiten sind zu lang.“", () => say("Totenstille. Eine Pflegekraft lässt ein Tablett fallen. Er lächelt. Dieses Lächeln wirst du im Dienstplan wiederfinden. Monatelang.", pen({ duties: 2 })))] },
    { q: "„Abschließend: Ich habe Sie für das Qualitätsmanagement-Projekt nominiert. ‚Weniger Überstunden durch bessere Dokumentation der Überstunden.‘ Treffen ist immer nach Dienstschluss.“", options: [
      opt("„Was für eine Ehre.“", () => say("„Nicht wahr? Drei Kollegen haben abgelehnt. Die sind jetzt in der Industrie. Undankbar.“", pen({ tasks: ["QM-Projekt (nach Dienstschluss)"], mins: 3 }))),
      opt("„Ich bin ab sofort in der Industrie.“", () => say("Er wird bleich. Dann rot. Dann beigefarben, wie die Wand. „Das… schreiben Sie mir bitte als Formular.“", pen({ mins: 6 }))),
      opt("Wortlos davonschleichen, während er auf sein Klemmbrett schaut.", () => say("Du kommst drei Meter weit. „KOLLEGE?“ Du drehst dich um. Er hat es nicht mal angehoben, das Klemmbrett.", pen({ mins: 5, nerves: 1 })))] }]);
  pen({ mins: 4 }); // he was already talking when you noticed him
  runChain(e, "Ein Oberarzt. Er hat dich gesehen. Es gibt kein Entkommen. (Schon 4 Minuten weg.)", [oaRound(s1, 0), oaRound(s2, 1), oaRound(s3, 2)], score => ({
    text: pick(["Er geht. Du schaust auf die Uhr. Die Uhr schaut zurück. Mitleidig.", "Er klopft dir zum Abschied auf die Schulter. Drei Aufgaben fallen heraus. Sie gehören jetzt dir.", "„Schönen Feierabend!“ ruft er. Er meint es nicht ironisch. Das ist das Schlimmste."]),
    stamps: [{ text: "Oberarzt überlebt" }] }));
}

// ---------- the IV line: a realistic peripheral venous catheter ----------
const IV_STEPS = [
  { k: "hand", ico: "🧴", label: "Hände desinfizieren, Handschuhe an" },
  { k: "stau", ico: "🎗️", label: "Stauschlauch anlegen" },
  { k: "palp", ico: "👆", label: "Vene tasten" },
  { k: "desi", ico: "💦", label: "Haut desinfizieren" },
  { k: "punk", ico: "💉", label: "Punktieren" },
  { k: "lose", ico: "🔓", label: "Stau lösen" },
  { k: "mand", ico: "🗑️", label: "Vene abdrücken, Mandrin ziehen & abwerfen" },
  { k: "fix", ico: "🩹", label: "Verschlussstopfen, fixieren, spülen" },
];
const IV_WRONG = {
  punk_desi: "Punktion ohne Desinfektion. Die Hygienefachkraft hat es gespürt. Durch drei Stockwerke.",
  punk_stau: "Ohne Stau ist die Vene flach wie das Budget. Erst stauen.",
  palp_stau: "Du tastest. Du tastest. Nichts. Ohne Stau keine Vene.",
  palp_desi: "Nachgetastet nach der Desinfektion: unsteril. Nochmal desinfizieren.",
  mand_lose: "Mandrin raus, Stau noch drauf: Das Blut spritzt im Bogen auf deinen Kittel. Die Pflege macht ein Foto. Für die Gruppe.",
  fix_lose: "Du klebst das Pflaster über den Stauschlauch. Die Hand wird langsam lila. Erst den Stau lösen.",
  stau_hand: "Erst die Hände. Die Pflege räuspert sich. Laut.",
  desi_palp: "Wo genau willst du desinfizieren? Erst die Vene finden.",
};
/* blood draw or IV line, the short version: a little 3D scene, three taps.
   1 strap the tourniquet · 2 tap when the needle swings over the green spot · 3 stop the tube when it is full (or push the cannula).
   Misses cost a minute and a joke. Three misses and Schwester Ayşe takes over. */
let accR = null; // one renderer for this minigame, kept for the whole session (phones only have a handful of WebGL contexts)
const ACC_PATIENTS = [["Hr. Brösel, Zi. 12", "„Bei mir findet keiner was. Ich hab Rollvenen.“"], ["Fr. Schulze, Zi. 7", "„Die Letzte hat sechsmal gestochen. Ich zähle mit.“"], ["Hr. Meier, Zi. 3", "„Ich kipp gleich um. Nur so als Info.“"],
  ["Fr. Yilmaz, Zi. 9", "„Ich will das Pflaster mit den Dinos.“"], ["Hr. Krause, Zi. 14", "„Machen Sie das schon lange? Sie sehen so jung aus. Und so müde.“"], ["Fr. Becker, Zi. 5", "„Nicht gucken, nicht gucken, nicht gucken …“ Sie guckt."]];
function accessGame(who, done) {
  const kind = Math.random() < .5 ? "blood" : "iv", easy = settings.diff === "easy", [patName, patLine] = pick(ACC_PATIENTS);
  const ov = document.createElement("div"); ov.id = "access";
  ov.innerHTML = `<div class="iv-card iv3"><div class="iv-head"><b>${kind === "blood" ? "BLUTABNAHME" : "ZUGANG LEGEN"}</b><small>${esc(patName)}</small></div>
    <div class="iv-stage"><div class="iv-bubble"></div><div class="iv-pop" hidden></div></div>
    <div class="iv-msg"></div><div class="iv-prog"></div>
    <button type="button" class="iv-act"></button>
    <div class="iv-foot"><span class="iv-tries"></span><span class="iv-lost">+0 Min</span></div></div>`;
  document.body.appendChild(ov); mode = "dialog"; clearInputs();
  const stage = ov.querySelector(".iv-stage"), msg = ov.querySelector(".iv-msg"), prog = ov.querySelector(".iv-prog"), act = ov.querySelector(".iv-act"), bubble = ov.querySelector(".iv-bubble"), pop = ov.querySelector(".iv-pop");
  const STEPS = kind === "blood" ? ["Stauen", "Pieksen", "Füllen"] : ["Stauen", "Pieksen", "Kanüle"];
  const st = { phase: "stau", miss: 0, over: false, t: 0, fill: 0, needleX: 0, dive: 0, diveHit: false, snap: 0, veinUp: 0, cannula: 0, sticker: null };
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle("bad", !!bad); if (bad) { msg.classList.remove("shake"); void msg.offsetWidth; msg.classList.add("shake"); } };
  const talk = t => { bubble.textContent = patName.split(",")[0] + ": " + t; bubble.classList.remove("in"); void bubble.offsetWidth; bubble.classList.add("in"); };
  const boom = (t, cls) => { pop.textContent = t; pop.className = "iv-pop " + (cls || ""); pop.hidden = false; pop.style.animation = "none"; void pop.offsetWidth; pop.style.animation = ""; clearTimeout(boom.t); boom.t = setTimeout(() => { pop.hidden = true; }, 900); };
  const lost = () => 2 + st.miss;
  const foot = () => { ov.querySelector(".iv-tries").textContent = st.miss ? "Daneben: " + st.miss + " von 3" : "Noch nichts verbockt"; ov.querySelector(".iv-lost").textContent = "+" + lost() + " Min"; };
  const progress = () => { const k = { stau: 0, stich: 1, fill: 2, done: 3 }[st.phase]; prog.innerHTML = STEPS.map((n, j) => `<span class="${j < k ? "ok" : j === k ? "now" : ""}">${j + 1} ${n}</span>`).join(""); };
  // ---- the scene: a table, an arm palm up, veins, a tourniquet, a butterfly needle, a tube ----
  if (!accR) { accR = new THREE.WebGLRenderer({ antialias: true, alpha: true }); accR.setPixelRatio(Math.min(2, devicePixelRatio || 1)); }
  const R = accR; stage.prepend(R.domElement); R.domElement.className = "iv-3d";
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .05, 30), disp = [];
  const M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o }); disp.push(m); return m; };
  const G = g => { disp.push(g); return g; };
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9a94, .95)); const dl = new THREE.DirectionalLight(0xfff2e0, .8); dl.position.set(1.5, 3, 2); scene.add(dl);
  const table = new THREE.Mesh(G(new THREE.BoxGeometry(4.2, .1, 2)), M(0x7fb8a8)); table.position.y = -.05; scene.add(table); // a green drape
  const pad = new THREE.Mesh(G(new THREE.BoxGeometry(1.2, .06, .55)), M(0xf4f4ef)); pad.position.set(-.15, .03, 0); scene.add(pad);
  const skin = M(0xe7b894, { roughness: .6 }), arm = new THREE.Group(); scene.add(arm);
  const fore = new THREE.Mesh(G(new THREE.CylinderGeometry(.2, .24, 2.1, 24)), skin); fore.rotation.z = Math.PI / 2; fore.position.set(-.2, .24, 0); fore.scale.z = .8; arm.add(fore);
  const hand = new THREE.Mesh(G(new THREE.SphereGeometry(.24, 20, 14)), skin); hand.scale.set(1.25, .55, 1); hand.position.set(1.05, .2, 0); arm.add(hand);
  for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(G(new THREE.CylinderGeometry(.045, .05, .34, 10)), skin); f.rotation.z = Math.PI / 2 + .1; f.position.set(1.42, .19, -.15 + k * .1); arm.add(f); }
  const th = new THREE.Mesh(G(new THREE.CylinderGeometry(.05, .055, .28, 10)), skin); th.rotation.set(0, .9, Math.PI / 2); th.position.set(1.2, .2, .27); arm.add(th);
  // veins: three blue lines along the top of the forearm, the middle one is the good one
  const veinMat = M(0x4a64b0, { roughness: .5, transparent: true, opacity: .45 }), veins = [];
  for (const [z, r, main] of [[-.09, .022, false], [.0, .034, true], [.1, .018, false]]) {
    const pts = []; for (let k = 0; k <= 12; k++) { const x = -1.15 + k * .19; pts.push(new THREE.Vector3(x, Math.sin(k * 1.3 + z * 9) * .006, Math.sin(k * .9 + z * 20) * .02)); }
    const v = new THREE.Mesh(G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8)), veinMat); v.position.set(0, .425, z); v.userData.main = main; arm.add(v); veins.push(v); } // built around their own centre, so they swell in place
  // the tourniquet: a blue band near the elbow, snaps on in step 1
  const band = new THREE.Mesh(G(new THREE.TorusGeometry(.235, .035, 10, 32)), M(0x2d6fd8)); band.rotation.y = Math.PI / 2; band.position.set(-.95, .24, 0); band.visible = false; arm.add(band);
  // the target: a green ring on the good vein
  const tx = -.15 + Math.random() * .6, target = new THREE.Mesh(G(new THREE.TorusGeometry(.075, .012, 8, 28)), M(0x22e07a, { emissive: 0x22e07a, emissiveIntensity: .8 })); target.rotation.x = Math.PI / 2; target.position.set(tx, .46, 0); target.visible = false; scene.add(target);
  // the butterfly needle
  const needle = new THREE.Group(); scene.add(needle);
  const steel = M(0xcfd6dc, { metalness: .8, roughness: .25 }), wings = M(kind === "blood" ? 0x2fa85a : 0xf08ab8);
  const shaft = new THREE.Mesh(G(new THREE.CylinderGeometry(.008, .008, .34, 8)), steel); shaft.position.y = -.17; needle.add(shaft);
  const hub = new THREE.Mesh(G(new THREE.CylinderGeometry(.035, .035, .12, 12)), wings); hub.position.y = .03; needle.add(hub);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(G(new THREE.BoxGeometry(.18, .012, .09)), wings); w.position.set(s * .1, .02, 0); w.rotation.z = s * .25; needle.add(w); }
  const line = new THREE.Mesh(G(new THREE.CylinderGeometry(.012, .012, .6, 8)), M(0xe8eef0, { transparent: true, opacity: .75 })); line.position.y = .38; needle.add(line);
  needle.rotation.z = -.35; needle.position.set(0, 1.05, 0); needle.visible = false;
  // the tube (blood) with its red fill, or the IV cannula's pink hub
  const tube = new THREE.Group(); tube.position.set(.75, .42, .62); tube.visible = false; scene.add(tube);
  const glass = new THREE.Mesh(G(new THREE.CylinderGeometry(.075, .075, .6, 16, 1, true)), M(0xdfeef2, { transparent: true, opacity: .35, side: THREE.DoubleSide })); tube.add(glass);
  const cap = new THREE.Mesh(G(new THREE.CylinderGeometry(.085, .085, .1, 16)), M(0xc0322a)); cap.position.y = .34; tube.add(cap);
  const blood = new THREE.Mesh(G(new THREE.CylinderGeometry(.068, .068, 1, 16)), M(0x8a0c14, { roughness: .3 })); blood.scale.y = .001; blood.position.y = -.3; tube.add(blood);
  const mark = new THREE.Mesh(G(new THREE.CylinderGeometry(.079, .079, .012, 16)), M(0x1f9d55, { emissive: 0x1f9d55, emissiveIntensity: .6 })); mark.position.y = .1; tube.add(mark); // the fill line
  const fit = () => { const r = stage.getBoundingClientRect(); R.setSize(Math.max(50, r.width), Math.max(50, r.height), false); cam.aspect = r.width / Math.max(1, r.height); const far = cam.aspect < 1 ? 3.9 : 2.9; cam.position.set(.15, far * .75, far * .82); cam.lookAt(.15, .25, .05); cam.updateProjectionMatrix(); };
  fit(); addEventListener("resize", fit);
  // ---- the three steps ----
  function go(ph) {
    st.phase = ph; progress(); foot();
    if (ph === "stau") { act.textContent = "🎗️ Stauen"; say("Erst stauen: Tipp auf den Knopf. Dann stehen die Venen stramm."); talk(patLine); }
    if (ph === "stich") { act.textContent = kind === "blood" ? "💉 Pieks!" : "💉 Pieks!"; needle.visible = true; target.visible = true; st.t = 0; say("Die Nadel pendelt über dem Arm. Tipp, wenn sie genau über dem grünen Kreis ist."); }
    if (ph === "fill") { act.textContent = kind === "blood" ? "✋ Stopp!" : "➡️ Kanüle rein"; if (kind === "blood") { tube.visible = true; st.fill = 0; say("Es läuft! Tipp auf Stopp, wenn das Röhrchen bis zum grünen Strich voll ist."); } else say("Flashback! Jetzt die Plastikkanüle in die Vene schieben: ein Tipp."); }
  }
  const press = ev => {
    ev.preventDefault(); if (st.over || st.dive > 0) return;
    if (st.phase === "stau") { band.visible = true; st.snap = 1; st.veinUp = 0; sfx.slap ? sfx.slap() : sfx.knock(); boom("SCHNALZ!", "blue"); talk(pick(["„Au! Das war der Gurt, oder?“", "„Fester! Ich spür noch was.“", "„Meine Venen haben sich gerade alle gemeldet.“"])); return setTimeout(() => go("stich"), 650); }
    if (st.phase === "stich") { const hit = Math.abs(needle.position.x - tx) < (easy ? .13 : .1); st.dive = 1; st.diveHit = hit; return; }
    if (st.phase === "fill") {
      if (kind === "iv") { st.cannula = 1; sfx.ding(); boom("SITZT!", "good"); return finish(true); }
      if (st.fill < .62) { boom("NOCH NICHT!", "warn"); say("Noch nicht! Das Labor will mehr als einen Schluck.", true); return; }
      sfx.ding(); boom(st.fill > .8 && st.fill < 1.05 ? "PERFEKT!" : "PASST!", "good"); return finish(true);
    }
  };
  act.addEventListener("pointerdown", press);
  const MISS = ["„Autsch! Das war mein Lieblingsarm.“", "„Daneben. Ich hab doch gesagt: Rollvenen!“", "„Aus dem Nebenbett: Ich hätt's getroffen.“", "„Machen Sie das zum ersten Mal?“ – „Nein.“ – „Sieht aber so aus.“"];
  function landed() {
    if (st.diveHit) { st.stuck = true; st.dive = Math.min(st.dive, .5); sfx.tick(); boom("PIEKS!", "good"); talk(pick(["„Hab gar nichts gemerkt!“ (Etwas blass um die Nase.)", "„War's das schon? Ich hatte mich auf Schreien eingestellt.“", "„Oh. Sie können das ja.“"])); setTimeout(() => go("fill"), 500); return; }
    st.miss++; foot(); sfx.knock(); boom("DANEBEN!", "bad"); talk(pick(MISS)); say("Daneben. Neue Nadel, nochmal. Genau über dem grünen Kreis tippen.", true);
    if (st.miss >= 3) { say("Dreimal daneben. Schwester Ayşe übernimmt. Sie trifft im ersten Versuch. Ohne hinzusehen.", true); return finish(false); }
  }
  function finish(ok) {
    if (st.over) return; st.over = true; act.disabled = true; st.phase = "done"; progress();
    if (ok) { const st2 = pick(["🦖 Dino-Pflaster", "🦄 Einhorn-Pflaster", "⭐ Sternchen-Pflaster", "🍕 Pizza-Pflaster"]); say(`${st2} drauf. ${kind === "blood" ? "Röhrchen beschriftet, ab ins Labor." : "Zugang sitzt, gespült, fixiert."} Der Patient strahlt.`); talk(pick(["„Kann ich das Pflaster behalten?“", "„Bestes Stechen meines Lebens. Fünf Sterne.“", "„Erzähl ich meinen Enkeln.“"])); ov.querySelector(".iv-card").classList.add("done"); }
    setTimeout(() => { removeEventListener("resize", fit); cancelAnimationFrame(raf); try { R.domElement.remove(); for (const d of disp) d.dispose(); } catch (e) {} ov.remove(); const L = lost() + (ok ? 0 : 6); run.minutes += L; clockLoss(L, "Zugang"); mode = "play"; done(ok, L, st.miss); }, ok ? 1500 : 1900);
  }
  // ---- animate ----
  let last = performance.now(), raf = 0;
  function loop(now) {
    if (!ov.isConnected) return; const rdt = Math.min(.25, (now - last) / 1000); last = now; st.t += rdt; // real time: the needle swings at the same speed on every phone
    if (st.snap > 0) { st.snap = Math.max(0, st.snap - rdt * 3); band.scale.setScalar(1 + st.snap * .35); }
    if (band.visible && st.veinUp < 1) { st.veinUp = Math.min(1, st.veinUp + rdt * 1.5); veinMat.opacity = .45 + st.veinUp * .5; for (const v of veins) v.scale.set(1, 1 + st.veinUp * (v.userData.main ? .45 : .25), 1 + st.veinUp * .15); }
    target.scale.setScalar(1 + Math.sin(st.t * 6) * .12);
    if (st.phase === "stich" && st.dive <= 0) { const sp = easy ? 1.5 : 1.9; needle.position.x = Math.sin(st.t * sp) * .95 + .1; needle.position.y = 1.05 + Math.sin(st.t * sp * 2) * .03; }
    if (st.dive > 0) { // down onto the arm, then back up
      st.dive -= rdt * 2.2; const k = Math.max(0, st.dive); needle.position.y = st.stuck ? .52 : .52 + Math.abs(k - .5) * 1.06;
      if (st.dive <= .5 && !st.landed) { st.landed = true; landed(); }
      if (st.dive <= 0) { st.landed = false; needle.position.y = st.stuck ? .52 : 1.05; } // a hit stays in the arm
    }
    if (st.phase === "fill" && kind === "blood" && !st.over) { st.fill += rdt * .32; blood.scale.y = Math.max(.001, Math.min(1, st.fill) * .6); blood.position.y = -.3 + blood.scale.y / 2;
      if (st.fill > 1.15) { boom("ÜBERGELAUFEN!", "warn"); talk("„Krieg ich dafür eine Blutspende-Urkunde?“"); st.miss++; finish(true); } }
    R.render(scene, cam); raf = requestAnimationFrame(loop);
  }
  go("stau"); raf = requestAnimationFrame(loop);
  ov.st = st; ov.target = target; ov.needle = needle; ov.cheat = () => finish(true);
}
function nurseAccessDialog(e) {
  const t = TYPES[e.type], base = { sp: e.person.sp, av: t.av, color: t.color, name: e.name, role: "Pflege · hat dich gefunden" };
  setExpression(e.person, "worried");
  openDialog({ ...base, text: pick(["„Gut, dass du noch da bist! Zimmer 12 braucht einen Zugang. Ich hab's dreimal versucht, der Anästhesist geht nicht ran.“", "„Doktor! Der Zugang in der 7 ist raus. Patient hat ihn gezogen. Selbst. Mit Stolz. Machst du schnell einen neuen?“", "„Ah, perfekt. Der Antibiotika-Slot ist um halb, und der Patient hat keinen Zugang. Du hast doch fünf Minuten?“"]),
    options: [
      { label: "Zugang legen", hint: "Minispiel · kostet Zeit", act: () => ({ next: () => accessGame(e, (ok, lost, wrong) => {
        if (ok) { run.goodwill.N = (run.goodwill.N || 0) + 1; openDialog({ ...base, text: wrong ? `Sitzt. ${e.name} nickt. „Hat gedauert, aber sitzt.“ (${lost} Minuten.)` : `Erster Versuch, kein Fehler. ${e.name} ist sprachlos. „Den Rest mach ich. Geh heim!“`, options: [{ label: "Weiter", act: () => ({ text: "Die Pflege vergisst so etwas nicht. Die Nächste lässt dich durch.", stamps: [good("Goodwill Pflege")] }) }], onClose: () => finishEncounter(e) }); }
        else openDialog({ ...base, text: `Zwei Versuche, zwei Hämatome. ${e.name} ruft den Anästhesisten. Er kommt, gähnt und legt ihn im Vorbeigehen. Ohne hinzusehen.`, options: [{ label: "Würdevoll gehen", act: () => ({ text: "Der Patient winkt dir mit dem blauen Arm nach.", stamps: pen({ nerves: 1 }) }) }], onClose: () => finishEncounter(e) });
      }) }) },
      { label: "„Ich bin nicht mehr im Dienst.“", hint: "−15 % Energie, +1 Dienst", act: () => { finishEncounter(e); return { text: "„Ich auch nicht. Seit 2019.“ Sie hat Zugriff auf den Dienstplan. Jetzt hast du Samstag.", stamps: pen({ nerves: 1, duties: 1 }) }; } },
      bluff("„Jonas, der PJler, ist super darin!“", .45, "Jonas strahlt. Er sticht fünfmal. Beim sechsten sitzt er. Er wird es nie vergessen. Der Patient auch nicht.", "„Jonas hat heute schon drei Patienten durchstochen. Du machst das.“", { mins: 10, nerves: 1 }),
    ], onClose: () => { player.inv = 2; finishEncounter(e); } });
}
