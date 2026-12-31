/**
 * The words on the sign-in service's own pages, in the visitor's language.
 *
 * Every bitbaum app has its own language (Heidi is German, Swiss and Russian
 * and French and Italian and Romansh), and this page is the one screen in the
 * middle of every sign-in. It used to be English only, so a German reader
 * pressed a German button and landed on an English page. The language is the
 * one the app was showing, sent as the OIDC `ui_locales` parameter of its
 * authorize request (AccountKit sends it); without one it is read from the
 * browser's own preference (`Accept-Language`). Nothing is stored, nothing is
 * asked, and a language not listed here falls back to English.
 *
 * Swiss German visitors get Standard German, like the apps' account screens.
 */
export const LANGS = ["en", "de", "fr", "it", "ru", "rm"] as const;
export type Lang = (typeof LANGS)[number];

export type Copy = {
  /** `{app}` */
  continueTo: string;
  /** `{app}` */
  identifierNote: string;
  /** `{provider}` */
  continueWith: string;
  /**
   * `{providers}` `{app}`. Google's account chooser names the shared
   * service's domain and GitHub's consent screen its OAuth app, never the
   * app the person came from; said here once so neither looks like a detour.
   */
  sharedNameNote: string;
  /** `{app}` */
  noProvider: string;
  /** `{app}` */
  backTo: string;
  /** Under the one button an app's own button led to. */
  otherWays: string;
  privacy: string;
  /** Reached without coming from an app. */
  landingTitle: string;
  landingBody: string;
  chooseLifeKicker: string;
  /** `{app}` */
  chooseLifeIntro: string;
  /** `{app}` */
  chooseLifeIdLabel: string;
  chooseLifeRootTag: string;
  /** `{app}` */
  chooseLifeCreateToggle: string;
  chooseLifeCreateName: string;
  chooseLifeCreatePlaceholder: string;
  chooseLifeCreateKind: string;
  chooseLifeCreateSubmit: string;
  chooseLifeManageLink: string;
  problemTitle: string;
  problemAdvice: string;
  problem: {
    unknown_provider: string;
    start_failed: string;
    access_denied: string;
    life_failed: string;
    other: string;
  };
};

export const COPY: Record<Lang, Copy> = {
  en: {
    continueTo: "Continue to {app}",
    identifierNote: "{app} gets an identifier that only it can see. Not your name, not your address.",
    continueWith: "Continue with {provider}",
    sharedNameNote: "{providers} will show the shared sign-in service, not {app}. That is expected.",
    noProvider: "No provider is switched on yet. Go back to {app} and use another way in.",
    backTo: "Back to {app}",
    otherWays: "Another way to sign in",
    privacy: "Privacy",
    landingTitle: "Identity without a master number",
    landingBody:
      "Hold as many full, independent lives as you want — human, studio, pen name, agent or robot. Connect your sign-in providers once, and every app receives a different, unlinkable identifier.",
    chooseLifeKicker: "Choose a life",
    chooseLifeIntro:
      "Pick which life signs in to {app}. Each life receives its own unlinkable pairwise identifier — {app} cannot tell two of your lives share a keeper.",
    chooseLifeIdLabel: "{app} ID",
    chooseLifeRootTag: "root",
    chooseLifeCreateToggle: "+ Create a new life and sign in to {app}",
    chooseLifeCreateName: "Life name",
    chooseLifeCreatePlaceholder: "Pen Name, Studio, Research Bot…",
    chooseLifeCreateKind: "Kind",
    chooseLifeCreateSubmit: "Create life & continue",
    chooseLifeManageLink: "Manage all lives in keeper dashboard →",
    problemTitle: "Sign-in did not finish",
    problemAdvice: "Go back to the app you came from and choose the button again. Nothing was shared.",
    problem: {
      unknown_provider: "That provider is not available here.",
      start_failed: "Sign-in could not start from here.",
      access_denied: "The provider did not confirm who you are.",
      life_failed: "That life could not be selected for this sign-in.",
      other: "Something went wrong between the provider and this page.",
    },
  },
  de: {
    continueTo: "Weiter zu {app}",
    identifierNote: "{app} erhält eine Kennung, die nur {app} sehen kann. Weder Ihren Namen noch Ihre Adresse.",
    continueWith: "Weiter mit {provider}",
    sharedNameNote: "Bei {providers} erscheint der gemeinsame Anmeldedienst, nicht {app}. Das ist so vorgesehen.",
    noProvider: "Noch ist kein Anbieter eingeschaltet. Gehen Sie zurück zu {app} und wählen Sie einen anderen Weg.",
    backTo: "Zurück zu {app}",
    otherWays: "Auf anderem Weg anmelden",
    privacy: "Datenschutz",
    landingTitle: "Identität ohne Stammnummer",
    landingBody:
      "Führen Sie so viele eigenständige Leben, wie Sie möchten — Mensch, Studio, Pseudonym, Agent oder Roboter. Verbinden Sie Ihre Anmeldewege einmal, und jede App erhält eine eigene, unverknüpfbare Kennung.",
    chooseLifeKicker: "Leben wählen",
    chooseLifeIntro:
      "Wählen Sie, mit welchem Leben Sie sich bei {app} anmelden. Jedes Leben erhält eine eigene, unverknüpfbare Kennung — {app} kann nicht erkennen, dass zwei Leben zusammengehören.",
    chooseLifeIdLabel: "{app}-Kennung",
    chooseLifeRootTag: "Stamm",
    chooseLifeCreateToggle: "+ Neues Leben erstellen und bei {app} anmelden",
    chooseLifeCreateName: "Name des Lebens",
    chooseLifeCreatePlaceholder: "Pseudonym, Studio, Forschungs-Bot…",
    chooseLifeCreateKind: "Art",
    chooseLifeCreateSubmit: "Leben erstellen & weiter",
    chooseLifeManageLink: "Alle Leben im Keeper-Dashboard verwalten →",
    problemTitle: "Die Anmeldung wurde nicht abgeschlossen",
    problemAdvice: "Gehen Sie zurück zur App, von der Sie kommen, und wählen Sie den Knopf nochmals. Es wurde nichts weitergegeben.",
    problem: {
      unknown_provider: "Dieser Anbieter ist hier nicht verfügbar.",
      start_failed: "Die Anmeldung konnte von hier aus nicht gestartet werden.",
      access_denied: "Der Anbieter hat nicht bestätigt, wer Sie sind.",
      life_failed: "Dieses Leben konnte für diese Anmeldung nicht gewählt werden.",
      other: "Zwischen dem Anbieter und dieser Seite ist etwas schiefgelaufen.",
    },
  },
  fr: {
    continueTo: "Continuer vers {app}",
    identifierNote: "{app} reçoit un identifiant que seule {app} peut voir. Ni votre nom, ni votre adresse.",
    continueWith: "Continuer avec {provider}",
    sharedNameNote: "Chez {providers}, vous verrez le service de connexion partagé, pas {app}. C’est normal.",
    noProvider: "Aucun fournisseur n’est encore activé. Retournez à {app} et choisissez une autre façon d’entrer.",
    backTo: "Retour à {app}",
    otherWays: "Se connecter autrement",
    privacy: "Confidentialité",
    landingTitle: "L’identité sans numéro maître",
    landingBody:
      "Menez autant de vies indépendantes que vous le souhaitez — humain, studio, nom de plume, agent ou robot. Reliez vos méthodes de connexion une fois, et chaque application reçoit un identifiant distinct et non corrélable.",
    chooseLifeKicker: "Choisir une vie",
    chooseLifeIntro:
      "Choisissez la vie avec laquelle entrer dans {app}. Chaque vie reçoit son propre identifiant pair-à-pair non corrélable — {app} ne peut pas relier deux de vos vies.",
    chooseLifeIdLabel: "Identifiant {app}",
    chooseLifeRootTag: "racine",
    chooseLifeCreateToggle: "+ Créer une nouvelle vie et entrer dans {app}",
    chooseLifeCreateName: "Nom de la vie",
    chooseLifeCreatePlaceholder: "Nom de plume, Studio, Bot de recherche…",
    chooseLifeCreateKind: "Type",
    chooseLifeCreateSubmit: "Créer cette vie & continuer",
    chooseLifeManageLink: "Gérer toutes les vies dans le tableau de bord →",
    problemTitle: "La connexion n’a pas abouti",
    problemAdvice: "Retournez à l’application d’où vous venez et choisissez de nouveau le bouton. Rien n’a été transmis.",
    problem: {
      unknown_provider: "Ce fournisseur n’est pas disponible ici.",
      start_failed: "La connexion n’a pas pu démarrer d’ici.",
      access_denied: "Le fournisseur n’a pas confirmé qui vous êtes.",
      life_failed: "Cette vie n’a pas pu être sélectionnée pour cette connexion.",
      other: "Quelque chose s’est mal passé entre le fournisseur et cette page.",
    },
  },
  it: {
    continueTo: "Continua su {app}",
    identifierNote: "{app} riceve un identificativo che solo {app} può vedere. Né il tuo nome né il tuo indirizzo.",
    continueWith: "Continua con {provider}",
    sharedNameNote: "Su {providers} vedrai il servizio di accesso condiviso, non {app}. È previsto.",
    noProvider: "Nessun provider è ancora attivo. Torna a {app} e scegli un altro modo di accedere.",
    backTo: "Torna a {app}",
    otherWays: "Accedi in un altro modo",
    privacy: "Privacy",
    landingTitle: "Identità senza numero unico",
    landingBody:
      "Tieni quante vite indipendenti vuoi — persona, studio, pseudonimo, agente o robot. Collega i tuoi metodi di accesso una sola volta: ogni app riceve un identificativo diverso e non collegabile.",
    chooseLifeKicker: "Scegli una vita",
    chooseLifeIntro:
      "Scegli con quale vita accedere a {app}. Ogni vita riceve un identificativo distinto e non collegabile — {app} non può sapere se due vite appartengono allo stesso keeper.",
    chooseLifeIdLabel: "ID {app}",
    chooseLifeRootTag: "radice",
    chooseLifeCreateToggle: "+ Crea una nuova vita e accedi a {app}",
    chooseLifeCreateName: "Nome della vita",
    chooseLifeCreatePlaceholder: "Pseudonimo, Studio, Bot di ricerca…",
    chooseLifeCreateKind: "Tipo",
    chooseLifeCreateSubmit: "Crea vita e continua",
    chooseLifeManageLink: "Gestisci tutte le vite nella dashboard →",
    problemTitle: "L’accesso non si è concluso",
    problemAdvice: "Torna all’app da cui arrivi e scegli di nuovo il pulsante. Non è stato condiviso nulla.",
    problem: {
      unknown_provider: "Questo provider non è disponibile qui.",
      start_failed: "L’accesso non ha potuto partire da qui.",
      access_denied: "Il provider non ha confermato chi sei.",
      life_failed: "Impossibile selezionare questa vita per questo accesso.",
      other: "Qualcosa è andato storto tra il provider e questa pagina.",
    },
  },
  ru: {
    continueTo: "Продолжить в {app}",
    identifierNote: "{app} получает идентификатор, который видит только {app}. Ни вашего имени, ни вашего адреса.",
    continueWith: "Продолжить через {provider}",
    sharedNameNote: "На странице {providers} будет указан общий сервис входа, а не {app}. Так и задумано.",
    noProvider: "Ни один способ входа ещё не включён. Вернитесь в {app} и выберите другой.",
    backTo: "Назад в {app}",
    otherWays: "Войти другим способом",
    privacy: "Конфиденциальность",
    landingTitle: "Идентичность без единого номера",
    landingBody:
      "Ведите сколько угодно независимых жизней — человек, студия, псевдоним, агент или робот. Подключите способы входа один раз, и каждое приложение получит отдельный несвязываемый идентификатор.",
    chooseLifeKicker: "Выберите жизнь",
    chooseLifeIntro:
      "Выберите, под какой жизнью войти в {app}. Каждая жизнь получает отдельный несвязываемый идентификатор — {app} не сможет связать две ваши жизни.",
    chooseLifeIdLabel: "ID в {app}",
    chooseLifeRootTag: "основа",
    chooseLifeCreateToggle: "+ Создать новую жизнь и войти в {app}",
    chooseLifeCreateName: "Название жизни",
    chooseLifeCreatePlaceholder: "Псевдоним, Студия, Исследовательский бот…",
    chooseLifeCreateKind: "Тип",
    chooseLifeCreateSubmit: "Создать и продолжить",
    chooseLifeManageLink: "Управлять всеми жизнями в кабинете →",
    problemTitle: "Вход не завершён",
    problemAdvice: "Вернитесь в приложение, откуда вы пришли, и нажмите кнопку ещё раз. Ничего не было передано.",
    problem: {
      unknown_provider: "Этот способ входа здесь недоступен.",
      start_failed: "Отсюда не удалось начать вход.",
      access_denied: "Провайдер не подтвердил, кто вы.",
      life_failed: "Не удалось выбрать эту жизнь для входа.",
      other: "Что-то пошло не так между провайдером и этой страницей.",
    },
  },
  rm: {
    continueTo: "Vinavant a {app}",
    identifierNote: "{app} survegn in identificatur che be {app} po vesair. Ni voss num ni vossa adressa.",
    continueWith: "Vinavant cun {provider}",
    sharedNameNote: "Tar {providers} vesais Vus il servetsch d’annunzia cuminaivel, betg {app}. Quai è previs.",
    noProvider: "Anc nagin purschider n’è activà. Turnai ad {app} e tscherni in auter mod d’entrar.",
    backTo: "Enavos tar {app}",
    otherWays: "S'annunziar autramain",
    privacy: "Protecziun da datas",
    landingTitle: "Identitad senza numer universal",
    landingBody:
      "Mainai tantas vidas independentas sco Vus vulais — uman, studio, pseudonim, agent u robot. Colliai voss meds d’annunzia ina giada, e mintga app survegn in identificatur separà e betg colliabel.",
    chooseLifeKicker: "Tscherner ina vita",
    chooseLifeIntro:
      "Tscherni cun tge vita che Vus vulais entrar tar {app}. Mintga vita survegn in agen identificatur betg colliabel — {app} na po betg vesair che duas vidas appartegnan al medem keeper.",
    chooseLifeIdLabel: "ID {app}",
    chooseLifeRootTag: "ragisch",
    chooseLifeCreateToggle: "+ Crear ina nova vita ed entrar tar {app}",
    chooseLifeCreateName: "Num da la vita",
    chooseLifeCreatePlaceholder: "Pseudonim, Studio, Bot da perscrutaziun…",
    chooseLifeCreateKind: "Spezia",
    chooseLifeCreateSubmit: "Crear vita e cuntinuar",
    chooseLifeManageLink: "Administrar tut las vidas en il dashboard →",
    problemTitle: "L’annunzia n’è betg vegnida terminada",
    problemAdvice: "Turnai a l’app da la quala Vus vegnis e tscherni anc ina giada il buttun. I n’è vegnì surdà nagut.",
    problem: {
      unknown_provider: "Quest purschider n’è betg disponibel qua.",
      start_failed: "L’annunzia n’ha betg pudì cumenzar da qua.",
      access_denied: "Il purschider n’ha betg confermà tgi che Vus essas.",
      life_failed: "Questa vita n’ha betg pudì vegnir tschernida per questa annunzia.",
      other: "Insatge è ì mal tranter il purschider e questa pagina.",
    },
  },
};

/** The best language in an `Accept-Language` header that this service has words for. */
export function pickLang(header: string | null | undefined): Lang {
  const wanted = (header ?? "")
    .split(",")
    .map((part, index) => {
      const [tag = "", ...rest] = part.trim().split(";");
      const q = Number(rest.find((r) => r.trim().startsWith("q="))?.trim().slice(2));
      return { tag: tag.toLowerCase(), q: Number.isFinite(q) ? q : 1, index };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { tag } of wanted) {
    const base = tag.split("-")[0] ?? "";
    // Swiss German has no written form here; it is read in Standard German.
    const lang = base === "gsw" ? "de" : base;
    if ((LANGS as readonly string[]).includes(lang)) return lang as Lang;
  }
  return "en";
}

/**
 * The page's language: the app's `ui_locales` first, then the browser.
 *
 * A reader on Heidi's German pages with an English browser pressed a German
 * button and got this page in English. The app knows which language it was
 * showing; the browser only knows the reader's default. `ui_locales` is a
 * space-separated list in order of preference (OIDC Core 3.1.2.1).
 */
export function pickLangFor(uiLocales: string | string[] | null | undefined, acceptLanguage: string | null | undefined): Lang {
  const hint = (Array.isArray(uiLocales) ? uiLocales.join(" ") : (uiLocales ?? "")).trim().split(/\s+/).filter(Boolean);
  if (hint.length > 0) {
    const fromApp = pickLang(hint.join(","));
    if (fromApp !== "en" || hint.some((tag) => tag.toLowerCase().split("-")[0] === "en")) return fromApp;
  }
  return pickLang(acceptLanguage);
}

/** "Google and GitHub", in the visitor's language. */
export function listOf(lang: Lang, items: readonly string[]): string {
  try {
    return new Intl.ListFormat(lang, { style: "long", type: "conjunction" }).format(items);
  } catch {
    return items.join(", ");
  }
}

export function fill(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, value), template);
}
