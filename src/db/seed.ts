import type Database from "better-sqlite3";
import type { ChapterQuiz, LessonScene } from "@/lib/schemas/course";

interface SeedCourse {
  id: string;
  title: string;
  description: string;
  language_id: string;
  language_code: string;
  is_hinglish: number;
  chapters: Array<{
    id: string;
    title: string;
    summary: string;
    keyterms: string[];
    is_unlocked: boolean;
    is_completed: boolean;
    best_score: number | null;
    lessons: Array<{
      id: string;
      title: string;
      is_completed: boolean;
      scenes: LessonScene[];
    }>;
    quiz: ChapterQuiz;
  }>;
}

const DEMO_COURSES: SeedCourse[] = [
  {
    id: "seed-distributed-systems-hi",
    title: "डिस्ट्रिब्यूटेड सिस्टम्स 101 (Distributed Systems)",
    description:
      "स्केलेबिलिटी, लोड बैलेंसिंग और कैशिंग की मूल अवधारणाएँ सरल हिन्दी में।",
    language_id: "hi-IN",
    language_code: "hi-IN",
    is_hinglish: 0,
    chapters: [
      {
        id: "seed-ds-ch1",
        title: "स्केलेबिलिटी और लोड बैलेंसिंग (Scalability & Load Balancing)",
        summary:
          "जब लाखों यूज़र एक साथ आते हैं, तो ट्रैफिक को कई सर्वरों में कैसे बाँटा जाता है।",
        keyterms: [
          "Load Balancer",
          "Round Robin",
          "Horizontal Scaling",
          "Vertical Scaling",
          "Health Checks",
          "High Availability",
        ],
        is_unlocked: true,
        is_completed: true,
        best_score: 90,
        lessons: [
          {
            id: "seed-ds-ch1-l1",
            title: "लोड बैलेंसर क्यों ज़रूरी है?",
            is_completed: true,
            scenes: [
              {
                scene_title: "सिंगल सर्वर की सीमा",
                narration_text:
                  "जब किसी वेबसाइट पर अचानक बहुत सारे उपयोगकर्ता आते हैं, तो एक अकेला सर्वर ओवरलोड होकर क्रैश हो सकता है।",
                visual: {
                  template: "flow_steps",
                  title: "लोड बैलेंसिंग आर्किटेक्चर (Load Balancing)",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "Step 1",
                      label: "क्लाइंट (Client)",
                      sublabel: "उपयोगकर्ता का अनुरोध",
                      detail:
                        "ब्राउज़र या मोबाइल ऐप से आने वाली हर रिक्वेस्ट सबसे पहले लोड बैलेंसर तक पहुँचती है।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "Step 2",
                      label: "लोड बैलेंसर (Load Balancer)",
                      sublabel: "ट्रैफिक वितरक",
                      detail:
                        "यह आने वाले ट्रैफिक को कई स्वस्थ बैकएंड सर्वरों में बराबर बाँटता है ताकि कोई एक सर्वर धीमा न हो।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "Step 3",
                      label: "बैकएंड सर्वर (Server 1 & 2)",
                      sublabel: "समानांतर प्रोसेसिंग",
                      detail:
                        "कई सर्वर मिलकर रिक्वेस्ट प्रोसेस करते हैं, जिससे सिस्टम तेज़ और विश्वसनीय बनता है।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
              {
                scene_title: "वर्टिकल बनाम हॉरिज़ॉन्टल स्केलिंग",
                narration_text:
                  "सिस्टम बढ़ाने के दो तरीके हैं: एक मशीन को बड़ा करना यानी वर्टिकल स्केलिंग, या कई मशीनें जोड़ना यानी हॉरिज़ॉन्टल स्केलिंग।",
                visual: {
                  template: "comparison_cards",
                  title: "स्केलिंग की तुलना (Scaling Comparison)",
                  left_title: "वर्टिकल स्केलिंग (Scale Up)",
                  right_title: "हॉरिज़ॉन्टल स्केलिंग (Scale Out)",
                  items: [
                    {
                      step_or_date: "1",
                      label: "मूल तरीका",
                      sublabel: "रिसोर्स बढ़ाना",
                      detail:
                        "वर्टिकल में CPU/RAM बढ़ाते हैं; हॉरिज़ॉन्टल में नए सर्वर जोड़ते हैं।",
                      comparison_left: "एक ही सर्वर में ज़्यादा CPU और RAM",
                      comparison_right: "क्लस्टर में कई नए सर्वर जोड़ना",
                    },
                    {
                      step_or_date: "2",
                      label: "विश्वसनीयता (Reliability)",
                      sublabel: "फेलओवर क्षमता",
                      detail:
                        "हॉरिज़ॉन्टल स्केलिंग में एक सर्वर बंद होने पर भी बाकी सर्वर काम करते रहते हैं।",
                      comparison_left: "Single point of failure का जोखिम",
                      comparison_right: "उच्च उपलब्धता (High Availability)",
                    },
                  ],
                },
              },
            ],
          },
          {
            id: "seed-ds-ch1-l2",
            title: "हेल्थ चेक और राउंड-रॉबिन",
            is_completed: true,
            scenes: [
              {
                scene_title: "राउंड-रॉबिन और हेल्थ चेक",
                narration_text:
                  "राउंड-रॉबिन एल्गोरिदम हर रिक्वेस्ट को बारी-बारी से सर्वरों पर भेजता है, और हेल्थ चेक खराब सर्वर को हटा देता है।",
                visual: {
                  template: "annotated_scene_card",
                  title: "मुख्य रणनीतियाँ (Core Strategies)",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "01",
                      label: "राउंड-रॉबिन (Round Robin)",
                      sublabel: "क्रमिक वितरण",
                      detail:
                        "पहली रिक्वेस्ट सर्वर 1 को, दूसरी सर्वर 2 को और तीसरी फिर सर्वर 1 को भेजी जाती है।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "02",
                      label: "हेल्थ चेक (Health Checks)",
                      sublabel: "नियमित पिंग",
                      detail:
                        "लोड बैलेंसर हर कुछ सेकंड में सर्वर की जांच करता है और अस्वस्थ नोड को रोटेशन से हटा देता है।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
              {
                scene_title: "सारांश",
                narration_text:
                  "लोड बैलेंसर और हेल्थ चेक मिलकर आधुनिक वेब ऐप्स को बिना रुकावट लाखों यूज़र्स संभालने की क्षमता देते हैं।",
                visual: {
                  template: "hierarchy_tree",
                  title: "लोड बैलेंसिंग स्तंभ",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "Core",
                      label: "High Availability",
                      sublabel: "निरंतर उपलब्धता",
                      detail: "लोड बैलेंसिंग और हेल्थ मॉनिटरिंग का संयुक्त परिणाम।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "A",
                      label: "Traffic Distribution",
                      sublabel: "संतुलित ट्रैफिक",
                      detail: "सभी सर्वरों पर समान लोड।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "B",
                      label: "Fault Isolation",
                      sublabel: "दोष अलगाव",
                      detail: "खराब सर्वर को तुरंत बाहर करना।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
            ],
          },
        ],
        quiz: {
          mcqs: [
            {
              question: "What is the primary purpose of a load balancer?",
              options: [
                "To increase disk space on a database",
                "To distribute incoming traffic across multiple backend servers",
                "To compile frontend TypeScript code",
                "To replace DNS servers",
              ],
              correct_index: 1,
              explanation:
                "A load balancer spreads incoming requests across multiple healthy servers to prevent overload.",
            },
            {
              question: "Why do load balancers run periodic health checks?",
              options: [
                "To detect and remove unresponsive servers from rotation",
                "To encrypt user passwords",
                "To compress static images",
                "To delete old logs automatically",
              ],
              correct_index: 0,
              explanation:
                "Health checks ensure traffic is routed only to healthy, responsive backend nodes.",
            },
          ],
          open_ended: [
            {
              prompt:
                "Explain in your own words the difference between vertical scaling and horizontal scaling.",
              rubric:
                "Mention adding CPU/RAM to one machine (vertical) vs. adding more machines to a cluster (horizontal) and fault tolerance.",
              sample_answer:
                "Vertical scaling upgrades a single server with more CPU or RAM, while horizontal scaling adds more servers to share the load and eliminate single points of failure.",
            },
          ],
        },
      },
      {
        id: "seed-ds-ch2",
        title: "कैशिंग और सीडीएन (Caching & CDNs)",
        summary:
          "बार-बार पढ़े जाने वाले डेटा को मेमोरी और एज सर्वर पर रखकर लेटेंसी कम करना।",
        keyterms: ["Caching", "Redis", "CDN", "Cache Hit", "TTL", "Latency"],
        is_unlocked: true,
        is_completed: false,
        best_score: null,
        lessons: [
          {
            id: "seed-ds-ch2-l1",
            title: "इन-मेमोरी कैशिंग (In-Memory Caching)",
            is_completed: false,
            scenes: [
              {
                scene_title: "डेटाबेस लोड कम करना",
                narration_text:
                  "हर बार डिस्क डेटाबेस पढ़ने के बजाय, Redis जैसे इन-मेमोरी कैश से डेटा मिलीसेकंड में मिल जाता है।",
                visual: {
                  template: "flow_steps",
                  title: "कैश-असाइड पैटर्न (Cache-Aside)",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "Step 1",
                      label: "कैश चेक (Check Cache)",
                      sublabel: "Redis मेमोरी",
                      detail: "ऐप सबसे पहले Redis कैश में डेटा ढूंढता है।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "Step 2",
                      label: "कैश मिस → DB (Cache Miss)",
                      sublabel: "डेटाबेस से पढ़ना",
                      detail:
                        "डेटा न मिलने पर डेटाबेस से लाकर भविष्य के लिए कैश में सेव किया जाता है।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
              {
                scene_title: "TTL और कैश एक्सपायरी",
                narration_text:
                  "पुराना डेटा न दिखे, इसके लिए हर कैश एंट्री पर Time To Live यानी TTL सेट किया जाता है।",
                visual: {
                  template: "annotated_scene_card",
                  title: "कैश नियंत्रण (Cache Controls)",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "TTL",
                      label: "Time To Live",
                      sublabel: "स्वचालित समाप्ति",
                      detail: "निर्धारित समय बाद कैश डेटा अपने आप ताज़ा होता है।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "CDN",
                      label: "Edge Caching",
                      sublabel: "यूज़र के पास सर्वर",
                      detail: "इमेज और वीडियो उपयोगकर्ता के सबसे नज़दीकी सर्वर से मिलते हैं।",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
            ],
          },
        ],
        quiz: {
          mcqs: [
            {
              question: "What does a Cache Hit mean?",
              options: [
                "The database crashed due to high load",
                "The requested data was found directly in the cache",
                "The TTL expired and deleted the record",
                "The network packet was dropped",
              ],
              correct_index: 1,
              explanation:
                "A cache hit occurs when requested data is served directly from fast cache memory without hitting the database.",
            },
            {
              question: "Why is TTL (Time To Live) used in caching?",
              options: [
                "To prevent stale data from staying in cache indefinitely",
                "To increase database disk size",
                "To encrypt Redis connections",
                "To slow down API responses",
              ],
              correct_index: 0,
              explanation:
                "TTL automatically expires cached entries after a set duration so fresh data can be loaded.",
            },
          ],
          open_ended: [
            {
              prompt:
                "Explain how a CDN reduces latency for users located far from the origin server.",
              rubric:
                "Mention caching static/media content at geographically distributed edge locations closer to end users.",
              sample_answer:
                "A CDN caches content on edge servers around the world so users download assets from a nearby location instead of traveling all the way to the origin server.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "seed-indian-history-ta",
    title: "இந்திய சுதந்திரப் போராட்டம் (1857–1947)",
    description:
      "1857 முதல் 1947 வரையிலான முக்கிய நிகழ்வுகள் மற்றும் தலைவர்களை எளிய தமிழில் கற்கவும்.",
    language_id: "ta-IN",
    language_code: "ta-IN",
    is_hinglish: 0,
    chapters: [
      {
        id: "seed-hist-ch1",
        title: "1857 எழுச்சி மற்றும் தேசிய இயக்கம்",
        summary: "முதல் சுதந்திரப் போர் முதல் ஒத்துழையாமை இயக்கம் வரையிலான வரலாறு.",
        keyterms: ["1857 Revolt", "Indian National Congress", "Swadeshi", "Dandi March", "Quit India"],
        is_unlocked: true,
        is_completed: false,
        best_score: null,
        lessons: [
          {
            id: "seed-hist-ch1-l1",
            title: "சுதந்திரப் போராட்டத்தின் முக்கிய மைல்கற்கள்",
            is_completed: false,
            scenes: [
              {
                scene_title: "1857 முதல் 1947 வரை",
                narration_text:
                  "1857 ஆம் ஆண்டின் சிப்பாய் கழகம் இந்திய சுதந்திரப் போராட்டத்தின் முதல் பெரிய திருப்புமுனையாக அமைந்தது.",
                visual: {
                  template: "timeline",
                  title: "சுதந்திரப் போராட்ட காலக்கோடு (Timeline)",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "1857",
                      label: "முதல் சுதந்திரப் போர் (1857 Revolt)",
                      sublabel: "மீரட் மற்றும் டெல்லி",
                      detail: "பிரிட்டிஷ் ஆட்சிக்கு எதிராக நாடு தழுவிய முதல் பெரிய எழுச்சி.",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "1930",
                      label: "தண்டி யாத்திரை (Dandi March)",
                      sublabel: "உப்பு சத்தியாகிரகம்",
                      detail:
                        "காந்தியடிகள் தலைமையில் உப்பு வரிக்கு எதிராக நடந்த அமைதிப் போராட்டம்.",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "1942",
                      label: "வெள்ளையனே வெளியேறு (Quit India)",
                      sublabel: "இறுதிப் போராட்டம்",
                      detail:
                        "1947 சுதந்திரத்திற்கு வழிவகுத்த மாபெரும் மக்கள் இயக்கம்.",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
              {
                scene_title: "சுதேசி மற்றும் அகிம்சை",
                narration_text:
                  "சுதேசி இயக்கம் உள்நாட்டுப் பொருட்களை ஊக்குவித்தது, மேலும் அகிம்சைப் போராட்டம் கோடிக்கணக்கான மக்களை ஒன்றிணைத்தது.",
                visual: {
                  template: "annotated_scene_card",
                  title: "முக்கிய கொள்கைகள்",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "01",
                      label: "சுதேசி (Swadeshi)",
                      sublabel: "உள்நாட்டு உற்பத்தி",
                      detail: "அந்நியப் பொருட்களைப் புறக்கணித்து இந்தியப் பொருட்களைப் பயன்படுத்துதல்.",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "02",
                      label: "சத்தியாகிரகம் (Satyagraha)",
                      sublabel: "அகிம்சை வழி",
                      detail: "உண்மை மற்றும் அமைதி வழியில் அநீதியை எதிர்த்தல்.",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
            ],
          },
        ],
        quiz: {
          mcqs: [
            {
              question: "Which 1930 movement protested the British salt tax?",
              options: [
                "Quit India Movement",
                "Dandi March (Salt Satyagraha)",
                "1857 Revolt",
                "Partition of Bengal",
              ],
              correct_index: 1,
              explanation:
                "Led by Mahatma Gandhi in 1930, the Dandi March protested the British monopoly and tax on salt.",
            },
            {
              question: "What was the main goal of the Swadeshi movement?",
              options: [
                "Promoting domestic Indian goods and boycotting foreign products",
                "Building railways for Britain",
                "Increasing import taxes on Indian crops",
                "Creating a new currency",
              ],
              correct_index: 0,
              explanation:
                "Swadeshi encouraged self-reliance by supporting Indian-made goods and industries.",
            },
          ],
          open_ended: [
            {
              prompt:
                "Why is the 1857 Revolt considered a major turning point in India's freedom struggle?",
              rubric:
                "Mention that it was the first large-scale united uprising against British East India Company rule and inspired future national movements.",
              sample_answer:
                "The 1857 Revolt was the first widespread uprising against British rule, ending East India Company governance and inspiring later organized freedom movements.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "seed-personal-finance-te",
    title: "పర్సనల్ ఫైనాన్స్ & SIP పెట్టుబడులు",
    description:
      "కాంపౌండింగ్ శక్తి, SIP మరియు ఎమర్జెన్సీ ఫండ్ గురించి సులభమైన తెలుగులో నేర్చుకోండి.",
    language_id: "te-IN",
    language_code: "te-IN",
    is_hinglish: 0,
    chapters: [
      {
        id: "seed-fin-ch1",
        title: "SIP మరియు కాంపౌండింగ్ శక్తి (SIP & Compounding)",
        summary: "చిన్న నెలవారీ పెట్టుబడులు దీర్ఘకాలంలో పెద్ద సంపదగా ఎలా మారుతాయో తెలుసుకోండి.",
        keyterms: ["SIP", "Compounding", "Mutual Funds", "Rupee Cost Averaging", "Emergency Fund"],
        is_unlocked: true,
        is_completed: false,
        best_score: null,
        lessons: [
          {
            id: "seed-fin-ch1-l1",
            title: "SIP ఎలా పనిచేస్తుంది?",
            is_completed: false,
            scenes: [
              {
                scene_title: "నిరంతర పెట్టుబడి",
                narration_text:
                  "SIP అంటే Systematic Investment Plan. ప్రతి నెలా స్థిరమైన మొత్తాన్ని మ్యూచువల్ ఫండ్స్‌లో పెట్టుబడి పెట్టడం ద్వారా మార్కెట్ ఒడిదుడుకులను సమతుల్యం చేయవచ్చు.",
                visual: {
                  template: "comparison_cards",
                  title: "SIP vs లంప్సమ్ (Lump Sum)",
                  left_title: "SIP (నెలవారీ)",
                  right_title: "Lump Sum (ఒకేసారి)",
                  items: [
                    {
                      step_or_date: "1",
                      label: "పెట్టుబడి విధానం",
                      sublabel: "క్రమశిక్షణ",
                      detail: "SIP లో ప్రతి నెలా చిన్న మొత్తంతో ప్రారంభించవచ్చు.",
                      comparison_left: "నెలకు ₹500 నుండి ప్రారంభించవచ్చు",
                      comparison_right: "ఒకేసారి పెద్ద మొత్తం అవసరం",
                    },
                    {
                      step_or_date: "2",
                      label: "మార్కెట్ రిస్క్",
                      sublabel: "సగటు ధర",
                      detail: "Rupee Cost Averaging వల్ల మార్కెట్ తగ్గినప్పుడు ఎక్కువ యూనిట్లు వస్తాయి.",
                      comparison_left: "Rupee Cost Averaging రక్షణ",
                      comparison_right: "మార్కెట్ టైమింగ్ రిస్క్ ఎక్కువ",
                    },
                  ],
                },
              },
              {
                scene_title: "కాంపౌండింగ్ (Compounding)",
                narration_text:
                  "మీ పెట్టుబడిపై వచ్చిన రాబడి పై కూడా మళ్ళీ రాబడి రావడాన్ని కాంపౌండింగ్ అంటారు. సమయం ఎంత ఎక్కువ ఉంటే వృద్ధి అంత వేగంగా ఉంటుంది.",
                visual: {
                  template: "annotated_scene_card",
                  title: "సంపద సృష్టి సూత్రాలు",
                  left_title: "",
                  right_title: "",
                  items: [
                    {
                      step_or_date: "01",
                      label: "Emergency Fund",
                      sublabel: "6 నెలల ఖర్చులు",
                      detail: "పెట్టుబడి ప్రారంభించే ముందు 6 నెలల ఖర్చులకు సరిపడా అత్యవసర నిధిని ఉంచాలి.",
                      comparison_left: "",
                      comparison_right: "",
                    },
                    {
                      step_or_date: "02",
                      label: "Time in Market",
                      sublabel: "దీర్ఘకాలిక దృష్టి",
                      detail: "కాంపౌండింగ్ ప్రభావం 10-15 సంవత్సరాల తర్వాత స్పష్టంగా కనిపిస్తుంది.",
                      comparison_left: "",
                      comparison_right: "",
                    },
                  ],
                },
              },
            ],
          },
        ],
        quiz: {
          mcqs: [
            {
              question: "What does SIP stand for in personal finance?",
              options: [
                "Single Income Plan",
                "Systematic Investment Plan",
                "Savings Interest Policy",
                "Stock Index Portfolio",
              ],
              correct_index: 1,
              explanation:
                "SIP stands for Systematic Investment Plan, allowing regular fixed investments in mutual funds.",
            },
            {
              question: "How does Rupee Cost Averaging benefit SIP investors?",
              options: [
                "It guarantees zero market volatility",
                "It buys more units when prices are low and fewer when prices are high",
                "It eliminates all fund management fees",
                "It converts equity into bank fixed deposits",
              ],
              correct_index: 1,
              explanation:
                "Investing a fixed amount regularly automatically purchases more units during market dips, lowering average cost.",
            },
          ],
          open_ended: [
            {
              prompt: "Why should someone build an emergency fund before investing heavily in equity SIPs?",
              rubric:
                "Mention covering 3-6 months of expenses for unexpected events so you are not forced to withdraw investments during a market downturn.",
              sample_answer:
                "An emergency fund covers 3-6 months of unexpected expenses so you never have to sell your long-term SIP investments at a loss during a market dip.",
            },
          ],
        },
      },
    ],
  },
];

/**
 * Seeds 3 showcase courses across Hindi, Tamil, and Telugu once per database
 * so judges and first-time visitors can immediately explore BodhaAI.
 */
export function ensureDemoCoursesSeeded(db: Database.Database): void {
  const seededFlag = db
    .prepare(`SELECT value FROM app_meta WHERE key = 'demo_seeded_v1'`)
    .get() as { value: string } | undefined;
  if (seededFlag?.value === "1") {
    return;
  }

  const now = new Date().toISOString();
  const insertAll = db.transaction(() => {
    const insertCourse = db.prepare(
      `INSERT OR IGNORE INTO courses (id, title, description, language_id, language_code, is_hinglish, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'ready', ?)`,
    );
    const insertSource = db.prepare(
      `INSERT OR IGNORE INTO sources (id, course_id, type, label, raw_ref, extracted_text, created_at)
       VALUES (?, ?, 'text', ?, '', ?, ?)`,
    );
    const insertChapter = db.prepare(
      `INSERT OR IGNORE INTO chapters (id, course_id, order_index, title, summary, keyterms_json, is_unlocked, is_completed, best_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertLesson = db.prepare(
      `INSERT OR IGNORE INTO lessons (id, chapter_id, order_index, title, scenes_json, transcript_text, audio_manifest_json, is_completed)
       VALUES (?, ?, ?, ?, ?, ?, '[]', ?)`,
    );
    const insertQuiz = db.prepare(
      `INSERT OR IGNORE INTO quizzes (id, chapter_id, questions_json)
       VALUES (?, ?, ?)`,
    );

    for (const course of DEMO_COURSES) {
      insertCourse.run(
        course.id,
        course.title,
        course.description,
        course.language_id,
        course.language_code,
        course.is_hinglish,
        now,
      );

      insertSource.run(
        `${course.id}-src`,
        course.id,
        `${course.title} (Curated Showcase)`,
        course.description,
        now,
      );

      course.chapters.forEach((ch, chIdx) => {
        insertChapter.run(
          ch.id,
          course.id,
          chIdx + 1,
          ch.title,
          ch.summary,
          JSON.stringify(ch.keyterms),
          ch.is_unlocked ? 1 : 0,
          ch.is_completed ? 1 : 0,
          ch.best_score,
        );

        ch.lessons.forEach((l, lIdx) => {
          const transcript = l.scenes.map((s) => s.narration_text).join("\n\n");
          insertLesson.run(
            l.id,
            ch.id,
            lIdx + 1,
            l.title,
            JSON.stringify(l.scenes),
            transcript,
            l.is_completed ? 1 : 0,
          );
        });

        insertQuiz.run(`${ch.id}-quiz`, ch.id, JSON.stringify(ch.quiz));
      });
    }

    db.prepare(`INSERT OR REPLACE INTO app_meta (key, value) VALUES ('demo_seeded_v1', '1')`).run();
  });

  insertAll();
}
