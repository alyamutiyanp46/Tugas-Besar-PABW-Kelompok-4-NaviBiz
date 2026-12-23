/**
 * @file calonPemilik.types.js
 * Definisi bentuk data (JSDoc typedef) untuk role Calon Pemilik UMKM - NaviBiz.
 * Dirancang agar mudah dipetakan 1:1 ke DTO NestJS & skema tabel Supabase (PostgreSQL).
 */

/** @typedef {'calon_pemilik' | 'pemilik_umkm' | 'konsumen' | 'investor'} UserRole */

/**
 * @typedef {Object} UserProfile
 * @property {string} id - UUID user (auth.users.id di Supabase)
 * @property {string} name
 * @property {string} email
 * @property {string} phone - Format +62 / 812...
 * @property {string} [address]
 * @property {string} [city]
 * @property {string | null} [avatarUrl]
 * @property {UserRole} role
 * @property {boolean} isVerified - True setelah verifikasi OTP
 * @property {boolean} hasCompletedQuiz
 * @property {string} joinedAt - ISO date string
 */

/**
 * @typedef {Object} AuthSession
 * @property {UserProfile} user
 * @property {string} accessToken - JWT (placeholder, nanti dari Supabase Auth / NestJS)
 * @property {string} [refreshToken]
 */

/**
 * @typedef {Object} ApiResponse
 * @template T
 * @property {boolean} success
 * @property {T} data
 * @property {string} [message]
 */

/**
 * @typedef {Object} PaginationMeta
 * @property {number} page
 * @property {number} limit
 * @property {number} total
 * @property {number} totalPages
 */

/**
 * @typedef {Object} PaginatedResponse
 * @template T
 * @property {T[]} items
 * @property {PaginationMeta} meta
 */

/**
 * @typedef {Object} QuizAnswers
 * @property {string} bidangUsaha - 'Kuliner' | 'Fashion' | 'Kecantikan' | 'Jasa'
 * @property {string} modalAwal - '< Rp 1 Juta' | 'Rp 1-5 Juta' | 'Rp 5-20 Juta' | '> Rp 20 Juta'
 * @property {string} pengalaman
 * @property {string} waktuLuang
 * @property {string} lokasiUsaha
 */

/**
 * @typedef {Object} BusinessRecommendation
 * @property {string} id
 * @property {string} name
 * @property {string} sector
 * @property {number} matchScore - 0..100
 * @property {string} summary
 * @property {string[]} reasons
 * @property {string} estimatedCapital
 * @property {string} estimatedBep
 * @property {string} imageTone - Accent color token key for fallback illustration
 * @property {boolean} isTopPick
 */

/**
 * @typedef {Object} RoadmapState
 * @property {string} userId
 * @property {number} currentStage - 1..6 (6 = semua selesai)
 * @property {number} completionPct - 0..100
 * @property {string[]} completedStages
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} ValidationChecklistItem
 * @property {string} key
 * @property {string} label
 * @property {boolean} checked
 * @property {string} [note]
 * @property {string} [placeholder]
 */

/**
 * @typedef {Object} IdeValidasiData
 * @property {string} namaUsaha
 * @property {string} deskripsi
 * @property {QuizAnswers} quizSummary
 * @property {ValidationChecklistItem[]} checklist
 * @property {string[]} targetPembeli
 * @property {number} ageMin
 * @property {number} ageMax
 * @property {'ekonomis' | 'menengah' | 'premium'} dayaBeli
 * @property {'2km' | 'kecamatan' | 'kota'} jangkauanArea
 * @property {string} valuePropositionMode - 'ai' | 'manual'
 * @property {string} valuePropositionAi
 * @property {string} valuePropositionManual
 */

/**
 * @typedef {Object} EquipmentItem
 * @property {string} id
 * @property {string} name
 * @property {string} subtitle
 * @property {number} price
 * @property {boolean} selected
 */

/**
 * @typedef {Object} BiayaItem
 * @property {string} id
 * @property {string} nama
 * @property {string} kategori
 * @property {number} nominal
 * @property {'modal_awal' | 'operasional' | 'alat'} tipe
 */

/**
 * @typedef {Object} ModalCalculationData
 * @property {EquipmentItem[]} equipment
 * @property {BiayaItem[]} operasionalItems
 * @property {number} targetPenjualanHarian
 * @property {number} untungPerBulan
 * @property {string} aiStatusLabel - 'WAJAR' | 'PERLU REVIEW' | 'HEMAT'
 * @property {string} aiStatusDescription
 * @property {string} aiInsight
 */

/**
 * @typedef {Object} BusinessPlan
 * @property {string} id
 * @property {string} userId
 * @property {string} namaUsaha
 * @property {string} tagline
 * @property {string} pemilikName
 * @property {string} jenisUsaha - 'produk' | 'jasa' | 'keduanya'
 * @property {string} kategoriBisnis
 * @property {string} targetPelanggan
 * @property {string} targetModel - 'b2c' | 'b2b' | 'keduanya'
 * @property {string} caraJualMode - 'online' | 'offline' | 'keduanya'
 * @property {string} distribusiMode - 'sendiri' | 'titip' | 'keduanya'
 * @property {string[]} saluranUtama - ['whatsapp', 'instagram', 'marketplace', 'word_of_mouth']
 * @property {string} caraJualCatatan
 * @property {string} jamBuka
 * @property {string} jamTutup
 * @property {number} kapasitasHarian
 * @property {string} satuanKapasitas
 * @property {string} pengirimanMode - 'ambil_sendiri' | 'diantar' | 'keduanya'
 * @property {string} operasionalCatatan
 * @property {number} modalAwal
 * @property {number} untungPerBulan
 * @property {number} bepBulan
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} LegalProgressStep
 * @property {string} label
 * @property {'done' | 'active' | 'pending'} status
 */

/**
 * @typedef {Object} LegalDocumentItem
 * @property {string} key
 * @property {string} title
 * @property {string} subtitle
 * @property {'Utama' | 'Pendukung' | 'Khusus'} prioritas
 * @property {'On Progres' | 'Belum diajukan' | 'Selesai'} status
 * @property {string} [portalUrl]
 * @property {string} [portalLabel]
 * @property {string} [fileName]
 * @property {string} [fileUrl]
 * @property {string} [notes]
 * @property {LegalProgressStep[]} [steps]
 */

/**
 * @typedef {Object} StockTargetItem
 * @property {string} key
 * @property {string} name
 * @property {number} current
 * @property {number} target
 * @property {string} unit
 */

/**
 * @typedef {Object} LaunchPromoItem
 * @property {string} key
 * @property {string} title
 * @property {string} description
 * @property {boolean} active
 * @property {'green' | 'blue' | 'pink'} tone
 */

/**
 * @typedef {Object} LaunchPlanRow
 * @property {string} hari
 * @property {string} fokus
 * @property {string} target
 */

/**
 * @typedef {Object} PersiapanBukaData
 * @property {StockTargetItem[]} stockItems
 * @property {string} aiRecommendation
 * @property {LaunchPromoItem[]} promos
 * @property {string[]} paymentMethods - ['qris', 'tunai', 'transfer']
 * @property {LaunchPlanRow[]} launchSchedule
 * @property {string} score
 */

/**
 * @typedef {Object} OpportunityArea
 * @property {string} id
 * @property {string} name
 * @property {string} region
 * @property {string} category - 'Kuliner' | 'Jasa' | 'Fashion'
 * @property {'Tinggi' | 'Sedang' | 'Rendah'} kepadatan
 * @property {'Tinggi' | 'Sedang' | 'Rendah'} kompetitor
 * @property {'A+' | 'A' | 'B+' | 'B'} potensi
 * @property {string} peluangTitle
 * @property {string} peluangDesc
 * @property {number} mapX - persentase x pada canvas peta (10..90)
 * @property {number} mapY - persentase y pada canvas peta (15..85)
 * @property {string[]} tips
 */

/**
 * @typedef {Object} ForumPollOption
 * @property {string} id
 * @property {string} label
 * @property {number} votes
 */

/**
 * @typedef {Object} ForumComment
 * @property {string} id
 * @property {string} threadId
 * @property {string} authorName
 * @property {string} authorRole
 * @property {string} content
 * @property {string} createdAt
 */

/**
 * @typedef {Object} ForumThread
 * @property {string} id
 * @property {string} userId
 * @property {string} authorName
 * @property {string} authorBusiness
 * @property {'CALON PEMILIK' | 'PEMILIK'} roleBadge
 * @property {string} category - 'Umum' | 'Kuliner' | 'Jasa' | 'Fashion' | 'Tips Bisnis'
 * @property {string} content
 * @property {string[]} tags
 * @property {string[]} mediaUrls
 * @property {string | null} linkUrl
 * @property {ForumPollOption[] | null} pollOptions
 * @property {string | null} userVotedOptionId
 * @property {number} likesCount
 * @property {boolean} isLiked
 * @property {boolean} isBookmarked
 * @property {number} commentsCount
 * @property {string} createdAt
 * @property {ForumComment[]} [comments]
 */

/**
 * @typedef {Object} ChatRichCard
 * @property {string} badge
 * @property {string} description
 * @property {string} progressLabel
 * @property {number} progressPct
 */

/**
 * @typedef {Object} ChatMessage
 * @property {string} id
 * @property {'user' | 'bot'} role
 * @property {string} text
 * @property {string} timestamp
 * @property {ChatRichCard | null} [card]
 */

/**
 * @typedef {Object} NotificationItem
 * @property {string} id
 * @property {string} title
 * @property {string} body
 * @property {string} time
 * @property {boolean} read
 */

export {};
