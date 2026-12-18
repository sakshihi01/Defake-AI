// Defake Verification Platform — Structured Sample Data & Investigation Trails

window.DEFAKE_DATA = {
  samples: {
    false: {
      id: 'DF-2026-0406',
      key: 'false',
      shortTitle: 'Sample Claim: Nationwide ATM cash withdrawal suspension for 48 hours',
      text: 'Sample Claim: Nationwide bank ATMs will suspend cash withdrawals for 48 hours this weekend — leaked circular!',
      lang: 'English',
      modeCode: 'ocr',
      modeLabel: 'Screenshot OCR',
      filedDate: '14 Dec 2026',
      verdict: 'FALSE',
      archiveCategory: 'misleading',
      archiveStamp: 'Potentially Misleading',
      confidence: '91%',
      recordType: 'Sample Verification Record',
      explanation:
        'Sample Result: Official banking and payment schedules in this sample dataset contradict the claim of a 48-hour nationwide ATM cash withdrawal suspension.',
      highlighted:
        'Sample Claim: Nationwide bank ATMs will <mark class="bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint px-1.5 py-0.5 rounded font-medium">suspend cash withdrawals for 48 hours</mark> this weekend — <mark class="bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint px-1.5 py-0.5 rounded font-medium">leaked circular!</mark>',
      supporting: [],
      contradicting: [
        'Sample Public Registry #03 (14 Dec 2026): Confirmed normal weekend ATM & retail cash settlement operations.',
        'Sample Fact-Check Archive #19 (15 Dec 2026): Identical "leaked circular" wording circulated in prior debunked forwards.'
      ],
      sources: [
        {
          title: 'Sample Public Registry Bulletin #03',
          date: '14 Dec 2026',
          excerpt: 'Interbank ATM switching and retail cash dispensing networks will operate on normal schedules throughout the weekend.'
        },
        {
          title: 'Sample Fact-Check Archive #19',
          date: '15 Dec 2026',
          excerpt: 'Identical "48-hour ATM shutdown / leaked circular" forward previously debunked across multiple regional messaging waves.'
        }
      ],
      viralCluster: {
        quote: '"Sample Claim: Nationwide bank ATMs will suspend cash withdrawals for 48 hours this weekend."',
        summary: 'Detected across 4 indexed sample sources in the past 18 hours',
        riskLabel: 'High Risk · Rapid Spread',
        riskLevel: 'high',
        windowLabel: '18h Window',
        indexedCount: 4,
        sources: [
          { name: 'Sample Social Channel #14', detail: 'First indexed appearance · Unverified forward', tag: 'High Risk', tone: 'false' },
          { name: 'Sample Regional Blog #07', detail: 'Reposted identical wording without citation', tag: 'Elevated', tone: 'uncertain' },
          { name: 'Sample Messaging Digest #22', detail: 'Translated Hinglish variant', tag: 'Elevated', tone: 'uncertain' },
          { name: 'Sample Public Registry #03', detail: 'Published clarification denying ATM shutdown', tag: 'Clarified', tone: 'verified' }
        ],
        timeline: [
          { step: 'T+0h · Initial Sample Post', time: '08:15 UTC', tone: 'neutral', icon: 'schedule', detail: 'Claim first indexed in Sample Social Channel #14 with no supporting link.' },
          { step: 'T+6h · Cross-Source Repetition', time: '14:20 UTC', tone: 'uncertain', icon: 'repeat', detail: 'Identical text copied by Sample Regional Blog #07 and translated in Sample Digest #22.' },
          { step: 'T+14h · Official Clarification Indexed', time: '22:05 UTC', tone: 'verified', icon: 'fact_check', detail: 'Sample Public Registry #03 issued a notice confirming normal weekend ATM operations.' }
        ]
      },
      investigation: [
        { stage: '01 · Claim Decomposition', status: 'Completed', detail: 'Isolated two testable assertions: (a) nationwide ATM cash withdrawal halt for 48 hours, and (b) existence of an official leaked circular.' },
        { stage: '02 · Framing & Urgency Audit', status: 'Flagged', detail: 'Detected unattributed urgency cue ("leaked circular!") commonly used in panic-inducing financial forwards.' },
        { stage: '03 · Primary Registry Cross-Check', status: 'Contradicted', detail: 'Sample Public Registry Bulletin #03 explicitly confirmed continuous weekend ATM settlement availability.' },
        { stage: '04 · Verdict & Pre-Share Guidance', status: 'FALSE (91%)', detail: 'Do not forward. Direct readers to official banking advisories rather than screenshot forwards.' }
      ]
    },

    misleading: {
      id: 'DF-2026-0408',
      key: 'misleading',
      shortTitle: 'Sample Claim: Highway toll plazas doubling cashless penalty overnight',
      text: 'Sample Claim: Kal se sabhi highway toll plazas par 100% cashless penalty double hogi — official circular leaked!',
      lang: 'Hinglish',
      modeCode: 'text',
      modeLabel: 'Text / URL',
      filedDate: '17 Dec 2026',
      verdict: 'MISLEADING',
      archiveCategory: 'misleading',
      archiveStamp: 'Potentially Misleading',
      confidence: '78%',
      recordType: 'Sample Verification Record',
      explanation:
        'Sample Result: Standard cashless penalty tiers exist, but the claim exaggerates them into a "100% doubling starting tomorrow" without a matching official circular.',
      highlighted:
        'Sample Claim: <mark class="bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint px-1.5 py-0.5 rounded font-medium">Kal se sabhi highway toll plazas par 100% cashless penalty double hogi</mark> — <mark class="bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint px-1.5 py-0.5 rounded font-medium">official circular leaked!</mark>',
      supporting: [
        'Sample Policy Summary #12 (10 Dec 2026): Confirms standard cashless lane fee rules exist.'
      ],
      contradicting: [
        'Sample Public Bulletin #408 (16 Dec 2026): No nationwide circular matching a 100% penalty doubling appears in the archive.'
      ],
      sources: [
        {
          title: 'Sample Policy Summary #12',
          date: '10 Dec 2026',
          excerpt: 'Standard non-tag lane surcharges remain unchanged under existing highway fee schedules.'
        },
        {
          title: 'Sample Public Bulletin #408',
          date: '16 Dec 2026',
          excerpt: 'Highway authority index contains no circular mandating an overnight doubling of cashless penalties.'
        }
      ],
      viralCluster: {
        quote: '"Sample Claim: Kal se sabhi highway toll plazas par 100% cashless penalty double hogi."',
        summary: 'Detected across 3 indexed sample sources in the past 12 hours',
        riskLabel: 'Elevated · Exaggerated Policy Framing',
        riskLevel: 'elevated',
        windowLabel: '12h Window',
        indexedCount: 3,
        sources: [
          { name: 'Sample Commuter Forum #09', detail: 'Hinglish audio-to-text repost', tag: 'Elevated', tone: 'uncertain' },
          { name: 'Sample Policy Summary #12', detail: 'Documents baseline toll rules (misquoted)', tag: 'Context', tone: 'verified' },
          { name: 'Sample Public Bulletin #408', detail: 'No overnight rate-doubling circular found', tag: 'Clarified', tone: 'verified' }
        ],
        timeline: [
          { step: 'T+0h · Regional Forward', time: '06:40 UTC', tone: 'uncertain', icon: 'schedule', detail: 'Hinglish message shared in commuter chat citing an unnamed leaked circular.' },
          { step: 'T+5h · Policy Misquotation', time: '11:30 UTC', tone: 'uncertain', icon: 'repeat', detail: 'Blog post attached an older 2025 toll policy table out of context.' },
          { step: 'T+11h · Bulletin Verification', time: '17:50 UTC', tone: 'verified', icon: 'fact_check', detail: 'Public Bulletin #408 confirmed no overnight doubling directive.' }
        ]
      },
      investigation: [
        { stage: '01 · Multilingual Normalization', status: 'Completed', detail: 'Detected Hinglish phrasing ("Kal se sabhi... double hogi") and extracted core toll-penalty claim.' },
        { stage: '02 · Context Comparison', status: 'Mismatch', detail: 'Existing non-FASTag surcharge rules are real, but the "overnight 100% doubling" detail is unsupported.' },
        { stage: '03 · Official Circular Check', status: 'Not Found', detail: 'Sample Public Bulletin #408 records zero new circulars issued for 17 Dec 2026.' },
        { stage: '04 · Verdict & Pre-Share Guidance', status: 'MISLEADING (78%)', detail: 'Explain the distinction between existing lane fee rules and the fabricated overnight hike.' }
      ]
    },

    true: {
      id: 'DF-2026-0407',
      key: 'true',
      shortTitle: 'Sample Claim: Routine quarterly municipal water testing scheduled this week',
      text: 'Sample Claim: इस सप्ताह नगर निगम द्वारा नियमित त्रैमासिक जल गुणवत्ता परीक्षण निर्धारित है।',
      lang: 'हिन्दी',
      modeCode: 'text',
      modeLabel: 'Text / URL',
      filedDate: '16 Dec 2026',
      verdict: 'TRUE',
      archiveCategory: 'reliable',
      archiveStamp: 'Likely Reliable',
      confidence: '94%',
      recordType: 'Sample Verification Record',
      explanation:
        'Sample Result: Multiple indexed sample municipal bulletins confirm the routine quarterly water quality testing schedule for this week.',
      highlighted:
        'Sample Claim: इस सप्ताह नगर निगम द्वारा नियमित त्रैमासिक जल गुणवत्ता परीक्षण निर्धारित है।',
      supporting: [
        'Sample Municipal Notice #08 (15 Dec 2026): Lists ward-by-ward quarterly water sampling dates.',
        'Sample Civic Bulletin #14 (16 Dec 2026): Confirms routine testing schedule with no service disruption.'
      ],
      contradicting: [],
      sources: [
        {
          title: 'Sample Municipal Notice #08',
          date: '15 Dec 2026',
          excerpt: 'Quarterly municipal laboratory water quality sampling scheduled across wards 1–18 during regular daytime hours.'
        },
        {
          title: 'Sample Civic Bulletin #14',
          date: '16 Dec 2026',
          excerpt: 'Residents advised that routine testing will proceed without any interruption to municipal water supply.'
        }
      ],
      viralCluster: {
        quote: '"Sample Claim: इस सप्ताह नगर निगम द्वारा नियमित त्रैमासिक जल गुणवत्ता परीक्षण निर्धारित है।"',
        summary: 'Confirmed across 2 primary sample civic notices in the past 24 hours',
        riskLabel: 'Low Risk · Primary Sources Aligned',
        riskLevel: 'low',
        windowLabel: '24h Window',
        indexedCount: 2,
        sources: [
          { name: 'Sample Municipal Notice #08', detail: 'Primary schedule published 15 Dec 2026', tag: 'Verified', tone: 'verified' },
          { name: 'Sample Civic Bulletin #14', detail: 'Corroborating civic advisory', tag: 'Verified', tone: 'verified' }
        ],
        timeline: [
          { step: 'T+0h · Notice Published', time: '09:00 UTC', tone: 'verified', icon: 'fact_check', detail: 'Municipal Notice #08 posted quarterly sampling schedule.' },
          { step: 'T+18h · Bulletin Corroboration', time: '03:15 UTC', tone: 'verified', icon: 'verified', detail: 'Civic Bulletin #14 confirmed normal supply alongside testing.' }
        ]
      },
      investigation: [
        { stage: '01 · Hindi Script Parsing', status: 'Completed', detail: 'Parsed Devanagari claim regarding quarterly municipal water quality testing.' },
        { stage: '02 · Primary Notice Match', status: 'Matched', detail: 'Cross-referenced directly with Sample Municipal Notice #08.' },
        { stage: '03 · Corroboration Check', status: 'Confirmed', detail: 'No contradicting advisories or outage alerts found in Civic Bulletin #14.' },
        { stage: '04 · Verdict & Pre-Share Guidance', status: 'TRUE (94%)', detail: 'Consistent with primary civic notices. Safe to cite with source date.' }
      ]
    },

    transit: {
      id: 'DF-2026-0409',
      key: 'transit',
      shortTitle: 'Sample Claim: City transit fares doubling April 1 under emergency ordinance',
      text: 'BREAKING: City transit fares will double starting April 1 under an unannounced emergency ordinance, according to a leaked memo circulating online.',
      lang: 'English',
      modeCode: 'ocr',
      modeLabel: 'Screenshot OCR',
      filedDate: '17 Dec 2026',
      verdict: 'FALSE',
      archiveCategory: 'misleading',
      archiveStamp: 'Potentially Misleading',
      confidence: '89%',
      recordType: 'Sample Verification Record',
      explanation:
        'Sample Result: Municipal transit board agendas and budget filings show no emergency ordinance or 100% fare increase scheduled for April 1.',
      highlighted:
        '<mark class="bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint px-1.5 py-0.5 rounded font-medium">BREAKING:</mark> City transit fares will <mark class="bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint px-1.5 py-0.5 rounded font-medium">double starting April 1</mark> under an unannounced emergency ordinance, according to a <mark class="bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint px-1.5 py-0.5 rounded font-medium">leaked memo</mark> circulating online.',
      supporting: [],
      contradicting: [
        'Sample Transit Authority Docket #27 (16 Dec 2026): Standard fare schedule remains active with no April 1 increase.',
        'Sample City Clerk Ordinance Log (17 Dec 2026): No emergency transit fare ordinance has been filed or enacted.'
      ],
      sources: [
        {
          title: 'Sample Transit Authority Docket #27',
          date: '16 Dec 2026',
          excerpt: 'Public fare tariffs remain unchanged for Q1–Q2; all fare adjustments require 30-day public hearing notice.'
        },
        {
          title: 'Sample City Clerk Ordinance Log',
          date: '17 Dec 2026',
          excerpt: 'Zero emergency ordinances recorded under municipal transit authority code.'
        }
      ],
      viralCluster: {
        quote: '"City transit fares will double starting April 1 under an unannounced emergency ordinance."',
        summary: 'Detected across 3 cropped social screenshots in the past 9 hours',
        riskLabel: 'High Risk · Doctored Screenshot',
        riskLevel: 'high',
        windowLabel: '9h Window',
        indexedCount: 3,
        sources: [
          { name: 'transit_ordinance_post.png', detail: 'Cropped social screenshot without verified handle', tag: 'High Risk', tone: 'false' },
          { name: 'Sample Transit Authority Docket #27', detail: 'Official Q1–Q2 fare table unchanged', tag: 'Clarified', tone: 'verified' },
          { name: 'Sample City Clerk Ordinance Log', detail: 'No emergency ordinance filed', tag: 'Clarified', tone: 'verified' }
        ],
        timeline: [
          { step: 'T+0h · Screenshot Circulation', time: '04:10 UTC', tone: 'uncertain', icon: 'schedule', detail: 'Cropped social graphic posted without link to city docket.' },
          { step: 'T+7h · Clerk Record Checked', time: '11:25 UTC', tone: 'verified', icon: 'fact_check', detail: 'City Clerk Ordinance Log verified no emergency filing exists.' }
        ]
      },
      investigation: [
        { stage: '01 · Optical Claim Extraction', status: 'Completed', detail: 'Extracted two core claims from uploaded screenshot: (1) April 1 fare doubling, (2) unannounced emergency ordinance.' },
        { stage: '02 · Statutory Procedure Check', status: 'Contradicted', detail: 'Transit bylaws require public comment hearings; emergency unannounced fare doubling is procedurally invalid.' },
        { stage: '03 · Docket Cross-Check', status: 'Contradicted', detail: 'City Clerk Ordinance Log shows zero matching filings.' },
        { stage: '04 · Verdict & Pre-Share Guidance', status: 'FALSE (89%)', detail: 'Screenshot relies on "BREAKING" + "leaked memo" framing without verifiable docket links.' }
      ]
    },

    central_bank: {
      id: 'DF-2026-0410',
      key: 'central_bank',
      shortTitle: 'Sample Claim: Central bank emergency freeze on retail wire transfers',
      text: 'I just saw a post claiming the central bank announced an emergency freeze on all retail wire transfers starting Friday. Is that actually true?',
      lang: 'English',
      modeCode: 'voice',
      modeLabel: 'Voice Query',
      filedDate: '17 Dec 2026',
      verdict: 'FALSE',
      archiveCategory: 'misleading',
      archiveStamp: 'Potentially Misleading',
      confidence: '93%',
      recordType: 'Sample Verification Record',
      explanation:
        'No emergency wire transfer freeze has been announced. Official central bank bulletins and payment settlement schedules confirm normal retail settlement operations through Friday.',
      highlighted:
        'I just saw a post claiming the central bank announced an <mark class="bg-light-false-claim-tint dark:bg-dark-false-claim-tint text-light-on-false-claim-tint dark:text-dark-on-false-claim-tint px-1.5 py-0.5 rounded font-medium">emergency freeze on all retail wire transfers</mark> starting Friday. Is that actually true?',
      supporting: [],
      contradicting: [
        'Sample Central Bank Press Bulletin #11 (17 Dec 2026): Confirms uninterrupted retail wire & RTGS settlement windows.',
        'Sample Payment Clearinghouse Schedule (17 Dec 2026): Normal Friday clearinghouse operations verified.'
      ],
      sources: [
        {
          title: 'Sample Central Bank Press Bulletin #11',
          date: '17 Dec 2026',
          excerpt: 'All retail wire transfer rails remain fully operational with standard Friday settlement cutoffs.'
        },
        {
          title: 'Sample Payment Clearinghouse Schedule',
          date: '17 Dec 2026',
          excerpt: 'No emergency suspension or maintenance freeze scheduled for retail settlement.'
        }
      ],
      viralCluster: {
        quote: '"Central bank announced an emergency freeze on all retail wire transfers starting Friday."',
        summary: 'Detected across 3 voice & messaging forwards in the past 6 hours',
        riskLabel: 'High Risk · Financial Panic Rumor',
        riskLevel: 'high',
        windowLabel: '6h Window',
        indexedCount: 3,
        sources: [
          { name: 'Sample Voice Memo Forward', detail: 'Audio snippet claiming Friday banking freeze', tag: 'High Risk', tone: 'false' },
          { name: 'Sample Central Bank Press Bulletin #11', detail: 'Normal retail wire settlement confirmed', tag: 'Clarified', tone: 'verified' }
        ],
        timeline: [
          { step: 'T+0h · Voice Clip Shared', time: '09:30 UTC', tone: 'uncertain', icon: 'schedule', detail: 'Short voice note circulated claiming Friday wire freeze.' },
          { step: 'T+4h · Central Bank Bulletin', time: '13:15 UTC', tone: 'verified', icon: 'fact_check', detail: 'Press Bulletin #11 confirmed standard Friday operations.' }
        ]
      },
      investigation: [
        { stage: '01 · Speech Transcription & Intent', status: 'Completed', detail: 'Transcribed spoken inquiry and isolated core assertion regarding Friday retail wire transfer freeze.' },
        { stage: '02 · Central Bank Bulletin Lookup', status: 'Contradicted', detail: 'Press Bulletin #11 explicitly confirms normal Friday settlement.' },
        { stage: '03 · Clearinghouse Status Check', status: 'Contradicted', detail: 'Clearinghouse schedule lists zero planned outages.' },
        { stage: '04 · Spoken Summary Verdict', status: 'FALSE (93%)', detail: 'Delivered concise spoken briefing citing 2 primary sources.' }
      ]
    },

    unverified: {
      id: 'DF-2026-0403',
      key: 'unverified',
      shortTitle: 'Sample Claim: Unconfirmed draft policy on agricultural solar subsidy',
      text: 'Sample Claim: Unconfirmed draft policy on regional solar subsidy expansion circulating in local groups.',
      lang: 'English',
      modeCode: 'text',
      modeLabel: 'Text / URL',
      filedDate: '08 Dec 2026',
      verdict: 'UNVERIFIED',
      archiveCategory: 'insufficient',
      archiveStamp: 'Insufficient Evidence',
      confidence: '0%',
      recordType: 'Insufficient Evidence',
      explanation:
        'Sufficient primary-source evidence is unavailable in the current index. Per verification policy, no verdict or sources are invented.',
      highlighted:
        'Sample Claim: <mark class="bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint px-1.5 py-0.5 rounded font-medium">Unconfirmed draft policy</mark> on regional solar subsidy expansion circulating in local groups.',
      supporting: [],
      contradicting: [],
      sources: [],
      viralCluster: {
        quote: '"Sample Claim: Unconfirmed draft policy on regional solar subsidy expansion."',
        summary: '2 uncorroborated local group shares indexed · Awaiting official gazette',
        riskLabel: 'Pending · Insufficient Evidence',
        riskLevel: 'elevated',
        windowLabel: '48h Window',
        indexedCount: 2,
        sources: [
          { name: 'Sample Community Chat #04', detail: 'Unverified PDF fragment without ministry seal', tag: 'Unverified', tone: 'uncertain' },
          { name: 'Sample Gazette Search', detail: 'No published draft or notification indexed yet', tag: 'Pending', tone: 'uncertain' }
        ],
        timeline: [
          { step: 'T+0h · Fragment Shared', time: '10:00 UTC', tone: 'uncertain', icon: 'schedule', detail: 'Undated policy summary shared without official ministry reference.' },
          { step: 'T+24h · Gazette Audit', time: '10:00 UTC', tone: 'neutral', icon: 'search', detail: 'No matching publication found; claim remains marked UNVERIFIED.' }
        ]
      },
      investigation: [
        { stage: '01 · Assertion Isolation', status: 'Completed', detail: 'Extracted claim regarding regional solar subsidy expansion.' },
        { stage: '02 · Gazette & Registry Lookup', status: 'No Match', detail: 'No official draft or policy notification exists in the indexed sample archive.' },
        { stage: '03 · Anti-Fabrication Policy', status: 'Enforced', detail: 'Per Defake policy, missing evidence must never be fabricated.' },
        { stage: '04 · Verdict & Pre-Share Guidance', status: 'UNVERIFIED (0%)', detail: 'Wait for official gazette confirmation before sharing.' }
      ]
    },

    holiday: {
      id: 'DF-2026-0405',
      key: 'holiday',
      shortTitle: 'Sample Claim: Unverified rumor regarding local school holiday extension',
      text: 'Sample Claim: Unverified rumor regarding local school holiday extension circulating via voice forwards.',
      lang: 'Hindi Voice',
      modeCode: 'voice',
      modeLabel: 'Voice Query',
      filedDate: '12 Dec 2026',
      verdict: 'UNVERIFIED',
      archiveCategory: 'insufficient',
      archiveStamp: 'Insufficient Evidence',
      confidence: '0%',
      recordType: 'Insufficient Evidence',
      explanation:
        'No district education order confirming a holiday extension is present in the sample index. Marked UNVERIFIED until an official circular is issued.',
      highlighted:
        'Sample Claim: <mark class="bg-light-uncertain-tint dark:bg-dark-uncertain-tint text-light-on-uncertain-tint dark:text-dark-on-uncertain-tint px-1.5 py-0.5 rounded font-medium">Unverified rumor</mark> regarding local school holiday extension circulating via voice forwards.',
      supporting: [],
      contradicting: [],
      sources: [
        {
          title: 'Sample District Education Circular Index',
          date: '12 Dec 2026',
          excerpt: 'No extension circular logged as of 12 Dec 2026.'
        }
      ],
      viralCluster: null,
      investigation: [
        { stage: '01 · Hindi Voice Transcription', status: 'Completed', detail: 'Transcribed voice forward regarding local school closure extension.' },
        { stage: '02 · District Portal Check', status: 'No Order', detail: 'No signed circular found in sample education index.' },
        { stage: '03 · Editorial Hold', status: 'UNVERIFIED (0%)', detail: 'Advise parents to verify directly with school administration.' }
      ]
    },

    metro: {
      id: 'DF-2026-0404',
      key: 'metro',
      shortTitle: 'Sample Claim: Metro rail weekend timetable adjustment notice',
      text: 'Sample Claim: Metro rail weekend timetable adjustment notice — Line 2 trains running at 12-minute headways on Sunday morning.',
      lang: 'English',
      modeCode: 'ocr',
      modeLabel: 'Screenshot OCR',
      filedDate: '10 Dec 2026',
      verdict: 'TRUE',
      archiveCategory: 'reliable',
      archiveStamp: 'Likely Reliable',
      confidence: '96%',
      recordType: 'Sample Verification Record',
      explanation:
        'Sample Result: Extracted timetable notice matches the official metro rail maintenance bulletin published on 09 Dec 2026.',
      highlighted:
        'Sample Claim: Metro rail weekend timetable adjustment notice — Line 2 trains running at 12-minute headways on Sunday morning.',
      supporting: [
        'Sample Metro Operations Bulletin #44 (09 Dec 2026): Confirms 12-minute Sunday morning headways for Line 2 track inspection.',
        'Sample Commuter Alert Feed (10 Dec 2026): Exact schedule figures match the extracted screenshot.'
      ],
      contradicting: [],
      sources: [
        {
          title: 'Sample Metro Operations Bulletin #44',
          date: '09 Dec 2026',
          excerpt: 'Line 2 Sunday morning maintenance window sets 12-minute intervals from 06:00 to 10:00.'
        }
      ],
      viralCluster: null,
      investigation: [
        { stage: '01 · OCR Text Extraction', status: 'Completed', detail: 'Extracted headway schedule and Line 2 identifier from station notice screenshot.' },
        { stage: '02 · Transit Bulletin Verification', status: 'Matched', detail: 'Headway interval and dates align 100% with Operations Bulletin #44.' },
        { stage: '03 · Verdict & Pre-Share Guidance', status: 'TRUE (96%)', detail: 'Verified against primary transit advisory.' }
      ]
    }
  },

  // Initial order of archive rows shown on History view
  archiveOrder: ['misleading', 'true', 'false', 'holiday', 'metro', 'unverified'],

  // OCR Sample Presets for Screenshot Verify
  ocrPresets: [
    {
      id: 'transit',
      filename: 'transit_ordinance_post.png',
      meta: '1.4 MB · 1240 × 860 px · OCR Ready',
      matchScore: '98.4% OCR Match',
      headline: 'BREAKING: TRANSIT ALERT',
      subline: 'Unverified Social Post · Forwarded 4.2k times',
      body: 'BREAKING: City transit fares will double starting April 1 under an unannounced emergency ordinance, according to a leaked memo circulating online.',
      claims: [
        'City transit fares are scheduled to double starting April 1.',
        'The fare increase was passed through an unannounced emergency ordinance.'
      ],
      sampleKey: 'transit'
    },
    {
      id: 'atm',
      filename: 'atm_shutdown_forward.png',
      meta: '890 KB · 1080 × 720 px · OCR Ready',
      matchScore: '96.9% OCR Match',
      headline: 'URGENT BANKING NOTICE',
      subline: 'Forwarded Chat Screenshot · No Official Seal',
      body: 'Sample Claim: Nationwide bank ATMs will suspend cash withdrawals for 48 hours this weekend — leaked circular!',
      claims: [
        'Nationwide bank ATMs will suspend cash withdrawals for 48 hours.',
        'An authentic leaked banking circular announced the weekend shutdown.'
      ],
      sampleKey: 'false'
    },
    {
      id: 'water',
      filename: 'municipal_water_notice.png',
      meta: '1.1 MB · 1180 × 820 px · OCR Ready',
      matchScore: '99.1% OCR Match',
      headline: 'नगर निगम जल परीक्षण सूचना',
      subline: 'Official Civic Notice Scan · 15 Dec 2026',
      body: 'Sample Claim: इस सप्ताह नगर निगम द्वारा नियमित त्रैमासिक जल गुणवत्ता परीक्षण निर्धारित है।',
      claims: [
        'Routine quarterly municipal water quality testing is scheduled this week.'
      ],
      sampleKey: 'true'
    }
  ],

  // Voice Assistant Quick Prompts
  voicePrompts: [
    {
      label: 'Central Bank Wire Freeze?',
      transcript: 'I just saw a post claiming the central bank announced an emergency freeze on all retail wire transfers starting Friday. Is that actually true?',
      query: 'Check central bank press bulletins for Friday wire transfers',
      verdict: 'False Claim',
      verdictTone: 'false',
      response: 'No emergency wire transfer freeze has been announced. Official central bank bulletins and clearinghouse payment schedules confirm normal retail settlement operations through Friday.',
      sourcesCount: 2,
      sampleKey: 'central_bank'
    },
    {
      label: 'Highway Toll Double (Hinglish)?',
      transcript: 'Kal se sabhi highway toll plazas par 100% cashless penalty double hogi — kya yeh circular asli hai?',
      query: 'Verify highway toll penalty doubling circular',
      verdict: 'Misleading',
      verdictTone: 'uncertain',
      response: 'Standard cashless lane fee tiers exist, but there is no official circular mandating a 100% overnight penalty doubling starting tomorrow.',
      sourcesCount: 2,
      sampleKey: 'misleading'
    },
    {
      label: 'Municipal Water Testing?',
      transcript: 'Is there routine quarterly municipal water quality testing scheduled this week?',
      query: 'Check municipal water quality testing notices',
      verdict: 'Verified',
      verdictTone: 'verified',
      response: 'Yes. Sample Municipal Notice #08 and Civic Bulletin #14 confirm routine quarterly water quality testing this week with no disruption to water supply.',
      sourcesCount: 2,
      sampleKey: 'true'
    }
  ]
};
