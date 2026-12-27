// Centralized Dynamic Category & Design Registry for WebStudio.
// Reads the auto-generated slim manifest (scripts/sync-registry.mjs -> siteRegistryManifest.generated.js)
// so Homepage counts, dropdown menus, floating previews, and featured cards stay 100% synchronized
// WITHOUT bundling all 23 full category datasets into the initial mobile JS payload.

import {
  Bed, BookOpen, Camera, CarFront, Coffee, CupSoda, Dumbbell, Gem, GraduationCap,
  HardHat, House, Laptop, Layers, Lightbulb, Settings, Shirt, ShoppingBag,
  ShoppingCart, Sofa, Sprout, UsersRound, Utensils, WandSparkles,
} from 'lucide-react'
import { registryManifest } from './siteRegistryManifest.generated.js'

const buildPhotoUrl = (id, width = 640, quality = 78) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=${quality}`

const categoryMeta = [
  { id: 'cafe', name: 'Cafe', icon: Coffee, colorClass: 'orange', route: '/cafe', tone: 'warm' },
  { id: 'restaurant', name: 'Restaurant', icon: Utensils, colorClass: 'coral', route: '/restaurant', tone: 'food' },
  { id: 'bakery', name: 'Bakery', icon: CupSoda, colorClass: 'pink', route: '/bakery', tone: 'warm' },
  { id: 'hotel', name: 'Hotel & Resort', icon: Bed, colorClass: 'blue', route: '/hotel', tone: 'hotel' },
  { id: 'food-delivery', name: 'Food Delivery', icon: ShoppingCart, colorClass: 'orange', route: '/food-delivery', tone: 'food' },
  { id: 'food-shop', name: 'Food Shop', icon: ShoppingBag, colorClass: 'coral', route: '/food-shop', tone: 'shop' },
  { id: 'fashion-shop', name: 'Fashion Store', icon: Shirt, colorClass: 'cyan', route: '/fashion-shop', tone: 'fashion' },
  { id: 'jewellery-store', name: 'Jewellery Store', icon: Gem, colorClass: 'violet', route: '/jewellery-store', tone: 'warm' },
  { id: 'electronics-store', name: 'Electronics Store', icon: Laptop, colorClass: 'purple', route: '/electronics-store', tone: 'hotel' },
  { id: 'furniture-store', name: 'Furniture Store', icon: Sofa, colorClass: 'purple', route: '/furniture-store', tone: 'warm' },
  { id: 'real-estate', name: 'Real Estate', icon: House, colorClass: 'blue', route: '/real-estate', tone: 'hotel' },
  { id: 'interior-design', name: 'Interior Design', icon: Lightbulb, colorClass: 'yellow', route: '/interior-design', tone: 'warm' },
  { id: 'digital-agency', name: 'Digital Agency', icon: WandSparkles, colorClass: 'pink', route: '/digital-agency', tone: 'hotel' },
  { id: 'marble-tiles', name: 'Marble & Tiles', icon: Layers, colorClass: 'yellow', route: '/marble-tiles', tone: 'shop' },
  { id: 'automobile', name: 'Automobile', icon: CarFront, colorClass: 'pink', route: '/automobile', tone: 'food' },
  { id: 'construction', name: 'Construction', icon: HardHat, colorClass: 'yellow', route: '/construction', tone: 'food' },
  { id: 'service-company', name: 'Service Company', icon: Settings, colorClass: 'blue', route: '/service-company', tone: 'hotel' },
  { id: 'school-college', name: 'School & College', icon: GraduationCap, colorClass: 'green', route: '/school-college', tone: 'hotel' },
  { id: 'coaching-institute', name: 'Coaching Institute', icon: BookOpen, colorClass: 'blue', route: '/coaching-institute', tone: 'hotel' },
  { id: 'photography', name: 'Photography', icon: Camera, colorClass: 'cyan', route: '/photography', tone: 'warm' },
  { id: 'personal-portfolio', name: 'Personal Portfolio', icon: UsersRound, colorClass: 'purple', route: '/personal-portfolio', tone: 'hotel' },
  { id: 'gym-fitness', name: 'Gym & Fitness', icon: Dumbbell, colorClass: 'orange', route: '/gym-fitness', tone: 'food' },
  { id: 'nursery-plants', name: 'Nursery & Plant Store', icon: Sprout, colorClass: 'green', route: '/nursery-plants', tone: 'shop' },
]

const manifestById = Object.fromEntries(registryManifest.map(item => [item.id, item]))

export const registeredCategories = categoryMeta.map(cat => {
  const entry = manifestById[cat.id]
  const designCount = entry?.designCount || 0
  const totalPages = entry?.totalPages || 0
  const lead = entry?.lead || null
  const previewPhotoId = lead?.previewPhotoId || null

  return {
    id: cat.id,
    name: cat.name,
    icon: cat.icon,
    colorClass: cat.colorClass,
    route: cat.route,
    tone: cat.tone || 'warm',
    isLive: Boolean(cat.route && designCount > 0),
    designCount,
    totalPages,
    thumbnail: previewPhotoId ? buildPhotoUrl(previewPhotoId, 520, 76) : '',
    lead: lead
      ? {
          ...lead,
          previewImage: previewPhotoId ? buildPhotoUrl(previewPhotoId, 520, 76) : '',
        }
      : null,
  }
})

export const liveCategories = registeredCategories.filter(cat => cat.isLive)

export const siteStats = {
  totalCategories: registeredCategories.length,
  liveCategories: liveCategories.length,
  comingSoonCategories: registeredCategories.length - liveCategories.length,
  totalDesigns: liveCategories.reduce((sum, cat) => sum + cat.designCount, 0),
  totalPages: liveCategories.reduce((sum, cat) => sum + cat.totalPages, 0),
}

export function getHeroPreviewSets() {
  const slots = ['preview-food', 'preview-gym', 'preview-fashion', 'preview-hotel', 'preview-mini']
  const sets = []
  const chunkSize = 5
  const totalSets = Math.max(1, Math.ceil(liveCategories.length / chunkSize))
  for (let s = 0; s < totalSets; s++) {
    const picked = liveCategories.slice(s * chunkSize, s * chunkSize + chunkSize)
    while (picked.length < chunkSize && liveCategories.length > 0) {
      picked.push(liveCategories[picked.length % liveCategories.length])
    }
    sets.push(picked.map((cat, idx) => {
      const lead = cat.lead
      return {
        cls: slots[idx],
        label: lead?.name || cat.name,
        brand: lead?.brand || cat.name,
        categoryName: cat.name,
        route: cat.route,
        img: lead?.previewPhotoId ? buildPhotoUrl(lead.previewPhotoId, 480, 74) : '',
      }
    }))
  }
  return sets
}

export function getFeaturedShowcaseCards() {
  const preferredOrder = ['cafe', 'restaurant', 'fashion-shop', 'hotel', 'automobile']
  const ordered = [
    ...preferredOrder.map(id => liveCategories.find(c => c.id === id)).filter(Boolean),
    ...liveCategories.filter(c => !preferredOrder.includes(c.id)),
  ].slice(0, 5)

  return ordered.map(cat => {
    const lead = cat.lead
    return {
      id: lead?.id || cat.id,
      title: lead?.name || cat.name,
      category: cat.name,
      brand: lead?.brand || cat.name,
      icon: cat.icon,
      route: cat.route,
      pageCount: lead?.pageCount || 0,
      designCount: cat.designCount,
      img: lead?.previewPhotoId ? buildPhotoUrl(lead.previewPhotoId, 520, 76) : '',
      tone: cat.tone || 'warm',
    }
  })
}
