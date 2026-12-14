import { useEffect, useState, useRef } from 'react'
import {
  Home, MessageCircle, ChartNoAxesCombined, Users, LifeBuoy, Heart,
  Settings, ChevronRight, Flame, Check, ArrowUpRight, BookOpen,
  Target, Plus, X, Wind, ShieldCheck,
  Sparkles, MoreHorizontal, Send, Phone, AlertCircle,
  RefreshCw, MessageSquare, Award, Compass, Eye, Globe,
  ChevronDown, ShieldAlert, Activity, Search, Video, Calendar, Music, Play, Pause, Volume2, Bell, Clock, Navigation, Menu
} from 'lucide-react'
import { api } from './api'
import './reclaim.css'
import {
  TRANSLATIONS,
  LANG_OPTIONS,
  PILLARS_BY_LANG,
  FAQ_BY_LANG,
  MILESTONES_BY_LANG,
  AI_MODES_BY_LANG,
  PUBLIC_PAGES_LIST,
  HOW_IT_WORKS_BY_LANG,
  FEATURES_BY_LANG,
  ADDICTION_CATEGORIES_BY_LANG,
} from './translations'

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

// =========================================================================
// REAL ADDICTION, COUNSELLING & MOTIVATIONAL SOURCES + SOULFUL MEDIA GALLERY
// =========================================================================
const REAL_COUNSELLING_SOURCES = [
  {
    id: 'who-mhgap',
    org: 'World Health Organization (WHO)',
    title: 'Mental Health & Substance Use Recovery Guidelines',
    topic: 'Clinical Counselling & Self-Help',
    url: 'https://www.who.int/teams/mental-health-and-substance-use/treatment-care',
    desc: 'Evidence-based global guidance on overcoming substance dependence, relapse prevention, and community counselling.'
  },
  {
    id: 'nida-science',
    org: 'National Institute on Drug Abuse (NIDA)',
    title: 'Drugs, Brains, and Behavior: The Science of Addiction',
    topic: 'Neurobiology & Education',
    url: 'https://nida.nih.gov/publications/drugs-brains-behavior-science-addiction/preface',
    desc: 'Peer-reviewed scientific explanation of how addiction affects brain circuits and how healing restores neuroplasticity.'
  },
  {
    id: 'samhsa-recovery',
    org: 'SAMHSA',
    title: 'Recovery and Recovery Support Resources',
    topic: 'Motivational & Peer Support',
    url: 'https://www.samhsa.gov/find-help/recovery',
    desc: 'Practical recovery pillars: Health, Home, Purpose, and Community — verified tools for long-term freedom.'
  },
  {
    id: 'smart-recovery',
    org: 'SMART Recovery',
    title: '4-Point Program & Urge Coping Worksheets',
    topic: 'CBT Counselling Tools',
    url: 'https://smartrecovery.org/toolbox',
    desc: 'Cognitive-behavioral tools for building motivation, coping with urges, and managing thoughts and feelings.'
  },
  {
    id: 'friendship-bench',
    org: 'Friendship Bench Zimbabwe',
    title: 'Community Problem-Solving Counselling',
    topic: 'Local Zimbabwe Counselling',
    url: 'https://www.friendshipbenchzimbabwe.org/',
    desc: 'Evidence-based talk therapy rooted in Zimbabwean communities for depression, anxiety, and substance stress.'
  }
]

const SOULFUL_MEDIA_GALLERY = [
  {
    id: 'video-johann-hari',
    type: 'video',
    title: 'Everything You Think You Know About Addiction Is Wrong',
    creator: 'Johann Hari · TED Talk',
    duration: '14:42',
    embedUrl: 'https://www.youtube.com/embed/PY9DcIMGxMs',
    desc: 'A deeply human talk on why connection — not isolation — is the true opposite of addiction.'
  },
  {
    id: 'video-gabor-mate',
    type: 'video',
    title: 'What Causes Addiction & How Compassionate Healing Works',
    creator: 'Dr. Gabor Maté · Trauma & Recovery',
    duration: '12:18',
    embedUrl: 'https://www.youtube.com/embed/ys6TCO_olOc',
    desc: 'Understanding emotional pain behind cravings and how self-compassion rewires recovery.'
  },
  {
    id: 'video-huberman-dopamine',
    type: 'video',
    title: 'Controlling Your Dopamine for Motivation & Focus',
    creator: 'Dr. Andrew Huberman · Stanford Neuroscience',
    duration: '18:05',
    embedUrl: 'https://www.youtube.com/embed/QmOF0crdyRU',
    desc: 'Science-backed methods to reset baseline dopamine and overcome compulsive craving loops.'
  },
  {
    id: 'melody-432hz-peace',
    type: 'melody',
    title: '432 Hz Deep Soul Calm & Craving Release',
    creator: 'RECLAIM Sound Sanctuary',
    duration: 'Continuous',
    freqs: [216, 272.16, 324, 432],
    tempoMs: 2600,
    desc: 'Warm harmonic drones tuned to 432 Hz to quiet nervous-system agitation and soothe the soul.'
  },
  {
    id: 'melody-rain-piano',
    type: 'melody',
    title: 'Gentle Morning Hope (Pentatonic Healing Melody)',
    creator: 'RECLAIM Sound Sanctuary',
    duration: 'Continuous',
    freqs: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    tempoMs: 1400,
    desc: 'Soft pentatonic chimes designed to anchor your breath and remind your heart that today is a fresh start.'
  },
  {
    id: 'melody-breath-528',
    type: 'melody',
    title: '528 Hz Heart-Space Renewal & Grounding',
    creator: 'RECLAIM Sound Sanctuary',
    duration: 'Continuous',
    freqs: [264, 396, 528, 660],
    tempoMs: 2200,
    desc: 'Resonant meditation tones for deep evening reflection, forgiveness, and peaceful sleep.'
  }
]

const DAILY_QUOTE_MEDIA = [
  {
    title: 'Daily Soul Affirmation: You Are Stronger Than This Wave',
    quote: 'Addiction promises comfort and delivers chains. Recovery feels hard for a moment, and delivers your whole life back. Breathe in courage; breathe out the past.',
    speaker: 'RECLAIM Daily Voice',
    freqs: [261.63, 329.63, 392.0, 523.25]
  },
  {
    title: 'Daily Recovery Anchor: One Hour, One Victory',
    quote: 'You do not have to conquer the next ten years today. You only have to protect this hour with dignity, water, breath, and truth.',
    speaker: 'RECLAIM Daily Voice',
    freqs: [293.66, 349.23, 440.0, 587.33]
  },
  {
    title: 'Daily Healing Melody & Word: Connection Over Isolation',
    quote: 'Shame grows in silence, and healing grows in honest connection. Reach out, speak truth, and let your soul rest in peace tonight.',
    speaker: 'RECLAIM Daily Voice',
    freqs: [220.0, 277.18, 329.63, 440.0]
  }
]

const navItems = [
  { id: 'Home', labelKey: 'nav_home', label: 'Home', icon: Home },
  { id: 'Craving Tracker', labelKey: 'nav_craving', label: 'Craving Tracker', icon: Flame },
  { id: 'My Framework', labelKey: 'nav_framework', label: 'My Framework', icon: Target },
  { id: 'AI Companion', labelKey: 'nav_ai', label: 'AI Companion', icon: MessageCircle },
  { id: 'My Progress', labelKey: 'nav_progress', label: 'My Progress', icon: ChartNoAxesCombined },
  { id: 'Community', labelKey: 'nav_community', label: 'Community', icon: Users },
  { id: 'Journal', labelKey: 'nav_journal', label: 'Journal', icon: BookOpen },
  { id: 'Learning', labelKey: 'nav_learning', label: 'Learning', icon: BookOpen },
  { id: 'My Life', labelKey: 'nav_life', label: 'My Life', icon: Compass },
  { id: 'Family Support', labelKey: 'nav_family', label: 'Family Support', icon: Heart },
  { id: 'Workplace', labelKey: 'nav_workplace', label: 'Workplace', icon: Globe },
  { id: 'Support', labelKey: 'nav_support', label: 'Support', icon: ShieldCheck },
  { id: 'Privacy', labelKey: 'nav_privacy', label: 'Privacy', icon: Settings },
  { id: 'SOS', labelKey: 'nav_sos', label: 'SOS', icon: LifeBuoy },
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

const PILLAR_ICONS = [Flame, Heart, Users, BookOpen, Compass, LifeBuoy]

const currentDateLabel = (langCode = 'en') => {
  const d = new Date()
  const days = {
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    sn: ['Svondo', 'Muvhuro', 'Chipiri', 'Chitatu', 'China', 'Chishanu', 'Mugovera'],
    nd: ['ISonto', 'UMvulo', 'ULwesibili', 'ULwesithathu', 'ULwesine', 'ULwesihlanu', 'UMgqibelo'],
    zu: ['ISonto', 'UMsombuluko', 'ULwesibili', 'ULwesithathu', 'ULwesine', 'ULwesihlanu', 'UMgqibelo'],
  }
  const months = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    sn: ['Ndira', 'Kukadzi', 'Kurume', 'Kubvumbi', 'Chivabvu', 'Chikumi', 'Chikunguru', 'Nyamavhuvhu', 'Gunyana', 'Gumiguru', 'Mbudzi', 'Zvita'],
    nd: ['Zibandlela', 'Nhlolanja', 'Mbimbitho', 'Mabasa', 'Nkwenkwezi', 'Nhlangula', 'Ntulikazi', 'Ncwabakazi', 'Mpandula', 'Mfumfu', 'Lwezi', 'Mpalakazi'],
    zu: ['Masingana', 'Nhlolanja', 'Ndasa', 'Mbasa', 'Nhlaba', 'Nhlangulana', 'Ntulikazi', 'Ncwaba', 'Mandulo', 'Mfumfu', 'Lwezi', 'Zibandlela'],
  }
  const l = days[langCode] ? langCode : 'en'
  return `${days[l][d.getDay()]}, ${d.getDate()} ${months[l][d.getMonth()]}`.toUpperCase()
}

const calculateDays = (dateStr) => {
  if (!dateStr) return null
  const start = new Date(`${dateStr}T00:00:00`)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((now.getTime() - start.getTime()) / 86400000))
}

const toList = (value) => (Array.isArray(value) ? value : [])
const toObject = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : null)

const normalizeCheckinAnalytics = (value) => {
  const o = toObject(value)
  if (!o) return null
  return {
    ...o,
    total_checkins: o.total_checkins ?? o.total ?? 0,
    every_time: toList(o.every_time),
    daily: toList(o.daily),
    weekly: toList(o.weekly),
    monthly: toList(o.monthly),
    mood_distribution: toObject(o.mood_distribution) || {},
  }
}

const normalizeDashboardAnalytics = (value) => {
  const o = toObject(value)
  if (!o) return null
  return {
    ...o,
    checkin_trend: toList(o.checkin_trend),
    goals: toObject(o.goals) || { completed: 0, total: 0 },
    craving_summary: toObject(o.craving_summary) || { total: 0, avg_intensity: 0 },
    recovery_plans: toList(o.recovery_plans),
  }
}

const normalizeCravingAnalytics = (value) => {
  const o = toObject(value)
  if (!o) return null
  return {
    ...o,
    top_triggers: toList(o.top_triggers),
    top_emotions: toList(o.top_emotions),
    top_coping: toList(o.top_coping),
    outcome_breakdown: toObject(o.outcome_breakdown) || {},
  }
}

export default function App() {
  // ── Language / i18n ─────────────────────────────────────────────────────
  const [lang, setLang] = useState(() => localStorage.getItem('rcl_lang') || 'en')
  const t = (key, fallback) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key
  const switchLang = (code) => { setLang(code); localStorage.setItem('rcl_lang', code) }

  const pillars = (PILLARS_BY_LANG[lang] || PILLARS_BY_LANG.en).map((p, idx) => ({ ...p, icon: PILLAR_ICONS[idx] || Flame }))
  const faqItems = FAQ_BY_LANG[lang] || FAQ_BY_LANG.en
  const milestones = MILESTONES_BY_LANG[lang] || MILESTONES_BY_LANG.en
  const aiModes = AI_MODES_BY_LANG[lang] || AI_MODES_BY_LANG.en
  const howItWorks = HOW_IT_WORKS_BY_LANG[lang] || HOW_IT_WORKS_BY_LANG.en
  const featuresList = FEATURES_BY_LANG[lang] || FEATURES_BY_LANG.en
  const addictionCategories = ADDICTION_CATEGORIES_BY_LANG[lang] || ADDICTION_CATEGORIES_BY_LANG.en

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
  const [publicMenuOpen, setPublicMenuOpen] = useState(false)

  // Modals for Anti-Addiction Conviction & Volunteer Profiles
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
  const [adminProviders, setAdminProviders] = useState([])
  const [staffSearch, setStaffSearch] = useState('')
  const [staffModalOpen, setStaffModalOpen] = useState(false)
  const [editingStaffId, setEditingStaffId] = useState(null)
  const [staffForm, setStaffForm] = useState({
    name: '',
    category: 'Professional Counselor',
    location: 'Harare, Zimbabwe',
    phone: '',
    website: '',
    hours: 'Available on request',
    notes: ''
  })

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

  // 7. Mood Analytics Dashboard (Every time, Day, Week, Month)
  const [checkinAnalytics, setCheckinAnalytics] = useState(null)
  const [moodDashTab, setMoodDashTab] = useState('every_time')

  // 8. 1-on-1 Appointments & Embedded In-App Video Counselling
  const [appointments, setAppointments] = useState([])
  const [appointmentForm, setAppointmentForm] = useState(() => ({
    provider_id: null,
    provider_name: '',
    provider_category: 'Professional Counselor',
    scheduled_date: new Date().toISOString().slice(0, 10),
    scheduled_time: '14:00',
    platform: 'reclaim_video',
    topic: '',
    notes: ''
  }))
  const [bookingModalOpen, setBookingModalOpen] = useState(false)
  const [activeVideoSession, setActiveVideoSession] = useState(null)

  // 9. Real-time InDrive-style Counsellor Map
  const [liveProviders, setLiveProviders] = useState([])
  const [userCoords, setUserCoords] = useState({ lat: -17.8252, lng: 31.0335 })
  const [selectedLiveProvider, setSelectedLiveProvider] = useState(null)
  const mapContainerRef = useRef(null)
  const leafletMapRef = useRef(null)

  // 10. Multi-channel Notification Logs & Soulful Media Audio Engine
  const [notifLogs, setNotifLogs] = useState([])
  const [activeMelodyId, setActiveMelodyId] = useState(null)
  const [speakingQuote, setSpeakingQuote] = useState(false)
  const audioCtxRef = useRef(null)
  const audioTimerRef = useRef(null)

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
        if (u && u.id) {
          setUser(u)
          setViewMode('app')
        } else {
          setViewMode('public')
        }
      })
      .catch(() => {
        setViewMode('public')
      })
      .finally(() => setAuthReady(true))

    // Load public stats and providers
    api('/public/stats').then((d) => { const o = toObject(d); if (o) setPublicStats((prev) => ({ ...prev, ...o })) }).catch(() => {})
    api('/providers').then((d) => setProviders(toList(d))).catch(() => {})
    api('/family/resources').then((d) => { const o = toObject(d); if (o) setFamilyResources({ topics: toList(o.topics) }) }).catch(() => {})
    api('/workplace/resources').then((d) => { const o = toObject(d); if (o) setWorkplaceResources({ ...o, modules: toList(o.modules), referral_resources: toList(o.referral_resources) }) }).catch(() => {})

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
      const asList = (value) => (Array.isArray(value) ? value : [])
      const asObject = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : null)
      const checkinList = asList(savedCheckins)
      setCheckins(checkinList)
      setJournals(asList(savedJournals))
      setGoals(asList(savedGoals))
      setContacts(asList(savedContacts))
      setPosts(asList(savedPosts))
      const profileData = asObject(savedProfile)
      if (profileData) setProfile((prev) => ({ ...prev, ...profileData, categories: toList(profileData.categories), triggers: toList(profileData.triggers) }))
      setHabits(asList(savedHabits))
      setSetbacks(asList(savedSetbacks))
      setAiMessages(asList(savedAiHistory))
      setLearningCompleted(asList(savedLearning).map((l) => l.lesson_id))
      const prefsData = asObject(savedPrefs)
      if (prefsData) setNotificationPrefs((prev) => ({ ...prev, ...prefsData }))

      const todayStr = new Date().toDateString()
      const todaysCheckin = checkinList.find((c) => new Date(c.created_at).toDateString() === todayStr)
      if (todaysCheckin) {
        setSelectedMood(todaysCheckin.mood)
        setCraving(todaysCheckin.craving)
        setStress(todaysCheckin.stress)
        setSleep(todaysCheckin.sleep)
        setCheckinTriggers(todaysCheckin.triggers ? todaysCheckin.triggers.split(',') : [])
      }

      // Extension modules data
      api('/cravings').then((data) => { if (active && Array.isArray(data)) setCravings(data) }).catch(() => {})
      api('/cravings/analytics').then((data) => { if (active) setCravingAnalytics(normalizeCravingAnalytics(data)) }).catch(() => {})
      api('/recovery/plans').then((data) => { if (active && Array.isArray(data)) setRecoveryPlans(data) }).catch(() => {})
      api('/recovery/self-assessment').then((data) => { if (active && Array.isArray(data)) setSelfAssessments(data) }).catch(() => {})
      api('/recovery/warning-signs').then((data) => { if (active && Array.isArray(data)) setWarningSigns(data) }).catch(() => {})
      api('/family/plan').then((p) => { if (active && p && p.focus_area) { setFamilyPlan(p); setFamilyPlanForm(p) } }).catch(() => {})
      api('/analytics/dashboard').then((data) => { if (active) setDashboardAnalytics(normalizeDashboardAnalytics(data)) }).catch(() => {})
      api('/checkins/analytics').then((data) => { if (active) setCheckinAnalytics(normalizeCheckinAnalytics(data)) }).catch(() => {})
      api('/appointments').then((data) => { if (active && Array.isArray(data)) setAppointments(data) }).catch(() => {})
      api('/notifications/logs').then((data) => { if (active && Array.isArray(data)) setNotifLogs(data) }).catch(() => {})
    }).catch((err) => {
      if (active) setDataError(err.message)
    })
    return () => { active = false }
  }, [user])

  // Real-time InDrive-style Counsellor Map (Leaflet)
  useEffect(() => {
    if (activeNav !== 'Support') {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove()
        leafletMapRef.current = null
      }
      return
    }
    let cancelled = false
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!cancelled) setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        },
        () => {}
      )
    }
    ;(async () => {
      try {
        const [{ default: L }] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])
        if (cancelled) return
        const list = await api(`/providers/live?lat=${userCoords.lat}&lng=${userCoords.lng}`)
        if (cancelled) return
        setLiveProviders(toList(list))
        if (!mapContainerRef.current) return
        if (leafletMapRef.current) {
          leafletMapRef.current.remove()
          leafletMapRef.current = null
        }
        const map = L.map(mapContainerRef.current).setView([userCoords.lat, userCoords.lng], 12)
        leafletMapRef.current = map
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 18
        }).addTo(map)

        L.circleMarker([userCoords.lat, userCoords.lng], {
          radius: 9,
          fillColor: '#4e745e',
          color: '#ffffff',
          weight: 3,
          opacity: 1,
          fillOpacity: 0.95
        }).addTo(map).bindPopup('<strong>You are here</strong>')

        toList(list).forEach((prov) => {
          if (prov.lat == null || prov.lng == null) return
          const markerIcon = L.divIcon({
            className: 'custom-counsellor-pin',
            html: `<div style="background:${prov.online_now ? '#16a34a' : '#65786d'};color:#fff;padding:4px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.28);border:2px solid #fff;">${prov.online_now ? '● ' : ''}${(prov.name || '').split(' ')[0]} · ${prov.eta_mins || 10}m</div>`,
            iconSize: [110, 28],
            iconAnchor: [55, 14]
          })
          const m = L.marker([prov.lat, prov.lng], { icon: markerIcon }).addTo(map)
          m.bindPopup(
            `<div style="min-width:170px"><strong>${prov.name}</strong><br/><span style="font-size:11px;color:#52645a">${prov.category}</span><br/><span style="font-size:11px;color:#059669;font-weight:700">${prov.distance_km} km away · ${prov.eta_mins} min ETA · ★ ${prov.rating || 4.9}</span></div>`
          )
          m.on('click', () => setSelectedLiveProvider(prov))
        })
      } catch {
        /* Map or live counsellor data unavailable - fail quietly */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [activeNav, userCoords.lat, userCoords.lng])

  useEffect(() => {
    return () => {
      if (audioTimerRef.current) clearInterval(audioTimerRef.current)
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {})
    }
  }, [])

  const stopHealingMelody = () => {
    if (audioTimerRef.current) {
      clearInterval(audioTimerRef.current)
      audioTimerRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    setActiveMelodyId(null)
  }

  const toggleHealingMelody = (item) => {
    if (activeMelodyId === item.id) {
      stopHealingMelody()
      return
    }
    stopHealingMelody()
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      const ctx = new AudioCtx()
      audioCtxRef.current = ctx
      const freqs = item.freqs || [261.63, 329.63, 392.0, 523.25]
      let step = 0
      const playNote = () => {
        if (!audioCtxRef.current) return
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freqs[step % freqs.length], ctx.currentTime)
        gain.gain.setValueAtTime(0.001, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.35)
        gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 2.2)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 2.3)
        step += 1
      }
      playNote()
      audioTimerRef.current = setInterval(playNote, item.tempoMs || 1800)
      setActiveMelodyId(item.id)
    } catch {
      showToast('Audio playback is not supported in this browser.')
    }
  }

  const toggleSpeakDailyQuote = (quoteObj) => {
    if (!('speechSynthesis' in window)) {
      showToast('Voice playback is not supported in this browser.')
      return
    }
    if (speakingQuote) {
      window.speechSynthesis.cancel()
      setSpeakingQuote(false)
      return
    }
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(`${quoteObj.title}. ${quoteObj.quote}`)
    utter.rate = 0.92
    utter.pitch = 1.0
    utter.onend = () => setSpeakingQuote(false)
    utter.onerror = () => setSpeakingQuote(false)
    setSpeakingQuote(true)
    window.speechSynthesis.speak(utter)
  }

  // Load admin data when switching to admin view
  useEffect(() => {
    if (viewMode !== 'admin' || !user || user.role !== 'admin') return
    api('/admin/overview').then((d) => { const o = toObject(d); if (o) setAdminOverview(o) }).catch(() => {})
    api('/admin/reports').then((d) => setAdminReports(toList(d))).catch(() => {})
    api('/admin/users').then((d) => setAdminUsers(toList(d))).catch(() => {})
    api('/admin/audit-logs').then((d) => setAdminAuditLogs(toList(d))).catch(() => {})
    api('/admin/settings').then((d) => { const o = toObject(d); if (o) setAdminSettings(o) }).catch(() => {})
    api('/admin/providers').then((d) => setAdminProviders(toList(d))).catch(() => {})
  }, [viewMode, user])

  // Trap keyboard focus inside the open modal dialog
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Tab') return
      const dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]')
      const dialog = dialogs[dialogs.length - 1]
      if (!dialog) return
      const focusable = dialog.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])')
      const visible = Array.from(focusable).filter((el) => el.getClientRects().length > 0)
      if (!visible.length) return
      const first = visible[0]
      const last = visible[visible.length - 1]
      if (!dialog.contains(document.activeElement)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  // Restore focus to the trigger element when the last modal closes
  useEffect(() => {
    let lastTrigger = null
    let hadDialog = false
    const observer = new MutationObserver(() => {
      const hasDialog = !!document.querySelector('[role="dialog"][aria-modal="true"]')
      if (hasDialog && !hadDialog) {
        lastTrigger = document.activeElement
      } else if (!hasDialog && hadDialog && lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus()
        lastTrigger = null
      }
      hadDialog = hasDialog
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  // Close the top-most modal/drawer on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (sosOpen) setSosOpen(false)
      else if (onboardingOpen) setOnboardingOpen(false)
      else if (motivationalModalOpen) setMotivationalModalOpen(false)
      else if (volunteerModalOpen) setVolunteerModalOpen(false)
      else if (setbackModalOpen) setSetbackModalOpen(false)
      else if (bookingModalOpen) setBookingModalOpen(false)
      else if (staffModalOpen) setStaffModalOpen(false)
      else if (activeLesson) setActiveLesson(null)
      else if (mobileMoreOpen) setMobileMoreOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sosOpen, onboardingOpen, motivationalModalOpen, volunteerModalOpen, setbackModalOpen, bookingModalOpen, staffModalOpen, activeLesson, mobileMoreOpen])

  // Scroll chat to bottom
  // Clear transient error banner on navigation
  useEffect(() => {
    setDataError('')
  }, [activeNav])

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

  // One-click demo entry: no password, no OTP, no onboarding
  const enterDemo = async () => {
    if (busy) return
    setBusy(true)
    setAuthError('')
    try {
      const demoUser = await api('/auth/demo', { method: 'POST' })
      setUser(demoUser)
      setViewMode('app')
    } catch (err) {
      setAuthError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const openNewStaffModal = () => {
    setEditingStaffId(null)
    setStaffForm({
      name: '',
      category: 'Professional Counselor',
      location: 'Harare, Zimbabwe',
      phone: '',
      website: '',
      hours: 'Available on request',
      notes: ''
    })
    setStaffModalOpen(true)
  }

  const openEditStaffModal = (staff) => {
    setEditingStaffId(staff.id)
    setStaffForm({
      name: staff.name || '',
      category: staff.category || 'Professional Counselor',
      location: staff.location || '',
      phone: staff.phone || '',
      website: staff.website || '',
      hours: staff.hours || 'Available on request',
      notes: staff.notes || ''
    })
    setStaffModalOpen(true)
  }

  const saveStaff = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const saved = editingStaffId
        ? await api(`/admin/providers/${editingStaffId}`, { method: 'PUT', body: staffForm })
        : await api('/admin/providers', { method: 'POST', body: staffForm })
      setAdminProviders((list) => editingStaffId
        ? list.map((item) => item.id === editingStaffId ? saved : item)
        : [saved, ...list])
      setStaffModalOpen(false)
      setEditingStaffId(null)
      showToast(editingStaffId ? 'Staff member updated.' : 'Staff member added.')
      api('/providers').then((d) => setProviders(toList(d))).catch(() => {})
    } catch (err) {
      setDataError(err.message)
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
      api('/providers').then((d) => setProviders(toList(d))).catch(() => {})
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
      api('/checkins/analytics').then((d) => setCheckinAnalytics(normalizeCheckinAnalytics(d))).catch(() => {})
      showToast('How you feel has been logged! You can update it anytime.')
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
        body: { message: text, mode: aiMode, language: lang || 'auto' },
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
      setPostCommentsMap((prev) => ({ ...prev, [postId]: toList(comments) }))
    } catch (err) {
      setDataError(err.message)
    }
  }

  const submitComment = async (postId) => {
    if (!commentInput.trim()) return
    try {
      const newC = await api(`/community/posts/${postId}/comments`, { method: 'POST', body: { body: commentInput.trim() } })
      setPostCommentsMap((prev) => ({ ...prev, [postId]: [...toList(prev[postId]), newC] }))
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
  const milestoneList = Array.isArray(milestones) ? milestones : []
  const checkinList = Array.isArray(checkins) ? checkins : []
  const nextMilestone = recoveryDays === null ? null : milestoneList.find((m) => m.days > recoveryDays) || null
  const daysToNextMilestone = nextMilestone && recoveryDays !== null ? nextMilestone.days - recoveryDays : null
  const todayCheckin = checkinList.find((c) => new Date(c.created_at).toDateString() === new Date().toDateString())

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
      api('/cravings/analytics').then((d) => setCravingAnalytics(normalizeCravingAnalytics(d))).catch(() => {})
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
      api('/cravings/analytics').then((d) => setCravingAnalytics(normalizeCravingAnalytics(d))).catch(() => {})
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
      api('/recovery/plans').then((d) => setRecoveryPlans(toList(d))).catch(() => {})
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
          steps: toList(p.steps).map((s) => s.id === stepId ? { ...s, completed: res.completed ? 1 : 0 } : s)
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
      setProviders(toList(results))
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
            background: 'linear-gradient(135deg, #10241c 0%, #193a2b 50%, #22503a 100%)',
            color: '#fff',
            border: '1px solid rgba(94, 234, 212, 0.3)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6)'
          }}
          role="dialog"
          aria-modal="true"
          aria-label={t('quote_title')}
        >
          <button className="modal-close" aria-label="Close" onClick={() => setMotivationalModalOpen(false)} style={{ color: '#8b9b91', background: 'rgba(255,255,255,0.08)' }}>
            <X size={18} />
          </button>
          <div style={{ background: 'rgba(94, 234, 212, 0.15)', border: '1px solid rgba(94, 234, 212, 0.4)', borderRadius: 20, padding: '6px 16px', display: 'inline-block', marginBottom: 18, fontSize: 11, fontWeight: 800, color: '#a9cdb4', letterSpacing: 1 }}>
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
          <small style={{ color: '#a9cdb4', fontWeight: 700, display: 'block', fontSize: 12 }}>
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
        <section className="onboarding-modal" style={{ maxWidth: 540 }} role="dialog" aria-modal="true" aria-label={t('volunteer_title')}>
          <button className="modal-close" aria-label="Close" onClick={() => setVolunteerModalOpen(false)}><X size={18} /></button>
          <h2>{t('volunteer_title')}</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 18px', lineHeight: 1.5 }}>
            {t('volunteer_desc')}
          </p>
          <form onSubmit={submitVolunteerProfile} style={{ display: 'grid', gap: 12 }}>
            <label>
              {t('volunteer_name')}
              <input
                required
                maxLength="120"
                value={volunteerForm.name}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, name: e.target.value })}
                placeholder={t('volunteer_name_placeholder')}
              />
            </label>
            <label>
              {t('volunteer_category')}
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
              {t('volunteer_location')}
              <input
                required
                maxLength="120"
                value={volunteerForm.location}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, location: e.target.value })}
                placeholder={t('volunteer_location_placeholder')}
              />
            </label>
            <label>
              {t('volunteer_phone')}
              <input
                maxLength="50"
                value={volunteerForm.phone}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, phone: e.target.value })}
                placeholder="+263 77 123 4567"
              />
            </label>
            <label>
              {t('volunteer_website')}
              <input
                maxLength="200"
                value={volunteerForm.website}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, website: e.target.value })}
                placeholder="https://..."
              />
            </label>
            <label>
              {t('volunteer_hours')}
              <input
                maxLength="100"
                value={volunteerForm.hours}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, hours: e.target.value })}
                placeholder={t('volunteer_hours_placeholder')}
              />
            </label>
            <label>
              {t('volunteer_notes')}
              <textarea
                rows={3}
                maxLength="1000"
                value={volunteerForm.notes}
                onChange={(e) => setVolunteerForm({ ...volunteerForm, notes: e.target.value })}
                placeholder={t('volunteer_notes_placeholder')}
              />
            </label>
            {dataError && <div className="global-error"><span>{dataError}</span><button type="button" onClick={() => setDataError('')} style={{ border: 0, background: 'transparent', color: '#b91c1c', cursor: 'pointer', padding: 2 }}><X size={16} /></button></div>}
            <button className="auth-submit" disabled={busy}>
              {busy ? t('submitting') : t('submit_profile')} <ChevronRight size={17} />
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
              <p className="card-label" style={{ color: '#c85a49' }}>{t('sos_kicker')}</p>
              <h2 id="sos-modal-title">{t('sos_title')}</h2>
              <p>{t('sos_sub')}</p>
            </div>
          </div>

          <div className="sos-urgent" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertCircle size={15} color="#c85a49" />
              <strong style={{ fontSize: 12, color: '#984f41' }}>{t('sos_medical_title')}</strong>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 11.5, color: '#825a50' }}>
              {t('sos_warning')}
            </p>
          </div>

          {profile && profile.why_reclaim && (
            <div style={{ background: '#f5faf4', border: '1px solid #d4ebd2', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
              <p className="card-label" style={{ color: 'var(--sage-dark)', margin: '0 0 3px' }}>{t('sos_manifesto_kicker')}</p>
              <p style={{ margin: 0, fontStyle: 'italic', fontSize: 13, color: '#314e3e' }}>"{profile.why_reclaim}"</p>
            </div>
          )}

          <div className="sos-tabs">
            <button className={`sos-tab ${sosTab === 'breathing' ? 'active' : ''}`} onClick={() => setSosTab('breathing')}>
              <Wind size={14} style={{ display: 'inline', marginRight: 4 }} /> {t('sos_tab_breathing')}
            </button>
            <button className={`sos-tab ${sosTab === 'grounding' ? 'active' : ''}`} onClick={() => setSosTab('grounding')}>
              <Eye size={14} style={{ display: 'inline', marginRight: 4 }} /> {t('sos_tab_grounding')}
            </button>
            <button className={`sos-tab ${sosTab === 'urgesurfing' ? 'active' : ''}`} onClick={() => setSosTab('urgesurfing')}>
              {t('sos_tab_urgesurfing')}
            </button>
            <button className={`sos-tab ${sosTab === 'contacts' ? 'active' : ''}`} onClick={() => setSosTab('contacts')}>
              <Phone size={14} style={{ display: 'inline', marginRight: 4 }} /> {t('sos_tab_contacts')} ({contacts.length})
            </button>
            <button className={`sos-tab ${sosTab === 'hotlines' ? 'active' : ''}`} onClick={() => setSosTab('hotlines')}>
              {t('sos_tab_hotlines')}
            </button>
          </div>

          {sosTab === 'breathing' && (
            <div className="breathing-tool-container">
              <div className={`breathing-orb-large ${breathingPhase}`}>
                {breathingSeconds}s
              </div>
              <div className="breathing-instruction">
                {breathingPhase === 'inhale' && t('sos_inhale')}
                {breathingPhase === 'hold1' && t('sos_hold1')}
                {breathingPhase === 'exhale' && t('sos_exhale')}
                {breathingPhase === 'hold2' && t('sos_hold2')}
              </div>
              <div className="breathing-subtext">
                {t('sos_breathing_sub')}
              </div>
              <div className="breathing-controls">
                <button className="primary" onClick={() => setBreathingRunning(!breathingRunning)}>
                  {breathingRunning ? t('sos_pause') : t('sos_resume')}
                </button>
                <button className="secondary" onClick={() => { setSosTab('grounding') }}>
                  {t('sos_next_grounding')}
                </button>
              </div>
            </div>
          )}

          {sosTab === 'grounding' && (
            <div className="grounding-tool">
              <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 8px' }}>
                {t('sos_grounding_intro')}
              </p>
              {[
                { n: 5, label: t('sos_ground_5_t'), desc: t('sos_ground_5_d') },
                { n: 4, label: t('sos_ground_4_t'), desc: t('sos_ground_4_d') },
                { n: 3, label: t('sos_ground_3_t'), desc: t('sos_ground_3_d') },
                { n: 2, label: t('sos_ground_2_t'), desc: t('sos_ground_2_d') },
                { n: 1, label: t('sos_ground_1_t'), desc: t('sos_ground_1_d') },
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
                  {t('sos_grounding_complete')}
                </div>
              )}
            </div>
          )}

          {sosTab === 'urgesurfing' && (
            <div className="urge-surfing-box">
              <h3 style={{ margin: 0, fontSize: 17, color: '#693226' }}>{t('sos_wave_title')}</h3>
              <p style={{ margin: 0, fontSize: 12.5, color: '#855348', lineHeight: 1.55 }}>
                {t('sos_wave_desc')}
              </p>
              <div className="wave-timer">
                <strong>{Math.floor(urgeSeconds / 60)}:{(urgeSeconds % 60).toString().padStart(2, '0')}</strong>
                <span>{t('sos_wave_remaining')}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button
                  className="checkin-button"
                  style={{ width: 'auto', padding: '0 20px', background: '#c85a49' }}
                  onClick={() => setUrgeTimerRunning(!urgeTimerRunning)}
                >
                  {urgeTimerRunning ? t('sos_wave_pause') : t('sos_wave_start')}
                </button>
                <button
                  style={{ border: '1px solid var(--line)', background: '#fff', borderRadius: 8, padding: '0 14px', fontSize: 12, cursor: 'pointer' }}
                  onClick={() => { setUrgeSeconds(300); setUrgeTimerRunning(false) }}
                >
                  {t('sos_wave_reset')}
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
                      <small>{c.relation || t('sos_trusted_ally')}{c.phone ? ` · ${c.phone}` : ''}</small>
                    </div>
                    <div className="sos-contact-actions">
                      <button className="sos-btn-sms" onClick={() => sendPrecomposedSMS(c)}>
                        <Send size={12} /> {t('sos_sms_btn')}
                      </button>
                      {c.phone && (
                        <a href={`tel:${c.phone}`} className="sos-btn-call">
                          <Phone size={12} /> {t('support_call')}
                        </a>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  {t('sos_contacts_empty')}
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
        <img src="/reclaim-logo-256.webp" alt="RECLAIM" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }} />
      </div>
    )
  }

  // The landing page is the entry point: only a signed-in user (or demo
  // session) may enter the app or admin views.
  const showPublicSite =
    viewMode === 'public' ||
    viewMode === 'login_modal' ||
    !user ||
    (viewMode === 'admin' && user.role !== 'admin')

  // =========================================================================
  // VIEW 1: PUBLIC-FACING WEBSITE
  // =========================================================================
  if (showPublicSite) {
    return (
      <div className="public-shell">
        {/* Public Header Navigation */}
        <header className="public-nav">
          <div className="public-nav-inner">
            <button className="public-brand" onClick={() => { setPublicPage('Home'); setPublicMenuOpen(false) }}>
              <img src="/reclaim-logo-256.webp" alt="RECLAIM Logo" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
              <span>RECLAIM</span>
            </button>

            <button
              className="public-menu-toggle"
              aria-label={publicMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={publicMenuOpen}
              aria-controls="public-nav-links"
              onClick={() => setPublicMenuOpen((o) => !o)}
            >
              {publicMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <nav id="public-nav-links" className={`public-nav-links ${publicMenuOpen ? 'open' : ''}`}>
              {PUBLIC_PAGES_LIST.map((page) => (
                <button
                  key={page.id}
                  className={`public-nav-link ${publicPage === page.id ? 'active' : ''}`}
                  onClick={() => { setPublicPage(page.id); setPublicMenuOpen(false) }}
                >
                  {t(page.key, page.id)}
                </button>
              ))}
            </nav>

            <div className="public-nav-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Language Switcher */}
              <div className="lang-switcher" style={{ display: 'inline-flex', alignItems: 'center', background: '#edf2e9', borderRadius: 10, padding: '3px 4px', gap: 2 }}>
                {LANG_OPTIONS.map((lo) => (
                  <button
                    key={lo.code}
                    onClick={() => switchLang(lo.code)}
                    title={lo.label}
                    style={{
                      border: 'none',
                      background: lang === lo.code ? '#4e745e' : 'transparent',
                      color: lang === lo.code ? '#fff' : '#5f7167',
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '4px 7px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span className="lang-flag">{lo.flag}</span> {lo.code.toUpperCase()}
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
                    <button className="hero-btn-primary" onClick={enterDemo} disabled={busy}>
                      <Sparkles size={17} /> {t('demo_enter')}
                    </button>
                    <button className="hero-btn-secondary" onClick={() => { setAuthMode('register'); setViewMode('login_modal') }}>
                      {t('hero_cta_start')} <ChevronRight size={17} />
                    </button>
                    <button className="hero-btn-secondary" onClick={() => setSosOpen(true)}>
                      <LifeBuoy size={17} color="#a9cdb4" /> {t('hero_cta_sos')}
                    </button>
                  </div>
                  {authError && <p style={{ color: '#fecaca', fontSize: 12.5, margin: '10px 0 0' }}>{authError}</p>}
                </div>

                {/* Hero Interactive Showcase Card */}
                <div className="hero-interactive-card">
                  <div style={{ textAlign: 'center', marginBottom: 14 }}>
                    <img
                      src="/reclaim-logo-256.webp"
                      alt="RECLAIM — Your journey. Your recovery. Your life."
                      style={{ width: '100%', borderRadius: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)' }}
                    />
                  </div>
                  <div className="hero-card-header">
                    <strong>{t('hero_live_title')}</strong>
                    <span className="online-pill"><i></i> {t('hero_live_avail')}</span>
                  </div>
                  <div className="hero-demo-box">
                    <small style={{ color: '#a9cdb4', fontSize: 11, fontWeight: 700 }}>{t('hero_sample_label')}</small>
                    <p style={{ margin: '8px 0 0', fontSize: 13, color: '#e2f1ec', lineHeight: 1.55 }}>
                      {t('hero_sample_quote')}
                    </p>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div style={{ background: 'rgba(255,255,255,0.08)', padding: 12, borderRadius: 10, textAlign: 'center' }}>
                      <strong style={{ display: 'block', fontSize: 18, color: '#a9cdb4' }}>{publicStats.members_helped}+</strong>
                      <small style={{ fontSize: 11, color: '#b9d2cb' }}>{t('hero_members_rebuilding')}</small>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.08)', padding: 12, borderRadius: 10, textAlign: 'center' }}>
                      <strong style={{ display: 'block', fontSize: 18, color: '#a9cdb4' }}>{publicStats.checkins_recorded}+</strong>
                      <small style={{ fontSize: 11, color: '#b9d2cb' }}>{t('hero_private_checkins')}</small>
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
                  <span>{t('impact_members')}</span>
                </div>
                <div className="impact-item">
                  <strong>{publicStats.checkins_recorded}+</strong>
                  <span>{t('impact_checkins')}</span>
                </div>
                <div className="impact-item">
                  <strong>{publicStats.habit_anchors_built}+</strong>
                  <span>{t('impact_habits')}</span>
                </div>
                <div className="impact-item">
                  <strong>100%</strong>
                  <span>{t('impact_privacy')}</span>
                </div>
              </div>
            </div>

            {/* The Six Pillars Section */}
            <section className="public-section light">
              <div className="public-container">
                <div className="section-header">
                  <p className="card-label">{t('pillars_kicker')}</p>
                  <h2>{t('pillars_title')}</h2>
                  <p>{t('pillars_sub')}</p>
                </div>
                <div className="pillars-grid">
                  {pillars.map((p) => {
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
                  <p className="card-label">{t('faq_kicker')}</p>
                  <h2>{t('faq_title')}</h2>
                  <p>{t('faq_sub')}</p>
                </div>
                <div className="faq-list">
                  {faqItems.map((item, idx) => (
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
                <p className="card-label">{t('how_kicker')}</p>
                <h2>{t('sec_how_title')}</h2>
                <p>{t('sec_how_sub')}</p>
              </div>
              <div style={{ display: 'grid', gap: 24, maxWidth: 840, margin: '0 auto' }}>
                {howItWorks.map((item) => (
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
                <p className="card-label">{t('feat_kicker')}</p>
                <h2>{t('sec_feat_title')}</h2>
              </div>
              <div className="pillars-grid">
                {featuresList.map((f) => (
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
                <p className="card-label">{t('addict_kicker')}</p>
                <h2>{t('sec_addiction_title')}</h2>
                <p>{t('sec_addiction_sub')}</p>
              </div>
              <div className="categories-showcase-grid">
                {addictionCategories.map((cat) => (
                  <div key={cat.title} className="cat-card-item">
                    <strong>{cat.title}</strong>
                    <p>{cat.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 40, background: '#fff2ee', border: '1px solid #e8c1b6', borderRadius: 14, padding: 24, textAlign: 'center' }}>
                <strong style={{ color: '#984f41', fontSize: 15 }}>{t('addict_safety_title')}</strong>
                <p style={{ margin: '6px 0 0', color: '#7a4a3e', fontSize: 13, lineHeight: 1.6 }}>
                  {t('addict_safety_desc')}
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
                <p className="card-label">{t('find_kicker')}</p>
                <h2>{t('sec_find_title')}</h2>
                <p>{t('sec_find_sub')}</p>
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
                        {p.verified && <span style={{ background: '#dcefe9', color: '#4e745e', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 6 }}>VERIFIED</span>}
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
                <p className="card-label">{t('safety_kicker')}</p>
                <h2>{t('sec_safety_title')}</h2>
              </div>
              <div style={{ display: 'grid', gap: 20 }}>
                <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ color: 'var(--navy)', margin: '0 0 8px' }}>{t('safety_1_title')}</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                    {t('safety_1_desc')}
                  </p>
                </div>
                <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ color: 'var(--navy)', margin: '0 0 8px' }}>{t('safety_2_title')}</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                    {t('safety_2_desc')}
                  </p>
                </div>
                <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ color: 'var(--navy)', margin: '0 0 8px' }}>{t('safety_3_title')}</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                    {t('safety_3_desc')}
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
                <p className="card-label">{t('contact_kicker')}</p>
                <h2>{t('contact_heading')}</h2>
                <p>{t('contact_sub')}</p>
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
                  {t('contact_name')}
                  <input
                    required
                    style={{ width: '100%', height: 42, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px', marginTop: 4 }}
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  />
                </label>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  {t('contact_email')}
                  <input
                    type="email"
                    required
                    style={{ width: '100%', height: 42, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px', marginTop: 4 }}
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </label>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  {t('contact_subject')}
                  <input
                    required
                    style={{ width: '100%', height: 42, border: '1px solid var(--line)', borderRadius: 8, padding: '0 12px', marginTop: 4 }}
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  />
                </label>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  {t('contact_message')}
                  <textarea
                    required
                    rows={4}
                    style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: 12, marginTop: 4, font: 'inherit', fontSize: 12.5 }}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  />
                </label>
                <button type="submit" className="public-btn-cta" disabled={busy} style={{ justifySelf: 'start', marginTop: 6 }}>
                  {busy ? t('contact_sending') : t('contact_submit')}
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
                <img src="/reclaim-logo-256.webp" alt="RECLAIM Logo" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover' }} />
                <span>RECLAIM</span>
              </div>
              <p style={{ margin: '0 0 8px' }}>{t('brand_sub')}</p>
              <p style={{ fontSize: 12, color: '#8b9b91', margin: '0 0 10px', lineHeight: 1.4 }}>
                {t('brand_corp')}. {t('tagline')}
              </p>
              <small>{t('footer_copyright')}</small>
            </div>
            <div>
              <h4>{t('footer_pillars')}</h4>
              <div className="footer-links">
                <button className="footer-link-btn" onClick={() => setPublicPage('How It Works')}>{t('footer_link_tracking')}</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Features')}>{t('footer_link_ai')}</button>
                <button className="footer-link-btn" onClick={() => setSosOpen(true)}>{t('footer_link_sos')}</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Features')}>{t('footer_link_life')}</button>
              </div>
            </div>
            <div>
              <h4>{t('footer_ecosystem')}</h4>
              <div className="footer-links">
                <button className="footer-link-btn" onClick={() => setPublicPage('Find Support')}>{t('footer_link_providers')}</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Find Support')}>{t('footer_link_resources')}</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Safety & Privacy')}>{t('footer_link_safety')}</button>
                <button className="footer-link-btn" onClick={() => setPublicPage('Contact')}>{t('footer_link_contact')}</button>
              </div>
            </div>
            <div>
              <h4>{t('footer_crisis_title')}</h4>
              <p style={{ fontSize: 12, color: '#a2b4bd' }}>
                {t('footer_crisis_desc')}
              </p>
              <button className="hero-btn-secondary" style={{ padding: '8px 14px', fontSize: 12, marginTop: 8 }} onClick={() => setSosOpen(true)}>
                <LifeBuoy size={14} /> {t('footer_sos_btn')}
              </button>
            </div>
          </div>
          <div className="footer-bottom">
            <span>{t('footer_bottom_left')}</span>
            <span>{t('footer_bottom_right')}</span>
          </div>
        </footer>

        {/* Login / Register Modal */}
        {viewMode === 'login_modal' && (
          <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setViewMode('public')}>
            <section className="onboarding-modal auth-modal-enhanced" style={{ textAlign: 'center' }} role="dialog" aria-modal="true" aria-label={authMode === 'register' ? t('start_recovery') : t('sign_in')}>
              <div className="auth-hero-banner">
                <button className="modal-close" aria-label="Close" style={{ color: '#fff', background: 'rgba(255,255,255,0.18)' }} onClick={() => setViewMode('public')}><X size={18} /></button>
                <img src="/reclaim-logo-256.webp" alt="RECLAIM Logo" style={{ width: 64, height: 64, borderRadius: 16, margin: '0 auto 10px', display: 'block', objectFit: 'cover', boxShadow: '0 8px 22px rgba(0,0,0,0.25)', border: '2px solid rgba(255,255,255,0.35)' }} />
                <h2>{authMode === 'register' ? t('auth_begin_journey') : t('auth_welcome_back')}</h2>
                <p>{t('auth_confidential_note')}</p>
                <div className="auth-benefits-strip">
                  <span className="auth-benefit-pill"><ShieldCheck size={12} /> 100% Private</span>
                  <span className="auth-benefit-pill"><Sparkles size={12} /> 24/7 AI Companion</span>
                  <span className="auth-benefit-pill"><Heart size={12} /> Live Counsellors</span>
                </div>
              </div>
              <div className="auth-body-pad">

              <button type="button" className="demo-entry-btn" onClick={enterDemo} disabled={busy}>
                <Sparkles size={16} /> {busy ? t('auth_please_wait') : t('demo_enter')}
              </button>
              <p className="demo-entry-sub">{t('demo_sub')}</p>





              {/* Login method tabs */}
              <div style={{ display: 'flex', gap: 6, background: '#f1f4ec', borderRadius: 10, padding: 4, marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={() => { setAuthTab('email'); setPhoneStep('enter'); setPhoneError('') }}
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    background: authTab === 'email' ? '#fff' : 'transparent',
                    color: authTab === 'email' ? '#1b2a23' : '#65786d',
                    boxShadow: authTab === 'email' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}
                >
                  {t('auth_tab_email')}
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthTab('phone'); setPhoneStep('enter'); setPhoneError('') }}
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    background: authTab === 'phone' ? '#fff' : 'transparent',
                    color: authTab === 'phone' ? '#1b2a23' : '#65786d',
                    boxShadow: authTab === 'phone' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}
                >
                  {t('auth_tab_phone')}
                </button>
              </div>

              {authTab === 'email' ? (
                <>
                  <form className="auth-form" onSubmit={submitAuth}>
                    {authMode === 'register' && (
                      <label>{t('auth_label_name')}<input required maxLength="60" value={authForm.display_name} onChange={(e) => setAuthForm({ ...authForm, display_name: e.target.value })} placeholder={t('auth_label_name_placeholder')} /></label>
                    )}
                    <label>{t('auth_label_email')}<input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder={t('auth_label_email_placeholder')} /></label>
                    <label>{t('auth_label_password')}<input type="password" minLength={authMode === 'register' ? 12 : 1} required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="••••••••••••" />{authMode === 'register' && (<><div className="pw-strength-bar"><div className="pw-strength-fill" style={{ width: `${Math.min(100, (authForm.password.length / 12) * 100)}%`, background: authForm.password.length >= 12 ? '#16a34a' : authForm.password.length >= 6 ? '#f59e0b' : '#ef4444' }} /></div><small>{t('auth_label_password_hint')}</small></>)}</label>
                    {authError && <p className="global-error">{authError}</p>}
                    <button className="auth-submit" disabled={busy}>{busy ? t('auth_please_wait') : authMode === 'register' ? t('auth_btn_create') : t('auth_btn_signin')} <ChevronRight size={17} /></button>
                  </form>
                  <button className="auth-switch" onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setAuthError('') }}>
                    {authMode === 'register' ? t('auth_switch_to_login') : t('auth_switch_to_reg')}
                  </button>
                </>
              ) : (
                <>
                  {phoneStep === 'enter' ? (
                    <form className="auth-form" onSubmit={requestPhoneOTP}>
                      {authMode === 'register' && (
                        <label>{t('auth_name_optional')}<input maxLength="60" value={phoneForm.display_name} onChange={(e) => setPhoneForm({ ...phoneForm, display_name: e.target.value })} placeholder={t('auth_label_name_placeholder')} /></label>
                      )}
                      <label>
                        {t('auth_label_phone')}
                        <input
                          type="tel"
                          required
                          value={phoneForm.phone}
                          onChange={(e) => setPhoneForm({ ...phoneForm, phone: e.target.value })}
                          placeholder={t('auth_label_phone_placeholder')}
                        />
                        <small>{t('auth_label_phone_sub')}</small>
                      </label>
                      {phoneError && <p className="global-error">{phoneError}</p>}
                      <button className="auth-submit" disabled={busy}>
                        {busy ? t('auth_sending_otp') : t('auth_btn_get_otp')} <ChevronRight size={17} />
                      </button>
                    </form>
                  ) : (
                    <form className="auth-form" onSubmit={verifyPhoneOTP}>
                      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 14px', marginBottom: 12, fontSize: 13, color: '#166534', textAlign: 'left' }}>
                        {t('auth_otp_sent_info')} <strong>{phoneForm.phone}</strong>.
                        <br/><small style={{ color: '#16a34a', marginTop: 4, display: 'block' }}>{t('auth_otp_test_note')}</small>
                      </div>
                      <label>
                        {t('auth_label_otp')}
                        <input
                          type="text"
                          required
                          maxLength="6"
                          value={phoneForm.otp}
                          onChange={(e) => setPhoneForm({ ...phoneForm, otp: e.target.value.replace(/\D/g, '') })}
                          placeholder={t('auth_label_otp_placeholder')}
                          style={{ letterSpacing: '0.3em', textAlign: 'center', fontSize: 22, fontWeight: 700 }}
                        />
                      </label>
                      {phoneError && <p className="global-error">{phoneError}</p>}
                      <button className="auth-submit" disabled={busy}>
                        {busy ? t('auth_verifying') : t('auth_btn_verify')} <ChevronRight size={17} />
                      </button>
                      <button type="button" className="auth-switch" style={{ marginTop: 8 }} onClick={() => { setPhoneStep('enter'); setPhoneError('') }}>
                        {t('auth_btn_different_number')}
                      </button>
                    </form>
                  )}
                  <button className="auth-switch" style={{ marginTop: 6 }} onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setPhoneStep('enter'); setPhoneError('') }}>
                    {authMode === 'register' ? t('auth_switch_to_login') : t('auth_switch_to_reg')}
                  </button>
                </>
              )}
              </div>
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
              <span className="brand-mark" style={{ background: '#101b2d', color: '#a9cdb4' }}><ShieldAlert size={20} /></span>
              <h1 style={{ margin: 0, font: '700 24px Manrope', color: '#1b2a23' }}>RECLAIM Admin Portal</h1>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#65786d' }}>Platform governance, moderation, and safety management. (Privacy-guarded: Admins cannot view private journals or raw chats).</p>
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
            { id: 'staff', label: `Staff (${adminProviders.filter((staff) => staff.status === 'active').length})` },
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
              <p style={{ color: '#65786d', fontSize: 13, margin: '0 0 14px' }}>FastAPI v3.0 REST backend with SQLite foreign keys, Scrypt password hashing, and encrypted session tokens.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
                <div style={{ background: '#f8faf8', padding: 14, borderRadius: 8 }}>
                  <small style={{ color: '#65786d' }}>Community Posts</small>
                  <strong style={{ display: 'block', fontSize: 20 }}>{adminOverview.total_posts}</strong>
                </div>
                <div style={{ background: '#f8faf8', padding: 14, borderRadius: 8 }}>
                  <small style={{ color: '#65786d' }}>Private Reflections Saved</small>
                  <strong style={{ display: 'block', fontSize: 20 }}>{adminOverview.total_journals}</strong>
                </div>
                <div style={{ background: '#f8faf8', padding: 14, borderRadius: 8 }}>
                  <small style={{ color: '#65786d' }}>Compassionate Setbacks Logged</small>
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
                  api(`/admin/users?search=${encodeURIComponent(e.target.value)}`).then((d) => setAdminUsers(toList(d))).catch(() => {})
                }}
                style={{ height: 36, padding: '0 12px', border: '1px solid #d6dfd2', borderRadius: 8, fontSize: 12 }}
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
                    <td><span style={{ fontSize: 11, fontWeight: 700, padding: '2px 6px', background: u.role === 'admin' ? '#e0f2fe' : '#f1f4ec', color: u.role === 'admin' ? '#375744' : '#52645a', borderRadius: 4 }}>{u.role}</span></td>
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

        {/* Tab 4: Staff Management */}
        {adminTab === 'staff' && (
          <div className="admin-table-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16 }}>Staff & Provider Directory</h3>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#65786d' }}>Admin-controlled staff profiles shown in the public support directory.</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  placeholder="Search staff…"
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  style={{ height: 36, width: 180, padding: '0 12px', border: '1px solid #d6dfd2', borderRadius: 8, fontSize: 12 }}
                />
                <button className="admin-action-btn success" type="button" onClick={openNewStaffModal}>
                  <Plus size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Add Staff
                </button>
              </div>
            </div>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role / Category</th>
                  <th>Location</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminProviders
                  .filter((staff) => {
                    const needle = staffSearch.toLowerCase()
                    return !needle || `${staff.name} ${staff.category} ${staff.location}`.toLowerCase().includes(needle)
                  })
                  .map((staff) => (
                    <tr key={staff.id}>
                      <td><strong>{staff.name}</strong></td>
                      <td>{staff.category}</td>
                      <td>{staff.location}</td>
                      <td>
                        {staff.phone && <div>{staff.phone}</div>}
                        {staff.website && <div style={{ fontSize: 11 }}>{staff.website}</div>}
                      </td>
                      <td>
                        <span style={{ fontSize: 11, fontWeight: 700, color: staff.status === 'active' ? '#16a34a' : '#dc2626' }}>
                          {staff.status || 'active'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <button className="admin-action-btn" type="button" onClick={() => openEditStaffModal(staff)}>Edit</button>{' '}
                        <button
                          className={`admin-action-btn ${staff.status === 'active' ? 'danger' : 'success'}`}
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await api(`/admin/providers/${staff.id}/status`, { method: 'POST' })
                              setAdminProviders((list) => list.map((item) => item.id === staff.id ? { ...item, status: res.status } : item))
                              api('/providers').then((d) => setProviders(toList(d))).catch(() => {})
                              showToast(`Staff member ${res.status === 'active' ? 'activated' : 'deactivated'}.`)
                            } catch (err) { setDataError(err.message) }
                          }}
                        >
                          {staff.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>{' '}
                        <button
                          className="admin-action-btn danger"
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete ${staff.name}?`)) return
                            try {
                              await api(`/admin/providers/${staff.id}`, { method: 'DELETE' })
                              setAdminProviders((list) => list.filter((item) => item.id !== staff.id))
                              api('/providers').then((d) => setProviders(toList(d))).catch(() => {})
                              showToast('Staff member deleted.')
                            } catch (err) { setDataError(err.message) }
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Audit Logs */}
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

        {/* Tab 6: Settings */}
        {adminTab === 'settings' && (
          <div className="admin-table-card">
            <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Platform Configuration &amp; Feature Flags</h3>
            <div style={{ display: 'grid', gap: 14 }}>
              {Object.entries(adminSettings).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#f8faf8', borderRadius: 8 }}>
                  <div>
                    <strong style={{ fontSize: 13, color: '#2f4238' }}>{k}</strong>
                    <span style={{ fontSize: 11, color: '#65786d', display: 'block' }}>Current value: {v}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: v === 'true' ? '#16a34a' : '#65786d' }}>
                    {v === 'true' ? 'Enabled ✓' : 'Disabled'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {staffModalOpen && (
          <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setStaffModalOpen(false)}>
            <section className="onboarding-modal" style={{ maxWidth: 540 }} role="dialog" aria-modal="true" aria-label={editingStaffId ? 'Edit staff member' : 'Add staff member'}>
              <button className="modal-close" aria-label="Close" type="button" onClick={() => setStaffModalOpen(false)}><X size={18} /></button>
              <h2>{editingStaffId ? 'Edit Staff Member' : 'Add Staff Member'}</h2>
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 18px' }}>
                This staff profile will be visible in the public provider and live support directories.
              </p>
              <form onSubmit={saveStaff} style={{ display: 'grid', gap: 12 }}>
                <label>
                  Name
                  <input required maxLength={120} value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} placeholder="Counsellor or organisation name" />
                </label>
                <label>
                  Role / Category
                  <select value={staffForm.category} onChange={(e) => setStaffForm({ ...staffForm, category: e.target.value })}>
                    <option value="Professional Counselor">Professional Counselor</option>
                    <option value="Psychiatrist / Psychologist">Psychiatrist / Psychologist</option>
                    <option value="Peer Recovery Mentor">Peer Recovery Mentor</option>
                    <option value="Community Mental Health">Community Mental Health</option>
                    <option value="Volunteer Supporter">Volunteer Supporter</option>
                    <option value="Emergency & Crisis">Emergency &amp; Crisis</option>
                  </select>
                </label>
                <label>
                  Location
                  <input required maxLength={120} value={staffForm.location} onChange={(e) => setStaffForm({ ...staffForm, location: e.target.value })} />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label>
                    Phone
                    <input maxLength={50} value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} placeholder="+263..." />
                  </label>
                  <label>
                    Availability
                    <input maxLength={100} value={staffForm.hours} onChange={(e) => setStaffForm({ ...staffForm, hours: e.target.value })} />
                  </label>
                </div>
                <label>
                  Website
                  <input maxLength={200} value={staffForm.website} onChange={(e) => setStaffForm({ ...staffForm, website: e.target.value })} placeholder="https://..." />
                </label>
                <label>
                  Notes
                  <textarea rows={3} maxLength={1000} value={staffForm.notes} onChange={(e) => setStaffForm({ ...staffForm, notes: e.target.value })} placeholder="Specialties, credentials, or service details" />
                </label>
                {dataError && <div className="global-error"><span>{dataError}</span></div>}
                <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Saving…' : editingStaffId ? 'Save Changes' : 'Add Staff'}</button>
              </form>
            </section>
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
        <img src="/reclaim-logo-256.webp" alt="RECLAIM" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }} />
      </div>
    )
  }

  return (
    <div className="app-shell">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <button className="brand" aria-label="Reclaim home" onClick={() => setActiveNav('Home')}>
          <img src="/reclaim-logo-256.webp" alt="RECLAIM" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover' }} />
          <span>RECLAIM</span>
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ id, labelKey, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${activeNav === id ? 'active' : ''} ${id === 'SOS' ? 'sos-nav' : ''}`}
              onClick={() => id === 'SOS' ? setSosOpen(true) : setActiveNav(id)}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{t(labelKey, label)}</span>
              {id === 'SOS' && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user?.role === 'admin' && (
            <button className="nav-item" style={{ color: 'var(--sage-dark)', background: 'var(--sage-pale)', marginBottom: 6 }} onClick={() => setViewMode('admin')}>
              <ShieldAlert size={18} />
              <span>{t('admin_portal')}</span>
            </button>
          )}
          <button className="nav-item" onClick={() => setViewMode('public')}>
            <Globe size={18} />
            <span>{t('public_site')}</span>
          </button>
          <button className="nav-item" onClick={() => setOnboardingOpen(true)}>
            <Settings size={18} />
            <span>{t('recovery_plan')}</span>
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
            <p className="eyebrow">{currentDateLabel(lang)}</p>
            <h1>{activeNav === 'Home' ? `${t('welcome_user')}, ${(user?.display_name || t('friend_fallback')).split(' ')[0]}` : t(navItems.find((n) => n.id === activeNav)?.labelKey, activeNav)}</h1>
          </div>
          <div className="top-actions">
            {/* Language Switcher in App Topbar */}
            <div className="lang-switcher" style={{ display: 'inline-flex', alignItems: 'center', background: '#edf2e9', borderRadius: 10, padding: '3px 4px', gap: 2 }}>
              {LANG_OPTIONS.map((lo) => (
                <button
                  key={lo.code}
                  onClick={() => switchLang(lo.code)}
                  title={lo.label}
                  style={{
                    border: 'none',
                    background: lang === lo.code ? '#4e745e' : 'transparent',
                    color: lang === lo.code ? '#fff' : '#5f7167',
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '4px 7px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span className="lang-flag">{lo.flag}</span> {lo.code.toUpperCase()}
                </button>
              ))}
            </div>

            {user?.role === 'admin' && (
              <button className="icon-button" aria-label="Admin Portal" title="Open Admin Portal" onClick={() => setViewMode('admin')}>
                <ShieldAlert size={18} color="#375744" />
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
                    <div className="card-kicker"><Flame size={15} fill="currentColor" /> {t('home_journey_kicker')}</div>
                    <div className="day-count">
                      <strong>{recoveryDays ?? '—'}</strong>
                      <span>{recoveryDays === null ? t('home_date_not_set') : recoveryDays === 1 ? t('home_day_freedom') : t('home_days_freedom')}</span>
                    </div>
                  </div>
                  <div className="progress-ring">
                    <div>
                      <strong>{recoveryDays ?? '0'}</strong>
                      <span>{t('days')}</span>
                    </div>
                  </div>
                </div>
                <div className="recovery-card-bottom">
                  <div className="streak">
                    <span className="streak-icon"><Flame size={16} fill="currentColor" /></span>
                    <div>
                      <strong>{t('home_checkins_recorded')}</strong>
                      <span>{checkins.length} {t('home_saved_count')}</span>
                    </div>
                  </div>
                  <div className="streak-divider" />
                  <div className="streak">
                    <span className="calendar-icon"><Target size={17} /></span>
                    <div>
                      <strong>{t('home_active_goal')}</strong>
                      <span>{profile.recovery_goal || t('home_default_goal')}</span>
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
                        <small>{t('home_money_reclaimed')}</small>
                        <strong>{profile.currency}{moneySaved}</strong>
                      </div>
                    )}
                    {profile.daily_hours > 0 && (
                      <div className="savings-item">
                        <small>{t('home_hours_reclaimed')}</small>
                        <strong>{hoursReclaimed} {t('hours')}</strong>
                      </div>
                    )}
                  </div>
                  <button className="savings-edit-btn" onClick={() => setOnboardingOpen(true)}>
                    {t('home_adjust_details')} <ChevronRight size={14} />
                  </button>
                </article>
              )}

              {/* Daily Emotional Check-in */}
              <article className="checkin-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('home_checkin_kicker')}</p>
                    <h2>{t('checkin_label')}</h2>
                  </div>
                  <span className="time-pill">{t('home_two_min')}</span>
                </div>
                <div className="checkin-options">
                  {[
                    ['😔', 'Very Low', 'mood_very_low'],
                    ['😣', 'Low', 'mood_low'],
                    ['😐', 'Neutral', 'mood_neutral'],
                    ['🙂', 'Good', 'mood_good'],
                    ['😊', 'Very Good', 'mood_very_good']
                  ].map(([emoji, label, mKey]) => (
                    <button key={label} className={selectedMood === label ? 'selected' : ''} onClick={() => setSelectedMood(label)}>
                      <span>{emoji}</span>
                      <small>{t(mKey, label)}</small>
                    </button>
                  ))}
                </div>
                <div className="checkin-detail">
                  <label>
                    {t('craving_level')} <strong>{craving}/10</strong>
                    <input type="range" min="0" max="10" value={craving} onChange={(e) => setCraving(Number(e.target.value))} />
                  </label>
                  <label>
                    {t('stress_level')} <strong>{stress}/10</strong>
                    <input type="range" min="0" max="10" value={stress} onChange={(e) => setStress(Number(e.target.value))} />
                  </label>
                  <label>
                    {t('sleep_quality')} <strong>{sleep}/10</strong>
                    <input type="range" min="0" max="10" value={sleep} onChange={(e) => setSleep(Number(e.target.value))} />
                  </label>
                  <div className="checkin-triggers-box">
                    <span>{t('checkin_triggers_label')}</span>
                    <div className="trigger-chips">
                      {[
                        ['Stress', 'trig_stress'],
                        ['Fatigue', 'trig_fatigue'],
                        ['Loneliness', 'trig_loneliness'],
                        ['Work tension', 'trig_work'],
                        ['Social setting', 'trig_social'],
                        ['Boredom', 'trig_boredom'],
                        ['Celebration', 'trig_celebration'],
                        ['None', 'trig_none']
                      ].map(([trig, trigKey]) => (
                        <button
                          key={trig}
                          type="button"
                          className={`trigger-chip ${checkinTriggers.includes(trig) ? 'active' : ''}`}
                          onClick={() => setCheckinTriggers((prev) => prev.includes(trig) ? prev.filter((x) => x !== trig) : [...prev, trig])}
                        >
                          {t(trigKey, trig)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={checkinNote}
                    onChange={(e) => setCheckinNote(e.target.value)}
                    maxLength="2000"
                    placeholder={t('checkin_notes_placeholder')}
                  />
                </div>
                <button className="checkin-button" disabled={busy || !selectedMood} onClick={saveCheckin}>
                  {busy ? t('saving') : todayCheckin ? <><RefreshCw size={16} /> Update How I Feel Now <ChevronRight size={17} /></> : <>{t('save_checkin')} <ChevronRight size={17} /></>}
                </button>
                {todayCheckin && (
                  <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--sage-dark)', fontWeight: 600 }}>
                    Last logged: <strong>{todayCheckin.mood}</strong> at {new Date(todayCheckin.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — you can update anytime.
                  </p>
                )}
              </article>

              {/* How Are You Feeling Dashboard (Every time, Day, Week, Month) */}
              <article className="checkin-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">MOOD &amp; EMOTIONAL TRACKER</p>
                    <h2>How You Feel Over Time</h2>
                  </div>
                  <span className="time-pill">{checkinAnalytics?.total_checkins ?? checkins.length} logs</span>
                </div>
                <div className="mood-dash-tabs">
                  {[
                    ['every_time', 'Every Time'],
                    ['daily', 'Daily'],
                    ['weekly', 'Weekly'],
                    ['monthly', 'Monthly'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`mood-dash-tab ${moodDashTab === key ? 'active' : ''}`}
                      onClick={() => setMoodDashTab(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {moodDashTab === 'every_time' && (
                  <div style={{ display: 'grid', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
                    {(checkinAnalytics?.every_time || checkins).slice(0, 8).map((c, idx) => (
                      <div key={c.id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 10, background: '#f8faf8', border: '1px solid var(--line)' }}>
                        <div>
                          <strong style={{ fontSize: 13 }}>{c.mood}</strong>
                          <small style={{ display: 'block', fontSize: 11, color: 'var(--muted)' }}>
                            Craving {c.craving}/10 · Stress {c.stress}/10 · Sleep {c.sleep}/10
                          </small>
                        </div>
                        <small style={{ fontSize: 11, color: 'var(--muted)' }}>
                          {new Date(c.created_at).toLocaleDateString()} {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </small>
                      </div>
                    ))}
                    {!(checkinAnalytics?.every_time?.length || checkins.length) && (
                      <div className="empty-state">Log your first mood above to start tracking every time, day, week, and month.</div>
                    )}
                  </div>
                )}
                {moodDashTab === 'daily' && (
                  <div style={{ display: 'grid', gap: 8 }}>
                    {(checkinAnalytics?.daily || []).slice(0, 7).map((d) => (
                      <div key={d.date} className="mood-bar-row">
                        <strong>{d.date.slice(5)}</strong>
                        <div className="mood-bar-track">
                          <div className="mood-bar-fill" style={{ width: `${Math.min(100, (d.avg_craving || 0) * 10)}%` }} />
                        </div>
                        <small>{d.count}x · {d.latest_mood}</small>
                      </div>
                    ))}
                    {!(checkinAnalytics?.daily?.length) && <div className="empty-state">No daily mood data yet.</div>}
                  </div>
                )}
                {moodDashTab === 'weekly' && (
                  <div style={{ display: 'grid', gap: 8 }}>
                    {(checkinAnalytics?.weekly || []).slice(0, 6).map((w) => (
                      <div key={w.week} className="mood-bar-row">
                        <strong>{w.week}</strong>
                        <div className="mood-bar-track">
                          <div className="mood-bar-fill" style={{ width: `${Math.min(100, (w.avg_stress || 0) * 10)}%` }} />
                        </div>
                        <small>{w.count} logs</small>
                      </div>
                    ))}
                    {!(checkinAnalytics?.weekly?.length) && <div className="empty-state">No weekly mood data yet.</div>}
                  </div>
                )}
                {moodDashTab === 'monthly' && (
                  <div style={{ display: 'grid', gap: 8 }}>
                    {(checkinAnalytics?.monthly || []).slice(0, 6).map((m) => (
                      <div key={m.month} className="mood-bar-row">
                        <strong>{m.month}</strong>
                        <div className="mood-bar-track">
                          <div className="mood-bar-fill" style={{ width: `${Math.min(100, (m.avg_sleep || 0) * 10)}%` }} />
                        </div>
                        <small>{m.count} logs</small>
                      </div>
                    ))}
                    {!(checkinAnalytics?.monthly?.length) && <div className="empty-state">No monthly mood data yet.</div>}
                  </div>
                )}
              </article>

              {/* Milestones Card */}
              <article className="milestones-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('home_milestones_kicker')}</p>
                    <h2>{t('home_next_achievement')}</h2>
                  </div>
                  <button className="text-button" onClick={() => setActiveNav('My Progress')}>{t('home_view_badges')} <ChevronRight size={15} /></button>
                </div>
                <div className="milestone-list">
                  <div className="milestone-row">
                    <span className="milestone-icon sage"><Award size={18} /></span>
                    <div>
                      <strong>{nextMilestone ? `${nextMilestone.days}${t('home_day_milestone')} ${nextMilestone.label}` : t('home_continuous_journey')}</strong>
                      <small>{daysToNextMilestone !== null ? `${daysToNextMilestone} ${t('home_days_to_reach')}` : t('home_set_start_date')}</small>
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
                    <p>{t('home_ai_kicker')}</p>
                    <h2>{t('home_ai_avail')}</h2>
                  </div>
                  <span className="online-pill"><i></i> {t('home_ai_active')}</span>
                </div>
                <p className="companion-message">{getMotivationalMessage()}</p>
                <div className="prompt-list">
                  <button onClick={() => { setAiMode('craving'); setActiveNav('AI Companion'); sendAIMessage('I am having a strong craving right now. Can you guide me through it?') }}>
                    <Wind size={16} /> {t('home_ai_btn_craving')} <ChevronRight size={15} />
                  </button>
                  <button onClick={() => { setAiMode('daily'); setActiveNav('AI Companion'); sendAIMessage('I had a stressful day and just need someone safe to talk to.') }}>
                    <MessageCircle size={16} /> {t('home_ai_btn_talk')} <ChevronRight size={15} />
                  </button>
                </div>
              </article>

              {/* Instant Emergency Craving SOS button */}
              <button className="sos-card" onClick={() => setSosOpen(true)}>
                <span className="sos-icon"><LifeBuoy size={22} /></span>
                <span>
                  <strong>{t('home_sos_title')}</strong>
                  <small>{t('home_sos_sub')}</small>
                </span>
                <ChevronRight size={20} />
              </button>

              {/* Weekly Consistency Card */}
              <article className="today-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('home_consistency_kicker')}</p>
                    <h2>{t('home_this_week')}</h2>
                  </div>
                  <button className="text-button" onClick={() => setActiveNav('My Progress')}>{t('home_details')} <ChevronRight size={14} /></button>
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
                    <span>{t('home_total_checkins')}</span>
                  </div>
                  <div>
                    <strong>{goals.filter((g) => g.completed).length}</strong>
                    <span>{t('home_goals_met')}</span>
                  </div>
                  <div>
                    <strong>{journals.length}</strong>
                    <span>{t('home_reflections')}</span>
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
                    <p className="card-label">{t('ai_kicker')}</p>
                    <h2>{t('ai_heading')}</h2>
                  </div>
                  <span className="online-pill"><i></i> {t('ai_private_pill')} · Any Language</span>
                </div>

                <div className="mode-pill-bar">
                  {aiModes.map((mode) => (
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
                      <h3>{t('welcome_user')}, {user.display_name.split(' ')[0]}</h3>
                      <p>{t('ai_empty_desc')}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 14 }}>
                        <button onClick={() => sendAIMessage("I'm feeling an intense urge right now and need support.")}>{t('ai_chip_craving')}</button>
                        <button onClick={() => sendAIMessage("How can I handle triggers when I am stressed?")}>{t('ai_chip_stress')}</button>
                        <button onClick={() => sendAIMessage("Can you give me a thought-provoking recovery journal prompt?")}>{t('ai_chip_journal')}</button>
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
                      <RefreshCw size={14} className="animate-spin" /> {t('ai_thinking')}
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                <form className="chat-form" onSubmit={(e) => { e.preventDefault(); sendAIMessage() }}>
                  <input
                    aria-label="Message your recovery companion"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={`${t('ai_input_prefix')} ${(Array.isArray(aiModes) ? aiModes : []).find((m) => m.id === aiMode)?.label || ''} ${t('ai_input_suffix')}`}
                  />
                  <button type="submit" disabled={!aiInput.trim() || aiThinking}>
                    <Send size={18} />
                  </button>
                </form>
              </div>

              <aside className="chat-sidebar-card">
                <h3>{t('ai_sidebar_title')}</h3>
                <p>{t('ai_sidebar_sub')}</p>
                <div style={{ display: 'grid', gap: 6 }}>
                  {aiModes.map((m) => (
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
                    <LifeBuoy size={16} /> {t('ai_open_sos')}
                  </button>
                  <button className="clear-chat-btn" onClick={clearChatHistory}>
                    {t('ai_clear_history')}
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
                  <p className="card-label">{t('home_journey_kicker')}</p>
                  <h2>{recoveryDays === null ? t('prog_personal') : `${recoveryDays} ${t('days')} ${t('prog_in_freedom')}`}</h2>
                  <p>{profile.why_reclaim || t('prog_default_why')}</p>
                </div>
              </article>

              <div className="progress-stats-row">
                <div className="metric-box">
                  <small>{t('prog_total_days')}</small>
                  <strong>{recoveryDays ?? '—'}</strong>
                  <span>{recoveryDays !== null ? t('prog_consecutive') : t('prog_set_date')}</span>
                </div>
                <div className="metric-box">
                  <small>{t('home_money_reclaimed')}</small>
                  <strong>{profile.currency}{moneySaved}</strong>
                  <span>{t('prog_saved_habit')}</span>
                </div>
                <div className="metric-box">
                  <small>{t('home_hours_reclaimed')}</small>
                  <strong>{hoursReclaimed}h</strong>
                  <span>{t('prog_returned_life')}</span>
                </div>
                <div className="metric-box">
                  <small>{t('home_checkins_recorded')}</small>
                  <strong>{dashboardAnalytics ? dashboardAnalytics.checkin_trend.length : checkins.length}</strong>
                  <span>{t('prog_reflections_saved')}</span>
                </div>
              </div>

              {/* Comprehensive Analytics Strip if Available */}
              {dashboardAnalytics && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, margin: '14px 0' }}>
                  <div className="metric-box" style={{ background: '#f8faf8' }}>
                    <small>Goals Progress</small>
                    <strong>{dashboardAnalytics.goals.completed} / {dashboardAnalytics.goals.total}</strong>
                    <span>goals completed</span>
                  </div>
                  <div className="metric-box" style={{ background: '#f8faf8' }}>
                    <small>Craving Events</small>
                    <strong>{dashboardAnalytics.craving_summary.total}</strong>
                    <span>avg {dashboardAnalytics.craving_summary.avg_intensity}/10</span>
                  </div>
                  <div className="metric-box" style={{ background: '#f8faf8' }}>
                    <small>Active Plans</small>
                    <strong>{dashboardAnalytics.recovery_plans.length}</strong>
                    <span>structured plans</span>
                  </div>
                </div>
              )}

              {/* Mood & Feeling Analytics (Every time / Day / Week / Month) */}
              {checkinAnalytics && (
                <article className="badges-panel" style={{ gridColumn: '1 / -1' }}>
                  <div className="card-heading">
                    <div>
                      <p className="card-label">FEELINGS &amp; WELLBEING ANALYTICS</p>
                      <h2>Mood Distribution &amp; Recovery Trends</h2>
                    </div>
                    <span className="time-pill">{checkinAnalytics.total_checkins} total mood logs</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                    <div>
                      <h4 style={{ margin: '0 0 10px', fontSize: 13 }}>Mood Frequency</h4>
                      {Object.entries(checkinAnalytics.mood_distribution || {}).map(([moodName, cnt]) => {
                        const pct = checkinAnalytics.total_checkins ? Math.round((cnt / checkinAnalytics.total_checkins) * 100) : 0
                        return (
                          <div key={moodName} className="mood-bar-row">
                            <span>{moodName}</span>
                            <div className="mood-bar-track"><div className="mood-bar-fill" style={{ width: `${pct}%` }} /></div>
                            <strong>{cnt} ({pct}%)</strong>
                          </div>
                        )
                      })}
                      {!Object.keys(checkinAnalytics.mood_distribution || {}).length && <p style={{ fontSize: 12.5, color: 'var(--muted)' }}>Log a mood on Home to see distribution.</p>}
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 10px', fontSize: 13 }}>Weekly Averages</h4>
                      {(checkinAnalytics.weekly || []).slice(0, 4).map((w) => (
                        <div key={w.week} style={{ padding: '8px 10px', borderRadius: 10, background: '#f8faf8', border: '1px solid var(--line)', marginBottom: 6, fontSize: 12 }}>
                          <strong>{w.week}</strong> ({w.count} check-ins) — Craving: {w.avg_craving}/10 · Stress: {w.avg_stress}/10 · Sleep: {w.avg_sleep}/10
                        </div>
                      ))}
                      {!(checkinAnalytics.weekly || []).length && <p style={{ fontSize: 12.5, color: 'var(--muted)' }}>Weekly trends appear after check-ins.</p>}
                    </div>
                  </div>
                </article>
              )}

              {/* Badges showcase */}
              <article className="badges-panel">
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('prog_achievements_kicker')}</p>
                    <h2>{t('prog_badges_wall')}</h2>
                  </div>
                  <span className="time-pill">
                    {milestones.filter((m) => recoveryDays !== null && recoveryDays >= m.days).length} / {milestones.length} {t('prog_unlocked')}
                  </span>
                </div>
                <div className="badges-grid">
                  {milestones.map((m) => {
                    const isUnlocked = recoveryDays !== null && recoveryDays >= m.days
                    return (
                      <div key={m.days} className={`badge-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
                        <div className="badge-icon">{m.icon}</div>
                        <strong>{m.label}</strong>
                        <small>{isUnlocked ? t('prog_unlocked') : `${m.days} ${t('prog_days_required')}`}</small>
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
                    <p className="card-label" style={{ color: '#9c5c37', margin: 0 }}>{t('prog_setback_kicker')}</p>
                  </div>
                  <h3>{t('prog_setback_q')}</h3>
                  <p>{t('prog_setback_desc')}</p>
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
                  {t('prog_setback_btn')}
                </button>
              </article>

              {/* Recent Check-ins History */}
              <article className="checkin-card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('prog_history_kicker')}</p>
                    <h2>{t('prog_recent_reflections')}</h2>
                  </div>
                </div>
                {checkins.length ? (
                  <div className="checkin-history">
                    {checkins.slice(0, 8).map((item) => (
                      <div key={item.id}>
                        <span>{item.mood} ({t('craving_level')}: {item.craving}/10, {t('stress_level')}: {item.stress}/10)</span>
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
                  <div className="empty-state">{t('prog_no_checkins')}</div>
                )}
              </article>
            </div>
          </section>
        )}

        {/* 4. ANONYMOUS COMMUNITY VIEW */}
        {activeNav === 'Community' && (
          <section className="feature-page">
            <div className="community-layout">
              <div style={{ background: 'linear-gradient(135deg, #14231c 0%, #224034 50%, #315a48 100%)', borderRadius: 14, padding: '14px 18px', marginBottom: 18, color: '#e2f8f4' }}>
                <strong style={{ color: '#a9cdb4', fontSize: 14 }}>{t('comm_banner_title')}</strong>
                <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.6, color: '#d6dfd2' }}>
                  {t('comm_banner_desc')}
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
                    <option value="Recovery Journey & Testimony">{t('comm_cat_journey')}</option>
                    <option value="Milestones & Wins">{t('comm_cat_wins')}</option>
                    <option value="Overcoming Cravings & Struggles">{t('comm_cat_struggles')}</option>
                    <option value="Mutual Support & Advice">{t('comm_cat_support')}</option>
                    <option value="Hope & Inspiration">{t('comm_cat_hope')}</option>
                  </select>
                </div>
                <textarea
                  id="community-post"
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  maxLength="3000"
                  rows={5}
                  placeholder={t('community_placeholder')}
                />
                <div>
                  <small>{newPost.length}/3000 · {t('comm_anon_note')}</small>
                  <button className="new-post" disabled={busy || !newPost.trim()}>
                    <Plus size={16} /> {t('post_anonymously')}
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
                    {filter === 'All' ? t('comm_filter_all') : filter === 'Recovery Journey & Testimony' ? t('comm_filter_journeys') : filter === 'Milestones & Wins' ? t('comm_filter_wins') : filter === 'Overcoming Cravings & Struggles' ? t('comm_filter_struggles') : filter === 'Mutual Support & Advice' ? t('comm_filter_support') : t('comm_filter_hope')}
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
                          <strong style={{ fontSize: 13, color: 'var(--ink)' }}>{t('anonymous_peer')}</strong>
                          <span style={{ fontSize: 11, color: 'var(--muted)', display: 'block' }}>{new Date(post.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                      <span className="post-tag">{{
                        'Recovery Journey & Testimony': t('comm_cat_journey'),
                        'Milestones & Wins': t('comm_cat_wins'),
                        'Overcoming Cravings & Struggles': t('comm_cat_struggles'),
                        'Mutual Support & Advice': t('comm_cat_support'),
                        'Hope & Inspiration': t('comm_cat_hope'),
                      }[post.category || 'Recovery Journey & Testimony'] || post.category}</span>
                    </div>

                    <p className="post-body-text" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                      {isLong && !isExpanded ? post.body.slice(0, 350) + '…' : post.body}
                    </p>
                    {isLong && (
                      <button
                        onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--teal)', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', padding: '2px 0 8px' }}
                      >
                        {isExpanded ? t('read_less') : t('read_more')}
                      </button>
                    )}

                    <div className="post-footer-bar">
                      <div className="post-interactions">
                        <button
                          className={`like-btn ${post.user_liked ? 'liked' : ''}`}
                          onClick={() => toggleLikePost(post.id)}
                        >
                          <Heart size={14} fill={post.user_liked ? 'currentColor' : 'none'} />
                          <span>{post.likes_count || 0} {t('comm_strength')}</span>
                        </button>
                        <button
                          className="comment-toggle-btn"
                          onClick={() => openComments(post.id)}
                        >
                          <MessageSquare size={14} />
                          <span>{post.comments_count || (postCommentsMap[post.id] || []).length || 0} {t('comm_replies')}</span>
                        </button>
                      </div>
                      <button
                        style={{ border: 0, background: 'none', color: '#9aa49e', fontSize: 11, cursor: 'pointer' }}
                        onClick={() => setReportingPost(post.id)}
                      >
                        {t('report')}
                      </button>
                    </div>

                    {openCommentsPostId === post.id && (
                      <div className="comments-drawer">
                        {(postCommentsMap[post.id] || []).map((c) => (
                          <div key={c.id} className="comment-item">
                            <strong>{c.anonymous_name || t('fellow_peer')}</strong>
                            <p>{c.body}</p>
                          </div>
                        ))}
                        <div className="comment-compose">
                          <input
                            placeholder={t('comm_reply_placeholder')}
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') submitComment(post.id) }}
                          />
                          <button onClick={() => submitComment(post.id)}>{t('comm_reply_btn')}</button>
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
                        <label>{t('comm_report_q')}<input name="reason" minLength="3" maxLength="400" required placeholder={t('comm_report_placeholder')} /></label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button type="submit">{t('comm_report_submit')}</button>
                          <button type="button" onClick={() => setReportingPost(null)}>{t('journal_btn_cancel')}</button>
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
                <p className="card-label">{t('learn_kicker')}</p>
                <h2>{t('learning_title')}</h2>
                <p>{t('learning_sub')}</p>
                <div style={{ display: 'flex', gap: 12, marginTop: 14, alignItems: 'center' }}>
                  <label style={{ margin: 0, flex: 1, maxWidth: 360, background: '#fff', border: '1px solid #d5e3d2', borderRadius: 8, padding: '0 12px', height: 38, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <BookOpen size={16} color="var(--sage)" />
                    <input
                      style={{ border: 0, outline: 'none', width: '100%', fontSize: 12 }}
                      placeholder={t('learning_search_placeholder')}
                      value={learningSearch}
                      onChange={(e) => setLearningSearch(e.target.value)}
                    />
                  </label>
                  <span className="time-pill">
                    {learningCompleted.length} {t('learn_completed_of')} {LEARNING_MODULES.length} {t('learn_completed_word')}
                  </span>
                </div>
              </div>

              {/* Daily Motivational Quote (Audio & Soulful Voice) */}
              <div style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, #2d503d 0%, #4d715d 100%)', color: '#fff', borderRadius: 18, padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 800, letterSpacing: '1.2px', color: '#cde5d5' }}>{t('learn_daily_quote_kicker')}</p>
                  <h3 style={{ margin: '0 0 8px', fontSize: 19 }}>{DAILY_QUOTE_MEDIA[quoteIndex % DAILY_QUOTE_MEDIA.length].title}</h3>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: '#edf5ef' }}>
                    “{DAILY_QUOTE_MEDIA[quoteIndex % DAILY_QUOTE_MEDIA.length].quote}”
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => toggleSpeakDailyQuote(DAILY_QUOTE_MEDIA[quoteIndex % DAILY_QUOTE_MEDIA.length])}
                    style={{ background: '#fff', color: '#2d503d', border: 0, borderRadius: 12, padding: '10px 16px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7 }}
                  >
                    {speakingQuote ? <><Pause size={16} /> {t('learn_pause_voice')}</> : <><Volume2 size={16} /> {t('learn_listen_quote')}</>}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHealingMelody({ id: 'daily-quote-melody', freqs: DAILY_QUOTE_MEDIA[quoteIndex % DAILY_QUOTE_MEDIA.length].freqs, tempoMs: 2000 })}
                    style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 12, padding: '10px 16px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7 }}
                  >
                    {activeMelodyId === 'daily-quote-melody' ? <><Pause size={16} /> {t('learn_stop_melody')}</> : <><Music size={16} /> {t('learn_play_melody')}</>}
                  </button>
                </div>
              </div>

              {/* Soulful Media Gallery (Videos, Audios, Healing Melodies) */}
              <div style={{ gridColumn: '1 / -1', marginTop: 6 }}>
                <p className="card-label">{t('learn_gallery_kicker')}</p>
                <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>{t('learn_gallery_title')}</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{t('learn_gallery_sub')}</p>
                <div className="media-gallery-grid">
                  {SOULFUL_MEDIA_GALLERY.map((item) => (
                    <article key={item.id} className="media-card">
                      {item.type === 'video' ? (
                        <iframe
                          src={item.embedUrl}
                          title={item.title}
                          style={{ width: '100%', height: 190, border: 0 }}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <div className="melody-visualizer">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Music size={20} />
                            <span style={{ fontSize: 12.5, fontWeight: 700 }}>{item.duration}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleHealingMelody(item)}
                            style={{ background: '#fff', color: '#1e3a2f', border: 0, borderRadius: 999, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                          >
                            {activeMelodyId === item.id ? <><Pause size={13} /> {t('learn_pause_btn')}</> : <><Play size={13} /> {t('learn_play_btn')}</>}
                          </button>
                        </div>
                      )}
                      <div className="media-card-body">
                        <span className="guide-category-tag">{item.type === 'video' ? t('learn_video_tag') : t('learn_melody_tag')}</span>
                        <h4 style={{ margin: 0, fontSize: 15 }}>{item.title}</h4>
                        <small style={{ color: 'var(--sage-dark)', fontWeight: 600 }}>{item.creator} · {item.duration}</small>
                        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>{item.desc}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Verified Real Addiction & Counselling Sources */}
              <div style={{ gridColumn: '1 / -1', background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 20 }}>
                <p className="card-label">{t('learn_sources_kicker')}</p>
                <h3 style={{ margin: '0 0 12px', fontSize: 18 }}>{t('learn_sources_title')}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                  {REAL_COUNSELLING_SOURCES.map((src) => (
                    <a key={src.id} href={src.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: 12, padding: 14, background: '#fafcfa', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--sage-dark)' }}>{src.org} · {src.topic}</span>
                      <strong style={{ fontSize: 14 }}>{src.title} ↗</strong>
                      <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>{src.desc}</p>
                    </a>
                  ))}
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
                            {isDone && <span className="guide-completed-badge"><Check size={13} /> {t('completed_badge')}</span>}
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
                            <span>{isDone ? t('learn_mark_uncomplete') : t('learn_mark_complete')}</span>
                          </button>
                          <button className="guide-read-btn" onClick={() => setActiveLesson(guide)}>
                            {t('read_guide')} <ChevronRight size={14} />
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
                <article className="lesson-detailed-modal" role="dialog" aria-modal="true" aria-label={activeLesson.title}>
                  <button className="modal-close" aria-label="Close" onClick={() => setActiveLesson(null)}><X size={18} /></button>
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
                <p className="card-label">{t('life_kicker')}</p>
                <h2>{t('life_heading')}</h2>
                <p>{t('life_sub_text')}</p>
              </div>

              {/* Daily Habit Anchors */}
              <article className="habits-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('life_rituals_kicker')}</p>
                    <h2>{t('life_habits_heading')}</h2>
                  </div>
                </div>

                <form className="habit-form" onSubmit={addHabit}>
                  <input
                    placeholder={t('life_habit_placeholder')}
                    value={newHabit.title}
                    onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                  />
                  <select
                    aria-label="Habit category"
                    value={newHabit.category}
                    onChange={(e) => setNewHabit({ ...newHabit, category: e.target.value })}
                  >
                    <option value="Routines">Routines</option>
                    <option value="Health & Fitness">Health &amp; Fitness</option>
                    <option value="Mind & Spirit">Mind &amp; Spirit</option>
                    <option value="Career & Skills">Career &amp; Skills</option>
                    <option value="Relationships">Relationships</option>
                  </select>
                  <button type="submit"><Plus size={16} /> {t('life_add_btn')}</button>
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
                        <small style={{ color: 'var(--muted)', fontSize: 11, display: 'block' }}>{habit.category}</small>
                      </div>
                      <span className="habit-streak">
                        <Flame size={12} fill="currentColor" /> {habit.streak} {t('life_day_streak')}
                      </span>
                      <button className="habit-del-btn" aria-label="Delete habit" onClick={() => deleteHabit(habit.id)}>
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                  {!habits.length && (
                    <div className="empty-state">{t('life_no_habits')}</div>
                  )}
                </div>
              </article>

              {/* Personal Vision Statement / "My Whys" */}
              <article className="vision-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('life_anchor_kicker')}</p>
                    <h2>{t('life_whys_heading')}</h2>
                  </div>
                </div>
                <div className="vision-box">
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '4px 0 0' }}>
                    {t('life_whys_desc')}
                  </p>
                  <textarea
                    value={profile.why_reclaim}
                    onChange={(e) => setProfile({ ...profile, why_reclaim: e.target.value })}
                    placeholder={t('life_whys_placeholder')}
                  />
                  <button className="vision-save-btn" onClick={async () => {
                    try {
                      await api('/recovery/profile', { method: 'PUT', body: profile })
                      showToast('Your recovery anchor manifesto is saved.')
                    } catch (e) { setDataError(e.message) }
                  }}>
                    <Check size={15} /> {t('life_save_anchor')}
                  </button>
                </div>
              </article>

              {/* Life Goals */}
              <article className="goals-card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('life_goals_kicker')}</p>
                    <h2>{t('life_goals_heading')}</h2>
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
                    placeholder={t('life_goal_placeholder')}
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                  />
                  <select aria-label="Goal category" value={newGoalCategory} onChange={(e) => setNewGoalCategory(e.target.value)}>
                    <option value="Personal growth">Personal growth</option>
                    <option value="Health & Fitness">Health &amp; Fitness</option>
                    <option value="Financial healing">Financial healing</option>
                    <option value="Career & Learning">Career &amp; Learning</option>
                    <option value="Relationships">Relationships</option>
                  </select>
                  <button type="submit"><Plus size={16} /> {t('life_add_goal')}</button>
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
                        <small>{g.category} · {g.completed ? t('life_completed') : t('life_in_progress')}</small>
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
                    <p className="card-label">{t('journal_kicker')}</p>
                    <h2>{editingJournalId ? t('journal_edit_entry') : t('journal_reflect_freely')}</h2>
                  </div>
                  <span className="time-pill">{t('journal_encrypted_pill')}</span>
                </div>
                <input
                  className="journal-title"
                  value={journalTitle}
                  onChange={(e) => setJournalTitle(e.target.value)}
                  maxLength="120"
                  placeholder={t('journal_title_placeholder')}
                />
                <textarea
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  maxLength="20000"
                  placeholder={t('journal_body_placeholder')}
                />
                <div className="journal-tools">
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => setJournalText((t) => t + '\n\nToday I noticed an urge when: ')}>
                      <Plus size={14} /> {t('journal_btn_trigger')}
                    </button>
                    <button type="button" onClick={() => setJournalText((t) => t + '\n\nOne thing I am grateful for today is: ')}>
                      <Plus size={14} /> {t('journal_btn_gratitude')}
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
                      {editingJournalId ? t('journal_btn_update') : t('journal_btn_save')} <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="journal-entries">
                  <h3>{t('journal_your_reflections')} <span>{journals.length}</span></h3>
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
                  {!journals.length && <p className="empty-state">{t('journal_empty')}</p>}
                </div>
              </article>

              <aside className="journal-side">
                <p className="card-label">{t('journal_prompt_kicker')}</p>
                <h3>{t('journal_prompt_text')}</h3>
                <button onClick={() => setJournalText((t) => t + '\n\nRegarding the emotion I felt today: ')}>
                  {t('journal_use_prompt')}
                </button>
                <div className="journal-calendar">
                  <strong>{t('journal_this_month')}</strong>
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
                  <p className="card-label">{t('support_kicker')}</p>
                  <h2>{t('support_title')}</h2>
                  <p>{t('support_sub')}</p>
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
                <h3>{t('support_add_person')}</h3>
                <div>
                  <input required maxLength="100" placeholder={t('support_name_ph')} value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} />
                  <input maxLength="60" placeholder={t('support_role_ph')} value={newContact.relation} onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })} />
                  <input type="tel" maxLength="40" placeholder={t('support_phone_ph')} value={newContact.phone} onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })} />
                </div>
                <label className="consent-row">
                  <input type="checkbox" checked={newContact.consent} onChange={(e) => setNewContact({ ...newContact, consent: e.target.checked })} />
                  {t('support_consent')}
                </label>
                <button className="add-support" disabled={busy || !newContact.consent}><Plus size={16} /> {t('support_save_contact')}</button>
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
                      style={{ border: '1px solid #c7d8c6', background: '#edf4eb', color: 'var(--sage-dark)', borderRadius: 6, padding: '4px 8px', fontSize: 11, cursor: 'pointer' }}
                      onClick={() => sendPrecomposedSMS(contact)}
                    >
                      {t('support_send_sos')}
                    </button>
                    {contact.phone && (
                      <a href={`tel:${contact.phone}`} className="contact-call" style={{ position: 'static' }}>
                        <Phone size={12} /> {t('support_call')}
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
              {!contacts.length && <div className="empty-state" style={{ gridColumn: '1 / -1' }}>{t('support_empty')}</div>}

              {/* Real-time InDrive-style Counsellor Locator Map */}
              <div style={{ gridColumn: '1 / -1' }} className="counsellor-map-container">
                <div className="indrive-overlay-bar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="live-pulse-dot" />
                    <div>
                      <strong style={{ fontSize: 15 }}>{t('support_radar_title')}</strong>
                      <small style={{ display: 'block', fontSize: 12, color: 'var(--muted)' }}>
                        {t('support_radar_sub')}
                      </small>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="checkin-button"
                    style={{ width: 'auto', height: 36, padding: '0 14px', fontSize: 12 }}
                    onClick={() => {
                      api(`/providers/live?lat=${userCoords.lat}&lng=${userCoords.lng}`)
                        .then((list) => { setLiveProviders(toList(list)); showToast('Live counsellor positions refreshed.') })
                        .catch(() => {})
                    }}
                  >
                    <Navigation size={14} /> {t('support_radar_refresh')}
                  </button>
                </div>
                <div ref={mapContainerRef} className="counsellor-leaflet-map" />
                <div className="indrive-cards-strip">
                  {liveProviders.slice(0, 6).map((prov) => (
                    <div key={prov.id} className="indrive-card" style={{ borderColor: selectedLiveProvider?.id === prov.id ? 'var(--sage)' : undefined }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="eta-badge">{prov.online_now ? `Online · ${prov.eta_mins} min` : 'Scheduled'}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309' }}>★ {prov.rating || 4.9}</span>
                      </div>
                      <strong style={{ fontSize: 14 }}>{prov.name}</strong>
                      <small style={{ fontSize: 12, color: 'var(--muted)' }}>{prov.category} · {prov.distance_km} km away</small>
                      <button
                        type="button"
                        className="checkin-button"
                        style={{ height: 34, fontSize: 12, marginTop: 'auto' }}
                        onClick={() => {
                          setAppointmentForm({
                            provider_id: prov.id,
                            provider_name: prov.name,
                            provider_category: prov.category || 'Professional Counselor',
                            scheduled_date: new Date().toISOString().slice(0, 10),
                            scheduled_time: '14:00',
                            platform: 'reclaim_video',
                            topic: '',
                            notes: ''
                          })
                          setBookingModalOpen(true)
                        }}
                      >
                        <Calendar size={14} /> {t('support_book_1on1')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 1-on-1 Online Appointments & In-App Google Meet / Zoom / Reclaim Video */}
              <div style={{ gridColumn: '1 / -1', background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <div>
                    <p className="card-label">{t('support_1on1_kicker')}</p>
                    <h3 style={{ margin: 0, fontSize: 18 }}>{t('support_1on1_heading')}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                      {t('support_1on1_sub')}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="checkin-button"
                    style={{ width: 'auto', height: 38, padding: '0 16px', fontSize: 13 }}
                    onClick={() => {
                      setAppointmentForm({
                        provider_id: liveProviders[0]?.id || null,
                        provider_name: liveProviders[0]?.name || 'RECLAIM Duty Counsellor',
                        provider_category: liveProviders[0]?.category || 'Professional Counselor',
                        scheduled_date: new Date().toISOString().slice(0, 10),
                        scheduled_time: '14:00',
                        platform: 'reclaim_video',
                        topic: '',
                        notes: ''
                      })
                      setBookingModalOpen(true)
                    }}
                  >
                    <Video size={15} /> {t('support_book_appt')}
                  </button>
                </div>

                {activeVideoSession && (
                  <div style={{ marginBottom: 18, border: '2px solid var(--sage)', borderRadius: 16, padding: 14, background: '#f8faf8' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div>
                        <strong>Live Counselling Room: {activeVideoSession.provider_name}</strong>
                        <small style={{ display: 'block', fontSize: 12, color: 'var(--muted)' }}>
                          Platform: {activeVideoSession.platform} · Confidential Encrypted Session
                        </small>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {activeVideoSession.meeting_url && (
                          <a href={activeVideoSession.meeting_url} target="_blank" rel="noreferrer" className="text-button" style={{ fontSize: 12 }}>
                            Open External App ↗
                          </a>
                        )}
                        <button type="button" className="text-button" style={{ color: '#dc2626' }} onClick={() => setActiveVideoSession(null)}>
                          <X size={15} /> End View
                        </button>
                      </div>
                    </div>
                    <iframe
                      src={
                        activeVideoSession.platform === 'reclaim_video' || activeVideoSession.platform === 'Reclaim Video'
                          ? (activeVideoSession.meeting_url || `https://meet.jit.si/RECLAIM-Session-${activeVideoSession.room_code || activeVideoSession.id}`)
                          : `https://meet.jit.si/RECLAIM-Session-${activeVideoSession.room_code || activeVideoSession.id}`
                      }
                      title="RECLAIM In-App Counselling Video"
                      className="video-session-frame"
                      allow="camera; microphone; fullscreen; display-capture"
                    />
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                  {appointments.map((appt) => (
                    <div key={appt.id} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 14, background: '#fafcfa', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="guide-category-tag">{appt.platform}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: appt.status === 'cancelled' ? '#dc2626' : '#059669' }}>{appt.status}</span>
                      </div>
                      <strong style={{ fontSize: 14.5 }}>{appt.provider_name}</strong>
                      <small style={{ fontSize: 12, color: 'var(--muted)' }}><Clock size={12} style={{ verticalAlign: 'middle' }} /> {appt.scheduled_date} at {appt.scheduled_time}</small>
                      {appt.notes && <p style={{ margin: 0, fontSize: 12, color: '#52645a' }}>{appt.notes}</p>}
                      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                        {appt.status !== 'cancelled' && (
                          <button
                            type="button"
                            className="checkin-button"
                            style={{ height: 34, fontSize: 12, flex: 1 }}
                            onClick={() => setActiveVideoSession(appt)}
                          >
                            <Video size={14} /> Join Inside Reclaim
                          </button>
                        )}
                        {appt.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await api(`/appointments/${appt.id}`, { method: 'PATCH', body: { status: 'cancelled' } })
                                setAppointments((prev) => prev.map((a) => a.id === appt.id ? { ...a, status: 'cancelled' } : a))
                                showToast('Appointment cancelled.')
                              } catch (err) { setDataError(err.message) }
                            }}
                            style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', borderRadius: 8, padding: '0 10px', fontSize: 11.5, cursor: 'pointer' }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {!appointments.length && <div className="empty-state" style={{ gridColumn: '1 / -1' }}>No 1-on-1 sessions booked yet. Click a counsellor on the map or "Book 1-on-1 Appointment" above.</div>}
                </div>
              </div>

              {/* Book 1-on-1 Appointment Modal */}
              {bookingModalOpen && (
                <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setBookingModalOpen(false)}>
                  <section className="onboarding-modal" style={{ maxWidth: 480 }} role="dialog" aria-modal="true" aria-label="Book 1-on-1 counselling">
                    <button className="modal-close" aria-label="Close" onClick={() => setBookingModalOpen(false)}><X size={18} /></button>
                    <h2 style={{ marginBottom: 4 }}>Book 1-on-1 Counselling</h2>
                    <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 14px' }}>Join via Reclaim Video, Google Meet, or Zoom right inside RECLAIM.</p>
                    <form
                      className="auth-form"
                      onSubmit={async (e) => {
                        e.preventDefault()
                        setBusy(true)
                        try {
                          const created = await api('/appointments', { method: 'POST', body: appointmentForm })
                          setAppointments((prev) => [created, ...prev])
                          setBookingModalOpen(false)
                          showToast('1-on-1 counselling session booked!')
                        } catch (err) { setDataError(err.message) }
                        finally { setBusy(false) }
                      }}
                    >
                      <label>
                        Counsellor / Provider
                        <input
                          required
                          value={appointmentForm.provider_name}
                          onChange={(e) => setAppointmentForm({ ...appointmentForm, provider_name: e.target.value })}
                          placeholder="Counsellor name"
                        />
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <label>
                          Date
                          <input
                            type="date"
                            required
                            value={appointmentForm.scheduled_date}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, scheduled_date: e.target.value })}
                          />
                        </label>
                        <label>
                          Time
                          <input
                            type="time"
                            required
                            value={appointmentForm.scheduled_time}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, scheduled_time: e.target.value })}
                          />
                        </label>
                      </div>
                      <label>
                        Video Platform
                        <select
                          value={appointmentForm.platform}
                          onChange={(e) => setAppointmentForm({ ...appointmentForm, platform: e.target.value })}
                        >
                          <option value="reclaim_video">Reclaim Encrypted Video (Embedded)</option>
                          <option value="google_meet">Google Meet (Inside Reclaim)</option>
                          <option value="zoom">Zoom (Inside Reclaim)</option>
                        </select>
                      </label>
                      <label>
                        Session Topic
                        <input
                          value={appointmentForm.topic}
                          onChange={(e) => setAppointmentForm({ ...appointmentForm, topic: e.target.value })}
                          placeholder="e.g. Craving support, family counselling, relapse plan"
                        />
                      </label>
                      <label>
                        Notes (optional)
                        <input
                          value={appointmentForm.notes}
                          onChange={(e) => setAppointmentForm({ ...appointmentForm, notes: e.target.value })}
                          placeholder="Anything you'd like your counsellor to know"
                        />
                      </label>
                      <button type="submit" className="auth-submit" disabled={busy}>
                        {busy ? 'Booking...' : 'Confirm 1-on-1 Session'} <ChevronRight size={16} />
                      </button>
                    </form>
                  </section>
                </div>
              )}

              {/* Hotlines info block */}
              <div style={{ gridColumn: '1 / -1', background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 22 }}>
                <p className="card-label">{t('hotlines_title')}</p>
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
                    <p style={{ margin: '4px 0 0', fontSize: 13, color: '#65786d' }}>Search certified inpatient clinics, psychiatrists, therapists, and regional support desks.</p>
                  </div>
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
                    <div key={p.id} style={{ border: '1px solid #e4e9e1', borderRadius: 12, padding: 14, background: '#fafcfc', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                          <span style={{ fontSize: 11, background: '#dcefe9', color: '#4e745e', fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>
                            {p.category}
                          </span>
                          <span style={{ fontSize: 11, color: '#65786d' }}>{p.location}</span>
                        </div>
                        <h4 style={{ margin: '6px 0 4px', font: '700 15px Manrope' }}>{p.name}</h4>
                        {p.notes && <p style={{ fontSize: 12.5, color: '#52645a', margin: '0 0 10px', lineHeight: 1.4 }}>{p.notes}</p>}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #edf2f7', paddingTop: 8 }}>
                        <span style={{ fontSize: 12, color: '#65786d' }}>{p.hours}</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {p.phone && <a href={`tel:${p.phone}`} style={{ color: '#4e745e', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>Call {p.phone}</a>}
                          {p.website && <a href={p.website} target="_blank" rel="noreferrer" style={{ color: 'var(--sage)', fontSize: 12, fontWeight: 700, textDecoration: 'none', marginLeft: 8 }}>Website ↗</a>}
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
                  <p className="card-label">{t('priv_kicker')}</p>
                  <h2>{t('privacy_title')}</h2>
                  <p>{t('privacy_sub')}</p>
                </div>
              </article>

              {/* Notification Preferences */}
              <article className="checkin-card">
                <div className="card-heading">
                  <div>
                    <p className="card-label">{t('priv_notif_kicker')}</p>
                    <h2>{t('priv_notif_heading')}</h2>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, margin: '14px 0' }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    {t('priv_checkin_time')}
                    <input
                      type="time"
                      value={notificationPrefs.daily_checkin_time}
                      onChange={(e) => setNotificationPrefs({ ...notificationPrefs, daily_checkin_time: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    {t('priv_freq')}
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
                  <strong>{t('priv_lock_mode')}</strong> {t('priv_lock_desc')}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, margin: '14px 0' }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    {t('priv_wa_num')}
                    <input
                      type="tel"
                      placeholder="+263 77 ..."
                      value={notificationPrefs.whatsapp_number || ''}
                      onChange={(e) => setNotificationPrefs({ ...notificationPrefs, whatsapp_number: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    {t('priv_email_addr')}
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={notificationPrefs.email_address || ''}
                      onChange={(e) => setNotificationPrefs({ ...notificationPrefs, email_address: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    {t('priv_sms_num')}
                    <input
                      type="tel"
                      placeholder="+263 77 ..."
                      value={notificationPrefs.sms_number || ''}
                      onChange={(e) => setNotificationPrefs({ ...notificationPrefs, sms_number: e.target.value })}
                      style={{ width: '100%', height: 38, border: '1px solid var(--line)', borderRadius: 8, padding: '0 10px', marginTop: 4 }}
                    />
                  </label>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 12, fontSize: 12.5 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" checked={Boolean(notificationPrefs.whatsapp_enabled)} onChange={(e) => setNotificationPrefs({ ...notificationPrefs, whatsapp_enabled: e.target.checked })} />
                    {t('priv_wa_toggle')}
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" checked={notificationPrefs.email_enabled !== false} onChange={(e) => setNotificationPrefs({ ...notificationPrefs, email_enabled: e.target.checked })} />
                    {t('priv_email_toggle')}
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" checked={Boolean(notificationPrefs.sms_enabled)} onChange={(e) => setNotificationPrefs({ ...notificationPrefs, sms_enabled: e.target.checked })} />
                    {t('priv_sms_toggle')}
                  </label>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                  <button
                    className="checkin-button"
                    style={{ width: 'auto', padding: '0 18px' }}
                    onClick={async () => {
                      try {
                        await api('/notifications/preferences', { method: 'PUT', body: { ...notificationPrefs, language: lang } })
                        showToast('Notification preferences saved.')
                      } catch (err) { setDataError(err.message) }
                    }}
                  >
                    {t('priv_save_prefs')}
                  </button>
                  <button
                    type="button"
                    className="checkin-button"
                    style={{ width: 'auto', padding: '0 18px', background: '#375744' }}
                    onClick={async () => {
                      try {
                        const res = await api('/notifications/dispatch', {
                          method: 'POST',
                          body: {
                            channels: ['whatsapp', 'email', 'sms'],
                            message: ANTI_ADDICTION_QUOTES[quoteIndex % ANTI_ADDICTION_QUOTES.length][lang] || ANTI_ADDICTION_QUOTES[0].en,
                            language: lang
                          }
                        })
                        api('/notifications/logs').then((d) => setNotifLogs(toList(d))).catch(() => {})
                        showToast(`Daily motivation queued for ${res.dispatched?.length || 3} channel(s)!`)
                      } catch (err) { setDataError(err.message) }
                    }}
                  >
                    <Bell size={15} /> {t('priv_send_now')}
                  </button>
                </div>
                {notifLogs.length > 0 && (
                  <div style={{ marginTop: 16, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                    <strong style={{ fontSize: 12, color: 'var(--muted)' }}>Recent Reminder &amp; Motivation Dispatches</strong>
                    <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                      {notifLogs.slice(0, 5).map((log) => (
                        <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, padding: '6px 10px', background: '#f8faf8', borderRadius: 8 }}>
                          <span><strong>{log.channel?.toUpperCase()}</strong> → {log.recipient} ({log.status})</span>
                          {log.launch_url && (
                            <a href={log.launch_url} target="_blank" rel="noreferrer" style={{ color: 'var(--sage-dark)', fontWeight: 700 }}>
                              Open {log.channel} ↗
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              <article className="privacy-action">
                <div>
                  <h3>{t('priv_export_title')}</h3>
                  <p>{t('priv_export_desc')}</p>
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
                  {t('priv_download_export')} <ArrowUpRight size={15} />
                </button>
              </article>

              <article className="privacy-action danger">
                <div>
                  <h3>{t('priv_delete_title')}</h3>
                  <p>{t('priv_delete_desc')}</p>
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
                  {t('priv_delete_account')} <X size={15} />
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
                <h2>{t('craving_page_title')}</h2>
              </div>
              <p>{t('craving_page_sub')}</p>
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
                      style={{ width: '100%', accentColor: cravingForm.intensity >= 7 ? '#dc2626' : '#4e745e', marginTop: 4 }}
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
                        <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '12px 14px', background: '#fafcfc', border: '1px solid #e4e9e1', borderRadius: 10 }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                              <span style={{ background: c.intensity >= 7 ? '#fef2f2' : '#f0fdf4', color: c.intensity >= 7 ? '#dc2626' : '#16a34a', border: `1px solid ${c.intensity >= 7 ? '#fecaca' : '#bbf7d0'}`, borderRadius: 6, padding: '2px 7px', fontSize: 11, fontWeight: 700 }}>
                                Intensity {c.intensity}/10
                              </span>
                              <span style={{ fontSize: 12, color: '#65786d' }}>
                                {new Date(c.occurred_at || c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p style={{ margin: '2px 0', fontSize: 13, fontWeight: 600 }}>{c.trigger ? `Trigger: ${c.trigger}` : 'General craving'}</p>
                            {c.outcome && <span style={{ fontSize: 11.5, color: '#4e745e', fontWeight: 600 }}>✓ {c.outcome}</span>}
                            {c.coping_strategy && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#52645a' }}>Coping: {c.coping_strategy}</p>}
                          </div>
                          <button onClick={() => deleteCraving(c.id)} style={{ border: 0, background: 'transparent', color: '#8b9b91', cursor: 'pointer', padding: 4 }}>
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
              <h2>{t('framework_title')}</h2>
              <p>{t('framework_sub')}</p>
            </div>

            {/* 6-Pillar Nav */}
            <div className="framework-pillars-nav">
              {[
                { id: 'recognise', label: t('fw_tab_recognise'), desc: 'Assess & Map' },
                { id: 'interrupt', label: t('fw_tab_interrupt'), desc: 'De-escalate' },
                { id: 'connect', label: t('fw_tab_connect'), desc: 'Support Circle' },
                { id: 'recover', label: t('fw_tab_recover'), desc: 'Active Plans' },
                { id: 'rebuild', label: t('fw_tab_restore'), desc: 'Life Arenas' },
                { id: 'sustain', label: t('fw_tab_sustain'), desc: 'Relapse Safety' },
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
                  <Eye size={24} color="#4e745e" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 1: RECOGNISE — Self-Assessment &amp; Trigger Mapping</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#65786d' }}>Identify vulnerabilities, automatic thought loops, and the physiological sensations that precede cravings.</p>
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
                      <div style={{ marginTop: 12, padding: 12, background: '#fafcfc', border: '1px solid #e4e9e1', borderRadius: 10 }}>
                        <strong style={{ fontSize: 12, color: '#4e745e' }}>Saved Self-Assessments ({selfAssessments.length}):</strong>
                        {selfAssessments.slice(0, 2).map((a) => (
                          <p key={a.id} style={{ margin: '4px 0 0', fontSize: 11.5, color: '#52645a', lineHeight: 1.4 }}>
                            • {a.summary || a.q1_trigger_situations}
                          </p>
                        ))}
                      </div>
                    )}
                  </form>

                  {/* Warning Signs Sub-Module */}
                  <div>
                    <h4 style={{ margin: '0 0 10px', font: '700 16px Manrope' }}>Relapse Warning Signs Checklist</h4>
                    <p style={{ fontSize: 12.5, color: '#65786d', margin: '0 0 12px' }}>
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
                            {w.action_plan && <p style={{ margin: 0, fontSize: 12, color: '#4e745e' }}>Action: {w.action_plan}</p>}
                          </div>
                          <button onClick={() => deleteWarningSign(w.id)} style={{ alignSelf: 'flex-end', border: 0, background: 'transparent', color: '#8b9b91', cursor: 'pointer' }}>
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
                    <p style={{ margin: 0, fontSize: 13, color: '#65786d' }}>Break the automatic stimulus-response loop using biological reflexes and somatic grounding tools.</p>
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

                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4e745e', marginBottom: 8 }}>
                      <Wind size={20} />
                      <strong style={{ fontSize: 16 }}>Box Breathing (4-4-4-4)</strong>
                    </div>
                    <p style={{ fontSize: 13, color: '#52645a', margin: '0 0 16px' }}>
                      Force activation of your parasympathetic vagal nerve: Inhale 4s, Hold 4s, Exhale 4s, Hold 4s. Measurably drops pulse in 90 seconds.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%' }} onClick={() => { setSosTab('breathing'); setSosOpen(true) }}>
                      Start Breathing Exercise
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1b2a23', marginBottom: 8 }}>
                      <Activity size={20} />
                      <strong style={{ fontSize: 16 }}>Urge Surfing (Alan Marlatt)</strong>
                    </div>
                    <p style={{ fontSize: 13, color: '#52645a', margin: '0 0 16px' }}>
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
                  <Users size={24} color="#4e745e" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 3: CONNECT — Trusted People &amp; Professional Support</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#65786d' }}>Isolation is the fuel of addiction. Authentic human connection is its antidote.</p>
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
                          <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#fafcfc', border: '1px solid #e4e9e1', borderRadius: 10 }}>
                            <div>
                              <strong>{c.name}</strong>
                              <small style={{ display: 'block', color: '#65786d' }}>{c.relation} • {c.phone}</small>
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
                    <p style={{ fontSize: 13, color: '#52645a', marginBottom: 12 }}>
                      RECLAIM links directly to qualified healthcare, psychiatric evaluation, and evidence-based peer groups worldwide.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ padding: 12, border: '1px solid #e4e9e1', borderRadius: 10, background: '#fff' }}>
                        <strong style={{ fontSize: 13.5 }}>Parirenyatwa Hospital Mental Health Annex</strong>
                        <p style={{ margin: '2px 0 6px', fontSize: 12, color: '#65786d' }}>Specialist psychiatric evaluation, acute crisis intervention, and substance rehabilitation in Harare.</p>
                        <a href="tel:+263242701555" style={{ color: '#4e745e', fontWeight: 700, fontSize: 12 }}>Call +263 242 701555 →</a>
                      </div>
                      <div style={{ padding: 12, border: '1px solid #e4e9e1', borderRadius: 10, background: '#fff' }}>
                        <strong style={{ fontSize: 13.5 }}>Friendship Bench Zimbabwe</strong>
                        <p style={{ margin: '2px 0 6px', fontSize: 12, color: '#65786d' }}>Evidence-based community mental health counseling in Harare, Bulawayo, and nationwide.</p>
                        <a href="tel:+263779500000" style={{ color: '#4e745e', fontWeight: 700, fontSize: 12 }}>Call +263 77 950 0000 →</a>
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
                  <Target size={24} color="#4e745e" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 4: RECOVER — Structured Recovery Plans</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#65786d' }}>Vague intentions fail. Concrete, weekly action steps executed with daily consistency rebuild self-efficacy.</p>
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
                              <span style={{ fontSize: 11, fontWeight: 700, color: '#4e745e', textTransform: 'uppercase' }}>{plan.focus_area}</span>
                              <h3 style={{ margin: '2px 0 4px', font: '700 18px Manrope' }}>{plan.title}</h3>
                              {plan.goal && <p style={{ margin: 0, fontSize: 13, color: '#65786d' }}>{plan.goal}</p>}
                            </div>
                            <button onClick={() => deleteRecoveryPlan(plan.id)} style={{ border: 0, background: 'transparent', color: '#8b9b91', cursor: 'pointer' }}>
                              <X size={16} />
                            </button>
                          </div>

                          <div className="plan-progress-bar">
                            <div className="plan-progress-fill" style={{ width: `${progressPct}%` }}></div>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#65786d', marginBottom: 10 }}>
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
                                  style={{ accentColor: '#4e745e' }}
                                />
                                <span style={{ flex: 1 }}>{step.action}</span>
                                <span style={{ fontSize: 11, background: '#f1f4ec', padding: '2px 8px', borderRadius: 4, color: '#52645a' }}>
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
                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 20, marginTop: 20, background: '#fff' }}>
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
                      <div style={{ background: '#fafcfc', border: '1px solid #e4e9e1', borderRadius: 10, padding: 12 }}>
                        <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 700, color: '#52645a' }}>Action Steps in this Plan ({newPlanForm.steps.length}):</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                          {newPlanForm.steps.map((st, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '4px 8px', background: '#fff', border: '1px solid #e4e9e1', borderRadius: 6 }}>
                              <span>{st.action}</span>
                              <span style={{ color: '#4e745e', fontWeight: 600 }}>{st.frequency} (Week {st.week_number})</span>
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
                  <Compass size={24} color="#4e745e" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 5: REBUILD — Restoring Life, Health &amp; Purpose</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#65786d' }}>Stopping a habit leaves an empty vacuum. If left unfilled, the mind relapses. Rebuild with intentional anchors.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginTop: 18 }}>
                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4e745e', marginBottom: 8 }}>
                      <Activity size={18} />
                      <strong style={{ fontSize: 15 }}>Physical Health &amp; Sleep</strong>
                    </div>
                    <p style={{ fontSize: 12.5, color: '#52645a', margin: '0 0 12px' }}>
                      Restore natural dopamine through circadian light exposure, 30 minutes of cardiovascular movement, and fixed sleep schedules.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%', fontSize: 12 }} onClick={() => setActiveNav('My Life')}>
                      Manage Health Habits →
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1b2a23', marginBottom: 8 }}>
                      <Heart size={18} />
                      <strong style={{ fontSize: 15 }}>Relationships &amp; Boundaries</strong>
                    </div>
                    <p style={{ fontSize: 12.5, color: '#52645a', margin: '0 0 12px' }}>
                      Trust is not restored with apologies; it is rebuilt through predictable, quiet consistency over months. Establish firm protective boundaries.
                    </p>
                    <button className="hero-btn-secondary" style={{ width: '100%', fontSize: 12 }} onClick={() => setActiveNav('Family Support')}>
                      Family Boundaries Guide →
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#16a34a', marginBottom: 8 }}>
                      <Award size={18} />
                      <strong style={{ fontSize: 15 }}>Financial Dignity</strong>
                    </div>
                    <p style={{ fontSize: 12.5, color: '#52645a', margin: '0 0 12px' }}>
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
                  <ShieldCheck size={24} color="#4e745e" />
                  <div>
                    <h3 style={{ margin: 0, font: '700 20px Manrope' }}>Pillar 6: SUSTAIN — Relapse Prevention &amp; Safe Setback Response</h3>
                    <p style={{ margin: 0, fontSize: 13, color: '#65786d' }}>Recovery is a lifelong path. When slips occur, treat them as biological data pointing to an unaddressed vulnerability, never moral defeat.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 18 }}>
                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <h4 style={{ margin: '0 0 8px', font: '700 16px Manrope' }}>Compassionate Setback Response</h4>
                    <p style={{ fontSize: 13, color: '#52645a', margin: '0 0 14px' }}>
                      A setback does not erase your neural healing or your past days. Log what happened calmly, discover the vulnerability, and protect your dignity.
                    </p>
                    <button className="checkin-button" style={{ background: '#1b2a23' }} onClick={() => setSetbackModalOpen(true)}>
                      Record a Setback Reflection
                    </button>
                  </div>

                  <div style={{ border: '1px solid #e4e9e1', borderRadius: 14, padding: 18, background: '#fafcfc' }}>
                    <h4 style={{ margin: '0 0 8px', font: '700 16px Manrope' }}>Past Setbacks &amp; Lessons Learned ({setbacks.length})</h4>
                    {setbacks.length === 0 ? (
                      <p style={{ fontSize: 12.5, color: '#65786d' }}>No setbacks logged. Keep moving forward day by day.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {setbacks.slice(0, 3).map((s) => (
                          <div key={s.id} style={{ background: '#fff', border: '1px solid #e4e9e1', borderRadius: 8, padding: '10px 12px', fontSize: 12.5 }}>
                            <strong style={{ color: '#c85a49' }}>Trigger: {s.trigger}</strong>
                            <p style={{ margin: '3px 0 0', color: '#3b4d43' }}>Learning: {s.learning}</p>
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
                <Heart size={24} color="#a9cdb4" />
                <h2>{t('family_title')}</h2>
              </div>
              <p>{t('family_sub')}</p>
            </div>

            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#166534' }}>
              {t('family_safeguard')}
            </div>

            {/* Educational Topic Cards */}
            <h3 style={{ font: '700 18px Manrope', margin: '0 0 12px' }}>{t('family_guides_heading')}</h3>
            <div className="family-topics-grid">
              {familyResources.topics && familyResources.topics.map((topic) => {
                const isExpanded = activeFamilyTopic === topic.id
                return (
                  <div
                    key={topic.id}
                    className={`family-topic-card ${isExpanded ? 'expanded' : ''}`}
                    onClick={() => setActiveFamilyTopic(isExpanded ? null : topic.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <h4 style={{ margin: 0, font: '700 16px Manrope', color: '#1b2a23' }}>{topic.title}</h4>
                      <span style={{ fontSize: 11, background: '#f1f4ec', padding: '2px 8px', borderRadius: 12, color: '#52645a' }}>
                        {topic.read_time_mins} min
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: '#52645a', margin: '0 0 10px', lineHeight: 1.5 }}>{topic.summary}</p>
                    
                    {isExpanded && topic.key_points && (
                      <div style={{ borderTop: '1px solid #e4e9e1', paddingTop: 10, marginTop: 10 }}>
                        <strong style={{ fontSize: 12, color: '#4e745e', textTransform: 'uppercase' }}>Key Recommendations:</strong>
                        <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12.5, color: '#3b4d43' }}>
                          {topic.key_points.map((pt, i) => (
                            <li key={i} style={{ marginBottom: 4 }}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <span style={{ fontSize: 11.5, color: '#4e745e', fontWeight: 600 }}>
                      {isExpanded ? t('family_show_less') : t('family_read_guide')}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Family Communication Plan Builder */}
            <div style={{ background: '#fff', border: '1px solid #e4e9e1', borderRadius: 16, padding: 24, marginTop: 28 }}>
              <div className="card-heading">
                <div>
                  <p className="card-label">{t('family_boundaries_kicker')}</p>
                  <h3>{t('family_plan_heading')}</h3>
                </div>
              </div>
              <p style={{ fontSize: 13, color: '#65786d', margin: '0 0 16px' }}>
                Establish clear agreements about boundaries, financial autonomy, and emergency response in advance.
              </p>

              {familyPlan && familyPlan.boundaries && (
                <div style={{ background: '#f5faf4', border: '1px solid #d4ebd2', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
                  <p className="card-label" style={{ color: '#4e745e', margin: '0 0 3px' }}>SAVED BOUNDARY AGREEMENT ({familyPlan.focus_area || 'PARTNER'})</p>
                  <p style={{ margin: 0, fontSize: 13, color: '#314e3e' }}>"{familyPlan.boundaries}"</p>
                </div>
              )}

              <form onSubmit={saveFamilyPlan} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    {t('family_focus_label')}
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
                    {t('family_comm_label')}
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
                    {t('family_boundaries_label')}
                    <textarea
                      rows={3}
                      placeholder="e.g. No substances in the home; I will not provide money for substances; separate accounts"
                      value={familyPlanForm.boundaries}
                      onChange={(e) => setFamilyPlanForm({ ...familyPlanForm, boundaries: e.target.value })}
                      style={{ width: '100%', border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', marginTop: 4, fontFamily: 'inherit', fontSize: 12.5 }}
                    />
                  </label>

                  <label style={{ fontSize: 12, fontWeight: 600 }}>
                    {t('family_emergency_label')}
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
                  {busy ? 'Saving...' : t('family_save_plan')}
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
            <div className="framework-header" style={{ background: 'linear-gradient(135deg, #1b2a23 0%, #2f4238 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <Globe size={24} color="#38bdf8" />
                <h2>{t('workplace_title')}</h2>
              </div>
              <p>{t('workplace_sub')}</p>
            </div>

            <div className="workplace-disclaimer">
              <ShieldCheck size={20} />
              <div>
                {t('work_guarantee')}
              </div>
            </div>

            {/* Audience Filter Bar */}
            <div className="workplace-filter-bar">
              {[
                { id: 'all', label: t('work_tab_all') },
                { id: 'general', label: t('work_tab_emp') },
                { id: 'management', label: t('work_tab_mgr') },
                { id: 'leadership', label: t('work_tab_lead') },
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
                    <p style={{ fontSize: 13, color: '#52645a', margin: '0 0 12px', lineHeight: 1.5 }}>{m.summary}</p>
                    
                    {m.content_points && (
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: '#3b4d43' }}>
                        {m.content_points.map((pt, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
            </div>

            {/* Referral Resources */}
            <div style={{ background: '#fff', border: '1px solid #e4e9e1', borderRadius: 14, padding: 20, marginTop: 24 }}>
              <h4 style={{ margin: '0 0 10px', font: '700 16px Manrope' }}>{t('work_referrals')}</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                <div style={{ padding: 12, border: '1px solid #e4e9e1', borderRadius: 10 }}>
                  <strong>Zimbabwe Ministry of Health Mental Health Directorate</strong>
                  <p style={{ margin: '4px 0', fontSize: 12, color: '#65786d' }}>National regulatory authority and workplace psychological support helpline in Zimbabwe.</p>
                  <a href="tel:+263242798537" style={{ color: '#4e745e', fontSize: 12, fontWeight: 700 }}>+263 242 798537 →</a>
                </div>
                <div style={{ padding: 12, border: '1px solid #e4e9e1', borderRadius: 10 }}>
                  <strong>Employee Assistance Professionals Association (EAPA)</strong>
                  <p style={{ margin: '4px 0', fontSize: 12, color: '#65786d' }}>Global standards for confidential corporate counselling and mental health.</p>
                  <a href="https://www.eapassn.org" target="_blank" rel="noreferrer" style={{ color: '#4e745e', fontSize: 12, fontWeight: 700 }}>eapassn.org →</a>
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
          <section className="onboarding-modal" style={{ maxWidth: 560 }} role="dialog" aria-modal="true" aria-label="A setback is data, not defeat">
            <button className="modal-close" aria-label="Close" onClick={() => setSetbackModalOpen(false)}><X size={18} /></button>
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
          <section className="onboarding-modal" role="dialog" aria-modal="true" aria-label="Recovery plan setup">
            <button className="modal-close" aria-label="Close" onClick={() => setOnboardingOpen(false)}><X size={20} /></button>
            <div className="onboarding-progress"><span style={{ width: `${(onboardingStep + 1) * 12.5}%` }} /></div>

            {/* Step 0: Welcome */}
            {onboardingStep === 0 && (
              <div className="onboarding-step" style={{ textAlign: 'center' }}>
                <img src="/reclaim-logo-256.webp" alt="RECLAIM" style={{ width: 84, height: 84, borderRadius: 20, margin: '0 auto 16px', display: 'block', objectFit: 'cover', boxShadow: '0 8px 24px rgba(0,0,0,0.18)' }} />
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
              <strong>{t('more_in_reclaim')}</strong>
              <button aria-label="Close menu" onClick={() => setMobileMoreOpen(false)}><X size={18} /></button>
            </div>
            {navItems.filter(({ id }) => !['Home', 'AI Companion', 'My Progress', 'SOS'].includes(id)).map(({ id, labelKey, label, icon: Icon }) => (
              <button key={id} onClick={() => { setActiveNav(id); setMobileMoreOpen(false) }}>
                <Icon size={18} />
                <span>{t(labelKey, label)}</span>
                <ChevronRight size={16} />
              </button>
            ))}
          </section>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.filter(({ id }) => ['Home', 'AI Companion', 'My Progress', 'SOS'].includes(id)).map(({ id, labelKey, label, icon: Icon }) => (
          <button
            key={id}
            className={activeNav === id ? 'active' : ''}
            onClick={() => id === 'SOS' ? setSosOpen(true) : setActiveNav(id)}
          >
            <Icon size={20} />
            <span>{t(labelKey, label)}</span>
          </button>
        ))}
        <button
          className={mobileMoreOpen || !['Home', 'AI Companion', 'My Progress', 'SOS'].includes(activeNav) ? 'active' : ''}
          onClick={() => setMobileMoreOpen((o) => !o)}
        >
          <MoreHorizontal size={20} />
          <span>{t('mobile_more')}</span>
        </button>
      </nav>

      {/* Shared Modals for App */}
      {renderVolunteerModal()}
      {renderMotivationalModal()}
    </div>
  )
}
