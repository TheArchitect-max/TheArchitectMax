// Voice controls for the name wheel with its own navigation and language picker.
(() => {
  'use strict';
  const player = document.querySelector('[data-inline-reader]');
  if (!player) return;
  const labels = {
    "Answer": ["Antwort", "Réponse", "Respuesta", "Risposta"],
    "Checking the recording…": ["Aufnahme wird geprüft …", "Vérification de l’enregistrement…", "Comprobando la grabación…", "Verifica della registrazione in corso…"],
    "Choose a local voice on this device.": ["Wählen Sie eine lokale Stimme auf diesem Gerät.", "Choisissez une voix locale sur cet appareil.", "Elige una voz local de este dispositivo.", "Scegli una voce locale su questo dispositivo."],
    "Choose a voice in listening options.": ["Wählen Sie eine Stimme in den Höroptionen.", "Choisissez une voix dans les options d’écoute.", "Elige una voz en las opciones de escucha.", "Scegli una voce nelle opzioni di ascolto."],
    "Interviewer": ["Fragestimme", "Voix des questions", "Voz de las preguntas", "Voce delle domande"],
    "Listen": ["Anhören", "Écouter", "Escuchar", "Ascolta"],
    "Listening options": ["Höroptionen", "Options d’écoute", "Opciones de escucha", "Opzioni di ascolto"],
    "Local voice": ["Lokale Stimme", "Voix locale", "Voz local", "Voce locale"],
    "Narrator": ["Erzähler", "Narrateur", "Narrador", "Narratore"],
    "Next passage": ["Nächster Abschnitt", "Passage suivant", "Siguiente pasaje", "Passaggio successivo"],
    "No listening text is available.": ["Kein Text zum Vorlesen verfügbar.", "Aucun texte à lire à voix haute.", "No hay texto disponible para escuchar.", "Nessun testo disponibile per l’ascolto."],
    "No local voice": ["Keine lokale Stimme", "Aucune voix locale", "Sin voz local", "Nessuna voce locale"],
    "No local voice is available. You can read the transcript.": ["Keine lokale Stimme verfügbar. Sie können das Transkript lesen.", "Aucune voix locale n’est disponible. Vous pouvez lire la transcription.", "No hay voces locales disponibles. Puedes leer la transcripción.", "Nessuna voce locale disponibile. Puoi leggere la trascrizione."],
    "Passage ": ["Abschnitt ", "Passage ", "Pasaje ", "Brano "],
    "Pause": ["Pause", "Pause", "Pausa", "Pausa"],
    "Position": ["Position", "Position", "Posición", "Posizione"],
    "Previous passage": ["Vorheriger Abschnitt", "Passage précédent", "Pasaje anterior", "Passaggio precedente"],
    "Recording": ["Aufzeichnung", "Enregistrement", "Grabación", "Registrazione"],
    "Resume": ["Fortsetzen", "Reprendre", "Reanudar", "Riprendi"],
    "Retry": ["Erneut versuchen", "Réessayer", "Reintentar", "Riprova"],
    "Saved voice unavailable. Using ": ["Gespeicherte Stimme nicht verfügbar. Aktive Stimme: ", "Voix enregistrée indisponible. Voix utilisée : ", "Voz guardada no disponible. Voz activa: ", "Voce salvata non disponibile. Voce attiva: "],
    "Select a passage to move to it.": ["Wählen Sie einen Abschnitt, um dorthin zu springen.", "Sélectionnez un passage pour y accéder.", "Selecciona un pasaje para ir a él.", "Seleziona un passaggio per raggiungerlo."],
    "Show passage on page": ["Abschnitt auf der Seite anzeigen", "Afficher le passage sur la page", "Mostrar el pasaje en la página", "Mostra il passaggio sulla pagina"],
    "Source": ["Quelle", "Source", "Fuente", "Fonte"],
    "Speed": ["Sprechtempo", "Vitesse", "Velocidad", "Velocità"],
    "Stop": ["Stopp", "Arrêter", "Detener", "Interrompi"],
    "Synthetic recording": ["Synthetische Aufzeichnung", "Enregistrement synthétique", "Grabación sintética", "Registrazione sintetica"],
    "The recording could not be played.": ["Die Aufnahme konnte nicht abgespielt werden.", "Impossible de lire l’enregistrement.", "No se pudo reproducir la grabación.", "Impossibile riprodurre la registrazione."],
    "The text has changed. Reload this page.": ["Der Text hat sich geändert. Laden Sie diese Seite neu.", "Le texte a changé. Rechargez cette page.", "El texto ha cambiado. Recarga esta página.", "Il testo è cambiato. Ricarica questa pagina."],
    "This passage is unavailable in audio. Open the transcript to read it or select another passage.": ["Für diesen Abschnitt ist kein Ton verfügbar. Öffnen Sie das Transkript oder wählen Sie einen anderen Abschnitt.", "Ce passage est indisponible en audio. Ouvrez la transcription ou sélectionnez un autre passage.", "No hay audio para este pasaje. Abre la transcripción o selecciona otro pasaje.", "Audio non disponibile per questo brano. Apri la trascrizione o scegli un altro brano."],
    "Transcript": ["Transkript", "Transcription", "Transcripción", "Trascrizione"],
    "Transcript only.": ["Nur Transkript.", "Transcription seulement.", "Solo transcripción.", "Solo trascrizione."]
  };
  const i = ['de','fr','es','it'].indexOf(document.documentElement.lang.slice(0,2));
  if (i >= 0) {
    window.readingCode = document.documentElement.lang.slice(0,2);
    window.readWord = key => labels[key]?.[i] ?? key;
  }
})();
