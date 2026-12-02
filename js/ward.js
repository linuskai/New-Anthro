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
function accessGame(who, done) {
  const pat = pick(["Hr. Brösel, Zi. 12 („Bei mir findet keiner was. Ich hab Rollvenen.“)", "Fr. Schulze, Zi. 7 („Die Letzte hat sechsmal gestochen. Ich zähle mit.“)", "Hr. Meier, Zi. 3 („Bitte nicht links, da ist mein Tattoo.“)", "Fr. Kowalski, Zi. 9 („Ich gucke weg. Sagen Sie mir NICHT, wann.“)"]);
  const ov = document.createElement("div"); ov.id = "access";
  const kind = Math.random() < .5 ? "blood" : "iv";
  ov.innerHTML = `<div class="iv-card"><div class="iv-head"><b>${kind === "blood" ? "BLUTENTNAHME · 21 G (GRÜN) · 2 RÖHRCHEN" : "PERIPHERER VENENZUGANG · 20 G (ROSA)"}</b><small>${esc(pat)}</small></div>
    <canvas class="iv-cv"></canvas><div class="iv-msg"></div>
    <div class="iv-prog"></div>
    <div class="iv-skill"><button type="button" class="iv-stretch" hidden>✋ Haut spannen</button><button type="button" class="iv-act"></button></div>
    <div class="iv-foot"><span class="iv-tries">Versuch 1 von 2</span><span class="iv-lost">+0 Min</span></div></div>`;
  document.body.appendChild(ov); mode = "dialog"; clearInputs();
  const cv = ov.querySelector(".iv-cv"), g = cv.getContext("2d"), msg = ov.querySelector(".iv-msg"), prog = ov.querySelector(".iv-prog"), skill = ov.querySelector(".iv-skill"), actBtn = ov.querySelector(".iv-act"), stretchBtn = ov.querySelector(".iv-stretch");
  const dpr = Math.min(2, devicePixelRatio || 1); const fit = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; }; fit();
  const easy = settings.diff === "easy";
  const st = { i: 0, wrong: 0, tries: 1, stau: false, desiT: 0, desiUntil: 0, site: null, phase: "steps", ang: 0, angDir: 1, depth: 0, thread: 0, holding: false, needle: null, fixed: false, over: false, stretchUntil: 0, roll: 0, t: 0, bruise: [], kind, tight: 0, rub: 0, tube: 0, fill: 0, tubesOk: 0 };
  // the forearm, palm up: three superficial veins; the one you choose to puncture is the cephalic vein in the middle of the forearm
  const veins = () => { const W = cv.width, H = cv.height; return [
    { p: [[W * .04, H * .36], [W * .28, H * .3], [W * .52, H * .38], [W * .8, H * .33]], w: 1 },
    { p: [[W * .04, H * .58], [W * .3, H * .5], [W * .56, H * .6], [W * .82, H * .52]], w: 1.25, main: true },
    { p: [[W * .2, H * .72], [W * .4, H * .62], [W * .56, H * .7], [W * .78, H * .66]], w: .8 }]; };
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  const rollOff = () => (st.phase === "aim" ? Math.sin(st.t * 2.4) * (performance.now() < st.stretchUntil ? 2 : 15) * dpr : 0); // a rolling vein slides away under the needle
  const veinPt = t => { const v = veins()[1]; const [x, y] = bez(v.p, t); return [x, y + rollOff()]; };
  const lumen = { a: .38 + Math.random() * .1 }; lumen.b = lumen.a + (easy ? .32 : .26); // where the needle tip is inside the vein (depth along the needle)
  const lostNow = () => 3 + st.wrong + (st.tries - 1) * 3;
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle("bad", !!bad); if (bad) { msg.classList.remove("shake"); void msg.offsetWidth; msg.classList.add("shake"); } };
  const foot = () => { ov.querySelector(".iv-tries").textContent = `Versuch ${st.tries} von 2`; ov.querySelector(".iv-lost").textContent = "+" + lostNow() + " Min"; };
  const wrong = (key, why) => { st.wrong++; sfx.knock(); say(IV_WRONG[key] || why || "Nicht jetzt. Überleg nochmal, was zuerst kommt.", true); foot(); };
  const STEPS = kind === "blood" ? ["stau", "palp", "desi", "angle", "advance", "tubes", "fix"] : ["stau", "palp", "desi", "angle", "advance", "thread", "fix"], TUBES = 2; // shorter: no separate aiming, loosening and plaster are one move
  const NAMES = { stau: "Stauen", palp: "Tasten", desi: "Desinfizieren", aim: "Zielen", angle: "Winkel", advance: "Vorschieben", thread: "Kanüle", tubes: "Röhrchen", lose: "Stau lösen", fix: kind === "blood" ? "Pflaster" : "Fixieren" };
  const progress = () => { const i = STEPS.indexOf(st.phase); prog.innerHTML = STEPS.map((k, j) => `<span class="${j < i ? "ok" : j === i ? "now" : ""}">${NAMES[k]}</span>`).join(""); };
  function go(ph) {
    st.phase = ph; stretchBtn.hidden = ph !== "aim"; actBtn.hidden = ["palp", "desi", "dry", "aim"].includes(ph); progress();
    if (ph === "stau") { st.tight = 0; actBtn.textContent = "🎗️ Halten = Stauschlauch zuziehen"; say("Stauschlauch anlegen: gedrückt halten zum Zuziehen. Loslassen im grünen Bereich. Fest genug für die Venen, locker genug für den Puls."); }
    if (ph === "palp") say("Die Venen füllen sich. Tippe auf die dickste, geradeste Vene. Nicht auf die Sehne. Nicht auf den Knochen.");
    if (ph === "desi") { st.rub = 0; say("Desinfizieren: wische mit dem Finger ein paar Mal über die markierte Stelle."); }
    if (ph === "aim") say("Rollvene! Erst die Haut spannen (✋), damit sie stillhält. Dann genau auf die Vene tippen.");
    if (ph === "tubes") { st.tube = 0; st.fill = 0; actBtn.textContent = "🧪 Röhrchen wechseln"; say("Blut läuft! Wechsle das Röhrchen, wenn es bis zur Linie voll ist. Zu früh: halbleer, das Labor lehnt ab."); }
    if (ph === "lose") { actBtn.textContent = "🔓 Stau lösen"; say(kind === "blood" ? "Alle Röhrchen voll. Jetzt zuerst den Stau lösen. Sonst spritzt es gleich." : "Die Kanüle sitzt. Stau lösen, bevor du den Mandrin ziehst."); }
    if (ph === "fix") { actBtn.textContent = kind === "blood" ? "🩹 Stau lösen, Nadel raus, Pflaster" : "🩹 Stau lösen, Stopfen, Pflaster"; say("Fast geschafft. Ein letzter Handgriff: erst den Stau lösen, dann " + (kind === "blood" ? "Nadel raus." : "Mandrin raus.")); }
  }
  stretchBtn.addEventListener("pointerdown", ev => { ev.preventDefault(); st.stretchUntil = performance.now() + 3500; sfx.tick(); stretchBtn.classList.add("on"); say("Haut gespannt. Die Vene liegt still. Jetzt tippen!"); });
  let rubLast = null;
  cv.addEventListener("pointermove", ev => {
    if (st.phase !== "desi" || !(ev.buttons || ev.pressure > 0)) return; const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * dpr, y = (ev.clientY - r.top) * dpr, [sx, sy] = veinPt(st.site);
    if (Math.hypot(sx - x, sy - y) > 95 * dpr) { rubLast = null; return; }
    if (rubLast) st.rub += Math.hypot(x - rubLast[0], y - rubLast[1]); rubLast = [x, y];
    if (st.rub > 220 * dpr) { st.desiUntil = performance.now() + (easy ? 900 : 1300); st.desiT = 3; st.i = 4; sfx.spray && sfx.spray(); go("dry"); say("Gut. Jetzt einwirken lassen. Nicht mehr anfassen!"); }
  });
  cv.addEventListener("pointerup", () => { rubLast = null; });
  cv.addEventListener("pointerdown", ev => {
    const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * dpr, y = (ev.clientY - r.top) * dpr;
    if (st.phase === "dry") { st.wrong++; sfx.knock(); st.desiT = 0; go("desi"); say("Angefasst! Jetzt ist es wieder unsteril. Nochmal wischen und dann Finger weg.", true); foot(); return; }
    if (st.phase === "desi") { rubLast = [x, y]; return; }
    let best = 1e9, bt = 0; for (let t = .12; t <= .88; t += .01) { const [px, py] = veinPt(t); const d = Math.hypot(px - x, py - y); if (d < best) { best = d; bt = t; } }
    if (st.phase === "palp") {
      const other = veins().filter(v => !v.main).some(v => { for (let t = .1; t <= .9; t += .02) { const [px, py] = bez(v.p, t); if (Math.hypot(px - x, py - y) < 12 * dpr) return true; } return false; });
      if (best < 32 * dpr) { st.site = bt; st.i = 3; sfx.tick(); go("desi"); say("Da. Prall, elastisch, gerade. Jetzt wisch mit dem Finger ein paar Mal drüber: desinfizieren."); }
      else if (other) { st.wrong++; sfx.knock(); say(pick(["Die ist zu dünn. Da passt keine 20 G rein.", "Gabelung. Da rollt sie dir weg.", "Zu nah am Handgelenk. Da schmerzt es und die Kanüle knickt ab."]), true); foot(); }
      else { st.wrong++; sfx.knock(); say(pick(["Das ist eine Sehne.", "Das ist der Knochen. Der Patient sagt „Au“.", "Da ist nichts. Zumindest nichts Venöses."]), true); foot(); }
    } else if (st.phase === "aim") {
      const [px, py] = veinPt(st.site), near = Math.hypot(px - x, py - y) < 26 * dpr, onVein = Math.abs(py - y) < 8 * dpr;
      if (near && onVein) { go("angle"); actBtn.textContent = "💉 Einstechen"; st.ang = 0; sfx.tick(); say("Gut gezielt. Jetzt der Winkel: flach, 15 bis 30 Grad. Tippe im grünen Bereich."); }
      else if (near) { st.wrong++; sfx.knock(); say(performance.now() < st.stretchUntil ? "Knapp daneben. Die Vene liegt still, ziel genauer." : "Die Vene ist weggerollt. Erst die Haut spannen (✋), dann zielen.", true); foot(); }
      else { st.wrong++; sfx.knock(); say("Nicht da: an der Stelle, die du getastet hast.", true); foot(); }
    }
  });
  // puncture: angle, then advance in the cross-section until the flashback, then thread the plastic cannula
  const press = ev => {
    ev.preventDefault();
    if (st.phase === "stau") { st.holding = true; st.holdT0 = performance.now(); return; }
    if (st.phase === "tubes") {
      if (st.fill < .68) { st.wrong++; foot(); sfx.knock(); say(pick(["Zu früh. Halbvoll. Das Labor schickt es zurück mit dem Vermerk „Bitte nochmal, aber richtig“.", "Das Röhrchen ist halb leer. Oder halb voll. Das Labor ist Pessimist."]), true); st.fill = 0; return; }
      st.tubesOk++; st.tube++; st.fill = 0; sfx.tick(); if (st.tube >= TUBES) return go("fix");
      say("Röhrchen 1 voll (Serum). Eins noch: EDTA!"); return;
    }
        if (st.phase === "fix") { st.stau = false; st.needle = st.kind === "blood" ? null : "cannula"; st.fixed = true; st.i = 7; return finish(true); }
    if (st.phase === "angle") {
      const a = st.ang;
      if (a >= 10 && a <= 35) { go("advance"); st.depth = 0; actBtn.textContent = "Halten = Nadel vorschieben"; sfx.tick(); say("In der Haut. Langsam vorschieben, bis Blut in der Kammer erscheint, dann SOFORT loslassen."); }
      else if (a > 35) failPuncture("Zu steil. Durch die Vene durchgestochen. Ein Hämatom blüht auf wie eine Aubergine.");
      else { st.wrong++; foot(); sfx.knock(); say("Zu flach, die Nadel schiebt sich nur unter der Haut entlang. Nochmal ansetzen.", true); }
    } else if (st.phase === "advance" || st.phase === "thread") st.holding = true;
  };
  const release = () => {
    if (!st.holding) return; st.holding = false;
    if (st.phase === "stau") {
      if (st.tight >= .42 && st.tight <= .92) { st.stau = true; sfx.tick(); return go("palp"); }
      st.wrong++; foot(); sfx.knock();
      say(st.tight < .42 ? "Zu locker. Die Venen bleiben flach wie das Budget. Nochmal, fester." : "Zu fest! Die Hand wird lila, der Puls ist weg. Lockern und nochmal.", true); st.tight = 0; return;
    }
    if (st.phase === "advance") {
      if (st.depth >= lumen.a && st.depth <= lumen.b) { sfx.ding(); st.needle = "in";
        if (st.kind === "blood") return go("tubes");
        go("thread"); st.thread = 0; actBtn.textContent = "Halten = Plastikkanüle vorschieben"; say("Flashback! Nadel festhalten. Jetzt die Plastikkanüle über die Nadel in die Vene schieben, ganz bis zum Ansatz."); }
      else if (st.depth < lumen.a) say("Noch kein Blut in der Kammer. Weiter vorschieben (halten).");
    } else if (st.phase === "thread") {
      if (st.thread >= .8) { st.needle = "in"; sfx.ding(); go("fix"); }
      else say("Die Kanüle steckt erst halb. Weiter schieben (halten), sonst rutscht sie raus.");
    }
  };
  actBtn.addEventListener("pointerdown", press); addEventListener("pointerup", release); addEventListener("pointercancel", release);
  function failPuncture(text) {
    sfx.knock(); st.wrong++; if (st.site != null) st.bruise.push(veinPt(st.site));
    if (st.tries >= 2) { say(text + " Zwei Versuche, Schluss. So ist die Regel.", true); return finish(false); }
    st.tries++; st.site = null; st.i = 2; st.desiT = 0; st.desiUntil = 0; st.needle = null; go("palp");
    say(text + " Tupfer drauf. Neue Nadel, neue Stelle: nochmal tasten.", true); foot();
  }
  let last = performance.now();
  function loop(now) {
    if (!ov.isConnected) return; const rdt = Math.min(.5, (now - last) / 1000), dt = Math.min(.1, rdt); last = now; st.t += dt;
    if (st.desiT > 0) st.desiT = Math.max(0, (st.desiUntil - now) / 1000); // wall-clock, so slow frames don't stretch it
    if (stretchBtn.classList.contains("on") && now > st.stretchUntil) { stretchBtn.classList.remove("on"); if (st.phase === "aim") say("Der Daumen ist abgerutscht. Die Vene rollt wieder. Nochmal spannen."); }
    if (st.phase === "angle") { st.ang += st.angDir * dt * (easy ? 18 : 24); if (st.ang > 50) { st.ang = 50; st.angDir = -1; } if (st.ang < 0) { st.ang = 0; st.angDir = 1; } }
    if (st.phase === "advance" && st.holding) { st.depth += dt * (easy ? .2 : .24); if (st.depth > lumen.b) { st.holding = false; failPuncture("Zu weit vorgeschoben. Durch die Hinterwand der Vene. Es wird blau. Sehr blau."); } }
    if (st.phase === "thread" && st.holding) { st.thread = Math.min(1, st.thread + dt * .8); }
    if (st.phase === "stau" && st.holding) { st.tight = Math.min(1.2, (now - st.holdT0) / 1000 * (easy ? .34 : .42)); if (st.tight >= 1.2) release(); } // wall clock: slow frames do not slow the band
    if (st.phase === "tubes") { st.fill += rdt * (easy ? .4 : .48); if (st.fill > 1.45) { st.wrong++; foot(); st.tubesOk++; st.tube++; st.fill = 0; say("Eingeschlafen? Das Röhrchen ist längst voll, der Patient wird etwas blass. Weiter!", true); if (st.tube >= TUBES) go("fix"); } }
    if (st.phase === "dry" && st.desiT <= 0) { go("angle"); actBtn.textContent = "💉 Einstechen"; st.ang = 0; say("Desinfiziert. Jetzt einstechen: flach, 10 bis 35 Grad. Tippe im grünen Bereich."); }
    draw(); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop); go("stau");
  const skinGrad = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, "#d9a585"); gr.addColorStop(.25, "#f1c9a5"); gr.addColorStop(.6, "#f6d3b2"); gr.addColorStop(1, "#cf9a78"); return gr; };
  function drawArm(W, H) {
    g.fillStyle = "#dfe8e4"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#e9efe9"; g.fillRect(0, H * .86, W, H * .14); // the drape under the arm
    // forearm (narrowing to the wrist), hand at the right
    g.fillStyle = skinGrad(0, H * .22, 0, H * .86);
    g.beginPath(); g.moveTo(-10, H * .2); g.bezierCurveTo(W * .3, H * .17, W * .6, H * .24, W * .82, H * .3); g.lineTo(W * .82, H * .76); g.bezierCurveTo(W * .6, H * .8, W * .3, H * .86, -10, H * .86); g.closePath(); g.fill();
    // palm up: the heel of the hand, four fingers to the right, the thumb along the top
    g.beginPath(); g.ellipse(W * .87, H * .53, W * .075, H * .25, 0, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { const fy = H * (.4 + i * .085); g.beginPath(); g.roundRect ? g.roundRect(W * .9, fy - H * .035, W * .14, H * .07, H * .035) : g.rect(W * .9, fy - H * .035, W * .14, H * .07); g.fill(); }
    g.beginPath(); g.ellipse(W * .9, H * .27, W * .06, H * .05, -.4, 0, 7); g.fill();
    g.strokeStyle = "rgba(150,95,70,.3)"; g.lineWidth = 1.2 * dpr; g.beginPath(); g.moveTo(W * .84, H * .4); g.quadraticCurveTo(W * .9, H * .5, W * .86, H * .66); g.stroke(); // palm crease
    g.strokeStyle = "rgba(150,95,70,.35)"; g.lineWidth = 1.5 * dpr; for (const k of [.81, .835]) { g.beginPath(); g.moveTo(W * k, H * .32); g.quadraticCurveTo(W * (k - .01), H * .53, W * k, H * .74); g.stroke(); } // wrist creases
    g.strokeStyle = "rgba(255,240,225,.35)"; g.lineWidth = 6 * dpr; g.beginPath(); g.moveTo(W * .5, H * .47); g.lineTo(W * .8, H * .5); g.stroke(); // tendons
    // veins: faint without the tourniquet, bulging and darker with it
    for (const v of veins()) {
      const [a, b, c, d] = v.p.map(([x, y]) => [x, y + (v.main ? rollOff() : 0)]);
      const wv = (st.stau ? 8 : 4.5) * v.w * dpr;
      g.lineCap = "round"; g.strokeStyle = st.stau ? "rgba(52,78,150,.55)" : "rgba(90,110,170,.2)"; g.lineWidth = wv;
      g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(b[0], b[1], c[0], c[1], d[0], d[1]); g.stroke();
      if (st.stau) { g.strokeStyle = "rgba(255,235,220,.35)"; g.lineWidth = wv * .25; g.beginPath(); g.moveTo(a[0], a[1] - wv * .25); g.bezierCurveTo(b[0], b[1] - wv * .25, c[0], c[1] - wv * .25, d[0], d[1] - wv * .25); g.stroke(); }
    }
    for (const [bx, by] of st.bruise) { const gr = g.createRadialGradient(bx, by, 2, bx, by, 26 * dpr); gr.addColorStop(0, "rgba(90,40,110,.6)"); gr.addColorStop(1, "rgba(90,40,110,0)"); g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 26 * dpr, 0, 7); g.fill(); }
    if (st.stau) { g.fillStyle = "#3a6ad0"; g.fillRect(W * .1, H * .17, 14 * dpr, H * .7); g.fillStyle = "#2a4aa0"; g.fillRect(W * .1 - 6 * dpr, H * .15, 26 * dpr, 12 * dpr); }
    if (st.phase === "aim" && performance.now() < st.stretchUntil && st.site != null) { const [x, y] = veinPt(st.site); g.fillStyle = "rgba(240,190,160,.9)"; g.beginPath(); g.ellipse(x + 46 * dpr, y + 4 * dpr, 16 * dpr, 11 * dpr, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(150,95,70,.5)"; g.lineWidth = 1 * dpr; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + 12 * dpr + i * 7 * dpr, y - 8 * dpr); g.lineTo(x + 12 * dpr + i * 7 * dpr, y + 10 * dpr); g.stroke(); } } // your thumb stretching the skin
    if (st.site != null) {
      const [x, y] = veinPt(st.site);
      if (st.desiT > 0 || st.i >= 4) { g.fillStyle = st.desiT > 0 ? "rgba(200,230,255,.55)" : "rgba(220,200,160,.22)"; g.beginPath(); g.ellipse(x, y, 34 * dpr, 24 * dpr, 0, 0, 7); g.fill(); }
      if (st.desiT > 0) { g.strokeStyle = "#1f7a8c"; g.lineWidth = 4 * dpr; g.beginPath(); g.arc(x, y - 44 * dpr, 12 * dpr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * st.desiT / 3); g.stroke(); g.fillStyle = "#1f7a8c"; g.font = `700 ${11 * dpr}px ${SF}`; g.textAlign = "center"; g.fillText("Einwirkzeit", x, y - 62 * dpr); }
      if (!st.needle && st.phase !== "aim") { g.strokeStyle = "#c0322a"; g.lineWidth = 2 * dpr; g.beginPath(); g.arc(x, y, 6 * dpr, 0, 7); g.stroke(); }
      if (st.phase === "aim") { g.strokeStyle = "rgba(192,50,42,.9)"; g.setLineDash([4 * dpr, 4 * dpr]); g.lineWidth = 2 * dpr; g.beginPath(); g.arc(veinPt(st.site)[0], veinPt(st.site)[1] - rollOff(), 22 * dpr, 0, 7); g.stroke(); g.setLineDash([]); }
      if (st.needle) { // the cannula from above: catheter in the vein, pink hub, plaster when fixed
        g.save(); g.translate(x, y); g.rotate(-.12); g.fillStyle = "#e8e8ec"; g.fillRect(-26 * dpr, -2 * dpr, 30 * dpr, 4 * dpr); g.fillStyle = "#ff8ab8"; g.fillRect(4 * dpr, -8 * dpr, 22 * dpr, 16 * dpr); g.fillStyle = "#ffb3d0"; g.fillRect(10 * dpr, -14 * dpr, 10 * dpr, 6 * dpr);
        if (st.needle === "in") { g.fillStyle = "#aab"; g.fillRect(26 * dpr, -2 * dpr, 30 * dpr, 4 * dpr); g.fillStyle = "#b01a1a"; g.beginPath(); g.arc(40 * dpr, 0, 4 * dpr, 0, 7); g.fill(); }
        if (st.fixed || st.i >= 7) { g.fillStyle = "rgba(255,255,255,.88)"; g.fillRect(-6 * dpr, -18 * dpr, 34 * dpr, 36 * dpr); g.fillStyle = "#1d2622"; g.font = `700 ${8 * dpr}px ${SF}`; g.textAlign = "center"; g.fillText(fmtTime(run.minutes), 11 * dpr, 14 * dpr); }
        g.restore();
      }
    }
  }
  function drawSection(W, H) {
    // cross-section along the needle: skin, fat, the vein with its walls, deep tissue
    const sk = H * .24, D = H * .82 - sk, ve = sk + lumen.a * D, vh = (lumen.b - lumen.a) * D; // the vein sits exactly where the tip finds blood
    g.fillStyle = "#dfe8e4"; g.fillRect(0, 0, W, sk);
    g.fillStyle = "#e2a689"; g.fillRect(0, sk, W, H * .05);
    g.fillStyle = "#f3d9a0"; g.fillRect(0, sk + H * .05, W, H - sk);
    g.fillStyle = "#c98a7a"; g.fillRect(0, H * .82, W, H * .18);
    g.fillStyle = "#4a5aa0"; g.fillRect(0, ve - 3 * dpr, W, vh + 6 * dpr); g.fillStyle = "#7a1420"; g.fillRect(0, ve, W, vh);
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, ve + 2 * dpr, W, 3 * dpr);
    g.fillStyle = "#1d2622"; g.font = `700 ${11 * dpr}px ${SF}`; g.textAlign = "left"; g.fillText("Haut", 8 * dpr, sk + 14 * dpr); g.fillText("Vene", 8 * dpr, ve + vh / 2 + 4 * dpr); g.fillText("Hinterwand", 8 * dpr, ve + vh + 16 * dpr);
    // the needle enters at the skin and travels along the chosen angle; depth 0..1 maps from skin to below the vein
    const ang = Math.max(10, Math.min(35, st.ang || 22)) * Math.PI / 180, ey = sk;
    const back = Math.min(sk / Math.sin(ang) * .85, 130 * dpr), ex = Math.max(W * .3, Math.cos(ang) * back + 40 * dpr);
    const dep = st.depth * D / Math.sin(ang), tipX = ex + Math.cos(ang) * dep, tipY = ey + Math.sin(ang) * dep;
    const hx = ex - Math.cos(ang) * back, hy = ey - Math.sin(ang) * back;
    g.strokeStyle = "#b8bec4"; g.lineWidth = 3 * dpr; g.beginPath(); g.moveTo(hx, hy); g.lineTo(tipX, tipY); g.stroke();
    if (st.phase === "thread" || st.needle) { const tl = dep * (.55 + .4 * st.thread); g.strokeStyle = "#ff8ab8"; g.lineWidth = 6 * dpr; g.beginPath(); g.moveTo(hx + Math.cos(ang) * 30 * dpr, hy + Math.sin(ang) * 30 * dpr); g.lineTo(ex + Math.cos(ang) * tl, ey + Math.sin(ang) * tl); g.stroke(); }
    const flash = st.depth >= lumen.a; g.fillStyle = "#ff8ab8"; g.fillRect(hx - 22 * dpr, hy - 12 * dpr, 30 * dpr, 24 * dpr); g.fillStyle = flash ? "#b01020" : "rgba(255,255,255,.7)"; g.fillRect(hx - 16 * dpr, hy - 6 * dpr, 18 * dpr, 12 * dpr);
    g.fillStyle = flash ? "#b01020" : "#1d2622"; g.font = `800 ${12 * dpr}px ${SF}`; g.textAlign = "left"; g.fillText(flash ? (st.phase === "thread" ? "Flashback · Kanüle schieben" : "FLASHBACK!") : "Kammer leer", Math.max(6 * dpr, hx - 20 * dpr), Math.max(14 * dpr, hy - 18 * dpr));
    if (st.phase === "thread") { const bx = W * .62, by = H * .1, bw = W * .32; g.fillStyle = "#1d2622"; g.font = `700 ${11 * dpr}px ${SF}`; g.fillText("Plastikkanüle", bx, by - 5 * dpr); g.fillStyle = "rgba(29,38,34,.85)"; g.fillRect(bx, by, bw, 12 * dpr); g.fillStyle = st.thread >= .85 ? "#1f9d55" : "#ff8ab8"; g.fillRect(bx, by, bw * st.thread, 12 * dpr); g.fillStyle = "#fff"; g.fillRect(bx + bw * .85, by - 3 * dpr, 2 * dpr, 18 * dpr); }
  }
  function drawAngle(W, H) {
    const cx = W * .5, cy = H * .3, R = Math.min(W * .22, H * .24);
    g.fillStyle = "rgba(29,38,34,.85)"; g.beginPath(); g.roundRect ? g.roundRect(cx - R - 14 * dpr, cy - R - 10 * dpr, 2 * R + 28 * dpr, R + 24 * dpr, 10 * dpr) : g.rect(cx - R, cy - R, 2 * R, R); g.fill();
    const toA = d => Math.PI + d * Math.PI / 180 * 1.8;
    g.lineWidth = 8 * dpr; g.strokeStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.arc(cx, cy, R * .8, Math.PI, Math.PI * 2); g.stroke();
    g.strokeStyle = "#1f9d55"; g.beginPath(); g.arc(cx, cy, R * .8, toA(10), toA(35)); g.stroke();
    const an = toA(st.ang); g.strokeStyle = "#fff"; g.lineWidth = 3 * dpr; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * R * .9, cy + Math.sin(an) * R * .9); g.stroke();
    g.fillStyle = "#fff"; g.font = `800 ${13 * dpr}px ${SF}`; g.textAlign = "center"; g.fillText(Math.round(st.ang) + "°", cx, cy - 6 * dpr);
  }
  function drawGauge(W, H) { // how tight is the tourniquet
    const x = W * .3, y = H * .06, w = W * .4, h = 14 * dpr;
    g.fillStyle = "rgba(29,38,34,.85)"; g.fillRect(x - 6 * dpr, y - 6 * dpr, w + 12 * dpr, h + 26 * dpr);
    g.fillStyle = "#3a4a44"; g.fillRect(x, y, w, h); g.fillStyle = "#1f9d55"; g.fillRect(x + w * .42 / 1.2, y, w * .5 / 1.2, h);
    g.fillStyle = st.tight > .92 ? "#c0322a" : "#f2b33d"; g.fillRect(x, y + h * .3, w * Math.min(1, st.tight / 1.2), h * .4);
    g.fillStyle = "#fff"; g.font = `700 ${10 * dpr}px ${SF}`; g.textAlign = "center"; g.fillText(st.tight > .92 ? "ZU FEST" : st.tight >= .42 ? "PASST" : "locker", x + w / 2, y + h + 13 * dpr);
    if (st.tight > .1) { g.fillStyle = "#3a6ad0"; g.fillRect(W * .1, H * .17, 14 * dpr, H * .7); } // the band on the arm
    if (st.tight > .92) { g.fillStyle = `rgba(110,40,140,${Math.min(.35, (st.tight - .92) * 1.2)})`; g.fillRect(W * .78, 0, W * .22, H); } // the hand turns purple
  }
  function drawTubes(W, H) { // three vacuum tubes on the holder, the current one filling
    const cols = ["#c0322a", "#8a3ab0", "#1f9d55"], bx = W * .66, by = H * .08, tw = 22 * dpr, th = H * .62;
    g.fillStyle = "rgba(29,38,34,.85)"; g.fillRect(bx - 10 * dpr, by - 8 * dpr, TUBES * (tw + 12 * dpr) + 8 * dpr, th + 30 * dpr);
    for (let k = 0; k < TUBES; k++) {
      const x = bx + k * (tw + 12 * dpr), f = k < st.tube ? 1 : k === st.tube ? Math.min(1.45, st.fill) : 0;
      g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(x, by + 10 * dpr, tw, th); g.fillStyle = cols[k]; g.fillRect(x - 2 * dpr, by, tw + 4 * dpr, 12 * dpr);
      g.fillStyle = "#8a0c14"; const fh = th * Math.min(1, f); g.fillRect(x + 2 * dpr, by + 10 * dpr + th - fh, tw - 4 * dpr, fh);
      g.strokeStyle = "#1d2622"; g.lineWidth = 1.5 * dpr; g.beginPath(); g.moveTo(x - 3 * dpr, by + 10 * dpr + th * .22); g.lineTo(x + tw + 3 * dpr, by + 10 * dpr + th * .22); g.stroke(); // fill line
      if (k === st.tube && f >= .68) { g.strokeStyle = "#1f9d55"; g.lineWidth = 3 * dpr; g.strokeRect(x - 3 * dpr, by + 8 * dpr, tw + 6 * dpr, th + 4 * dpr); }
    }
    g.fillStyle = "#fff"; g.font = `700 ${10 * dpr}px ${SF}`; g.textAlign = "center"; g.fillText(`${Math.min(TUBES, st.tube + 1)} / ${TUBES}`, bx + TUBES / 2 * (tw + 12 * dpr) - 6 * dpr, by + th + 22 * dpr);
  }
  function draw() {
    const W = cv.width, H = cv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (st.phase === "advance" || st.phase === "thread") drawSection(W, H);
    else { drawArm(W, H); if (st.phase === "angle") drawAngle(W, H); if (st.phase === "stau") drawGauge(W, H); if (st.phase === "tubes") drawTubes(W, H);
      if (st.phase === "desi" && st.site != null) { const [x, y] = veinPt(st.site); g.strokeStyle = "rgba(31,122,140,.8)"; g.setLineDash([5 * dpr, 4 * dpr]); g.lineWidth = 2 * dpr; g.beginPath(); g.arc(x, y, 50 * dpr, 0, 7); g.stroke(); g.setLineDash([]);
        g.fillStyle = "rgba(31,122,140,.9)"; g.fillRect(x - 40 * dpr, y + 56 * dpr, 80 * dpr * Math.min(1, st.rub / (420 * dpr)), 5 * dpr); }
    }
  }
  ov.cheat = () => finish(true); ov.st = st; ov.lumen = lumen; ov.veinPt = veinPt; ov.dpr = dpr;
  function finish(ok) {
    if (st.over) return; st.over = true;
    const lost = lostNow() + (ok ? 0 : 8);
    removeEventListener("pointerup", release); removeEventListener("pointercancel", release);
    setTimeout(() => { ov.remove(); run.minutes += lost; clockLoss(lost, "Zugang"); mode = "play"; done(ok, lost, st.wrong); }, ok ? 900 : 1600);
    if (ok) { say(st.kind === "blood" ? "Drei Röhrchen, beschriftet, ab ins Labor. Der Patient: „Hab gar nichts gemerkt.“ Das sagt nie jemand." : "Sitzt. Gespült, fixiert, beschriftet. Der Patient: „Hab gar nichts gemerkt.“ Das sagt nie jemand.", false); sfx.ding(); ov.querySelector(".iv-card").classList.add("done"); }
  }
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
