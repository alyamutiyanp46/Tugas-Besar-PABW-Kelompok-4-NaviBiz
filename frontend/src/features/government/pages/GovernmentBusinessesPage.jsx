import { useEffect, useState } from 'react'
import { Badge, Card, Header, Page, SearchBar, AsyncView } from '../../../shared/components'
import { governmentService } from '../../../services/governmentService'

const STATUS_LABEL = { pending: 'Menunggu', verified: 'Terverifikasi', suspended: 'Ditangguhkan' }
const STATUS_TONE = { pending: 'warning', verified: 'success', suspended: 'danger' }
const CATEGORIES = ['all', 'Kuliner', 'Fashion', 'Retail', 'Jasa']
const CITIES = ['all', 'Bandung', 'Cimahi', 'Kabupaten Bandung', 'Kabupaten Bandung Barat']

export default function GovernmentBusinessesPage() {
  const [businesses, setBusinesses] = useState({ loading: true, data: null, error: null })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [city, setCity] = useState('all')

  useEffect(() => {
    governmentService.getBusinesses()
      .then((data) => setBusinesses({ loading: false, data, error: null }))
      .catch((error) => setBusinesses({ loading: false, data: null, error: error.message }))
  }, [])

  // PM-04: data UMKM dapat dilihat berdasarkan kategori, lokasi, atau informasi usaha.
  const items = businesses.data?.filter((business) => {
    const keyword = search.toLowerCase()
    const matchSearch = !keyword || business.businessName.toLowerCase().includes(keyword) || business.ownerName.toLowerCase().includes(keyword)
    const matchCategory = category === 'all' || business.category === category
    const matchCity = city === 'all' || business.city === city
    return matchSearch && matchCategory && matchCity
  }) ?? []

  return (
    <>
      <Header title="Data UMKM" subtitle="Informasi usaha berdasarkan wilayah" />
      <Page>
        <h2 className="sr-only">Daftar UMKM</h2>
        <section aria-label="Filter data UMKM" className="grid gap-3 lg:grid-cols-[1fr_180px_180px]">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari nama usaha atau pemilik..." />
          <select className="min-h-tap rounded-control border border-field bg-surface px-3 text-body text-ink transition-colors" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter kategori">
            {CATEGORIES.map((item) => <option key={item} value={item}>{item === 'all' ? 'Semua kategori' : item}</option>)}
          </select>
          <select className="min-h-tap rounded-control border border-field bg-surface px-3 text-body text-ink transition-colors" value={city} onChange={(event) => setCity(event.target.value)} aria-label="Filter lokasi">
            {CITIES.map((item) => <option key={item} value={item}>{item === 'all' ? 'Semua lokasi' : item}</option>)}
          </select>
        </section>
        <AsyncView state={businesses}>
          <div className="lg:hidden">
            <div className="grid gap-2">
              {items.map((business) => (
                <Card key={business.id} className="flex min-w-0 items-center gap-3 p-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-body font-medium text-ink">{business.businessName}</p>
                    <p className="truncate text-caption text-ink-soft">{business.ownerName}</p>
                    <p className="truncate text-caption text-ink-mute">{business.category}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="info">{business.city}</Badge>
                      <Badge tone={STATUS_TONE[business.status]}>{STATUS_LABEL[business.status]}</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
          <div className="hidden overflow-hidden rounded-card bg-surface shadow-card lg:block">
            <table className="w-full text-left text-body">
              <thead className="border-b border-line bg-surface-alt text-caption text-ink-soft">
                <tr><th className="px-4 py-3 font-medium">Nama Usaha</th><th className="px-4 py-3 font-medium">Pemilik</th><th className="px-4 py-3 font-medium">Kategori</th><th className="px-4 py-3 font-medium">Kota</th><th className="px-4 py-3 font-medium">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((business) => (
                  <tr key={business.id} className="transition-colors hover:bg-surface-alt">
                    <td className="px-4 py-3 font-medium">{business.businessName}</td>
                    <td className="px-4 py-3">{business.ownerName}</td>
                    <td className="px-4 py-3"><Badge tone="info">{business.category}</Badge></td>
                    <td className="px-4 py-3">{business.city}</td>
                    <td className="px-4 py-3"><Badge tone={STATUS_TONE[business.status]}>{STATUS_LABEL[business.status]}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!items.length && <p className="py-6 text-center text-body text-ink-mute">Data UMKM tidak ditemukan.</p>}
        </AsyncView>
      </Page>
    </>
  )
}
