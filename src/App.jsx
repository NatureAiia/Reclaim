import { useEffect, useState, useRef } from 'react'
import {
  Home, MessageCircle, ChartNoAxesCombined, Users, LifeBuoy, Heart,
  Settings, ChevronRight, Flame, Check, ArrowUpRight, BookOpen,
  Target, Plus, X, Wind, ShieldCheck,
  Sparkles, MoreHorizontal, Send, Phone, AlertCircle,
  RefreshCw, MessageSquare, Award, Compass, Eye, Globe,
  ChevronDown, ShieldAlert, Activity, Search
} from 'lucide-react'
import { api } from './api'
import './reclaim.css'

// =========================================================================
// MULTILINGUAL SUPPORT — Shona (sn), Ndebele (nd), Zulu (zu), English (en)
// =========================================================================
const TRANSLATIONS = {
  en: {
    // Nav / Auth
    sign_in: 'Sign In',
    start_recovery: 'Start Recovery',
    enter_dashboard: 'Enter Dashboard',
    // Hero
    hero_badge: 'A Safe Space for Healing',
    hero_title_1: 'You are more than your',
    hero_title_2: 'addiction.',
    hero_subtitle: 'A serious, privacy-first, AI-assisted recovery ecosystem designed to help you regain control, manage cravings without judgment, and rebuild a purposeful life.',
    hero_cta_start: 'Start Your Free Recovery',
    hero_cta_sos: 'Test Craving SOS Live',
    // Check-in
    checkin_title: "Today's Recovery Check-in",
    checkin_label: "How are you feeling right now?",
    checkin_subtext: "No judgment — just honesty",
    craving_level: "Craving Intensity",
    stress_level: "Stress Level",
    sleep_quality: "Sleep Quality",
    save_checkin: "Save Today's Check-in",
    // SOS
    sos_title: 'Emergency SOS',
    sos_subtitle: 'You are not alone. Help is real and within reach.',
    // Crisis footer
    crisis_footer: 'If in immediate danger, call 999 (Police/Emergency) or 994 (Ambulance) or visit your nearest hospital.',
    // General
    loading: 'Loading your recovery data…',
    // Language picker label
    language: 'Language',
    // Days sober
    days_sober: 'Days Sober',
    keep_going: 'Keep Going',
    // Onboarding
    onboard_welcome: 'Welcome to RECLAIM',
    onboard_subtitle: 'Your journey. Your recovery. Your life.',
    // Support nav labels
    nav_home: 'Home',
    nav_craving: 'Craving Tracker',
    nav_framework: 'My Framework',
    nav_ai: 'AI Companion',
    nav_progress: 'My Progress',
    nav_community: 'Community',
    nav_journal: 'Journal',
    nav_learning: 'Learning',
    nav_life: 'My Life',
    nav_family: 'Family Support',
    nav_workplace: 'Workplace',
    nav_support: 'Support',
    nav_privacy: 'Privacy',
    nav_sos: 'SOS',
    // Motivational quote modal
    quote_badge: 'DAILY ARMOR • STRICT ANTI-ADDICTION CONVICTION',
    quote_title: 'Interrupt the Cycle • Stand Resolute',
    quote_pledge: 'I Choose Recovery Today • Stand Strong',
    quote_next: 'Next Conviction →',
    // Volunteer / Provider profile
    volunteer_btn: '+ Volunteer / Register Support Profile',
    volunteer_title: 'Register as Volunteer Supporter or Care Provider',
    volunteer_desc: 'Are you a counselor, peer volunteer, doctor, or organization? Join our verified Zimbabwe support network.',
    submit_profile: 'Submit Support Profile',
    // Community
    community_title: 'Anonymous Community Sanctuary',
    community_safety: 'Safe peer sanctuary: Everyone here shares the recovery path. All posts and comments are 100% Anonymous. Your real identity is never exposed. Celebrate milestones and share life-changing testimonies.',
    share_testimony: 'Share Your Recovery Journey, Testimony, or Daily Victory',
    post_anonymously: 'Post Anonymously',
    cat_all: 'All Posts',
    cat_testimony: '🌟 Journeys & Testimonies',
    cat_milestones: '🏆 Milestones & Wins',
    cat_cravings: '🛡️ Overcoming Cravings',
    cat_support: '🤝 Mutual Support',
  },
  sn: {
    // Shona (chiShona)
    sign_in: 'Pinda',
    start_recovery: 'Tanga Kupora',
    enter_dashboard: 'Pinda Dashboard',
    hero_badge: 'Nzvimbo Yakachengeteka Yokupora',
    hero_title_1: 'Uri kupfuura',
    hero_title_2: 'urwere hwako.',
    hero_subtitle: 'Nzvimbo isingakuparadziri, ine AI, yakagadzirirwa kukubatsira kuzara simba, kubata kuchiva pasina kutonga, uye kuvaka upenyu hwakakwana.',
    hero_cta_start: 'Tanga Kupora Mahara',
    hero_cta_sos: 'Edza SOS Yekuchiva',
    checkin_title: 'Ongororo yeZuva reKupora',
    checkin_label: 'Uri kunzwa sei pari zvino?',
    checkin_subtext: 'Pasina kutonga — chokwadi chete',
    craving_level: 'Mwero weKuchiva',
    stress_level: 'Kushushikana Kwepfungwa',
    sleep_quality: 'Kurara Zvakanaka',
    save_checkin: 'Chengetedza Ongororo yeNhasi',
    sos_title: 'SOS Yekupfirikidza',
    sos_subtitle: 'Hausi wega. Rubatsiro rwuripo uye ruri pedyo newe.',
    crisis_footer: 'Kana uri pangozi, daidza 999 (Mapurisa/Zviitiko) kana 994 (Ambulance) kana enda kuchipatara chepedyo.',
    loading: 'Kutakura dhata rako rekupora…',
    language: 'Mutauro',
    days_sober: 'Mazuva Asina Doro/Zvinodhaka',
    keep_going: 'Ramba Uchiendera',
    onboard_welcome: 'Wamukirwa kuRECLAIM',
    onboard_subtitle: 'Rwendo rwako. Kupora kwako. Upenyu hwako.',
    nav_home: 'Kumba',
    nav_craving: 'Kutevera Kuchiva',
    nav_framework: 'Nzira Yangu',
    nav_ai: 'Shamwari ye-AI',
    nav_progress: 'Kufambira Kwangu',
    nav_community: 'Musha',
    nav_journal: 'Bhuku Remazuva',
    nav_learning: 'Kudzidza',
    nav_life: 'Upenyu Hwangu',
    nav_family: 'Rubatsiro rweMhuri',
    nav_workplace: 'Pabasa',
    nav_support: 'Rubatsiro',
    nav_privacy: 'Kuchengeteka',
    nav_sos: 'SOS',
    quote_badge: 'NHODZI YEZUVA • KURAMBA KUPINDWA MUROPA',
    quote_title: 'Misa Denderedzwa • Mira Zvakasimba',
    quote_pledge: 'Ndinosarudza Kupora Nhasi • Mira Zvakasimba',
    quote_next: 'Chirevo Chinotevera →',
    volunteer_btn: '+ Zvipire / Nyoresa Mubatsiri',
    volunteer_title: 'Nyoresa seMubatsiri weKuzvipira kana Chiremba',
    volunteer_desc: 'Uri mupi wemazano, mukoti, kana sangano? Batana netiweki yerubatsiro muZimbabwe.',
    submit_profile: 'Tumira Nhoroondo yeRubatsiro',
    community_title: 'Musha weChakavanzika weKupora',
    community_safety: 'Musha wakachengeteka: Vose vari pano vari murwendo rwekupora. Zvese zvinotumirwa zvakavanzika 100%. Zita rako harina kumbobvira raburitswa. Goverana zvipupuriro nezvakakunda.',
    share_testimony: 'Goverana Rwendo Rwako, Chipupuriro kana Kukunda Kwenhasi',
    post_anonymously: 'Tumira Zvakavanzika',
    cat_all: 'Zvese Zvakanyorwa',
    cat_testimony: '🌟 Nzendo neZvipupuriro',
    cat_milestones: '🏆 Kukunda Kwemazuva',
    cat_cravings: '🛡️ Kukunda Kuchiva',
    cat_support: '🤝 Rubatsiro rweVamwe',
  },
  nd: {
    // Ndebele (isiNdebele)
    sign_in: 'Ngena',
    start_recovery: 'Qala Ukuphola',
    enter_dashboard: 'Ngena Dashboard',
    hero_badge: 'Indawo Ephephile Yokulapa',
    hero_title_1: 'Ungaphezu',
    hero_title_2: 'kwethambo lakho.',
    hero_subtitle: 'Indawo engakujezisi, enayo AI, eyenziwe ukukusiza ukuphola, ukulawula iminyanzo ngaphandle kokulahlwa, nokwakha impilo enenjongo.',
    hero_cta_start: 'Qala Ukuphola Kwamahhala',
    hero_cta_sos: 'Linga SOS Yokulangazelela',
    checkin_title: 'Ukuzihlola Kwansuku Zonke Kokuphola',
    checkin_label: 'Uzwa kanjani njengamanje?',
    checkin_subtext: 'Ngaphandle kokugxeka — iqiniso nje',
    craving_level: 'Izinga Leminyanzo',
    stress_level: 'Ukukhathazeka Kwengqondo',
    sleep_quality: 'Ukulala Kuhle',
    save_checkin: 'Londoloza Ukuzihlola Kwalamuhla',
    sos_title: 'SOS Yesimo Esingelamhlebi',
    sos_subtitle: 'Awuphela wedwa. Usizo lukhona futhi luseduze nawe.',
    crisis_footer: 'Uma usengozini, biza 999 (Amaphoyisa/Izimo) noma 994 (Ambulensi) noma hamba esibhedlela esiseduze.',
    loading: 'Ilayisha idatha yakho yokulapa…',
    language: 'Ulimi',
    days_sober: 'Izinsuku Zingenadakamizwa',
    keep_going: 'Qhubeka',
    onboard_welcome: 'Wamukelwa kuRECLAIM',
    onboard_subtitle: 'Uhambo lwakho. Ukuphola kwakho. Impilo yakho.',
    nav_home: 'Ekhaya',
    nav_craving: 'Ukulandelela Iminyanzo',
    nav_framework: 'Indlela Yami',
    nav_ai: 'Umngane we-AI',
    nav_progress: 'Inqubekela Phambili Yami',
    nav_community: 'Umphakathi',
    nav_journal: 'Incwadi Yansuku Zonke',
    nav_learning: 'Ukufunda',
    nav_life: 'Impilo Yami',
    nav_family: 'Usizo Lomndeni',
    nav_workplace: 'Emsebenzini',
    nav_support: 'Usizo',
    nav_privacy: 'Ukuphepha',
    nav_sos: 'SOS',
    quote_badge: 'ISIVIKELO SOSUKU • UKUNQOBA IZIDAKAMIZWA',
    quote_title: 'Nquma Isiyingi • Yima Uqinile',
    quote_pledge: 'Ngikhetha Ukuphola Lamuhla • Yima Uqinile',
    quote_next: 'Ivesi Elilandelayo →',
    volunteer_btn: '+ Zinikele / Bhalisa Umsizi',
    volunteer_title: 'Bhalisa Njengomsizi Wokuzinikela Kumbe Umeluleki',
    volunteer_desc: 'Ungumeluleki, umelaphi kumbe inhlangano? Joyina inethiwekhi yosizo eZimbabwe.',
    submit_profile: 'Thumela Iphrofayili Yosizo',
    community_title: 'Indawo Yomphakathi Engaziwa',
    community_safety: 'Indawo ephephile: Wonke umuntu lapha usohambweni lokuphola. Konke okubhaliwe kuyimfihlo 100%. Igama lakho alisoze lavezwa. Yabelana ngobufakazi lokunqoba.',
    share_testimony: 'Yabelana Ngohambo Lwakho, Ubufakazi kumbe Ukunqoba Kwalamuhla',
    post_anonymously: 'Thumela Ngokungaziwa',
    cat_all: 'Konke Okubhaliwe',
    cat_testimony: '🌟 Uhambo Lobufakazi',
    cat_milestones: '🏆 Ukunqoba Kwamalanga',
    cat_cravings: '🛡️ Ukunqoba Iminyanzo',
    cat_support: '🤝 Usizo Lokusekelana',
  },
  zu: {
    // Zulu (isiZulu)
    sign_in: 'Ngena',
    start_recovery: 'Qala Ukululama',
    enter_dashboard: 'Ngena Ku-Dashboard',
    hero_badge: 'Indawo Ephephile Yokululama',
    hero_title_1: 'Ungaphezu',
    hero_title_2: 'kokuxhomeka kwakho.',
    hero_subtitle: 'Indawo engakujezisi, enayo AI, eyenziwe ukukusiza ukuphola, ukulawula iminyanzo ngaphandle kokugxekwa, nokwakha impilo enenjongo.',
    hero_cta_start: 'Qala Ukululama Kwamahhala',
    hero_cta_sos: 'Linga i-SOS Yokulangazelela',
    checkin_title: 'Ukuzihlola Kwansuku Zonke Kokululama',
    checkin_label: 'Uzwa kanjani manje?',
    checkin_subtext: 'Ngaphandle kokugxeka — iqiniso kuphela',
    craving_level: 'Izinga Lokulangazelela',
    stress_level: 'Ukucindezeleka Kwengqondo',
    sleep_quality: 'Ikhwalithi Yokulala',
    save_checkin: 'Gcina Ukuzihlola Kwanamuhla',
    sos_title: 'I-SOS Yesimo Esingelamhlebi',
    sos_subtitle: 'Awuphela wedwa. Usizo lukhona futhi luseduze.',
    crisis_footer: 'Uma usengozini, shayela 999 (Amaphoyisa/Izimo) noma 994 (Ambulensi) noma hamba esibhedlela esiseduze.',
    loading: 'Ilayisha idatha yakho yokululama…',
    language: 'Ulimi',
    days_sober: 'Izinsuku Zingenadakamizwa',
    keep_going: 'Qhubeka Phambili',
    onboard_welcome: 'Wamukelwa kuRECLAIM',
    onboard_subtitle: 'Uhambo lwakho. Ukululama kwakho. Impilo yakho.',
    nav_home: 'Ekhaya',
    nav_craving: 'Ukulandelela Iminyanzo',
    nav_framework: 'Indlela Yami',
    nav_ai: 'Umngane we-AI',
    nav_progress: 'Inqubekela Phambili Yami',
    nav_community: 'Umphakathi',
    nav_journal: 'Incwadi Yansuku Zonke',
    nav_learning: 'Ukufunda',
    nav_life: 'Impilo Yami',
    nav_family: 'Usizo Lomndeni',
    nav_workplace: 'Emsebenzini',
    nav_support: 'Usizo',
    nav_privacy: 'Ukuphepha',
    nav_sos: 'SOS',
    quote_badge: 'ISIVIKELO SOSUKU • UKUNQOBA IZIDAKAMIZWA',
    quote_title: 'Nqamula Umjikelezo • Yima Uqine',
    quote_pledge: 'Ngikhetha Ukululama Namuhla • Yima Uqine',
    quote_next: 'Ivesi Elilandelayo →',
    volunteer_btn: '+ Zinikele / Bhalisa Umsizi',
    volunteer_title: 'Bhalisa Njengomsizi Wokuzinikela Noma Umeluleki',
    volunteer_desc: 'Ungumeluleki, umelaphi noma inhlangano? Joyina inethiwekhi yosizo eZimbabwe.',
    submit_profile: 'Thumela Iphrofayili Yosizo',
    community_title: 'Indawo Yomphakathi Engaziwa',
    community_safety: 'Indawo ephephile: Wonke umuntu lapha usohambweni lokululama. Konke okuthunyelwe kuyimfihlo 100%. Igama lakho alisoze lavezwa. Yabelana ngobufakazi nokunqoba.',
    share_testimony: 'Yabelana Ngohambo Lwakho, Ubufakazi noma Ukunqoba Kwanamuhla',
    post_anonymously: 'Thumela Ngokungaziwa',
    cat_all: 'Konke Okuthunyelwe',
    cat_testimony: '🌟 Uhambo Nobufakazi',
    cat_milestones: '🏆 Ukunqoba Kwamalanga',
    cat_cravings: '🛡️ Ukunqoba Ukulangazelela',
    cat_support: '🤝 Usizo Lokwesekana',
  },
}

const LANG_OPTIONS = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'sn', label: 'chiShona', flag: '🇿🇼' },
  { code: 'nd', label: 'isiNdebele', flag: '🇿🇼' },
  { code: 'zu', label: 'isiZulu', flag: '🇿🇦' },
]

// =========================================================================
// ANTI-ADDICTION CONVICTION QUOTES (shown as modal on every login)
// =========================================================================
const ANTI_ADDICTION_QUOTES = [
  {
    en: "Addiction is not a lifestyle — it is a thief. It steals your time, your relationships, your body, and your future. RECLAIM is your stand. Every craving you refuse today is a brick in the wall that keeps that thief out permanently.",
    sn: "Kupindwa muropa hakusi upenyu — ndimwana. Inotora nguva yako, ukama hwako, muviri wako, neramangwana rako. Kuchiva kwese kwaunoramba nhasi chidhuri chimwe chemusha wauchavaka. Mira. Pfugama. Tora upenyu hwako.",
    nd: "Ukubanjwa yizidakamizwa akusiso indlela yokuphila — kuyisela. Ikhipha isikhathi sakho, ubudlelwano bakho, umzimba wakho, lekusasa lakho. Yonke iminyanzo oyinqobayo lamuhla iyithambo elinye lesakhiwo sakho sokhululeko. Yima.",
    zu: "Ukuxhomeka ezidakamizweni akusilo ixhegu — yisela. Iphuca isikhathi sakho, ubudlelwano bakho, umzimba wakho, nekusasa lakho. Wonke umlangazelelo owanqobayo namuhla uyithambo elilodwa lamagagasi okhululeko lwakho. Yima uqine.",
    author: "RECLAIM — Core Intervention Standard"
  },
  {
    en: "Recovery is not weakness — it is the most courageous thing a human being can do. You are choosing to fight for your life every single day. That is not failure. That is extraordinary strength.",
    sn: "Kupora hakusi kusava — ndiko kuva nesimba kukuru kwose kwaangaita munhu. Iwe unosarudza kurwa upenyu hwako zuva nezuva. Uko hakusi kukundwa. Iko isimba rinoshamisa.",
    nd: "Ukuphola akusukho ubuthakathaka — yinto enesibindi kakhulu umuntu angayenza. Uyasarudza ukulwa impilo yakho nsuku zonke. Lokho akusiko ukuhluleka. Yiwo amandla amangalisayo.",
    zu: "Ukululama akusilo ubuthaka — yinto esidinga isibindi kakhulu umuntu angayenza. Uyakhetha ukulwa ngempilo yakho nsuku zonke. Lokho akusilo ukwehluleka. Yiwo amandla amangalisayo.",
    author: "Recovery Is Strength — RECLAIM"
  },
  {
    en: "To any substance: 'You do not own me. You never owned me. I am not my cravings. I am not my setbacks. I am a human being in recovery — and today I choose freedom.' Say it. Mean it. Live it.",
    sn: "Kune chero chinodhaka: 'Haunditengesi. Hauna wanditengesa. Handisi kuchiva kwangu. Handisi kudonha kwangu. Ndiri munhu uri kupora — uye nhasi ndinosarudza rusununguko.' Ritaure. Rireve. Rarama.",
    nd: "Kuyiphi noma iyiphi into: 'Awungibusi. Awukaze ungibuse. Angiyiwo iminyanzo yami. Angiyiwo ukuwa kwami. Ngumuntu oyelaphayo — futhi lamuhla ngikhetha inkululeko.' Sho. Kushilo. Phila ngakho.",
    zu: "Nganoma yiluphi utshwala noma izidakamizwa: 'Awubusi impilo yami. Awukaze ubuse. Angilona ilangazelelo lami. Angilona ukuwa kwami. Ngumuntu okhululekayo — futhi namuhla ngikhetha inkululeko.' Sho. Kushilo. Phila.",
    author: "Personal Declaration of Recovery — RECLAIM"
  },
  {
    en: "One more craving resisted. One more day reclaimed. One more brick in your sober foundation. This is not a small thing — this is you, rebuilding a life that addiction tried to demolish.",
    sn: "Kuchiva kumwe kwakudziviswa. Zuva rimwe rinotorwa back. Chidhuri chimwe chega chimwe chemusha wako wechokwadi. Ichi hachisi chinhu chidiki — ici ndiwe, achivaka upenyu hwaaida kuparadza.",
    nd: "Iminyanzo elinye elinqobiwe. Usuku olulodwa oluphindwe. Ithambo elilodwa elingeziwe endlini yakho yobuqotho. Loku akusiko into encane — uku nguwe, wakha kabusha impilo ukulimaza okwazama ukwenza.",
    zu: "Ukulangazelela okunye okunqobiwe. Usuku olulodwa oluphindiswe. Ithambo elilodwa alisemisiwe emzini wakho wobuqotho. Lokhu akusinto encane — lokhu nguwe, owakha kabusha impilo ukulimaza okwazama ukwenza.",
    author: "Daily Reclamation — RECLAIM"
  }
]

const navItems = [
  { label: 'Home', icon: Home },
  { label: 'Craving Tracker', icon: Flame },
  { label: 'My Framework', icon: Target },
  { label: 'AI Companion', icon: MessageCircle },
  { label: 'My Progress', icon: ChartNoAxesCombined },
  { label: 'Community', icon: Users },
  { label: 'Journal', icon: BookOpen },
  { label: 'Learning', icon: BookOpen },
  { label: 'My Life', icon: Compass },
  { label: 'Family Support', icon: Heart },
  { label: 'Workplace', icon: Globe },
  { label: 'Support', icon: ShieldCheck },
  { label: 'Privacy', icon: Settings },
  { label: 'SOS', icon: LifeBuoy },
]

const MILESTONES = [
  { days: 1, label: 'First Day', desc: 'The brave first step of freedom', icon: '🌱' },
  { days: 3, label: '72 Hours', desc: 'Overcoming the acute physical storm', icon: '🔥' },
  { days: 7, label: '1 Week', desc: 'One full week of renewed clarity', icon: '✨' },
  { days: 14, label: '2 Weeks', desc: 'New neural routines forming', icon: '🌿' },
  { days: 30, label: '1 Month', desc: 'Dopamine reward circuits resetting', icon: '🏆' },
  { days: 60, label: '60 Days', desc: 'Resilience and emotional grounding', icon: '💎' },
  { days: 90, label: '90 Days', desc: 'A solidified sober foundation', icon: '🛡️' },
  { days: 180, label: '6 Months', desc: 'Deep transformation and self-trust', icon: '🦅' },
  { days: 365, label: '1 Year', desc: 'A completely reclaimed life', icon: '👑' },
]

const LEARNING_MODULES = [
  {
    id: 'neuro-addiction',
    title: 'The Neurobiology of Addiction & Dopamine',
    category: 'Science',
    summary: 'Understand how substance and behavioral loops hijack the brain’s survival circuits and how neuroplasticity repairs them.',
    body: 'Addiction is not a moral failing or lack of willpower; it is a profound alteration in the brain\'s reward circuitry. Repeated artificial dopamine spikes cause dopamine receptor downregulation. When cues appear, the amygdala triggers intense cravings while prefrontal impulse control is temporarily suppressed. Through sustained recovery, neuroplasticity restores normal receptor density and prefrontal strength.',
    actions: [
      'Recognize that an intense craving is a conditioned physiological reflex, not your true desire.',
      'Allow dopamine receptors to reset by delaying impulse reactions for 15 minutes.',
      'Nourish baseline dopamine through sleep, sunlight, protein, and light cardiovascular movement.'
    ]
  },
  {
    id: 'urge-surfing',
    title: 'Urge Surfing: Riding the Craving Wave',
    category: 'Craving Support',
    summary: 'The evidence-based Alan Marlatt technique for observing physical cravings without acting on them.',
    body: 'Like ocean waves, cravings have a natural lifecycle: they rise, crest in intensity (typically between 10 to 15 minutes), and gradually dissolve. When we resist or fight a craving with panic, we amplify emotional tension. Urge surfing teaches us to mentally step back, observe the physical sensations with curiosity, and breathe through the peak.',
    actions: [
      'Locate where the craving manifests physically in your body right now.',
      'Rate its intensity from 1 to 10 and imagine riding on top of the wave with steady breathing.',
      'Remind yourself: "This feeling has a beginning, a middle, and an end. It will pass."'
    ]
  },
  {
    id: 'halt-protocol',
    title: 'Decoding Triggers & the HALT Protocol',
    category: 'Self-Reflection',
    summary: 'Identifying internal vulnerability states that precipitate impulsive relapses.',
    body: 'Most relapses do not begin when you encounter a substance; they begin days earlier through chronic emotional neglect. The HALT framework reminds us to check whether we are Hungry, Angry, Lonely, or Tired. When our physiological battery is drained, our executive prefrontal cortex lacks the energy needed to regulate impulses.',
    actions: [
      'Pause before making any impulsive decision and run the HALT audit.',
      'Address the true underlying need: eat a warm meal, vent constructively, text a friend, or rest.',
      'Keep a physical trigger journal to map specific places, hours, or people that correlate with urges.'
    ]
  },
  {
    id: 'micro-habits',
    title: 'Building Discipline & Keystone Micro-Habits',
    category: 'Life Rebuilding',
    summary: 'Using atomic behavioral loops to construct a fulfilling daily life.',
    body: 'Stopping an addiction leaves a massive vacuum in time and emotional soothing. If this void is left empty, the mind instinctively seeks the old habit. Sustainable recovery requires intentional replacement behaviors. A keystone habit—such as morning walking, evening reading, or daily check-ins—creates a ripple effect across all areas of discipline.',
    actions: [
      'Pick one tiny anchor habit you can execute in under 3 minutes every morning.',
      'Pair the new habit with an existing cue.',
      'Celebrate completion immediately to release healthy, endogenous dopamine.'
    ]
  },
  {
    id: 'dbt-tipp',
    title: 'Emotional Regulation: The DBT TIPP Skill',
    category: 'Crisis Coping',
    summary: 'Rapid physical interventions from Dialectical Behavior Therapy to calm an acute nervous system spiral.',
    body: 'When distress reaches an 8/10 or higher, cognitive reasoning shuts down. DBT TIPP skills utilize biological reflexes to force your parasympathetic nervous system into activation:\n• T (Temperature): Cold water splash triggers the mammalian dive reflex, dropping heart rate.\n• I (Intense Exercise): 60 seconds of brisk movement burns excess adrenaline.\n• P (Paced Breathing): 4-second inhale, 6-second exhale.\n• P (Paired Muscle Relaxation): Tensing then releasing muscle groups on the out-breath.',
    actions: [
      'Fill a bowl with cold water or hold an ice cube when panic or intense urges strike.',
      'Breathe with a prolonged exhale to physically lower heart rate.',
      'Release physical jaw, neck, and shoulder clenching.'
    ]
  },
  {
    id: 'healing-relationships',
    title: 'Rebuilding Trust & Setting Boundaries',
    category: 'Relationships',
    summary: 'How to communicate honestly, repair fractured bonds, and establish healthy personal boundaries.',
    body: 'Addiction often strains relationships through broken promises and emotional withdrawal. Rebuilding trust takes consistent time, not emotional speeches. Words alone cannot repair trust; only predictable, repeated actions over months will. Concurrently, you must establish firm boundaries with people or environments that do not support your recovery.',
    actions: [
      'Acknowledge past impact without getting defensive or demanding immediate forgiveness.',
      'Let your daily consistency speak louder than promises.',
      'Politely decline invitations to high-risk environments with clear exit plans.'
    ]
  },
  {
    id: 'financial-healing',
    title: 'Financial Recovery & Practical Budgeting',
    category: 'Life Rebuilding',
    summary: 'Reclaiming financial dignity by confronting debt, budgeting, and watching recovery savings grow.',
    body: 'Compulsive spending on alcohol, substances, gambling, or digital addictions creates deep shame and chronic anxiety. Tracking the exact dollars you save each day of recovery provides tangible, empowering proof of progress. Confronting your finances directly dismantles the dread of the unknown.',
    actions: [
      'Calculate your realistic daily expenditure from your previous habit and log it in your recovery profile.',
      'Allocate avoided spending toward an emergency fund or healthy life rewards.',
      'Automate your savings so excess funds are not sitting idle as temptation cues.'
    ]
  },
  {
    id: 'relapse-prevention',
    title: 'Crafting Your Relapse Prevention Plan',
    category: 'Setback Support',
    summary: 'Recognizing emotional and mental relapse stages before physical action occurs.',
    body: 'Relapse is a process, not a sudden event. It progresses through three stages:\n1. Emotional Relapse: Isolating, skipping check-ins, neglecting sleep, suppressing feelings.\n2. Mental Relapse: Romanticizing the past habit, negotiating ("Just once won\'t hurt").\n3. Physical Relapse: The actual return to the behavior.\nCatching yourself in Stage 1 or 2 is how sustained recovery is maintained.',
    actions: [
      'Identify your personal Stage 1 red flags (e.g., irritability, skipping routines).',
      'Share your warning signs with a sponsor or trusted contact.',
      'Maintain an emergency contact and immediate safety plan card in your phone.'
    ]
  },
  {
    id: 'medical-treatment',
    title: 'Medically Supervised Treatment & Harm Reduction',
    category: 'Science',
    summary: 'Critical clinical guidance on safe detoxification, Medication-Assisted Treatment (MAT), and professional programs.',
    body: 'Certain addictions—especially heavy, chronic alcohol or benzodiazepine use—carry severe risks of life-threatening withdrawal symptoms (including seizures and delirium tremens) if stopped abruptly without medical supervision. Medication-Assisted Treatment is evidence-based clinical medicine that saves lives by stabilizing brain chemistry.',
    actions: [
      'Never attempt sudden cold-turkey withdrawal from high-dose alcohol or sedatives without clinical advice.',
      'Consult an addiction medicine specialist or primary physician regarding MAT options.',
      'Remember that utilizing prescribed medical support is a sign of strength and wisdom.'
    ]
  },
  {
    id: 'recovery-wisdom',
    title: 'Stories & Wisdom from Long-Term Recovery',
    category: 'Inspiration',
    summary: 'Key insights and perspective shifts from individuals living in sustained multi-year freedom.',
    body: '"I used to think recovery was about restriction and missing out. Now I realize recovery gave me my mind, my self-respect, and my genuine relationships back." The central paradox of recovery is that true freedom does not come from being able to consume whatever we want, but from being liberated from the compulsive need to escape ourselves.',
    actions: [
      'Write down your personal "Why I Reclaim" core manifesto and read it every morning.',
      'Focus strictly on winning today: "Just for today, I choose freedom."',
      'Offer quiet encouragement to fellow members in the community when you feel strong.'
    ]
  }
]

const AI_MODES = [
  { id: 'craving', label: 'Craving Support', icon: '🌊', desc: 'Urge surfing & immediate de-escalation' },
  { id: 'daily', label: 'Daily Companion', icon: '☀️', desc: 'Warm everyday check-in & listening' },
  { id: 'coach', label: 'Recovery Coach', icon: '🎯', desc: 'CBT reframing & structured goal steps' },
  { id: 'journal', label: 'Journal Companion', icon: '📖', desc: 'Reflective prompts & emotional processing' },
  { id: 'learning', label: 'Learning Companion', icon: '💡', desc: 'Neuroscience & addiction science' },
  { id: 'relapse', label: 'Relapse Support', icon: '🛡️', desc: 'Compassionate post-setback safety reset' },
]

const PILLARS = [
  { title: 'Recovery', desc: 'Track progress, manage cravings with science-backed tools, and follow personalized recovery plans.', icon: Flame },
  { title: 'Mind', desc: 'Daily emotional awareness, non-judgmental check-ins, and 24/7 AI-assisted supportive reflection.', icon: Heart },
  { title: 'Connection', desc: 'Trusted support circles, anonymous peer discussions, and verified clinical resource directories.', icon: Users },
  { title: 'Education', desc: 'Evidence-based courses explaining addiction neurobiology, triggers, and DBT/CBT coping skills.', icon: BookOpen },
  { title: 'Purpose', desc: 'Rebuilding routines, habit streaks, financial recovery, career, and personal vision statements.', icon: Compass },
  { title: 'Support', desc: '1-tap Craving SOS, crisis de-escalation, professional directory, and harm reduction safety.', icon: LifeBuoy },
]

const FAQ_ITEMS = [
  { q: 'Is RECLAIM a substitute for medical detoxification or psychiatric care?', a: 'No. RECLAIM is a psychoeducational and habit-rebuilding companion. It does not provide medical detox supervision, prescriptions, or emergency dispatch. Withdrawal from heavy alcohol or sedatives can be medically dangerous; always seek qualified clinical evaluation.' },
  { q: 'Who can see my private journals and AI conversations?', a: 'Only you. Records are strictly isolated to your account ID. We do not sell data, share with employers or insurance, or display your identity to contacts or administrators.' },
  { q: 'How does the Craving SOS button work?', a: 'Pressing SOS launches an immediate calming hub: Box Breathing with synchronized timers, 5-4-3-2-1 sensory grounding checkpoints, a 5-minute Urge Surfing timer, and 1-tap pre-composed SOS messages for your trusted contacts.' },
  { q: 'What happens if I experience a setback or slip?', a: 'RECLAIM never punishes or shames you. A setback is treated as data pointing to an unaddressed vulnerability. You can log it compassionately, preserve your past milestones, and resume your recovery plan.' },
  { q: 'Is the platform accessible on low-cost devices and slow networks?', a: 'Yes. RECLAIM is engineered as an ultra-fast, lightweight Progressive Web App (PWA) with minimal payload size, zero heavy bloat, and offline caching for static guides.' },
]

const currentDateLabel = () => new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date()).toUpperCase()

const calculateDays = (dateStr) => {
  if (!dateStr) return null
  const start = new Date(`${dateStr}T00:00:00`)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86400000))
}

export default function App() {
  // ── Language / i18n ─────────────────────────────────────────────────────
  const [lang, setLang] = useState(() => localStorage.getItem('rcl_lang') || 'en')
  const t = (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key
  const switchLang = (code) => { setLang(code); localStorage.setItem('rcl_lang', code) }

  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authMode, setAuthMode] = useState('register')
  const [authForm, setAuthForm] = useState({ email: '', password: '', display_name: '' })
  const [authError, setAuthError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dataError, setDataError] = useState('')
  const [toast, setToast] = useState('')

  // View state: 'public' or 'app' or 'admin'
  const [viewMode, setViewMode] = useState('app')
  const [publicPage, setPublicPage] = useState('Home')
  const [publicStats, setPublicStats] = useState({ members_helped: 120, checkins_recorded: 1450, community_posts: 310, habit_anchors_built: 520, pillars_active: 6 })
  const [providers, setProviders] = useState([])
  const [openFaq, setOpenFaq] = useState(null)
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' })

  // App Navigation state
  const [activeNav, setActiveNav] = useState('Home')
  const [checkins, setCheckins] = useState([])
  const [journals, setJournals] = useState([])
  const [goals, setGoals] = useState([])
  const [contacts, setContacts] = useState([])
  const [posts, setPosts] = useState([])
  const [habits, setHabits] = useState([])
  const [setbacks, setSetbacks] = useState([])
  const [learningCompleted, setLearningCompleted] = useState([])
  const [notificationPrefs, setNotificationPrefs] = useState({
    daily_checkin_time: '09:00', reminder_frequency: 'Daily', quiet_hours_start: '22:00',
    quiet_hours_end: '08:00', privacy_mode: true, web_push_enabled: false, email_enabled: true
  })
  const [profile, setProfile] = useState({
    categories: [], recovery_goal: '', triggers: [], recovery_start: '',
    daily_cost: 0, daily_hours: 0, currency: '$', why_reclaim: '', emergency_note: ''
  })

  // Check-in state
  const [selectedMood, setSelectedMood] = useState('')
  const [craving, setCraving] = useState(0)
  const [stress, setStress] = useState(0)
  const [sleep, setSleep] = useState(0)
  const [checkinTriggers, setCheckinTriggers] = useState([])
  const [checkinNote, setCheckinNote] = useState('')

  // AI Companion state
  const [aiMode, setAiMode] = useState('daily')
  const [aiInput, setAiInput] = useState('')
  const [aiMessages, setAiMessages] = useState([])
  const [aiThinking, setAiThinking] = useState(false)
  const chatBottomRef = useRef(null)

  // SOS Emergency state
  const [sosOpen, setSosOpen] = useState(false)
  const [sosTab, setSosTab] = useState('breathing')
  const [breathingPhase, setBreathingPhase] = useState('inhale')
  const [breathingRunning, setBreathingRunning] = useState(true)
  const [breathingSeconds, setBreathingSeconds] = useState(4)
  const [groundingState, setGroundingState] = useState([false, false, false, false, false])
  const [urgeSeconds, setUrgeSeconds] = useState(300)
  const [urgeTimerRunning, setUrgeTimerRunning] = useState(false)

  // Modals & form state
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)
  const [activeLesson, setActiveLesson] = useState(null)
  const [learningSearch, setLearningSearch] = useState('')
  const [setbackModalOpen, setSetbackModalOpen] = useState(false)
  const [newSetback, setNewSetback] = useState({ occurred_at: '', trigger: '', feeling: '', learning: '', reset_recovery_date: false })
  const [journalTitle, setJournalTitle] = useState('')
  const [journalText, setJournalText] = useState('')
  const [editingJournalId, setEditingJournalId] = useState(null)
  const [newHabit, setNewHabit] = useState({ title: '', category: 'Routines' })
  const [newGoal, setNewGoal] = useState('')
  const [newGoalCategory, setNewGoalCategory] = useState('Personal growth')
  const [newContact, setNewContact] = useState({ name: '', relation: '', phone: '', consent: false })
  const [newPost, setNewPost] = useState('')
  const [newPostCategory, setNewPostCategory] = useState('Recovery Journey & Testimony')
  const [communityFilter, setCommunityFilter] = useState('All')
  const [postCommentsMap, setPostCommentsMap] = useState({})
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null)
  const [commentInput, setCommentInput] = useState('')
  const [reportingPost, setReportingPost] = useState(null)
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false)

  // Modals for Auth, Anti-Addiction Conviction & Volunteer Profiles
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [motivationalModalOpen, setMotivationalModalOpen] = useState(false)
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [volunteerModalOpen, setVolunteerModalOpen] = useState(false)
  const [volunteerForm, setVolunteerForm] = useState({
    name: '',
    category: 'Volunteer Supporter',
    location: 'Harare, Zimbabwe',
    phone: '',
    website: '',
    hours: 'Available on request',
    notes: '',
  })

  // Phone / WhatsApp / SMS Login state
  const [authTab, setAuthTab] = useState('email')   // 'email' | 'phone'
  const [phoneForm, setPhoneForm] = useState({ phone: '', otp: '', display_name: '' })
  const [phoneStep, setPhoneStep] = useState('enter')  // 'enter' | 'verify'
  const [phoneError, setPhoneError] = useState('')
  const [expandedPostId, setExpandedPostId] = useState(null)

  // Admin Dashboard State
  const [adminTab, setAdminTab] = useState('overview')
  const [adminOverview, setAdminOverview] = useState(null)
  const [adminReports, setAdminReports] = useState([])
  const [adminUsers, setAdminUsers] = useState([])
  const [adminUserSearch, setAdminUserSearch] = useState('')
  const [adminAuditLogs, setAdminAuditLogs] = useState([])
  const [adminSettings, setAdminSettings] = useState({})

  // =========================================================================
  // EXTENSION MODULES STATE
  // =========================================================================
  // 1. Craving Tracker
  const [cravings, setCravings] = useState([])
  const [cravingAnalytics, setCravingAnalytics] = useState(null)
  const [cravingForm, setCravingForm] = useState({
    addiction_category: '', intensity: 5, duration_mins: 15, trigger: '',
    location_context: '', emotion: '', coping_strategy: '', outcome: 'Urge passed', notes: ''
  })

  // 2. RECLAIM Action Framework
  const [frameworkPillar, setFrameworkPillar] = useState('recognise')
  const [selfAssessments, setSelfAssessments] = useState([])
  const [selfAssessmentForm, setSelfAssessmentForm] = useState({
    q1_trigger_situations: '', q2_emotional_states: '', q3_physical_sensations: '',
    q4_thoughts: '', q5_support_people: '', q6_motivations: ''
  })
  const [warningSigns, setWarningSigns] = useState([])
  const [warningSignForm, setWarningSignForm] = useState({ sign_text: '', category: 'Behavioral', action_plan: '' })
  const [recoveryPlans, setRecoveryPlans] = useState([])
  const [newPlanForm, setNewPlanForm] = useState({
    title: '', goal: '', focus_area: 'Sobriety/Abstinence',
    steps: [
      { action: 'Morning grounding check-in', frequency: 'Daily', week_number: 1 },
      { action: '30-minute evening walk', frequency: 'Daily', week_number: 1 }
    ]
  })
  const [newStepAction, setNewStepAction] = useState('')
  const [newStepFreq, setNewStepFreq] = useState('Daily')

  // 3. Family Support
  const [familyResources, setFamilyResources] = useState({ topics: [] })
  const [activeFamilyTopic, setActiveFamilyTopic] = useState(null)
  const [familyPlan, setFamilyPlan] = useState({})
  const [familyPlanForm, setFamilyPlanForm] = useState({
    focus_area: 'Partner', communication_plan: '', boundaries: '',
    support_actions: '', crisis_plan: '', notes: ''
  })

  // 4. Workplace Support
  const [workplaceResources, setWorkplaceResources] = useState({ modules: [] })
  const [workplaceAudienceFilter, setWorkplaceAudienceFilter] = useState('all')

  // 5. Analytics Dashboard
  const [dashboardAnalytics, setDashboardAnalytics] = useState(null)

  // 6. Provider Search
  const [providerSearchQuery, setProviderSearchQuery] = useState('')
  const [providerCategoryFilter, setProviderCategoryFilter] = useState('')
  const [providerLocationFilter, setProviderLocationFilter] = useState('')

  // Session check on load
  useEffect(() => {
    const handleExpired = () => {
      setUser(null)
      setAuthReady(true)
      setViewMode('public')
      setAuthMode('login')
      setAuthError('Your session expired. Please sign in again.')
    }
    window.addEventListener('reclaim:session-expired', handleExpired)
    api('/auth/me')
      .then((u) => {
        setUser(u)
        setViewMode('app')
      })
      .catch(() => {
        setViewMode('public')
      })
      .finally(() => setAuthReady(true))

    // Load public stats and providers
    api('/public/stats').then(setPublicStats).catch(() => {})
    api('/providers').then(setProviders).catch(() => {})
    api('/family/resources').then(setFamilyResources).catch(() => {})
    api('/workplace/resources').then(setWorkplaceResources).catch(() => {})

    return () => window.removeEventListener('reclaim:session-expired', handleExpired)
  }, [])

  // Load all user data once logged in
  useEffect(() => {
    if (!user) return
    let active = true
    Promise.all([
      api('/checkins'),
      api('/journals'),
      api('/goals'),
      api('/contacts'),
      api('/community/posts'),
      api('/recovery/profile'),
      api('/habits'),
      api('/recovery/setbacks'),
      api('/ai/history'),
      api('/learning/progress'),
      api('/notifications/preferences').catch(() => null),
    ]).then(([
      savedCheckins, savedJournals, savedGoals, savedContacts,
      savedPosts, savedProfile, savedHabits, savedSetbacks,
      savedAiHistory, savedLearning, savedPrefs
    ]) => {
      if (!active) return
      setCheckins(savedCheckins)
      setJournals(savedJournals)
      setGoals(savedGoals)
      setContacts(savedContacts)
      setPosts(savedPosts)
      setProfile(savedProfile)
      setHabits(savedHabits)
      setSetbacks(savedSetbacks)
      setAiMessages(savedAiHistory)
      setLearningCompleted(savedLearning.map((l) => l.lesson_id))
      if (savedPrefs) setNotificationPrefs(savedPrefs)

      const todayStr = new Date().toDateString()
      const todaysCheckin = savedCheckins.find((c) => new Date(c.created_at).toDateString() === todayStr)
      if (todaysCheckin) {
        setSelectedMood(todaysCheckin.mood)
        setCraving(todaysCheckin.craving)
        setStress(todaysCheckin.stress)
        setSleep(todaysCheckin.sleep)
        setCheckinTriggers(todaysCheckin.triggers ? todaysCheckin.triggers.split(',') : [])
      }

      // Extension modules data
      api('/cravings').then((data) => { if (active) setCravings(data) }).catch(() => {})
      api('/cravings/analytics').then((data) => { if (active) setCravingAnalytics(data) }).catch(() => {})
      api('/recovery/plans').then((data) => { if (active) setRecoveryPlans(data) }).catch(() => {})
      api('/recovery/self-assessment').then((data) => { if (active) setSelfAssessments(data) }).catch(() => {})
      api('/recovery/warning-signs').then((data) => { if (active) setWarningSigns(data) }).catch(() => {})
      api('/family/plan').then((p) => { if (active && p && p.focus_area) { setFamilyPlan(p); setFamilyPlanForm(p) } }).catch(() => {})
      api('/analytics/dashboard').then((data) => { if (active) setDashboardAnalytics(data) }).catch(() => {})
    }).catch((err) => {
      if (active) setDataError(err.message)
    })
    return () => { active = false }
  }, [user])

  // Load admin data when switching to admin view
  useEffect(() => {
    if (viewMode !== 'admin' || !user || user.role !== 'admin') return
    api('/admin/overview').then(setAdminOverview).catch(() => {})
    api('/admin/reports').then(setAdminReports).catch(() => {})
    api('/admin/users').then(setAdminUsers).catch(() => {})
    api('/admin/audit-logs').then(setAdminAuditLogs).catch(() => {})
    api('/admin/settings').then(setAdminSettings).catch(() => {})
  }, [viewMode, user])

  // Scroll chat to bottom
  useEffect(() => {
    if (activeNav === 'AI Companion') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [aiMessages, activeNav, aiThinking])

  // Box breathing loop
  useEffect(() => {
    if (!sosOpen || sosTab !== 'breathing' || !breathingRunning) return
    const phases = ['inhale', 'hold1', 'exhale', 'hold2']
    const interval = setInterval(() => {
      setBreathingSeconds((prev) => {
        if (prev > 1) return prev - 1
        setBreathingPhase((curr) => {
          const idx = phases.indexOf(curr)
          return phases[(idx + 1) % phases.length]
        })
        return 4
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [sosOpen, sosTab, breathingRunning, breathingPhase])

  // Urge surfing countdown
  useEffect(() => {
    if (!sosOpen || sosTab !== 'urgesurfing' || !urgeTimerRunning) return
    const interval = setInterval(() => {
      setUrgeSeconds((prev) => {
        if (prev <= 1) {
          setUrgeTimerRunning(false)
          showToast('You completed 5 minutes of urge surfing! The peak has passed.')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [sosOpen, sosTab, urgeTimerRunning])

  const showToast = (msg) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  // Auth submission
  const submitAuth = async (e) => {
    e.preventDefault()
    setBusy(true)
    setAuthError('')
    try {
      const signedIn = await api(`/auth/${authMode}`, {
        method: 'POST',
        body: authMode === 'register'
          ? authForm
          : { email: authForm.email, password: authForm.password },
      })
      setUser(signedIn)
      setAuthForm({ email: '', password: '', display_name: '' })
      setViewMode('app')
      // Show anti-addiction conviction quote on every login
      setQuoteIndex(Math.floor(Math.random() * ANTI_ADDICTION_QUOTES.length))
      setMotivationalModalOpen(true)
      if (authMode === 'register') {
        setOnboardingOpen(true)
      }
    } catch (err) {
      setAuthError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Submit volunteer / counselor profile
  const submitVolunteerProfile = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await api('/providers', { method: 'POST', body: volunteerForm })
      setVolunteerModalOpen(false)
      setVolunteerForm({ name: '', category: 'Volunteer Supporter', location: 'Harare, Zimbabwe', phone: '', website: '', hours: 'Available on request', notes: '' })
      showToast('Support profile submitted! It will appear in the directory.')
      api('/providers').then(setProviders).catch(() => {})
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Phone / WhatsApp OTP Login
  const requestPhoneOTP = async (e) => {
    e.preventDefault()
    if (!phoneForm.phone.trim()) return setPhoneError('Please enter your WhatsApp/phone number.')
    setBusy(true)
    setPhoneError('')
    try {
      await api('/auth/phone-otp', { method: 'POST', body: { phone: phoneForm.phone.trim() } })
      setPhoneStep('verify')
    } catch (err) {
      setPhoneError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const verifyPhoneOTP = async (e) => {
    e.preventDefault()
    if (!phoneForm.otp.trim()) return setPhoneError('Please enter the OTP sent to your number.')
    setBusy(true)
    setPhoneError('')
    try {
      const endpoint = authMode === 'register' ? '/auth/phone-register' : '/auth/phone-verify'
      const signedIn = await api(endpoint, {
        method: 'POST',
        body: {
          phone: phoneForm.phone.trim(),
          otp: phoneForm.otp.trim(),
          display_name: phoneForm.display_name.trim() || 'Anonymous',
        },
      })
      setUser(signedIn)
      setPhoneForm({ phone: '', otp: '', display_name: '' })
      setPhoneStep('enter')
      setViewMode('app')
      setQuoteIndex(Math.floor(Math.random() * ANTI_ADDICTION_QUOTES.length))
      setMotivationalModalOpen(true)
      if (authMode === 'register') setOnboardingOpen(true)
    } catch (err) {
      setPhoneError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Daily Checkin
  const saveCheckin = async () => {
    if (!selectedMood) return setDataError('Please select a mood before saving.')
    setBusy(true)
    setDataError('')
    try {
      const saved = await api('/checkins', {
        method: 'POST',
        body: {
          mood: selectedMood,
          craving: Number(craving),
          stress: Number(stress),
          sleep: Number(sleep),
          triggers: checkinTriggers,
          note: checkinNote,
        },
      })
      setCheckins((items) => [
        { ...saved, mood: selectedMood, craving, stress, sleep, triggers: checkinTriggers.join(','), note: checkinNote, created_at: new Date().toISOString() },
        ...items,
      ])
      showToast('Daily check-in saved safely.')
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // AI Chat
  const sendAIMessage = async (textToSend = null) => {
    const text = (textToSend || aiInput).trim()
    if (!text || aiThinking) return
    setAiInput('')
    setAiThinking(true)
    const tempUserMsg = { id: Date.now(), role: 'user', content: text, mode: aiMode, created_at: new Date().toISOString() }
    setAiMessages((prev) => [...prev, tempUserMsg])
    try {
      const reply = await api('/ai/chat', {
        method: 'POST',
        body: { message: text, mode: aiMode },
      })
      setAiMessages((prev) => [...prev, reply])
    } catch (err) {
      setDataError(err.message)
    } finally {
      setAiThinking(false)
    }
  }

  const clearChatHistory = async () => {
    if (!window.confirm('Clear all conversation messages with your recovery companion?')) return
    try {
      await api('/ai/history', { method: 'DELETE' })
      setAiMessages([])
      showToast('Conversation history cleared.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  // Habits
  const toggleHabit = async (habitId) => {
    try {
      const res = await api(`/habits/${habitId}/check`, { method: 'POST' })
      setHabits((list) => list.map((h) => h.id === habitId ? { ...h, completed_today: res.completed_today, streak: res.streak } : h))
      if (res.completed_today) showToast('Habit completed! Streak maintained.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const addHabit = async (e) => {
    e.preventDefault()
    if (!newHabit.title.trim()) return
    try {
      const res = await api('/habits', { method: 'POST', body: newHabit })
      setHabits((list) => [...list, res])
      setNewHabit({ title: '', category: 'Routines' })
      showToast('Daily habit anchor saved.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const deleteHabit = async (id) => {
    try {
      await api(`/habits/${id}`, { method: 'DELETE' })
      setHabits((list) => list.filter((h) => h.id !== id))
    } catch (err) {
      setDataError(err.message)
    }
  }

  // Compassionate Setbacks
  const saveSetback = async (e) => {
    e.preventDefault()
    if (!newSetback.trigger.trim() || !newSetback.learning.trim()) return
    setBusy(true)
    try {
      const res = await api('/recovery/setbacks', { method: 'POST', body: newSetback })
      setSetbacks((list) => [{ ...newSetback, id: res.id, created_at: new Date().toISOString() }, ...list])
      if (newSetback.reset_recovery_date) {
        setProfile((prev) => ({ ...prev, recovery_start: newSetback.occurred_at || new Date().toISOString().slice(0, 10) }))
      }
      setSetbackModalOpen(false)
      setNewSetback({ occurred_at: '', trigger: '', feeling: '', learning: '', reset_recovery_date: false })
      showToast('Setback logged with compassion. A setback is data, not defeat.')
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Community likes & comments
  const toggleLikePost = async (postId) => {
    try {
      const res = await api(`/community/posts/${postId}/like`, { method: 'POST' })
      setPosts((list) => list.map((p) => p.id === postId ? { ...p, user_liked: res.liked, likes_count: res.likes_count } : p))
    } catch (err) {
      setDataError(err.message)
    }
  }

  const openComments = async (postId) => {
    if (openCommentsPostId === postId) {
      setOpenCommentsPostId(null)
      return
    }
    setOpenCommentsPostId(postId)
    try {
      const comments = await api(`/community/posts/${postId}/comments`)
      setPostCommentsMap((prev) => ({ ...prev, [postId]: comments }))
    } catch (err) {
      setDataError(err.message)
    }
  }

  const submitComment = async (postId) => {
    if (!commentInput.trim()) return
    try {
      const newC = await api(`/community/posts/${postId}/comments`, { method: 'POST', body: { body: commentInput.trim() } })
      setPostCommentsMap((prev) => ({ ...prev, [postId]: [...(prev[postId] || []), newC] }))
      setPosts((list) => list.map((p) => p.id === postId ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p))
      setCommentInput('')
      showToast('Supportive response sent.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const publishCommunityPost = async (e) => {
    e.preventDefault()
    if (!newPost.trim()) return
    setBusy(true)
    try {
      const created = await api('/community/posts', { method: 'POST', body: { body: newPost.trim(), category: newPostCategory } })
      setPosts((prev) => [{ ...created, body: newPost.trim(), category: newPostCategory, anonymous_name: 'Anonymous', likes_count: 0, comments_count: 0, user_liked: false, created_at: new Date().toISOString() }, ...prev])
      setNewPost('')
      showToast('Thought shared anonymously with peers.')
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Learning completion
  const toggleLessonComplete = async (lessonId) => {
    try {
      const res = await api(`/learning/complete/${lessonId}`, { method: 'POST' })
      setLearningCompleted((prev) => res.completed ? [...prev, lessonId] : prev.filter((id) => id !== lessonId))
      showToast(res.completed ? 'Module marked as completed!' : 'Module uncompleted.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  // Pre-composed SMS trigger
  const sendPrecomposedSMS = (contact) => {
    const defaultMsg = encodeURIComponent("Hey, I'm experiencing an intense craving right now and could really use a few minutes to talk or ground myself.")
    if (contact.phone) {
      window.open(`sms:${contact.phone}?body=${defaultMsg}`, '_blank')
    } else {
      navigator.clipboard.writeText("Hey, I'm experiencing an intense craving right now and could really use a few minutes to talk or ground myself.")
      showToast('SOS message copied to clipboard!')
    }
  }

  // Days in recovery and calculations
  const recoveryDays = calculateDays(profile.recovery_start)
  const moneySaved = recoveryDays !== null ? (recoveryDays * (profile.daily_cost || 0)).toFixed(2) : 0
  const hoursReclaimed = recoveryDays !== null ? (recoveryDays * (profile.daily_hours || 0)).toFixed(1) : 0
  const nextMilestone = recoveryDays === null ? null : MILESTONES.find((m) => m.days > recoveryDays) || null
  const daysToNextMilestone = nextMilestone && recoveryDays !== null ? nextMilestone.days - recoveryDays : null
  const todayCheckin = checkins.find((c) => new Date(c.created_at).toDateString() === new Date().toDateString())

  // Dynamic motivational anchor
  const getMotivationalMessage = () => {
    if (recoveryDays === null) return "Every journey begins with a single, courageous decision."
    if (recoveryDays === 0) return "Day one is the foundation of everything to come. Protect this moment."
    if (recoveryDays < 7) return `You have fought through ${recoveryDays} days. The acute storm is weakening.`
    if (recoveryDays < 30) return `${recoveryDays} days strong! Your dopamine pathways and mind are actively rebuilding.`
    if (recoveryDays < 90) return `${recoveryDays} days of reclaimed clarity and freedom. Honor the self-trust you have built.`
    return `${recoveryDays} days of a renewed life. You are living proof that healing is real.`
  }

  // =========================================================================
  // EXTENSION MODULE ACTION HANDLERS
  // =========================================================================
  const saveCraving = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await api('/cravings', { method: 'POST', body: cravingForm })
      showToast('Craving event recorded with awareness.')
      const newEntry = { ...cravingForm, id: res.id, occurred_at: new Date().toISOString() }
      setCravings((prev) => [newEntry, ...prev])
      setCravingForm({
        addiction_category: profile.categories[0] || '', intensity: 5, duration_mins: 15,
        trigger: '', location_context: '', emotion: '', coping_strategy: '', outcome: 'Urge passed', notes: ''
      })
      api('/cravings/analytics').then(setCravingAnalytics).catch(() => {})
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const deleteCraving = async (id) => {
    try {
      await api(`/cravings/${id}`, { method: 'DELETE' })
      setCravings((prev) => prev.filter((c) => c.id !== id))
      api('/cravings/analytics').then(setCravingAnalytics).catch(() => {})
      showToast('Craving log removed.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const saveSelfAssessment = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await api('/recovery/self-assessment', { method: 'POST', body: selfAssessmentForm })
      setSelfAssessments((prev) => [{ ...selfAssessmentForm, id: res.id, summary: res.summary, created_at: new Date().toISOString() }, ...prev])
      showToast('Self-assessment & trigger map saved.')
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const saveWarningSign = async (e) => {
    e.preventDefault()
    if (!warningSignForm.sign_text.trim()) return
    try {
      const res = await api('/recovery/warning-signs', { method: 'POST', body: warningSignForm })
      setWarningSigns((prev) => [{ ...warningSignForm, id: res.id, created_at: new Date().toISOString() }, ...prev])
      setWarningSignForm({ sign_text: '', category: 'Behavioral', action_plan: '' })
      showToast('Relapse warning sign & action plan registered.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const deleteWarningSign = async (id) => {
    try {
      await api(`/recovery/warning-signs/${id}`, { method: 'DELETE' })
      setWarningSigns((prev) => prev.filter((w) => w.id !== id))
      showToast('Warning sign removed.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const saveRecoveryPlan = async (e) => {
    e.preventDefault()
    if (!newPlanForm.title.trim()) return
    setBusy(true)
    try {
      await api('/recovery/plans', { method: 'POST', body: newPlanForm })
      showToast('Structured recovery plan activated!')
      api('/recovery/plans').then(setRecoveryPlans).catch(() => {})
      setNewPlanForm({
        title: '', goal: '', focus_area: 'Sobriety/Abstinence',
        steps: [
          { action: 'Morning grounding check-in', frequency: 'Daily', week_number: 1 },
          { action: '30-minute evening walk', frequency: 'Daily', week_number: 1 }
        ]
      })
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const togglePlanStep = async (planId, stepId) => {
    try {
      const res = await api(`/recovery/plans/${planId}/steps/${stepId}`, { method: 'PATCH' })
      setRecoveryPlans((plans) => plans.map((p) => {
        if (p.id !== planId) return p
        return {
          ...p,
          steps: p.steps.map((s) => s.id === stepId ? { ...s, completed: res.completed ? 1 : 0 } : s)
        }
      }))
      showToast(res.completed ? 'Action step completed!' : 'Action step reopened.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const deleteRecoveryPlan = async (planId) => {
    if (!window.confirm('Delete this recovery plan and its action steps?')) return
    try {
      await api(`/recovery/plans/${planId}`, { method: 'DELETE' })
      setRecoveryPlans((prev) => prev.filter((p) => p.id !== planId))
      showToast('Recovery plan deleted.')
    } catch (err) {
      setDataError(err.message)
    }
  }

  const saveFamilyPlan = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await api('/family/plan', { method: 'POST', body: familyPlanForm })
      setFamilyPlan(familyPlanForm)
      showToast('Family communication and boundary plan saved safely.')
    } catch (err) {
      setDataError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const searchProviders = async () => {
    try {
      const queryParams = new URLSearchParams()
      if (providerSearchQuery) queryParams.set('q', providerSearchQuery)
      if (providerCategoryFilter) queryParams.set('category', providerCategoryFilter)
      if (providerLocationFilter) queryParams.set('location', providerLocationFilter)
      const results = await api(`/providers/search?${queryParams.toString()}`)
      setProviders(results)
    } catch (err) {
      setDataError(err.message)
    }
  }

  // -------------------------------------------------------------------------
  // SHARED MODAL RENDERERS
  // -------------------------------------------------------------------------
  const renderMotivationalModal = () => {
    if (!motivationalModalOpen) return null
    const currentQuote = ANTI_ADDICTION_QUOTES[quoteIndex] || ANTI_ADDICTION_QUOTES[0]
    const quoteText = currentQuote[lang] || currentQuote.en
    return (
      <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setMotivationalModalOpen(false)}>
        <section
          className="onboarding-modal"
          style={{
            maxWidth: 540,
            textAlign: 'center',
            background: 'linear-gradient(135deg, #09131d 0%, #102434 50%, #17384a 100%)',
            color: '#fff',
            border: '1px solid rgba(94, 234, 212, 0.3)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)'
          }}
          role="dialog"
          aria-modal="true"
        >
          <button className="modal-close" onClick={() => setMotivationalModalOpen(false)} style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.08)' }}>
            <X size={18} />
          </button>
          <div style={{ background: 'rgba(94, 234, 212, 0.15)', border: '1px solid rgba(94, 234, 212, 0.4)', borderRadius: 20, padding: '6px 16px', display: 'inline-block', marginBottom: 18, fontSize: 11, fontWeight: 800, color: '#5eead4', letterSpacing: 1 }}>
            {t('quote_badge')}
          </div>
          <h2 style={{ fontSize: 22, color: '#fff', margin: '0 0 16px', fontWeight: 800 }}>
            {t('quote_title')}
          </h2>
          <div style={{ background: 'rgba(255, 255, 255, 0.05)', borderRadius: 14, padding: '20px 24px', margin: '0 0 18px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <p style={{ fontSize: 16.5, lineHeight: 1.7, color: '#f0fdfa', fontStyle: 'italic', margin: 0 }}>
              "{quoteText}"
            </p>
          </div>
          <small style={{ color: '#5eead4', fontWeight: 700, display: 'block', fontSize: 12 }}>
            — {currentQuote.author}
          </small>
          <div style={{ marginTop: 24, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setQuoteIndex((quoteIndex + 1) % ANTI_ADDICTION_QUOTES.length)}
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: 10, padding: '10px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}
            >
              {t('quote_next')}
            </button>
            <button
              className="hero-btn-primary"
              onClick={() => setMotivationalModalOpen(false)}
              style={{ padding: '10px 22px', fontSize: 13, fontWeight: 700 }}
            >
              {t('quote_pledge')} ✊
            </button>
          </div>
        </section>
      </div>
    )
  }

  const renderVolunteerModal = () => {
    if (!volunteerModalOpen) return null
    return (
      <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setVolunteerModalOpen(false)}>
        <section className="onboarding-modal" style={{ maxWidth: 540 }} role="dialog" aria-modal="true">
          <button className="modal-close" onClick={() => setVolunteerModalOpen(false)}><X size={18} /></button>
          <h2>{t('volunteer_title')}</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 18px', lineHeight: 1.5 }}>
            {t('volunteer_desc')}
          </p>
          <form onSubmit={submitVolunteerProfile} style={{ display: 'grid', gap: 12 }}>
            <label>
              Full Name / Organization
              <input
                required
                maxLength="120"
                value={volunteerForm.name}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, name: e.target.value })}
                placeholder="e.g. Dr. T. Moyo / Zimbabwe Hope Fellowship"
              />
            </label>
            <label>
              Category / Role
              <select
                value={volunteerForm.category}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, category: e.target.value })}
              >
                <option value="Volunteer Supporter">Volunteer Supporter</option>
                <option value="Professional Counselor">Professional Counselor</option>
                <option value="Psychiatrist / Psychologist">Psychiatrist / Psychologist</option>
                <option value="Peer Recovery Mentor">Peer Recovery Mentor</option>
                <option value="Community Organization">Community Organization</option>
                <option value="Rehabilitation Center">Rehabilitation Center</option>
                <option value="Religious / Faith Community">Religious / Faith Community</option>
                <option value="Family Support Group">Family Support Group</option>
              </select>
            </label>
            <label>
              Location (City, Province, Zimbabwe)
              <input
                required
                maxLength="120"
                value={volunteerForm.location}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, location: e.target.value })}
                placeholder="e.g. Avenues, Harare or Bulawayo Central"
              />
            </label>
            <label>
              WhatsApp / Phone Number
              <input
                maxLength="50"
                value={volunteerForm.phone}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, phone: e.target.value })}
                placeholder="+263 77 123 4567"
              />
            </label>
            <label>
              Website or Social / Directory Link (Optional)
              <input
                maxLength="200"
                value={volunteerForm.website}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, website: e.target.value })}
                placeholder="https://..."
              />
            </label>
            <label>
              Available Hours
              <input
                maxLength="100"
                value={volunteerForm.hours}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, hours: e.target.value })}
                placeholder="e.g. Mon-Fri 9am-5pm / 24/7 on WhatsApp"
              />
            </label>
            <label>
              Description of Care &amp; Services Offered
              <textarea
                rows={3}
                maxLength="1000"
                value={volunteerForm.notes}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, notes: e.target.value })}
                placeholder="Briefly describe your services, specializations (e.g. alcohol, crystal meth, gambling), languages spoken (Shona, Ndebele, English), and how members can reach you..."
              />
            </label>
            {dataError && <p className="global-error">{dataError}</p>}
            <button className="auth-submit" disabled={busy}>
              {busy ? 'Submitting…' : t('submit_profile')} <ChevronRight size={17} />
            </button>
          </form>
        </section>
      </div>
    )
  }

  const renderSOSModal = () => {
    if (!sosOpen) return null
    return (
      <div className="sos-overlay" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setSosOpen(false)}>
        <section className="sos-hub" role="dialog" aria-modal="true" aria-labelledby="sos-modal-title">
          <button className="modal-close" aria-label="Close" onClick={() => setSosOpen(false)}><X size={18} /></button>

          <div className="sos-hub-header">
            <div className="sos-hub-icon"><LifeBuoy size={30} /></div>
            <div>
              <p className="card-label" style={{ color: '#c85a49' }}>IMMEDIATE RECOVERY INTERVENTION</p>
              <h2 id="sos-modal-title">Take a breath. You are safe.</h2>
              <p>Cravings feel intense, but they are just biological waves that peak and fade. Let’s get through these 10 minutes together safely.</p>
            </div>
          </div>

          <div className="sos-urgent" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertCircle size={15} color="#c85a49" />
              <strong style={{ fontSize: 12, color: '#984f41' }}>Medical Emergency &amp; Safety Warning</strong>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 11.5, color: '#825a50' }}>
              If you suspect an overdose or have severe physical withdrawal tremors or seizures, call <strong>999</strong> (Police) or <strong>994</strong> (Ambulance) in Zimbabwe immediately. RECLAIM cannot contact emergency dispatch for you.
            </p>
          </div>

          {profile && profile.why_reclaim && (
            <div style={{ background: '#f5faf4', border: '1px solid #d4ebd2', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
              <p className="card-label" style={{ color: 'var(--sage-dark)', margin: '0 0 3px' }}>YOUR PERSONAL ANCHOR MANIFESTO</p>
              <p style={{ margin: 0, fontStyle: 'italic', fontSize: 13, color: '#314e3e' }}>"{profile.why_reclaim}"</p>
            </div>
          )}

          <div className="sos-tabs">
            <button className={`sos-tab ${sosTab === 'breathing' ? 'active' : ''}`} onClick={() => setSosTab('breathing')}>
              <Wind size={14} style={{ display: 'inline', marginRight: 4 }} /> Box Breathing
            </button>
            <button className={`sos-tab ${sosTab === 'grounding' ? 'active' : ''}`} onClick={() => setSosTab('grounding')}>
              <Eye size={14} style={{ display: 'inline', marginRight: 4 }} /> 5-4-3-2-1 Grounding
            </button>
            <button className={`sos-tab ${sosTab === 'urgesurfing' ? 'active' : ''}`} onClick={() => setSosTab('urgesurfing')}>
              🌊 Urge Surfing
            </button>
            <button className={`sos-tab ${sosTab === 'contacts' ? 'active' : ''}`} onClick={() => setSosTab('contacts')}>
              <Phone size={14} style={{ display: 'inline', marginRight: 4 }} /> Trusted Contacts ({contacts.length})
            </button>
            <button className={`sos-tab ${sosTab === 'hotlines' ? 'active' : ''}`} onClick={() => setSosTab('hotlines')}>
              🚨 Hotlines
            </button>
          </div>

          {sosTab === 'breathing' && (
            <div className="breathing-tool-container">
              <div className={`breathing-orb-large ${breathingPhase}`}>
                {breathingSeconds}s
              </div>
              <div className="breathing-instruction">
                {breathingPhase === 'inhale' && 'Inhale gently through your nose…'}
                {breathingPhase === 'hold1' && 'Hold gently with lungs full…'}
                {breathingPhase === 'exhale' && 'Exhale slowly through your mouth…'}
                {breathingPhase === 'hold2' && 'Hold gently with lungs empty…'}
              </div>
              <div className="breathing-subtext">
                Box breathing activates the vagus nerve and lowers acute physical panic within 2 minutes.
              </div>
              <div className="breathing-controls">
                <button className="primary" onClick={() => setBreathingRunning(!breathingRunning)}>
                  {breathingRunning ? 'Pause Exercise' : 'Resume Exercise'}
                </button>
                <button className="secondary" onClick={() => { setSosTab('grounding') }}>
                  Next: Sensory Grounding →
                </button>
              </div>
            </div>
          )}

          {sosTab === 'grounding' && (
            <div className="grounding-tool">
              <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 8px' }}>
                Tap each step as you notice it around you to bring your prefrontal cortex back online:
              </p>
              {[
                { n: 5, label: '5 things you can SEE', desc: 'Look around and name 5 specific objects in your surroundings.' },
                { n: 4, label: '4 things you can physically TOUCH', desc: 'Feel the texture of your shirt, the table, your chair, or the floor.' },
                { n: 3, label: '3 things you can HEAR', desc: 'Listen carefully to ambient sounds: traffic, clock ticking, humming fan.' },
                { n: 2, label: '2 things you can SMELL', desc: 'Notice the air, a cup of coffee, lotion, or clothing.' },
                { n: 1, label: '1 thing you can TASTE', desc: 'Sip cold water, notice the taste of mint or your mouth.' },
              ].map((step, idx) => (
                <div
                  key={step.n}
                  className={`grounding-step ${groundingState[idx] ? 'done' : ''}`}
                  onClick={() => {
                    const updated = [...groundingState]
                    updated[idx] = !updated[idx]
                    setGroundingState(updated)
                  }}
                >
                  <div className="grounding-num">{groundingState[idx] ? '✓' : step.n}</div>
                  <div>
                    <strong>{step.label}</strong>
                    <small>{step.desc}</small>
                  </div>
                </div>
              ))}
              {groundingState.every(Boolean) && (
                <div style={{ padding: 12, background: '#edf7ee', borderRadius: 10, textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'var(--sage-dark)', marginTop: 8 }}>
                  ✨ You completed all 5 grounding steps! Notice how your nervous system has slowed down.
                </div>
              )}
            </div>
          )}

          {sosTab === 'urgesurfing' && (
            <div className="urge-surfing-box">
              <h3 style={{ margin: 0, fontSize: 17, color: '#693226' }}>The 5-Minute Urge Wave</h3>
              <p style={{ margin: 0, fontSize: 12.5, color: '#855348', lineHeight: 1.55 }}>
                Research shows that acute cravings resemble ocean waves: they crest within 5 to 10 minutes and then naturally decline if not reinforced. Commit to riding this timer without taking any impulsive action.
              </p>
              <div className="wave-timer">
                <strong>{Math.floor(urgeSeconds / 60)}:{(urgeSeconds % 60).toString().padStart(2, '0')}</strong>
                <span>remaining on this wave</span>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button
                  className="checkin-button"
                  style={{ width: 'auto', padding: '0 20px', background: '#c85a49' }}
                  onClick={() => setUrgeTimerRunning(!urgeTimerRunning)}
                >
                  {urgeTimerRunning ? 'Pause Wave Timer' : 'Start 5-Minute Wave Timer'}
                </button>
                <button
                  style={{ border: '1px solid var(--line)', background: '#fff', borderRadius: 8, padding: '0 14px', fontSize: 12, cursor: 'pointer' }}
                  onClick={() => { setUrgeSeconds(300); setUrgeTimerRunning(false) }}
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {sosTab === 'contacts' && (
            <div className="sos-contact-list">
              {contacts.length ? (
                contacts.map((c) => (
                  <div key={c.id} className="sos-contact-item">
                    <div>
                      <strong>{c.name}</strong>
                      <small>{c.relation || 'Trusted Ally'}{c.phone ? ` · ${c.phone}` : ''}</small>
                    </div>
                    <div className="sos-contact-actions">
                      <button className="sos-btn-sms" onClick={() => sendPrecomposedSMS(c)}>
                        <Send size={12} /> Send SOS SMS
                      </button>
                      {c.phone && (
                        <a href={`tel:${c.phone}`} className="sos-btn-call">
                          <Phone size={12} /> Call
                        </a>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  You haven’t added trusted contacts yet. You can add a sponsor, friend, or partner in the <strong>Support</strong> section.
                </div>
              )}
            </div>
          )}

          {sosTab === 'hotlines' && (
            <div className="hotlines-grid">
              <div className="hotline-item">
                <div>
                  <strong>National Emergency (Zimbabwe)</strong>
                  <small>999 (Police) · 994 (Ambulance) · 24/7 immediate emergency response.</small>
                </div>
                <a href="tel:999" className="hotline-call"><Phone size={13} /> Call 999</a>
              </div>
              <div className="hotline-item">
                <div>
                  <strong>Friendship Bench Zimbabwe</strong>
                  <small>+263 77 950 0000 · Evidence-based community counseling &amp; WhatsApp.</small>
                </div>
                <a href="tel:+263779500000" className="hotline-call"><Phone size={13} /> +263 77 950 0000</a>
              </div>
              <div className="hotline-item">
                <div>
                  <strong>Parirenyatwa Mental Health Annex (Harare)</strong>
                  <small>+263 242 701555 · Specialist psychiatric care &amp; detox support.</small>
                </div>
                <a href="tel:+263242701555" className="hotline-call"><Phone size={13} /> +263 242 701555</a>
              </div>
              <div className="hotline-item">
                <div>
                  <strong>Ingutsheni Central Hospital (Bulawayo)</strong>
                  <small>+263 292 230111 · 24/7 psychiatric emergency services.</small>
                </div>
                <a href="tel:+263292230111" className="hotline-call"><Phone size={13} /> +263 292 230111</a>
              </div>
              <div className="hotline-item">
                <div>
                  <strong>Musasa Project Crisis Helpline</strong>
                  <small>08080074 (Toll-free in Zimbabwe) · Confidential crisis &amp; trauma counseling.</small>
                </div>
                <a href="tel:08080074" className="hotline-call"><Phone size={13} /> 08080074</a>
              </div>
              <div className="hotline-item">
                <div>
                  <strong>Childline Zimbabwe Helpline</strong>
                  <small>116 (Toll-free) · 24/7 youth and family emotional support line.</small>
                </div>
                <a href="tel:116" className="hotline-call"><Phone size={13} /> Call 116</a>
              </div>
            </div>
          )}
        </section>
      </div>
    )
  }

  if (!authReady) {
    return (
      <div className="auth-loading" aria-label="Loading RECLAIM">
        <img src="/reclaim-logo.jpg" alt="RECLAIM" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }} />
      </div>
    )
  }

  // =========================================================================
  // VIEW 1: PUBLIC-FACING WEBSITE
  // =========================================================================
  if (viewMode === 'public' || viewMode === 'login_modal') {
    return (
      <div className="public-shell">
        {/* Public Header Navigation */}
        <header className="public-nav">
          <div className="public-nav-inner">
            <button className="public-brand" onClick={() => setPublicPage('Home')}>
              <img src="/reclaim-logo.jpg" alt="RECLAIM Logo" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
              <span>RECLAIM</span>
            </button>

            <nav className="public-nav-links">
              {['Home', 'How It Works', 'Features', 'Addiction Support', 'Find Support', 'Safety & Privacy', 'Contact'].map((page) => (
                <button
                  key={page}
                  className={`public-nav-link ${publicPage === page ? 'active' : ''}`}
                  onClick={() => setPublicPage(page)}
                >
                  {page}
                </button>
              ))}
            </nav>

            <div className="public-nav-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Language Switcher */}
              <div className="lang-switcher" style={{ display: 'inline-flex', alignItems: 'center', background: '#f1f5f9', borderRadius: 8, padding: '2px 4px', gap: 2 }}>
                {LANG_OPTIONS.map((lo) => (
                  <button
                    key={lo.code}
                    onClick={() => switchLang(lo.code)}
                    title={lo.label}
                    style={{
                      border: 'none',
                      background: lang === lo.code ? '#0d9488' : 'transparent',
                      color: lang === lo.code ? '#fff' : '#475569',
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '4px 7px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {lo.flag} {lo.code.toUpperCase()}
                  </button>
                ))}
              </div>

              {user ? (
                <button className="public-btn-cta" onClick={() => setViewMode('app')}>
                  {t('enter_dashboard')} <ChevronRight size={16} />
                </button>
              ) : (
                <>
                  <button className="public-btn-login" onClick={() => { setAuthMode('login'); setViewMode('login_modal') }}>
                    {t('sign_in')}
                  </button>
                  <button className="public-btn-cta" onClick={() => { setAuthMode('register'); setViewMode('login_modal') }}>
                    {t('start_recovery')} <ChevronRight size={16} />
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* PAGE 1: Home */}
        {publicPage === 'Home' && (
          <main>
            {/* Hero section */}
            <section className="public-hero">
              <div className="public-hero-inner">
                <div>
                  <div className="hero-badge"><Sparkles size={14} /> {t('hero_badge')}</div>
                  <h1>{t('hero_title_1')} <span>{t('hero_title_2')}</span></h1>
                  <p>{t('hero_subtitle')}</p>
                  <div className="hero-cta-group">
                    <button className="hero-btn-primary" onClick={() => { setAuthMode('register'); setViewMode('login_modal') }}>
                      {t('hero_cta_start')} <ChevronRight size={17} />
                    </button>
                    <button className="hero-btn-secondary" onClick={() => setSosOpen(true)}>
                      <LifeBuoy size={17} color="#5eead4" /> {t('hero_cta_sos')}
                    </button>
                  </div>
                </div>

                {/* Hero Interactive Showcase Card */}
                <div className="hero-interactive-card">
                  <div style={{ textAlign: 'center', marginBottom: 14 }}>
                    <img
                      src="/reclaim-logo.jpg"
                      alt="RECLAIM — Your journey. Your recovery. Your life."
                      style={{ width: '100%', borderRadius: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)' }}
                    />
                  </div>
                  <div className="hero-card-header">
                    <strong>RECLAIM LIVE COMPANION</strong>
                    <span className="online-pill"><i></i> 24/7 Available</span>
                  </div>
                  <div className="hero-demo-box">
                    <small style={{ color: '#5eead4', fontSize: 11, fontWeight: 700 }}>SAMPLE CONVERSATION</small>
                    <p style={{ margin: '8px 0 0', fontSize: 13, color: '#e2f1ec', lineHeight: 1.55 }}>
                      "A craving is not an instruction; it is a 10-minute biological wave. Let's move away from the cue and breathe through it together."
                    </p>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div style={{ background: 'rgba(255,255,255,0.08)', padding: 12, borderRadius: 10, textAlign: 'center' }}>
                      <strong style={{ display: 'block', fontSize: 18, color: '#5eead4' }}>{publicStats.members_helped}+</strong>
                      <small style={{ fontSize: 11, color: '#b9d2cb' }}>Members Rebuilding</small>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.08)', padding: 12, borderRadius: 10, textAlign: 'center' }}>
                      <strong style={{ display: 'block', fontSize: 18, color: '#5eead4' }}>{publicStats.checkins_recorded}+</strong>
                      <small style={{ fontSize: 11, color: '#b9d2cb' }}>Private Check-ins</small>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Impact strip */}
            <div className="public-impact-strip">
              <div className="impact-strip-inner">
                <div className="impact-item">
                  <strong>{publicStats.members_helped}+</strong>
                  <span>Members Healing</span>
                </div>
                <div className="impact-item">
                  <strong>{publicStats.checkins_recorded}+</strong>
                  <span>Private Check-ins</span>
                </div>
                <div className="impact-item">
                  <strong>{publicStats.habit_anchors_built}+</strong>
                  <span>Healthy Habit Streaks</span>
                </div>
                <div className="impact-item">
                  <strong>100%</strong>
                  <span>Account Privacy</span>
                </div>
              </div>
            </div>

            {/* The Six Pillars Section */}
            <section className="public-section light">
              <div className="public-container">
                <div className="section-header">
                  <p className="card-label">OUR CORE FOUNDATION</p>
                  <h2>The Six Pillars of Rebuilding Life</h2>
                  <p>Recovery is not just habit tracking. It requires addressing the emotional, psychological, social, and practical foundations of your life.</p>
                </div>
                <div className="pillars-grid">
                  {PILLARS.map((p) => {
                    const Icon = p.icon
                    return (
                      <article className="pillar-card" key={p.title}>
                        <div className="pillar-icon-box"><Icon size={24} /></div>
                        <h3>{p.title}</h3>
                        <p>{p.desc}</p>
                      </article>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* FAQ Section */}
            <section className="public-section">
              <div className="public-container">
                <div className="section-header">
                  <p className="card-label">FREQUENTLY ASKED QUESTIONS</p>
                  <h2>Transparent, Honest Answers</h2>
                  <p>Everything you need to know about safety, privacy, and our recovery philosophy.</p>
                </div>
                <div className="faq-list">
                  {FAQ_ITEMS.map((item, idx) => (
                    <div key={idx} className="faq-item" onClick={() => setOpenFaq(openFaq === idx ? null : idx)}>
                      <div className="faq-question">
                        <span>{item.q}</span>
                        <ChevronDown size={18} style={{ transform: openFaq === idx ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                      </div>
                      {openFaq === idx && <div className="faq-answer">{item.a}</div>}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </main>
        )}

        {/* PAGE 2: How It Works */}
        {publicPage === 'How It Works' && (
          <main className="public-section light">
            <div className="public-container">
              <div className="section-header">
                <p className="card-label">THE RECLAIM METHOD</p>
                <h2>A Non-Judgmental 4-Phase System</h2>
                <p>Designed by evidence-based behavioral psychology, CBT, and clinical harm reduction principles.</p>
              </div>
              <div style={{ display: 'grid', gap: 24, maxWidth: 840, margin: '0 auto' }}>
                {[
                  { step: '01', title: 'Personal Assessment & Goal Discovery', desc: 'Identify the behaviors you want to change without shame. Set custom milestones based on complete abstinence, harm reduction, or craving management.' },
                  { step: '02', title: 'Daily Grounding & Emotional Check-ins', desc: 'Spend 2 minutes each day logging mood, craving intensity, sleep quality, and active triggers. The AI Companion surfaces patterns over time.' },
                  { step: '03', title: 'Immediate Craving SOS Intervention', desc: 'When an urge peaks, press I NEED HELP NOW to launch Box Breathing, 5-4-3-2-1 Sensory Grounding, the 5-Minute Urge Surfing timer, and 1-tap trusted contacts.' },
                  { step: '04', title: 'Reconstructing Your Purpose & Routines', desc: 'Fill the vacuum left by addiction with keystone daily habits, fitness, relationship repair, financial recovery, and education.' }
                ].map((item) => (
                  <div key={item.step} style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: '24px 28px', display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                    <div style={{ background: 'var(--renewal)', color: 'var(--teal)', font: '700 24px Manrope', width: 56, height: 56, borderRadius: 12, display: 'grid', placeItems: 'center', flex: 'none' }}>{item.step}</div>
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: 18, color: 'var(--navy)' }}>{item.title}</h3>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        )}

        {/* PAGE 3: Features */}
        {publicPage === 'Features' && (
          <main className="public-section light">
            <div className="public-container">
              <div className="section-header">
                <p className="card-label">FULL APPLICATION ECOSYSTEM</p>
                <h2>Engineered for Deep, Lasting Transformation</h2>
              </div>
              <div className="pillars-grid">
                {[
                  { title: 'Personal Recovery Dashboard', desc: 'Real-time consecutive recovery days, financial savings calculator, and 7-day consistency heatmap.' },
                  { title: '24/7 Context-Aware AI Companion', desc: '6 support modes including Craving Support, Recovery Coach, Journal Reflection, and Relapse Support.' },
                  { title: 'Craving SOS Intervention', desc: 'Evidence-based tools: animated Box Breathing, sensory grounding, urge surfing, and pre-composed SMS.' },
                  { title: 'Milestones & Badges Wall', desc: 'Celebrate 1 day, 72 hours, 1 week, 1 month, 90 days, and 1 year with non-punitive progress preservation.' },
                  { title: 'Private Recovery Journal', desc: 'Encrypted reflection space with 8 specialized journal templates and somatic prompts.' },
                  { title: 'Anonymous Peer Community', desc: 'Share encouragement, discuss cravings, and exchange strength in safe topic-based feeds.' },
                  { title: 'Evidence-Based Learning Centre', desc: '10 modules explaining dopamine downregulation, HALT cues, DBT TIPP skills, and relapse prevention.' },
                  { title: 'Life Rebuilding & Habit Streaks', desc: 'Track daily morning routines, health, reading, career goals, and personal recovery vision manifestos.' },
                  { title: 'Verified Professional Directory', desc: 'Direct links to local and international crisis lifelines, treatment programs, and SMART/AA meetings.' },
                ].map((f) => (
                  <div key={f.title} className="pillar-card">
                    <h3 style={{ color: 'var(--navy)' }}>{f.title}</h3>
                    <p>{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </main>
        )}

        {/* PAGE 4: Addiction Support Categories */}
        {publicPage === 'Addiction Support' && (
          <main className="public-section light">
            <div className="public-container">
              <div className="section-header">
                <p className="card-label">TAILORED RECOVERY PLANS</p>
                <h2>Every Behavior is Unique</h2>
                <p>We avoid treating every habit as the exact same medical condition. Choose your specific area for tailored support.</p>
              </div>
              <div className="categories-showcase-grid">
                {[
                  { title: 'Alcohol Addiction', desc: 'Craving tracking, trigger awareness, withdrawal safety precautions, and treatment referrals.' },
                  { title: 'Drugs & Substances', desc: 'Harm reduction, clinical safety guidance, treatment resources, and non-judgmental tracking.' },
                  { title: 'Nicotine & Cigarettes', desc: 'Coping with intense physical urges, behavioral replacement routines, and habit loops.' },
                  { title: 'Gambling & Financial Impulses', desc: 'Urge tracking, spending limits, debt recovery milestones, and avoidance of financial cues.' },
                  { title: 'Compulsive Sexual Behavior', desc: 'Private trigger management, emotional void reflection, and healthy intimacy rebuilding.' },
                  { title: 'Social Media & Screen Dependency', desc: 'Digital boundary setting, evening disconnection rituals, and presence exercises.' },
                  { title: 'Gaming Addiction', desc: 'Time boundaries, replacement hobbies, and rebuilding real-world relationships and goals.' },
                  { title: 'Other Compulsive Behaviors', desc: 'Customized behavioral goals, daily reflections, and self-compassion tools.' },
                ].map((cat) => (
                  <div key={cat.title} className="cat-card-item">
                    <strong>{cat.title}</strong>
                    <p>{cat.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 40, background: '#fff2ee', border: '1px solid #e8c1b6', borderRadius: 14, padding: 24, textAlign: 'center' }}>
                <strong style={{ color: '#984f41', fontSize: 15 }}>Medical Safety Reminder</strong>
                <p style={{ margin: '6px 0 0', color: '#7a4a3e', fontSize: 13, lineHeight: 1.6 }}>
                  Withdrawal from heavy, continuous alcohol or sedative use can cause life-threatening seizures or delirium tremens. RECLAIM does not supervise medical detox. Please consult a qualified physician or hospital before stopping high-risk substances abruptly.
                </p>
              </div>
            </div>
          </main>
        )}

        {/* PAGE 5: Find Support (Verified Directory) */}
        {publicPage === 'Find Support' && (
          <main className="public-section light">
            <div className="public-container">
              <div className="section-header">
                <p className="card-label">VERIFIED RESOURCES</p>
                <h2>Professional &amp; Community Directory</h2>
                <p>Verified crisis lines, treatment facilities, and community programs checked for safety.</p>
                <div style={{ marginTop: 14 }}>
                  <button
                    className="hero-btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: 13, fontWeight: 700 }}
                    onClick={() => setVolunteerModalOpen(true)}
                  >
                    <Plus size={16} /> {t('volunteer_btn')}
                  </button>
                </div>
              </div>
              <div style={{ display: 'grid', gap: 14 }}>
                {providers.map((p) => (
                  <article key={p.id} style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 14, padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: 16, color: 'var(--navy)' }}>{p.name}</strong>
                        {p.verified && <span style={{ background: '#dcefe9', color: '#0d9488', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6 }}>VERIFIED</span>}
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--teal)', fontWeight: 600 }}>{p.category} · {p.location}</span>
                      <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>{p.notes}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      {p.phone && <a href={`tel:${p.phone}`} className="public-btn-login" style={{ textDecoration: 'none' }}><Phone size={13} style={{ display: 'inline', marginRight: 4 }} /> {p.phone}</a>}
                      {p.website && <a href={p.website} target="_blank" rel="noreferrer" className="public-btn-cta" style={{ textDecoration: 'none' }}>Website <ArrowUpRight size={14} /></a>}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </main>
        )}

        {/* PAGE 6: Safety & Privacy */}
        {publicPage === 'Safety & Privacy' && (
          <main className="public-section light">
            <div className="public-container" style={{ maxWidth: 840 }}>
              <div className="section-header">
                <p className="card-label">OUR SOLEMN PLEDGE</p>
                <h2>Privacy, Ethics &amp; Clinical Safety</h2>
              </div>
              <div style={{ display: 'grid', gap: 20 }}>
                <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ color: 'var(--navy)', margin: '0 0 8px' }}>1. Zero Advertising, Zero Data Brokering</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                    We never sell, rent, or monetize your recovery information. There are no tracking pixels or behavioral ad trackers in RECLAIM. Your journey is yours alone.
                  </p>
                </div>
                <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ color: 'var(--navy)', margin: '0 0 8px' }}>2. AI Boundaries &amp; Clinical Escalation</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                    Our AI companion does not pretend to be a medical doctor, psychiatrist, or therapist. It cannot diagnose, prescribe, or supervise acute detoxification. When high-risk distress is identified, it immediately provides human crisis resources.
                  </p>
                </div>
                <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ color: 'var(--navy)', margin: '0 0 8px' }}>3. Data Sovereignty &amp; Total Deletion</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                    You have the unreserved right to download your entire recovery history as an open JSON file at any time, or permanently delete your account with complete database cascade.
                  </p>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* PAGE 7: Contact Form */}
        {publicPage === 'Contact' && (
          <main className="public-section light">
            <div className="public-container" style={{ maxWidth: 640 }}>
              <div className="section-header">
                <p className="card-label">GET IN TOUCH</p>
                <h2>We Are Here to Listen</h2>
                <p>Have questions, partnership inquiries, or need guidance? Reach out confidentially.</p>
              </div>
              <form
                style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 18, padding: 28, display: 'grid', gap: 14 }}
                onSubmit={async (e) => {
                  e.preventDefault()
                  setBusy(true)
                  try {
                    await api('/public/contact', { method: 'POST', body: contactForm })
                    setContactForm({ name: '', email: '', subject: '', message: '' })
                    showToast('Inquiry sent successfully. We will reply shortly.')
                  } catch (err) { setDataError(err.message) }
                  finally { setBusy(false) }
                }}
              >
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  Your Name
                  <input
                    required
                    style={{ width: '100%', height: 42, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px', marginTop: 4 }}
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  />
                </label>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  Email Address
                  <input
                    type="email"
                    required
                    style={{ width: '100%', height: 42, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px', marginTop: 4 }}
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </label>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  Subject
                  <input
                    required
                    style={{ width: '100%', height: 42, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px', marginTop: 4 }}
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  />
                </label>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  Message
                  <textarea
                    required
                    rows={4}
                    style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: 12, marginTop: 4, font: 'inherit', fontSize: 12.5 }}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  />
                </label>
                <button type="submit" className="public-btn-cta" disabled={busy} style={{ justifySelf: 'start', marginTop: 6 }}>
                  {busy ? 'Sending…' : 'Submit Confidential Message'}
                </button>
              </form>
            </div>
          </main>
        )}

        {/* Public Footer */}
        <footer className="public-footer">
          <div className="public-footer-inner">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff', font: '700 20px Manrope', marginBottom: 10 }}>
                <img src="/reclaim-logo.jpg" alt="RECLAIM Logo" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover' }} />
                <span>RECLAIM</span>
              </div>
              <p style={{ margin: '0 0 8px' }}>Your journey. Your recovery. Your life.</p>
              <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 10px', lineHeight: 1.4 }}>
                Developed by <strong>ZENITH FLOW Systems t/a Confluence Systems Pvt Ltd</strong>. We believe no individual, family, workplace or community should have to face the devastating impact of addiction alone.
              </p>
              <small>© 2026 RECLAIM Platform · ZENITH FLOW Systems. All rights reserved.</small>
            </div>
            <div>
              <h4>Pillars</h4>
              <div className="footer-links">
                <button className="footer-link-btn" onClick={() => setPublicPage('How It Works')}>Recovery Tracking</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Features')}>AI Companion</button>
                <button className="footer-link-btn" onClick={() => setSosOpen(true)}>Craving SOS</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Features')}>Rebuilding Life</button>
              </div>
            </div>
            <div>
              <h4>Ecosystem</h4>
              <div className="footer-links">
                <button className="footer-link-btn" onClick={() => setPublicPage('Find Support')}>Verified Providers</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Find Support')}>Zimbabwe Resources</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Safety & Privacy')}>Safety Policies</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Contact')}>Contact Us</button>
              </div>
            </div>
            <div>
              <h4>Crisis Assistance (Zimbabwe)</h4>
              <p style={{ fontSize: 12, color: '#a2b4bd' }}>
                If in immediate danger, call <strong>999</strong> (Police/Emergency) or <strong>994</strong> (Ambulance), or reach Friendship Bench Zimbabwe at <strong>+263 77 950 0000</strong>.
              </p>
              <button className="hero-btn-secondary" style={{ padding: '8px 14px', fontSize: 12, marginTop: 8 }} onClick={() => setSosOpen(true)}>
                <LifeBuoy size={14} /> Open 24/7 SOS
              </button>
            </div>
          </div>
          <div className="footer-bottom">
            <span>RECLAIM is a recovery-support companion developed by ZENITH FLOW Systems t/a Confluence Systems Pvt Ltd. Not an emergency medical clinic.</span>
            <span>Built with zero-compromise privacy &amp; compassion.</span>
          </div>
        </footer>

        {/* Login / Register Modal */}
        {viewMode === 'login_modal' && (
          <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setViewMode('public')}>
            <section className="onboarding-modal" style={{ maxWidth: 490, textAlign: 'center' }} role="dialog" aria-modal="true">
              <button className="modal-close" onClick={() => setViewMode('public')}><X size={18} /></button>
              <img src="/reclaim-logo.jpg" alt="RECLAIM Logo" style={{ width: 68, height: 68, borderRadius: 16, margin: '0 auto 12px', display: 'block', objectFit: 'cover', boxShadow: '0 6px 18px rgba(0,0,0,0.15)' }} />
              <h2 style={{ marginBottom: 4 }}>{authMode === 'register' ? 'Begin Your Recovery Journey' : 'Welcome Back to Yourself'}</h2>
              <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 14px' }}>Your records are kept completely private and confidential.</p>

              {/* Login method tabs */}
              <div style={{ display: 'flex', gap: 6, background: '#f1f5f9', borderRadius: 10, padding: 4, marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={() => { setAuthTab('email'); setPhoneStep('enter'); setPhoneError('') }}
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    background: authTab === 'email' ? '#fff' : 'transparent',
                    color: authTab === 'email' ? '#0f172a' : '#64748b',
                    boxShadow: authTab === 'email' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}
                >
                  📧 Email
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthTab('phone'); setPhoneStep('enter'); setPhoneError('') }}
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    background: authTab === 'phone' ? '#fff' : 'transparent',
                    color: authTab === 'phone' ? '#0f172a' : '#64748b',
                    boxShadow: authTab === 'phone' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}
                >
                  📱 WhatsApp / SMS
                </button>
              </div>

              {authTab === 'email' ? (
                <>
                  <form className="auth-form" onSubmit={submitAuth}>
                    {authMode === 'register' && (
                      <label>Your Name<input required maxLength="60" value={authForm.display_name} onChange={(e) => setAuthForm({ ...authForm, display_name: e.target.value })} placeholder="e.g. Alex (or leave blank for Anonymous)" /></label>
                    )}
                    <label>Email<input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="name@example.com" /></label>
                    <label>Password<input type="password" minLength={authMode === 'register' ? 12 : 1} required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />{authMode === 'register' && <small>At least 12 characters.</small>}</label>
                    {authError && <p className="global-error">{authError}</p>}
                    <button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : authMode === 'register' ? 'Create Account' : 'Sign In'} <ChevronRight size={17} /></button>
                  </form>
                  <button className="auth-switch" onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setAuthError('') }}>
                    {authMode === 'register' ? 'Already have an account? Sign in' : 'New to RECLAIM? Create an account'}
                  </button>
                </>
              ) : (
                <>
                  {phoneStep === 'enter' ? (
                    <form className="auth-form" onSubmit={requestPhoneOTP}>
                      {authMode === 'register' && (
                        <label>Your Name (Optional)<input maxLength="60" value={phoneForm.display_name} onChange={(e) => setPhoneForm({ ...phoneForm, display_name: e.target.value })} placeholder="e.g. Tariro (or Anonymous)" /></label>
                      )}
                      <label>
                        WhatsApp / Mobile Number
                        <input
                          type="tel"
                          required
                          value={phoneForm.phone}
                          onChange={(e) => setPhoneForm({ ...phoneForm, phone: e.target.value })}
                          placeholder="+263 77 123 4567"
                        />
                        <small>Use Zimbabwe format: +263 7X XXX XXXX</small>
                      </label>
                      {phoneError && <p className="global-error">{phoneError}</p>}
                      <button className="auth-submit" disabled={busy}>
                        {busy ? 'Sending OTP…' : 'Get Verification Code'} <ChevronRight size={17} />
                      </button>
                    </form>
                  ) : (
                    <form className="auth-form" onSubmit={verifyPhoneOTP}>
                      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 14px', marginBottom: 12, fontSize: 13, color: '#166534', textAlign: 'left' }}>
                        📲 A verification code has been sent to <strong>{phoneForm.phone}</strong>. Enter it below to sign in.
                        <br/><small style={{ color: '#16a34a', marginTop: 4, display: 'block' }}>For testing: check the server console or API response for the OTP code.</small>
                      </div>
                      <label>
                        6-Digit Verification Code
                        <input
                          type="text"
                          required
                          maxLength="6"
                          value={phoneForm.otp}
                          onChange={(e) => setPhoneForm({ ...phoneForm, otp: e.target.value.replace(/\D/g, '') })}
                          placeholder="Enter 6-digit code"
                          style={{ letterSpacing: '0.3em', textAlign: 'center', fontSize: 22, fontWeight: 700 }}
                        />
                      </label>
                      {phoneError && <p className="global-error">{phoneError}</p>}
                      <button className="auth-submit" disabled={busy}>
                        {busy ? 'Verifying…' : 'Verify & Sign In'} <ChevronRight size={17} />
                      </button>
                      <button type="button" className="auth-switch" style={{ marginTop: 8 }} onClick={() => { setPhoneStep('enter'); setPhoneError('') }}>
                        ← Use a different number
                      </button>
                    </form>
                  )}
                  <button className="auth-switch" style={{ marginTop: 6 }} onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setPhoneStep('enter'); setPhoneError('') }}>
                    {authMode === 'register' ? 'Already registered? Sign in' : 'New to RECLAIM? Register'}
                  </button>
                </>
              )}
            </section>
          </div>
        )}

        {/* Modals rendered on public site */}
        {renderSOSModal()}
        {renderVolunteerModal()}
      </div>
    )
  }

  // =========================================================================
  // VIEW 2: ADMIN PLATFORM DASHBOARD (ROLE: ADMIN)
  // =========================================================================
  if (viewMode === 'admin') {
    return (
      <div className="admin-shell">
        <header className="admin-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="brand-mark" style={{ background: '#101b2d', color: '#5eead4' }}><ShieldAlert size={20} /></span>
              <h1 style={{ margin: 0, font: '700 24px Manrope', color: '#0f172a' }}>RECLAIM Admin Portal</h1>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>Platform governance, moderation, and safety management. (Privacy-guarded: Admins cannot view private journals or raw chats).</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="admin-action-btn" onClick={() => setViewMode('app')}>← Return to User App</button>
            <button className="admin-action-btn" onClick={() => setViewMode('public')}>Public Site</button>
          </div>
        </header>

        {/* Admin Tabs */}
        <div className="admin-tabs">
          {[
            { id: 'overview', label: 'Platform Overview' },
            { id: 'reports', label: `Moderation Queue (${adminReports.filter((r) => r.status === 'pending').length})` },
            { id: 'users', label: 'User Directory' },
            { id: 'audit', label: 'Audit Logs' },
            { id: 'settings', label: 'System Settings' },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`admin-tab ${adminTab === tab.id ? 'active' : ''}`}
              onClick={() => setAdminTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {adminTab === 'overview' && adminOverview && (
          <div className="admin-grid">
            <div className="admin-kpi-row">
              <div className="admin-kpi-card">
                <small>Total Members</small>
                <strong>{adminOverview.total_users}</strong>
              </div>
              <div className="admin-kpi-card">
                <small>Check-ins Logged</small>
                <strong>{adminOverview.total_checkins}</strong>
              </div>
              <div className="admin-kpi-card">
                <small>Active Habit Anchors</small>
                <strong>{adminOverview.total_habits}</strong>
              </div>
              <div className="admin-kpi-card">
                <small>Pending Reports</small>
                <strong style={{ color: adminOverview.pending_reports > 0 ? '#dc2626' : '#16a34a' }}>
                  {adminOverview.pending_reports}
                </strong>
              </div>
            </div>

            <div className="admin-table-card">
              <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>System Health &amp; Security Overview</h3>
              <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 14px' }}>FastAPI v3.0 REST backend with SQLite foreign keys, Scrypt password hashing, and encrypted session tokens.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8 }}>
                  <small style={{ color: '#64748b' }}>Community Posts</small>
                  <strong style={{ display: 'block', fontSize: 20 }}>{adminOverview.total_posts}</strong>
                </div>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8 }}>
                  <small style={{ color: '#64748b' }}>Private Reflections Saved</small>
                  <strong style={{ display: 'block', fontSize: 20 }}>{adminOverview.total_journals}</strong>
                </div>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8 }}>
                  <small style={{ color: '#64748b' }}>Compassionate Setbacks Logged</small>
                  <strong style={{ display: 'block', fontSize: 20 }}>{adminOverview.logged_setbacks}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Moderation Queue */}
        {adminTab === 'reports' && (
          <div className="admin-table-card">
            <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Community Reports Moderation Queue</h3>
            {adminReports.length ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Report ID</th>
                    <th>Post Content</th>
                    <th>Reported Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminReports.map((r) => (
                    <tr key={r.id}>
                      <td>#{r.id}</td>
                      <td style={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.post_body}</td>
                      <td style={{ color: '#b91c1c' }}>{r.reason}</td>
                      <td><span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 11, background: r.status === 'pending' ? '#fee2e2' : '#dcfce7', color: r.status === 'pending' ? '#991b1b' : '#166534' }}>{r.status}</span></td>
                      <td>
                        <button className="admin-action-btn success" onClick={async () => {
                          try {
                            await api(`/admin/reports/${r.id}/resolve`, { method: 'POST' })
                            setAdminReports((list) => list.map((item) => item.id === r.id ? { ...item, status: 'resolved' } : item))
                            showToast('Report marked as resolved.')
                          } catch (err) { setDataError(err.message) }
                        }}>Dismiss</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">No open community reports. All posts comply with safety guidelines.</div>
            )}
          </div>
        )}

        {/* Tab 3: User Management */}
        {adminTab === 'users' && (
          <div className="admin-table-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Registered Member Accounts</h3>
              <input
                placeholder="Search by email or name…"
                value={adminUserSearch}
                onChange={(e) => {
                  setAdminUserSearch(e.target.value)
                  api(`/admin/users?search=${encodeURIComponent(e.target.value)}`).then(setAdminUsers).catch(() => {})
                }}
                style={{ height: 36, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 12 }}
              />
            </div>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Display Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {adminUsers.map((u) => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td><strong>{u.display_name}</strong></td>
                    <td>{u.email}</td>
                    <td><span style={{ fontSize: 11, fontWeight: 700, padding: '2px 6px', background: u.role === 'admin' ? '#e0f2fe' : '#f1f5f9', color: u.role === 'admin' ? '#0369a1' : '#475569', borderRadius: 4 }}>{u.role}</span></td>
                    <td><span style={{ fontSize: 11, fontWeight: 700, color: u.status === 'active' ? '#16a34a' : '#dc2626' }}>{u.status}</span></td>
                    <td>
                      <button
                        className={`admin-action-btn ${u.status === 'active' ? 'danger' : 'success'}`}
                        onClick={async () => {
                          try {
                            const res = await api(`/admin/users/${u.id}/status`, { method: 'POST' })
                            setAdminUsers((list) => list.map((item) => item.id === u.id ? { ...item, status: res.status } : item))
                            showToast(`Account status updated to ${res.status}.`)
                          } catch (err) { setDataError(err.message) }
                        }}
                      >
                        {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Audit Logs */}
        {adminTab === 'audit' && (
          <div className="admin-table-card">
            <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Administrative Audit Trail</h3>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Admin</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {adminAuditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                    <td>{log.admin_email}</td>
                    <td><strong>{log.action}</strong></td>
                    <td>{log.target}</td>
                    <td>{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Settings */}
        {adminTab === 'settings' && (
          <div className="admin-table-card">
            <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Platform Configuration &amp; Feature Flags</h3>
            <div style={{ display: 'grid', gap: 14 }}>
              {Object.entries(adminSettings).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#f8fafc', borderRadius: 8 }}>
                  <div>
                    <strong style={{ fontSize: 13, color: '#1e293b' }}>{k}</strong>
                    <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Current value: {v}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: v === 'true' ? '#16a34a' : '#64748b' }}>
                    {v === 'true' ? 'Enabled ✓' : 'Disabled'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // =========================================================================
  // VIEW 3: AUTHENTICATED USER RECOVERY COMPANION APP
  // =========================================================================
  if (!user) {
    return (
      <div className="auth-loading" aria-label="Loading RECLAIM">
        <img src="/reclaim-logo.jpg" alt="RECLAIM" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }} />
      </div>
    )
  }

  return (
    <div className="app-shell">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <button className="brand" aria-label="Reclaim home" onClick={() => setActiveNav('Home')}>
          <img src="/reclaim-logo.jpg" alt="RECLAIM" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover' }} />
          <span>RECLAIM</span>
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activeNav === label ? 'active' : ''} ${label === 'SOS' ? 'sos-nav' : ''}`}
              onClick={() => label === 'SOS' ? setSosOpen(true) : setActiveNav(label)}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{t('nav_' + label.toLowerCase().replace(/ /g, '')) || label}</span>
              {label === 'SOS' && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user?.role === 'admin' && (
            <button className="nav-item" style={{ color: '#0369a1', background: '#f0f9ff', marginBottom: 6 }} onClick={() => setViewMode('admin')}>
              <ShieldAlert size={18} />
              <span>Admin Portal</span>
            </button>
          )}
          <button className="nav-item" onClick={() => setViewMode('public')}>
            <Globe size={18} />
            <span>Public Site</span>
          </button>
          <button className="nav-item" onClick={() => setOnboardingOpen(true)}>
            <Settings size={18} />
            <span>Recovery Plan</span>
          </button>
          <div className="profile">
            <div className="avatar">{user?.display_name ? user.display_name.slice(0, 2).toUpperCase() : 'RC'}</div>
            <div className="profile-copy">
              <strong>{user?.display_name || 'Member'}</strong>
              <span>{user?.email || ''}</span>
            </div>
            <button className="profile-menu" aria-label="Sign out" title="Sign out" onClick={async () => { try { await api('/auth/logout', { method: 'POST' }); setUser(null); setViewMode('public') } catch (e) { setDataError(e.message) } }}>
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">{currentDateLabel()}</p>
            <h1>{activeNav === 'Home' ? `Welcome, ${(user?.display_name || 'Friend').split(' ')[0]}` : activeNav}</h1>
          </div>
          <div className="top-actions">
            {/* Language Switcher in App Topbar */}
            <div className="lang-switcher" style={{ display: 'inline-flex', alignItems: 'center', background: '#f1f5f9', borderRadius: 8, padding: '2px 4px', gap: 2 }}>
              {LANG_OPTIONS.map((lo) => (
                <button
                  key={lo.code}
                  onClick={() => switchLang(lo.code)}
                  title={lo.label}
                  style={{
                    border: 'none',
                    background: lang === lo.code ? '#0d9488' : 'transparent',
                    color: lang === lo.code ? '#fff' : '#475569',
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '4px 7px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {lo.flag} {lo.code.toUpperCase()}
                </button>
              ))}
            </div>

            {user?.role === 'admin' && (
              <button className="icon-button" aria-label="Admin Portal" title="Open Admin Portal" onClick={() => setViewMode('admin')}>
                <ShieldAlert size={18} color="#0369a1" />
              </button>
            )}
            <button className="icon-button" aria-label="Public Site" title="View Public Landing Page" onClick={() => setViewMode('public')}>
              <Globe size={19} />
            </button>
            <button className="icon-button" aria-label="SOS Craving Emergency" title="Emergency Craving SOS" onClick={() => setSosOpen(true)}>
              <LifeBuoy size={20} color="#c85a49" />
            </button>
            <button className="avatar-button" aria-label="Sign out" title="Sign out" onClick={async () => {
              try { await api('/auth/logout', { method: 'POST' }); setUser(null); setViewMode('public') }
              catch (e) { setDataError(e.message) }
            }}>{user?.display_name ? user.display_name.slice(0, 2).toUpperCase() : 'RC'}</button>
          </div>
        </header>

        {dataError && (
          <div className="global-error" role="alert">
            <span>{dataError}</span>
            <button aria-label="Dismiss error" onClick={() => setDataError('')}><X size={16} /></button>
          </div>
        )}

        {/* 1. HOME DASHBOARD */}
        {activeNav === 'Home' && (
          <section className="dashboard-grid">
            <div className="left-column">
              <article className="recovery-card">
                <div className="recovery-card-top">
                  <div>
                    <div className="card-kicker"><Flame size={15} fill="currentColor" /> YOUR RECOVERY JOURNEY</div>
                    <div className="day-count">
                      <strong>{recoveryDays ?? '—'}</strong>
                      <span>{recoveryDays === null ? 'date not set' : recoveryDays === 1 ? 'day in freedom' : 'days in freedom'}</span>
                    </div>
                  </div>
                  <div className="progress-ring">
                    <div>
                      <strong>{recoveryDays ?? '0'}</strong>
                      <span>days</span>
                    </div>
                  </div>
                </div>
                <div className="recovery-card-bottom">
                  <div className="streak">
                    <span className="streak-icon"><Flame size={16} fill="currentColor" /></span>
                    <div>
                      <strong>Check-ins Recorded</strong>
                      <span>{checkins.length} saved</span>
                    </div>
                  </div>
                  <div className="streak-divider" />
                  <div className="streak">
                    <span className="calendar-icon"><Target size={17} /></span>
                    <div>
                      <strong>Active Recovery Goal</strong>
                      <span>{profile.recovery_goal || 'Take your time, one step at a time'}</span>
                    </div>
                  </div>
                </div>
              </article>

              {/* Financial & Time Savings Banner */}
              {(profile.daily_cost > 0 || profile.daily_hours > 0) && (
                <article className="savings-banner-card">
                  <div className="savings-group">
                    {profile.daily_cost > 0 && (
                      <div className="savings-item">
                        <small>Money Reclaimed</small>
                        <strong>{profile.currency}{moneySaved}</strong>
                      </div>
                    )}
                    {profile.daily_hours > 0 && (
                      <div className="savings-item">
                        <small>Life Hours Reclaimed</small>
                        <strong>{hoursReclaimed} hrs</strong>
                      </div>
                    )}
                  </div>
                  <button className="savings-edit-btn" onClick={() => setOnboardingOpen(true)}>
                    Adjust details <ChevronRight size={14} />
                  </button>
                </article>
              )}

              {/* Daily Emotional Check-in */}
              <article className="checkin-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">DAILY EMOTIONAL CHECK-IN</p>
                    <h2>How are you feeling right now?</h2>
                  </div>
                  <span className="time-pill">2 min</span>
                </div>
                <div className="checkin-options">
                  {[
                    ['😔', 'Very Low'], ['😣', 'Low'], ['😐', 'Neutral'], ['🙂', 'Good'], ['😊', 'Very Good']
                  ].map(([emoji, label]) => (
                    <button key={label} className={selectedMood === label ? 'selected' : ''} onClick={() => setSelectedMood(label)}>
                      <span>{emoji}</span>
                      <small>{label}</small>
                    </button>
                  ))}
                </div>
                <div className="checkin-detail">
                  <label>
                    Craving Intensity <strong>{craving}/10</strong>
                    <input type="range" min="0" max="10" value={craving} onChange={(e) => setCraving(Number(e.target.value))} />
                  </label>
                  <label>
                    Stress Level <strong>{stress}/10</strong>
                    <input type="range" min="0" max="10" value={stress} onChange={(e) => setStress(Number(e.target.value))} />
                  </label>
                  <label>
                    Sleep Quality <strong>{sleep}/10</strong>
                    <input type="range" min="0" max="10" value={sleep} onChange={(e) => setSleep(Number(e.target.value))} />
                  </label>
                  <div className="checkin-triggers-box">
                    <span>What cues or triggers were present today?</span>
                    <div className="trigger-chips">
                      {['Stress', 'Fatigue', 'Loneliness', 'Work tension', 'Social setting', 'Boredom', 'Celebration', 'None'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          className={`trigger-chip ${checkinTriggers.includes(t) ? 'active' : ''}`}
                          onClick={() => setCheckinTriggers((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={checkinNote}
                    onChange={(e) => setCheckinNote(e.target.value)}
                    maxLength="2000"
                    placeholder="Private reflection: What helped? What felt hard? (optional)"
                  />
                </div>
                <button className="checkin-button" disabled={busy || !selectedMood || Boolean(todayCheckin)} onClick={saveCheckin}>
                  {todayCheckin ? <><Check size={17} /> Today’s check-in saved privately</> : busy ? 'Saving check-in…' : <>Save check-in <ChevronRight size={17} /></>}
                </button>
              </article>

              {/* Milestones Card */}
              <article className="milestones-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">RECOVERY MILESTONES</p>
                    <h2>Next Achievement</h2>
                  </div>
                  <button className="text-button" onClick={() => setActiveNav('My Progress')}>View all badges <ChevronRight size={15} /></button>
                </div>
                <div className="milestone-list">
                  <div className="milestone-row">
                    <span className="milestone-icon sage"><Award size={18} /></span>
                    <div>
                      <strong>{nextMilestone ? `${nextMilestone.days}-Day Milestone: ${nextMilestone.label}` : 'Continuous Journey'}</strong>
                      <small>{daysToNextMilestone !== null ? `${daysToNextMilestone} days to reach this milestone` : 'Set a recovery start date in your plan'}</small>
                    </div>
                    <div className="mini-progress">
                      <span style={{ width: `${recoveryDays === null || !nextMilestone ? 0 : Math.min(100, (recoveryDays / nextMilestone.days) * 100)}%` }} />
                    </div>
                  </div>
                </div>
              </article>
            </div>

            <div className="right-column">
              {/* AI Companion Quick Card */}
              <article className="companion-card">
                <div className="companion-top">
                  <div className="ai-orb"><span /><Heart size={18} fill="currentColor" /></div>
                  <div>
                    <p>AI RECOVERY COMPANION</p>
                    <h2>Available 24/7</h2>
                  </div>
                  <span className="online-pill"><i></i> Active</span>
                </div>
                <p className="companion-message">{getMotivationalMessage()}</p>
                <div className="prompt-list">
                  <button onClick={() => { setAiMode('craving'); setActiveNav('AI Companion'); sendAIMessage('I am having a strong craving right now. Can you guide me through it?') }}>
                    <Wind size={16} /> I feel a craving <ChevronRight size={15} />
                  </button>
                  <button onClick={() => { setAiMode('daily'); setActiveNav('AI Companion'); sendAIMessage('I had a stressful day and just need someone safe to talk to.') }}>
                    <MessageCircle size={16} /> Talk about today <ChevronRight size={15} />
                  </button>
                </div>
              </article>

              {/* Instant Emergency Craving SOS button */}
              <button className="sos-card" onClick={() => setSosOpen(true)}>
                <span className="sos-icon"><LifeBuoy size={22} /></span>
                <span>
                  <strong>I NEED HELP NOW</strong>
                  <small>Guided breathing, urge surfing &amp; trusted contacts</small>
                </span>
                <ChevronRight size={20} />
              </button>

              {/* Weekly Consistency Card */}
              <article className="today-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">CONSISTENCY</p>
                    <h2>This Week</h2>
                  </div>
                  <button className="text-button" onClick={() => setActiveNav('My Progress')}>Details <ChevronRight size={14} /></button>
                </div>
                <div className="week-row">
                  {Array.from({ length: 7 }, (_, idx) => {
                    const d = new Date()
                    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + idx)
                    const checked = checkins.some((c) => new Date(c.created_at).toDateString() === d.toDateString())
                    const isToday = d.toDateString() === new Date().toDateString()
                    return (
                      <div key={d.toISOString()} className={checked ? 'done' : isToday ? 'today' : ''}>
                        <span>{checked ? <Check size={13} /> : isToday ? '•' : ''}</span>
                        <small>{d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 1)}</small>
                      </div>
                    )
                  })}
                </div>
                <div className="week-stats">
                  <div>
                    <strong>{checkins.length}</strong>
                    <span>total check-ins</span>
                  </div>
                  <div>
                    <strong>{goals.filter((g) => g.completed).length}</strong>
                    <span>goals met</span>
                  </div>
                  <div>
                    <strong>{journals.length}</strong>
                    <span>reflections</span>
                  </div>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* 2. AI COMPANION VIEW */}
        {activeNav === 'AI Companion' && (
          <section className="feature-page">
            <div className="chat-layout">
              <div className="chat-card">
                <div className="chat-heading">
                  <div className="ai-orb"><Heart size={18} fill="currentColor" /></div>
                  <div>
                    <p className="card-label">RECLAIM RECOVERY COMPANION</p>
                    <h2>Support at Your Pace</h2>
                  </div>
                  <span className="online-pill"><i></i> 24/7 Private</span>
                </div>

                <div className="mode-pill-bar">
                  {AI_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      className={`mode-pill ${aiMode === mode.id ? 'active' : ''}`}
                      onClick={() => setAiMode(mode.id)}
                    >
                      {mode.icon} {mode.label}
                    </button>
                  ))}
                </div>

                <div className="chat-thread">
                  {aiMessages.length === 0 ? (
                    <div className="ai-unavailable">
                      <Sparkles size={32} />
                      <h3>Welcome, {user.display_name.split(' ')[0]}</h3>
                      <p>I am your non-judgmental recovery companion. Whether you’re dealing with a craving, need to vent about a hard day, or want structured goal guidance, I’m right here.</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 14 }}>
                        <button onClick={() => sendAIMessage("I'm feeling an intense urge right now and need support.")}>🌊 I have a craving</button>
                        <button onClick={() => sendAIMessage("How can I handle triggers when I am stressed?")}>💡 Dealing with stress</button>
                        <button onClick={() => sendAIMessage("Can you give me a thought-provoking recovery journal prompt?")}>📖 Journal prompt</button>
                      </div>
                    </div>
                  ) : (
                    aiMessages.map((msg, i) => (
                      <div key={msg.id || i} className={`chat-bubble ${msg.role === 'assistant' ? 'ai' : 'user'}`}>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                        <small>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                      </div>
                    ))
                  )}
                  {aiThinking && (
                    <div className="chat-bubble ai" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <RefreshCw size={14} className="animate-spin" /> Formulating compassionate guidance…
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                <form className="chat-form" onSubmit={(e) => { e.preventDefault(); sendAIMessage() }}>
                  <input
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={`Ask anything in ${AI_MODES.find((m) => m.id === aiMode)?.label || 'Companion'} mode…`}
                  />
                  <button type="submit" disabled={!aiInput.trim() || aiThinking}>
                    <Send size={18} />
                  </button>
                </form>
              </div>

              <aside className="chat-sidebar-card">
                <h3>Companion Modes</h3>
                <p>Switch modes to tailor responses to what you need right now:</p>
                <div style={{ display: 'grid', gap: 6 }}>
                  {AI_MODES.map((m) => (
                    <button
                      key={m.id}
                      className={`ai-mode-button ${aiMode === m.id ? 'active' : ''}`}
                      onClick={() => setAiMode(m.id)}
                    >
                      <strong>{m.icon} {m.label}</strong>
                      <small>{m.desc}</small>
                    </button>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, display: 'grid', gap: 8 }}>
                  <button className="mode-sos" onClick={() => setSosOpen(true)}>
                    <LifeBuoy size={16} /> Open Immediate SOS
                  </button>
                  <button className="clear-chat-btn" onClick={clearChatHistory}>
                    Clear conversation history
                  </button>
                </div>
              </aside>
            </div>
          </section>
        )}

        {/* 3. MY PROGRESS VIEW */}
        {activeNav === 'My Progress' && (
          <section className="feature-page">
            <div className="progress-layout">
              <article className="progress-hero">
                <div>
                  <p className="card-label">YOUR RECOVERY JOURNEY</p>
                  <h2>{recoveryDays === null ? 'Progress is Personal' : `${recoveryDays} ${recoveryDays === 1 ? 'Day' : 'Days'} in Freedom`}</h2>
                  <p>{profile.why_reclaim || 'Every single day without acting on an urge rewires neural pathways, repairs self-trust, and builds a sustainable future.'}</p>
                </div>
              </article>

              <div className="progress-stats-row">
                <div className="metric-box">
                  <small>Total Days</small>
                  <strong>{recoveryDays ?? '—'}</strong>
                  <span>{recoveryDays !== null ? 'consecutive' : 'set date in plan'}</span>
                </div>
                <div className="metric-box">
                  <small>Money Reclaimed</small>
                  <strong>{profile.currency}{moneySaved}</strong>
                  <span>saved from habit</span>
                </div>
                <div className="metric-box">
                  <small>Hours Reclaimed</small>
                  <strong>{hoursReclaimed}h</strong>
                  <span>returned to your life</span>
                </div>
                <div className="metric-box">
                  <small>Check-ins</small>
                  <strong>{dashboardAnalytics ? dashboardAnalytics.checkin_trend.length : checkins.length}</strong>
                  <span>reflections saved</span>
                </div>
              </div>

              {/* Comprehensive Analytics Strip if Available */}
              {dashboardAnalytics && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, margin: '14px 0' }}>
                  <div className="metric-box" style={{ background: '#f8fafc' }}>
                    <small>Goals Progress</small>
                    <strong>{dashboardAnalytics.goals.completed} / {dashboardAnalytics.goals.total}</strong>
                    <span>goals completed</span>
                  </div>
                  <div className="metric-box" style={{ background: '#f8fafc' }}>
                    <small>Craving Events</small>
                    <strong>{dashboardAnalytics.craving_summary.total}</strong>
                    <span>avg {dashboardAnalytics.craving_summary.avg_intensity}/10</span>
                  </div>
                  <div className="metric-box" style={{ background: '#f8fafc' }}>
                    <small>Active Plans</small>
                    <strong>{dashboardAnalytics.recovery_plans.length}</strong>
                    <span>structured plans</span>
                  </div>
                </div>
              )}

              {/* Badges showcase */}
              <article className="badges-panel">
                <div className="card-heading">
                  <div>
                    <p className="card-label">ACHIEVEMENTS</p>
                    <h2>Milestone Badges Wall</h2>
                  </div>
                  <span className="time-pill">
                    {MILESTONES.filter((m) => recoveryDays !== null && recoveryDays >= m.days).length} / {MILESTONES.length} Unlocked
                  </span>
                </div>
                <div className="badges-grid">
                  {MILESTONES.map((m) => {
                    const isUnlocked = recoveryDays !== null && recoveryDays >= m.days
                    return (
                      <div key={m.days} className={`badge-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
                        <div className="badge-icon">{m.icon}</div>
                        <strong>{m.label}</strong>
                        <small>{isUnlocked ? 'Unlocked' : `${m.days} days required`}</small>
                      </div>
                    )
                  })}
                </div>
              </article>

              {/* Compassionate Setback Section */}
              <article className="setback-panel">
                <div className="setback-copy">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <ShieldCheck size={20} color="#9c5c37" />
                    <p className="card-label" style={{ color: '#9c5c37', margin: 0 }}>COMPASSIONATE RESET</p>
                  </div>
                  <h3>Had a setback or slip?</h3>
                  <p>A setback does NOT erase the days, courage, or wisdom you have gained. In recovery, a lapse is just data pointing to an unaddressed emotional cue or vulnerability. Treat yourself with compassion and log it safely.</p>
                  {setbacks.length > 0 && (
                    <div className="setback-history-box">
                      <strong style={{ fontSize: 12, color: '#6b4c37' }}>Past Learnings &amp; Safeguards ({setbacks.length}):</strong>
                      {setbacks.slice(0, 3).map((sb) => (
                        <div key={sb.id} className="setback-entry">
                          <strong>{sb.occurred_at || 'Past date'} · Trigger: {sb.trigger}</strong>
                          <p><strong>Lesson:</strong> {sb.learning}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button className="setback-btn" onClick={() => setSetbackModalOpen(true)}>
                  Record setback with care
                </button>
              </article>

              {/* Recent Check-ins History */}
              <article className="checkin-card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-heading">
                  <div>
                    <p className="card-label">CHECK-IN HISTORY</p>
                    <h2>Recent Reflections</h2>
                  </div>
                </div>
                {checkins.length ? (
                  <div className="checkin-history">
                    {checkins.slice(0, 8).map((item) => (
                      <div key={item.id}>
                        <span>{item.mood} (Craving: {item.craving}/10, Stress: {item.stress}/10)</span>
                        <small>{new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                        <button aria-label="Delete check-in" onClick={async () => {
                          try {
                            await api(`/checkins/${item.id}`, { method: 'DELETE' })
                            setCheckins((prev) => prev.filter((x) => x.id !== item.id))
                          } catch (e) { setDataError(e.message) }
                        }}><X size={14} /></button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">No check-ins logged yet. Daily check-ins will track your emotional trends here.</div>
                )}
              </article>
            </div>
          </section>
        )}

        {/* 4. ANONYMOUS COMMUNITY VIEW */}
        {activeNav === 'Community' && (
          <section className="feature-page">
            <div className="community-layout">
              <div style={{ background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)', borderRadius: 14, padding: '14px 18px', marginBottom: 18, color: '#e2f8f4' }}>
                <strong style={{ color: '#5eead4', fontSize: 14 }}>🛡️ 100% Anonymous Community</strong>
                <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.6, color: '#cbd5e1' }}>
                  Every person here shares the same path. <strong style={{ color: '#fff' }}>All posts and replies are completely anonymous</strong> — your name is never shown. Share your recovery journey, testify to your wins, encourage others in their struggles, and receive kindness in return. This is a safe space: not for judgment, only for growth.
                </p>
              </div>

              <form className="community-compose" onSubmit={publishCommunityPost}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label htmlFor="community-post" style={{ fontWeight: 700, fontSize: 13 }}>📖 {t('share_testimony')}</label>
                  <select
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value)}
                    style={{ fontSize: 11, padding: '4px 8px', borderRadius: 8, border: '1px solid var(--line)' }}
                  >
                    <option value="Recovery Journey &amp; Testimony">Recovery Journey &amp; Testimony</option>
                    <option value="Milestones &amp; Wins">Milestones &amp; Wins 🏆</option>
                    <option value="Overcoming Cravings &amp; Struggles">Overcoming Cravings &amp; Struggles 💪</option>
                    <option value="Mutual Support &amp; Advice">Mutual Support &amp; Advice 🤝</option>
                    <option value="Hope &amp; Inspiration">Hope &amp; Inspiration ✨</option>
                  </select>
                </div>
                <textarea
                  id="community-post"
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  maxLength="3000"
                  rows={5}
                  placeholder="Share your recovery journey, a testimony of change, a small victory, words of encouragement for someone having a tough day, or simply how you are feeling today…"
                />
                <div>
                  <small>{newPost.length}/3000 · 🔒 Posting as Anonymous — your identity is fully protected</small>
                  <button className="new-post" disabled={busy || !newPost.trim()}>
                    <Plus size={16} /> Post Anonymously
                  </button>
                </div>
              </form>

              <div className="community-filter-bar">
                {['All', 'Recovery Journey & Testimony', 'Milestones & Wins', 'Overcoming Cravings & Struggles', 'Mutual Support & Advice', 'Hope & Inspiration'].map((filter) => (
                  <button
                    key={filter}
                    className={`filter-chip ${communityFilter === filter ? 'active' : ''}`}
                    onClick={() => setCommunityFilter(filter)}
                  >
                    {filter === 'All' ? 'All' : filter === 'Recovery Journey & Testimony' ? '📖 Journeys' : filter === 'Milestones & Wins' ? '🏆 Wins' : filter === 'Overcoming Cravings & Struggles' ? '💪 Struggles' : filter === 'Mutual Support & Advice' ? '🤝 Support' : '✨ Hope'}
                  </button>
                ))}
              </div>

              {posts
                .filter((p) => communityFilter === 'All' || (p.category || 'Recovery Journey & Testimony') === communityFilter)
                .map((post) => {
                  const isLong = post.body && post.body.length > 350
                  const isExpanded = expandedPostId === post.id
                  return (
                  <article className="community-post-card" key={post.id}>
                    <div className="post-header">
                      <div className="post-author-box">
                        <div className="post-avatar-circle">AP</div>
                        <div>
                          <strong style={{ fontSize: 13, color: 'var(--ink)' }}>Anonymous Peer</strong>
                          <span style={{ fontSize: 10.5, color: 'var(--muted)', display: 'block' }}>{new Date(post.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                      <span className="post-tag">{post.category || 'Recovery Journey & Testimony'}</span>
                    </div>

                    <p className="post-body-text" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                      {isLong && !isExpanded ? post.body.slice(0, 350) + '…' : post.body}
                    </p>
                    {isLong && (
                      <button
                        onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--teal)', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', padding: '2px 0 8px' }}
                      >
                        {isExpanded ? '▲ Show less' : '▼ Read full testimony'}
                      </button>
                    )}

                    <div className="post-footer-bar">
                      <div className="post-interactions">
                        <button
                          className={`like-btn ${post.user_liked ? 'liked' : ''}`}
                          onClick={() => toggleLikePost(post.id)}
                        >
                          <Heart size={14} fill={post.user_liked ? 'currentColor' : 'none'} />
                          <span>{post.likes_count || 0} Strength</span>
                        </button>
                        <button
                          className="comment-toggle-btn"
                          onClick={() => openComments(post.id)}
                        >
                          <MessageSquare size={14} />
                          <span>{post.comments_count || (postCommentsMap[post.id] || []).length || 0} Replies</span>
                        </button>
                      </div>
                      <button
                        style={{ border: 0, background: 'none', color: '#9aa49e', fontSize: 11, cursor: 'pointer' }}
                        onClick={() => setReportingPost(post.id)}
                      >
                        Report
                      </button>
                    </div>

                    {openCommentsPostId === post.id && (
                      <div className="comments-drawer">
                        {(postCommentsMap[post.id] || []).map((c) => (
                          <div key={c.id} className="comment-item">
                            <strong>{c.anonymous_name || 'Fellow peer'}</strong>
                            <p>{c.body}</p>
                          </div>
                        ))}
                        <div className="comment-compose">
                          <input
                            placeholder="Send words of encouragement…"
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') submitComment(post.id) }}
                          />
                          <button onClick={() => submitComment(post.id)}>Send</button>
                        </div>
                      </div>
                    )}

                    {reportingPost === post.id && (
                      <form className="report-form" onSubmit={async (e) => {
                        e.preventDefault()
                        const reason = new FormData(e.currentTarget).get('reason')
                        try {
                          await api(`/community/posts/${post.id}/report`, { method: 'POST', body: { reason } })
                          setReportingPost(null)
                          showToast('Report submitted for safety review.')
                        } catch (err) { setDataError(err.message) }
                      }}>
                        <label>Why are you reporting this post?<input name="reason" minLength="3" maxLength="400" required placeholder="Describe concern" /></label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button type="submit">Submit report</button>
                          <button type="button" onClick={() => setReportingPost(null)}>Cancel</button>
                        </div>
                      </form>
                    )}
                  </article>
                  )
                })}
            </div>
          </section>
        )}

        {/* 5. LEARNING CURRICULUM VIEW */}
        {activeNav === 'Learning' && (
          <section className="feature-page">
            <div className="learning-layout">
              <div className="learning-header-box">
                <p className="card-label">EVIDENCE-BASED RECOVERY CURRICULUM</p>
                <h2>Understanding the Science &amp; Psychology of Healing</h2>
                <p>Curated guides drawn from cognitive behavioral therapy, dialectical behavior skills, and neuroscience.</p>
                <div style={{ display: 'flex', gap: 12, marginTop: 14, alignItems: 'center' }}>
                  <label style={{ margin: 0, flex: 1, maxWidth: 360, background: '#fff', border: '1px solid #d5e3d2', borderRadius: 8, padding: '0 12px', height: 38, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <BookOpen size={16} color="var(--sage)" />
                    <input
                      style={{ border: 0, outline: 'none', width: '100%', fontSize: 12 }}
                      placeholder="Search learning topics or skills…"
                      value={learningSearch}
                      onChange={(e) => setLearningSearch(e.target.value)}
                    />
                  </label>
                  <span className="time-pill">
                    {learningCompleted.length} of {LEARNING_MODULES.length} Completed
                  </span>
                </div>
              </div>

              <div className="guide-grid" style={{ gridColumn: '1 / -1' }}>
                {LEARNING_MODULES
                  .filter((m) => `${m.title} ${m.category} ${m.summary}`.toLowerCase().includes(learningSearch.toLowerCase()))
                  .map((guide) => {
                    const isDone = learningCompleted.includes(guide.id)
                    return (
                      <article className="guide-card-full" key={guide.id}>
                        <div>
                          <div className="guide-card-top">
                            <span className="guide-category-tag">{guide.category}</span>
                            {isDone && <span className="guide-completed-badge"><Check size={13} /> Completed</span>}
                          </div>
                          <h3>{guide.title}</h3>
                          <p>{guide.summary}</p>
                        </div>
                        <div className="guide-card-footer">
                          <button
                            style={{ border: 0, background: 'none', color: 'var(--muted)', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                            onClick={() => toggleLessonComplete(guide.id)}
                          >
                            <Check size={14} color={isDone ? '#3fa863' : '#a4b1aa'} />
                            <span>{isDone ? 'Mark uncompleted' : 'Mark complete'}</span>
                          </button>
                          <button className="guide-read-btn" onClick={() => setActiveLesson(guide)}>
                            Read guide <ChevronRight size={14} />
                          </button>
                        </div>
                      </article>
                    )
                  })}
              </div>
            </div>

            {/* Read lesson modal */}
            {activeLesson && (
              <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setActiveLesson(null)}>
                <article className="lesson-detailed-modal" role="dialog" aria-modal="true">
                  <button className="modal-close" onClick={() => setActiveLesson(null)}><X size={18} /></button>
                  <span className="guide-category-tag">{activeLesson.category}</span>
                  <h2>{activeLesson.title}</h2>
                  <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5 }}>{activeLesson.summary}</p>

                  <div className="lesson-body-section">
                    <p style={{ whiteSpace: 'pre-line' }}>{activeLesson.body}</p>
                  </div>

                  <div className="lesson-action-points">
                    <h4>Actionable Steps for Today:</h4>
                    <ol>
                      {activeLesson.actions.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="lesson-footer-actions">
                    <button
                      className="text-button"
                      onClick={() => toggleLessonComplete(activeLesson.id)}
                    >
                      <Check size={15} />
                      {learningCompleted.includes(activeLesson.id) ? 'Completed ✓' : 'Mark as completed'}
                    </button>
                    <button
                      className="guide-read-btn"
                      onClick={() => {
                        setActiveLesson(null)
                        setAiMode('learning')
                        setActiveNav('AI Companion')
                        sendAIMessage(`I just read the guide "${activeLesson.title}". Can you help me apply this to my recovery?`)
                      }}
                    >
                      Discuss with AI Companion <ChevronRight size={14} />
                    </button>
                  </div>
                </article>
              </div>
            )}
          </section>
        )}

        {/* 6. REBUILDING MY LIFE VIEW */}
        {activeNav === 'My Life' && (
          <section className="feature-page">
            <div className="life-grid">
              <div className="life-banner">
                <p className="card-label">REBUILDING PURPOSE &amp; ROUTINES</p>
                <h2>Recovery is Having Something Meaningful to Return To</h2>
                <p>Sobriety is not simply an absence of an addictive habit—it is the deliberate construction of daily rituals, fitness, relationships, skills, and personal vision.</p>
              </div>

              {/* Daily Habit Anchors */}
              <article className="habits-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">DAILY RITUALS</p>
                    <h2>Habit Anchors &amp; Streaks</h2>
                  </div>
                </div>

                <form className="habit-form" onSubmit={addHabit}>
                  <input
                    placeholder="New habit (e.g. 20 min walk, reading, 10 min breathwork)…"
                    value={newHabit.title}
                    onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                  />
                  <select
                    value={newHabit.category}
                    onChange={(e) => setNewHabit({ ...newHabit, category: e.target.value })}
                  >
                    <option value="Routines">Routines</option>
                    <option value="Health & Fitness">Health &amp; Fitness</option>
                    <option value="Mind & Spirit">Mind &amp; Spirit</option>
                    <option value="Career & Skills">Career &amp; Skills</option>
                    <option value="Relationships">Relationships</option>
                  </select>
                  <button type="submit"><Plus size={16} /> Add</button>
                </form>

                <div>
                  {habits.map((habit) => (
                    <div key={habit.id} className={`habit-row ${habit.completed_today ? 'completed' : ''}`}>
                      <button className="habit-check-btn" onClick={() => toggleHabit(habit.id)}>
                        {habit.completed_today && <Check size={15} />}
                      </button>
                      <div>
                        <strong style={{ fontSize: 13, textDecoration: habit.completed_today ? 'line-through' : 'none', color: habit.completed_today ? 'var(--muted)' : 'var(--ink)' }}>
                          {habit.title}
                        </strong>
                        <small style={{ color: 'var(--muted)', fontSize: 10.5, display: 'block' }}>{habit.category}</small>
                      </div>
                      <span className="habit-streak">
                        <Flame size={12} fill="currentColor" /> {habit.streak} day streak
                      </span>
                      <button className="habit-del-btn" aria-label="Delete habit" onClick={() => deleteHabit(habit.id)}>
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                  {!habits.length && (
                    <div className="empty-state">No habits set yet. Add a small 2-minute daily anchor to begin.</div>
                  )}
                </div>
              </article>

              {/* Personal Vision Statement / "My Whys" */}
              <article className="vision-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">RECOVERY ANCHOR</p>
                    <h2>My Core "Whys"</h2>
                  </div>
                </div>
                <div className="vision-box">
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '4px 0 0' }}>
                    Write the reasons that anchor you when urges arise: your family, health, clarity, self-respect, or future dreams. This is surfaced when you open Craving SOS.
                  </p>
                  <textarea
                    value={profile.why_reclaim}
                    onChange={(e) => setProfile({ ...profile, why_reclaim: e.target.value })}
                    placeholder="Why I choose recovery: I want my clarity back, to be fully present for my loved ones, to wake up without dread, and to honor my potential…"
                  />
                  <button className="vision-save-btn" onClick={async () => {
                    try {
                      await api('/recovery/profile', { method: 'PUT', body: profile })
                      showToast('Your recovery anchor manifesto is saved.')
                    } catch (e) { setDataError(e.message) }
                  }}>
                    <Check size={15} /> Save Anchor Manifesto
                  </button>
                </div>
              </article>

              {/* Life Goals */}
              <article className="goals-card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-heading">
                  <div>
                    <p className="card-label">LIFE REBUILDING GOALS</p>
                    <h2>Meaningful Milestones</h2>
                  </div>
                </div>
                <form className="habit-form" onSubmit={async (e) => {
                  e.preventDefault()
                  if (!newGoal.trim()) return
                  try {
                    const created = await api('/goals', { method: 'POST', body: { title: newGoal.trim(), category: newGoalCategory } })
                    setGoals((prev) => [{ ...created, title: newGoal.trim(), category: newGoalCategory, completed: 0 }, ...prev])
                    setNewGoal('')
                  } catch (err) { setDataError(err.message) }
                }}>
                  <input
                    placeholder="Add a goal (e.g. Save $1,000, Complete a 5k run, Call family weekly)…"
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                  />
                  <select value={newGoalCategory} onChange={(e) => setNewGoalCategory(e.target.value)}>
                    <option value="Personal growth">Personal growth</option>
                    <option value="Health & Fitness">Health &amp; Fitness</option>
                    <option value="Financial healing">Financial healing</option>
                    <option value="Career & Learning">Career &amp; Learning</option>
                    <option value="Relationships">Relationships</option>
                  </select>
                  <button type="submit"><Plus size={16} /> Add Goal</button>
                </form>

                <div className="goal-list">
                  {goals.map((g) => (
                    <article className={`goal-item ${g.completed ? 'complete' : ''}`} key={g.id}>
                      <button className="goal-toggle" onClick={async () => {
                        try {
                          const res = await api(`/goals/${g.id}`, { method: 'PATCH' })
                          setGoals((list) => list.map((item) => item.id === g.id ? { ...item, completed: res.completed ? 1 : 0 } : item))
                        } catch (err) { setDataError(err.message) }
                      }}>
                        {g.completed && <Check size={16} />}
                      </button>
                      <div>
                        <strong>{g.title}</strong>
                        <small>{g.category} · {g.completed ? 'Completed' : 'In progress'}</small>
                      </div>
                      <button className="goal-delete" onClick={async () => {
                        try {
                          await api(`/goals/${g.id}`, { method: 'DELETE' })
                          setGoals((list) => list.filter((item) => item.id !== g.id))
                        } catch (err) { setDataError(err.message) }
                      }}><X size={15} /></button>
                    </article>
                  ))}
                  {!goals.length && <div className="empty-state">No goals set yet. Add a small step that brings you joy or pride.</div>}
                </div>
              </article>
            </div>
          </section>
        )}

        {/* 7. PRIVATE JOURNAL VIEW */}
        {activeNav === 'Journal' && (
          <section className="feature-page">
            <div className="journal-layout">
              <article className="journal-editor">
                <div className="card-heading">
                  <div>
                    <p className="card-label">PRIVATE RECOVERY JOURNAL</p>
                    <h2>{editingJournalId ? 'Edit Entry' : 'Reflect Freely'}</h2>
                  </div>
                  <span className="time-pill">Encrypted strictly to your account</span>
                </div>
                <input
                  className="journal-title"
                  value={journalTitle}
                  onChange={(e) => setJournalTitle(e.target.value)}
                  maxLength="120"
                  placeholder="Give this reflection a title…"
                />
                <textarea
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  maxLength="20000"
                  placeholder="What happened today? What feelings came up? What did you do to protect your recovery?"
                />
                <div className="journal-tools">
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => setJournalText((t) => t + '\n\nToday I noticed an urge when: ')}>
                      <Plus size={14} /> Trigger reflection
                    </button>
                    <button type="button" onClick={() => setJournalText((t) => t + '\n\nOne thing I am grateful for today is: ')}>
                      <Plus size={14} /> Gratitude prompt
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {editingJournalId && (
                      <button type="button" onClick={() => { setEditingJournalId(null); setJournalTitle(''); setJournalText('') }}>Cancel</button>
                    )}
                    <button
                      disabled={busy || !journalText.trim()}
                      onClick={async () => {
                        setBusy(true)
                        try {
                          if (editingJournalId) {
                            await api(`/journals/${editingJournalId}`, {
                              method: 'PUT',
                              body: { title: journalTitle.trim() || 'Reflection', body: journalText.trim(), tags: [], mood: selectedMood }
                            })
                            setJournals((list) => list.map((j) => j.id === editingJournalId ? { ...j, title: journalTitle.trim() || 'Reflection', body: journalText.trim(), updated_at: new Date().toISOString() } : j))
                          } else {
                            const res = await api('/journals', {
                              method: 'POST',
                              body: { title: journalTitle.trim() || 'Reflection', body: journalText.trim(), tags: [], mood: selectedMood }
                            })
                            setJournals((list) => [{ ...res, title: journalTitle.trim() || 'Reflection', body: journalText.trim(), created_at: new Date().toISOString() }, ...list])
                          }
                          setEditingJournalId(null)
                          setJournalTitle('')
                          setJournalText('')
                          showToast('Private journal saved.')
                        } catch (err) { setDataError(err.message) }
                        finally { setBusy(false) }
                      }}
                    >
                      {editingJournalId ? 'Update Entry' : 'Save Entry'} <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="journal-entries">
                  <h3>Your Reflections <span>{journals.length}</span></h3>
                  {journals.map((journal) => (
                    <article key={journal.id}>
                      <div>
                        <strong>{journal.title}</strong>
                        <small>{new Date(journal.created_at).toLocaleString()}</small>
                      </div>
                      <p>{journal.body}</p>
                      <button aria-label="Edit" onClick={() => { setEditingJournalId(journal.id); setJournalTitle(journal.title); setJournalText(journal.body) }}>
                        <Settings size={14} />
                      </button>
                      <button className="journal-delete" aria-label="Delete" onClick={async () => {
                        try {
                          await api(`/journals/${journal.id}`, { method: 'DELETE' })
                          setJournals((list) => list.filter((j) => j.id !== journal.id))
                          showToast('Entry deleted.')
                        } catch (err) { setDataError(err.message) }
                      }}><X size={15} /></button>
                    </article>
                  ))}
                  {!journals.length && <p className="empty-state">No private reflections written yet. Start by writing what is on your mind.</p>}
                </div>
              </article>

              <aside className="journal-side">
                <p className="card-label">PROMPT OF THE DAY</p>
                <h3>"What is a difficult emotion I resisted feeling today, and what would happen if I welcomed it with curiosity?"</h3>
                <button onClick={() => setJournalText((t) => t + '\n\nRegarding the emotion I felt today: ')}>
                  Use this prompt
                </button>
                <div className="journal-calendar">
                  <strong>Reflections this month</strong>
                  <div>
                    {journals.slice(0, 18).map((j) => (
                      <span key={j.id} className="active" title={j.title}>{new Date(j.created_at).getDate()}</span>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}

        {/* 8. TRUSTED SUPPORT NETWORK VIEW */}
        {activeNav === 'Support' && (
          <section className="feature-page">
            <div className="support-layout">
              <article className="support-banner">
                <div className="support-orb"><ShieldCheck size={30} /></div>
                <div>
                  <p className="card-label">TRUSTED SUPPORT NETWORK</p>
                  <h2>Your Safe Circle</h2>
                  <p>Add trusted sponsors, family, therapists, or friends. When cravings peak, you can send them a pre-composed SOS message in one tap. Nothing is ever sent automatically without your explicit click.</p>
                </div>
              </article>

              <form className="contact-form" onSubmit={async (e) => {
                e.preventDefault()
                setBusy(true)
                try {
                  const res = await api('/contacts', { method: 'POST', body: newContact })
                  setContacts((prev) => [{ ...newContact, id: res.id }, ...prev])
                  setNewContact({ name: '', relation: '', phone: '', consent: false })
                  showToast('Trusted contact added safely.')
                } catch (err) { setDataError(err.message) }
                finally { setBusy(false) }
              }}>
                <h3>Add a Trusted Person</h3>
                <div>
                  <input required maxLength="100" placeholder="Name" value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} />
                  <input maxLength="60" placeholder="Role (e.g. Sponsor, Partner, Therapist)" value={newContact.relation} onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })} />
                  <input type="tel" maxLength="40" placeholder="Phone number" value={newContact.phone} onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })} />
                </div>
                <label className="consent-row">
                  <input type="checkbox" checked={newContact.consent} onChange={(e) => setNewContact({ ...newContact, consent: e.target.checked })} />
                  I have this person's permission to list them as my recovery contact.
                </label>
                <button className="add-support" disabled={busy || !newContact.consent}><Plus size={16} /> Save Contact</button>
              </form>

              {contacts.map((contact) => (
                <article className="support-person" key={contact.id}>
                  <div className="person-avatar">{contact.name.slice(0, 2).toUpperCase()}</div>
                  <div>
                    <strong>{contact.name}</strong>
                    <small>{contact.relation || 'Trusted Ally'}</small>
                  </div>
                  <div style={{ position: 'absolute', right: 40, bottom: 12, display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      style={{ border: '1px solid #c7d8c6', background: '#edf4eb', color: 'var(--sage-dark)', borderRadius: 6, padding: '4px 8px', fontSize: 10, cursor: 'pointer' }}
                      onClick={() => sendPrecomposedSMS(contact)}
                    >
                      Send SOS text
                    </button>
                    {contact.phone && (
                      <a href={`tel:${contact.phone}`} className="contact-call" style={{ position: 'static' }}>
                        <Phone size={12} /> Call
                      </a>
                    )}
                  </div>
                  <button className="remove-contact" aria-label="Remove contact" onClick={async () => {
                    try {
                      await api(`/contacts/${contact.id}`, { method: 'DELETE' })
                      setContacts((prev) => prev.filter((c) => c.id !== contact.id))
                    } catch (err) { setDataError(err.message) }
                  }}><X size={15} /></button>
                </article>
              ))}
              {!contacts.length && <div className="empty-state" style={{ gridColumn: '1 / -1' }}>No trusted contacts added yet. Add a person you feel safe reaching out to during hard moments.</div>}

              {/* Hotlines info block */}
              <div style={{ gridColumn: '1 / -1', background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 22 }}>
                <p className="card-label">ZIMBABWE VERIFIED PROFESSIONAL &amp; CRISIS RESOURCES</p>
                <div className="hotlines-grid">
                  <div className="hotline-item">
                    <div>
                      <strong>National Emergency Services (Zimbabwe)</strong>
                      <small>999 (Police) · 994 (Ambulance) · 24/7 immediate life rescue &amp; crisis dispatch.</small>
                    </div>
                    <a href="tel:999" className="hotline-call"><Phone size={13} /> Call 999</a>
                  </div>
                  <div className="hotline-item">
                    <div>
                      <strong>Friendship Bench (Zimbabwe Nationwide)</strong>
                      <small>+263 77 950 0000 · Free community mental health, counselling &amp; WhatsApp support.</small>
                    </div>
                    <a href="tel:+263779500000" className="hotline-call"><Phone size={13} /> Call Bench</a>
                  </div>
                  <div className="hotline-item">
                    <div>
                      <strong>Parirenyatwa Mental Health Annex (Harare)</strong>
                      <small>+263 242 701555 · Specialist psychiatric evaluation, detox &amp; addiction care.</small>
                    </div>
                    <a href="tel:+263242701555" className="hotline-call"><Phone size={13} /> Call Harare</a>
                  </div>
                  <div className="hotline-item">
                    <div>
                      <strong>Ingutsheni Central Psychiatric Hospital (Bulawayo)</strong>
                      <small>+263 292 230111 · Comprehensive psychiatric care &amp; substance rehabilitation.</small>
                    </div>
                    <a href="tel:+263292230111" className="hotline-call"><Phone size={13} /> Call Bulawayo</a>
                  </div>
                  <div className="hotline-item">
                    <div>
                      <strong>Musasa Project Crisis Line (Zimbabwe)</strong>
                      <small>08080074 (Toll-Free) · Crisis intervention, trauma counselling &amp; survivor support.</small>
                    </div>
                    <a href="tel:08080074" className="hotline-call"><Phone size={13} /> Toll-Free</a>
                  </div>
                  <div className="hotline-item">
                    <div>
                      <strong>Childline Zimbabwe</strong>
                      <small>116 (Toll-Free) · 24/7 confidential helpline for youth &amp; young adults under 24.</small>
                    </div>
                    <a href="tel:116" className="hotline-call"><Phone size={13} /> Call 116</a>
                  </div>
                </div>
              </div>

              {/* Verified Providers Live Search & Directory */}
              <div style={{ gridColumn: '1 / -1', background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 22 }}>
                <p className="card-label">VERIFIED GLOBAL &amp; REGIONAL DIRECTORY</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                  <div>
                    <h3 style={{ margin: 0, font: '700 18px Manrope' }}>Professional Treatment &amp; Recovery Providers</h3>
                    <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>Search certified inpatient clinics, psychiatrists, therapists, and regional support desks.</p>
                  </div>
                  <button
                    className="hero-btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 12.5, fontWeight: 700 }}
                    onClick={() => setVolunteerModalOpen(true)}
                  >
                    <Plus size={15} /> {t('volunteer_btn')}
                  </button>
                </div>

                <div className="provider-search-bar">
                  <input
                    type="text"
                    placeholder="Search by provider name, specialty, or condition..."
                    value={providerSearchQuery}
                    onChange={(e) => setProviderSearchQuery(e.target.value)}
                    style={{ height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px', fontSize: 13 }}
                  />
                  <select
                    value={providerCategoryFilter}
                    onChange={(e) => setProviderCategoryFilter(e.target.value)}
                    style={{ height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 8px', fontSize: 12.5, background: '#fff' }}
                  >
                    <option value="">All Categories</option>
                    <option value="Emergency & Crisis">Emergency &amp; Crisis</option>
                    <option value="Addiction & Mental Health">Addiction &amp; Mental Health</option>
                    <option value="Community Mental Health">Community Mental Health</option>
                    <option value="Psychiatric & Addiction Unit">Psychiatric Units</option>
                    <option value="Support Groups">Support Groups</option>
                    <option value="12-Step Fellowship">12-Step Fellowships</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Location (e.g. Zimbabwe, US, Global)"
                    value={providerLocationFilter}
                    onChange={(e) => setProviderLocationFilter(e.target.value)}
                    style={{ height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', fontSize: 12.5 }}
                  />
                  <button type="button" onClick={searchProviders} className="checkin-button" style={{ height: 38, padding: '0 18px' }}>
                    <Search size={15} /> Search
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                  {providers.map((p) => (
                    <div key={p.id} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, background: '#fafcfc', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                          <span style={{ fontSize: 11, background: '#dcefe9', color: '#0d9488', fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>
                            {p.category}
                          </span>
                          <span style={{ fontSize: 11, color: '#64748b' }}>{p.location}</span>
                        </div>
                        <h4 style={{ margin: '6px 0 4px', font: '700 15px Manrope' }}>{p.name}</h4>
                        {p.notes && <p style={{ fontSize: 12.5, color: '#475569', margin: '0 0 10px', lineHeight: 1.4 }}>{p.notes}</p>}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #edf2f7', paddingTop: 8 }}>
                        <span style={{ fontSize: 12, color: '#64748b' }}>{p.hours}</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {p.phone && <a href={`tel:${p.phone}`} style={{ color: '#0d9488', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>Call {p.phone}</a>}
                          {p.website && <a href={p.website} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontSize: 12, fontWeight: 700, textDecoration: 'none', marginLeft: 8 }}>Website ↗</a>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 9. PRIVACY & SETTINGS VIEW */}
        {activeNav === 'Privacy' && (
          <section className="feature-page">
            <div className="privacy-layout">
              <article className="privacy-intro">
                <span className="support-orb"><ShieldCheck size={26} /></span>
                <div>
                  <p className="card-label">DATA SOVEREIGNTY</p>
                  <h2>Privacy &amp; Notification Settings</h2>
                  <p>Your recovery data belongs exclusively to you. Records are strictly scoped to your account ID. No journal reflections, AI chats, or setback logs are shared with external parties or contacts.</p>
                </div>
              </article>

              {/* Notification Preferences */}
              <article className="checkin-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">NOTIFICATION PREFERENCES</p>
                    <h2>Privacy-First Reminders</h2>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, margin: '14px 0' }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Daily Check-in Time
                    <input
                      type="time"
                      value={notificationPrefs.daily_checkin_time}
                      onChange={(e) => setNotificationPrefs({ ...notificationPrefs, daily_checkin_time: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Reminder Frequency
                    <select
                      value={notificationPrefs.reminder_frequency}
                      onChange={(e) => setNotificationPrefs({ ...notificationPrefs, reminder_frequency: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4, background: '#fff' }}
                    >
                      <option value="Daily">Daily</option>
                      <option value="Twice Daily">Twice Daily</option>
                      <option value="Gentle (Weekdays)">Gentle (Weekdays)</option>
                      <option value="Off">Silent / Off</option>
                    </select>
                  </label>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ink)' }}>
                  <input
                    type="checkbox"
                    checked={notificationPrefs.privacy_mode}
                    onChange={(e) => setNotificationPrefs({ ...notificationPrefs, privacy_mode: e.target.checked })}
                  />
                  <strong>Lock-Screen Privacy Mode:</strong> Hide all recovery references on notifications (shows gentle prompts like "Take a moment for yourself").
                </label>
                <button
                  className="checkin-button"
                  style={{ width: 'auto', padding: '0 18px', marginTop: 14 }}
                  onClick={async () => {
                    try {
                      await api('/notifications/preferences', { method: 'PUT', body: notificationPrefs })
                      showToast('Notification preferences saved.')
                    } catch (err) { setDataError(err.message) }
                  }}
                >
                  Save Notification Preferences
                </button>
              </article>

              <article className="privacy-action">
                <div>
                  <h3>Export All Data (JSON)</h3>
                  <p>Download your complete recovery profile, check-in history, journals, goals, contacts, and AI logs.</p>
                </div>
                <button onClick={async () => {
                  try {
                    const data = await api('/privacy/export')
                    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `reclaim-backup-${new Date().toISOString().slice(0, 10)}.json`
                    a.click()
                    URL.revokeObjectURL(url)
                    showToast('Data exported successfully.')
                  } catch (err) { setDataError(err.message) }
                }}>
                  Download Export <ArrowUpRight size={15} />
                </button>
              </article>

              <article className="privacy-action danger">
                <div>
                  <h3>Permanently Delete Account</h3>
                  <p>Delete your profile, check-ins, journal records, and reset all data permanently. This cannot be reversed.</p>
                </div>
                <button onClick={async () => {
                  if (!window.confirm('Are you absolutely sure you want to permanently delete your account and all recovery data?')) return
                  try {
                    await api('/privacy/account', { method: 'DELETE' })
                    setUser(null)
                    setViewMode('public')
                    setAuthMode('register')
                    setAuthError('Your account and all associated data have been deleted.')
                  } catch (err) { setDataError(err.message) }
                }}>
                  Delete Account <X size={15} />
                </button>
              </article>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* VIEW: CRAVING TRACKER */}
        {/* ================================================================= */}
        {activeNav === 'Craving Tracker' && (
          <section className="feature-page">
            <div className="framework-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <Flame size={24} color="#f97316" />
                <h2>Craving Observation &amp; Pattern Analytics</h2>
              </div>
              <p>A craving is not a command — it is a biological wave that peaks in 10-15 minutes and naturally subsides. Tracking triggers and outcomes builds preemptive defense.</p>
            </div>

            {/* Top Stat Strip */}
            <div className="craving-stat-strip">
              <div className="craving-stat-item">
                <small>Total Craving Events</small>
                <strong>{cravingAnalytics ? cravingAnalytics.total : cravings.length}</strong>
              </div>
              <div className="craving-stat-item">
                <small>Average Intensity</small>
                <strong style={{ color: (cravingAnalytics?.avg_intensity || 0) >= 7 ? '#dc2626' : (cravingAnalytics?.avg_intensity || 0) >= 4 ? '#d97706' : '#16a34a' }}>
                  {cravingAnalytics ? `${cravingAnalytics.avg_intensity} / 10` : '5.0 / 10'}
                </strong>
              </div>
              <div className="craving-stat-item">
                <small>Most Common Outcome</small>
                <strong>{cravingAnalytics && cravingAnalytics.outcome_breakdown && Object.keys(cravingAnalytics.outcome_breakdown).length > 0 ? Object.entries(cravingAnalytics.outcome_breakdown).sort((a,b)=>b[1]-a[1])[0][0] : 'Urge passed safely'}</strong>
              </div>
            </div>

            <div className="craving-tracker-layout">
              {/* Left Column: Form */}
              <article className="checkin-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">NEW EVENT RECORD</p>
                    <h2>Log Craving Experience</h2>
                  </div>
                </div>

                <form onSubmit={saveCraving} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Addiction Category
                    <select
                      value={cravingForm.addiction_category}
                      onChange={(e) => setCravingForm({ ...cravingForm, addiction_category: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4, background: '#fff' }}
                    >
                      <option value="">Select Category</option>
                      <option value="Alcohol">Alcohol</option>
                      <option value="Drugs & Substances">Drugs &amp; Substances</option>
                      <option value="Nicotine & Vaping">Nicotine &amp; Vaping</option>
                      <option value="Gambling">Gambling</option>
                      <option value="Pornography & Compulsive Sex">Pornography &amp; Compulsive Sex</option>
                      <option value="Social Media & Screen Dependency">Social Media &amp; Screen Dependency</option>
                      <option value="Gaming">Gaming</option>
                      <option value="Other Compulsive Behavior">Other Compulsive Behavior</option>
                    </select>
                  </label>

                  <div>
                    <div className="intensity-display">
                      <span style={{ fontSize: 12, fontWeight: 600 }}>Craving Intensity</span>
                      <span style={{ color: cravingForm.intensity >= 7 ? '#dc2626' : cravingForm.intensity >= 4 ? '#d97706' : '#16a34a' }}>
                        {cravingForm.intensity} / 10
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={cravingForm.intensity}
                      onChange={(e) => setCravingForm({ ...cravingForm, intensity: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: cravingForm.intensity >= 7 ? '#dc2626' : '#0d9488', marginTop: 4 }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Duration (Minutes)
                      <input
                        type="number"
                        min="1"
                        max="360"
                        value={cravingForm.duration_mins}
                        onChange={(e) => setCravingForm({ ...cravingForm, duration_mins: Number(e.target.value) })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Outcome
                      <select
                        value={cravingForm.outcome}
                        onChange={(e) => setCravingForm({ ...cravingForm, outcome: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4, background: '#fff' }}
                      >
                        <option value="Urge passed safely">Urge passed safely</option>
                        <option value="Used healthy distraction">Used healthy distraction</option>
                        <option value="Called support person">Called support person</option>
                        <option value="Brief slip - resuming immediately">Brief slip - resuming immediately</option>
                      </select>
                    </label>
                  </div>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Specific Trigger
                    <input
                      type="text"
                      placeholder="e.g. Work confrontation, fatigue, passed old venue"
                      value={cravingForm.trigger}
                      onChange={(e) => setCravingForm({ ...cravingForm, trigger: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Location Context
                      <input
                        type="text"
                        placeholder="e.g. Home alone, social event"
                        value={cravingForm.location_context}
                        onChange={(e) => setCravingForm({ ...cravingForm, location_context: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Emotional State
                      <input
                        type="text"
                        placeholder="e.g. Anxious, bored, lonely"
                        value={cravingForm.emotion}
                        onChange={(e) => setCravingForm({ ...cravingForm, emotion: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>
                  </div>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Coping Strategy Applied
                    <input
                      type="text"
                      placeholder="e.g. Box breathing, 10-minute walk, cold water splash"
                      value={cravingForm.coping_strategy}
                      onChange={(e) => setCravingForm({ ...cravingForm, coping_strategy: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Private Notes &amp; Observations
                    <textarea
                      rows={3}
                      placeholder="What thoughts appeared? How did your body feel when it passed?"
                      value={cravingForm.notes}
                      onChange={(e) => setCravingForm({ ...cravingForm, notes: e.target.value })}
                      style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', marginTop: 4, fontFamily: 'inherit', fontSize: 13 }}
                    />
                  </label>

                  <button type="submit" className="checkin-button" disabled={busy}>
                    {busy ? 'Saving...' : 'Record Craving Event'}
                  </button>
                </form>
              </article>

              {/* Right Column: Analytics & History */}
              <div>
                {/* Visual Pattern Charts */}
                {cravingAnalytics && cravingAnalytics.top_triggers && cravingAnalytics.top_triggers.length > 0 && (
                  <article className="checkin-card" style={{ marginBottom: 16 }}>
                    <div className="card-heading">
                      <div>
                        <p className="card-label">RECURRENT VULNERABILITIES</p>
                        <h3>Top Craving Triggers</h3>
                      </div>
                    </div>
                    <div className="css-bar-chart">
                      {cravingAnalytics.top_triggers.slice(0, 5).map((t, idx) => {
                        const maxCount = cravingAnalytics.top_triggers[0].count || 1
                        const pct = Math.round((t.count / maxCount) * 100)
                        return (
                          <div key={idx} className="css-bar-row">
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.trigger}</span>
                            <div className="css-bar-track">
                              <div className="css-bar-fill red" style={{ width: `${pct}%` }}></div>
                            </div>
                            <span style={{ fontWeight: 700, textAlign: 'right' }}>{t.count}</span>
                          </div>
                        )
                      })}
                    </div>
                  </article>
                )}

                {/* Craving History */}
                <article className="checkin-card">
                  <div className="card-heading">
                    <div>
                      <p className="card-label">CHRONOLOGICAL LOG</p>
                      <h3>Craving History</h3>
                    </div>
                  </div>

                  {cravings.length === 0 ? (
                    <div className="empty-state" style={{ padding: '24px 0' }}>
                      <p>No craving events recorded yet. When an urge strikes, record it to observe the pattern.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                      {cravings.slice(0, 15).map((c) => (
                        <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '12px 14px', background: '#fafcfc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                              <span style={{ background: c.intensity >= 7 ? '#fef2f2' : '#f0fdf4', color: c.intensity >= 7 ? '#dc2626' : '#16a34a', border: `1px solid ${c.intensity >= 7 ? '#fecaca' : '#bbf7d0'}`, borderRadius: 6, padding: '2px 7px', fontSize: 11, fontWeight: 700 }}>
                                Intensity {c.intensity}/10
                              </span>
                              <span style={{ fontSize: 12, color: '#64748b' }}>
                                {new Date(c.occurred_at || c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p style={{ margin: '2px 0', fontSize: 13, fontWeight: 600 }}>{c.trigger ? `Trigger: ${c.trigger}` : 'General craving'}</p>
                            {c.outcome && <span style={{ fontSize: 11.5, color: '#0d9488', fontWeight: 600 }}>✓ {c.outcome}</span>}
                            {c.coping_strategy && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#475569' }}>Coping: {c.coping_strategy}</p>}
                          </div>
                          <button onClick={() => deleteCraving(c.id)} style={{ border: 0, background: 'transparent', color: '#94a3b8', cursor: 'pointer', padding: 4 }}>
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </div>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* VIEW: RECLAIM ACTION FRAMEWORK */}
        {/* ================================================================= */}
        {activeNav === 'My Framework' && (
          <section className="feature-page">
            <div className="framework-header">
              <h2>The RECLAIM Action &amp; Recovery Framework</h2>
              <p>Recovery is not just advice — it is a structured, action-oriented discipline. Work methodically through each pillar to build safety, interrupt cycles, and sustain lifelong renewal.</p>
            </div>

            {/* 6-Pillar Nav */}
            <div className="framework-pillars-nav">
              {[
                { id: 'recognise', label: '1. RECOGNISE', desc: 'Assess & Map' },
                { id: 'interrupt', label: '2. INTERRUPT', desc: 'De-escalate' },
                { id: 'connect', label: '3. CONNECT', desc: 'Support Circle' },
                { id: 'recover', label: '4. RECOVER', desc: 'Active Plans' },
                { id: 'rebuild', label: '5. REBUILD', desc: 'Life Arenas' },
                { id: 'sustain', label: '6. SUSTAIN', desc: 'Relapse Safety' },
              ].map((p) => (
                <button
                  key={p.id}
                  className={`pillar-nav-btn ${frameworkPillar === p.id ? 'active' : ''}`}
                  onClick={() => setFrameworkPillar(p.id)}
                >
                  <strong>{p.label}</strong>
                  <small>{p.desc}</small>
                </button>
              ))}
            </div>

            {/* Pillar 1: RECOGNISE */}
            {frameworkPillar === 'recognise' && (
              <div className="pillar-content-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Eye size={24} color="#0d9488" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 1: RECOGNISE — Self-Assessment &amp; Trigger Mapping</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Identify vulnerabilities, automatic thought loops, and the physiological sensations that precede cravings.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24, marginTop: 18 }}>
                  {/* Self-Assessment Form */}
                  <form onSubmit={saveSelfAssessment} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      1. Trigger Situations, Places &amp; Hours
                      <input
                        type="text"
                        placeholder="e.g. Evenings after long shifts, high-conflict family dinners"
                        value={selfAssessmentForm.q1_trigger_situations}
                        onChange={(e) => setSelfAssessmentForm({ ...selfAssessmentForm, q1_trigger_situations: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>

                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      2. Preceding Emotional States
                      <input
                        type="text"
                        placeholder="e.g. Loneliness, feeling unappreciated, sudden anger"
                        value={selfAssessmentForm.q2_emotional_states}
                        onChange={(e) => setSelfAssessmentForm({ ...selfAssessmentForm, q2_emotional_states: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>

                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      3. Physical Sensations of an Urge
                      <input
                        type="text"
                        placeholder="e.g. Tightness in chest, restlessness in hands, shallow breathing"
                        value={selfAssessmentForm.q3_physical_sensations}
                        onChange={(e) => setSelfAssessmentForm({ ...selfAssessmentForm, q3_physical_sensations: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>

                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      4. Negotiating Self-Talk Patterns
                      <input
                        type="text"
                        placeholder="e.g. 'Just once to take the edge off', 'I worked hard, I deserve this'"
                        value={selfAssessmentForm.q4_thoughts}
                        onChange={(e) => setSelfAssessmentForm({ ...selfAssessmentForm, q4_thoughts: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>

                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      5. Genuine Support People
                      <input
                        type="text"
                        placeholder="e.g. Sister Maria, recovery sponsor David, Dr. Moyo"
                        value={selfAssessmentForm.q5_support_people}
                        onChange={(e) => setSelfAssessmentForm({ ...selfAssessmentForm, q5_support_people: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>

                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      6. Three Core Motivations for Freedom
                      <input
                        type="text"
                        placeholder="e.g. Being present for my kids, financial dignity, mental peace"
                        value={selfAssessmentForm.q6_motivations}
                        onChange={(e) => setSelfAssessmentForm({ ...selfAssessmentForm, q6_motivations: e.target.value })}
                        style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                      />
                    </label>

                    <button type="submit" className="checkin-button" disabled={busy}>
                      {busy ? 'Saving...' : 'Save Self-Assessment & Generate Map'}
                    </button>

                    {selfAssessments.length > 0 && (
                      <div style={{ marginTop: 12, padding: 12, background: '#fafcfc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                        <strong style={{ fontSize: 12, color: '#0d9488' }}>Saved Self-Assessments ({selfAssessments.length}):</strong>
                        {selfAssessments.slice(0, 2).map((a) => (
                          <p key={a.id} style={{ margin: '4px 0 0', fontSize: 11.5, color: '#475569', lineHeight: 1.4 }}>
                            • {a.summary || a.q1_trigger_situations}
                          </p>
                        ))}
                      </div>
                    )}
                  </form>

                  {/* Warning Signs Sub-Module */}
                  <div>
                    <h4 style={{ margin: '0 0 10px', font: '700 16px Manrope' }}>Relapse Warning Signs Checklist</h4>
                    <p style={{ fontSize: 12.5, color: '#64748b', margin: '0 0 12px' }}>
                      Relapse begins mentally and emotionally days before physical use. Register your early warning signals and immediate countermeasures.
                    </p>

                    <form onSubmit={saveWarningSign} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                      <input
                        type="text"
                        placeholder="Warning sign (e.g. skipping check-ins, isolating)"
                        value={warningSignForm.sign_text}
                        onChange={(e) => setWarningSignForm({ ...warningSignForm, sign_text: e.target.value })}
                        style={{ height: 36, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', fontSize: 12.5 }}
                      />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <select
                          value={warningSignForm.category}
                          onChange={(e) => setWarningSignForm({ ...warningSignForm, category: e.target.value })}
                          style={{ height: 36, border: '1px solid var(--line)', borderRadius: 8, padding: '0 8px', fontSize: 12, background: '#fff' }}
                        >
                          <option value="Behavioral">Behavioral</option>
                          <option value="Emotional">Emotional</option>
                          <option value="Social">Social</option>
                          <option value="Cognitive">Cognitive</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Immediate Action Plan"
                          value={warningSignForm.action_plan}
                          onChange={(e) => setWarningSignForm({ ...warningSignForm, action_plan: e.target.value })}
                          style={{ height: 36, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', fontSize: 12.5 }}
                        />
                      </div>
                      <button type="submit" className="hero-btn-secondary" style={{ padding: '8px 12px', fontSize: 12 }}>
                        + Add Warning Sign
                      </button>
                    </form>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {warningSigns.map((w) => (
                        <div key={w.id} className="warning-sign-card">
                          <div>
                            <small>{w.category}</small>
                            <p style={{ margin: '3px 0', fontSize: 13, fontWeight: 600 }}>{w.sign_text}</p>
                            {w.action_plan && <p style={{ margin: 0, fontSize: 12, color: '#0d9488' }}>Action: {w.action_plan}</p>}
                          </div>
                          <button onClick={() => deleteWarningSign(w.id)} style={{ alignSelf: 'flex-end', border: 0, background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}>
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pillar 2: INTERRUPT */}
            {frameworkPillar === 'interrupt' && (
              <div className="pillar-content-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <LifeBuoy size={24} color="#c85a49" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 2: INTERRUPT — Immediate Craving De-escalation</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Break the automatic stimulus-response loop using biological reflexes and somatic grounding tools.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginTop: 18 }}>
                  <div style={{ border: '2px solid #fed7aa', background: '#fffaf5', borderRadius: 14, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#c2410c', marginBottom: 8 }}>
                      <LifeBuoy size={20} />
                      <strong style={{ fontSize: 16 }}>1-Tap Craving SOS Hub</strong>
                    </div>
                    <p style={{ fontSize: 13, color: '#7c2d12', margin: '0 0 16px' }}>
                      Synchronized Box Breathing, 5-4-3-2-1 Sensory Grounding, Urge Surfing timer, and 1-tap pre-composed contact dispatch.
                    </p>
                    <button className="checkin-button" style={{ background: '#c85a49', width: '100%' }} onClick={() => setSosOpen(true)}>
                      Launch SOS Emergency Hub
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0d9488', marginBottom: 8 }}>
                      <Wind size={20} />
                      <strong style={{ fontSize: 16 }}>Box Breathing (4-4-4-4)</strong>
                    </div>
                    <p style={{ fontSize: 13, color: '#475569', margin: '0 0 16px' }}>
                      Force activation of your parasympathetic vagal nerve: Inhale 4s, Hold 4s, Exhale 4s, Hold 4s. Measurably drops pulse in 90 seconds.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%' }} onClick={() => { setSosTab('breathing'); setSosOpen(true) }}>
                      Start Breathing Exercise
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0f172a', marginBottom: 8 }}>
                      <Activity size={20} />
                      <strong style={{ fontSize: 16 }}>Urge Surfing (Alan Marlatt)</strong>
                    </div>
                    <p style={{ fontSize: 13, color: '#475569', margin: '0 0 16px' }}>
                      Treat your craving like an ocean wave. Do not fight it; observe the physical tension crest and dissipate with non-judgmental awareness.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%' }} onClick={() => { setSosTab('surfing'); setSosOpen(true) }}>
                      Start 5-Min Wave Timer
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Pillar 3: CONNECT */}
            {frameworkPillar === 'connect' && (
              <div className="pillar-content-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Users size={24} color="#0d9488" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 3: CONNECT — Trusted People &amp; Professional Support</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Isolation is the fuel of addiction. Authentic human connection is its antidote.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 18 }}>
                  <div>
                    <h4 style={{ margin: '0 0 12px', font: '700 16px Manrope' }}>Your Trusted Support Circle</h4>
                    {contacts.length === 0 ? (
                      <div className="empty-state">
                        <p>No contacts registered yet. Add a family member, sponsor, or trusted friend in the Support section.</p>
                        <button className="hero-btn-secondary" style={{ marginTop: 8 }} onClick={() => setActiveNav('Support')}>
                          Add Trusted Contact
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {contacts.map((c) => (
                          <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#fafcfc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                            <div>
                              <strong>{c.name}</strong>
                              <small style={{ display: 'block', color: '#64748b' }}>{c.relation} • {c.phone}</small>
                            </div>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => sendPrecomposedSMS(c)} className="hero-btn-secondary" style={{ padding: '6px 10px', fontSize: 11 }}>
                                SOS Text
                              </button>
                              {c.phone && (
                                <a href={`tel:${c.phone}`} className="hero-btn-primary" style={{ padding: '6px 10px', fontSize: 11, textDecoration: 'none' }}>
                                  Call
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 style={{ margin: '0 0 12px', font: '700 16px Manrope' }}>Verified Professional Care &amp; Groups</h4>
                    <p style={{ fontSize: 13, color: '#475569', marginBottom: 12 }}>
                      RECLAIM links directly to qualified healthcare, psychiatric evaluation, and evidence-based peer groups worldwide.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10, background: '#fff' }}>
                        <strong style={{ fontSize: 13.5 }}>Parirenyatwa Hospital Mental Health Annex</strong>
                        <p style={{ margin: '2px 0 6px', fontSize: 12, color: '#64748b' }}>Specialist psychiatric evaluation, acute crisis intervention, and substance rehabilitation in Harare.</p>
                        <a href="tel:+263242701555" style={{ color: '#0d9488', fontWeight: 700, fontSize: 12 }}>Call +263 242 701555 →</a>
                      </div>
                      <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10, background: '#fff' }}>
                        <strong style={{ fontSize: 13.5 }}>Friendship Bench Zimbabwe</strong>
                        <p style={{ margin: '2px 0 6px', fontSize: 12, color: '#64748b' }}>Evidence-based community mental health counseling in Harare, Bulawayo, and nationwide.</p>
                        <a href="tel:+263779500000" style={{ color: '#0d9488', fontWeight: 700, fontSize: 12 }}>Call +263 77 950 0000 →</a>
                      </div>
                      <button className="hero-btn-secondary" style={{ width: '100%', marginTop: 6 }} onClick={() => setActiveNav('Support')}>
                        View Full Provider Directory →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pillar 4: RECOVER */}
            {frameworkPillar === 'recover' && (
              <div className="pillar-content-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Target size={24} color="#0d9488" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 4: RECOVER — Structured Recovery Plans</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Vague intentions fail. Concrete, weekly action steps executed with daily consistency rebuild self-efficacy.</p>
                  </div>
                </div>

                {/* Active Plans */}
                <div style={{ marginTop: 20 }}>
                  <h4 style={{ margin: '0 0 12px', font: '700 16px Manrope' }}>Active Recovery Plans ({recoveryPlans.length})</h4>
                  {recoveryPlans.length === 0 ? (
                    <div className="empty-state" style={{ padding: '24px 0' }}>
                      <p>No active recovery plan yet. Create your first structured plan below.</p>
                    </div>
                  ) : (
                    recoveryPlans.map((plan) => {
                      const totalSteps = plan.steps ? plan.steps.length : 0
                      const completedSteps = plan.steps ? plan.steps.filter((s) => s.completed).length : 0
                      const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0
                      return (
                        <div key={plan.id} className="plan-card">
                          <div className="plan-header">
                            <div>
                              <span style={{ fontSize: 11, fontWeight: 700, color: '#0d9488', textTransform: 'uppercase' }}>{plan.focus_area}</span>
                              <h3 style={{ margin: '2px 0 4px', font: '700 18px Manrope' }}>{plan.title}</h3>
                              {plan.goal && <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>{plan.goal}</p>}
                            </div>
                            <button onClick={() => deleteRecoveryPlan(plan.id)} style={{ border: 0, background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}>
                              <X size={16} />
                            </button>
                          </div>

                          <div className="plan-progress-bar">
                            <div className="plan-progress-fill" style={{ width: `${progressPct}%` }}></div>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b', marginBottom: 10 }}>
                            <span>{completedSteps} of {totalSteps} actions completed</span>
                            <strong>{progressPct}%</strong>
                          </div>

                          <div className="plan-steps-list">
                            {plan.steps && plan.steps.map((step) => (
                              <div
                                key={step.id}
                                className={`plan-step-row ${step.completed ? 'completed' : ''}`}
                                onClick={() => togglePlanStep(plan.id, step.id)}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(step.completed)}
                                  readOnly
                                  style={{ accentColor: '#0d9488' }}
                                />
                                <span style={{ flex: 1 }}>{step.action}</span>
                                <span style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 8px', borderRadius: 4, color: '#475569' }}>
                                  {step.frequency} • W{step.week_number}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })
                  )}

                  {/* Create New Plan Form */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, marginTop: 20, background: '#fff' }}>
                    <h4 style={{ margin: '0 0 12px', font: '700 16px Manrope' }}>Create New Recovery Plan</h4>
                    <form onSubmit={saveRecoveryPlan} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
                        <input
                          type="text"
                          placeholder="Plan Title (e.g. 30-Day Emotional Grounding Plan)"
                          value={newPlanForm.title}
                          onChange={(e) => setNewPlanForm({ ...newPlanForm, title: e.target.value })}
                          style={{ height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px' }}
                        />
                        <select
                          value={newPlanForm.focus_area}
                          onChange={(e) => setNewPlanForm({ ...newPlanForm, focus_area: e.target.value })}
                          style={{ height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', background: '#fff' }}
                        >
                          <option value="Sobriety/Abstinence">Sobriety / Abstinence</option>
                          <option value="Harm Reduction">Harm Reduction</option>
                          <option value="Mental Health">Mental Health</option>
                          <option value="Relationships">Relationships</option>
                          <option value="Career & Finance">Career &amp; Finance</option>
                          <option value="Physical Health">Physical Health</option>
                        </select>
                      </div>

                      <input
                        type="text"
                        placeholder="Core Goal (e.g. Establish stable evening routines and reduce weekend vulnerability)"
                        value={newPlanForm.goal}
                        onChange={(e) => setNewPlanForm({ ...newPlanForm, goal: e.target.value })}
                        style={{ height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px' }}
                      />

                      {/* Steps adder */}
                      <div style={{ background: '#fafcfc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}>
                        <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Action Steps in this Plan ({newPlanForm.steps.length}):</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                          {newPlanForm.steps.map((st, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '4px 8px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 6 }}>
                              <span>{st.action}</span>
                              <span style={{ color: '#0d9488', fontWeight: 600 }}>{st.frequency} (Week {st.week_number})</span>
                            </div>
                          ))}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr auto', gap: 8 }}>
                          <input
                            type="text"
                            placeholder="Add action step (e.g. 10-minute morning meditation)"
                            value={newStepAction}
                            onChange={(e) => setNewStepAction(e.target.value)}
                            style={{ height: 34, border: '1px solid var(--line)', borderRadius: 6, padding: '0 8px', fontSize: 12 }}
                          />
                          <select
                            value={newStepFreq}
                            onChange={(e) => setNewStepFreq(e.target.value)}
                            style={{ height: 34, border: '1px solid var(--line)', borderRadius: 6, padding: '0 6px', fontSize: 12, background: '#fff' }}
                          >
                            <option value="Daily">Daily</option>
                            <option value="3x per week">3x per week</option>
                            <option value="Weekly">Weekly</option>
                          </select>
                          <button
                            type="button"
                            className="hero-btn-secondary"
                            style={{ padding: '0 12px', fontSize: 11 }}
                            onClick={() => {
                              if (!newStepAction.trim()) return
                              setNewPlanForm({
                                ...newPlanForm,
                                steps: [...newPlanForm.steps, { action: newStepAction.trim(), frequency: newStepFreq, week_number: 1 }]
                              })
                              setNewStepAction('')
                            }}
                          >
                            + Add Step
                          </button>
                        </div>
                      </div>

                      <button type="submit" className="checkin-button" disabled={busy}>
                        {busy ? 'Activating...' : 'Activate Recovery Plan'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* Pillar 5: REBUILD */}
            {frameworkPillar === 'rebuild' && (
              <div className="pillar-content-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Compass size={24} color="#0d9488" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 5: REBUILD — Restoring Life, Health &amp; Purpose</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Stopping a habit leaves an empty vacuum. If left unfilled, the mind relapses. Rebuild with intentional anchors.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginTop: 18 }}>
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0d9488', marginBottom: 8 }}>
                      <Activity size={18} />
                      <strong style={{ fontSize: 15 }}>Physical Health &amp; Sleep</strong>
                    </div>
                    <p style={{ fontSize: 12.5, color: '#475569', margin: '0 0 12px' }}>
                      Restore natural dopamine through circadian light exposure, 30 minutes of cardiovascular movement, and fixed sleep schedules.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%', fontSize: 12 }} onClick={() => setActiveNav('My Life')}>
                      Manage Health Habits →
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0f172a', marginBottom: 8 }}>
                      <Heart size={18} />
                      <strong style={{ fontSize: 15 }}>Relationships &amp; Boundaries</strong>
                    </div>
                    <p style={{ fontSize: 12.5, color: '#475569', margin: '0 0 12px' }}>
                      Trust is not restored with apologies; it is rebuilt through predictable, quiet consistency over months. Establish firm protective boundaries.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%', fontSize: 12 }} onClick={() => setActiveNav('Family Support')}>
                      Family Boundaries Guide →
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#16a34a', marginBottom: 8 }}>
                      <Award size={18} />
                      <strong style={{ fontSize: 15 }}>Financial Dignity</strong>
                    </div>
                    <p style={{ fontSize: 12.5, color: '#475569', margin: '0 0 12px' }}>
                      You have saved approximately <strong>{profile.currency || '$'}{moneySaved}</strong> since beginning recovery. Direct avoided spending toward emergency reserves.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%', fontSize: 12 }} onClick={() => setActiveNav('My Progress')}>
                      View Financial Progress →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Pillar 6: SUSTAIN */}
            {frameworkPillar === 'sustain' && (
              <div className="pillar-content-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <ShieldCheck size={24} color="#0d9488" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 6: SUSTAIN — Relapse Prevention &amp; Safe Setback Response</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Recovery is a lifelong path. When slips occur, treat them as biological data pointing to an unaddressed vulnerability, never moral defeat.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 18 }}>
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <h4 style={{ margin: '0 0 8px', font: '700 16px Manrope' }}>Compassionate Setback Response</h4>
                    <p style={{ fontSize: 13, color: '#475569', margin: '0 0 14px' }}>
                      A setback does not erase your neural healing or your past days. Log what happened calmly, discover the vulnerability, and protect your dignity.
                    </p>
                    <button className="checkin-button" style={{ background: '#0f172a' }} onClick={() => setSetbackModalOpen(true)}>
                      Record a Setback Reflection
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <h4 style={{ margin: '0 0 8px', font: '700 16px Manrope' }}>Past Setbacks &amp; Lessons Learned ({setbacks.length})</h4>
                    {setbacks.length === 0 ? (
                      <p style={{ fontSize: 12.5, color: '#64748b' }}>No setbacks logged. Keep moving forward day by day.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {setbacks.slice(0, 3).map((s) => (
                          <div key={s.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: 12.5 }}>
                            <strong style={{ color: '#c85a49' }}>Trigger: {s.trigger}</strong>
                            <p style={{ margin: '3px 0 0', color: '#334155' }}>Learning: {s.learning}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================================================================= */}
        {/* VIEW: FAMILY SUPPORT */}
        {/* ================================================================= */}
        {activeNav === 'Family Support' && (
          <section className="feature-page">
            <div className="framework-header" style={{ background: 'linear-gradient(135deg, #134e4a 0%, #115e59 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <Heart size={24} color="#5eead4" />
                <h2>RECLAIM Families — Healing Together With Boundaries</h2>
              </div>
              <p>Addiction affects every relationship in the home. Learn evidence-based communication, how to stop enabling without withdrawing love, and build safe personal boundaries.</p>
            </div>

            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#166534' }}>
              <strong>Strict Privacy Safeguard:</strong> Family resources are psychoeducational. A family member never has access to someone else's private recovery journal, AI conversations, or check-ins.
            </div>

            {/* Educational Topic Cards */}
            <h3 style={{ font: '700 18px Manrope', margin: '0 0 12px' }}>Family Educational Guides</h3>
            <div className="family-topics-grid">
              {familyResources.topics && familyResources.topics.map((t) => {
                const isExpanded = activeFamilyTopic === t.id
                return (
                  <div
                    key={t.id}
                    className={`family-topic-card ${isExpanded ? 'expanded' : ''}`}
                    onClick={() => setActiveFamilyTopic(isExpanded ? null : t.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <h4 style={{ margin: 0, font: '700 16px Manrope', color: '#0f172a' }}>{t.title}</h4>
                      <span style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 8px', borderRadius: 12, color: '#475569' }}>
                        {t.read_time_mins} min
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: '#475569', margin: '0 0 10px', lineHeight: 1.5 }}>{t.summary}</p>
                    
                    {isExpanded && t.key_points && (
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10, marginTop: 10 }}>
                        <strong style={{ fontSize: 12, color: '#0d9488', textTransform: 'uppercase' }}>Key Recommendations:</strong>
                        <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12.5, color: '#334155' }}>
                          {t.key_points.map((pt, i) => (
                            <li key={i} style={{ marginBottom: 4 }}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <span style={{ fontSize: 11.5, color: '#0d9488', fontWeight: 600 }}>
                      {isExpanded ? 'Show less ▲' : 'Read full guide ▼'}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Family Communication Plan Builder */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24, marginTop: 28 }}>
              <div className="card-heading">
                <div>
                  <p className="card-label">STRUCTURED BOUNDARIES</p>
                  <h3>Family Communication &amp; Safety Plan</h3>
                </div>
              </div>
              <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 16px' }}>
                Establish clear agreements about boundaries, financial autonomy, and emergency response in advance.
              </p>

              {familyPlan && familyPlan.boundaries && (
                <div style={{ background: '#f5faf4', border: '1px solid #d4ebd2', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
                  <p className="card-label" style={{ color: '#0d9488', margin: '0 0 3px' }}>SAVED BOUNDARY AGREEMENT ({familyPlan.focus_area || 'PARTNER'})</p>
                  <p style={{ margin: 0, fontSize: 13, color: '#314e3e' }}>"{familyPlan.boundaries}"</p>
                </div>
              )}

              <form onSubmit={saveFamilyPlan} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Relationship Focus
                    <select
                      value={familyPlanForm.focus_area}
                      onChange={(e) => setFamilyPlanForm({ ...familyPlanForm, focus_area: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4, background: '#fff' }}
                    >
                      <option value="Partner">Partner / Spouse</option>
                      <option value="Parent">Parent</option>
                      <option value="Child">Child (Adult / Teen)</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Close Friend">Close Friend</option>
                    </select>
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Communication Agreement
                    <input
                      type="text"
                      placeholder="e.g. Weekly calm check-in using 'I feel' statements, no discussions during emotional spirals"
                      value={familyPlanForm.communication_plan}
                      onChange={(e) => setFamilyPlanForm({ ...familyPlanForm, communication_plan: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Firm Personal Boundaries
                    <textarea
                      rows={3}
                      placeholder="e.g. No substances in the home; I will not provide money for substances; separate accounts"
                      value={familyPlanForm.boundaries}
                      onChange={(e) => setFamilyPlanForm({ ...familyPlanForm, boundaries: e.target.value })}
                      style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', marginTop: 4, fontFamily: 'inherit', fontSize: 12.5 }}
                    />
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Emergency Safety Plan
                    <textarea
                      rows={3}
                      placeholder="e.g. If acute danger or overdose occurs, call 999 (Police) or 994 (Ambulance) immediately; contact Friendship Bench at +263 77 950 0000"
                      value={familyPlanForm.crisis_plan}
                      onChange={(e) => setFamilyPlanForm({ ...familyPlanForm, crisis_plan: e.target.value })}
                      style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', marginTop: 4, fontFamily: 'inherit', fontSize: 12.5 }}
                    />
                  </label>
                </div>

                <button type="submit" className="checkin-button" disabled={busy}>
                  {busy ? 'Saving...' : 'Save Family Support & Boundary Plan'}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* VIEW: WORKPLACE SUPPORT */}
        {/* ================================================================= */}
        {activeNav === 'Workplace' && (
          <section className="feature-page">
            <div className="framework-header" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <Globe size={24} color="#38bdf8" />
                <h2>RECLAIM Workplace — Confidentiality, Dignity &amp; Productivity</h2>
              </div>
              <p>Addiction affects 1 in 10 working adults. Support early identification, manager empathy, and voluntary recovery without surveillance or punishment.</p>
            </div>

            <div className="workplace-disclaimer">
              <ShieldCheck size={20} />
              <div>
                <strong>Zero Surveillance Guarantee:</strong> All workplace modules are 100% voluntary and anonymous. No personal usage, addiction category, or employee identifiers are ever transmitted to employers.
              </div>
            </div>

            {/* Audience Filter Bar */}
            <div className="workplace-filter-bar">
              {[
                { id: 'all', label: 'All Resources' },
                { id: 'general', label: 'For Employees' },
                { id: 'management', label: 'For Managers & HR' },
                { id: 'leadership', label: 'For Leadership' },
              ].map((f) => (
                <button
                  key={f.id}
                  className={`workplace-filter-btn ${workplaceAudienceFilter === f.id ? 'active' : ''}`}
                  onClick={() => setWorkplaceAudienceFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Modules Grid */}
            <div className="workplace-modules-grid">
              {workplaceResources.modules && workplaceResources.modules
                .filter((m) => workplaceAudienceFilter === 'all' || m.audience_tag === workplaceAudienceFilter || m.audience_tag === 'both')
                .map((m) => (
                  <div key={m.id} className="workplace-module-card">
                    <span className={`audience-tag ${m.audience_tag}`}>{m.audience}</span>
                    <h3 style={{ margin: '0 0 8px', font: '700 17px Manrope' }}>{m.title}</h3>
                    <p style={{ fontSize: 13, color: '#475569', margin: '0 0 12px', lineHeight: 1.5 }}>{m.summary}</p>
                    
                    {m.content_points && (
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: '#334155' }}>
                        {m.content_points.map((pt, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
            </div>

            {/* Referral Resources */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, marginTop: 24 }}>
              <h4 style={{ margin: '0 0 10px', font: '700 16px Manrope' }}>Confidential Workplace Referral Pathways</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10 }}>
                  <strong>Zimbabwe Ministry of Health Mental Health Directorate</strong>
                  <p style={{ margin: '4px 0', fontSize: 12, color: '#64748b' }}>National regulatory authority and workplace psychological support helpline in Zimbabwe.</p>
                  <a href="tel:+263242798537" style={{ color: '#0d9488', fontSize: 12, fontWeight: 700 }}>+263 242 798537 →</a>
                </div>
                <div style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10 }}>
                  <strong>Employee Assistance Professionals Association (EAPA)</strong>
                  <p style={{ margin: '4px 0', fontSize: 12, color: '#64748b' }}>Global standards for confidential corporate counselling and mental health.</p>
                  <a href="https://www.eapassn.org" target="_blank" rel="noreferrer" style={{ color: '#0d9488', fontSize: 12, fontWeight: 700 }}>eapassn.org →</a>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* SOS EMERGENCY RECOVERY MODAL */}
      {renderSOSModal()}

      {/* COMPASSIONATE SETBACK MODAL */}
      {setbackModalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setSetbackModalOpen(false)}>
          <section className="onboarding-modal" style={{ maxWidth: 560 }} role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setSetbackModalOpen(false)}><X size={18} /></button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div className="brand-mark" style={{ background: '#fdf0e6', color: '#b96644' }}><ShieldCheck size={20} /></div>
              <p className="card-label" style={{ color: '#b96644', margin: 0 }}>COMPASSIONATE REFLECTION</p>
            </div>
            <h2>A Setback is Data, Not Defeat</h2>
            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.55 }}>
              Take a breath. You are still the same resilient person who built all those days. Let's document what happened with total honesty so we can safeguard you in the future.
            </p>

            <form onSubmit={saveSetback} style={{ display: 'grid', gap: 12, marginTop: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>
                When did this moment happen?
                <input
                  type="date"
                  value={newSetback.occurred_at}
                  onChange={(e) => setNewSetback({ ...newSetback, occurred_at: e.target.value })}
                  style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                What was the immediate trigger or vulnerability?
                <input
                  required
                  placeholder="e.g. Extreme exhaustion, fight with partner, saw old friend…"
                  value={newSetback.trigger}
                  onChange={(e) => setNewSetback({ ...newSetback, trigger: e.target.value })}
                  style={{ width: '100%', height: 40, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                What were you feeling right before?
                <input
                  placeholder="e.g. Lonely, numb, overwhelmed, resentful…"
                  value={newSetback.feeling}
                  onChange={(e) => setNewSetback({ ...newSetback, feeling: e.target.value })}
                  style={{ width: '100%', height: 40, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                What did this teach you, and what is your compassionate plan forward?
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. In the future I will leave social events early when I am tired, and call my sister immediately…"
                  value={newSetback.learning}
                  onChange={(e) => setNewSetback({ ...newSetback, learning: e.target.value })}
                  style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: 10, marginTop: 4, font: 'inherit', fontSize: 12 }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ink)' }}>
                <input
                  type="checkbox"
                  checked={newSetback.reset_recovery_date}
                  onChange={(e) => setNewSetback({ ...newSetback, reset_recovery_date: e.target.checked })}
                />
                Reset my start counter to this date (optional; your past milestones remain preserved).
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" onClick={() => setSetbackModalOpen(false)} style={{ border: 0, background: 'none', color: 'var(--muted)', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="checkin-button" style={{ width: 'auto', padding: '0 18px', background: 'var(--sage)' }} disabled={busy}>
                  {busy ? 'Saving…' : 'Save Reflection & Keep Moving Forward'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* ONBOARDING MODAL (8 STEPS) */}
      {onboardingOpen && (
        <div className="modal-backdrop onboarding-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setOnboardingOpen(false)}>
          <section className="onboarding-modal" role="dialog" aria-modal="true">
            <button className="modal-close" aria-label="Close" onClick={() => setOnboardingOpen(false)}><X size={20} /></button>
            <div className="onboarding-progress"><span style={{ width: `${(onboardingStep + 1) * 12.5}%` }} /></div>

            {/* Step 0: Welcome */}
            {onboardingStep === 0 && (
              <div className="onboarding-step" style={{ textAlign: 'center' }}>
                <img src="/reclaim-logo.jpg" alt="RECLAIM" style={{ width: 84, height: 84, borderRadius: 20, margin: '0 auto 16px', display: 'block', objectFit: 'cover', boxShadow: '0 8px 24px rgba(0,0,0,0.18)' }} />
                <p className="card-label">STEP 1 OF 8 · WELCOME TO RECLAIM</p>
                <h2>A Space for Your Healing</h2>
                <p>Welcome to RECLAIM. This is a non-judgmental space where you can work toward a healthier, grounded life at your own pace. You are not broken, and you are not judged here.</p>
                <div style={{ background: '#f5faf5', border: '1px solid #d8ebd7', borderRadius: 12, padding: 16 }}>
                  <strong style={{ color: 'var(--teal)', fontSize: 13 }}>Our Promise to You:</strong>
                  <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12.5, color: '#3b4e43', lineHeight: 1.6 }}>
                    <li>No public exposure of your identity or personal struggles.</li>
                    <li>No shaming, guilt-trips, or punishment for setbacks.</li>
                    <li>Compassionate, evidence-based coping tools available 24/7.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Step 1: Addiction Categories */}
            {onboardingStep === 1 && (
              <div className="onboarding-step">
                <p className="card-label">STEP 2 OF 8 · RECOVERY SCOPE</p>
                <h2>What forms of addiction are you addressing?</h2>
                <p>Select all that apply. RECLAIM treats every individual with customized compassion without treating all habits as identical conditions.</p>
                <div className="recovery-options">
                  {[
                    'Alcohol', 'Drugs or substances', 'Cigarette & nicotine', 'Gambling',
                    'Pornography / compulsive sexual behaviour', 'Social media & digital dependency',
                    'Gaming addiction', 'Other compulsive behavior'
                  ].map((cat) => {
                    const sel = profile.categories.includes(cat)
                    return (
                      <button
                        key={cat}
                        className={sel ? 'selected' : ''}
                        onClick={() => setProfile((p) => ({
                          ...p,
                          categories: sel ? p.categories.filter((x) => x !== cat) : [...p.categories, cat]
                        }))}
                      >
                        {sel && <Check size={14} />}
                        <span>{cat}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Recovery Goal & Date */}
            {onboardingStep === 2 && (
              <div className="onboarding-step">
                <p className="card-label">STEP 3 OF 8 · INTENTION</p>
                <h2>What would you like to work toward?</h2>
                <p>Choose what feels honest today. You can adjust this anytime.</p>
                <div className="goal-options">
                  {[
                    'I want complete abstinence / stop fully',
                    'I want harm reduction & mindful reduction',
                    'I want help understanding my triggers',
                    'I want immediate coping tools for cravings',
                    'I am preparing to speak with a professional'
                  ].map((g) => (
                    <button
                      key={g}
                      className={profile.recovery_goal === g ? 'selected' : ''}
                      onClick={() => setProfile({ ...profile, recovery_goal: g })}
                    >
                      <span>{g}</span>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </div>

                {(profile.categories.includes('Alcohol') || profile.categories.includes('Drugs or substances')) && (
                  <div className="medical-caution">
                    <strong>Important Clinical Safety Note:</strong> High-volume physical dependence on alcohol or sedatives carries severe risks of seizure or delirium tremens if stopped abruptly without medical supervision. Please seek professional medical detox evaluation.
                  </div>
                )}

                <label className="recovery-date-label">
                  Recovery Start Date (optional)
                  <input
                    type="date"
                    value={profile.recovery_start}
                    onChange={(e) => setProfile({ ...profile, recovery_start: e.target.value })}
                  />
                  <small>Use a date that feels meaningful. Days are milestones, not a measure of your worth.</small>
                </label>
              </div>
            )}

            {/* Step 3: Understanding Triggers */}
            {onboardingStep === 3 && (
              <div className="onboarding-step">
                <p className="card-label">STEP 4 OF 8 · TRIGGERS &amp; PATTERNS</p>
                <h2>What situations usually make urges harder?</h2>
                <p>Understanding your common cues helps the AI Companion guide you before cravings peak.</p>
                <div className="trigger-options">
                  {['Stress', 'Loneliness', 'Exhaustion & Poor Sleep', 'Work conflict', 'Boredom', 'Social situations', 'Financial worries', 'None right now'].map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={profile.triggers.includes(item) ? 'selected' : ''}
                      onClick={() => setProfile((prev) => ({
                        ...prev,
                        triggers: prev.triggers.includes(item) ? prev.triggers.filter((t) => t !== item) : [...prev.triggers, item]
                      }))}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Life Rebuilding Priorities */}
            {onboardingStep === 4 && (
              <div className="onboarding-step">
                <p className="card-label">STEP 5 OF 8 · LIFE REBUILDING</p>
                <h2>What areas do you want to reconstruct?</h2>
                <p>Recovery is having something meaningful to return to. Choose what matters most to your future.</p>
                <div className="recovery-options">
                  {['Health & Body movement', 'Sleep & Rest routines', 'Restoring family trust', 'Debt & Financial healing', 'Reading & Skill learning', 'Career & Productivity'].map((area) => (
                    <button key={area} className="selected" style={{ cursor: 'default' }}>
                      <Check size={14} /> <span>{area}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 5: Financial & Time Savings Inputs */}
            {onboardingStep === 5 && (
              <div className="onboarding-step">
                <p className="card-label">STEP 6 OF 8 · RECLAIMING RESOURCES</p>
                <h2>Calculate the Life Value You Reclaim</h2>
                <p>Addiction drains money and hours. By tracking your daily avoided expenditure, RECLAIM celebrates the concrete resources you reclaim.</p>
                <div style={{ display: 'grid', gap: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Average daily spending on the habit ($)
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={profile.daily_cost}
                        onChange={(e) => setProfile({ ...profile, daily_cost: parseFloat(e.target.value) || 0 })}
                        style={{ height: 42, width: 140, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px' }}
                      />
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>e.g. $15 for drinks/packs, $50+ for gambling</span>
                    </div>
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Average daily hours lost to the habit
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        max="24"
                        value={profile.daily_hours}
                        onChange={(e) => setProfile({ ...profile, daily_hours: parseFloat(e.target.value) || 0 })}
                        style={{ height: 42, width: 140, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px' }}
                      />
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>e.g. 2 to 4 hours per day</span>
                    </div>
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    Your Core "Why" Anchor (surfaced in Craving SOS)
                    <textarea
                      rows={3}
                      value={profile.why_reclaim}
                      onChange={(e) => setProfile({ ...profile, why_reclaim: e.target.value })}
                      placeholder="Why do you want to reclaim your life? (e.g. My health, my children, waking up clear-headed…)"
                      style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: 10, marginTop: 4, font: 'inherit', fontSize: 12 }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Step 6: Notification Preferences */}
            {onboardingStep === 6 && (
              <div className="onboarding-step">
                <p className="card-label">STEP 7 OF 8 · NOTIFICATION PRIVACY</p>
                <h2>Protecting Your Privacy on Lock Screens</h2>
                <p>Notifications should never compromise your recovery privacy when your phone is in public view.</p>
                <div style={{ display: 'grid', gap: 14 }}>
                  <div style={{ background: '#f5faf5', border: '1px solid #d8ebd7', borderRadius: 12, padding: 16 }}>
                    <strong style={{ color: 'var(--teal)', fontSize: 13 }}>Privacy Mode Active by Default:</strong>
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: '#44564b' }}>
                      All lock-screen notifications show neutral, supportive reminders (e.g., "RECLAIM: Take a moment for yourself") rather than displaying sensitive habit details.
                    </p>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--ink)' }}>
                    <input
                      type="checkbox"
                      checked={notificationPrefs.privacy_mode}
                      onChange={(e) => setNotificationPrefs({ ...notificationPrefs, privacy_mode: e.target.checked })}
                    />
                    Enable Discreet Lock-Screen Privacy Mode
                  </label>
                </div>
              </div>
            )}

            {/* Step 7: Consent & Final Confirmation */}
            {onboardingStep === 7 && (
              <div className="onboarding-step">
                <p className="card-label">STEP 8 OF 8 · PRIVACY PROMISE</p>
                <h2>You Are in Full Control</h2>
                <p>Your recovery profile is saved exclusively to your account. You can export or delete your records at any time from Privacy controls.</p>
                <div className="onboarding-privacy">
                  <ShieldCheck size={22} />
                  <span>No data is sent to employers, insurance, or contacts without your explicit instruction. This local build operates securely and privately.</span>
                </div>
              </div>
            )}

            <div className="onboarding-actions">
              <button
                className="onboarding-back"
                onClick={() => setOnboardingStep((s) => Math.max(0, s - 1))}
                disabled={onboardingStep === 0}
              >
                Back
              </button>
              <button
                className="onboarding-next"
                disabled={busy}
                onClick={async () => {
                  if (onboardingStep === 7) {
                    setBusy(true)
                    try {
                      await api('/recovery/profile', { method: 'PUT', body: profile })
                      await api('/notifications/preferences', { method: 'PUT', body: notificationPrefs })
                      setOnboardingOpen(false)
                      showToast('Recovery plan successfully saved.')
                    } catch (err) { setDataError(err.message) }
                    finally { setBusy(false) }
                  } else {
                    setOnboardingStep((s) => s + 1)
                  }
                }}
              >
                {onboardingStep === 7 ? 'Save Recovery Plan' : 'Continue'} <ChevronRight size={16} />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Toast Notification */}
      {toast && <div className="toast"><Check size={16} /> {toast}</div>}

      {/* Mobile Drawer Menu */}
      {mobileMoreOpen && (
        <div className="mobile-more-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setMobileMoreOpen(false)}>
          <section className="mobile-more-panel" aria-label="More sections">
            <div className="mobile-more-heading">
              <strong>More in RECLAIM</strong>
              <button aria-label="Close menu" onClick={() => setMobileMoreOpen(false)}><X size={18} /></button>
            </div>
            {navItems.filter(({ label }) => !['Home', 'AI Companion', 'My Progress', 'SOS'].includes(label)).map(({ label, icon: Icon }) => (
              <button key={label} onClick={() => { setActiveNav(label); setMobileMoreOpen(false) }}>
                <Icon size={18} />
                <span>{label}</span>
                <ChevronRight size={16} />
              </button>
            ))}
          </section>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.filter(({ label }) => ['Home', 'AI Companion', 'My Progress', 'SOS'].includes(label)).map(({ label, icon: Icon }) => (
          <button
            key={label}
            className={activeNav === label ? 'active' : ''}
            onClick={() => label === 'SOS' ? setSosOpen(true) : setActiveNav(label)}
          >
            <Icon size={20} />
            <span>{label === 'AI Companion' ? 'AI' : label === 'My Progress' ? 'Progress' : label}</span>
          </button>
        ))}
        <button
          className={mobileMoreOpen || !['Home', 'AI Companion', 'My Progress', 'SOS'].includes(activeNav) ? 'active' : ''}
          onClick={() => setMobileMoreOpen((o) => !o)}
        >
          <MoreHorizontal size={20} />
          <span>More</span>
        </button>
      </nav>

      {/* Shared Modals for App */}
      {renderVolunteerModal()}
      {renderMotivationalModal()}
    </div>
  )
}
