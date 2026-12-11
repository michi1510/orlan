// Orlan – Übersetzungen (Deutsch, English, Svenska, Français, العربية).
//
// t('key', { name: 'Otto' }) liefert den Text in der aktiven Sprache, Platzhalter in {geschweiften Klammern}.
// Im HTML übersetzen data-i18n (Text), data-i18n-html (HTML) sowie
// data-i18n-title / data-i18n-aria-label / data-i18n-placeholder (Attribute).

export const LANGUAGES = [
  ['de', 'Deutsch'],
  ['en', 'English'],
  ['sv', 'Svenska'],
  ['fr', 'Français'],
  ['ar', 'العربية'],
];
const RTL = new Set(['ar']);

const RULES = {
  de: `<p>Orlan wird mit einem 52er-Blatt zu zweit, zu dritt oder zu viert gespielt. Zu zweit und zu dritt spielt jeder für sich, zu viert spielen die gegenübersitzenden Spieler als Team zusammen. Ziel ist es, möglichst viele und die richtigen Karten aus der Mitte einzusammeln.</p>
<h3>Geben</h3>
<p>Jeder bekommt 4 Karten, 4 weitere liegen offen in der Mitte. Ein Bube in der Mitte wandert unter den Stapel und wird ersetzt. Hat niemand mehr Karten auf der Hand, gibt es je 4 neue (aber keine in die Mitte), bis der Stapel leer ist.</p>
<h3>Ein Zug</h3>
<p>Wer am Zug ist, spielt genau eine Karte aus und sammelt damit Karten aus der Mitte ein:</p>
<ul>
  <li><strong>Zahlkarte</strong> (As&nbsp;=&nbsp;1): Handkarte und eingesammelte Zahlkarten ergeben zusammen genau <strong>11</strong>. Beispiel: 6 nimmt 5, oder 6 nimmt 4&nbsp;+&nbsp;As.</li>
  <li><strong>König</strong> nimmt einen König, <strong>Dame</strong> nimmt eine Dame.</li>
  <li><strong>Bube</strong> räumt alle Zahlkarten und Buben aus der Mitte ab – Damen und Könige bleiben liegen.</li>
</ul>
<p>Kann man nichts einsammeln, legt man eine Karte offen in die Mitte.</p>
<h3>Wertung am Rundenende</h3>
<table class="mini-table">
  <tr><td>Meiste Karten</td><td>+2</td></tr>
  <tr><td>Meiste Kreuz ♣</td><td>+1</td></tr>
  <tr><td>Kreuz 2 (2♣)</td><td>+1</td></tr>
  <tr><td>Karo 10 (10♦)</td><td>+1</td></tr>
</table>
<p>Wer zuerst <strong>21 Punkte</strong> erreicht, gewinnt.</p>
<h3>Festlegungen dieser Umsetzung</h3>
<p class="muted small">Die Originalbeschreibung lässt einige Punkte offen. Hier gilt:</p>
<ul class="muted small">
  <li>Wer einsammeln kann, muss einsammeln. Ausnahme: Kann nur ein Bube etwas nehmen, darfst du stattdessen auch eine andere Karte ablegen.</li>
  <li>Bedienung: Ein Klick auf eine Karte zeigt, was sie nehmen würde; ein Doppelklick spielt sie aus (einsammeln oder ablegen). Hat eine Karte mehrere Möglichkeiten, wähle die Karten in der Mitte und klicke doppelt.</li>
  <li>Pro Zug wird genau eine Kombination genommen (bei Zahlkarten eine Gruppe mit Summe 11).</li>
  <li>Eine „Runde“ geht über den ganzen Stapel; erst dann wird gezählt.</li>
  <li>Was am Ende in der Mitte liegt, bekommt, wer zuletzt eingesammelt hat.</li>
  <li>Bei Gleichstand um die meisten Karten oder Kreuz gibt es den Punkt für niemanden.</li>
  <li>Erreichen mehrere gleichzeitig 21, gewinnt der höhere Stand; bei Gleichstand geht es weiter.</li>
  <li>Es beginnt der Spieler links vom Geber; der Geber wechselt jede Runde.</li>
</ul>`,

  en: `<p>Orlan is played with a 52-card deck by two, three or four players. With two or three players everyone plays alone; with four, the players sitting opposite each other form a team. The goal is to collect as many cards as possible – and the right ones – from the middle.</p>
<h3>Dealing</h3>
<p>Everyone gets 4 cards, and 4 more are laid face up in the middle. A Jack in the middle goes under the deck and is replaced. When nobody has cards left in hand, everyone gets 4 new ones (none go to the middle) until the deck is empty.</p>
<h3>A turn</h3>
<p>On your turn you play exactly one card and use it to collect cards from the middle:</p>
<ul>
  <li><strong>Number card</strong> (Ace&nbsp;=&nbsp;1): your card and the collected number cards add up to exactly <strong>11</strong>. Example: 6 takes 5, or 6 takes 4&nbsp;+&nbsp;Ace.</li>
  <li>A <strong>King</strong> takes a King, a <strong>Queen</strong> takes a Queen.</li>
  <li>A <strong>Jack</strong> sweeps all number cards and Jacks from the middle – Queens and Kings stay.</li>
</ul>
<p>If you can't collect anything, you place one card face up in the middle.</p>
<h3>Scoring at the end of a round</h3>
<table class="mini-table">
  <tr><td>Most cards</td><td>+2</td></tr>
  <tr><td>Most clubs ♣</td><td>+1</td></tr>
  <tr><td>2 of clubs (2♣)</td><td>+1</td></tr>
  <tr><td>10 of diamonds (10♦)</td><td>+1</td></tr>
</table>
<p>The first to reach <strong>21 points</strong> wins.</p>
<h3>House rules of this version</h3>
<p class="muted small">The original description leaves some points open. Here:</p>
<ul class="muted small">
  <li>If you can collect, you must. Exception: if only a Jack could take something, you may discard another card instead.</li>
  <li>Controls: clicking a card shows what it would take; double-clicking plays it (collect or discard). If a card has several options, pick the cards in the middle and double-click.</li>
  <li>Each turn takes exactly one combination (for number cards, one group adding up to 11).</li>
  <li>A “round” goes through the whole deck; only then are points counted.</li>
  <li>Whatever is left in the middle at the end goes to whoever collected last.</li>
  <li>If there is a tie for most cards or most clubs, nobody gets that point.</li>
  <li>If several players reach 21 at the same time, the higher score wins; on a tie, play continues.</li>
  <li>The player to the dealer's left starts; the dealer changes every round.</li>
</ul>`,

  sv: `<p>Orlan spelas med en kortlek på 52 kort av två, tre eller fyra spelare. Med två eller tre spelare spelar alla för sig själva; med fyra spelar de som sitter mittemot varandra i lag. Målet är att samla in så många kort som möjligt – och rätt kort – från mitten.</p>
<h3>Giv</h3>
<p>Alla får 4 kort, och 4 kort till läggs med framsidan upp i mitten. En knekt i mitten läggs under högen och ersätts. När ingen har kort kvar på handen får alla 4 nya (inga läggs i mitten) tills högen är slut.</p>
<h3>Ett drag</h3>
<p>Den som är i tur spelar exakt ett kort och samlar med det in kort från mitten:</p>
<ul>
  <li><strong>Sifferkort</strong> (ess&nbsp;=&nbsp;1): handkortet och de insamlade sifferkorten blir tillsammans exakt <strong>11</strong>. Exempel: 6 tar 5, eller 6 tar 4&nbsp;+&nbsp;ess.</li>
  <li><strong>Kung</strong> tar en kung, <strong>dam</strong> tar en dam.</li>
  <li><strong>Knekt</strong> tar alla sifferkort och knektar i mitten – damer och kungar ligger kvar.</li>
</ul>
<p>Kan man inte samla in något lägger man ett kort med framsidan upp i mitten.</p>
<h3>Poäng när rundan är slut</h3>
<table class="mini-table">
  <tr><td>Flest kort</td><td>+2</td></tr>
  <tr><td>Flest klöver ♣</td><td>+1</td></tr>
  <tr><td>Klöver 2 (2♣)</td><td>+1</td></tr>
  <tr><td>Ruter 10 (10♦)</td><td>+1</td></tr>
</table>
<p>Den som först når <strong>21 poäng</strong> vinner.</p>
<h3>Regler i den här versionen</h3>
<p class="muted small">Originalbeskrivningen lämnar vissa saker öppna. Här gäller:</p>
<ul class="muted small">
  <li>Kan du samla in måste du göra det. Undantag: om bara en knekt kan ta något får du lägga ut ett annat kort i stället.</li>
  <li>Styrning: ett klick på ett kort visar vad det skulle ta; ett dubbelklick spelar det (samla in eller lägga ut). Har ett kort flera möjligheter, välj korten i mitten och dubbelklicka.</li>
  <li>Varje drag tar exakt en kombination (för sifferkort en grupp med summan 11).</li>
  <li>En ”runda” går igenom hela kortleken; först då räknas poängen.</li>
  <li>Det som ligger kvar i mitten i slutet får den som senast samlade in.</li>
  <li>Vid lika antal kort eller klöver får ingen den poängen.</li>
  <li>Når flera 21 samtidigt vinner den högsta poängen; vid lika fortsätter spelet.</li>
  <li>Spelaren till vänster om givaren börjar; givaren byts varje runda.</li>
</ul>`,

  fr: `<p>Orlan se joue avec un jeu de 52 cartes, à deux, trois ou quatre joueurs. À deux ou à trois, chacun joue pour soi ; à quatre, les joueurs assis face à face forment une équipe. Le but est de ramasser au centre le plus de cartes possible – et les bonnes.</p>
<h3>Distribution</h3>
<p>Chacun reçoit 4 cartes, et 4 autres sont posées face visible au centre. Un valet au centre est glissé sous le talon et remplacé. Quand plus personne n'a de cartes en main, chacun en reçoit 4 nouvelles (aucune au centre) jusqu'à épuisement du talon.</p>
<h3>Un tour</h3>
<p>À ton tour, tu joues exactement une carte et tu ramasses avec elle des cartes au centre :</p>
<ul>
  <li><strong>Carte numérotée</strong> (as&nbsp;=&nbsp;1) : ta carte et les cartes numérotées ramassées font exactement <strong>11</strong>. Exemple : 6 prend 5, ou 6 prend 4&nbsp;+&nbsp;as.</li>
  <li>Le <strong>roi</strong> prend un roi, la <strong>dame</strong> prend une dame.</li>
  <li>Le <strong>valet</strong> ramasse toutes les cartes numérotées et tous les valets du centre – dames et rois restent.</li>
</ul>
<p>Si tu ne peux rien ramasser, tu poses une carte face visible au centre.</p>
<h3>Décompte en fin de manche</h3>
<table class="mini-table">
  <tr><td>Le plus de cartes</td><td>+2</td></tr>
  <tr><td>Le plus de trèfles ♣</td><td>+1</td></tr>
  <tr><td>2 de trèfle (2♣)</td><td>+1</td></tr>
  <tr><td>10 de carreau (10♦)</td><td>+1</td></tr>
</table>
<p>Le premier à atteindre <strong>21 points</strong> gagne.</p>
<h3>Règles de cette version</h3>
<p class="muted small">La description d'origine laisse certains points ouverts. Ici :</p>
<ul class="muted small">
  <li>Si tu peux ramasser, tu dois le faire. Exception : si seul un valet peut prendre quelque chose, tu peux poser une autre carte à la place.</li>
  <li>Commandes : un clic sur une carte montre ce qu’elle prendrait ; un double-clic la joue (ramasser ou poser). Si une carte a plusieurs possibilités, choisis les cartes au centre puis double-clique.</li>
  <li>Chaque tour prend exactement une combinaison (pour les cartes numérotées, un groupe dont la somme fait 11).</li>
  <li>Une « manche » parcourt tout le talon ; ce n'est qu'ensuite qu'on compte.</li>
  <li>Ce qui reste au centre à la fin revient au dernier joueur à avoir ramassé.</li>
  <li>En cas d'égalité pour le plus de cartes ou de trèfles, personne ne marque ce point.</li>
  <li>Si plusieurs joueurs atteignent 21 en même temps, le score le plus élevé gagne ; en cas d'égalité, on continue.</li>
  <li>Le joueur à gauche du donneur commence ; le donneur change à chaque manche.</li>
</ul>`,

  ar: `<p>تُلعب أورلان بمجموعة من 52 ورقة بين لاعبَين أو ثلاثة أو أربعة. مع لاعبَين أو ثلاثة يلعب كل واحد لنفسه، ومع أربعة يشكّل كل لاعبَين متقابلَين فريقًا. الهدف هو جمع أكبر عدد ممكن من الأوراق – والأوراق الصحيحة – من الوسط.</p>
<h3>التوزيع</h3>
<p>يحصل كل لاعب على 4 أوراق، وتوضع 4 أوراق أخرى مكشوفة في الوسط. إذا ظهر ولد في الوسط يوضع تحت الرزمة ويُستبدل. عندما لا تبقى أوراق في يد أحد، يحصل الجميع على 4 أوراق جديدة (ولا يوضع شيء في الوسط) حتى تنفد الرزمة.</p>
<h3>الدور</h3>
<p>يلعب صاحب الدور ورقة واحدة بالضبط ويجمع بها أوراقًا من الوسط:</p>
<ul>
  <li><strong>الورقة الرقمية</strong> (الآس&nbsp;=&nbsp;1): مجموع ورقتك والأوراق الرقمية التي تجمعها يساوي <strong>11</strong> بالضبط. مثال: 6 تأخذ 5، أو 6 تأخذ 4&nbsp;+&nbsp;آس.</li>
  <li><strong>الشايب</strong> يأخذ شايبًا، و<strong>البنت</strong> تأخذ بنتًا.</li>
  <li><strong>الولد</strong> يجمع كل الأوراق الرقمية وكل الأولاد من الوسط – وتبقى البنات والشياب.</li>
</ul>
<p>إذا لم تستطع جمع أي شيء، تضع ورقة مكشوفة في الوسط.</p>
<h3>الحساب في نهاية الجولة</h3>
<table class="mini-table">
  <tr><td>أكثر الأوراق</td><td>+2</td></tr>
  <tr><td>أكثر السباتي ♣</td><td>+1</td></tr>
  <tr><td>2 سباتي (2♣)</td><td>+1</td></tr>
  <tr><td>10 ديناري (10♦)</td><td>+1</td></tr>
</table>
<p>يفوز أول من يصل إلى <strong>21 نقطة</strong>.</p>
<h3>قواعد هذه النسخة</h3>
<p class="muted small">الوصف الأصلي يترك بعض النقاط مفتوحة. هنا تُطبَّق القواعد التالية:</p>
<ul class="muted small">
  <li>إذا كان بإمكانك الجمع فعليك أن تجمع. استثناء: إذا كان الولد وحده يستطيع أخذ شيء، يجوز لك أن تضع ورقة أخرى بدلًا منه.</li>
  <li>طريقة اللعب: النقر على ورقة يُظهر ما ستأخذه، والنقر المزدوج يلعبها (جمع أو وضع). إذا كان للورقة عدة خيارات، اختر الأوراق في الوسط ثم انقر نقرًا مزدوجًا.</li>
  <li>في كل دور تُؤخذ مجموعة واحدة بالضبط (للأوراق الرقمية مجموعة مجموعها 11).</li>
  <li>تمتد «الجولة» على الرزمة كاملة، وبعدها فقط تُحسب النقاط.</li>
  <li>ما يتبقى في الوسط في النهاية يذهب إلى آخر من جمع.</li>
  <li>عند التعادل في أكثر الأوراق أو أكثر السباتي لا يحصل أحد على تلك النقطة.</li>
  <li>إذا وصل أكثر من لاعب إلى 21 في الوقت نفسه يفوز صاحب النتيجة الأعلى، وعند التعادل يستمر اللعب.</li>
  <li>يبدأ اللاعب الجالس على يسار الموزّع، ويتغير الموزّع في كل جولة.</li>
</ul>`,
};

const D = {
  de: {
    docTitle: 'Orlan – Das Kartenspiel',
    language: 'Sprache',
    tagline: 'Das Kartenspiel um die Elf',
    inviteTitle: 'Du bist an einen Tisch eingeladen',
    table: 'Tisch',
    nameLabel: 'Dein Name',
    namePh: 'z. B. Mila',
    join: 'Platz nehmen',
    cancelJoin: 'Lieber allein spielen',
    players: 'Spieler',
    playersAria: 'Anzahl Spieler',
    teams4: '4 · Teams',
    computer: 'Computer',
    levelAria: 'Spielstärke des Computers',
    easy: 'Gemütlich',
    normal: 'Gewieft',
    solo: 'Gegen den Computer spielen',
    orFriends: 'oder mit Freunden',
    host: 'Online-Tisch eröffnen',
    hostNote: 'Freie Plätze übernimmt der Computer. Kein Konto, kein Server – die Verbindung läuft direkt zwischen den Browsern.',
    rules: 'Spielregeln',
    rulesHtml: RULES.de,
    install: 'App installieren',
    backMenu: '← Menü',
    connecting: 'Verbinde …',
    seats: 'Plätze',
    lp2: '2 Spieler',
    lp3: '3 Spieler',
    lp4: '4 Spieler (2 Teams)',
    start: 'Spiel starten',
    inviteFriends: 'Freunde einladen',
    inviteNote: 'Teile den Link oder lass den QR-Code scannen.',
    inviteLink: 'Einladungslink',
    copy: 'Kopieren',
    share: 'Teilen …',
    qrShow: 'QR-Code zeigen',
    qrHide: 'QR-Code verbergen',
    qrAlt: 'QR-Code mit Einladungslink',
    qrScan: 'Mit der Handykamera scannen, um beizutreten',
    gameTable: 'Spieltisch',
    menu: 'Menü',
    invite: 'Einladen',
    rulesShort: 'Regeln',
    deck: 'Kartenstapel',
    ground: 'Karten in der Mitte',
    play: 'Zug ausführen',
    points: 'Punkte',
    to21: 'bis 21',
    history: 'Verlauf',
    pause: 'Pause',
    resume: 'Weiterspielen',
    leave: 'Tisch verlassen',
    inviteDlgTitle: 'Mitspieler einladen',
    inviteDlgNote: 'Neue Spieler können nur vor Spielbeginn Platz nehmen. Wer die Verbindung verliert, kommt mit demselben Link zurück an seinen Platz.',
    close: 'Schließen',
    gotIt: 'Verstanden',
    emptyDeck: 'leer',
    emptyGround: 'Die Mitte ist leer',
    iosTitle: 'Orlan installieren',
    iosHtml: 'Tippe auf <strong>Teilen</strong> <span aria-hidden="true">⎙</span> (in Safari unten, in Chrome oben) und dann auf <strong>„Zum Home-Bildschirm“</strong>.',
    installIos: 'Zum Home-Bildschirm',
    installAndroid: 'Zum Startbildschirm hinzufügen',
    androidHtml: 'Tippe im Browser oben rechts auf das Menü <strong>⋮</strong> und dann auf <strong>„App installieren“</strong> oder <strong>„Zum Startbildschirm hinzufügen“</strong>.',
    macHtml: 'Wähle in Safari in der Menüleiste <strong>Ablage → Zum Dock hinzufügen</strong>.',
    desktopHtml: 'Klicke in der Adressleiste auf das Installieren-Symbol oder wähle im Browsermenü <strong>„App installieren“</strong>.',
    iosNote: 'Danach startet Orlan wie eine App im Vollbild und funktioniert gegen den Computer auch offline.',
    okay: 'Alles klar',
    noscript: 'Dieses Spiel braucht JavaScript.',

    you: 'Du',
    youTag: 'du',
    guest: 'Gast',
    hostName: 'Gastgeber',
    illegal: 'Dieser Zug ist nicht erlaubt.',
    relayFail: 'Signal-Server nicht erreichbar',
    netConnected: '{n} verbunden',
    netSearching: 'Suche Tisch …',
    netWaiting: 'Warte auf Mitspieler …',
    backAtTable: '{name} ist zurück am Tisch.',
    byeFull: 'Der Tisch ist leider voll.',
    byeRunning: 'An diesem Tisch läuft bereits ein Spiel.',
    byeDefault: 'Beitritt nicht möglich.',
    seated: '{name} hat Platz genommen.',
    leftTable: '{name} hat den Tisch verlassen.',
    awayBot: '{name} ist weg – der Computer spielt so lange weiter.',
    hostLost: 'Der Gastgeber hat die Verbindung verloren. Warte, bis er zurück ist …',
    notFound: 'Noch kein Tisch gefunden. Ist der Gastgeber online? Die Verbindung kann einen Moment dauern.',
    teamRed: 'Team Rot',
    teamBlue: 'Team Blau',
    hostTag: 'Gastgeber',
    disconnected: 'getrennt',
    freeSeat: 'Freier Platz – übernimmt der Computer',
    swapTitle: 'Mit dem nächsten Platz tauschen',
    swapAria: 'Platz tauschen',
    hint4: 'Gegenüber sitzende Spieler (Platz 1 & 3, 2 & 4) bilden ein Team.',
    hint3: 'Zu dritt spielt jeder für sich. Lade bis zu zwei Personen ein – freie Plätze übernimmt der Computer.',
    hint2: 'Lade eine Person ein – oder starte direkt gegen den Computer.',
    lobbyConnecting: 'Verbinde mit dem Tisch …',
    lobbyWaitHost: 'Warte, bis der Gastgeber das Spiel startet …',
    tooMany: 'Es sitzen schon {n} Personen am Tisch.',
    copied: 'Link kopiert ✓',
    shareTitle: 'Orlan – spiel mit mir!',
    shareText: 'Komm an meinen Orlan-Tisch:',
    teamYours: 'Ihr ({a} & {b})',
    teamPair: '{a} & {b}',
    dealer: 'Geber',
    dealerShort: 'G',
    collectedTitle: 'Gesammelte Karten',
    collected: '{n} gesammelt',
    infoRound: 'Runde <strong>{n}</strong>',
    infoDeal: 'Austeilen {n}',
    yourTurn: 'Du bist am Zug',
    theirTurn: '{name} ist am Zug',
    roundEndShort: 'Rundenende',
    logRound: 'Runde {n} – {name} gibt.',
    logNewDeal: 'Neue Karten – Austeilen {n}.',
    keyTitle: 'Taste {n}',
    thinking: '{name} überlegt …',
    sending: 'Zug wird übertragen …',
    lastTake: 'Letzte Karte: {card} nimmt {take} – wird automatisch gespielt …',
    lastDiscard: 'Letzte Karte: {card} wird automatisch abgelegt …',
    hintChoose: 'Klicke eine Karte an – <span class="dot">●</span> kann einsammeln. Doppelklick spielt sie.',
    hintNoCapture: 'Du kannst nichts einsammeln – Doppelklick auf eine Karte legt sie ab.',
    hintMustCapture: 'Mit dieser Karte geht nichts – du musst einsammeln, wenn eine Karte es kann.',
    hintDiscard: '{card} ablegen? Doppelklick oder „Ablegen“.',
    discard: 'Ablegen',
    hintSum: 'Wähle in der Mitte, was {card} zu 11 ergänzt.',
    hintMore: '– wähle weitere Karten.',
    hintWhich: 'Welche Karte soll {card} nehmen? Wähle sie in der Mitte.',
    hintConfirmTake: '{card} nimmt {take} – Doppelklick zum Einsammeln.',
    collect: 'Einsammeln',
    clubsTitle: 'Kreuz-Karten',
    twoClubs: 'Kreuz 2',
    tenDiamonds: 'Karo 10',
    logDiscardMe: 'Du legst {card} ab.',
    logDiscard: '{name} legt {card} ab.',
    logTakeMe: 'Du nimmst mit {card}: {take}',
    logTake: '{name} nimmt mit {card}: {take}',
    gameOver: 'Spielende',
    roundOver: 'Runde {n} beendet',
    wonTeam: 'Ihr habt gewonnen!',
    wonMe: 'Du hast gewonnen!',
    winsTeam: '{name} gewinnen.',
    winsOne: '{name} gewinnt.',
    leftover: 'Die übrigen {n} Karten aus der Mitte gehen an {name}.',
    thCards: 'Karten',
    thRound: 'Runde',
    thTotal: 'Gesamt',
    'pt.mostCards': 'Meiste Karten (+2)',
    'pt.mostClubs': 'Meiste Kreuz (+1)',
    'pt.twoClubs': 'Kreuz 2 (+1)',
    'pt.tenDiamonds': 'Karo 10 (+1)',
    toMenu: 'Zum Menü',
    newGame: 'Neues Spiel',
    nextRound: 'Nächste Runde',
    waitHost: 'Warte auf den Gastgeber …',
    viewTable: 'Tisch ansehen',
    confirmLeave: 'Den Tisch wirklich verlassen?',
    installed: 'Orlan ist jetzt als App installiert 🎉',
    offline: 'Keine Internetverbindung – gegen den Computer kannst du weiterspielen.',
    offlineOnline: 'Du bist offline. Online-Tische brauchen eine Internetverbindung.',
  },

  en: {
    docTitle: 'Orlan – The Card Game',
    language: 'Language',
    tagline: 'The card game of eleven',
    inviteTitle: "You've been invited to a table",
    table: 'Table',
    nameLabel: 'Your name',
    namePh: 'e.g. Mila',
    join: 'Take a seat',
    cancelJoin: "I'd rather play alone",
    players: 'Players',
    playersAria: 'Number of players',
    teams4: '4 · Teams',
    computer: 'Computer',
    levelAria: 'Computer strength',
    easy: 'Relaxed',
    normal: 'Crafty',
    solo: 'Play against the computer',
    orFriends: 'or with friends',
    host: 'Open an online table',
    hostNote: 'The computer fills empty seats. No account, no server – the connection runs directly between browsers.',
    rules: 'Rules',
    rulesHtml: RULES.en,
    install: 'Install app',
    backMenu: '← Menu',
    connecting: 'Connecting …',
    seats: 'Seats',
    lp2: '2 players',
    lp3: '3 players',
    lp4: '4 players (2 teams)',
    start: 'Start game',
    inviteFriends: 'Invite friends',
    inviteNote: 'Share the link or let someone scan the QR code.',
    inviteLink: 'Invite link',
    copy: 'Copy',
    share: 'Share …',
    qrShow: 'Show QR code',
    qrHide: 'Hide QR code',
    qrAlt: 'QR code with invite link',
    qrScan: 'Scan with a phone camera to join',
    gameTable: 'Game table',
    menu: 'Menu',
    invite: 'Invite',
    rulesShort: 'Rules',
    deck: 'Deck',
    ground: 'Cards in the middle',
    play: 'Play',
    points: 'Points',
    to21: 'to 21',
    history: 'History',
    pause: 'Paused',
    resume: 'Resume',
    leave: 'Leave table',
    inviteDlgTitle: 'Invite players',
    inviteDlgNote: 'New players can only join before the game starts. Anyone who loses the connection can return to their seat with the same link.',
    close: 'Close',
    gotIt: 'Got it',
    emptyDeck: 'empty',
    emptyGround: 'The middle is empty',
    iosTitle: 'Install Orlan',
    iosHtml: 'Tap <strong>Share</strong> <span aria-hidden="true">⎙</span> (at the bottom in Safari, at the top in Chrome), then <strong>“Add to Home Screen”</strong>.',
    installIos: 'Add to Home Screen',
    installAndroid: 'Add to Home screen',
    androidHtml: 'Tap the browser menu <strong>⋮</strong> at the top right, then <strong>“Install app”</strong> or <strong>“Add to Home screen”</strong>.',
    macHtml: 'In Safari, choose <strong>File → Add to Dock</strong> in the menu bar.',
    desktopHtml: 'Click the install icon in the address bar or choose <strong>“Install app”</strong> in the browser menu.',
    iosNote: 'Orlan then opens full-screen like an app and works offline against the computer.',
    okay: 'OK',
    noscript: 'This game needs JavaScript.',

    you: 'You',
    youTag: 'you',
    guest: 'Guest',
    hostName: 'Host',
    illegal: "That move isn't allowed.",
    relayFail: "Can't reach the signalling server",
    netConnected: '{n} connected',
    netSearching: 'Looking for table …',
    netWaiting: 'Waiting for players …',
    backAtTable: '{name} is back at the table.',
    byeFull: 'Sorry, the table is full.',
    byeRunning: 'A game is already running at this table.',
    byeDefault: "Couldn't join.",
    seated: '{name} took a seat.',
    leftTable: '{name} left the table.',
    awayBot: '{name} is gone – the computer plays for them meanwhile.',
    hostLost: 'The host lost the connection. Waiting for them to return …',
    notFound: 'No table found yet. Is the host online? Connecting can take a moment.',
    teamRed: 'Team Red',
    teamBlue: 'Team Blue',
    hostTag: 'host',
    disconnected: 'disconnected',
    freeSeat: 'Empty seat – the computer plays',
    swapTitle: 'Swap with the next seat',
    swapAria: 'Swap seat',
    hint4: 'Players sitting opposite each other (seats 1 & 3, 2 & 4) form a team.',
    hint3: 'With three players, everyone plays alone. Invite up to two people – the computer fills empty seats.',
    hint2: 'Invite someone – or start right away against the computer.',
    lobbyConnecting: 'Connecting to the table …',
    lobbyWaitHost: 'Waiting for the host to start the game …',
    tooMany: 'There are already {n} people at the table.',
    copied: 'Link copied ✓',
    shareTitle: 'Orlan – play with me!',
    shareText: 'Join my Orlan table:',
    teamYours: 'You ({a} & {b})',
    teamPair: '{a} & {b}',
    dealer: 'Dealer',
    dealerShort: 'D',
    collectedTitle: 'Collected cards',
    collected: '{n} collected',
    infoRound: 'Round <strong>{n}</strong>',
    infoDeal: 'Deal {n}',
    yourTurn: 'Your turn',
    theirTurn: "{name}'s turn",
    roundEndShort: 'End of round',
    logRound: 'Round {n} – {name} deals.',
    logNewDeal: 'New cards – deal {n}.',
    keyTitle: 'Key {n}',
    thinking: '{name} is thinking …',
    sending: 'Sending move …',
    lastTake: 'Last card: {card} takes {take} – playing automatically …',
    lastDiscard: 'Last card: {card} is discarded automatically …',
    hintChoose: 'Click a card – <span class="dot">●</span> can collect. Double-click plays it.',
    hintNoCapture: 'You can\'t collect anything – double-click a card to discard it.',
    hintMustCapture: "This card can't take anything – you must collect when a card can.",
    hintDiscard: 'Discard {card}? Double-click or press “Discard”.',
    discard: 'Discard',
    hintSum: 'Pick the cards in the middle that make {card} add up to 11.',
    hintMore: '– pick more cards.',
    hintWhich: 'Which card should {card} take? Pick it in the middle.',
    hintConfirmTake: '{card} takes {take} – double-click to collect.',
    collect: 'Collect',
    clubsTitle: 'Clubs',
    twoClubs: '2 of clubs',
    tenDiamonds: '10 of diamonds',
    logDiscardMe: 'You discard {card}.',
    logDiscard: '{name} discards {card}.',
    logTakeMe: 'You take with {card}: {take}',
    logTake: '{name} takes with {card}: {take}',
    gameOver: 'Game over',
    roundOver: 'Round {n} finished',
    wonTeam: 'Your team won!',
    wonMe: 'You won!',
    winsTeam: '{name} win.',
    winsOne: '{name} wins.',
    leftover: 'The remaining {n} cards in the middle go to {name}.',
    thCards: 'Cards',
    thRound: 'Round',
    thTotal: 'Total',
    'pt.mostCards': 'Most cards (+2)',
    'pt.mostClubs': 'Most clubs (+1)',
    'pt.twoClubs': '2 of clubs (+1)',
    'pt.tenDiamonds': '10 of diamonds (+1)',
    toMenu: 'Menu',
    newGame: 'New game',
    nextRound: 'Next round',
    waitHost: 'Waiting for the host …',
    viewTable: 'View table',
    confirmLeave: 'Really leave the table?',
    installed: 'Orlan is now installed as an app 🎉',
    offline: 'No internet connection – you can keep playing against the computer.',
    offlineOnline: "You're offline. Online tables need an internet connection.",
  },

  sv: {
    docTitle: 'Orlan – Kortspelet',
    language: 'Språk',
    tagline: 'Kortspelet om elva',
    inviteTitle: 'Du är inbjuden till ett bord',
    table: 'Bord',
    nameLabel: 'Ditt namn',
    namePh: 't.ex. Mila',
    join: 'Sätt dig',
    cancelJoin: 'Hellre spela ensam',
    players: 'Spelare',
    playersAria: 'Antal spelare',
    teams4: '4 · Lag',
    computer: 'Dator',
    levelAria: 'Datorns spelstyrka',
    easy: 'Lugn',
    normal: 'Listig',
    solo: 'Spela mot datorn',
    orFriends: 'eller med vänner',
    host: 'Öppna ett onlinebord',
    hostNote: 'Datorn tar lediga platser. Inget konto, ingen server – anslutningen går direkt mellan webbläsarna.',
    rules: 'Spelregler',
    rulesHtml: RULES.sv,
    install: 'Installera app',
    backMenu: '← Meny',
    connecting: 'Ansluter …',
    seats: 'Platser',
    lp2: '2 spelare',
    lp3: '3 spelare',
    lp4: '4 spelare (2 lag)',
    start: 'Starta spelet',
    inviteFriends: 'Bjud in vänner',
    inviteNote: 'Dela länken eller låt någon skanna QR-koden.',
    inviteLink: 'Inbjudningslänk',
    copy: 'Kopiera',
    share: 'Dela …',
    qrShow: 'Visa QR-kod',
    qrHide: 'Dölj QR-kod',
    qrAlt: 'QR-kod med inbjudningslänk',
    qrScan: 'Skanna med mobilkameran för att gå med',
    gameTable: 'Spelbord',
    menu: 'Meny',
    invite: 'Bjud in',
    rulesShort: 'Regler',
    deck: 'Kortlek',
    ground: 'Kort i mitten',
    play: 'Spela',
    points: 'Poäng',
    to21: 'till 21',
    history: 'Händelser',
    pause: 'Paus',
    resume: 'Fortsätt spela',
    leave: 'Lämna bordet',
    inviteDlgTitle: 'Bjud in spelare',
    inviteDlgNote: 'Nya spelare kan bara sätta sig innan spelet börjar. Den som tappar anslutningen kommer tillbaka till sin plats med samma länk.',
    close: 'Stäng',
    gotIt: 'Uppfattat',
    emptyDeck: 'tom',
    emptyGround: 'Mitten är tom',
    iosTitle: 'Installera Orlan',
    iosHtml: 'Tryck på <strong>Dela</strong> <span aria-hidden="true">⎙</span> (i Safari längst ned, i Chrome högst upp) och sedan på <strong>”Lägg till på hemskärmen”</strong>.',
    installIos: 'Lägg till på hemskärmen',
    installAndroid: 'Lägg till på startskärmen',
    androidHtml: 'Tryck på webbläsarens meny <strong>⋮</strong> uppe till höger och sedan på <strong>”Installera app”</strong> eller <strong>”Lägg till på startskärmen”</strong>.',
    macHtml: 'I Safari väljer du <strong>Arkiv → Lägg till i Dock</strong> i menyraden.',
    desktopHtml: 'Klicka på installationsikonen i adressfältet eller välj <strong>”Installera app”</strong> i webbläsarens meny.',
    iosNote: 'Sedan startar Orlan som en app i helskärm och fungerar offline mot datorn.',
    okay: 'Okej',
    noscript: 'Det här spelet behöver JavaScript.',

    you: 'Du',
    youTag: 'du',
    guest: 'Gäst',
    hostName: 'Värd',
    illegal: 'Det draget är inte tillåtet.',
    relayFail: 'Signalservern går inte att nå',
    netConnected: '{n} anslutna',
    netSearching: 'Söker bord …',
    netWaiting: 'Väntar på spelare …',
    backAtTable: '{name} är tillbaka vid bordet.',
    byeFull: 'Tyvärr, bordet är fullt.',
    byeRunning: 'Ett spel pågår redan vid det här bordet.',
    byeDefault: 'Det gick inte att gå med.',
    seated: '{name} har satt sig.',
    leftTable: '{name} har lämnat bordet.',
    awayBot: '{name} är borta – datorn spelar så länge.',
    hostLost: 'Värden har tappat anslutningen. Väntar på att hen kommer tillbaka …',
    notFound: 'Inget bord hittat än. Är värden online? Anslutningen kan ta en stund.',
    teamRed: 'Lag Röd',
    teamBlue: 'Lag Blå',
    hostTag: 'värd',
    disconnected: 'frånkopplad',
    freeSeat: 'Ledig plats – datorn spelar',
    swapTitle: 'Byt med nästa plats',
    swapAria: 'Byt plats',
    hint4: 'Spelare som sitter mittemot varandra (plats 1 & 3, 2 & 4) bildar lag.',
    hint3: 'Tre spelare: alla spelar för sig själva. Bjud in upp till två personer – datorn tar lediga platser.',
    hint2: 'Bjud in någon – eller börja direkt mot datorn.',
    lobbyConnecting: 'Ansluter till bordet …',
    lobbyWaitHost: 'Väntar på att värden startar spelet …',
    tooMany: 'Det sitter redan {n} personer vid bordet.',
    copied: 'Länken kopierad ✓',
    shareTitle: 'Orlan – spela med mig!',
    shareText: 'Kom till mitt Orlan-bord:',
    teamYours: 'Ni ({a} & {b})',
    teamPair: '{a} & {b}',
    dealer: 'Givare',
    dealerShort: 'G',
    collectedTitle: 'Insamlade kort',
    collected: '{n} insamlade',
    infoRound: 'Runda <strong>{n}</strong>',
    infoDeal: 'Giv {n}',
    yourTurn: 'Din tur',
    theirTurn: '{name}s tur',
    roundEndShort: 'Rundan slut',
    logRound: 'Runda {n} – {name} ger.',
    logNewDeal: 'Nya kort – giv {n}.',
    keyTitle: 'Tangent {n}',
    thinking: '{name} funderar …',
    sending: 'Draget skickas …',
    lastTake: 'Sista kortet: {card} tar {take} – spelas automatiskt …',
    lastDiscard: 'Sista kortet: {card} läggs ut automatiskt …',
    hintChoose: 'Klicka på ett kort – <span class="dot">●</span> kan samla in. Dubbelklick spelar det.',
    hintNoCapture: 'Du kan inte samla in något – dubbelklicka på ett kort för att lägga ut det.',
    hintMustCapture: 'Det här kortet kan inte ta något – du måste samla in när ett kort kan.',
    hintDiscard: 'Lägga ut {card}? Dubbelklicka eller ”Lägg ut”.',
    discard: 'Lägg ut',
    hintSum: 'Välj korten i mitten som kompletterar {card} till 11.',
    hintMore: '– välj fler kort.',
    hintWhich: 'Vilket kort ska {card} ta? Välj det i mitten.',
    hintConfirmTake: '{card} tar {take} – dubbelklicka för att samla in.',
    collect: 'Samla in',
    clubsTitle: 'Klöverkort',
    twoClubs: 'Klöver 2',
    tenDiamonds: 'Ruter 10',
    logDiscardMe: 'Du lägger ut {card}.',
    logDiscard: '{name} lägger ut {card}.',
    logTakeMe: 'Du tar med {card}: {take}',
    logTake: '{name} tar med {card}: {take}',
    gameOver: 'Spelet är slut',
    roundOver: 'Runda {n} klar',
    wonTeam: 'Ni har vunnit!',
    wonMe: 'Du har vunnit!',
    winsTeam: '{name} vinner.',
    winsOne: '{name} vinner.',
    leftover: 'De återstående {n} korten i mitten går till {name}.',
    thCards: 'Kort',
    thRound: 'Runda',
    thTotal: 'Totalt',
    'pt.mostCards': 'Flest kort (+2)',
    'pt.mostClubs': 'Flest klöver (+1)',
    'pt.twoClubs': 'Klöver 2 (+1)',
    'pt.tenDiamonds': 'Ruter 10 (+1)',
    toMenu: 'Till menyn',
    newGame: 'Nytt spel',
    nextRound: 'Nästa runda',
    waitHost: 'Väntar på värden …',
    viewTable: 'Visa bordet',
    confirmLeave: 'Vill du verkligen lämna bordet?',
    installed: 'Orlan är nu installerat som app 🎉',
    offline: 'Ingen internetanslutning – du kan fortsätta spela mot datorn.',
    offlineOnline: 'Du är offline. Onlinebord kräver en internetanslutning.',
  },

  fr: {
    docTitle: 'Orlan – Le jeu de cartes',
    language: 'Langue',
    tagline: 'Le jeu de cartes du onze',
    inviteTitle: 'Tu es invité·e à une table',
    table: 'Table',
    nameLabel: 'Ton prénom',
    namePh: 'p. ex. Mila',
    join: "S'asseoir",
    cancelJoin: 'Plutôt jouer seul·e',
    players: 'Joueurs',
    playersAria: 'Nombre de joueurs',
    teams4: '4 · Équipes',
    computer: 'Ordinateur',
    levelAria: "Niveau de l'ordinateur",
    easy: 'Détendu',
    normal: 'Rusé',
    solo: "Jouer contre l'ordinateur",
    orFriends: 'ou avec des amis',
    host: 'Ouvrir une table en ligne',
    hostNote: "L'ordinateur occupe les places libres. Ni compte, ni serveur – la connexion passe directement entre les navigateurs.",
    rules: 'Règles du jeu',
    rulesHtml: RULES.fr,
    install: "Installer l'appli",
    backMenu: '← Menu',
    connecting: 'Connexion …',
    seats: 'Places',
    lp2: '2 joueurs',
    lp3: '3 joueurs',
    lp4: '4 joueurs (2 équipes)',
    start: 'Lancer la partie',
    inviteFriends: 'Inviter des amis',
    inviteNote: 'Partage le lien ou fais scanner le QR code.',
    inviteLink: "Lien d'invitation",
    copy: 'Copier',
    share: 'Partager …',
    qrShow: 'Afficher le QR code',
    qrHide: 'Masquer le QR code',
    qrAlt: "QR code avec le lien d'invitation",
    qrScan: "Scanne avec l'appareil photo du téléphone pour rejoindre",
    gameTable: 'Table de jeu',
    menu: 'Menu',
    invite: 'Inviter',
    rulesShort: 'Règles',
    deck: 'Talon',
    ground: 'Cartes au centre',
    play: 'Jouer',
    points: 'Points',
    to21: 'en 21',
    history: 'Historique',
    pause: 'Pause',
    resume: 'Reprendre',
    leave: 'Quitter la table',
    inviteDlgTitle: 'Inviter des joueurs',
    inviteDlgNote: 'Les nouveaux joueurs ne peuvent rejoindre qu’avant le début de la partie. En cas de déconnexion, le même lien ramène à sa place.',
    close: 'Fermer',
    gotIt: 'Compris',
    emptyDeck: 'vide',
    emptyGround: 'Le centre est vide',
    iosTitle: 'Installer Orlan',
    iosHtml: 'Touche <strong>Partager</strong> <span aria-hidden="true">⎙</span> (en bas dans Safari, en haut dans Chrome), puis <strong>« Sur l’écran d’accueil »</strong>.',
    installIos: 'Sur l\'écran d\'accueil',
    installAndroid: 'Ajouter à l\'écran d\'accueil',
    androidHtml: 'Touche le menu du navigateur <strong>⋮</strong> en haut à droite, puis <strong>« Installer l’application »</strong> ou <strong>« Ajouter à l’écran d’accueil »</strong>.',
    macHtml: 'Dans Safari, choisis <strong>Fichier → Ajouter au Dock</strong> dans la barre des menus.',
    desktopHtml: 'Clique sur l’icône d’installation dans la barre d’adresse ou choisis <strong>« Installer l’application »</strong> dans le menu du navigateur.',
    iosNote: "Orlan s'ouvre alors en plein écran comme une appli et fonctionne hors ligne contre l'ordinateur.",
    okay: "D'accord",
    noscript: 'Ce jeu a besoin de JavaScript.',

    you: 'Toi',
    youTag: 'toi',
    guest: 'Invité',
    hostName: 'Hôte',
    illegal: "Ce coup n'est pas autorisé.",
    relayFail: 'Serveur de signalisation injoignable',
    netConnected: '{n} connecté(s)',
    netSearching: 'Recherche de la table …',
    netWaiting: 'En attente de joueurs …',
    backAtTable: '{name} est de retour à la table.',
    byeFull: 'Désolé, la table est complète.',
    byeRunning: 'Une partie est déjà en cours à cette table.',
    byeDefault: 'Impossible de rejoindre.',
    seated: '{name} a pris place.',
    leftTable: '{name} a quitté la table.',
    awayBot: "{name} est parti·e – l'ordinateur joue en attendant.",
    hostLost: "L'hôte a perdu la connexion. On attend son retour …",
    notFound: "Aucune table trouvée pour l'instant. L'hôte est-il en ligne ? La connexion peut prendre un moment.",
    teamRed: 'Équipe rouge',
    teamBlue: 'Équipe bleue',
    hostTag: 'hôte',
    disconnected: 'déconnecté·e',
    freeSeat: "Place libre – l'ordinateur joue",
    swapTitle: 'Échanger avec la place suivante',
    swapAria: 'Échanger la place',
    hint4: 'Les joueurs assis face à face (places 1 & 3, 2 & 4) forment une équipe.',
    hint3: "À trois, chacun joue pour soi. Invite jusqu'à deux personnes – l'ordinateur occupe les places libres.",
    hint2: "Invite quelqu'un – ou commence tout de suite contre l'ordinateur.",
    lobbyConnecting: 'Connexion à la table …',
    lobbyWaitHost: "En attente du lancement par l'hôte …",
    tooMany: 'Il y a déjà {n} personnes à la table.',
    copied: 'Lien copié ✓',
    shareTitle: 'Orlan – joue avec moi !',
    shareText: 'Rejoins ma table d’Orlan :',
    teamYours: 'Vous ({a} & {b})',
    teamPair: '{a} & {b}',
    dealer: 'Donneur',
    dealerShort: 'D',
    collectedTitle: 'Cartes ramassées',
    collected: '{n} ramassées',
    infoRound: 'Manche <strong>{n}</strong>',
    infoDeal: 'Donne {n}',
    yourTurn: 'À toi de jouer',
    theirTurn: 'Au tour de {name}',
    roundEndShort: 'Fin de manche',
    logRound: 'Manche {n} – {name} distribue.',
    logNewDeal: 'Nouvelles cartes – donne {n}.',
    keyTitle: 'Touche {n}',
    thinking: '{name} réfléchit …',
    sending: 'Envoi du coup …',
    lastTake: 'Dernière carte : {card} prend {take} – jouée automatiquement …',
    lastDiscard: 'Dernière carte : {card} est posée automatiquement …',
    hintChoose: 'Clique sur une carte – <span class="dot">●</span> peut ramasser. Double-clic pour la jouer.',
    hintNoCapture: 'Tu ne peux rien ramasser – double-clique sur une carte pour la poser.',
    hintMustCapture: 'Cette carte ne prend rien – tu dois ramasser quand une carte le peut.',
    hintDiscard: 'Poser {card} ? Double-clic ou « Poser ».',
    discard: 'Poser',
    hintSum: 'Choisis au centre les cartes qui complètent {card} à 11.',
    hintMore: '– choisis d’autres cartes.',
    hintWhich: 'Quelle carte {card} doit-elle prendre ? Choisis-la au centre.',
    hintConfirmTake: '{card} prend {take} – double-clic pour ramasser.',
    collect: 'Ramasser',
    clubsTitle: 'Trèfles',
    twoClubs: '2 de trèfle',
    tenDiamonds: '10 de carreau',
    logDiscardMe: 'Tu poses {card}.',
    logDiscard: '{name} pose {card}.',
    logTakeMe: 'Tu prends avec {card} : {take}',
    logTake: '{name} prend avec {card} : {take}',
    gameOver: 'Fin de la partie',
    roundOver: 'Manche {n} terminée',
    wonTeam: 'Votre équipe a gagné !',
    wonMe: 'Tu as gagné !',
    winsTeam: '{name} gagnent.',
    winsOne: '{name} gagne.',
    leftover: 'Les {n} cartes restées au centre vont à {name}.',
    thCards: 'Cartes',
    thRound: 'Manche',
    thTotal: 'Total',
    'pt.mostCards': 'Le plus de cartes (+2)',
    'pt.mostClubs': 'Le plus de trèfles (+1)',
    'pt.twoClubs': '2 de trèfle (+1)',
    'pt.tenDiamonds': '10 de carreau (+1)',
    toMenu: 'Menu',
    newGame: 'Nouvelle partie',
    nextRound: 'Manche suivante',
    waitHost: "En attente de l'hôte …",
    viewTable: 'Voir la table',
    confirmLeave: 'Vraiment quitter la table ?',
    installed: 'Orlan est maintenant installé comme appli 🎉',
    offline: "Pas de connexion Internet – tu peux continuer contre l'ordinateur.",
    offlineOnline: 'Tu es hors ligne. Les tables en ligne ont besoin d’Internet.',
  },

  ar: {
    docTitle: 'أورلان – لعبة الورق',
    language: 'اللغة',
    tagline: 'لعبة الورق حول الرقم أحد عشر',
    inviteTitle: 'أنت مدعو إلى طاولة',
    table: 'الطاولة',
    nameLabel: 'اسمك',
    namePh: 'مثلًا: ميلا',
    join: 'اجلس إلى الطاولة',
    cancelJoin: 'أفضّل اللعب وحدي',
    players: 'اللاعبون',
    playersAria: 'عدد اللاعبين',
    teams4: '4 · فرق',
    computer: 'الحاسوب',
    levelAria: 'مستوى الحاسوب',
    easy: 'هادئ',
    normal: 'ماكر',
    solo: 'العب ضد الحاسوب',
    orFriends: 'أو مع الأصدقاء',
    host: 'افتح طاولة على الإنترنت',
    hostNote: 'يشغل الحاسوب المقاعد الفارغة. بلا حساب ولا خادم – يجري الاتصال مباشرة بين المتصفحات.',
    rules: 'قواعد اللعبة',
    rulesHtml: RULES.ar,
    install: 'ثبّت التطبيق',
    backMenu: '→ القائمة',
    connecting: 'جارٍ الاتصال …',
    seats: 'المقاعد',
    lp2: 'لاعبان',
    lp3: '3 لاعبين',
    lp4: '4 لاعبين (فريقان)',
    start: 'ابدأ اللعب',
    inviteFriends: 'ادعُ أصدقاءك',
    inviteNote: 'شارك الرابط أو دع أحدًا يمسح رمز QR.',
    inviteLink: 'رابط الدعوة',
    copy: 'نسخ',
    share: 'مشاركة …',
    qrShow: 'أظهر رمز QR',
    qrHide: 'أخفِ رمز QR',
    qrAlt: 'رمز QR يحتوي رابط الدعوة',
    qrScan: 'امسحه بكاميرا الهاتف للانضمام',
    gameTable: 'طاولة اللعب',
    menu: 'القائمة',
    invite: 'دعوة',
    rulesShort: 'القواعد',
    deck: 'الرزمة',
    ground: 'الأوراق في الوسط',
    play: 'العب',
    points: 'النقاط',
    to21: 'حتى 21',
    history: 'سجل اللعب',
    pause: 'استراحة',
    resume: 'تابع اللعب',
    leave: 'غادر الطاولة',
    inviteDlgTitle: 'ادعُ لاعبين',
    inviteDlgNote: 'لا يمكن للاعبين الجدد الجلوس إلا قبل بدء اللعب. من ينقطع اتصاله يعود إلى مقعده بالرابط نفسه.',
    close: 'إغلاق',
    gotIt: 'فهمت',
    emptyDeck: 'فارغة',
    emptyGround: 'الوسط فارغ',
    iosTitle: 'ثبّت أورلان',
    iosHtml: 'اضغط على <strong>مشاركة</strong> <span aria-hidden="true">⎙</span> (في Safari في الأسفل، وفي Chrome في الأعلى)، ثم على <strong>«إضافة إلى الشاشة الرئيسية»</strong>.',
    installIos: 'إضافة إلى الشاشة الرئيسية',
    installAndroid: 'أضف إلى الشاشة الرئيسية',
    androidHtml: 'اضغط على قائمة المتصفح <strong>⋮</strong> في الأعلى، ثم على <strong>«تثبيت التطبيق»</strong> أو <strong>«إضافة إلى الشاشة الرئيسية»</strong>.',
    macHtml: 'في Safari اختر من شريط القوائم <strong>ملف ← إضافة إلى Dock</strong>.',
    desktopHtml: 'انقر على رمز التثبيت في شريط العنوان أو اختر <strong>«تثبيت التطبيق»</strong> من قائمة المتصفح.',
    iosNote: 'بعدها يفتح أورلان مثل تطبيق بملء الشاشة ويعمل دون إنترنت ضد الحاسوب.',
    okay: 'حسنًا',
    noscript: 'تحتاج هذه اللعبة إلى JavaScript.',

    you: 'أنت',
    youTag: 'أنت',
    guest: 'ضيف',
    hostName: 'المضيف',
    illegal: 'هذه الحركة غير مسموحة.',
    relayFail: 'تعذّر الوصول إلى خادم الإشارات',
    netConnected: 'متصلون: {n}',
    netSearching: 'جارٍ البحث عن الطاولة …',
    netWaiting: 'بانتظار لاعبين …',
    backAtTable: 'عاد {name} إلى الطاولة.',
    byeFull: 'عذرًا، الطاولة ممتلئة.',
    byeRunning: 'هناك لعبة جارية على هذه الطاولة.',
    byeDefault: 'تعذّر الانضمام.',
    seated: 'جلس {name} إلى الطاولة.',
    leftTable: 'غادر {name} الطاولة.',
    awayBot: 'غاب {name} – يلعب الحاسوب مكانه مؤقتًا.',
    hostLost: 'انقطع اتصال المضيف. بانتظار عودته …',
    notFound: 'لم يُعثر على طاولة بعد. هل المضيف متصل؟ قد يستغرق الاتصال لحظات.',
    teamRed: 'الفريق الأحمر',
    teamBlue: 'الفريق الأزرق',
    hostTag: 'المضيف',
    disconnected: 'غير متصل',
    freeSeat: 'مقعد فارغ – يلعب الحاسوب',
    swapTitle: 'بدّل مع المقعد التالي',
    swapAria: 'تبديل المقعد',
    hint4: 'اللاعبون المتقابلون (المقعدان 1 و3، و2 و4) يشكّلون فريقًا.',
    hint3: 'مع ثلاثة لاعبين يلعب كل واحد لنفسه. ادعُ شخصين على الأكثر – يشغل الحاسوب المقاعد الفارغة.',
    hint2: 'ادعُ شخصًا – أو ابدأ مباشرة ضد الحاسوب.',
    lobbyConnecting: 'جارٍ الاتصال بالطاولة …',
    lobbyWaitHost: 'بانتظار أن يبدأ المضيف اللعب …',
    tooMany: 'يجلس إلى الطاولة {n} أشخاص بالفعل.',
    copied: 'تم نسخ الرابط ✓',
    shareTitle: 'أورلان – العب معي!',
    shareText: 'تعال إلى طاولتي في أورلان:',
    teamYours: 'فريقك ({a} و{b})',
    teamPair: '{a} و{b}',
    dealer: 'الموزّع',
    dealerShort: 'م',
    collectedTitle: 'الأوراق المجموعة',
    collected: 'جمع {n}',
    infoRound: 'الجولة <strong>{n}</strong>',
    infoDeal: 'التوزيع {n}',
    yourTurn: 'دورك',
    theirTurn: 'دور {name}',
    roundEndShort: 'نهاية الجولة',
    logRound: 'الجولة {n} – {name} يوزّع.',
    logNewDeal: 'أوراق جديدة – التوزيع {n}.',
    keyTitle: 'المفتاح {n}',
    thinking: '{name} يفكّر …',
    sending: 'جارٍ إرسال الحركة …',
    lastTake: 'الورقة الأخيرة: {card} تأخذ {take} – تُلعب تلقائيًا …',
    lastDiscard: 'الورقة الأخيرة: {card} توضع تلقائيًا …',
    hintChoose: 'انقر على ورقة – <span class="dot">●</span> تستطيع الجمع. النقر المزدوج يلعبها.',
    hintNoCapture: 'لا يمكنك جمع شيء – انقر نقرًا مزدوجًا على ورقة لوضعها.',
    hintMustCapture: 'هذه الورقة لا تأخذ شيئًا – عليك أن تجمع إذا كانت إحدى أوراقك تستطيع.',
    hintDiscard: 'تضع {card}؟ انقر نقرًا مزدوجًا أو اضغط «ضع».',
    discard: 'ضع',
    hintSum: 'اختر في الوسط ما يُكمل {card} إلى 11.',
    hintMore: '– اختر أوراقًا أخرى.',
    hintWhich: 'أي ورقة تأخذ {card}؟ اخترها في الوسط.',
    hintConfirmTake: '{card} تأخذ {take} – انقر نقرًا مزدوجًا للجمع.',
    collect: 'اجمع',
    clubsTitle: 'أوراق السباتي',
    twoClubs: '2 سباتي',
    tenDiamonds: '10 ديناري',
    logDiscardMe: 'وضعتَ {card}.',
    logDiscard: 'وضع {name} {card}.',
    logTakeMe: 'أخذتَ بـ {card}: {take}',
    logTake: 'أخذ {name} بـ {card}: {take}',
    gameOver: 'نهاية اللعبة',
    roundOver: 'انتهت الجولة {n}',
    wonTeam: 'فاز فريقك!',
    wonMe: 'لقد فزت!',
    winsTeam: 'فاز {name}.',
    winsOne: 'فاز {name}.',
    leftover: 'الأوراق المتبقية في الوسط ({n}) تذهب إلى {name}.',
    thCards: 'الأوراق',
    thRound: 'الجولة',
    thTotal: 'المجموع',
    'pt.mostCards': 'أكثر الأوراق (+2)',
    'pt.mostClubs': 'أكثر السباتي (+1)',
    'pt.twoClubs': '2 سباتي (+1)',
    'pt.tenDiamonds': '10 ديناري (+1)',
    toMenu: 'القائمة',
    newGame: 'لعبة جديدة',
    nextRound: 'الجولة التالية',
    waitHost: 'بانتظار المضيف …',
    viewTable: 'عرض الطاولة',
    confirmLeave: 'هل تريد حقًا مغادرة الطاولة؟',
    installed: 'تم تثبيت أورلان كتطبيق 🎉',
    offline: 'لا يوجد اتصال بالإنترنت – يمكنك متابعة اللعب ضد الحاسوب.',
    offlineOnline: 'أنت غير متصل. الطاولات على الإنترنت تحتاج إلى اتصال.',
  },
};

// ───────── Karten: Kürzel und Namen ─────────
const CARDS = {
  de: { short: { J: 'B', Q: 'D', K: 'K', A: 'A' }, suit: { C: 'Kreuz', S: 'Pik', H: 'Herz', D: 'Karo' }, rank: { A: 'As', J: 'Bube', Q: 'Dame', K: 'König' }, name: (r, s) => `${s} ${r}` },
  en: { short: { J: 'J', Q: 'Q', K: 'K', A: 'A' }, suit: { C: 'clubs', S: 'spades', H: 'hearts', D: 'diamonds' }, rank: { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' }, name: (r, s) => `${r} of ${s}` },
  sv: { short: { J: 'Kn', Q: 'D', K: 'K', A: 'E' }, suit: { C: 'Klöver', S: 'Spader', H: 'Hjärter', D: 'Ruter' }, rank: { A: 'ess', J: 'knekt', Q: 'dam', K: 'kung' }, name: (r, s) => `${s} ${r}` },
  fr: { short: { J: 'V', Q: 'D', K: 'R', A: 'A' }, suit: { C: 'trèfle', S: 'pique', H: 'cœur', D: 'carreau' }, rank: { A: 'As', J: 'Valet', Q: 'Dame', K: 'Roi' }, name: (r, s) => `${r} de ${s}` },
  ar: { short: { J: 'J', Q: 'Q', K: 'K', A: 'A' }, suit: { C: 'سباتي', S: 'بستوني', H: 'كبة', D: 'ديناري' }, rank: { A: 'آس', J: 'ولد', Q: 'بنت', K: 'شايب' }, name: (r, s) => `${r} ${s}` },
};

// ───────── Sprache wählen ─────────
function detect() {
  const saved = localStorage.getItem('orlan-lang');
  if (saved && D[saved]) return saved;
  const wanted = (navigator.languages || [navigator.language || 'de']).map((l) => String(l).slice(0, 2).toLowerCase());
  return wanted.find((l) => D[l]) || 'de';
}

let current = detect();

export const getLang = () => current;
export const isRtl = () => RTL.has(current);

/** Text in der aktiven Sprache; fehlt er, gilt Deutsch, sonst der Schlüssel selbst. */
export function t(key, params) {
  let s = D[current][key];
  if (s === undefined) s = D.de[key];
  if (s === undefined) return key;
  return params ? s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m)) : s;
}
export const hasText = (key) => key in D.de;

/** Statische Texte im Dokument übersetzen. */
export function applyStatic(root = document) {
  const html = document.documentElement;
  html.lang = current;
  html.dir = isRtl() ? 'rtl' : 'ltr';
  document.title = t('docTitle');
  root.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.getAttribute('data-i18n')); });
  root.querySelectorAll('[data-i18n-html]').forEach((e) => { e.innerHTML = t(e.getAttribute('data-i18n-html')); });
  for (const attr of ['title', 'aria-label', 'placeholder', 'data-empty']) {
    root.querySelectorAll(`[data-i18n-${attr}]`).forEach((e) => e.setAttribute(attr, t(e.getAttribute(`data-i18n-${attr}`))));
  }
}

export function setLang(lang) {
  if (!D[lang] || lang === current) return;
  current = lang;
  localStorage.setItem('orlan-lang', lang);
  applyStatic();
  document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}

const rankKey = (id) => id.slice(0, -1);
const suitKey = (id) => id.slice(-1);

/** Rang-Kürzel für Ecken und Bildkarten (z. B. B/J/Kn/V). */
export function rankShort(id) {
  const r = rankKey(id);
  return CARDS[current].short[r] || r;
}

/** Vollständiger Kartenname für Screenreader (z. B. „Karo 10“, „Queen of spades“). */
export function cardName(id) {
  const c = CARDS[current];
  const r = rankKey(id);
  return c.name(c.rank[r] || r, c.suit[suitKey(id)]);
}
