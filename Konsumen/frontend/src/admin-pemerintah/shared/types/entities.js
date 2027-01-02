/**
 * Bentuk data (JSDoc). Sesuaikan dengan DTO NestJS dan skema tabel Supabase.
 *
 * @typedef {'admin'|'pemerintah'} StaffRole
 * @typedef {'pemasok'|'konsumen'|'investor'} UserRole
 * @typedef {'pending'|'verified'|'suspended'} UserStatus
 *
 * @typedef {Object} StaffUser            // tabel: staff / auth.users + profiles
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {StaffRole} role
 *
 * @typedef {Object} AppUser              // tabel: users
 * @property {string} id
 * @property {string} name
 * @property {UserRole} role
 * @property {string} businessName
 * @property {string} category            // Kuliner | Fashion | Retail | Jasa
 * @property {string} city
 * @property {string} phone
 * @property {string} email
 * @property {UserStatus} status
 * @property {string} joinedAt            // ISO date
 * @property {number} productCount
 *
 * @typedef {Object} DashboardSummary
 * @property {number} totalUsers
 * @property {number} pendingVerification
 * @property {number} activeBusinesses
 * @property {{label:string,value:number}[]} registrationTrend
 * @property {{id:string,text:string,time:string}[]} recentActivity
 *
 * // Ringkasan pendaftaran pengguna dan UMKM; tidak berisi pendapatan atau transaksi.
 * @typedef {Object} ReportSummary
 * @property {'daily'|'weekly'|'monthly'} period
 * @property {number} newUsers
 * @property {number} registeredBusinesses
 * @property {number} pendingVerification
 * @property {number} verifiedBusinesses
 * @property {{label:string,value:number}[]} userTrend
 * @property {{label:string,value:number}[]} businessesByCategory
 *
 * @typedef {Object} Paged
 * @property {Array} items
 * @property {number} total
 * @property {number} page
 * @property {number} pageSize
 */
export {}
