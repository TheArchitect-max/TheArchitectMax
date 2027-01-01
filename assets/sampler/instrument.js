(() => {
'use strict';
const locales = {
 "en":{
  "tag":"Public sampler",
  "intro":"Load your own sounds onto eight pads and export one bar as a stereo WAV file.",
  "scope":"The full Billie studio, including multitrack export, remains private.",
  "profile":"About Billie",
  "offline":"Save for offline use",
  "language":"Language",
  "back":"Project index",
  "play":"Play",
  "stop":"Stop",
  "record":"Record",
  "undo":"Undo",
  "redo":"Redo",
  "export":"Export WAV",
  "pads":"Sample pads",
  "load":"Load audio",
  "padHelp":"Click a pad or press 1–8 to play it. Drop a file on a pad to replace its sound.",
  "replace":"Replace",
  "drop":"Drop audio here or choose a file",
  "preview":"Play selection",
  "start":"Start",
  "end":"End",
  "gain":"Level",
  "reverse":"Reverse",
  "chop":"Slice into 8",
  "remove":"Remove",
  "pattern":"Sequencer",
  "clear":"Clear steps",
  "stepHelp":"Select steps for this pad. Each group of four is one beat. A dot marks a hit on another pad.",
  "save":"Save project",
  "open":"Open project",
  "local":"Your audio stays on this device.",
  "guide":"How to play Billie",
  "infoLoad":"Choose up to eight audio files, each up to 30 seconds and 16 MB. WAV is a good starting point. Other formats depend on your browser. Trim with Start and End, then use Slice into 8 to spread the selection across all pads.",
  "infoRecord":"Press Record and play the pads. Billie places each hit on the nearest step. Press Record again to keep listening or Stop to finish. Swing delays every second step. Space starts or stops playback. Esc stops all sounds.",
  "infoSave":"Export WAV saves one bar in stereo. Sounds stop at the bar line. Save project includes the original recordings and your edits in a .billie file. Save before closing the page. The offline download only contains the empty sampler.",
  "ready":"Choose an empty pad to load your first sound.",
  "loaded":"Ready. Play a pad or add steps below.",
  "playing":"Loop playing.",
  "recording":"Recording pad hits. Play the pads or use keys 1–8.",
  "stopped":"Stopped.",
  "pad":"Pad",
  "step":"Step",
  "empty":"Empty",
  "busy":"Reading audio…",
  "bad":"Cannot read this file. Try a short WAV file.",
  "limit":"Choose up to eight files, each no longer than 30 seconds and no larger than 16 MB.",
  "overwrite":"Replace the sounds on occupied pads? You can undo this.",
  "cut":"Replace all pads and steps with eight slices of this selection?",
  "clearpad":"Remove the sound and all steps on this pad?",
  "undoDone":"Edit undone.",
  "redoDone":"Edit restored.",
  "noSteps":"Add a step or press Record and play a pad.",
  "noAudio":"Audio playback is unavailable in this browser.",
  "noSound":"The bar is silent. Check the selection and levels.",
  "project":"Open this project in place of the current one?",
  "corrupt":"This project could not be opened. Your current work is unchanged.",
  "restored":"Project opened.",
  "saved":"Project file prepared. Keep it with your recordings.",
  "wav":"Stereo WAV ready. One bar at 44.1 kHz.",
  "clearDone":"Steps cleared for this pad.",
  "small":"Select a longer section to make eight slices.",
  "unload":"Save your project before leaving.",
  "sliced":"Eight slices ready. Play them with keys 1–8.",
  "missing":"Load a sound first.",
  "changed":"Selection updated.",
  "loop":"One bar",
  "replaceHelp":"Select a step to edit the pattern.",
  "file":"Audio file"
 },
 "nl":{
  "tag":"Openbare sampler",
  "intro":"Laad je eigen geluiden op acht pads en exporteer één maat als stereo-WAV.",
  "scope":"De volledige Billie-studio, inclusief export van losse sporen, blijft privé.",
  "profile":"Over Billie",
  "offline":"Opslaan voor offline gebruik",
  "language":"Taal",
  "back":"Projectindex",
  "play":"Afspelen",
  "stop":"Stop",
  "record":"Opnemen",
  "undo":"Ongedaan maken",
  "redo":"Opnieuw uitvoeren",
  "export":"WAV exporteren",
  "pads":"Samplepads",
  "load":"Audio laden",
  "padHelp":"Klik op een pad of druk op 1–8 om het geluid af te spelen. Sleep een bestand naar een pad om het geluid te vervangen.",
  "replace":"Vervangen",
  "drop":"Sleep hier audio naartoe of kies een bestand",
  "preview":"Selectie afspelen",
  "start":"Begin",
  "end":"Einde",
  "gain":"Niveau",
  "reverse":"Omkeren",
  "chop":"In 8 knippen",
  "remove":"Verwijderen",
  "pattern":"Sequencer",
  "clear":"Stappen wissen",
  "stepHelp":"Kies de stappen voor deze pad. Vier stappen vormen één tel. Een stip geeft een slag op een andere pad aan.",
  "save":"Project opslaan",
  "open":"Project openen",
  "local":"Je audio blijft op dit apparaat.",
  "guide":"Zo gebruik je Billie",
  "infoLoad":"Kies maximaal acht audiobestanden van elk hooguit 30 seconden en 16 MB. Begin bij voorkeur met WAV. Andere formaten hangen af van je browser. Stel Begin en Einde in en kies ‘In 8 knippen’ om de selectie over alle pads te verdelen.",
  "infoRecord":"Druk op ‘Opnemen’ en speel op de pads. Billie zet elke slag op de dichtstbijzijnde stap. Druk opnieuw op ‘Opnemen’ om verder te luisteren of op ‘Stop’ om te stoppen. Swing vertraagt elke tweede stap. Met de spatiebalk start of stop je de loop. Esc stopt alle geluiden.",
  "infoSave":"‘WAV exporteren’ bewaart één maat in stereo. Het geluid stopt op de maatstreep. Met ‘Project opslaan’ bewaar je je originele opnamen en bewerkingen in een .billie-bestand. Sla je project op voordat je de pagina sluit. De offline download bevat alleen de lege sampler.",
  "ready":"Kies een lege pad om je eerste geluid te laden.",
  "loaded":"Klaar. Speel op een pad of voeg hieronder stappen toe.",
  "playing":"De loop speelt.",
  "recording":"Opname loopt. Speel op de pads of gebruik de toetsen 1–8.",
  "stopped":"Gestopt.",
  "pad":"Pad",
  "step":"Stap",
  "empty":"Leeg",
  "busy":"Audio laden…",
  "bad":"Dit bestand is onleesbaar. Probeer een kort WAV-bestand.",
  "limit":"Kies maximaal acht bestanden van elk hooguit 30 seconden en 16 MB.",
  "overwrite":"Geluiden op bezette pads vervangen? Je kunt dit ongedaan maken.",
  "cut":"Alle pads en stappen vervangen door acht fragmenten uit deze selectie?",
  "clearpad":"Het geluid en alle stappen van deze pad verwijderen?",
  "undoDone":"Bewerking ongedaan gemaakt.",
  "redoDone":"Bewerking opnieuw uitgevoerd.",
  "noSteps":"Voeg een stap toe of druk op ‘Opnemen’ en speel op een pad.",
  "noAudio":"Deze browser kan geen audio afspelen.",
  "noSound":"De maat is stil. Controleer je selectie en de niveaus.",
  "project":"Dit project openen in plaats van het huidige project?",
  "corrupt":"Kan het project niet openen. Je huidige werk is behouden.",
  "restored":"Project geopend.",
  "saved":"Projectbestand klaar. Bewaar het bij je opnamen.",
  "wav":"Stereo-WAV klaar. Eén maat op 44,1 kHz.",
  "clearDone":"Stappen van deze pad gewist.",
  "small":"Kies een langer fragment om het in acht stukken te knippen.",
  "unload":"Sla je project op voordat je vertrekt.",
  "sliced":"Acht fragmenten klaar. Speel ze met de toetsen 1–8.",
  "missing":"Laad eerst een geluid.",
  "changed":"Selectie bijgewerkt.",
  "loop":"Eén maat",
  "replaceHelp":"Kies een stap om het patroon te bewerken.",
  "file":"Audiobestand"
 },
 "de":{
  "tag":"Öffentlicher Sampler",
  "intro":"Belegen Sie acht Pads mit eigenen Klängen und exportieren Sie einen Takt als Stereo-WAV-Datei.",
  "scope":"Das vollständige Billie-Studio mit Mehrspurexport bleibt privat.",
  "profile":"Über Billie",
  "offline":"Für die Offline-Nutzung speichern",
  "language":"Sprache",
  "back":"Projektübersicht",
  "play":"Abspielen",
  "stop":"Stopp",
  "record":"Aufnehmen",
  "undo":"Rückgängig",
  "redo":"Wiederholen",
  "export":"WAV exportieren",
  "pads":"Sample-Pads",
  "load":"Audio laden",
  "padHelp":"Klicken Sie auf ein Pad oder drücken Sie eine Taste von 1 bis 8. Ziehen Sie eine Datei auf ein Pad, um den Sound zu ersetzen.",
  "replace":"Ersetzen",
  "drop":"Audio hier ablegen oder Datei wählen",
  "preview":"Auswahl abspielen",
  "start":"Start",
  "end":"Ende",
  "gain":"Pegel",
  "reverse":"Umkehren",
  "chop":"In 8 teilen",
  "remove":"Entfernen",
  "pattern":"Sequencer",
  "clear":"Schritte löschen",
  "stepHelp":"Wählen Sie die Schritte für dieses Pad. Vier Schritte bilden eine Zählzeit. Ein Punkt markiert einen Anschlag auf einem anderen Pad.",
  "save":"Projekt speichern",
  "open":"Projekt öffnen",
  "local":"Ihre Aufnahmen bleiben auf diesem Gerät.",
  "guide":"So spielen Sie mit Billie",
  "infoLoad":"Wählen Sie bis zu acht Audiodateien von jeweils höchstens 30 Sekunden und 16 MB. Am besten beginnen Sie mit WAV. Weitere Formate hängen vom Browser ab. Legen Sie Start und Ende fest. Mit „In 8 teilen“ verteilen Sie die Auswahl auf alle Pads.",
  "infoRecord":"Drücken Sie „Aufnehmen“ und spielen Sie auf den Pads. Billie setzt jeden Anschlag auf den nächsten Rasterpunkt. Drücken Sie erneut „Aufnehmen“, um weiterzuhören, oder „Stopp“, um die Wiedergabe zu beenden. Swing verzögert jeden zweiten Schritt. Die Leertaste startet und stoppt die Wiedergabe. Esc stoppt alle Sounds.",
  "infoSave":"„WAV exportieren“ speichert einen Takt in Stereo. Alle Klänge enden am Taktstrich. „Projekt speichern“ sichert Originalaufnahmen und Änderungen in einer .billie-Datei. Speichern Sie vor dem Schließen der Seite. Der Offline-Download enthält nur den leeren Sampler.",
  "ready":"Wählen Sie ein leeres Pad für den ersten Sound.",
  "loaded":"Bereit. Spielen Sie ein Pad oder fügen Sie unten Schritte hinzu.",
  "playing":"Loop läuft.",
  "recording":"Aufnahme läuft. Spielen Sie auf den Pads oder mit den Tasten 1–8.",
  "stopped":"Gestoppt.",
  "pad":"Pad",
  "step":"Schritt",
  "empty":"Leer",
  "busy":"Audio wird geladen…",
  "bad":"Datei nicht lesbar. Versuchen Sie eine kurze WAV-Datei.",
  "limit":"Wählen Sie bis zu acht Dateien von jeweils höchstens 30 Sekunden und 16 MB.",
  "overwrite":"Sounds auf belegten Pads ersetzen? Sie können dies rückgängig machen.",
  "cut":"Alle Pads und Schritte durch acht Teile dieser Auswahl ersetzen?",
  "clearpad":"Sound und alle Schritte dieses Pads entfernen?",
  "undoDone":"Änderung rückgängig gemacht.",
  "redoDone":"Änderung wiederhergestellt.",
  "noSteps":"Fügen Sie einen Schritt hinzu oder drücken Sie „Aufnehmen“ und spielen Sie ein Pad.",
  "noAudio":"Dieser Browser kann kein Audio wiedergeben.",
  "noSound":"Der Takt ist stumm. Prüfen Sie Auswahl und Pegel.",
  "project":"Dieses Projekt statt des aktuellen öffnen?",
  "corrupt":"Projekt lässt sich nicht öffnen. Ihr aktueller Stand bleibt erhalten.",
  "restored":"Projekt geöffnet.",
  "saved":"Projektdatei bereit. Bewahren Sie sie bei Ihren Aufnahmen auf.",
  "wav":"Stereo-WAV bereit. Ein Takt mit 44,1 kHz.",
  "clearDone":"Schritte dieses Pads gelöscht.",
  "small":"Wählen Sie einen längeren Abschnitt für acht Teile.",
  "unload":"Speichern Sie Ihr Projekt vor dem Verlassen der Seite.",
  "sliced":"Acht Teile bereit. Spielen Sie sie mit den Tasten 1–8.",
  "missing":"Laden Sie zuerst einen Sound.",
  "changed":"Auswahl aktualisiert.",
  "loop":"Ein Takt",
  "replaceHelp":"Wählen Sie einen Schritt, um das Muster zu bearbeiten.",
  "file":"Audiodatei"
 },
 "fr":{
  "tag":"Sampler public",
  "intro":"Répartissez vos sons sur huit pads et exportez une mesure au format WAV stéréo.",
  "scope":"Le studio Billie complet, avec export multipiste, reste privé.",
  "profile":"À propos de Billie",
  "offline":"Enregistrer pour une utilisation hors ligne",
  "language":"Langue",
  "back":"Index des projets",
  "play":"Lecture",
  "stop":"Arrêter",
  "record":"Enregistrer",
  "undo":"Annuler",
  "redo":"Rétablir",
  "export":"Exporter en WAV",
  "pads":"Pads",
  "load":"Charger des sons",
  "padHelp":"Cliquez sur un pad ou appuyez sur une touche de 1 à 8 pour le jouer. Déposez un fichier sur un pad pour changer le son.",
  "replace":"Remplacer",
  "drop":"Déposez un son ici ou choisissez un fichier",
  "preview":"Écouter la sélection",
  "start":"Début",
  "end":"Fin",
  "gain":"Niveau",
  "reverse":"Inverser",
  "chop":"Couper en 8",
  "remove":"Retirer",
  "pattern":"Séquenceur",
  "clear":"Effacer les pas",
  "stepHelp":"Choisissez les pas de ce pad. Quatre pas forment un temps. Un point indique une frappe sur un autre pad.",
  "save":"Sauvegarder le projet",
  "open":"Ouvrir un projet",
  "local":"Vos sons restent sur cet appareil.",
  "guide":"Jouer avec Billie",
  "infoLoad":"Choisissez jusqu’à huit fichiers audio de 30 secondes et 16 Mo maximum chacun. Commencez par un fichier WAV. Les autres formats dépendent du navigateur. Réglez le début et la fin, puis choisissez « Couper en 8 » pour répartir la sélection sur les huit pads.",
  "infoRecord":"Appuyez sur « Enregistrer » et jouez sur les pads. Billie cale chaque frappe sur le pas le plus proche. Appuyez à nouveau sur « Enregistrer » pour continuer à écouter ou sur « Arrêter » pour terminer. Le swing retarde un pas sur deux. La barre d’espace lance ou arrête la lecture. Échap coupe tous les sons.",
  "infoSave":"« Exporter en WAV » enregistre une mesure en stéréo. Les sons s’arrêtent à la barre de mesure. « Sauvegarder le projet » conserve vos enregistrements d’origine et vos modifications dans un fichier .billie. Sauvegardez avant de fermer la page. Le téléchargement hors ligne ne contient que le sampler vide.",
  "ready":"Choisissez un pad vide pour charger votre premier son.",
  "loaded":"Prêt. Jouez sur un pad ou ajoutez des pas ci-dessous.",
  "playing":"Lecture en boucle.",
  "recording":"Enregistrement en cours. Jouez sur les pads ou utilisez les touches 1 à 8.",
  "stopped":"Lecture arrêtée.",
  "pad":"Pad",
  "step":"Pas",
  "empty":"Vide",
  "busy":"Chargement audio…",
  "bad":"Fichier illisible. Essayez un fichier WAV court.",
  "limit":"Choisissez jusqu’à huit fichiers de 30 secondes et 16 Mo maximum chacun.",
  "overwrite":"Remplacer les sons des pads occupés ? Vous pourrez annuler cette action.",
  "cut":"Remplacer tous les pads et les pas par huit extraits de cette sélection ?",
  "clearpad":"Retirer le son et tous les pas de ce pad ?",
  "undoDone":"Modification annulée.",
  "redoDone":"Modification rétablie.",
  "noSteps":"Ajoutez un pas ou appuyez sur « Enregistrer » et jouez sur un pad.",
  "noAudio":"Ce navigateur ne permet pas la lecture audio.",
  "noSound":"La mesure est silencieuse. Vérifiez la sélection et les niveaux.",
  "project":"Ouvrir ce projet à la place du projet actuel ?",
  "corrupt":"Impossible d’ouvrir ce projet. Votre travail est intact.",
  "restored":"Projet ouvert.",
  "saved":"Fichier de projet prêt. Conservez-le avec vos enregistrements.",
  "wav":"WAV stéréo prêt. Une mesure à 44,1 kHz.",
  "clearDone":"Pas de ce pad effacés.",
  "small":"Sélectionnez un passage plus long pour le découper en huit.",
  "unload":"Sauvegardez votre projet avant de quitter la page.",
  "sliced":"Huit extraits prêts. Jouez-les avec les touches 1 à 8.",
  "missing":"Chargez d’abord un son.",
  "changed":"Sélection mise à jour.",
  "loop":"Une mesure",
  "replaceHelp":"Choisissez un pas pour modifier le motif.",
  "file":"Fichier audio"
 },
 "es":{
  "tag":"Sampler público",
  "intro":"Asigna tus sonidos a ocho pads y exporta un compás como archivo WAV estéreo.",
  "scope":"El estudio completo de Billie, con exportación multipista, sigue siendo privado.",
  "profile":"Acerca de Billie",
  "offline":"Guardar para usar sin conexión",
  "language":"Idioma",
  "back":"Índice de proyectos",
  "play":"Reproducir",
  "stop":"Detener",
  "record":"Grabar",
  "undo":"Deshacer",
  "redo":"Rehacer",
  "export":"Exportar WAV",
  "pads":"Pads de samples",
  "load":"Cargar audio",
  "padHelp":"Haz clic en un pad o pulsa una tecla del 1 al 8 para tocarlo. Arrastra un archivo al pad para cambiar su sonido.",
  "replace":"Reemplazar",
  "drop":"Arrastra audio aquí o elige un archivo",
  "preview":"Escuchar selección",
  "start":"Inicio",
  "end":"Fin",
  "gain":"Nivel",
  "reverse":"Invertir",
  "chop":"Dividir en 8",
  "remove":"Quitar",
  "pattern":"Secuenciador",
  "clear":"Borrar pasos",
  "stepHelp":"Elige los pasos de este pad. Cuatro pasos forman un pulso. Un punto indica un golpe en otro pad.",
  "save":"Guardar proyecto",
  "open":"Abrir proyecto",
  "local":"El audio se queda en este dispositivo.",
  "guide":"Cómo usar Billie",
  "infoLoad":"Elige hasta ocho archivos de audio de un máximo de 30 segundos y 16 MB cada uno. Empieza con WAV. Los demás formatos dependen del navegador. Ajusta Inicio y Fin y pulsa «Dividir en 8» para repartir la selección entre los ocho pads.",
  "infoRecord":"Pulsa «Grabar» y toca los pads. Billie ajusta cada golpe al paso más cercano. Vuelve a pulsar «Grabar» para seguir escuchando o «Detener» para terminar. El swing retrasa los pasos pares. La barra espaciadora inicia o detiene la reproducción. Esc silencia todos los sonidos.",
  "infoSave":"«Exportar WAV» guarda un compás en estéreo. Los sonidos se cortan al final del compás. «Guardar proyecto» conserva tus grabaciones originales y tus cambios en un archivo .billie. Guarda el proyecto antes de cerrar la página. La descarga sin conexión solo incluye el sampler vacío.",
  "ready":"Elige un pad vacío para cargar tu primer sonido.",
  "loaded":"Listo. Toca un pad o añade pasos abajo.",
  "playing":"Reproduciendo en bucle.",
  "recording":"Grabando. Toca los pads o usa las teclas del 1 al 8.",
  "stopped":"Reproducción detenida.",
  "pad":"Pad",
  "step":"Paso",
  "empty":"Vacío",
  "busy":"Cargando audio…",
  "bad":"No se puede leer el archivo. Prueba con un WAV corto.",
  "limit":"Elige hasta ocho archivos de un máximo de 30 segundos y 16 MB cada uno.",
  "overwrite":"¿Reemplazar los sonidos de los pads ocupados? Puedes deshacerlo.",
  "cut":"¿Reemplazar todos los pads y pasos por ocho fragmentos de esta selección?",
  "clearpad":"¿Quitar el sonido y todos los pasos de este pad?",
  "undoDone":"Cambio deshecho.",
  "redoDone":"Cambio rehecho.",
  "noSteps":"Añade un paso o pulsa «Grabar» y toca un pad.",
  "noAudio":"Este navegador no permite reproducir audio.",
  "noSound":"El compás está en silencio. Revisa la selección y los niveles.",
  "project":"¿Abrir este proyecto en lugar del actual?",
  "corrupt":"No se pudo abrir el proyecto. Tu trabajo sigue intacto.",
  "restored":"Proyecto abierto.",
  "saved":"Archivo de proyecto listo. Guárdalo con tus grabaciones.",
  "wav":"WAV estéreo listo. Un compás a 44,1 kHz.",
  "clearDone":"Pasos de este pad borrados.",
  "small":"Elige una sección más larga para dividirla en ocho.",
  "unload":"Guarda el proyecto antes de salir.",
  "sliced":"Ocho fragmentos listos. Tócalos con las teclas del 1 al 8.",
  "missing":"Carga un sonido primero.",
  "changed":"Selección actualizada.",
  "loop":"Un compás",
  "replaceHelp":"Elige un paso para editar el patrón.",
  "file":"Archivo de audio"
 },
 "it":{
  "tag":"Sampler pubblico",
  "intro":"Assegna i tuoi suoni a otto pad ed esporta una battuta in formato WAV stereo.",
  "scope":"Lo studio Billie completo, con esportazione multitraccia, rimane privato.",
  "profile":"Scopri Billie",
  "offline":"Salva per l’uso offline",
  "language":"Lingua",
  "back":"Indice dei progetti",
  "play":"Riproduci",
  "stop":"Ferma",
  "record":"Registra",
  "undo":"Annulla",
  "redo":"Ripristina",
  "export":"Esporta WAV",
  "pads":"Pad dei campioni",
  "load":"Carica audio",
  "padHelp":"Fai clic su un pad o premi un tasto da 1 a 8 per suonarlo. Trascina un file su un pad per cambiarne il suono.",
  "replace":"Sostituisci",
  "drop":"Trascina qui l’audio o scegli un file",
  "preview":"Ascolta la selezione",
  "start":"Inizio",
  "end":"Fine",
  "gain":"Livello",
  "reverse":"Inverti",
  "chop":"Dividi in 8",
  "remove":"Rimuovi",
  "pattern":"Sequencer",
  "clear":"Cancella passi",
  "stepHelp":"Scegli i passi per questo pad. Quattro passi formano un movimento. Un punto indica un colpo su un altro pad.",
  "save":"Salva progetto",
  "open":"Apri progetto",
  "local":"L’audio resta su questo dispositivo.",
  "guide":"Come usare Billie",
  "infoLoad":"Scegli fino a otto file audio di massimo 30 secondi e 16 MB ciascuno. Inizia con un file WAV. Gli altri formati dipendono dal browser. Regola Inizio e Fine, poi scegli «Dividi in 8» per distribuire la selezione su tutti i pad.",
  "infoRecord":"Premi «Registra» e suona i pad. Billie allinea ogni colpo al passo più vicino. Premi di nuovo «Registra» per continuare ad ascoltare o «Ferma» per terminare. Lo swing ritarda i passi pari. La barra spaziatrice avvia o ferma la riproduzione. Esc interrompe tutti i suoni.",
  "infoSave":"«Esporta WAV» salva una battuta in stereo. I suoni si interrompono a fine battuta. «Salva progetto» conserva le registrazioni originali e le modifiche in un file .billie. Salva il progetto prima di chiudere la pagina. Il download offline include solo il sampler vuoto.",
  "ready":"Scegli un pad vuoto per caricare il primo suono.",
  "loaded":"Pronto. Suona un pad o aggiungi passi qui sotto.",
  "playing":"Loop in riproduzione.",
  "recording":"Registrazione in corso. Suona i pad o usa i tasti da 1 a 8.",
  "stopped":"Riproduzione interrotta.",
  "pad":"Pad",
  "step":"Passo",
  "empty":"Vuoto",
  "busy":"Caricamento audio…",
  "bad":"Impossibile leggere il file. Prova con un WAV breve.",
  "limit":"Scegli fino a otto file di massimo 30 secondi e 16 MB ciascuno.",
  "overwrite":"Sostituire i suoni dei pad già occupati? Puoi annullare questa operazione.",
  "cut":"Sostituire tutti i pad e i passi con otto frammenti di questa selezione?",
  "clearpad":"Rimuovere il suono e tutti i passi di questo pad?",
  "undoDone":"Modifica annullata.",
  "redoDone":"Modifica ripristinata.",
  "noSteps":"Aggiungi un passo o premi «Registra» e suona un pad.",
  "noAudio":"Questo browser non può riprodurre audio.",
  "noSound":"La battuta è muta. Controlla la selezione e i livelli.",
  "project":"Aprire questo progetto al posto di quello attuale?",
  "corrupt":"Impossibile aprire il progetto. Il lavoro attuale è rimasto invariato.",
  "restored":"Progetto aperto.",
  "saved":"File di progetto pronto. Conservalo insieme alle registrazioni.",
  "wav":"WAV stereo pronto. Una battuta a 44,1 kHz.",
  "clearDone":"Passi di questo pad cancellati.",
  "small":"Scegli una sezione più lunga per dividerla in otto parti.",
  "unload":"Salva il progetto prima di uscire.",
  "sliced":"Otto frammenti pronti. Suonali con i tasti da 1 a 8.",
  "missing":"Carica prima un suono.",
  "changed":"Selezione aggiornata.",
  "loop":"Una battuta",
  "replaceHelp":"Scegli un passo per modificare il pattern.",
  "file":"File audio"
 }
};
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const languageTag = code => code==='en' ? 'en-US' : code;
const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
const num = n => String(n+1).padStart(2,'0');
const hasLang = lang => Object.prototype.hasOwnProperty.call(locales,lang);
// The English entry and every standalone copy start in US English.
const entryLanguage = document.documentElement.lang==='nl' ? 'nl' : 'en';
const requested = new URLSearchParams(location.search).get('lang')?.toLowerCase();
let lang = requested==='en-us' ? 'en' : hasLang(requested) ? requested : entryLanguage;
let words=locales[lang], message='ready';
function status(key){message=key;$('status').textContent=words[key];}
function label(node,str){node.title=str;node.setAttribute('aria-label',str);}
const rate=44100, maxBytes=16000000;
let audio,decoder,master,playing=false,recording=false,origin=0,beat=0,timer,frame,busy=false,dirty=false;
let selected=0,history=[],future=[],tempo=100,swing=0,pads=Array(8).fill(null),slider=null;
const keys=[],steps=[],voices=new Set(),cache=new WeakMap(),heat=[],edits=['start','end','gain'];
const exists=()=>pads.some(Boolean);
const press=(node,on)=>node.setAttribute('aria-pressed',String(!!on));
const listen=(id,event,fn)=>$(id).addEventListener(event,fn);
function localize(){
 words=locales[lang];$('lang').value=lang;document.documentElement.lang=languageTag(lang);
 document.title='Billie · '+words.tag+' · TheArchitectMax';
 document.querySelector('meta[name=description]').content=words.intro+' '+words.scope;
 all('[data-t]').forEach(n=>n.textContent=words[n.dataset.t]);
 all('[data-label]').forEach(n=>label(n,words[n.dataset.label]));
 if($('download')){
  label($('download'),words.offline);
  const base='../../'+(lang==='nl'?'nl':'en')+'/', tail=['en','nl'].includes(lang)?'':'?lang='+lang;
  if($('corner')){
   $('corner').href=base+'miniatures/index.html'+tail;
   $('corner').lang=languageTag(lang);
   $('corner').textContent=({en:'Miniatures',nl:'Miniaturen',fr:'Miniatures',de:'Miniaturen',es:'Miniaturas',it:'Miniature'})[lang];
  }
  for(const [id,path] of Object.entries({home:'',back:'project-index/',profile:'collection/billie/',paloma:'symbols/'}))$(id).href=base+path+'index.html'+tail;
 }
 status(message); render();
}
listen('lang','change',()=>{
 lang=$('lang').value;
 if($('download')&&location.protocol.startsWith('http')){
  const p=new URL(location.href);
  p.pathname=p.pathname.replace(/\/(en|nl)\/sampler\/(?:index\.html)?$/, '/'+(lang==='nl'?'nl':'en')+'/sampler/index.html');
  if(['nl','en'].includes(lang))p.searchParams.delete('lang');else p.searchParams.set('lang',lang);
  try{window.history.replaceState(null,'',p);}catch{}
 }
 localize();
});
function fresh(source,lo=0,hi=source.audio.length){
 return {source,lo,hi,start:0,end:1000,reverse:false,gain:100,mask:0};
}
function snapshot(){return {pads:pads.map(p=>p&&{...p}),selected,tempo,swing};}
function remember(){
 history.push(snapshot());future=[];dirty=true;
 // Bound sample history even after repeated replacement of long recordings.
 const refs=new Set();let bytes=0;
 for(let j=history.length-1;j>=0;j--){
  for(const p of history[j].pads)if(p&&!refs.has(p.source)){
   refs.add(p.source);bytes+=p.source.file.size+p.source.audio.length*p.source.audio.numberOfChannels*4;
  }
  if(history.length-j>64||(bytes>98000000&&j<history.length-1)){history.splice(0,j+1);break;}
 }
 buttons();
}
function move(from,to,key){
 if(!from.length||busy)return;
 halt();to.push(snapshot());const s=from.pop();({pads,selected,tempo,swing}=s);dirty=true;slider=null;
 render();status(key);
}
function area(p){
 const n=p.hi-p.lo,lo=p.lo+Math.min(n-1,Math.round(n*p.start/1000));
 const hi=Math.max(lo+1, p.lo+Math.round(n*p.end/1000));
 return [lo,hi];
}
function buttons(){
 for(const n of all('[data-control],#files,#session'))n.disabled=busy;
 $('undo').disabled=busy||!history.length;$('redo').disabled=busy||!future.length;
 for(const n of all('[data-edit]'))n.disabled=busy||!pads[selected];
 $('clear').disabled=busy||!pads[selected]?.mask;
 $('play').querySelector('span').textContent=playing?words.stop:words.play;
 $('play').querySelector('path').setAttribute('d',playing?'M5 5h14v14H5z':'M6 4v16l13-8z');
 press($('play'),playing);press($('record'),recording);
}
function draw(c,p,mini=false){
 if(!c.clientWidth)return;
 const scale=Math.min(2,window.devicePixelRatio||1);
 c.width=Math.floor(c.clientWidth*scale);c.height=Math.floor(c.clientHeight*scale);
 const w=c.width,h=c.height,g=c.getContext('2d');if(!g)return;
 if(!mini){
  g.fillStyle='#271f16';
  for(let i=1;i<32;i++)g.fillRect(w*i/32,0,1,h);
  g.fillRect(0,h/2,w,1);
 }
 if(!p)return;
 const [a,b]=area(p),lo=mini?a:p.lo,hi=mini?b:p.hi;
 const samples=p.source.audio, left=samples.getChannelData(0),right=samples.getChannelData(samples.numberOfChannels-1);
 const x0=w*(a-lo)/(hi-lo),x1=w*(b-lo)/(hi-lo);
 if(!mini){g.fillStyle='#e3b15b0d';g.fillRect(x0,0,x1-x0,h);}
 const stride=mini?2:Math.ceil(1.7*scale);
 for(let x=0;x<w;x+=stride){
  const u=lo+Math.floor(x/w*(hi-lo)),v=Math.min(hi,lo+Math.ceil((x+stride)/w*(hi-lo)));
  let peak=0;for(let s=u;s<v;s++)peak=Math.max(peak,Math.abs(left[s]),Math.abs(right[s]));
  g.fillStyle=(x>=x0&&x<x1)?'#e5b876':'#65523c';
  const y=Math.min(.48*h,Math.max(1,Math.sqrt(peak)*h*.48));
  g.fillRect(x,h/2-y,stride>2?stride-1:stride,y*2);
 }
 if(!mini){g.fillStyle='#ffe0a6';g.fillRect(x0,0,2,h);g.fillRect(x1-2,0,2,h);}
}
function time(n){return (n/rate).toLocaleString(languageTag(lang),{minimumFractionDigits:3,maximumFractionDigits:3})+' s';}
function selection(){
 const p=pads[selected];
 for(const prop of edits){
  const val=p?p[prop]:({start:0,end:1000,gain:100})[prop];
  $(prop).value=val;
  const out=!p?'—':prop==='gain'?val+'%':time(area(p)[prop==='start'?0:1]-p.lo);
  $(prop+'Value').textContent=out; $(prop).setAttribute('aria-valuetext',out);
 }
 $('duration').textContent=p?time(area(p)[1]-area(p)[0]):'';
 draw($('wave'),p);
 if(p)draw(keys[selected].querySelector('canvas'),p,true);
}
function pattern(){
 const p=pads[selected];
 $('lane').textContent=words.pad+' '+num(selected);
 steps.forEach((b,j)=>{
  b.disabled=busy||!p;press(b,p&&p.mask&(1<<j));
  b.classList.toggle('has',pads.some((q,i)=>i!==selected&&q&&q.mask&(1<<j)));
  label(b,words.pad+' '+num(selected)+' · '+words.step+' '+(j+1));
 });
 $('clear').disabled=busy||!p?.mask;
}
function render(){
 buttons();$('bpm').value=tempo;$('swing').value=swing;$('swingValue').textContent=swing+'%';
 keys.forEach((b,i)=>{
  const p=pads[i],name=p?p.source.file.name:words.empty;
  press(b,i===selected);label(b,words.pad+' '+num(i)+' · '+name);
  b.disabled=busy;
  b.querySelector('span').textContent=p?name.replace(/\.[a-z0-9]{1,6}$/i,''):'';
  b.querySelector('b').hidden=!!p;
  const c=b.querySelector('canvas');c.hidden=!p;
  if(p&&b.lastPad!==p){draw(c,p,true);b.lastPad=p;}else if(!p)b.lastPad=null;
 });
 const p=pads[selected];
 $('name').textContent=words.pad+' '+num(selected)+(p?'  ·  '+p.source.file.name:'');
 $('name').title=$('name').textContent;
 $('import').hidden=!!p;$('preview').hidden=!p;$('replace').hidden=!p;
 press($('reverse'),p?.reverse);selection();pattern();
}
let resizing;
window.addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(()=>{keys.forEach(n=>n.lastPad=null);render();},100);});
function flash(i){
 const n=keys[i];n.classList.add('hit');clearTimeout(heat[i]);
 heat[i]=setTimeout(()=>n.classList.remove('hit'),120);
}
function initAudio(){
 if(!audio){
  const C=window.AudioContext||window.webkitAudioContext;
  audio=new C({latencyHint:'interactive'});
  master=audio.createGain();master.gain.value=.78;master.connect(audio.destination);
 }
 if(audio.state!=='running')audio.resume().catch(()=>{halt();status('noAudio');});
}
// Audio data stays in memory. Pad edits never modify a source recording.
function cut(p){
 const [lo,hi]=area(p), key=[lo,hi,p.reverse].join('/');
 const old=cache.get(p);if(old&&old.key===key)return old.buffer;
 // A new trim invalidates only this pad’s playback buffer.
 const buf=p.source.audio;
 const out=new AudioBuffer({length:hi-lo,numberOfChannels:buf.numberOfChannels,sampleRate:rate});
 for(let c=0;c<buf.numberOfChannels;c++){
  const t=out.getChannelData(c);t.set(buf.getChannelData(c).subarray(lo,hi));
  if(p.reverse)t.reverse();
  const edge=Math.min(64,Math.floor(t.length/4));
  for(let i=0;i<edge;i++){t[i]*=(i+1)/edge;t[t.length-i-1]*=(i+1)/edge;}
 }
 cache.set(p,{key,buffer:out});return out;
}
function voice(i,at,limit=Infinity){
 const p=pads[i];if(!p||!p.gain)return;
 const src=audio.createBufferSource(), gain=audio.createGain();
 src.buffer=cut(p);src.connect(gain);gain.connect(master);
 const when=Math.max(audio.currentTime,at),duration=Math.min(src.buffer.duration,limit-when);
 if(duration<=0)return;
 gain.gain.setValueAtTime(p.gain/100,when);
 if(duration<src.buffer.duration){gain.gain.setValueAtTime(p.gain/100,when+Math.max(0,duration-.002));gain.gain.linearRampToValueAtTime(0,when+duration);}
 if(voices.size>=64){const first=voices.values().next().value;first.stop();voices.delete(first);}
 voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect();};
 src.start(when,0,duration);
}
const offset=i=>(i+(i%2?swing/100:0))*15/tempo;
const clockAt=i=>origin+offset(i);
const beatTime=()=>240/tempo;
let painted=-1;
function animate(){
 if(!playing)return;
 const now=audio.currentTime;
 let n=Math.max(0,Math.floor((now-origin)*tempo/15));
 if(clockAt(n)>now&&n>0)n--;
 if(painted!==n&&now>=origin){
  const j=n%16;
  steps.forEach((b,k)=>b.classList.toggle('playing',k===j));
  pads.forEach((p,i)=>{if(p&&(p.mask&(1<<j)))flash(i);});
  $('clock').textContent=(Math.floor(j/4)+1)+' · '+num(j);painted=n;
 }
 frame=requestAnimationFrame(animate);
}
function schedule(){
 const now=audio.currentTime;
 if(clockAt(beat)<now-.05)beat=Math.max(beat,Math.floor((now-origin)*tempo/15));
 while(clockAt(beat)<now+.10){
  const at=clockAt(beat),stop=origin+(Math.floor(beat/16)+1)*beatTime();
  if(at>=now-.05)pads.forEach((p,i)=>{if(p&&(p.mask&(1<<(beat%16))))voice(i,at,stop);});
  beat++;
 }
}
function halt(){
 clearInterval(timer);cancelAnimationFrame(frame);playing=false;recording=false;
 for(const src of voices)src.stop();voices.clear();
 painted=-1;steps.forEach(b=>b.classList.remove('playing'));$('clock').textContent='1 · 01';buttons();
}
function run(rec=false){
 if(!exists())return status('missing');
 if(!rec&&!pads.some(p=>p?.mask))return status('noSteps');
 try{
  halt();initAudio();playing=true;recording=rec;origin=audio.currentTime+.055;beat=0;
  schedule();timer=setInterval(schedule,22);animate();buttons();status(rec?'recording':'playing');
 }catch{halt();status('noAudio');}
}
function toggle(){if(playing){halt();status('stopped');}else run();}
function tap(i,pick=true){
 if(busy)return;
 selected=i;
 if(!pads[i]){render();if(pick)$('files').click();else status('missing');return;}
 try{
  initAudio();const now=audio.currentTime;
  voice(i,now);flash(i);
  if(recording){
   const bar=Math.floor((now-origin)/beatTime()),start=Math.max(0,bar*16);
   let nearest=start;
   for(let j=start+1;j<=start+16;j++)if(Math.abs(clockAt(j)-now)<Math.abs(clockAt(nearest)-now))nearest=j;
   const bit=1<<(nearest%16);
   if(!(pads[i].mask&bit)){remember();pads[i].mask|=bit;}
  }else if(!playing)status('loaded');
  render();
 }catch{status('noAudio');}
}
listen('play','click',toggle);
listen('record','click',()=>{
 if(!playing)return run(true);
 recording=!recording;buttons();status(recording?'recording':'playing');
});
listen('preview','click',()=>tap(selected));
listen('undo','click',()=>move(history,future,'undoDone'));
listen('redo','click',()=>move(future,history,'redoDone'));
listen('reverse','click',()=>{remember();pads[selected].reverse=!pads[selected].reverse;render();status('changed');});
listen('remove','click',()=>{
 if(!confirm(words.clearpad))return;
 halt();remember();pads[selected]=null;status(exists()?'loaded':'ready');render();
});
listen('clear','click',()=>{remember();pads[selected].mask=0;pattern();status('clearDone');});
listen('chop','click',()=>{
 const p=pads[selected],[lo,hi]=area(p);
 if(hi-lo<80)return status('small');
 if(!confirm(words.cut))return;
 halt();remember();
 const bound=x=>lo+Math.round((hi-lo)*x/8);
 pads=keys.map((_,i)=>{const j=p.reverse?7-i:i;return {...fresh(p.source,bound(j),bound(j+1)),reverse:p.reverse,gain:p.gain};});
 selected=0;render();status('sliced');
});
for(const prop of [...edits,'swing','bpm']){
 const n=$(prop);
 function update(finish){
  if(busy)return;
  if(prop==='bpm'&&!finish&&!n.validity.valid)return;
  if(!n.value){if(finish)n.value=tempo;return;}
  let x=clamp(Math.round(Number(n.value)),+n.min,+n.max);
  const p=pads[selected];
  if(prop==='start')x=Math.min(x,p.end-1);
  if(prop==='end')x=Math.max(x,p.start+1);
  const current=prop==='bpm'?tempo:prop==='swing'?swing:p[prop];
  if(x!==current){
   if(slider!==prop){remember();slider=prop;}
   if(prop==='bpm'||prop==='swing'){
    if(prop==='bpm')tempo=x;else{swing=x;$('swingValue').textContent=x+'%';}
    if(playing)run(recording);
   }else{p[prop]=x;selection();}
  }
  n.value=x;
 }
 n.oninput=()=>update(false);n.onchange=()=>{update(true);slider=null;};n.onblur=()=>{if(prop==='bpm')n.value=tempo;slider=null;};
}
for(let i=0;i<8;i++){
 const n=document.createElement('button');n.className='pad';n.dataset.pad=i;
 n.innerHTML='<strong>'+num(i)+'</strong><b aria-hidden="true">+</b><canvas aria-hidden="true"></canvas><span></span>';
 n.addEventListener('pointerdown',e=>{if(e.button===0&&pads[i]){e.preventDefault();tap(i);}});
 n.addEventListener('click',e=>{if(!pads[i]||e.detail===0)tap(i);});
 $('pads').append(n);keys.push(n);
}
for(let j=0;j<16;j++){
 const button=document.createElement('button');button.className='step';button.dataset.step=j;button.textContent=j+1;
 button.onclick=()=>{remember();pads[selected].mask^=1<<j;pattern();if(!playing)status('loaded');};
 $('steps').append(button);steps.push(button);
}
document.addEventListener('keydown',e=>{
 if(busy||e.altKey||e.repeat)return;
 if(e.key==='Escape'){halt();status('stopped');return;}
 if(e.target.matches('input[type=number],select,textarea'))return;
 if(e.ctrlKey||e.metaKey){
  if(e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();}
  return;
 }
 if(/^[1-8]$/.test(e.key)){e.preventDefault();tap(+e.key-1,false);}
 else if(e.code==='Space'&&!e.target.matches('button,a,summary')){e.preventDefault();toggle();}
});
window.addEventListener('pagehide',halt);
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue=true;}});

// Read one file at a time. Only commit the batch after every file can be decoded.
async function decode(file){
 if(!file.size||file.size>maxBytes)throw new Error('size');
 if(!decoder)decoder=new OfflineAudioContext(2,1,rate);
 const buffer=await decoder.decodeAudioData(await file.arrayBuffer());
 if(!buffer.length||buffer.numberOfChannels>2||buffer.length>rate*30)throw new Error('size');
 for(let i=0;i<buffer.numberOfChannels;i++)if(!buffer.getChannelData(i).every(Number.isFinite))throw Error();
 return {file,audio:buffer};
}
async function load(files,i){
 if(!files.length||busy)return;
 if(files.length>8||files.some(f=>f.size>maxBytes))return status('limit');
 const slots=files.map((_,j)=>(i+j)%8);
 if(slots.some(k=>pads[k])&&!confirm(words.overwrite))return;
 halt();busy=true;render();status('busy');
 try{
  const freshPads=[];
  for(const f of files)freshPads.push(fresh(await decode(f)));
  remember();slots.forEach((s,j)=>{freshPads[j].mask=pads[s]?.mask||0;pads[s]=freshPads[j];});
  selected=i;status('loaded');
 }catch(e){status(e.message==='size'?'limit':'bad');}
 finally{busy=false;render();}
}
listen('files','change',e=>{const files=[...e.target.files];e.target.value='';load(files,selected);});
for(const id of ['load','replace','import'])listen(id,'click',()=>$('files').click());
[...keys,$('drop')].forEach((el,i)=>{
 el.ondragover=e=>{e.preventDefault();el.classList.add('over');};
 el.ondragleave=()=>el.classList.remove('over');
 el.ondrop=e=>{e.preventDefault();el.classList.remove('over');load([...e.dataTransfer.files],i===8?selected:i);};
});
for(const type of ['dragover','drop'])window.addEventListener(type,e=>e.preventDefault());
function download(blob,name){
 const link=document.createElement('a'),url=URL.createObjectURL(blob);
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);
}
// A project contains a bounded JSON index and a single copy of each original file.
listen('save','click',()=>{
 if(!exists())return status('missing');
 const sounds=[...new Set(pads.filter(Boolean).map(p=>p.source))];
 const index={tempo,swing,selected,files:sounds.map(({file})=>[file.name.slice(0,255),file.size]),
  // Persist only the public pad fields, in the same order after a reload.
  pads:pads.map(p=>p&&({source:sounds.indexOf(p.source),lo:p.lo,hi:p.hi,
   start:p.start,end:p.end,reverse:p.reverse,gain:p.gain,mask:p.mask}))};
 const encoded=new TextEncoder().encode(JSON.stringify(index));
 const header=new DataView(new ArrayBuffer(8));header.setUint32(0,0x42494c4c);header.setUint32(4,encoded.length);
 download(new Blob([header,encoded,...sounds.map(s=>s.file)],{type:'application/octet-stream'}),'Billie.billie');
 dirty=false;status('saved');
});
listen('open','click',()=>$('session').click());
listen('session','change',async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file||busy||(exists()&&!confirm(words.project)))return;
 halt();busy=true;render();status('busy');
 const need=ok=>{if(!ok)throw Error();};
 const int=(n,min,max)=>need(Number.isInteger(n)&&n>=min&&n<=max);
 try{
  int(file.size,9,maxBytes*8+65544);
  const h=new DataView(await file.slice(0,8).arrayBuffer()),n=h.getUint32(4);
  need(h.getUint32(0)===0x42494c4c);int(n,1,65536);
  const obj=JSON.parse(await file.slice(8,n+8).text());
  int(obj.tempo,60,180);int(obj.swing,0,60);int(obj.selected,0,7);
  need(Array.isArray(obj.files)&&Array.isArray(obj.pads)&&obj.pads.length===8);
  int(obj.files.length,1,8);
  let byte=n+8;const sounds=[];
  for(const entry of obj.files){
   need(Array.isArray(entry)&&entry.length===2);
   const [name,size]=entry;
   int(size,1,maxBytes);need(typeof name==='string'&&name.length<=255&&byte+size<=file.size);
   sounds.push(await decode(new File([file.slice(byte,byte+size)],name)));byte+=size;
  }
  need(byte===file.size);
  const next=obj.pads.map(p=>{
   if(p===null)return null;
   const {source,lo,hi,start,end,gain,mask,reverse}=p;
   int(source,0,sounds.length-1);int(lo,0,sounds[source].audio.length-1);int(hi,lo+1,sounds[source].audio.length);
   int(start,0,999);int(end,start+1,1000);int(gain,0,100);int(mask,0,65535);need(typeof reverse==='boolean');
   return {source:sounds[source],lo,hi,start,end,gain,mask,reverse};
  });
  need(next.some(Boolean));
  history=[];future=[];dirty=false;pads=next;selected=obj.selected;tempo=obj.tempo;swing=obj.swing;status('restored');
 }catch{status('corrupt');}
 finally{busy=false;render();}
});
// Render from the same slices and swing positions used for playback.
listen('export','click',()=>{
 if(!pads.some(p=>p?.mask))return status('noSteps');
 const frames=Math.round(rate*beatTime()),mix=new Float32Array(frames*2);
 for(const p of pads){
  if(!p?.mask||!p.gain)continue;
  const buf=cut(p);
  for(let j=0;j<16;j++)if(p.mask&(1<<j)){
   const begin=Math.round(rate*offset(j)),count=Math.min(frames-begin,buf.length);
   for(let c=0;c<2;c++){
    const src=buf.getChannelData(c%buf.numberOfChannels);
    for(let n=0;n<count;n++){
     const fade=count<buf.length?Math.min(1,(count-n)/(.002*rate)):1;
     mix[(begin+n)*2+c]+=src[n]*p.gain*.01*fade;
    }
   }
  }
 }
 let peak=0;for(const value of mix)peak=Math.max(peak,Math.abs(value));
 if(peak<.000015)return status('noSound');
 const bytes=frames*4,view=new DataView(new ArrayBuffer(44+bytes));
 const u16=(i,v)=>view.setUint16(i,v,true),u32=(i,v)=>view.setUint32(i,v,true);
 const ascii=(i,str)=>[...str].forEach((s,j)=>view.setUint8(i+j,s.charCodeAt(0)));
 ascii(0,'RIFF');u32(4,36+bytes);ascii(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,2);
 u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16);ascii(36,'data');u32(40,bytes);
 const scale=32767/Math.max(1,peak);
 for(let i=0;i<mix.length;i++)view.setInt16(44+2*i,Math.round(mix[i]*scale),true);
 download(new Blob([view],{type:'audio/wav'}),'Billie-'+tempo+'bpm.wav');status('wav');
});
localize();
})();
