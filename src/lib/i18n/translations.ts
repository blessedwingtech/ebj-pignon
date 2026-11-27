export type Language = 'fr' | 'ht';

export const translations = {
  fr: {
    // Navigation
    appName: "SIG-EBJP",
    churchName: "Église Baptiste Jérusalem de Pignon",
    churchTagline: "Système d'Information et de Gestion Pastorale & Ecclésiale",
    dashboard: "Tableau de bord",
    members: "Membres & Familles",
    services: "Cultes & Présences",
    absenceAlerts: "Alertes d'absence",
    planning: "Services & Activités",
    anniversaries: "Anniversaires",
    importData: "Import Dossiers",
    mySpace: "Mon Espace",
    myCard: "Ma Carte de Membre",
    requestsAndPrayers: "Demandes & Prières",
    directory: "Annuaire",
    logout: "Quitter",
    login: "Connexion",
    neighborhoods: "Gestion des Quartiers",

    // Rôles
    role_ADMIN: "Administrateur",
    role_PASTOR_COUNCIL: "Pasteur / Comité",
    role_SECRETARY: "Secrétariat Général",
    role_CHILDREN_SECRETARY: "Département des Enfants",
    role_SUNDAY_SCHOOL: "École du Dimanche (EDD)",
    role_MINISTRY_LEADER: "Responsable Ministère",
    role_MEMBER: "Membre",
    usersManagement: "Gestion des Comptes",
    personalSpace: "Mon Espace Membre",
    registries: "Registres Ecclésiaux",
    childPresentations: "Présentations d'Enfants",
    marriages: "Registres des Mariages",
    funerals: "Funérailles & Décès",
    pastoralPrayers: "Requêtes de Prière",
    auditLog: "Journal d'Audit",
    settings: "Paramètres de l'Église",
    childrenDept: "Département des Enfants",
    sundaySchool: "École du Dimanche (EDD)",

    // Statuts d'Église
    churchStatus_BAPTIZED_MEMBER: "Membre baptisé",
    churchStatus_NON_BAPTIZED_MEMBER: "Membre non-baptisé",

    // État Civil
    maritalStatus: "État matrimonial",
    marital_SINGLE: "Célibataire",
    marital_MARRIED: "Marié(e)",
    marital_WIDOWED: "Veuf / Veuve",
    marital_DIVORCED: "Divorcé(e)",
    marital_COMMON_LAW: "Union libre",
    marital_ENGAGED: "Fiancé(e)",

    // Catégorie d'âge
    age_ADULT: "Adulte",
    age_YOUTH: "Jeune",
    age_CHILD: "Enfant",

    // Activités / Métiers
    act_COMMERCE: "Commerce",
    act_FARMER: "Agriculteur / Cultivateur",
    act_STUDENT_SCHOOL: "Élève",
    act_STUDENT_UNIVERSITY: "Étudiant",
    act_EMPLOYEE: "Employé",
    act_OTHER: "Autre",

    // Formulaire Membre
    memberNumber: "Matricule",
    lastName: "Nom de famille",
    firstName: "Prénom",
    maidenName: "Nom de jeune fille",
    birthDate: "Date de naissance",
    gender: "Sexe",
    gender_MALE: "Homme",
    gender_FEMALE: "Femme",
    phone: "Téléphone",
    whatsappPhone: "Numéro WhatsApp",
    email: "Email",
    address: "Adresse",
    neighborhood: "Quartier",
    churchStatus: "Statut dans l'Église",
    ageCategory: "Classe d'âge",
    activitySector: "Activité / Profession",
    occupationDetails: "Détails de l'activité",
    churchRole: "Fonction occupée dans l'église",
    bloodGroup: "Groupe sanguin",
    nationalId: "CIN / NIF",
    conversionDate: "Date de conversion",
    baptismDate: "Date de baptême",
    weddingDate: "Date de mariage",
    save: "Enregistrer",
    cancel: "Annuler",
    newMember: "Nouveau Membre",
    editMember: "Modifier le dossier",
    sendWhatsappCreds: "Envoyer identifiants via WhatsApp",

    // Pointage & Présences
    checkinTitle: "Pointage du Culte",
    checkinOpen: "Pointage ouvert",
    checkinClosed: "Pointage fermé",
    closeCheckin: "Fermer le pointage",
    reopenCheckin: "Ouvrir le pointage",
    checkinButton: "Je suis présent(e)",
    checkinConfirmed: "Présence confirmée",
    lockAfter6Hours: "Pointage verrouillé (délai de 6h dépassé)",
    childrenRoster: "Présence des Enfants (École du Dimanche)",
    generalRoster: "Assemblée Générale",
    present: "Présent(e)",
    absent: "Absent(e)",
    markPresent: "Marquer Présent",

    // Anniversaires & WhatsApp
    anniversariesTitle: "Célébrations d'Anniversaires",
    todayCelebrations: "Célébrations du jour",
    upcoming7Days: "Anniversaires dans les 7 prochains jours (Logistique)",
    sendWhatsappGreeting: "Envoyer vœux via WhatsApp",
    downloadPoster: "Télécharger l'affiche de fête (PNG)",
    birthdayWishFr: "Toute la communauté de l'Église Baptiste Jérusalem de Pignon vous souhaite un très heureux anniversaire sous la grâce abondante du Seigneur ! Que Sa paix et Sa faveur vous accompagnent. (Psaume 90:12)",

    // Messages WhatsApp
    whatsappCredsTemplate: "Bonjour {name}, voici vos identifiants pour accéder à votre espace de l'Église Baptiste Jérusalem de Pignon (SIG-EBJP) :\n\nMatricule : {memberNumber}\nMot de passe : {password}\nLien d'accès : {url}\n\nQue Dieu vous bénisse !",

    // Certificats
    certificatesTitle: "Certificats & Démarches",
    printCertificate: "Imprimer le certificat officiel (A4)",
    registryNumber: "Numéro d'enregistrement",
    issueDate: "Date de délivrance",

    // Thème biblique EBJP
    churchThemeVerse: "« C'est lui qui change les temps et les circonstances, qui renverse et qui établit les rois, qui donne la sagesse aux sages et la science à ceux qui ont de l'intelligence. »",
    churchVerseRef: "Daniel 2:21",
    churchVerseShort: "« C'est Dieu qui change les temps et les circonstances... »",

    // Catégories Sidebar
    navCategoryOverview: "Vue d'ensemble",
    navCategoryMembers: "Gestion des Âmes",
    navCategoryWorship: "Cultes & Liturgie",
    navCategoryFellowship: "Vie Fraternelle",
    navCategoryAdmin: "Administration",
  },
  ht: {
    // Navigation
    appName: "SIG-EBJP",
    churchName: "Legliz Batis Jerizalèm nan Piyon",
    churchTagline: "Sistèm Enfòmasyon ak Jesyon Legliz la",
    dashboard: "Tablo Bò",
    members: "Manb ak Fanmi",
    services: "Kilt ak Prezans",
    absenceAlerts: "Alèt Absans",
    planning: "Sèvis ak Aktivite",
    anniversaries: "Annivèsè",
    importData: "Enpòte Dosye",
    mySpace: "Espas Mwen",
    myCard: "Kat Manb Mwen",
    requestsAndPrayers: "Demann ak Lapriyè",
    directory: "Anyè Legliz la",
    logout: "Dekonekte",
    login: "Koneksyon",
    neighborhoods: "Jesyon Katye yo",

    // Rôles
    role_ADMIN: "Administratè",
    role_PASTOR_COUNCIL: "Pastè / Komite",
    role_SECRETARY: "Sekretarya Jeneral",
    role_CHILDREN_SECRETARY: "Depatman Timoun yo",
    role_SUNDAY_SCHOOL: "Lekòl Dimanch (EDD)",
    role_MINISTRY_LEADER: "Responsab Ministè",
    role_MEMBER: "Manb",
    usersManagement: "Jesyon Kont yo",
    personalSpace: "Espas Manb Mwen",
    registries: "Rejis Legliz la",
    childPresentations: "Prezantasyon Timoun",
    marriages: "Rejis Maryaj",
    funerals: "Antèman ak Desè",
    pastoralPrayers: "Lapriyè ak Rekèt",
    auditLog: "Jounal Odit",
    settings: "Paramèt Legliz la",
    childrenDept: "Depatman Timoun yo",
    sundaySchool: "Lekòl Dimanch (EDD)",

    // Statuts d'Église
    churchStatus_BAPTIZED_MEMBER: "Manb batize",
    churchStatus_NON_BAPTIZED_MEMBER: "Manb ki pa batize (Kwayan)",

    // État Civil
    maritalStatus: "Estati matrimonyal",
    marital_SINGLE: "Selibatè",
    marital_MARRIED: "Marye",
    marital_WIDOWED: "Vèv / Vèf",
    marital_DIVORCED: "Divòse",
    marital_COMMON_LAW: "Inyon lib (Plaçage)",
    marital_ENGAGED: "Fiyanse",

    // Catégorie d'âge
    age_ADULT: "Adil",
    age_YOUTH: "Jèn",
    age_CHILD: "Timoun",

    // Activités / Métiers
    act_COMMERCE: "Komès",
    act_FARMER: "Kiltivatè / Agrikiltè",
    act_STUDENT_SCHOOL: "Elèv",
    act_STUDENT_UNIVERSITY: "Etidyan",
    act_EMPLOYEE: "Anplwaye",
    act_OTHER: "Lòt",

    // Formulaire Membre
    memberNumber: "Nimewo Manb (Matrikil)",
    lastName: "Siyati (Non)",
    firstName: "Prenon",
    maidenName: "Non jennfi",
    birthDate: "Dat Nesans",
    gender: "Sèks",
    gender_MALE: "Gason",
    gender_FEMALE: "Fi",
    phone: "Telefòn",
    whatsappPhone: "Nimewo WhatsApp",
    email: "Imèl",
    address: "Adrès",
    neighborhood: "Katye",
    churchStatus: "Estati w nan legliz la",
    ageCategory: "Klas laj",
    activitySector: "Ki sa w fè kòm aktivite",
    occupationDetails: "Detay sou aktivite a",
    churchRole: "Ki fonksyon w okipe nan legliz la",
    bloodGroup: "Gwoup Sangen",
    nationalId: "CIN / NIF",
    conversionDate: "Dat Konvèsyon",
    baptismDate: "Dat Batèm",
    weddingDate: "Dat Maryaj",
    save: "Anrejistre",
    cancel: "Anile",
    newMember: "Nouvo Manb",
    editMember: "Modifye dosye a",
    sendWhatsappCreds: "Voye enfòmasyon koneksyon sou WhatsApp",

    // Pointage & Présences
    checkinTitle: "Pwentaj Prezans Kilt",
    checkinOpen: "Pwentaj ouvè",
    checkinClosed: "Pwentaj fèmen",
    closeCheckin: "Fèmen pwentaj la",
    reopenCheckin: "Ouvri pwentaj la",
    checkinButton: "Mwen prezan nan kilt la",
    checkinConfirmed: "Prezans ou konfime",
    lockAfter6Hours: "Pwentaj bloke (delè 6 èdtan an pase)",
    childrenRoster: "Prezans Timoun yo (Lekòl Dimanch)",
    generalRoster: "Asanble Jeneral",
    present: "Prezan",
    absent: "Absan",
    markPresent: "Mete Prezan",

    // Anniversaires & WhatsApp
    anniversariesTitle: "Selebrasyon Annivèsè",
    todayCelebrations: "Annivèsè jodi a",
    upcoming7Days: "Annivèsè nan 7 jou k ap vini yo (Lojistik)",
    sendWhatsappGreeting: "Voye swè sou WhatsApp",
    downloadPoster: "Telechaje afich la (PNG)",
    birthdayWishFr: "Tout kominote Legliz Batis Jerizalèm nan Piyon ap swete w yon bòn fèt anba gras Bondye ! Se pou lapè ak favè Li akonpaye w pandan tout ane sa a. (Sòm 90:12)",

    // Messages WhatsApp
    whatsappCredsTemplate: "Bonjou {name}, men enfòmasyon pou w konekte sou espas Legliz Batis Jerizalèm nan Piyon (SIG-EBJP) :\n\nNimewo Manb : {memberNumber}\nModpas : {password}\nLyen pou konekte : {url}\n\nSe pou Bondye beni w !",

    // Certificats
    certificatesTitle: "Sètifika ak Papye Ofisyèl",
    printCertificate: "Enprime sètifika ofisyèl la (A4)",
    registryNumber: "Nimewo Rejis",
    issueDate: "Dat li delivre a",

    // Thème biblique EBJP
    churchThemeVerse: "« Se li menm ki chanje sezon yo ak tan yo, li wete wa yo sou pouvwa a, li mete lòt nan plas yo. Se li ki bay moun saj yo bon konprann, li bay moun ki gen lespri yo konesans. »",
    churchVerseRef: "Danyèl 2:21",
    churchVerseShort: "« Se Bondye ki chanje sezon yo ak tan yo... »",

    // Catégories Sidebar
    navCategoryOverview: "Apèsi Jeneral",
    navCategoryMembers: "Jesyon Manb yo",
    navCategoryWorship: "Kilt ak Litiji",
    navCategoryFellowship: "Lavi Fratènèl",
    navCategoryAdmin: "Administrasyon",
  }
};
